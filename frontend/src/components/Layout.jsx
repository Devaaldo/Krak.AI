import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { s, useApp } from "../lib/style";

const Layout = ({ children }) => {
	const { theme } = useApp();
	return (
		<div
			data-theme={theme}
			style={s(
				"min-height:100vh;background:var(--bg);color:var(--text);font-family:'IBM Plex Sans',-apple-system,system-ui,sans-serif;-webkit-font-smoothing:antialiased;line-height:1.5"
			)}
		>
			<Navbar />
			<main>{children}</main>
			<Footer />
		</div>
	);
};

export default Layout;
