import React, { useState } from "react";
import { s } from "./style";

function expandBorderShorthand(style) {
	if (!style.border) return style;
	const parts = String(style.border).trim().split(/\s+/);
	if (parts.length < 3) return style;
	const [width, lineStyle, ...color] = parts;
	const others = { ...style };
	delete others.border;
	return {
		borderWidth: width,
		borderStyle: lineStyle,
		borderColor: color.join(" "),
		...others,
	};
}

export function H({
	as = "div",
	style,
	hover,
	children,
	onMouseEnter,
	onMouseLeave,
	...rest
}) {
	const [hovered, setHovered] = useState(false);
	let base = typeof style === "string" ? s(style) : style || {};
	const hoverStyle = hover
		? typeof hover === "string"
			? s(hover)
			: hover
		: null;
	const hoverTouchesBorder =
		hoverStyle &&
		(hoverStyle.borderColor ||
			hoverStyle.borderWidth ||
			hoverStyle.borderStyle);
	if (hoverTouchesBorder) base = expandBorderShorthand(base);
	const Tag = as;
	return (
		<Tag
			{...rest}
			style={hoverStyle && hovered ? { ...base, ...hoverStyle } : base}
			onMouseEnter={(e) => {
				if (hoverStyle) setHovered(true);
				if (onMouseEnter) onMouseEnter(e);
			}}
			onMouseLeave={(e) => {
				if (hoverStyle) setHovered(false);
				if (onMouseLeave) onMouseLeave(e);
			}}
		>
			{children}
		</Tag>
	);
}

export function StatusIcon({ kind, color, size = 18 }) {
	const common = {
		width: size,
		height: size,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: color,
		strokeWidth: 2.2,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		"aria-hidden": true,
	};
	if (kind === "safe") {
		return (
			<svg {...common}>
				<path d="M20 6L9 17l-5-5" />
			</svg>
		);
	}
	if (kind === "uncertain") {
		return (
			<svg {...common}>
				<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
				<path d="M12 9v4M12 17h.01" />
			</svg>
		);
	}
	return (
		<svg {...common}>
			<circle cx="12" cy="12" r="9" />
			<path d="M12 8v4M12 16h.01" />
		</svg>
	);
}

export function AlertIcon({ color = "currentColor", size = 16 }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			style={{ flexShrink: 0 }}
		>
			<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
		</svg>
	);
}

export function Markdown({ text }) {
	const blocks = String(text).split(/\n\n+/);
	const inline = (str) => {
		const parts = [];
		let rest = str;
		let k = 0;
		while (rest.length) {
			const m = rest.match(/\*\*(.+?)\*\*/);
			if (!m) {
				parts.push(rest);
				break;
			}
			if (m.index > 0) parts.push(rest.slice(0, m.index));
			parts.push(
				<b key={"b" + k++} style={{ color: "var(--text)" }}>
					{m[1]}
				</b>,
			);
			rest = rest.slice(m.index + m[0].length);
		}
		return parts;
	};
	return (
		<div>
			{blocks.map((b, i) => {
				if (/^###\s/.test(b))
					return (
						<div
							key={i}
							style={{
								fontWeight: 700,
								fontSize: "13.5px",
								color: "var(--text)",
								margin: "12px 0 4px",
							}}
						>
							{b.replace(/^###\s/, "")}
						</div>
					);
				if (/^##\s/.test(b))
					return (
						<div
							key={i}
							style={{
								fontWeight: 700,
								fontSize: "15px",
								color: "var(--text)",
								margin: "0 0 6px",
							}}
						>
							{b.replace(/^##\s/, "")}
						</div>
					);
				if (/^---$/.test(b.trim()))
					return (
						<div
							key={i}
							style={{
								height: "1px",
								background: "var(--border)",
								margin: "10px 0",
							}}
						/>
					);
				const lines = b.split("\n");
				if (lines.every((l) => /^[-\d]/.test(l.trim()))) {
					return (
						<div
							key={i}
							style={{
								display: "flex",
								flexDirection: "column",
								gap: "5px",
								margin: "5px 0",
							}}
						>
							{lines.map((l, j) => (
								<div key={j} style={{ display: "flex", gap: "8px" }}>
									<span style={{ color: "var(--primary-ink)", flexShrink: 0 }}>
										{/^\d/.test(l.trim())
											? l.trim().match(/^\d+/)[0] + "."
											: "•"}
									</span>
									<span>{inline(l.trim().replace(/^(-|\d+\.)\s*/, ""))}</span>
								</div>
							))}
						</div>
					);
				}
				if (/^\*.+\*$/.test(b.trim()))
					return (
						<div
							key={i}
							style={{
								fontStyle: "italic",
								color: "var(--muted)",
								fontSize: "12.5px",
								margin: "4px 0",
							}}
						>
							{b.trim().replace(/^\*|\*$/g, "")}
						</div>
					);
				return (
					<p key={i} style={{ margin: "5px 0" }}>
						{inline(b)}
					</p>
				);
			})}
		</div>
	);
}
