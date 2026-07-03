import React, { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Live from "./pages/Live";
import ImportPage from "./pages/Import";
import Assistant from "./pages/Assistant";
import About from "./pages/About";
import Projects from "./pages/Projects";
import NotFound from "./pages/NotFound";
import PageTransition from "./components/animations/PageTransition";
import ScrollToTop from "./components/ScrollToTop";
import { AppContext } from "./lib/style";
import { checkHealth } from "./lib/api";

function RouteHandler() {
	const location = useLocation();
	return (
		<AnimatePresence mode="wait">
			<Routes location={location} key={location.pathname}>
				<Route path="/" element={<PageTransition><Home /></PageTransition>} />
				<Route path="/live" element={<PageTransition><Live /></PageTransition>} />
				<Route path="/import" element={<PageTransition><ImportPage /></PageTransition>} />
				<Route path="/assistant" element={<PageTransition><Assistant /></PageTransition>} />
				<Route path="/about" element={<PageTransition><About /></PageTransition>} />
				<Route path="/projects" element={<PageTransition><Projects /></PageTransition>} />
				<Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
			</Routes>
		</AnimatePresence>
	);
}

function App() {
	const [theme, setTheme] = useState(() => {
		if (typeof window === "undefined") return "light";
		return window.localStorage.getItem("krakai-theme") || "light";
	});
	const [isMobile, setIsMobile] = useState(false);
	const [health, setHealth] = useState(null);

	useEffect(() => {
		window.localStorage.setItem("krakai-theme", theme);
	}, [theme]);

	// Cek kesehatan backend sekali di awal — sekaligus membangunkan HF Space yang
	// mungkin sedang tidur, dan menentukan apakah fitur GenAI aktif.
	useEffect(() => {
		let alive = true;
		checkHealth().then((h) => alive && setHealth(h));
		return () => {
			alive = false;
		};
	}, []);

	useEffect(() => {
		if (!window.matchMedia) return;
		const mq = window.matchMedia("(max-width: 820px)");
		const update = () => setIsMobile(mq.matches);
		update();
		if (mq.addEventListener) mq.addEventListener("change", update);
		else mq.addListener(update);
		return () => {
			if (mq.removeEventListener) mq.removeEventListener("change", update);
			else mq.removeListener(update);
		};
	}, []);

	const ctx = useMemo(
		() => ({
			theme,
			isLight: theme === "light",
			isDark: theme === "dark",
			toggleTheme: () => setTheme((t) => (t === "light" ? "dark" : "light")),
			isMobile,
			health,
		}),
		[theme, isMobile, health]
	);

	return (
		<AppContext.Provider value={ctx}>
			<BrowserRouter>
				<ScrollToTop />
				<Layout>
					<RouteHandler />
				</Layout>
			</BrowserRouter>
		</AppContext.Provider>
	);
}

export default App;
