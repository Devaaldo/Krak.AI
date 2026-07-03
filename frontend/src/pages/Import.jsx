import React, { useState, useRef, useEffect } from "react";
import { H, Markdown } from "../lib/ui";
import { s } from "../lib/style";

const THRESHOLD = 70;

const SAMPLES = {
	crack: { label: "Positive", conf: 96, latency: 42 },
	safe: { label: "Negative", conf: 99, latency: 41 },
	hair: { label: "Positive", conf: 68, latency: 47 },
	user: { label: "Positive", conf: 87, latency: 44 },
};

const ADV_REPLIES = [
	{
		text: "Retak umumnya dianggap **struktural** bila lebarnya melebihi **0,3 mm**, terus melebar, atau muncul pada elemen pemikul beban (kolom, balok, pelat). Retak diagonal pada kolom dan retak lentur di tengah bentang balok perlu perhatian khusus.",
		cites: [
			{ name: "ACI-224R.pdf · §2.3", snippet: '"Crack widths exceeding 0.3 mm in aggressive environments may require corrective measures…"' },
			{ name: "SNI-2847:2019", snippet: '"Batasan lebar retak untuk beton struktural pada kondisi layan mengikuti kelas paparan lingkungan…"' },
		],
	},
	{
		text: "Gunakan **crack gauge** (kartu pembanding) atau **crack microscope** untuk presisi 0,05 mm. Ukur pada titik terlebar, catat lokasi + orientasi, dan ulangi pengukuran berkala di titik yang sama untuk memantau perkembangan.",
		cites: [{ name: "ACI-224.1R.pdf · §4", snippet: '"Causes, evaluation, and repair of cracks — measurement methods include comparator cards and optical microscopes…"' }],
	},
];

function buildReportMd(sample) {
	const sm = SAMPLES[sample] || SAMPLES.crack;
	const pos = sm.label === "Positive";
	return [
		"## Laporan Inspeksi Retak",
		"**Tanggal:** 2 Juli 2026 · **Sumber:** Import gambar",
		"### Hasil deteksi",
		"- **Klasifikasi:** " + sm.label + (pos ? " (retak terdeteksi)" : " (tidak ada retak)"),
		"- **Confidence:** " + sm.conf + "%",
		"- **Latensi inferensi:** " + sm.latency + " ms · LightCrackCNN (24K parameter)",
		"- **Explainability:** heatmap Grad-CAM tersedia pada lampiran",
		"### Interpretasi",
		pos
			? sm.conf < 70
				? "Model mendeteksi indikasi retak dengan keyakinan rendah. Second opinion Gemini Vision menilai retak rambut (< 0,3 mm), kemungkinan retak susut plastis."
				: "Terdeteksi retak dengan keyakinan tinggi pada area yang disorot heatmap. Pola menunjukkan retak memanjang dengan cabang sekunder."
			: "Tidak ditemukan indikasi retak pada permukaan yang dianalisis.",
		"### Rekomendasi",
		pos
			? "1. Ukur lebar retak dengan crack gauge\n2. Dokumentasikan lokasi & orientasi\n3. Pantau perkembangan secara berkala\n4. Eskalasi ke engineer struktur bila lebar > 0,3 mm"
			: "1. Lanjutkan jadwal inspeksi rutin\n2. Simpan citra sebagai baseline pembanding",
		"---",
		"*Hasil AI untuk triase awal — bukan pengganti inspeksi engineer berlisensi.*",
	].join("\n\n");
}

const ImportPage = () => {
	const [stage, setStage] = useState("empty"); // empty | loading | result
	const [sample, setSample] = useState(null);
	const [userSrc, setUserSrc] = useState(null);
	const [drag, setDrag] = useState(false);
	const [showCam, setShowCam] = useState(true);
	const [camOp, setCamOp] = useState(70);
	const [vlm, setVlm] = useState("idle"); // idle | loading | ready
	const [repStage, setRepStage] = useState("idle"); // idle | loading | ready
	const [advMsgs, setAdvMsgs] = useState([]);
	const [advInput, setAdvInput] = useState("");
	const [advTyping, setAdvTyping] = useState(false);
	const [advRateLimited, setAdvRateLimited] = useState(false);
	const [advCiteOpen, setAdvCiteOpen] = useState(null);

	const timers = useRef({});
	const clearTimers = () => {
		Object.values(timers.current).forEach((t) => t && clearTimeout(t));
		timers.current = {};
	};
	useEffect(() => () => clearTimers(), []);

	const analyze = (smp, src) => {
		clearTimers();
		setStage("loading");
		setSample(smp);
		setUserSrc(src || null);
		setVlm("idle");
		setRepStage("idle");
		timers.current.imp = setTimeout(() => {
			setStage("result");
			if (SAMPLES[smp].conf < THRESHOLD) {
				setVlm("loading");
				timers.current.vlm = setTimeout(() => setVlm("ready"), 1600);
			}
		}, 1400);
	};

	const reset = () => {
		clearTimers();
		setStage("empty");
		setSample(null);
		setUserSrc(null);
		setVlm("idle");
		setRepStage("idle");
	};

	const onFilePick = (e) => {
		const f = e.target.files && e.target.files[0];
		if (f) {
			const rd = new FileReader();
			rd.onload = () => analyze("user", rd.result);
			rd.readAsDataURL(f);
		}
	};

	const onDrop = (e) => {
		e.preventDefault();
		setDrag(false);
		const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
		if (f && f.type.startsWith("image/")) {
			const rd = new FileReader();
			rd.onload = () => analyze("user", rd.result);
			rd.readAsDataURL(f);
		} else analyze("crack", null);
	};

	const genReport = () => {
		setRepStage("loading");
		timers.current.rep = setTimeout(() => setRepStage("ready"), 1600);
	};

	const downloadReport = () => {
		const blob = new Blob([buildReportMd(sample)], { type: "text/markdown" });
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);
		a.download = "laporan-inspeksi-krakai.md";
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 4000);
	};

	const advSend = (text) => {
		if (advTyping) return;
		const userCount = advMsgs.filter((m) => m.role === "user").length;
		if (userCount >= 3) {
			setAdvRateLimited(true);
			setAdvInput("");
			return;
		}
		setAdvMsgs((prev) => [...prev, { role: "user", text }]);
		setAdvInput("");
		setAdvCiteOpen(null);
		setAdvTyping(true);
		timers.current.adv = setTimeout(() => {
			const reply = ADV_REPLIES[userCount % ADV_REPLIES.length];
			setAdvTyping(false);
			setAdvMsgs((prev) => [...prev, { role: "ai", text: reply.text, cites: reply.cites }]);
		}, 1400);
	};

	const sm = SAMPLES[sample] || { label: "Negative", conf: 0, latency: 0 };
	const pos = stage === "result" && sm.label === "Positive";
	const uncertain = stage === "result" && sm.conf < THRESHOLD;
	const isHair = sample === "hair";
	const dotColor = uncertain ? "var(--warning)" : pos ? "var(--danger)" : "var(--success)";
	const dotHalo = uncertain ? "var(--warning-soft)" : pos ? "var(--danger-soft)" : "var(--success-soft)";
	const barBg = uncertain
		? "linear-gradient(90deg,var(--warning),var(--warning-ink))"
		: pos
		? "linear-gradient(90deg,var(--warning),var(--danger))"
		: "linear-gradient(90deg,var(--primary),var(--success))";
	const heatOp = pos && showCam ? (camOp / 100) * (isHair ? 0.6 : 1) : 0;
	const crackOp = sm.label === "Positive" ? (isHair ? 0.55 : 1) : 0;
	const advEmpty = advMsgs.length === 0 && !advTyping;

	return (
		<div>
			<section style={s("max-width:1240px;margin:0 auto;padding:clamp(24px,4vw,44px) clamp(16px,4vw,40px) clamp(48px,6vw,72px)")}>
				<div style={s("margin-bottom:22px")}>
					<div style={s("font:600 12px 'IBM Plex Mono';color:var(--primary-ink);letter-spacing:.06em")}>IMPORT · ANALISIS GAMBAR</div>
					<h1 style={s("font-weight:600;font-size:clamp(26px,3.6vw,36px);letter-spacing:-.02em;margin:8px 0 0;color:var(--text)")}>Analisis satu gambar, dapatkan buktinya</h1>
				</div>

				<div style={s("display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start")}>
					{/* LEFT */}
					<div style={s("flex:2 1 460px;min-width:300px;display:flex;flex-direction:column;gap:14px")}>
						{stage === "empty" && (
							<>
								<div
									onDragOver={(e) => { e.preventDefault(); if (!drag) setDrag(true); }}
									onDragLeave={() => setDrag(false)}
									onDrop={onDrop}
									style={{ ...s("background:var(--surface);border-radius:18px;padding:clamp(36px,6vw,64px) 24px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;transition:border-color .2s"), border: `2px dashed ${drag ? "var(--primary)" : "var(--border-strong)"}` }}
								>
									<div style={s("width:60px;height:60px;border-radius:16px;background:var(--primary-soft);border:1px solid var(--primary-border);display:flex;align-items:center;justify-content:center;color:var(--primary-ink)")}>
										<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="M17 8l-5-5-5 5M12 3v12"></path></svg>
									</div>
									<div><div style={s("font-weight:600;font-size:17px;color:var(--text)")}>Tarik &amp; letakkan foto beton di sini</div><div style={s("color:var(--muted);font-size:14px;margin-top:5px")}>JPG / PNG hingga 10 MB — difoto tegak lurus permukaan untuk hasil terbaik.</div></div>
									<H as="label" htmlFor="impFile" style="display:inline-flex;align-items:center;gap:8px;background:var(--primary);color:var(--on-primary);font-weight:600;font-size:14px;padding:12px 22px;border-radius:11px;cursor:pointer;box-shadow:var(--shadow-sm)" hover="filter:brightness(1.05)">Pilih file</H>
									<input type="file" id="impFile" accept="image/*" onChange={onFilePick} style={{ display: "none" }} />
									<div style={s("font:500 11px 'IBM Plex Mono';color:var(--faint)")}>batas 30 permintaan/menit</div>
								</div>
								<div style={s("display:flex;flex-wrap:wrap;gap:8px;align-items:center")}>
									<span style={s("font:500 12px 'IBM Plex Mono';color:var(--faint)")}>atau coba contoh:</span>
									<H as="button" onClick={() => analyze("crack", null)} style="background:var(--surface);border:1px solid var(--border);border-radius:100px;padding:8px 15px;font:500 13px 'IBM Plex Sans';color:var(--text-2)" hover="border-color:var(--danger-border);color:var(--danger-ink)">Retak jelas</H>
									<H as="button" onClick={() => analyze("safe", null)} style="background:var(--surface);border:1px solid var(--border);border-radius:100px;padding:8px 15px;font:500 13px 'IBM Plex Sans';color:var(--text-2)" hover="border-color:var(--success-border);color:var(--success-ink)">Permukaan aman</H>
									<H as="button" onClick={() => analyze("hair", null)} style="background:var(--surface);border:1px solid var(--border);border-radius:100px;padding:8px 15px;font:500 13px 'IBM Plex Sans';color:var(--text-2)" hover="border-color:var(--warning-border);color:var(--warning-ink)">Retak rambut (ragu)</H>
								</div>
							</>
						)}

						{stage === "loading" && (
							<div style={s("background:var(--surface);border:1px solid var(--border);border-radius:18px;overflow:hidden")}>
								<div style={s("aspect-ratio:16/10;position:relative;background:linear-gradient(90deg,var(--surface-3) 25%,var(--surface-2) 37%,var(--surface-3) 63%);background-size:560px 100%;animation:klshimmer 1.3s linear infinite;display:flex;align-items:center;justify-content:center")}>
									<div style={s("display:flex;flex-direction:column;align-items:center;gap:14px")}><div style={s("width:40px;height:40px;border-radius:50%;border:3px solid var(--border);border-top-color:var(--primary);animation:klspin .8s linear infinite")}></div><div style={s("font:600 13px 'IBM Plex Mono';color:var(--muted)")}>Menganalisis… wavelet → CNN → Grad-CAM</div></div>
								</div>
								<div style={s("padding:16px;display:flex;flex-direction:column;gap:9px")}><div style={s("height:14px;width:40%;border-radius:7px;background:var(--surface-3)")}></div><div style={s("height:10px;width:70%;border-radius:5px;background:var(--surface-3)")}></div></div>
							</div>
						)}

						{stage === "result" && (
							<>
								<div style={s("background:var(--surface);border:1px solid var(--border);border-radius:18px;overflow:hidden;box-shadow:var(--shadow-sm)")}>
									<div style={s("position:relative;aspect-ratio:16/10;background:#1a1917;overflow:hidden")}>
										{userSrc ? (
											<img src={userSrc} alt="Gambar yang diunggah" style={s("position:absolute;inset:0;width:100%;height:100%;object-fit:cover")} />
										) : (
											<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" style={s("position:absolute;inset:0;width:100%;height:100%")}>
												<defs><filter id="imGrain"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="5" seed="5" stitchTiles="stitch"></feTurbulence><feColorMatrix type="saturate" values="0"></feColorMatrix></filter></defs>
												<rect width="640" height="400" fill="#b9b2a6"></rect>
												<rect width="640" height="400" filter="url(#imGrain)" opacity=".33" style={{ mixBlendMode: "multiply" }}></rect>
												<line x1="0" y1="140" x2="640" y2="134" stroke="#8d8779" strokeWidth="1.6" opacity=".3"></line>
												<g strokeLinecap="round" fill="none" style={{ opacity: crackOp }}>
													<path d="M350,10 C336,78 366,128 340,186 S310,266 352,316 S370,368 346,398" stroke="#e3ddd0" strokeWidth={isHair ? 3 : 6} opacity=".5" transform="translate(-2,-2)"></path>
													<path d="M350,10 C336,78 366,128 340,186 S310,266 352,316 S370,368 346,398" stroke="#241f19" strokeWidth={isHair ? 1.6 : 3.2}></path>
													<path d="M340,186 C372,196 400,188 438,210" stroke="#241f19" strokeWidth={isHair ? 1 : 2.2}></path>
												</g>
											</svg>
										)}
										<div style={{ ...s("position:absolute;inset:0;background:radial-gradient(170px 140px at 54% 46%,rgba(218,24,42,.6),rgba(255,142,0,.4) 40%,rgba(40,90,255,.14) 68%,transparent 82%);mix-blend-mode:multiply;transition:opacity .3s"), opacity: heatOp }}></div>
										{pos && <div style={s("position:absolute;left:41%;top:20%;width:25%;height:60%;border:2px dashed rgba(255,255,255,.9);border-radius:6px")}></div>}
										<div style={s("position:absolute;top:12px;right:12px;display:inline-flex;align-items:center;gap:6px;background:rgba(16,24,23,.72);backdrop-filter:blur(6px);color:#fff;font:600 10px 'IBM Plex Mono';padding:6px 10px;border-radius:7px")}>GRAD-CAM {showCam ? "ON" : "OFF"}</div>
									</div>
									<div style={s("display:flex;flex-wrap:wrap;align-items:center;gap:14px;padding:13px 16px;border-top:1px solid var(--border)")}>
										<button onClick={() => setShowCam((v) => !v)} role="switch" aria-checked={showCam} style={s("display:inline-flex;align-items:center;gap:8px;background:none;border:0;padding:4px;font:600 12px 'IBM Plex Mono';color:var(--text-2)")}>
											<span style={{ ...s("position:relative;width:34px;height:20px;border-radius:100px;transition:background .2s"), background: showCam ? "var(--primary)" : "var(--border-strong)" }}>
												<span style={{ ...s("position:absolute;top:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:left .2s"), left: showCam ? "16px" : "2px" }}></span>
											</span>GRAD-CAM
										</button>
										<div style={s("flex:1;display:flex;align-items:center;gap:10px;min-width:150px")}>
											<span style={s("font:500 11px 'IBM Plex Mono';color:var(--faint)")}>opacity</span>
											<input type="range" min="0" max="100" value={camOp} onChange={(e) => setCamOp(Number(e.target.value))} aria-label="Opasitas heatmap" style={s("flex:1;accent-color:var(--primary);height:5px")} />
											<span style={s("font:600 11px 'IBM Plex Mono';color:var(--primary-ink);min-width:34px;text-align:right")}>{camOp}%</span>
										</div>
										<H as="button" onClick={reset} style="display:inline-flex;align-items:center;gap:7px;background:var(--surface);color:var(--text);border:1px solid var(--border-strong);font-weight:600;font-size:13px;padding:9px 15px;border-radius:10px" hover="background:var(--surface-3)">↺ Analisis lain</H>
									</div>
								</div>

								<div style={s("background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:20px;box-shadow:var(--shadow-sm)")}>
									<div style={s("display:flex;align-items:center;gap:11px")}>
										<span style={{ ...s("width:12px;height:12px;border-radius:50%"), background: dotColor, boxShadow: `0 0 0 4px ${dotHalo}` }}></span>
										<div style={s("font-weight:700;font-size:19px;color:var(--text);letter-spacing:-.01em")}>{uncertain ? "Indikasi retak (ragu)" : pos ? "Retak terdeteksi" : "Tidak ada retak"}</div>
										<div style={{ ...s("margin-left:auto;font:700 27px 'IBM Plex Sans';letter-spacing:-.02em"), color: dotColor }}>{sm.conf}<span style={{ fontSize: "15px" }}>%</span></div>
									</div>
									<div style={s("height:8px;background:var(--surface-3);border-radius:5px;margin-top:13px;position:relative;overflow:hidden")}><div style={{ ...s("position:absolute;left:0;top:0;bottom:0;border-radius:5px;transition:width .6s"), width: sm.conf + "%", background: barBg }}></div></div>
									<div style={s("display:flex;justify-content:space-between;font:500 10.5px 'IBM Plex Mono';color:var(--faint);margin-top:7px")}><span>confidence</span><span>{sm.label} · {sm.latency}ms</span></div>
								</div>

								{uncertain && (
									<div style={s("background:var(--warning-soft);border:1px solid var(--warning-border);border-radius:16px;padding:18px 20px")}>
										<div style={s("display:flex;align-items:center;gap:9px;flex-wrap:wrap")}>
											<span style={s("width:8px;height:8px;border-radius:50%;background:var(--warning)")}></span>
											<div style={s("font-weight:700;font-size:14.5px;color:var(--warning-ink)")}>Second Opinion — model ragu ({sm.conf}% &lt; {THRESHOLD}%)</div>
											<div style={s("margin-left:auto;font:600 10.5px 'IBM Plex Mono';background:var(--surface);color:var(--warning-ink);border:1px solid var(--warning-border);padding:4px 9px;border-radius:7px")}>Gemini Vision</div>
										</div>
										{vlm === "loading" && (
											<div style={s("display:flex;align-items:center;gap:10px;margin-top:12px")}><div style={s("width:16px;height:16px;border-radius:50%;border:2px solid var(--warning-border);border-top-color:var(--warning-ink);animation:klspin .8s linear infinite")}></div><span style={s("font-size:13px;color:var(--warning-ink)")}>Meminta pendapat kedua…</span></div>
										)}
										{vlm === "ready" && (
											<>
												<p style={s("margin:11px 0 0;font-size:13.5px;line-height:1.6;color:var(--warning-ink)")}>Tampak <b>retak rambut (hairline)</b> arah diagonal dengan lebar &lt; 0,3 mm. Kemungkinan retak susut plastis, belum berdampak struktural. Disarankan <b>pantau berkala dan ukur lebar</b> dengan crack gauge; eskalasi bila melebar.</p>
												<div style={s("font:500 10.5px 'IBM Plex Mono';color:var(--warning-ink);opacity:.7;margin-top:10px")}>⚠ Output AI — verifikasi oleh engineer berlisensi.</div>
											</>
										)}
									</div>
								)}
							</>
						)}
					</div>

					{/* RIGHT: report + advisor */}
					<div style={s("flex:1 1 340px;min-width:300px;display:flex;flex-direction:column;gap:14px")}>
						{/* REPORT */}
						<div style={s("background:var(--surface);border:1px solid var(--border);border-radius:16px;box-shadow:var(--shadow-sm);overflow:hidden")}>
							<div style={s("display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 18px;border-bottom:1px solid var(--border)")}>
								<div style={s("display:flex;align-items:center;gap:9px")}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--primary-ink)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6M9 14h6M9 17h4"></path></svg><div style={s("font-weight:600;font-size:14.5px;color:var(--text)")}>Laporan inspeksi</div></div>
								<div style={s("font:500 10px 'IBM Plex Mono';color:var(--faint)")}>10 req/menit</div>
							</div>
							{repStage === "idle" && (
								<div style={s("padding:20px 18px")}>
									{stage === "result" ? (
										<>
											<p style={s("margin:0 0 14px;font-size:13.5px;line-height:1.55;color:var(--muted)")}>Rangkum hasil deteksi ini menjadi laporan Markdown siap unduh.</p>
											<H as="button" onClick={genReport} style="width:100%;background:var(--primary);color:var(--on-primary);border:0;font-weight:600;font-size:14px;padding:12px;border-radius:11px" hover="filter:brightness(1.05)">Buat laporan</H>
										</>
									) : (
										<p style={s("margin:0;font-size:13.5px;line-height:1.55;color:var(--faint)")}>Analisis sebuah gambar terlebih dahulu — tombol laporan aktif setelah ada hasil.</p>
									)}
								</div>
							)}
							{repStage === "loading" && (
								<div style={s("padding:20px 18px;display:flex;flex-direction:column;gap:9px")}>
									<div style={s("display:flex;align-items:center;gap:9px;margin-bottom:4px")}><div style={s("width:15px;height:15px;border-radius:50%;border:2px solid var(--border);border-top-color:var(--primary);animation:klspin .8s linear infinite")}></div><span style={s("font:600 12px 'IBM Plex Mono';color:var(--muted)")}>Menyusun laporan…</span></div>
									<div style={s("height:11px;width:82%;border-radius:6px;background:var(--surface-3)")}></div>
									<div style={s("height:11px;width:64%;border-radius:6px;background:var(--surface-3)")}></div>
									<div style={s("height:11px;width:74%;border-radius:6px;background:var(--surface-3)")}></div>
								</div>
							)}
							{repStage === "ready" && (
								<>
									<div style={s("max-height:290px;overflow-y:auto;padding:16px 18px;font-size:13px;line-height:1.6;color:var(--text-2)")}><Markdown text={buildReportMd(sample)} /></div>
									<div style={s("padding:12px 18px;border-top:1px solid var(--border);display:flex;gap:9px")}>
										<H as="button" onClick={downloadReport} style="flex:1;display:inline-flex;align-items:center;justify-content:center;gap:7px;background:var(--primary);color:var(--on-primary);border:0;font-weight:600;font-size:13.5px;padding:11px;border-radius:10px" hover="filter:brightness(1.05)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"></path></svg>Unduh .md</H>
										<H as="button" onClick={genReport} style="background:var(--surface);color:var(--text-2);border:1px solid var(--border-strong);font-weight:600;font-size:13.5px;padding:11px 14px;border-radius:10px" hover="background:var(--surface-3)">↺</H>
									</div>
								</>
							)}
						</div>

						{/* ADVISOR */}
						<div style={s("background:var(--surface);border:1px solid var(--border);border-radius:16px;box-shadow:var(--shadow-sm);overflow:hidden;display:flex;flex-direction:column")}>
							<div style={s("display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 18px;border-bottom:1px solid var(--border)")}>
								<div style={s("display:flex;align-items:center;gap:9px")}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--primary-ink)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-9 8.3 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7A8.38 8.38 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5z"></path></svg><div style={s("font-weight:600;font-size:14.5px;color:var(--text)")}>Advisor <span style={s("font:500 11px 'IBM Plex Mono';color:var(--faint)")}>RAG + sitasi</span></div></div>
								<div style={s("font:500 10px 'IBM Plex Mono';color:var(--faint)")}>15 req/menit</div>
							</div>
							<div style={s("padding:14px 16px;display:flex;flex-direction:column;gap:12px;max-height:340px;overflow-y:auto")}>
								{advEmpty && (
									<>
										<div style={s("font-size:13px;line-height:1.55;color:var(--muted)")}>Tanya apa pun soal retak beton — jawaban menyertakan sitasi knowledge base.</div>
										<div style={s("display:flex;flex-wrap:wrap;gap:7px")}>
											<H as="button" onClick={() => advSend("Kapan retak dianggap struktural?")} style="background:var(--primary-soft);border:1px solid var(--primary-border);border-radius:100px;padding:7px 13px;font:500 12.5px 'IBM Plex Sans';color:var(--primary-ink)" hover="filter:brightness(.97)">Kapan retak dianggap struktural?</H>
											<H as="button" onClick={() => advSend("Bagaimana cara mengukur lebar retak?")} style="background:var(--primary-soft);border:1px solid var(--primary-border);border-radius:100px;padding:7px 13px;font:500 12.5px 'IBM Plex Sans';color:var(--primary-ink)" hover="filter:brightness(.97)">Cara mengukur lebar retak?</H>
										</div>
									</>
								)}
								{advMsgs.map((m, i) => {
									const isUser = m.role === "user";
									return (
										<div key={i} style={{ ...s("display:flex;flex-direction:column;gap:6px"), alignItems: isUser ? "flex-end" : "flex-start" }}>
											<div style={{ ...s("max-width:88%;border-radius:13px;padding:10px 13px;font-size:13.5px;line-height:1.55"), background: isUser ? "var(--primary)" : "var(--surface-2)", border: `1px solid ${isUser ? "var(--primary)" : "var(--border)"}`, color: isUser ? "var(--on-primary)" : "var(--text-2)", borderRadius: isUser ? "13px 13px 4px 13px" : "13px 13px 13px 4px" }}>
												{isUser ? m.text : <Markdown text={m.text} />}
											</div>
											{m.cites && m.cites.length > 0 && (
												<>
													<div style={s("display:flex;flex-wrap:wrap;gap:6px;max-width:88%")}>
														{m.cites.map((c, j) => {
															const key = i + "-" + j;
															const open = advCiteOpen === key;
															return (
																<H key={j} as="button" onClick={() => setAdvCiteOpen((prev) => (prev === key ? null : key))} style="display:inline-flex;align-items:center;gap:5px;background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:5px 9px;font:500 10.5px 'IBM Plex Mono';color:var(--muted)" hover="border-color:var(--primary-border);color:var(--primary-ink)">
																	<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 3v5h5"></path><path d="M19 21H5V3h9l5 5v13z"></path></svg>{c.name} {open ? "−" : "+"}
																</H>
															);
														})}
													</div>
													{m.cites.map((c, j) => {
														const key = i + "-" + j;
														return advCiteOpen === key ? (
															<div key={"snip" + j} style={s("max-width:88%;font-size:12px;line-height:1.55;color:var(--muted);font-style:italic;border-left:2px solid var(--primary-border);padding:2px 0 2px 10px")}>{c.snippet}</div>
														) : null;
													})}
												</>
											)}
										</div>
									);
								})}
								{advTyping && (
									<div style={s("display:inline-flex;gap:4px;background:var(--surface-2);border:1px solid var(--border);border-radius:12px 12px 12px 4px;padding:11px 14px;width:fit-content")}>
										<span style={s("width:6px;height:6px;border-radius:50%;background:var(--faint);animation:kldot 1.2s infinite")}></span><span style={s("width:6px;height:6px;border-radius:50%;background:var(--faint);animation:kldot 1.2s .15s infinite")}></span><span style={s("width:6px;height:6px;border-radius:50%;background:var(--faint);animation:kldot 1.2s .3s infinite")}></span>
									</div>
								)}
								{advRateLimited && (
									<div style={s("display:flex;gap:9px;align-items:flex-start;background:var(--warning-soft);border:1px solid var(--warning-border);border-radius:12px;padding:11px 13px")}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--warning-ink)" strokeWidth="2" strokeLinecap="round" style={s("flex-shrink:0;margin-top:2px")}><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg><span style={s("font-size:12.5px;line-height:1.5;color:var(--warning-ink)")}>Batas 15 permintaan/menit tercapai — coba lagi sebentar lagi ya.</span></div>
								)}
							</div>
							<div style={s("display:flex;gap:8px;padding:12px 14px;border-top:1px solid var(--border)")}>
								<input type="text" value={advInput} onChange={(e) => setAdvInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && advInput.trim()) advSend(advInput.trim()); }} placeholder="Tulis pertanyaan…" aria-label="Pertanyaan untuk Advisor" style={s("flex:1;min-width:0;background:var(--surface-2);border:1px solid var(--border);border-radius:11px;padding:11px 14px;font-size:13.5px;color:var(--text);outline:none")} />
								<H as="button" onClick={() => { if (advInput.trim()) advSend(advInput.trim()); }} aria-label="Kirim" style="width:42px;height:42px;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:var(--primary);color:var(--on-primary);border:0;border-radius:11px" hover="filter:brightness(1.05)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"></path></svg></H>
							</div>
						</div>

						<div style={s("display:flex;align-items:flex-start;gap:8px;background:var(--warning-soft);border:1px solid var(--warning-border);border-radius:12px;padding:11px 13px")}>
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--warning-ink)" strokeWidth="2" strokeLinecap="round" style={s("flex-shrink:0;margin-top:2px")}><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"></path></svg>
							<span style={s("font-size:12px;line-height:1.5;color:var(--warning-ink)")}>Hasil AI untuk triase awal — bukan pengganti inspeksi engineer berlisensi.</span>
						</div>
					</div>
				</div>
			</section>
		</div>
	);
};

export default ImportPage;
