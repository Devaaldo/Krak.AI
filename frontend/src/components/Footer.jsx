import React from "react";
import { useNavigate } from "react-router-dom";
import BrandLogo from "./BrandLogo";

const Footer = () => {
	const navigate = useNavigate();
	const go = (path) => () => navigate(path);
	const year = 2026;

	return (
		<footer className="site-footer">
			<div className="container footer-main">
				<div style={{ flex: "1 1 280px", maxWidth: "400px" }}>
					<BrandLogo inverted size={32} />
					<p
						style={{
							color: "#C7DBD3",
							fontSize: "14px",
							lineHeight: 1.6,
							margin: "12px 0 0",
						}}
					>
						Real-time concrete surface crack detection with Grad-CAM
						attribution and a GenAI layer for structural engineers and field
						inspectors.
					</p>
					<div
						style={{
							display: "inline-flex",
							alignItems: "flex-start",
							gap: "9px",
							marginTop: "16px",
							background: "rgba(255, 255, 255, 0.08)",
							border: "1px solid rgba(183, 243, 77, 0.32)",
							borderRadius: "var(--r-ctrl)",
							padding: "10px 12px",
							maxWidth: "360px",
						}}
					>
						<svg
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="var(--lime)"
							strokeWidth="2"
							strokeLinecap="round"
							style={{ flexShrink: 0, marginTop: "2px" }}
							aria-hidden="true"
						>
							<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
						</svg>
						<span
							style={{
								fontSize: "12.5px",
								lineHeight: 1.5,
								color: "#EDF5F2",
							}}
						>
							AI output is for initial triage only and does not replace a
							licensed structural engineer's inspection.
						</span>
					</div>
				</div>

				<div style={{ display: "flex", gap: "48px", flexWrap: "wrap" }}>
					<div>
						<div
							className="font-mono"
							style={{
								fontSize: "12px",
								fontWeight: 600,
								color: "var(--lime)",
								marginBottom: "8px",
							}}
						>
							Inspection Tools
						</div>
						<div style={{ display: "flex", flexDirection: "column" }}>
							<button type="button" onClick={go("/live")} className="footer-link">
								Live Detection
							</button>
							<button type="button" onClick={go("/import")} className="footer-link">
								Image Import
							</button>
							<button type="button" onClick={go("/assistant")} className="footer-link">
								Multimodal Assistant
							</button>
						</div>
					</div>
					<div>
						<div
							className="font-mono"
							style={{
								fontSize: "12px",
								fontWeight: 600,
								color: "var(--lime)",
								marginBottom: "8px",
							}}
						>
							Documentation
						</div>
						<div style={{ display: "flex", flexDirection: "column" }}>
							<button type="button" onClick={go("/about")} className="footer-link">
								Architecture &amp; Team
							</button>
							<button type="button" onClick={go("/projects")} className="footer-link">
								Open Repositories
							</button>
						</div>
					</div>
				</div>
			</div>

			<div className="container footer-bottom">
				<span className="font-mono" style={{ fontSize: "12px", color: "#9EB5AC" }}>
					© {year} Krak.AI
				</span>
				<span className="font-mono" style={{ fontSize: "12px", color: "#9EB5AC" }}>
					Haar DWT · LightCrackCNN · Grad-CAM · Gemini
				</span>
			</div>
		</footer>
	);
};

export default Footer;
