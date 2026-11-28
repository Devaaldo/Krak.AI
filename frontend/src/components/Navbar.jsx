import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useApp } from "../lib/style";
import { MagneticButton } from "./animations/MotionPrimitives";
import BrandLogo from "./BrandLogo";

const LINKS = [
	{ label: "Home", path: "/" },
	{ label: "Live", path: "/live" },
	{ label: "Import", path: "/import" },
	{ label: "Assistant", path: "/assistant" },
	{ label: "About", path: "/about" },
	{ label: "Projects", path: "/projects" },
];

const Navbar = () => {
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const { isLight, toggleTheme, isMobile } = useApp();
	const [mobileNav, setMobileNav] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const reduce = useReducedMotion();

	const isHome = pathname === "/";
	const isHeroOverlay = isHome && !scrolled && !mobileNav;

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 40);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, [pathname]);

	useEffect(() => {
		if (!mobileNav) return;
		const onKeyDown = (e) => {
			if (e.key === "Escape") setMobileNav(false);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [mobileNav]);

	const go = (path) => () => {
		setMobileNav(false);
		navigate(path);
	};

	return (
		<nav
			className={`nav-bar${isHeroOverlay ? " is-hero-overlay" : ""}`}
			aria-label="Primary navigation"
		>
			<div className="nav-inner">
				<button
					type="button"
					onClick={go("/")}
					className="brand-btn"
					aria-label="Krak.AI Home"
				>
					<BrandLogo inverted={isHeroOverlay} size={34} />
				</button>

				{!isMobile && (
					<div className="nav-links">
						{LINKS.map((l) => {
							const active = l.path === pathname;
							return (
								<button
									key={l.path}
									type="button"
									onClick={go(l.path)}
									className={`nav-link-btn${active ? " is-active" : ""}`}
									aria-current={active ? "page" : undefined}
								>
									<span>{l.label}</span>
									{active && (
										<motion.span
											layoutId="nav-active-rail"
											className="nav-active-rail"
											transition={
												reduce
													? { duration: 0 }
													: { type: "spring", stiffness: 380, damping: 30 }
											}
										/>
									)}
								</button>
							);
						})}
					</div>
				)}

				<div className="nav-actions">
					<button
						type="button"
						onClick={toggleTheme}
						aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
						title={isLight ? "Switch to dark theme" : "Switch to light theme"}
						className="icon-btn"
					>
						<AnimatePresence mode="wait" initial={false}>
							{isLight ? (
								<motion.svg
									key="moon"
									initial={reduce ? { opacity: 1 } : { opacity: 0, rotate: -30, scale: 0.8 }}
									animate={{ opacity: 1, rotate: 0, scale: 1 }}
									exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 30, scale: 0.8 }}
									transition={{ duration: reduce ? 0 : 0.18 }}
									width="18"
									height="18"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.9"
									strokeLinecap="round"
									aria-hidden="true"
								>
									<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
								</motion.svg>
							) : (
								<motion.svg
									key="sun"
									initial={reduce ? { opacity: 1 } : { opacity: 0, rotate: 30, scale: 0.8 }}
									animate={{ opacity: 1, rotate: 0, scale: 1 }}
									exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: -30, scale: 0.8 }}
									transition={{ duration: reduce ? 0 : 0.18 }}
									width="18"
									height="18"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.9"
									strokeLinecap="round"
									aria-hidden="true"
								>
									<circle cx="12" cy="12" r="4.2" />
									<path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8l1.8-1.8M18 6l1.8-1.8" />
								</motion.svg>
							)}
						</AnimatePresence>
					</button>

					{!isMobile && (
						<MagneticButton onClick={go("/live")} className="btn-lime">
							<span>Start detection</span>
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
								<path d="M5 12h14M13 6l6 6-6 6" />
							</svg>
						</MagneticButton>
					)}

					{isMobile && (
						<button
							type="button"
							onClick={() => setMobileNav((v) => !v)}
							aria-label={mobileNav ? "Close navigation menu" : "Open navigation menu"}
							aria-expanded={mobileNav}
							aria-controls="mobile-nav-drawer"
							className="icon-btn mobile-menu-btn"
						>
							<svg
								width="18"
								height="18"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								aria-hidden="true"
							>
								{mobileNav ? (
									<path d="M18 6L6 18M6 6l12 12" />
								) : (
									<path d="M3 6h18M3 12h18M3 18h18" />
								)}
							</svg>
							<span>{mobileNav ? "Close" : "Menu"}</span>
						</button>
					)}
				</div>
			</div>

			<AnimatePresence>
				{mobileNav && isMobile && (
					<motion.div
						id="mobile-nav-drawer"
						initial={reduce ? { opacity: 1 } : { opacity: 0, height: 0 }}
						animate={reduce ? { opacity: 1 } : { opacity: 1, height: "auto" }}
						exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
						transition={{ duration: reduce ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
						className="mobile-drawer"
					>
						{LINKS.map((l) => {
							const active = l.path === pathname;
							return (
								<button
									key={l.path}
									type="button"
									onClick={go(l.path)}
									className={`mobile-link-btn${active ? " is-active" : ""}`}
									aria-current={active ? "page" : undefined}
								>
									{l.path === "/live" ? "Live: Real-time" : l.label}
								</button>
							);
						})}
						<button
							type="button"
							onClick={go("/live")}
							className="btn-lime"
							style={{ marginTop: "8px", width: "100%" }}
						>
							Start detection
						</button>
					</motion.div>
				)}
			</AnimatePresence>
		</nav>
	);
};

export default Navbar;
