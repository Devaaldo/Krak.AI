import React from "react";
import { H } from "../lib/ui";
import { s } from "../lib/style";

const TECH = [
	[
		"01",
		"Transformasi Wavelet (4 kanal)",
		"Pra-proses yang menonjolkan komponen frekuensi tinggi — tepi retak halus — sambil meredam noise tekstur beton.",
	],
	[
		"02",
		"LightCrackCNN",
		"CNN ringan 24K parameter, akurasi 98,27%, inferensi < 50 ms — real-time 10 FPS di perangkat standar tanpa GPU khusus.",
	],
	[
		"03",
		"Grad-CAM",
		"Explainability bawaan: heatmap menyorot area citra yang memicu keputusan model pada setiap prediksi.",
	],
	[
		"04",
		"Lapisan GenAI (Google Gemini)",
		"Advisor RAG bersitasi, generator laporan Markdown, agent multimodal (LangChain tool-calling), dan second opinion Gemini Vision saat keyakinan < 70%.",
	],
];

const REFS = [
	[
		"[1]",
		<>
			Selvaraju, R.R., dkk. (2017).{" "}
			<i>
				Grad-CAM: Visual Explanations from Deep Networks via Gradient-based
				Localization.
			</i>{" "}
			ICCV 2017.
		</>,
	],
	[
		"[2]",
		<>
			Özgenel, Ç.F. (2018). <i>Concrete Crack Images for Classification.</i>{" "}
			Mendeley Data.
		</>,
	],
	[
		"[3]",
		<>
			Mallat, S. (1989).{" "}
			<i>
				A Theory for Multiresolution Signal Decomposition: The Wavelet
				Representation.
			</i>{" "}
			IEEE TPAMI.
		</>,
	],
	[
		"[4]",
		<>
			ACI Committee 224 (2001).{" "}
			<i>ACI 224R-01: Control of Cracking in Concrete Structures.</i>
		</>,
	],
];

const About = () => (
	<div>
		<section
			style={s(
				"max-width:820px;margin:0 auto;padding:clamp(32px,5vw,56px) clamp(16px,4vw,40px) clamp(48px,6vw,72px)",
			)}
		>
			<div style={s("text-align:center;margin-bottom:40px")}>
				<div
					style={s(
						"font:600 12px 'IBM Plex Mono';color:var(--primary-ink);letter-spacing:.06em",
					)}
				>
					TENTANG · ABOUT
				</div>
				<h1
					style={s(
						"font-weight:600;font-size:clamp(28px,4vw,40px);letter-spacing:-.025em;margin:10px 0 0;color:var(--text)",
					)}
				>
					Mengamankan infrastruktur esok, dengan menemukan cacat tak kasatmata
					hari ini
				</h1>
			</div>

			<div
				style={s(
					"background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:clamp(22px,3.5vw,32px);margin-bottom:16px",
				)}
			>
				<h2
					style={s(
						"font-weight:600;font-size:19px;letter-spacing:-.01em;margin:0 0 10px;color:var(--text)",
					)}
				>
					Misi
				</h2>
				<p
					style={s(
						"color:var(--muted);font-size:15px;line-height:1.65;margin:0",
					)}
				>
					Krak.AI mengotomatiskan proses inspeksi infrastruktur yang selama ini
					manual dan lambat. Dengan transformasi wavelet dan deep learning,
					pemeriksaan keselamatan struktur menjadi cepat, konsisten, dan — yang
					terpenting —{" "}
					<b style={{ color: "var(--text-2)" }}>dapat dipertanggungjawabkan</b>:
					setiap prediksi disertai heatmap, skor keyakinan, dan sumber rujukan.
				</p>
			</div>

			<div
				style={s(
					"background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:clamp(22px,3.5vw,32px);margin-bottom:16px",
				)}
			>
				<h2
					style={s(
						"font-weight:600;font-size:19px;letter-spacing:-.01em;margin:0 0 14px;color:var(--text)",
					)}
				>
					Teknologi
				</h2>
				<div style={s("display:flex;flex-direction:column;gap:14px")}>
					{TECH.map(([n, t, b]) => (
						<div key={n} style={s("display:flex;gap:13px")}>
							<div
								style={s(
									"flex-shrink:0;width:36px;height:36px;border-radius:10px;background:var(--primary-soft);border:1px solid var(--primary-border);display:flex;align-items:center;justify-content:center;font:600 12px 'IBM Plex Mono';color:var(--primary-ink)",
								)}
							>
								{n}
							</div>
							<div>
								<div
									style={s("font-weight:600;font-size:15px;color:var(--text)")}
								>
									{t}
								</div>
								<div
									style={s(
										"color:var(--muted);font-size:14px;line-height:1.6;margin-top:3px",
									)}
								>
									{b}
								</div>
							</div>
						</div>
					))}
				</div>
			</div>

			<div
				style={s(
					"background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:clamp(22px,3.5vw,32px);margin-bottom:16px",
				)}
			>
				<h2
					style={s(
						"font-weight:600;font-size:19px;letter-spacing:-.01em;margin:0 0 14px;color:var(--text)",
					)}
				>
					Tim
				</h2>
				<div
					style={s("display:flex;align-items:center;gap:16px;flex-wrap:wrap")}
				>
					<div
						style={s(
							"width:56px;height:56px;border-radius:16px;background:var(--primary-soft);border:1px solid var(--primary-border);display:flex;align-items:center;justify-content:center;font:700 20px 'IBM Plex Sans';color:var(--primary-ink)",
						)}
					>
						D
					</div>
					<div style={s("flex:1;min-width:220px")}>
						<div style={s("font-weight:600;font-size:16px;color:var(--text)")}>
							Muhammad Akbar Pradana
						</div>
						<div
							style={s(
								"font:500 12px 'IBM Plex Mono';color:var(--primary-ink);margin-top:2px",
							)}
						>
							DATA SCIENTIST &amp; ARTIFICIAL INTELLEGENCE ENGINEER
						</div>
						<div
							style={s(
								"color:var(--muted);font-size:13.5px;line-height:1.55;margin-top:6px",
							)}
						>
							Memimpin pengembangan pipeline analisis struktur dengan Edge AI
							dan deep learning.
						</div>
					</div>
					<H
						as="a"
						href="https://github.com/Devaaldo"
						target="_blank"
						rel="noreferrer"
						style="display:inline-flex;align-items:center;gap:7px;background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:9px 15px;font:600 13px 'IBM Plex Sans';color:var(--text-2);text-decoration:none"
						hover="border-color:var(--border-strong);color:var(--text)"
					>
						<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
							<path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.35.96.11-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.66.41.36.78 1.06.78 2.14v3.17c0 .3.2.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"></path>
						</svg>
						GitHub
					</H>
				</div>
			</div>

			<div
				style={s(
					"background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:clamp(22px,3.5vw,32px)",
				)}
			>
				<h2
					style={s(
						"font-weight:600;font-size:19px;letter-spacing:-.01em;margin:0 0 14px;color:var(--text)",
					)}
				>
					Referensi akademik
				</h2>
				<div style={s("display:flex;flex-direction:column;gap:11px")}>
					{REFS.map(([n, body], i) => (
						<div
							key={i}
							style={s("display:flex;gap:11px;align-items:flex-start")}
						>
							<span
								style={s(
									"font:600 11px 'IBM Plex Mono';color:var(--primary-ink);flex-shrink:0;margin-top:3px",
								)}
							>
								{n}
							</span>
							<span
								style={s("font-size:13.5px;line-height:1.6;color:var(--muted)")}
							>
								{body}
							</span>
						</div>
					))}
				</div>
			</div>
		</section>
	</div>
);

export default About;
