import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export function LogoMark({ inverted = false, size = 32 }) {
	const bg = inverted ? "#B7F34D" : "#0B2E24";
	const stroke = inverted ? "#0B241C" : "#FFFFFF";
	const seam = inverted ? "#0F4C3A" : "#B7F34D";
	const tick = inverted ? "rgba(11, 36, 28, 0.45)" : "rgba(183, 243, 77, 0.55)";
	return (
		<svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
			<rect x="1" y="1" width="34" height="34" rx="9" fill={bg} />
			<rect
				x="1.5"
				y="1.5"
				width="33"
				height="33"
				rx="8.5"
				stroke={inverted ? "rgba(11, 36, 28, 0.2)" : "rgba(183, 243, 77, 0.35)"}
			/>
			<path d="M6 11V7h4M30 11V7h-4M6 25v4h4M30 25v4h-4" stroke={tick} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M12.5 8.5V27.5" stroke={stroke} strokeWidth="3.4" strokeLinecap="round" />
			<path d="M13 19L24.5 8.5" stroke={stroke} strokeWidth="3.4" strokeLinecap="round" />
			<path d="M17.5 17.5L20.5 21L19 23.5L25 28" stroke={seam} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
			<circle cx="12.5" cy="19" r="2.1" fill={seam} />
		</svg>
	);
}

export default function BrandLogo({ inverted = false, size = 32, showWordmark = true }) {
	const reduce = useReducedMotion();
	return (
		<motion.span
			whileHover={reduce ? undefined : { scale: 1.03 }}
			transition={{ type: "spring", stiffness: 320, damping: 22 }}
			style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}
		>
			<LogoMark inverted={inverted} size={size} />
			{showWordmark && (
				<span
					style={{
						fontFamily: "var(--font-display)",
						fontWeight: 800,
						fontSize: `${Math.round(size * 0.66)}px`,
						letterSpacing: "-0.03em",
						lineHeight: 1,
						color: inverted ? "#FFFFFF" : "var(--text)",
					}}
				>
					Krak
					<span style={{ color: inverted ? "var(--lime)" : "var(--primary)" }}>.AI</span>
				</span>
			)}
		</motion.span>
	);
}
