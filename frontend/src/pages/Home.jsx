import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { H } from "../lib/ui";
import { s } from "../lib/style";

const FAQS = [
	{
		q: "Bagaimana Krak.AI mendeteksi retak?",
		a: "Citra dipra-proses dengan transformasi wavelet 4-kanal lalu diklasifikasi oleh LightCrackCNN (24K parameter). Grad-CAM menghasilkan heatmap yang menunjukkan area pemicu — jadi kamu melihat dasar setiap keputusan.",
	},
	{
		q: "Apakah Krak.AI menggantikan engineer?",
		a: "Tidak. Krak.AI adalah alat bantu triase yang mempercepat inspeksi dan menyajikan data presisi. Keputusan akhir tetap di tangan engineer berlisensi.",
	},
	{
		q: "Seberapa akurat modelnya?",
		a: "Model mencapai akurasi 98,27% pada set uji. Saat keyakinan turun di bawah 70%, sistem otomatis meminta second opinion dari Gemini Vision agar kamu tidak mengandalkan tebakan model yang ragu.",
	},
	{
		q: "Apa itu lapisan GenAI?",
		a: "Selain CV, Krak.AI memakai Google Gemini untuk: Advisor RAG dengan sitasi, generator laporan Markdown, asisten multimodal berbasis tool-calling, dan second opinion VLM saat model ragu.",
	},
	{
		q: "Bisa dipakai di lapangan dari HP?",
		a: "Ya. Antarmuka dirancang mobile-first dengan area sentuh besar dan keterbacaan tinggi, sehingga halaman Live & Import nyaman dipakai langsung di lokasi.",
	},
];

const CAP_CARDS = [
	{
		icon: (
			<>
				<path d="M23 7l-7 5 7 5V7z"></path>
				<rect x="1" y="5" width="15" height="14" rx="2"></rect>
			</>
		),
		title: "Deteksi Live",
		body: "Stream webcam 10 FPS dengan overlay Grad-CAM dan badge keyakinan langsung.",
	},
	{
		icon: (
			<>
				<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
				<path d="M17 8l-5-5-5 5M12 3v12"></path>
			</>
		),
		title: "Import gambar",
		body: "Unggah satu foto, dapatkan hasil + bar keyakinan + heatmap dalam sekejap.",
	},
	{
		icon: (
			<path d="M21 11.5a8.38 8.38 0 0 1-9 8.3 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7A8.38 8.38 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5z"></path>
		),
		title: "Advisor (RAG)",
		bodyJsx: (
			<>
				Tanya-jawab teknik dengan jawaban{" "}
				<b style={{ color: "var(--text-2)" }}>bersitasi</b> ke knowledge base.
			</>
		),
	},
	{
		icon: (
			<>
				<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
				<path d="M14 2v6h6M9 14h6M9 17h4"></path>
			</>
		),
		title: "Laporan inspeksi",
		body: "Hasilkan laporan Markdown siap-unduh, lengkap dengan rekomendasi.",
	},
	{
		icon: (
			<>
				<rect x="3" y="11" width="18" height="10" rx="2"></rect>
				<circle cx="12" cy="5" r="2"></circle>
				<path d="M12 7v4M8 16h.01M16 16h.01"></path>
			</>
		),
		title: "Asisten multimodal",
		body: "Chat dengan teks + gambar; agent memanggil tools untuk menjawab.",
	},
	{
		icon: (
			<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"></path>
		),
		title: "Second opinion (VLM)",
		body: "Saat keyakinan < 70%, Gemini Vision memberi pendapat kedua otomatis.",
		warn: true,
	},
];

const Home = () => {
	const navigate = useNavigate();
	const go = (path) => () => navigate(path);
	const [faqOpen, setFaqOpen] = useState(-1);

	return (
		<div>
			{/* HERO */}
			<section
				style={s(
					"position:relative;overflow:hidden;border-bottom:1px solid var(--border)",
				)}
			>
				<div
					style={s(
						"position:absolute;inset:0;background-image:radial-gradient(var(--border) 1px,transparent 1px);background-size:26px 26px;opacity:.5;mask-image:linear-gradient(180deg,#000,transparent)",
					)}
				></div>
				<div
					style={s(
						"position:relative;max-width:1240px;margin:0 auto;padding:clamp(40px,6vw,84px) clamp(16px,4vw,40px);display:flex;flex-wrap:wrap;gap:48px;align-items:center",
					)}
				>
					<div style={s("flex:1 1 380px;min-width:300px")}>
						<div
							style={s(
								"display:inline-flex;align-items:center;gap:7px;font:600 11px 'IBM Plex Mono';color:var(--primary-ink);background:var(--primary-soft);border:1px solid var(--primary-border);padding:6px 12px;border-radius:100px;letter-spacing:.04em;white-space:nowrap",
							)}
						>
							<span
								style={s(
									"width:6px;height:6px;border-radius:50%;background:var(--primary);animation:klpulse 2s infinite",
								)}
							></span>
							DETEKSI REAL-TIME · 10 FPS
						</div>
						<h1
							style={s(
								"font-weight:600;font-size:clamp(34px,5.4vw,52px);line-height:1.04;letter-spacing:-.025em;margin:20px 0 0;color:var(--text)",
							)}
						>
							Setiap retak,
							<br />
							dengan <span style={{ color: "var(--primary)" }}>buktinya</span>.
						</h1>
						<p
							style={s(
								"font-size:clamp(15px,1.7vw,18px);line-height:1.6;color:var(--muted);margin:18px 0 0;max-width:480px",
							)}
						>
							Deteksi retak beton real-time dengan model 98% akurat — lengkap
							dengan heatmap <b style={{ color: "var(--text-2)" }}>Grad-CAM</b>,
							skor keyakinan, dan sitasi sumber. Bukti, bukan tebakan.
						</p>
						<div
							style={s("display:flex;flex-wrap:wrap;gap:12px;margin-top:28px")}
						>
							<H
								as="button"
								onClick={go("/live")}
								style="display:inline-flex;align-items:center;gap:8px;background:var(--primary);color:var(--on-primary);border:0;font-weight:600;font-size:15px;padding:14px 24px;border-radius:12px;box-shadow:var(--shadow-md)"
								hover="filter:brightness(1.05)"
							>
								Mulai deteksi
								<svg
									width="16"
									height="16"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2.2"
									strokeLinecap="round"
									strokeLinejoin="round"
								>
									<path d="M5 12h14M13 6l6 6-6 6"></path>
								</svg>
							</H>
							<H
								as="button"
								onClick={go("/import")}
								style="display:inline-flex;align-items:center;gap:8px;background:var(--surface);color:var(--text);border:1px solid var(--border-strong);font-weight:600;font-size:15px;padding:14px 24px;border-radius:12px"
								hover="background:var(--surface-3)"
							>
								Coba dari gambar
							</H>
						</div>
						<div
							style={s("display:flex;flex-wrap:wrap;gap:10px;margin-top:30px")}
						>
							{[
								["98.27%", "akurasi"],
								["<50ms", "inferensi"],
								["24K", "parameter"],
							].map(([v, l]) => (
								<div
									key={l}
									style={s(
										"display:inline-flex;align-items:baseline;gap:6px;background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:8px 13px",
									)}
								>
									<span
										style={s("font:600 15px 'IBM Plex Mono';color:var(--text)")}
									>
										{v}
									</span>
									<span
										style={s(
											"font:500 11px 'IBM Plex Mono';color:var(--faint)",
										)}
									>
										{l}
									</span>
								</div>
							))}
						</div>
					</div>

					{/* result collage */}
					<div
						style={s(
							"flex:1 1 420px;min-width:320px;position:relative;height:440px",
						)}
					>
						<div
							style={s(
								"position:absolute;left:4%;top:6%;width:64%;aspect-ratio:236/158;border-radius:16px;overflow:hidden;transform:rotate(4deg);box-shadow:var(--shadow-lg);border:4px solid var(--surface)",
							)}
						>
							<img
								src="/samples/hero.jpg"
								alt="Foto retak beton nyata dengan overlay Grad-CAM"
								style={s(
									"position:absolute;inset:0;width:100%;height:100%;object-fit:cover",
								)}
							/>
							<div
								style={s(
									"position:absolute;inset:0;background:radial-gradient(80px 64px at 55% 55%,rgba(218,24,42,.6),rgba(255,142,0,.4) 40%,transparent 76%);mix-blend-mode:multiply",
								)}
							></div>
							<div
								style={s(
									"position:absolute;top:9px;right:9px;background:rgba(16,24,23,.72);color:#fff;font:600 9px 'IBM Plex Mono';padding:4px 8px;border-radius:6px",
								)}
							>
								GRAD-CAM
							</div>
						</div>
						<div
							style={s(
								"position:absolute;left:34%;top:46%;width:58%;max-width:240px;background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:16px 17px;transform:rotate(-3deg);box-shadow:var(--shadow-xl)",
							)}
						>
							<div style={s("display:flex;align-items:center;gap:8px")}>
								<span
									style={s(
										"width:9px;height:9px;border-radius:50%;background:var(--danger);box-shadow:0 0 0 3px var(--danger-soft)",
									)}
								></span>
								<div
									style={s("font-weight:700;font-size:14px;color:var(--text)")}
								>
									Retak terdeteksi
								</div>
								<div
									style={s(
										"margin-left:auto;font:700 18px 'IBM Plex Sans';color:var(--danger)",
									)}
								>
									96<span style={{ fontSize: "11px" }}>%</span>
								</div>
							</div>
							<div
								style={s(
									"height:7px;background:var(--surface-3);border-radius:4px;margin-top:12px;position:relative;overflow:hidden",
								)}
							>
								<div
									style={s(
										"position:absolute;left:0;top:0;bottom:0;width:96%;background:linear-gradient(90deg,var(--warning),var(--danger));border-radius:4px",
									)}
								></div>
							</div>
							<div
								style={s(
									"display:flex;justify-content:space-between;font:500 9.5px 'IBM Plex Mono';color:var(--faint);margin-top:7px",
								)}
							>
								<span>confidence</span>
								<span>Positive · Retak</span>
							</div>
						</div>
						<div
							style={s(
								"position:absolute;left:2%;top:74%;display:inline-flex;align-items:center;gap:6px;background:var(--surface);border:1px solid var(--border);border-radius:100px;padding:8px 13px;box-shadow:var(--shadow-md);font:500 11px 'IBM Plex Mono';color:var(--muted)",
							)}
						>
							<svg
								width="12"
								height="12"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.8"
							>
								<path d="M14 3v5h5"></path>
								<path d="M19 21H5V3h9l5 5v13z"></path>
							</svg>
							ACI-224R · §2.3
						</div>
						<div
							style={s(
								"position:absolute;right:0;top:66%;display:inline-flex;align-items:center;gap:6px;background:var(--warning-soft);border:1px solid var(--warning-border);border-radius:100px;padding:8px 13px;box-shadow:var(--shadow-md);font:600 11px 'IBM Plex Sans';color:var(--warning-ink)",
							)}
						>
							<span
								style={s(
									"width:7px;height:7px;border-radius:50%;background:var(--warning)",
								)}
							></span>
							2nd opinion
						</div>
					</div>
				</div>
			</section>

			{/* STATS */}
			<section
				style={s(
					"max-width:1240px;margin:0 auto;padding:clamp(28px,4vw,44px) clamp(16px,4vw,40px)",
				)}
			>
				<div
					style={s(
						"display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px",
					)}
				>
					{[
						["98.27%", "AKURASI · ACCURACY"],
						["24K", "PARAMETER · PARAMS"],
						["<50ms", "INFERENSI · LATENCY"],
						["10 FPS", "REAL-TIME"],
					].map(([v, l]) => (
						<div
							key={l}
							style={s(
								"background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:22px 20px",
							)}
						>
							<div
								style={s(
									"font:600 30px 'IBM Plex Mono';color:var(--text);letter-spacing:-.02em",
								)}
							>
								{v}
							</div>
							<div
								style={s(
									"font:500 12px 'IBM Plex Mono';color:var(--faint);margin-top:6px;letter-spacing:.03em",
								)}
							>
								{l}
							</div>
						</div>
					))}
				</div>
			</section>

			{/* HOW IT WORKS */}
			<section
				style={s(
					"max-width:1080px;margin:0 auto;padding:clamp(40px,6vw,72px) clamp(16px,4vw,40px)",
				)}
			>
				<div style={s("text-align:center;margin-bottom:44px")}>
					<div
						style={s(
							"font:600 12px 'IBM Plex Mono';color:var(--primary-ink);letter-spacing:.06em",
						)}
					>
						CARA KERJA · HOW IT WORKS
					</div>
					<h2
						style={s(
							"font-weight:600;font-size:clamp(26px,3.4vw,36px);letter-spacing:-.02em;margin:10px 0 0;color:var(--text)",
						)}
					>
						Dari piksel ke keputusan — transparan
					</h2>
				</div>
				<div style={s("display:flex;flex-direction:column;gap:14px")}>
					{[
						[
							"01",
							"Pra-proses Wavelet 4-kanal",
							"Citra difilter dengan transformasi wavelet menjadi 4 kanal — menonjolkan tepi retak mikro, meredam noise tekstur beton.",
						],
						[
							"02",
							"Inferensi LightCrackCNN",
							"CNN ringan (24K parameter) mengklasifikasi Positive/Negative di bawah 50 ms — cukup ringan untuk 10 FPS real-time di perangkat lapangan.",
						],
						[
							"03",
							"Grad-CAM + lapisan GenAI",
							"Heatmap Grad-CAM menyorot area pemicu. Gemini menambah Advisor bersitasi, laporan, asisten multimodal, dan second opinion saat model ragu.",
						],
					].map(([n, t, b]) => (
						<div
							key={n}
							style={s(
								"display:flex;flex-wrap:wrap;align-items:center;gap:22px;background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:24px 26px",
							)}
						>
							<div
								style={s(
									"flex-shrink:0;width:52px;height:52px;border-radius:13px;background:var(--primary-soft);border:1px solid var(--primary-border);display:flex;align-items:center;justify-content:center;font:600 18px 'IBM Plex Mono';color:var(--primary-ink)",
								)}
							>
								{n}
							</div>
							<div style={s("flex:1 1 280px")}>
								<h3
									style={s(
										"font-weight:600;font-size:18px;margin:0;color:var(--text)",
									)}
								>
									{t}
								</h3>
								<p
									style={s(
										"color:var(--muted);margin:6px 0 0;font-size:14.5px;line-height:1.55",
									)}
								>
									{b}
								</p>
							</div>
						</div>
					))}
				</div>
			</section>

			{/* CAPABILITIES GRID */}
			<section
				style={s(
					"max-width:1240px;margin:0 auto;padding:0 clamp(16px,4vw,40px) clamp(40px,6vw,64px)",
				)}
			>
				<div style={s("text-align:center;margin-bottom:36px")}>
					<div
						style={s(
							"font:600 12px 'IBM Plex Mono';color:var(--primary-ink);letter-spacing:.06em",
						)}
					>
						KEMAMPUAN · CAPABILITIES
					</div>
					<h2
						style={s(
							"font-weight:600;font-size:clamp(26px,3.4vw,36px);letter-spacing:-.02em;margin:10px 0 0;color:var(--text)",
						)}
					>
						Satu alur kerja, dari deteksi ke laporan
					</h2>
				</div>
				<div
					style={s(
						"display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px",
					)}
				>
					{CAP_CARDS.map((c, i) => (
						<H
							key={i}
							style="background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:24px"
							hover="border-color:var(--primary-border)"
						>
							<div
								style={s(
									`width:44px;height:44px;border-radius:11px;background:${c.warn ? "var(--warning-soft)" : "var(--primary-soft)"};display:flex;align-items:center;justify-content:center;color:${c.warn ? "var(--warning-ink)" : "var(--primary-ink)"};margin-bottom:16px`,
								)}
							>
								<svg
									width="22"
									height="22"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.8"
									strokeLinecap="round"
									strokeLinejoin="round"
								>
									{c.icon}
								</svg>
							</div>
							<h3
								style={s(
									"font-weight:600;font-size:16px;margin:0;color:var(--text)",
								)}
							>
								{c.title}
							</h3>
							<p
								style={s(
									"color:var(--muted);margin:7px 0 0;font-size:14px;line-height:1.55",
								)}
							>
								{c.bodyJsx || c.body}
							</p>
						</H>
					))}
				</div>
			</section>

			{/* USE CASES */}
			<section
				style={s(
					"border-top:1px solid var(--border);background:var(--surface-2)",
				)}
			>
				<div
					style={s(
						"max-width:1240px;margin:0 auto;padding:clamp(40px,6vw,64px) clamp(16px,4vw,40px)",
					)}
				>
					<div style={s("text-align:center;margin-bottom:36px")}>
						<div
							style={s(
								"font:600 12px 'IBM Plex Mono';color:var(--primary-ink);letter-spacing:.06em",
							)}
						>
							INDUSTRI · USE CASES
						</div>
						<h2
							style={s(
								"font-weight:600;font-size:clamp(26px,3.4vw,36px);letter-spacing:-.02em;margin:10px 0 0;color:var(--text)",
							)}
						>
							Dibuat untuk infrastruktur kritis
						</h2>
					</div>
					<div
						style={s(
							"display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px",
						)}
					>
						{[
							[
								<>
									<path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4"></path>
									<path d="M9 9v.01M9 13v.01M9 17v.01"></path>
								</>,
								"Gedung komersial",
								"Pantau fondasi & dinding pemikul beban lintas portofolio.",
							],
							[
								<path d="M2 12h20M4 12V8m16 4V8M7 12v5m10-5v5M2 17h20"></path>,
								"Jembatan & flyover",
								"Temukan retak tegangan pada bentang baja & beton lebih awal.",
							],
							[
								<path d="M4 20V10a8 8 0 0 1 16 0v10M4 20h16M9 20v-6a3 3 0 0 1 6 0v6"></path>,
								"Terowongan & subway",
								"Deteksi retak & rembesan optimal di kondisi minim cahaya.",
							],
							[
								<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"></path>,
								"Pipa & energi",
								"Jaga kesehatan struktur konduit energi & fasilitas pembangkit.",
							],
						].map(([icon, t, b], i) => (
							<div
								key={i}
								style={s(
									"background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:26px 22px;text-align:center",
								)}
							>
								<svg
									width="34"
									height="34"
									viewBox="0 0 24 24"
									fill="none"
									stroke="var(--primary)"
									strokeWidth="1.6"
									strokeLinecap="round"
									strokeLinejoin="round"
									style={s("margin:0 auto 14px")}
								>
									{icon}
								</svg>
								<h3
									style={s(
										"font-weight:600;font-size:16px;margin:0;color:var(--text)",
									)}
								>
									{t}
								</h3>
								<p
									style={s(
										"color:var(--muted);margin:7px 0 0;font-size:13.5px;line-height:1.5",
									)}
								>
									{b}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* TRUST / SAFETY */}
			<section
				style={s(
					"max-width:1240px;margin:0 auto;padding:clamp(40px,6vw,64px) clamp(16px,4vw,40px)",
				)}
			>
				<div
					style={s(
						"background:var(--surface);border:1px solid var(--border);border-radius:20px;padding:clamp(28px,4vw,44px);display:flex;flex-wrap:wrap;gap:40px;align-items:center",
					)}
				>
					<div style={s("flex:1 1 320px")}>
						<div
							style={s(
								"font:600 12px 'IBM Plex Mono';color:var(--primary-ink);letter-spacing:.06em",
							)}
						>
							KEPERCAYAAN · TRUST
						</div>
						<h2
							style={s(
								"font-weight:600;font-size:clamp(24px,3vw,32px);letter-spacing:-.02em;margin:10px 0 14px;color:var(--text)",
							)}
						>
							Setiap output bisa dipertanggungjawabkan
						</h2>
						<p
							style={s(
								"color:var(--muted);font-size:15px;line-height:1.6;margin:0",
							)}
						>
							Krak.AI dirancang untuk dipercaya: tunjukkan <i>kenapa</i> model
							memutuskan, dari mana sumbernya, dan kapan ia ragu. AI di sini
							membantu triase — bukan menggantikan penilaian engineer.
						</p>
					</div>
					<div
						style={s(
							"flex:1 1 300px;display:flex;flex-direction:column;gap:12px",
						)}
					>
						{[
							[
								<>
									<path d="M2 12s4-8 10-8 10 8 10 8-4 8-10 8-10-8-10-8z"></path>
									<circle cx="12" cy="12" r="3"></circle>
								</>,
								"Explainable — Grad-CAM",
								"Heatmap menyorot area gambar yang memicu deteksi.",
								false,
							],
							[
								<>
									<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
									<path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
								</>,
								"Sitasi sumber",
								"Jawaban Advisor menautkan standar & dokumen acuan.",
								false,
							],
							[
								<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"></path>,
								"Transparan saat ragu",
								"Keyakinan < 70% memicu second opinion VLM otomatis.",
								true,
							],
						].map(([icon, t, b, warn], i) => (
							<div
								key={i}
								style={s("display:flex;gap:13px;align-items:flex-start")}
							>
								<div
									style={s(
										`flex-shrink:0;width:34px;height:34px;border-radius:9px;background:${warn ? "var(--warning-soft)" : "var(--primary-soft)"};color:${warn ? "var(--warning-ink)" : "var(--primary-ink)"};display:flex;align-items:center;justify-content:center`,
									)}
								>
									<svg
										width="17"
										height="17"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
									>
										{icon}
									</svg>
								</div>
								<div>
									<div
										style={s(
											"font-weight:600;font-size:14.5px;color:var(--text)",
										)}
									>
										{t}
									</div>
									<div
										style={s(
											"color:var(--muted);font-size:13.5px;line-height:1.5",
										)}
									>
										{b}
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* FAQ */}
			<section
				style={s(
					"max-width:820px;margin:0 auto;padding:clamp(20px,3vw,32px) clamp(16px,4vw,40px) clamp(40px,6vw,64px)",
				)}
			>
				<div style={s("text-align:center;margin-bottom:32px")}>
					<div
						style={s(
							"font:600 12px 'IBM Plex Mono';color:var(--primary-ink);letter-spacing:.06em",
						)}
					>
						FAQ
					</div>
					<h2
						style={s(
							"font-weight:600;font-size:clamp(26px,3.4vw,36px);letter-spacing:-.02em;margin:10px 0 0;color:var(--text)",
						)}
					>
						Pertanyaan umum
					</h2>
				</div>
				<div style={s("display:flex;flex-direction:column")}>
					{FAQS.map((f, i) => (
						<div key={i} style={s("border-bottom:1px solid var(--border)")}>
							<button
								onClick={() => setFaqOpen((v) => (v === i ? -1 : i))}
								style={s(
									"width:100%;display:flex;justify-content:space-between;align-items:center;gap:16px;background:none;border:0;padding:20px 4px;text-align:left;font:500 16.5px 'IBM Plex Sans';color:var(--text)",
								)}
							>
								{f.q}
								<span style={s("flex-shrink:0;color:var(--primary)")}>
									<svg
										width="20"
										height="20"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										style={{
											transform: faqOpen === i ? "rotate(180deg)" : "none",
											transition: "transform .2s",
										}}
									>
										<path d="M6 9l6 6 6-6"></path>
									</svg>
								</span>
							</button>
							{faqOpen === i && (
								<p
									style={s(
										"margin:0;padding:0 4px 20px;color:var(--muted);font-size:14.5px;line-height:1.65",
									)}
								>
									{f.a}
								</p>
							)}
						</div>
					))}
				</div>
			</section>

			{/* CTA */}
			<section
				style={s(
					"max-width:1240px;margin:0 auto;padding:0 clamp(16px,4vw,40px) clamp(48px,7vw,80px)",
				)}
			>
				<div
					style={s(
						"border-radius:24px;background:linear-gradient(135deg,var(--primary),var(--primary-ink));padding:clamp(40px,6vw,72px) clamp(20px,4vw,48px);text-align:center;color:#fff;position:relative;overflow:hidden",
					)}
				>
					<div
						style={s(
							"position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.16) 1px,transparent 1px);background-size:22px 22px;opacity:.5",
						)}
					></div>
					<div style={s("position:relative")}>
						<h2
							style={s(
								"font-weight:600;font-size:clamp(28px,4vw,42px);letter-spacing:-.02em;margin:0;color:#fff",
							)}
						>
							Siap modernisasi inspeksi?
						</h2>
						<p
							style={s(
								"font-size:clamp(15px,1.8vw,18px);opacity:.92;max-width:540px;margin:14px auto 30px",
							)}
						>
							Mulai deteksi retak real-time dengan bukti yang bisa kamu
							pertanggungjawabkan.
						</p>
						<div
							style={s(
								"display:flex;flex-wrap:wrap;justify-content:center;gap:12px",
							)}
						>
							<button
								onClick={go("/live")}
								style={s(
									"background:#fff;color:var(--primary-ink);border:0;font-weight:600;font-size:15px;padding:14px 26px;border-radius:12px",
								)}
							>
								Mulai sekarang
							</button>
							<H
								as="button"
								onClick={go("/about")}
								style="background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.4);font-weight:600;font-size:15px;padding:14px 26px;border-radius:12px"
								hover="background:rgba(255,255,255,.2)"
							>
								Pelajari lebih lanjut
							</H>
						</div>
					</div>
				</div>
			</section>
		</div>
	);
};

export default Home;
