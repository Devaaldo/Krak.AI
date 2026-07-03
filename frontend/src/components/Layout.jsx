import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { s, useApp } from "../lib/style";

const Layout = ({ children }) => {
	const { theme, health } = useApp();
	const offline = health && !health.reachable;
	return (
		<div
			data-theme={theme}
			style={s(
				"min-height:100vh;background:var(--bg);color:var(--text);font-family:'IBM Plex Sans',-apple-system,system-ui,sans-serif;-webkit-font-smoothing:antialiased;line-height:1.5",
			)}
		>
			<Navbar />
			{offline && (
				<div
					role="status"
					style={s(
						"display:flex;align-items:center;justify-content:center;gap:9px;background:var(--warning-soft);border-bottom:1px solid var(--warning-border);color:var(--warning-ink);padding:9px 16px;font:500 12.5px 'IBM Plex Mono';text-align:center",
					)}
				>
					<span
						style={s(
							"width:7px;height:7px;border-radius:50%;background:var(--warning);animation:klpulse 1.2s infinite",
						)}
					></span>
					Menghubungkan ke server — backend gratis mungkin sedang menyala
					(hingga ~30 detik).
				</div>
			)}
			<main>{children}</main>
			<Footer />
		</div>
	);
};

export default Layout;
