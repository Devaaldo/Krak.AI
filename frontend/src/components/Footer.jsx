import React from "react";
import { useNavigate } from "react-router-dom";
import { H } from "../lib/ui";
import { s } from "../lib/style";

const Footer = () => {
	const navigate = useNavigate();
	const go = (path) => () => navigate(path);
	const year = 2026;

	return (
		<footer
			style={s("border-top:1px solid var(--border);background:var(--surface)")}
		>
			<div
				style={s(
					"max-width:1240px;margin:0 auto;padding:clamp(36px,5vw,56px) clamp(16px,4vw,40px) 28px;display:flex;flex-wrap:wrap;gap:40px;justify-content:space-between",
				)}
			>
				<div style={s("flex:1 1 260px;max-width:340px")}>
					<div
						style={s(
							"display:flex;align-items:center;gap:9px;font-weight:700;font-size:18px;letter-spacing:-.02em;color:var(--text)",
						)}
					>
						<svg width="22" height="22" viewBox="0 0 22 22" fill="none">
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
						</svg>
						Krak<span style={{ color: "var(--primary)" }}>.AI</span>
					</div>
					<p
						style={s(
							"color:var(--muted);font-size:14px;line-height:1.6;margin:14px 0 0",
						)}
					>
						Deteksi retak struktur beton real-time dengan explainability dan
						lapisan GenAI. Untuk engineer &amp; inspektor.
					</p>
					<div
						style={s(
							"display:inline-flex;align-items:flex-start;gap:8px;margin-top:16px;background:var(--warning-soft);border:1px solid var(--warning-border);border-radius:10px;padding:9px 12px;max-width:330px",
						)}
					>
						<svg
							width="15"
							height="15"
							viewBox="0 0 24 24"
							fill="none"
							stroke="var(--warning-ink)"
							strokeWidth="2"
							strokeLinecap="round"
							style={s("flex-shrink:0;margin-top:1px")}
						>
							<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"></path>
						</svg>
						<span
							style={s(
								"font-size:11.5px;line-height:1.5;color:var(--warning-ink)",
							)}
						>
							Hasil AI untuk triase awal — bukan pengganti inspeksi engineer
							berlisensi.
						</span>
					</div>
				</div>
				<div style={s("display:flex;gap:56px;flex-wrap:wrap")}>
					<div>
						<div
							style={s(
								"font:600 12px 'IBM Plex Mono';color:var(--faint);letter-spacing:.05em;margin-bottom:14px",
							)}
						>
							PRODUK
						</div>
						<div style={s("display:flex;flex-direction:column;gap:10px")}>
							<H
								as="button"
								onClick={go("/live")}
								style="background:none;border:0;padding:0;text-align:left;color:var(--text-2);font-size:14px"
								hover="color:var(--primary)"
							>
								Live
							</H>
							<H
								as="button"
								onClick={go("/import")}
								style="background:none;border:0;padding:0;text-align:left;color:var(--text-2);font-size:14px"
								hover="color:var(--primary)"
							>
								Import
							</H>
							<H
								as="button"
								onClick={go("/assistant")}
								style="background:none;border:0;padding:0;text-align:left;color:var(--text-2);font-size:14px"
								hover="color:var(--primary)"
							>
								Asisten
							</H>
						</div>
					</div>
					<div>
						<div
							style={s(
								"font:600 12px 'IBM Plex Mono';color:var(--faint);letter-spacing:.05em;margin-bottom:14px",
							)}
						>
							PERUSAHAAN
						</div>
						<div style={s("display:flex;flex-direction:column;gap:10px")}>
							<H
								as="button"
								onClick={go("/about")}
								style="background:none;border:0;padding:0;text-align:left;color:var(--text-2);font-size:14px"
								hover="color:var(--primary)"
							>
								Tentang
							</H>
							<H
								as="button"
								onClick={go("/projects")}
								style="background:none;border:0;padding:0;text-align:left;color:var(--text-2);font-size:14px"
								hover="color:var(--primary)"
							>
								Proyek
							</H>
						</div>
					</div>
				</div>
			</div>
			<div
				style={s(
					"border-top:1px solid var(--border);padding:18px clamp(16px,4vw,40px);max-width:1240px;margin:0 auto;display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center",
				)}
			>
				<span style={s("font:500 12px 'IBM Plex Mono';color:var(--faint)")}>
					© {year} Krak.AI
				</span>
				<span style={s("font:500 12px 'IBM Plex Mono';color:var(--faint)")}>
					LightCrackCNN · Grad-CAM · Gemini
				</span>
			</div>
		</footer>
	);
};

export default Footer;
