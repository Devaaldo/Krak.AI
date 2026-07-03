import React, { useState } from "react";
import { s } from "./style";

/**
 * Hover-aware element. `style` and `hover` accept either CSS strings or objects;
 * on pointer hover the `hover` styles are merged over the base styles.
 */
/** Expand a `border` shorthand ("1px solid var(--x)") into longhand properties. */
function expandBorderShorthand(style) {
	if (!style.border) return style;
	const parts = String(style.border).trim().split(/\s+/);
	if (parts.length < 3) return style;
	const [width, lineStyle, ...color] = parts;
	const others = { ...style };
	delete others.border;
	return { borderWidth: width, borderStyle: lineStyle, borderColor: color.join(" "), ...others };
}

export function H({ as = "div", style, hover, children, onMouseEnter, onMouseLeave, ...rest }) {
	const [hovered, setHovered] = useState(false);
	let base = typeof style === "string" ? s(style) : style || {};
	const hoverStyle = hover ? (typeof hover === "string" ? s(hover) : hover) : null;
	// When hover touches a border longhand, keep both states on longhands so React
	// never diffs a `border` shorthand against `borderColor` (avoids a console warning).
	const hoverTouchesBorder = hoverStyle && (hoverStyle.borderColor || hoverStyle.borderWidth || hoverStyle.borderStyle);
	if (hoverTouchesBorder) base = expandBorderShorthand(base);
	const Tag = as;
	return (
		<Tag
			{...rest}
			style={hoverStyle && hovered ? { ...base, ...hoverStyle } : base}
			onMouseEnter={(e) => {
				if (hoverStyle) setHovered(true);
				onMouseEnter && onMouseEnter(e);
			}}
			onMouseLeave={(e) => {
				if (hoverStyle) setHovered(false);
				onMouseLeave && onMouseLeave(e);
			}}
		>
			{children}
		</Tag>
	);
}

/** Lightweight Markdown renderer matching the prototype's _md(). */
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
				</b>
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
						<div key={i} style={{ fontWeight: 700, fontSize: "13px", color: "var(--text)", margin: "10px 0 4px" }}>
							{b.replace(/^###\s/, "")}
						</div>
					);
				if (/^##\s/.test(b))
					return (
						<div key={i} style={{ fontWeight: 700, fontSize: "14.5px", color: "var(--text)", margin: "0 0 4px" }}>
							{b.replace(/^##\s/, "")}
						</div>
					);
				if (/^---$/.test(b.trim()))
					return <div key={i} style={{ height: "1px", background: "var(--border)", margin: "10px 0" }} />;
				const lines = b.split("\n");
				if (lines.every((l) => /^[-\d]/.test(l.trim()))) {
					return (
						<div key={i} style={{ display: "flex", flexDirection: "column", gap: "4px", margin: "4px 0" }}>
							{lines.map((l, j) => (
								<div key={j} style={{ display: "flex", gap: "7px" }}>
									<span style={{ color: "var(--primary)", flexShrink: 0 }}>
										{/^\d/.test(l.trim()) ? l.trim().match(/^\d+/)[0] + "." : "•"}
									</span>
									<span>{inline(l.trim().replace(/^(-|\d+\.)\s*/, ""))}</span>
								</div>
							))}
						</div>
					);
				}
				if (/^\*.+\*$/.test(b.trim()))
					return (
						<div key={i} style={{ fontStyle: "italic", color: "var(--muted)", fontSize: "12px", margin: "4px 0" }}>
							{b.trim().replace(/^\*|\*$/g, "")}
						</div>
					);
				return (
					<p key={i} style={{ margin: "4px 0" }}>
						{inline(b)}
					</p>
				);
			})}
		</div>
	);
}
