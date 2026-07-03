import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { H } from "../lib/ui";
import { s, useApp } from "../lib/style";

const LINKS = [
	{ label: "Beranda", path: "/" },
	{ label: "Live", path: "/live" },
	{ label: "Import", path: "/import" },
	{ label: "Asisten", path: "/assistant" },
	{ label: "Tentang", path: "/about" },
	{ label: "Proyek", path: "/projects" },
];

const Navbar = () => {
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const { isLight, isDark, toggleTheme, isMobile } = useApp();
	const [mobileNav, setMobileNav] = useState(false);

	const go = (path) => () => {
		setMobileNav(false);
		navigate(path);
	};

	return (
		<nav
			style={s(
				"position:sticky;top:0;z-index:50;background:var(--surface);border-bottom:1px solid var(--border);backdrop-filter:blur(8px)",
			)}
		>
			<div
				style={s(
					"max-width:1240px;margin:0 auto;padding:0 clamp(16px,4vw,40px);height:64px;display:flex;align-items:center;justify-content:space-between;gap:16px",
				)}
			>
				<button
					onClick={go("/")}
					style={s(
						"display:flex;align-items:center;gap:9px;background:none;border:0;padding:0;font-weight:700;font-size:18px;letter-spacing:-.02em;color:var(--text)",
					)}
				>
					<svg width="24" height="24" viewBox="0 0 22 22" fill="none">
						<rect
							x="1"
							y="1"
							width="20"
							height="20"
							rx="5"
							fill="var(--primary)"
						></rect>
						<path
							d="M7 4.5L10 11L8 13L13 17.5"
							stroke="var(--on-primary)"
							strokeWidth="1.6"
							strokeLinecap="round"
							strokeLinejoin="round"
						></path>
						<path
							d="M10 11L14 8.5"
							stroke="var(--on-primary)"
							strokeWidth="1.6"
							strokeLinecap="round"
							opacity=".7"
						></path>
					</svg>
					Krak<span style={{ color: "var(--primary)" }}>.AI</span>
				</button>

				{!isMobile && (
					<div style={s("display:flex;align-items:center;gap:26px")}>
						{LINKS.map((l) => {
							const active = l.path === pathname;
							return (
								<H
									key={l.path}
									as="button"
									onClick={go(l.path)}
									style="position:relative;background:none;border:0;padding:6px 1px;font:500 14px 'IBM Plex Sans';color:var(--text-2)"
									hover="color:var(--text)"
								>
									{l.label}
									{active && (
										<span
											style={s(
												"position:absolute;left:-2px;right:-2px;bottom:-21px;height:2px;background:var(--primary);border-radius:2px",
											)}
										></span>
									)}
								</H>
							);
						})}
					</div>
				)}

				<div style={s("display:flex;align-items:center;gap:10px")}>
					<H
						as="button"
						onClick={toggleTheme}
						aria-label="Ganti tema"
						title="Ganti tema terang/gelap"
						style="width:38px;height:38px;display:flex;align-items:center;justify-content:center;background:var(--surface-2);border:1px solid var(--border);border-radius:10px;color:var(--text-2)"
						hover="border-color:var(--border-strong);color:var(--text)"
					>
						{isLight && (
							<svg
								width="17"
								height="17"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.8"
								strokeLinecap="round"
							>
								<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path>
							</svg>
						)}
						{isDark && (
							<svg
								width="17"
								height="17"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.8"
								strokeLinecap="round"
							>
								<circle cx="12" cy="12" r="4.2"></circle>
								<path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8l1.8-1.8M18 6l1.8-1.8"></path>
							</svg>
						)}
					</H>
					{!isMobile && (
						<H
							as="button"
							onClick={go("/live")}
							style="display:inline-flex;align-items:center;gap:7px;background:var(--primary);color:var(--on-primary);border:0;font-weight:600;font-size:13.5px;padding:10px 16px;border-radius:10px;box-shadow:var(--shadow-sm)"
							hover="filter:brightness(1.05)"
						>
							Mulai deteksi
						</H>
					)}
					{isMobile && (
						<button
							onClick={() => setMobileNav((v) => !v)}
							aria-label="Menu"
							style={s(
								"width:38px;height:38px;display:flex;align-items:center;justify-content:center;background:var(--surface-2);border:1px solid var(--border);border-radius:10px;color:var(--text)",
							)}
						>
							<svg
								width="18"
								height="18"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
							>
								<path d="M3 6h18M3 12h18M3 18h18"></path>
							</svg>
						</button>
					)}
				</div>
			</div>

			{mobileNav && (
				<div
					style={s(
						"border-top:1px solid var(--border);background:var(--surface);padding:10px clamp(16px,4vw,40px) 18px;display:flex;flex-direction:column;gap:2px",
					)}
				>
					{[
						{ label: "Beranda", path: "/" },
						{ label: "Live · Real-time", path: "/live" },
						{ label: "Import", path: "/import" },
						{ label: "Asisten", path: "/assistant" },
						{ label: "Tentang", path: "/about" },
						{ label: "Proyek", path: "/projects" },
					].map((l) => (
						<H
							key={l.path}
							as="button"
							onClick={go(l.path)}
							style="text-align:left;background:none;border:0;padding:13px 8px;border-radius:10px;font:500 15px 'IBM Plex Sans';color:var(--text)"
							hover="background:var(--surface-3)"
						>
							{l.label}
						</H>
					))}
					<button
						onClick={go("/live")}
						style={s(
							"margin-top:8px;background:var(--primary);color:var(--on-primary);border:0;font-weight:600;font-size:15px;padding:13px;border-radius:11px",
						)}
					>
						Mulai deteksi
					</button>
				</div>
			)}
		</nav>
	);
};

export default Navbar;
