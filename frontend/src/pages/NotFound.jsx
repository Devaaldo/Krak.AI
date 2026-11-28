import React from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
	MagneticButton,
	WordReveal,
} from "../components/animations/MotionPrimitives";

const NotFound = () => {
	const navigate = useNavigate();
	const go = (path) => () => navigate(path);
	const reduce = useReducedMotion();

	return (
		<div className="workspace-page">
			<section
				className="container-narrow"
				style={{
					padding: "clamp(24px, 5vh, 56px) 16px",
				}}
			>
				<div
					className="dark-emerald-band"
					style={{
						textAlign: "center",
						padding: "clamp(48px, 9vh, 96px) clamp(20px, 4vw, 40px)",
					}}
				>
					<div className="hero-kicker-dark" style={{ marginBottom: "8px" }}>
						HTTP 404 · Route not registered
					</div>
					<div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
						<div
							className="font-mono tabular"
							style={{
								fontWeight: 700,
								fontSize: "clamp(78px, 16vw, 128px)",
								lineHeight: 0.95,
								letterSpacing: "-0.04em",
								color: "#FFFFFF",
							}}
						>
							404
						</div>
						<svg
							viewBox="0 0 240 32"
							width="220"
							height="30"
							aria-hidden="true"
						>
							<motion.path
								d="M4,18 L64,14 L92,6 L116,24 L148,10 L178,20 L236,12"
								stroke="#B7F34D"
								strokeWidth="3.2"
								fill="none"
								strokeLinecap="round"
								strokeLinejoin="round"
								initial={{ pathLength: reduce ? 1 : 0 }}
								animate={{ pathLength: 1 }}
								transition={{
									duration: reduce ? 0 : 0.75,
									ease: [0.22, 1, 0.36, 1],
								}}
							/>
							<motion.path
								d="M116,24 L134,30 M148,10 L160,3"
								stroke="#6EE7B7"
								strokeWidth="2.2"
								fill="none"
								strokeLinecap="round"
								initial={{ pathLength: reduce ? 1 : 0 }}
								animate={{ pathLength: 1 }}
								transition={{
									duration: reduce ? 0 : 0.45,
									delay: reduce ? 0 : 0.35,
									ease: [0.22, 1, 0.36, 1],
								}}
							/>
						</svg>
					</div>

					<h1
						className="font-display"
						style={{
							fontWeight: 700,
							fontSize: "clamp(24px, 3.6vw, 34px)",
							letterSpacing: "-0.025em",
							margin: "18px 0 0",
							color: "#FFFFFF",
						}}
					>
						<WordReveal segments={[{ text: "Cracked page, not found" }]} />
					</h1>
					<p
						style={{
							color: "#D3E6DF",
							fontSize: "15.5px",
							lineHeight: 1.6,
							margin: "12px auto 30px",
							maxWidth: "420px",
						}}
					>
						The address you requested is unavailable or has been moved.
					</p>
					<div
						style={{
							display: "flex",
							gap: "12px",
							justifyContent: "center",
							flexWrap: "wrap",
						}}
					>
						<MagneticButton onClick={go("/")} className="btn-lime">
							Back to Home
						</MagneticButton>
						<button
							type="button"
							onClick={go("/live")}
							className="btn-hero-ghost"
						>
							Open Live Monitor
						</button>
					</div>
				</div>
			</section>
		</div>
	);
};

export default NotFound;
