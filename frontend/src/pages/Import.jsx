import React, { useState, useRef, useEffect } from "react";
import { H, Markdown, StatusIcon } from "../lib/ui";
import { s, useApp } from "../lib/style";
import {
	predictImage,
	generateReport,
	askAdvisor,
	validateImageFile,
	urlToFile,
} from "../lib/api";

const THRESHOLD = 70;

// Gambar contoh nyata dari dataset (Özgenel concrete crack), disajikan dari /public/samples.
const SAMPLES = [
	{
		label: "Contoh retak",
		src: "/samples/crack-1.jpg",
		hover: "border-color:var(--danger-border);color:var(--danger-ink)",
	},
	{
		label: "Permukaan mulus",
		src: "/samples/clean-1.jpg",
		hover: "border-color:var(--success-border);color:var(--success-ink)",
	},
	{
		label: "Retak diagonal",
		src: "/samples/crack-3.jpg",
		hover: "border-color:var(--danger-border);color:var(--danger-ink)",
	},
];

const ImportPage = () => {
	const [stage, setStage] = useState("empty"); // empty | loading | result | error
	const [result, setResult] = useState(null); // { label, confidence, gradcam, second_opinion }
	const [userSrc, setUserSrc] = useState(null);
	const [errorMsg, setErrorMsg] = useState("");
	const [drag, setDrag] = useState(false);
	const [showCam, setShowCam] = useState(true);
	const [camOp, setCamOp] = useState(70);

	const [repStage, setRepStage] = useState("idle"); // idle | loading | ready | error
	const [repMd, setRepMd] = useState("");
	const [repError, setRepError] = useState("");

	const [advMsgs, setAdvMsgs] = useState([]);
	const [advInput, setAdvInput] = useState("");
	const [advTyping, setAdvTyping] = useState(false);
	const [advCiteOpen, setAdvCiteOpen] = useState(null);

	const { health } = useApp();
	const genaiOff = health && !health.genai_text;

	const mounted = useRef(true);
	useEffect(() => () => (mounted.current = false), []);

	const rejectFile = (msg) => {
		setResult(null);
		setErrorMsg(msg);
		setStage("error");
	};

	const analyzeFile = async (file, previewSrc) => {
		setStage("loading");
		setResult(null);
		setRepStage("idle");
		setRepMd("");
		setErrorMsg("");
		if (previewSrc) setUserSrc(previewSrc);
		else {
			const rd = new FileReader();
			rd.onload = () => mounted.current && setUserSrc(rd.result);
			rd.onerror = () => mounted.current && setUserSrc(null);
			rd.readAsDataURL(file);
		}
		try {
			const res = await predictImage(file);
			if (!mounted.current) return;
			setResult(res);
			setStage("result");
		} catch (e) {
			if (!mounted.current) return;
			setErrorMsg(e.message || "Gagal menganalisis gambar.");
			setStage("error");
		}
	};

	const onFilePick = (e) => {
		const f = e.target.files && e.target.files[0];
		if (!f) return;
		const err = validateImageFile(f);
		if (err) rejectFile(err);
		else analyzeFile(f);
	};

	const onDrop = (e) => {
		e.preventDefault();
		setDrag(false);
		const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
		if (!f) return;
		const err = validateImageFile(f);
		if (err) rejectFile(err);
		else analyzeFile(f);
	};

	const runSample = async (src) => {
		try {
			const file = await urlToFile(src, "contoh.jpg");
			analyzeFile(file, src);
		} catch {
			rejectFile("Gagal memuat gambar contoh.");
		}
	};

	const reset = () => {
		setStage("empty");
		setResult(null);
		setUserSrc(null);
		setRepStage("idle");
		setRepMd("");
	};

	const genReport = async () => {
		if (!result) return;
		setRepStage("loading");
		setRepError("");
		try {
			const res = await generateReport({
				label: result.label,
				confidence: result.confidence,
				metadata: {
					sumber: "Import gambar",
					second_opinion: !!result.second_opinion,
				},
			});
			if (!mounted.current) return;
			setRepMd(res.report_markdown);
			setRepStage("ready");
		} catch (e) {
			if (!mounted.current) return;
			setRepError(e.message || "Gagal membuat laporan.");
			setRepStage("error");
		}
	};

	const downloadReport = () => {
		const url = URL.createObjectURL(
			new Blob([repMd], { type: "text/markdown" }),
		);
		const a = document.createElement("a");
		a.href = url;
		a.download = "laporan-inspeksi-krakai.md";
		a.addEventListener(
			"click",
			() => setTimeout(() => URL.revokeObjectURL(url), 0),
			{ once: true },
		);
		a.click();
	};

	const advSend = async (text) => {
		if (advTyping) return;
		setAdvMsgs((prev) => [...prev, { role: "user", text }]);
		setAdvInput("");
		setAdvCiteOpen(null);
		setAdvTyping(true);
		const ctx = result
			? `Hasil deteksi terbaru: ${result.label}, confidence ${result.confidence}%.`
			: null;
		try {
			const res = await askAdvisor(text, ctx);
			if (!mounted.current) return;
			setAdvMsgs((prev) => [
				...prev,
				{ role: "ai", text: res.answer, cites: res.citations || [] },
			]);
		} catch (e) {
			if (!mounted.current) return;
			setAdvMsgs((prev) => [
				...prev,
				{ role: "error", text: e.message || "Gagal memuat jawaban." },
			]);
		} finally {
			if (mounted.current) setAdvTyping(false);
		}
	};

	const conf = result ? result.confidence : 0;
	const pos = stage === "result" && result && result.label === "Positive";
	const uncertain = stage === "result" && result && conf < THRESHOLD;
	const dotColor = uncertain
		? "var(--warning)"
		: pos
			? "var(--danger)"
			: "var(--success)";
	const dotHalo = uncertain
		? "var(--warning-soft)"
		: pos
			? "var(--danger-soft)"
			: "var(--success-soft)";
	const barBg = uncertain
		? "linear-gradient(90deg,var(--warning),var(--warning-ink))"
		: pos
			? "linear-gradient(90deg,var(--warning),var(--danger))"
			: "linear-gradient(90deg,var(--primary),var(--success))";
	const heatOp = result && result.gradcam && showCam ? camOp / 100 : 0;
	const advEmpty = advMsgs.length === 0 && !advTyping;

	return (
		<div>
			<section
				style={s(
					"max-width:1240px;margin:0 auto;padding:clamp(24px,4vw,44px) clamp(16px,4vw,40px) clamp(48px,6vw,72px)",
				)}
			>
				<div style={s("margin-bottom:22px")}>
					<div
						style={s(
							"font:600 12px 'IBM Plex Mono';color:var(--primary-ink);letter-spacing:.06em",
						)}
					>
						IMPORT · ANALISIS GAMBAR
					</div>
					<h1
						style={s(
							"font-weight:600;font-size:clamp(26px,3.6vw,36px);letter-spacing:-.02em;margin:8px 0 0;color:var(--text)",
						)}
					>
						Analisis satu gambar, dapatkan buktinya
					</h1>
				</div>

				<div
					style={s(
						"display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start",
					)}
				>
					{/* LEFT */}
					<div
						style={s(
							"flex:2 1 460px;min-width:300px;display:flex;flex-direction:column;gap:14px",
						)}
					>
						{(stage === "empty" || stage === "error") && (
							<>
								<div
									onDragOver={(e) => {
										e.preventDefault();
										if (!drag) setDrag(true);
									}}
									onDragLeave={() => setDrag(false)}
									onDrop={onDrop}
									style={{
										...s(
											"background:var(--surface);border-radius:18px;padding:clamp(36px,6vw,64px) 24px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;transition:border-color .2s",
										),
										border: `2px dashed ${drag ? "var(--primary)" : "var(--border-strong)"}`,
									}}
								>
									<div
										style={s(
											`width:60px;height:60px;border-radius:16px;display:flex;align-items:center;justify-content:center;${stage === "error" ? "background:var(--danger-soft);border:1px solid var(--danger-border);color:var(--danger)" : "background:var(--primary-soft);border:1px solid var(--primary-border);color:var(--primary-ink)"}`,
										)}
									>
										<svg
											width="26"
											height="26"
											viewBox="0 0 24 24"
											fill="none"
											stroke="currentColor"
											strokeWidth="1.7"
											strokeLinecap="round"
											strokeLinejoin="round"
										>
											<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
											<path d="M17 8l-5-5-5 5M12 3v12"></path>
										</svg>
									</div>
									{stage === "error" ? (
										<div>
											<div
												style={s(
													"font-weight:600;font-size:17px;color:var(--text)",
												)}
											>
												Gagal menganalisis
											</div>
											<div
												style={s(
													"color:var(--danger-ink);font-size:14px;margin-top:5px;max-width:380px",
												)}
											>
												{errorMsg}
											</div>
										</div>
									) : (
										<div>
											<div
												style={s(
													"font-weight:600;font-size:17px;color:var(--text)",
												)}
											>
												Tarik &amp; letakkan foto beton di sini
											</div>
											<div
												style={s(
													"color:var(--muted);font-size:14px;margin-top:5px",
												)}
											>
												JPG / PNG hingga 20 MB — difoto tegak lurus permukaan
												untuk hasil terbaik.
											</div>
										</div>
									)}
									<H
										as="label"
										htmlFor="impFile"
										style="display:inline-flex;align-items:center;gap:8px;background:var(--primary);color:var(--on-primary);font-weight:600;font-size:14px;padding:12px 22px;border-radius:11px;cursor:pointer;box-shadow:var(--shadow-sm)"
										hover="filter:brightness(1.05)"
									>
										{stage === "error" ? "Pilih file lain" : "Pilih file"}
									</H>
									<input
										type="file"
										id="impFile"
										accept="image/*"
										onChange={onFilePick}
										style={{ display: "none" }}
									/>
									<div
										style={s(
											"font:500 11px 'IBM Plex Mono';color:var(--faint)",
										)}
									>
										batas 30 permintaan/menit
									</div>
								</div>
								<div
									style={s(
										"display:flex;flex-wrap:wrap;gap:8px;align-items:center",
									)}
								>
									<span
										style={s(
											"font:500 12px 'IBM Plex Mono';color:var(--faint)",
										)}
									>
										atau coba contoh:
									</span>
									{SAMPLES.map((smp) => (
										<H
											key={smp.src}
											as="button"
											onClick={() => runSample(smp.src)}
											style="background:var(--surface);border:1px solid var(--border);border-radius:100px;padding:8px 15px;font:500 13px 'IBM Plex Sans';color:var(--text-2)"
											hover={smp.hover}
										>
											{smp.label}
										</H>
									))}
								</div>
							</>
						)}

						{stage === "loading" && (
							<div
								style={s(
									"background:var(--surface);border:1px solid var(--border);border-radius:18px;overflow:hidden",
								)}
							>
								<div
									style={s(
										"aspect-ratio:16/10;position:relative;background:linear-gradient(90deg,var(--surface-3) 25%,var(--surface-2) 37%,var(--surface-3) 63%);background-size:560px 100%;animation:klshimmer 1.3s linear infinite;display:flex;align-items:center;justify-content:center",
									)}
								>
									<div
										style={s(
											"display:flex;flex-direction:column;align-items:center;gap:14px",
										)}
									>
										<div
											style={s(
												"width:40px;height:40px;border-radius:50%;border:3px solid var(--border);border-top-color:var(--primary);animation:klspin .8s linear infinite",
											)}
										></div>
										<div
											style={s(
												"font:600 13px 'IBM Plex Mono';color:var(--muted)",
											)}
										>
											Menganalisis… wavelet → CNN → Grad-CAM
										</div>
									</div>
								</div>
								<div
									style={s(
										"padding:16px;display:flex;flex-direction:column;gap:9px",
									)}
								>
									<div
										style={s(
											"height:14px;width:40%;border-radius:7px;background:var(--surface-3)",
										)}
									></div>
									<div
										style={s(
											"height:10px;width:70%;border-radius:5px;background:var(--surface-3)",
										)}
									></div>
								</div>
							</div>
						)}

						{stage === "result" && result && (
							<>
								<div
									style={s(
										"background:var(--surface);border:1px solid var(--border);border-radius:18px;overflow:hidden;box-shadow:var(--shadow-sm)",
									)}
								>
									<div
										style={s(
											"position:relative;aspect-ratio:16/10;background:#1a1917;overflow:hidden",
										)}
									>
										{userSrc && (
											<img
												src={userSrc}
												alt="Gambar yang diunggah"
												style={s(
													"position:absolute;inset:0;width:100%;height:100%;object-fit:cover",
												)}
											/>
										)}
										{result.gradcam && (
											<img
												src={`data:image/jpeg;base64,${result.gradcam}`}
												alt="Overlay Grad-CAM"
												style={{
													...s(
														"position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .3s",
													),
													opacity: heatOp,
												}}
											/>
										)}
										<div
											style={s(
												"position:absolute;top:12px;right:12px;display:inline-flex;align-items:center;gap:6px;background:rgba(16,24,23,.72);backdrop-filter:blur(6px);color:#fff;font:600 10px 'IBM Plex Mono';padding:6px 10px;border-radius:7px",
											)}
										>
											GRAD-CAM {showCam ? "ON" : "OFF"}
										</div>
									</div>
									<div
										style={s(
											"display:flex;flex-wrap:wrap;align-items:center;gap:14px;padding:13px 16px;border-top:1px solid var(--border)",
										)}
									>
										<button
											onClick={() => setShowCam((v) => !v)}
											role="switch"
											aria-checked={showCam}
											style={s(
												"display:inline-flex;align-items:center;gap:8px;background:none;border:0;padding:4px;font:600 12px 'IBM Plex Mono';color:var(--text-2)",
											)}
										>
											<span
												style={{
													...s(
														"position:relative;width:34px;height:20px;border-radius:100px;transition:background .2s",
													),
													background: showCam
														? "var(--primary)"
														: "var(--border-strong)",
												}}
											>
												<span
													style={{
														...s(
															"position:absolute;top:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:left .2s",
														),
														left: showCam ? "16px" : "2px",
													}}
												></span>
											</span>
											GRAD-CAM
										</button>
										<div
											style={s(
												"flex:1;display:flex;align-items:center;gap:10px;min-width:150px",
											)}
										>
											<span
												style={s(
													"font:500 11px 'IBM Plex Mono';color:var(--faint)",
												)}
											>
												opacity
											</span>
											<input
												type="range"
												min="0"
												max="100"
												value={camOp}
												onChange={(e) => setCamOp(Number(e.target.value))}
												aria-label="Opasitas heatmap"
												style={s(
													"flex:1;accent-color:var(--primary);height:5px",
												)}
											/>
											<span
												style={s(
													"font:600 11px 'IBM Plex Mono';color:var(--primary-ink);min-width:34px;text-align:right",
												)}
											>
												{camOp}%
											</span>
										</div>
										<H
											as="button"
											onClick={reset}
											style="display:inline-flex;align-items:center;gap:7px;background:var(--surface);color:var(--text);border:1px solid var(--border-strong);font-weight:600;font-size:13px;padding:9px 15px;border-radius:10px"
											hover="background:var(--surface-3)"
										>
											↺ Analisis lain
										</H>
									</div>
								</div>

								<div
									style={s(
										"background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:20px;box-shadow:var(--shadow-sm)",
									)}
								>
									<div style={s("display:flex;align-items:center;gap:11px")}>
										<span
											style={{
												...s("width:12px;height:12px;border-radius:50%"),
												background: dotColor,
												boxShadow: `0 0 0 4px ${dotHalo}`,
											}}
										></span>
										<StatusIcon
											kind={uncertain ? "uncertain" : pos ? "crack" : "safe"}
											color={dotColor}
											size={18}
										/>
										<div
											style={s(
												"font-weight:700;font-size:19px;color:var(--text);letter-spacing:-.01em",
											)}
										>
											{uncertain
												? "Indikasi retak (ragu)"
												: pos
													? "Retak terdeteksi"
													: "Tidak ada retak"}
										</div>
										<div
											style={{
												...s(
													"margin-left:auto;font:700 27px 'IBM Plex Sans';letter-spacing:-.02em",
												),
												color: dotColor,
											}}
										>
											{Math.round(conf)}
											<span style={{ fontSize: "15px" }}>%</span>
										</div>
									</div>
									<div
										style={s(
											"height:8px;background:var(--surface-3);border-radius:5px;margin-top:13px;position:relative;overflow:hidden",
										)}
									>
										<div
											style={{
												...s(
													"position:absolute;left:0;top:0;bottom:0;border-radius:5px;transition:width .6s",
												),
												width: conf + "%",
												background: barBg,
											}}
										></div>
									</div>
									<div
										style={s(
											"display:flex;justify-content:space-between;font:500 10.5px 'IBM Plex Mono';color:var(--faint);margin-top:7px",
										)}
									>
										<span>confidence</span>
										<span>{result.label}</span>
									</div>
								</div>

								{result.second_opinion && (
									<div
										style={s(
											"background:var(--warning-soft);border:1px solid var(--warning-border);border-radius:16px;padding:18px 20px",
										)}
									>
										<div
											style={s(
												"display:flex;align-items:center;gap:9px;flex-wrap:wrap",
											)}
										>
											<span
												style={s(
													"width:8px;height:8px;border-radius:50%;background:var(--warning)",
												)}
											></span>
											<div
												style={s(
													"font-weight:700;font-size:14.5px;color:var(--warning-ink)",
												)}
											>
												Second Opinion — model ragu ({Math.round(conf)}% &lt;{" "}
												{Math.round(result.second_opinion.triggered_below)}%)
											</div>
											<div
												style={s(
													"margin-left:auto;font:600 10.5px 'IBM Plex Mono';background:var(--surface);color:var(--warning-ink);border:1px solid var(--warning-border);padding:4px 9px;border-radius:7px",
												)}
											>
												{result.second_opinion.source}
											</div>
										</div>
										<div
											style={s(
												"margin:11px 0 0;font-size:13.5px;line-height:1.6;color:var(--warning-ink)",
											)}
										>
											<Markdown text={result.second_opinion.text} />
										</div>
										<div
											style={s(
												"font:500 10.5px 'IBM Plex Mono';color:var(--warning-ink);opacity:.7;margin-top:10px",
											)}
										>
											⚠ Output AI — verifikasi oleh engineer berlisensi.
										</div>
									</div>
								)}
							</>
						)}
					</div>

					{/* RIGHT: report + advisor */}
					<div
						style={s(
							"flex:1 1 340px;min-width:300px;display:flex;flex-direction:column;gap:14px",
						)}
					>
						{/* REPORT */}
						<div
							style={s(
								"background:var(--surface);border:1px solid var(--border);border-radius:16px;box-shadow:var(--shadow-sm);overflow:hidden",
							)}
						>
							<div
								style={s(
									"display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 18px;border-bottom:1px solid var(--border)",
								)}
							>
								<div style={s("display:flex;align-items:center;gap:9px")}>
									<svg
										width="17"
										height="17"
										viewBox="0 0 24 24"
										fill="none"
										stroke="var(--primary-ink)"
										strokeWidth="1.8"
										strokeLinecap="round"
										strokeLinejoin="round"
									>
										<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
										<path d="M14 2v6h6M9 14h6M9 17h4"></path>
									</svg>
									<div
										style={s(
											"font-weight:600;font-size:14.5px;color:var(--text)",
										)}
									>
										Laporan inspeksi
									</div>
								</div>
								<div
									style={s("font:500 10px 'IBM Plex Mono';color:var(--faint)")}
								>
									10 req/menit
								</div>
							</div>
							{repStage === "idle" && (
								<div style={s("padding:20px 18px")}>
									{stage === "result" ? (
										<>
											<p
												style={s(
													"margin:0 0 14px;font-size:13.5px;line-height:1.55;color:var(--muted)",
												)}
											>
												Rangkum hasil deteksi ini menjadi laporan Markdown siap
												unduh.
											</p>
											{genaiOff ? (
												<div
													style={s(
														"font:500 12px 'IBM Plex Mono';color:var(--warning-ink);background:var(--warning-soft);border:1px solid var(--warning-border);border-radius:10px;padding:10px 12px",
													)}
												>
													Fitur AI belum aktif di server.
												</div>
											) : (
												<button
													onClick={genReport}
													style={s(
														"width:100%;background:var(--primary);color:var(--on-primary);border:0;font-weight:600;font-size:14px;padding:12px;border-radius:11px",
													)}
												>
													Buat laporan
												</button>
											)}
										</>
									) : (
										<p
											style={s(
												"margin:0;font-size:13.5px;line-height:1.55;color:var(--faint)",
											)}
										>
											Analisis sebuah gambar terlebih dahulu — tombol laporan
											aktif setelah ada hasil.
										</p>
									)}
								</div>
							)}
							{repStage === "loading" && (
								<div
									style={s(
										"padding:20px 18px;display:flex;flex-direction:column;gap:9px",
									)}
								>
									<div
										style={s(
											"display:flex;align-items:center;gap:9px;margin-bottom:4px",
										)}
									>
										<div
											style={s(
												"width:15px;height:15px;border-radius:50%;border:2px solid var(--border);border-top-color:var(--primary);animation:klspin .8s linear infinite",
											)}
										></div>
										<span
											style={s(
												"font:600 12px 'IBM Plex Mono';color:var(--muted)",
											)}
										>
											Menyusun laporan…
										</span>
									</div>
									<div
										style={s(
											"height:11px;width:82%;border-radius:6px;background:var(--surface-3)",
										)}
									></div>
									<div
										style={s(
											"height:11px;width:64%;border-radius:6px;background:var(--surface-3)",
										)}
									></div>
									<div
										style={s(
											"height:11px;width:74%;border-radius:6px;background:var(--surface-3)",
										)}
									></div>
								</div>
							)}
							{repStage === "error" && (
								<div style={s("padding:20px 18px")}>
									<p
										style={s(
											"margin:0 0 12px;font-size:13px;line-height:1.55;color:var(--danger-ink)",
										)}
									>
										{repError}
									</p>
									<H
										as="button"
										onClick={genReport}
										style="background:var(--surface);color:var(--text);border:1px solid var(--border-strong);font-weight:600;font-size:13.5px;padding:10px 16px;border-radius:10px"
										hover="background:var(--surface-3)"
									>
										Coba lagi
									</H>
								</div>
							)}
							{repStage === "ready" && (
								<>
									<div
										style={s(
											"max-height:290px;overflow-y:auto;padding:16px 18px;font-size:13px;line-height:1.6;color:var(--text-2)",
										)}
									>
										<Markdown text={repMd} />
									</div>
									<div
										style={s(
											"padding:12px 18px;border-top:1px solid var(--border);display:flex;gap:9px",
										)}
									>
										<H
											as="button"
											onClick={downloadReport}
											style="flex:1;display:inline-flex;align-items:center;justify-content:center;gap:7px;background:var(--primary);color:var(--on-primary);border:0;font-weight:600;font-size:13.5px;padding:11px;border-radius:10px"
											hover="filter:brightness(1.05)"
										>
											<svg
												width="14"
												height="14"
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth="2"
												strokeLinecap="round"
												strokeLinejoin="round"
											>
												<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"></path>
											</svg>
											Unduh .md
										</H>
										<H
											as="button"
											onClick={genReport}
											style="background:var(--surface);color:var(--text-2);border:1px solid var(--border-strong);font-weight:600;font-size:13.5px;padding:11px 14px;border-radius:10px"
											hover="background:var(--surface-3)"
										>
											↺
										</H>
									</div>
								</>
							)}
						</div>

						{/* ADVISOR */}
						<div
							style={s(
								"background:var(--surface);border:1px solid var(--border);border-radius:16px;box-shadow:var(--shadow-sm);overflow:hidden;display:flex;flex-direction:column",
							)}
						>
							<div
								style={s(
									"display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 18px;border-bottom:1px solid var(--border)",
								)}
							>
								<div style={s("display:flex;align-items:center;gap:9px")}>
									<svg
										width="17"
										height="17"
										viewBox="0 0 24 24"
										fill="none"
										stroke="var(--primary-ink)"
										strokeWidth="1.8"
										strokeLinecap="round"
										strokeLinejoin="round"
									>
										<path d="M21 11.5a8.38 8.38 0 0 1-9 8.3 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7A8.38 8.38 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5z"></path>
									</svg>
									<div
										style={s(
											"font-weight:600;font-size:14.5px;color:var(--text)",
										)}
									>
										Advisor{" "}
										<span
											style={s(
												"font:500 11px 'IBM Plex Mono';color:var(--faint)",
											)}
										>
											RAG + sitasi
										</span>
									</div>
								</div>
								<div
									style={s("font:500 10px 'IBM Plex Mono';color:var(--faint)")}
								>
									15 req/menit
								</div>
							</div>
							<div
								style={s(
									"padding:14px 16px;display:flex;flex-direction:column;gap:12px;max-height:340px;overflow-y:auto",
								)}
							>
								{advEmpty && (
									<>
										<div
											style={s(
												"font-size:13px;line-height:1.55;color:var(--muted)",
											)}
										>
											Tanya apa pun soal retak beton — jawaban menyertakan
											sitasi knowledge base.
										</div>
										<div style={s("display:flex;flex-wrap:wrap;gap:7px")}>
											<H
												as="button"
												onClick={() =>
													advSend("Kapan retak dianggap struktural?")
												}
												style="background:var(--primary-soft);border:1px solid var(--primary-border);border-radius:100px;padding:7px 13px;font:500 12.5px 'IBM Plex Sans';color:var(--primary-ink)"
												hover="filter:brightness(.97)"
											>
												Kapan retak dianggap struktural?
											</H>
											<H
												as="button"
												onClick={() =>
													advSend("Bagaimana cara mengukur lebar retak?")
												}
												style="background:var(--primary-soft);border:1px solid var(--primary-border);border-radius:100px;padding:7px 13px;font:500 12.5px 'IBM Plex Sans';color:var(--primary-ink)"
												hover="filter:brightness(.97)"
											>
												Cara mengukur lebar retak?
											</H>
										</div>
									</>
								)}
								{advMsgs.map((m, i) => {
									const isUser = m.role === "user";
									if (m.role === "error") {
										return (
											<div
												key={i}
												style={s(
													"display:flex;gap:9px;align-items:flex-start;background:var(--warning-soft);border:1px solid var(--warning-border);border-radius:12px;padding:11px 13px",
												)}
											>
												<svg
													width="14"
													height="14"
													viewBox="0 0 24 24"
													fill="none"
													stroke="var(--warning-ink)"
													strokeWidth="2"
													strokeLinecap="round"
													style={s("flex-shrink:0;margin-top:2px")}
												>
													<circle cx="12" cy="12" r="10"></circle>
													<path d="M12 8v4M12 16h.01"></path>
												</svg>
												<span
													style={s(
														"font-size:12.5px;line-height:1.5;color:var(--warning-ink)",
													)}
												>
													{m.text}
												</span>
											</div>
										);
									}
									return (
										<div
											key={i}
											style={{
												...s("display:flex;flex-direction:column;gap:6px"),
												alignItems: isUser ? "flex-end" : "flex-start",
											}}
										>
											<div
												style={{
													...s(
														"max-width:88%;border-radius:13px;padding:10px 13px;font-size:13.5px;line-height:1.55",
													),
													background: isUser
														? "var(--primary)"
														: "var(--surface-2)",
													border: `1px solid ${isUser ? "var(--primary)" : "var(--border)"}`,
													color: isUser ? "var(--on-primary)" : "var(--text-2)",
													borderRadius: isUser
														? "13px 13px 4px 13px"
														: "13px 13px 13px 4px",
												}}
											>
												{isUser ? m.text : <Markdown text={m.text} />}
											</div>
											{m.cites && m.cites.length > 0 && (
												<>
													<div
														style={s(
															"display:flex;flex-wrap:wrap;gap:6px;max-width:88%",
														)}
													>
														{m.cites.map((c, j) => {
															const key = i + "-" + j;
															const open = advCiteOpen === key;
															return (
																<H
																	key={j}
																	as="button"
																	onClick={() =>
																		setAdvCiteOpen((prev) =>
																			prev === key ? null : key,
																		)
																	}
																	style="display:inline-flex;align-items:center;gap:5px;background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:5px 9px;font:500 10.5px 'IBM Plex Mono';color:var(--muted)"
																	hover="border-color:var(--primary-border);color:var(--primary-ink)"
																>
																	<svg
																		width="10"
																		height="10"
																		viewBox="0 0 24 24"
																		fill="none"
																		stroke="currentColor"
																		strokeWidth="2"
																	>
																		<path d="M14 3v5h5"></path>
																		<path d="M19 21H5V3h9l5 5v13z"></path>
																	</svg>
																	{c.source} {open ? "−" : "+"}
																</H>
															);
														})}
													</div>
													{m.cites.map((c, j) => {
														const key = i + "-" + j;
														return advCiteOpen === key ? (
															<div
																key={"snip" + j}
																style={s(
																	"max-width:88%;font-size:12px;line-height:1.55;color:var(--muted);font-style:italic;border-left:2px solid var(--primary-border);padding:2px 0 2px 10px",
																)}
															>
																{c.snippet}
															</div>
														) : null;
													})}
												</>
											)}
										</div>
									);
								})}
								{advTyping && (
									<div
										style={s(
											"display:inline-flex;gap:4px;background:var(--surface-2);border:1px solid var(--border);border-radius:12px 12px 12px 4px;padding:11px 14px;width:fit-content",
										)}
									>
										<span
											style={s(
												"width:6px;height:6px;border-radius:50%;background:var(--faint);animation:kldot 1.2s infinite",
											)}
										></span>
										<span
											style={s(
												"width:6px;height:6px;border-radius:50%;background:var(--faint);animation:kldot 1.2s .15s infinite",
											)}
										></span>
										<span
											style={s(
												"width:6px;height:6px;border-radius:50%;background:var(--faint);animation:kldot 1.2s .3s infinite",
											)}
										></span>
									</div>
								)}
							</div>
							{genaiOff ? (
								<div
									style={s(
										"padding:12px 14px;border-top:1px solid var(--border);font:500 12px 'IBM Plex Mono';color:var(--warning-ink);text-align:center",
									)}
								>
									Advisor nonaktif — fitur AI belum aktif di server.
								</div>
							) : (
								<div
									style={s(
										"display:flex;gap:8px;padding:12px 14px;border-top:1px solid var(--border)",
									)}
								>
									<input
										type="text"
										value={advInput}
										onChange={(e) => setAdvInput(e.target.value)}
										onKeyDown={(e) => {
											if (e.key === "Enter" && advInput.trim())
												advSend(advInput.trim());
										}}
										placeholder="Tulis pertanyaan…"
										aria-label="Pertanyaan untuk Advisor"
										style={s(
											"flex:1;min-width:0;background:var(--surface-2);border:1px solid var(--border);border-radius:11px;padding:11px 14px;font-size:13.5px;color:var(--text);outline:none",
										)}
									/>
									<H
										as="button"
										onClick={() => {
											if (advInput.trim()) advSend(advInput.trim());
										}}
										aria-label="Kirim"
										style="width:42px;height:42px;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:var(--primary);color:var(--on-primary);border:0;border-radius:11px"
										hover="filter:brightness(1.05)"
									>
										<svg
											width="16"
											height="16"
											viewBox="0 0 24 24"
											fill="none"
											stroke="currentColor"
											strokeWidth="2"
											strokeLinecap="round"
											strokeLinejoin="round"
										>
											<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"></path>
										</svg>
									</H>
								</div>
							)}
						</div>

						<div
							style={s(
								"display:flex;align-items:flex-start;gap:8px;background:var(--warning-soft);border:1px solid var(--warning-border);border-radius:12px;padding:11px 13px",
							)}
						>
							<svg
								width="14"
								height="14"
								viewBox="0 0 24 24"
								fill="none"
								stroke="var(--warning-ink)"
								strokeWidth="2"
								strokeLinecap="round"
								style={s("flex-shrink:0;margin-top:2px")}
							>
								<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"></path>
							</svg>
							<span
								style={s(
									"font-size:12px;line-height:1.5;color:var(--warning-ink)",
								)}
							>
								Hasil AI untuk triase awal — bukan pengganti inspeksi engineer
								berlisensi.
							</span>
						</div>
					</div>
				</div>
			</section>
		</div>
	);
};

export default ImportPage;
