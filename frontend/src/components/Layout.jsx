import React from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { ScrollProgressBar } from "./animations/MotionPrimitives";
import { useApp } from "../lib/style";

const TOOL_ROUTES = new Set(["/live", "/import", "/assistant"]);

const Layout = ({ children }) => {
	const { theme, health } = useApp();
	const { pathname } = useLocation();
	const offline = health && !health.reachable && TOOL_ROUTES.has(pathname);
	return (
		<div data-theme={theme} className="app-shell">
			<a href="#main-content" className="skip-link">
				Skip to main content
			</a>
			<ScrollProgressBar />
			<Navbar />
			{offline && (
				<div role="status" className="offline-banner">
					<span
						style={{
							width: "8px",
							height: "8px",
							borderRadius: "50%",
							background: "var(--warning)",
							flexShrink: 0,
						}}
						aria-hidden="true"
					/>
					<span>
						Connecting to server: the free backend may be waking up (up to ~30
						seconds).
					</span>
				</div>
			)}
			<main id="main-content" className="app-main">
				{children}
			</main>
			<Footer />
		</div>
	);
};

export default Layout;
