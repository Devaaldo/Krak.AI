import React, { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertIcon, Markdown, StatusIcon } from "../lib/ui";
import { useApp } from "../lib/style";
import {
	predictImage,
	generateReport,
	askAdvisor,
	validateImageFile,
	urlToFile,
} from "../lib/api";
import {
	MagneticButton,
	Reveal,
	SpotlightSurface,
	WordReveal,
} from "../components/animations/MotionPrimitives";

const THRESHOLD = 70;
const EASE = [0.22, 1, 0.36, 1];

const SAMPLES = [
	{ label: "Crack sample", src: "/samples/crack-1.jpg" },
	{ label: "Clean surface", src: "/samples/clean-1.jpg" },
	{ label: "Diagonal crack", src: "/samples/crack-3.jpg" },
];

const ImportPage = () => {
	const reduce = useReducedMotion();
	const [stage, setStage] = useState("empty"); // empty | loading | result | error
	const [result, setResult] = useState(null);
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
			setErrorMsg(e.message || "Failed to analyze image.");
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
			const file = await urlToFile(src, "sample.jpg");
			analyzeFile(file, src);
		} catch {
			rejectFile("Failed to load sample image.");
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
					source: "Image import",
					second_opinion: !!result.second_opinion,
				},
			});
			if (!mounted.current) return;
			setRepMd(res.report_markdown);
			setRepStage("ready");
		} catch (e) {
			if (!mounted.current) return;
			setRepError(e.message || "Failed to generate report.");
			setRepStage("error");
		}
	};

	const downloadReport = () => {
		const url = URL.createObjectURL(
			new Blob([repMd], { type: "text/markdown" }),
		);
		const a = document.createElement("a");
		a.href = url;
		a.download = "krakai-inspection-report.md";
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
			? `Latest detection result: ${result.label}, confidence ${result.confidence}%.`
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
				{ role: "error", text: e.message || "Failed to load answer." },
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
	const barBg = uncertain
		? "linear-gradient(90deg,var(--warning),var(--warning-ink))"
		: pos
			? "linear-gradient(90deg,var(--warning),var(--danger))"
			: "linear-gradient(90deg,var(--primary),var(--success))";
	const heatOp = result && result.gradcam && showCam ? camOp / 100 : 0;
	const advEmpty = advMsgs.length === 0 && !advTyping;

	return (
		<div className="workspace-page">
			<section className="container">
				<Reveal>
					<div className="page-hero-band">
						<div>
							<div className="hero-kicker-dark">Import · Static image analysis</div>
							<h1 className="page-hero-title">
								<WordReveal segments={[{ text: "Analyze one photo, inspect its spatial proof" }]} />
							</h1>
							<p className="page-hero-lead">
								Upload a concrete surface photo or test a real field sample.
								Wavelet-CNN runs on CPU and maps crack regions with Grad-CAM.
							</p>
						</div>
						<div className="page-hero-meta">
							<div className="dark-pill">Max 20 MB</div>
							<div className="pill-lime tabular">30 req/min</div>
						</div>
					</div>
				</Reveal>

				<div className="workspace-grid">
					{/* LEFT COLUMN */}
					<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
						<AnimatePresence mode="wait">
							{(stage === "empty" || stage === "error") && (
								<motion.div
									key="drop"
									initial={reduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
									animate={{ opacity: 1, y: 0 }}
									exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
									transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
									style={{ display: "flex", flexDirection: "column", gap: "14px" }}
								>
									<SpotlightSurface
										className="panel-card"
										style={{
											borderStyle: "dashed",
											borderWidth: "2px",
											borderColor: drag ? "var(--primary)" : "var(--border-strong)",
										}}
									>
										<motion.div
											animate={drag && !reduce ? { scale: 1.01 } : { scale: 1 }}
											onDragOver={(e) => {
												e.preventDefault();
												if (!drag) setDrag(true);
											}}
											onDragLeave={() => setDrag(false)}
											onDrop={onDrop}
											style={{
												padding: "clamp(34px, 5vw, 56px) 24px",
												display: "flex",
												flexDirection: "column",
												alignItems: "center",
												gap: "14px",
												textAlign: "center",
											}}
										>
											{stage === "error" ? (
												<div
													style={{
														width: "60px",
														height: "60px",
														borderRadius: "50%",
														display: "flex",
														alignItems: "center",
														justifyContent: "center",
														background: "var(--danger-soft)",
														border: "1px solid var(--danger-border)",
														color: "var(--danger-ink)",
													}}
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
														aria-hidden="true"
													>
														<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
														<path d="M17 8l-5-5-5 5M12 3v12" />
													</svg>
												</div>
											) : (
												<div className="lime-icon-circle" style={{ width: "60px", height: "60px" }}>
													<svg
														width="26"
														height="26"
														viewBox="0 0 24 24"
														fill="none"
														stroke="currentColor"
														strokeWidth="1.9"
														strokeLinecap="round"
														strokeLinejoin="round"
														aria-hidden="true"
													>
														<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
														<path d="M17 8l-5-5-5 5M12 3v12" />
													</svg>
												</div>
											)}

											{stage === "error" ? (
												<div role="alert">
													<div style={{ fontWeight: 700, fontSize: "17px", color: "var(--text)" }}>
														Analysis failed
													</div>
													<div
														style={{
															color: "var(--danger-ink)",
															fontSize: "14px",
															marginTop: "5px",
															maxWidth: "380px",
														}}
													>
														{errorMsg}
													</div>
												</div>
											) : (
												<div>
													<div style={{ fontWeight: 700, fontSize: "18px", color: "var(--text)" }}>
														Drag and drop a concrete photo here
													</div>
													<div style={{ color: "var(--muted)", fontSize: "14px", marginTop: "5px", maxWidth: "42ch" }}>
														JPG or PNG up to 20 MB, shot perpendicular to the
														surface for best accuracy.
													</div>
												</div>
											)}

											<label htmlFor="impFile" className="btn-lime" style={{ cursor: "pointer" }}>
												{stage === "error" ? "Choose another file" : "Choose file"}
											</label>
											<input
												type="file"
												id="impFile"
												accept="image/*"
												onChange={onFilePick}
												style={{ display: "none" }}
											/>
											<div className="font-mono" style={{ fontSize: "12px", color: "var(--faint)" }}>
												Rate limit: 30 requests/minute
											</div>
										</motion.div>
									</SpotlightSurface>

									<div>
										<div
											className="font-mono"
											style={{ fontSize: "12px", fontWeight: 600, color: "var(--muted)", marginBottom: "10px" }}
										>
											Or test a real field sample:
										</div>
										<div className="sample-thumb-grid">
											{SAMPLES.map((smp) => (
												<motion.button
													key={smp.src}
													type="button"
													onClick={() => runSample(smp.src)}
													whileHover={reduce ? undefined : { y: -2 }}
													whileTap={reduce ? undefined : { scale: 0.98 }}
													className="sample-thumb-btn"
												>
													<img
														src={smp.src}
														alt={smp.label}
														style={{
															width: "100%",
															aspectRatio: "16/10",
															objectFit: "cover",
															borderRadius: "6px",
														}}
													/>
													<span style={{ fontWeight: 600, fontSize: "13px", color: "var(--text)" }}>
														{smp.label}
													</span>
													<span className="font-mono" style={{ fontSize: "12px", color: "var(--primary-ink)" }}>
														Test sample
													</span>
												</motion.button>
											))}
										</div>
									</div>
								</motion.div>
							)}

							{stage === "loading" && (
								<motion.div
									key="loading"
									role="status"
									initial={reduce ? { opacity: 1 } : { opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									className="panel-card cal-ticks console-viewport"
									style={{
										aspectRatio: "16/10",
										position: "relative",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										overflow: "hidden",
									}}
								>
									<div
										style={{
											position: "absolute",
											left: 0,
											right: 0,
											height: "2px",
											background:
												"linear-gradient(90deg, transparent, rgba(183, 243, 77, 0.95), transparent)",
											animation: "klscan 2.4s ease-in-out infinite",
										}}
										aria-hidden="true"
									/>
									<div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "14px", padding: "24px", textAlign: "center" }}>
										<div
											style={{
												width: "42px",
												height: "42px",
												borderRadius: "50%",
												border: "3px solid rgba(255, 255, 255, 0.2)",
												borderTopColor: "var(--lime)",
												animation: "klspin .8s linear infinite",
											}}
											aria-hidden="true"
										/>
										<div className="font-mono" style={{ fontSize: "13px", fontWeight: 600, color: "#FFFFFF" }}>
											Analyzing: Wavelet, LightCrackCNN, Grad-CAM
										</div>
									</div>
								</motion.div>
							)}

							{stage === "result" && result && (
								<motion.div
									key="result"
									initial={reduce ? { opacity: 1 } : { opacity: 0, y: 12 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0 }}
									transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
									style={{ display: "flex", flexDirection: "column", gap: "14px" }}
								>
									<div className="panel-card cal-ticks">
										<div
											style={{
												position: "relative",
												aspectRatio: "16/10",
												background: "#141918",
												overflow: "hidden",
											}}
										>
											{userSrc && (
												<img
													src={userSrc}
													alt="Uploaded concrete image"
													style={{
														position: "absolute",
														inset: 0,
														width: "100%",
														height: "100%",
														objectFit: "cover",
													}}
												/>
											)}
											{result.gradcam && (
												<img
													src={`data:image/jpeg;base64,${result.gradcam}`}
													alt="Grad-CAM Overlay"
													style={{
														position: "absolute",
														inset: 0,
														width: "100%",
														height: "100%",
														objectFit: "cover",
														transition: "opacity 0.25s ease",
														opacity: heatOp,
													}}
												/>
											)}
											<div
												className="font-mono"
												style={{
													position: "absolute",
													top: "12px",
													right: "12px",
													background: "rgba(18, 23, 22, 0.8)",
													color: "#FFFFFF",
													fontWeight: 600,
													fontSize: "12px",
													padding: "6px 10px",
													borderRadius: "6px",
												}}
											>
												GRAD-CAM {showCam ? "ON" : "OFF"}
											</div>
										</div>

										<div
											style={{
												display: "flex",
												flexWrap: "wrap",
												alignItems: "center",
												gap: "14px",
												padding: "12px 16px",
												borderTop: "1px solid var(--border)",
											}}
										>
											<button
												type="button"
												onClick={() => setShowCam((v) => !v)}
												role="switch"
												aria-checked={showCam}
												style={{
													display: "inline-flex",
													alignItems: "center",
													gap: "9px",
													minHeight: "44px",
													background: "none",
													border: 0,
													padding: "4px",
													font: "600 12px var(--font-mono)",
													color: "var(--text-2)",
												}}
											>
												<span
													style={{
														position: "relative",
														width: "38px",
														height: "22px",
														borderRadius: "100px",
														background: showCam ? "var(--primary)" : "var(--border-strong)",
														display: "flex",
														alignItems: "center",
														padding: "2px",
														justifyContent: showCam ? "flex-end" : "flex-start",
													}}
												>
													<motion.span
														layout
														transition={
															reduce
																? { duration: 0 }
																: { type: "spring", stiffness: 450, damping: 28 }
														}
														style={{
															width: "18px",
															height: "18px",
															borderRadius: "50%",
															background: "#FFFFFF",
															boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
														}}
													/>
												</span>
												<span>GRAD-CAM</span>
											</button>

											<div
												style={{
													flex: 1,
													display: "flex",
													alignItems: "center",
													gap: "10px",
													minWidth: "150px",
												}}
											>
												<label
													htmlFor="import-opacity"
													className="font-mono"
													style={{ fontSize: "12px", color: "var(--muted)" }}
												>
													Opacity
												</label>
												<input
													id="import-opacity"
													type="range"
													min="0"
													max="100"
													value={camOp}
													onChange={(e) => setCamOp(Number(e.target.value))}
													aria-label="Heatmap opacity"
													style={{ flex: 1, accentColor: "var(--primary)", minHeight: "44px" }}
												/>
												<span
													className="font-mono tabular"
													style={{
														fontSize: "12px",
														fontWeight: 600,
														color: "var(--primary-ink)",
														minWidth: "36px",
														textAlign: "right",
													}}
												>
													{camOp}%
												</span>
											</div>

											<button type="button" onClick={reset} className="btn-secondary">
												<svg
													width="14"
													height="14"
													viewBox="0 0 24 24"
													fill="none"
													stroke="currentColor"
													strokeWidth="2"
													strokeLinecap="round"
													strokeLinejoin="round"
													aria-hidden="true"
												>
													<path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
													<path d="M3 3v5h5" />
												</svg>
												<span>Analyze another</span>
											</button>
										</div>
									</div>

									<div className="panel-card panel-pad">
										<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
											<StatusIcon
												kind={uncertain ? "uncertain" : pos ? "crack" : "safe"}
												color={dotColor}
												size={20}
											/>
											<div style={{ fontWeight: 700, fontSize: "19px", color: "var(--text)" }}>
												{uncertain
													? "Crack indication (uncertain)"
													: pos
														? "Crack detected"
														: "No crack detected"}
											</div>
											<div
												className="tabular font-display"
												style={{
													marginLeft: "auto",
													fontWeight: 700,
													fontSize: "27px",
													color: dotColor,
												}}
											>
												{Math.round(conf)}
												<span style={{ fontSize: "15px" }}>%</span>
											</div>
										</div>
										<div
											style={{
												height: "8px",
												background: "var(--surface-3)",
												borderRadius: "4px",
												marginTop: "13px",
												overflow: "hidden",
											}}
										>
											<motion.div
												initial={{ width: 0 }}
												animate={{ width: `${conf}%` }}
												transition={{ duration: reduce ? 0 : 0.55, ease: EASE }}
												style={{
													height: "100%",
													borderRadius: "4px",
													background: barBg,
												}}
											/>
										</div>
										<div
											className="font-mono"
											style={{
												display: "flex",
												justifyContent: "space-between",
												fontSize: "12px",
												color: "var(--muted)",
												marginTop: "8px",
											}}
										>
											<span>confidence</span>
											<span>{result.label}</span>
										</div>
									</div>

									{result.second_opinion && (
										<div
											style={{
												background: "var(--warning-soft)",
												border: "1px solid var(--warning-border)",
												borderRadius: "var(--r-card)",
												padding: "18px 20px",
											}}
										>
											<div style={{ display: "flex", alignItems: "center", gap: "9px", flexWrap: "wrap" }}>
												<AlertIcon color="var(--warning-ink)" size={17} />
												<div style={{ fontWeight: 700, fontSize: "14.5px", color: "var(--warning-ink)" }}>
													Second Opinion: model uncertain ({Math.round(conf)}% &lt;{" "}
													{Math.round(result.second_opinion.triggered_below)}%)
												</div>
												<div
													className="tag-chip"
													style={{
														marginLeft: "auto",
														color: "var(--warning-ink)",
														borderColor: "var(--warning-border)",
													}}
												>
													{result.second_opinion.source}
												</div>
											</div>
											<div style={{ margin: "11px 0 0", fontSize: "13.5px", lineHeight: 1.6, color: "var(--warning-ink)" }}>
												<Markdown text={result.second_opinion.text} />
											</div>
											<div className="font-mono" style={{ fontSize: "12px", color: "var(--warning-ink)", marginTop: "10px" }}>
												AI output, must be verified by a licensed engineer.
											</div>
										</div>
									)}
								</motion.div>
							)}
						</AnimatePresence>
					</div>

					{/* RIGHT COLUMN: REPORT + ADVISOR */}
					<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
						{/* REPORT */}
						<div className="panel-card">
							<div
								style={{
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: "10px",
									padding: "15px 18px",
									borderBottom: "1px solid var(--border)",
								}}
							>
								<div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
									<svg
										width="17"
										height="17"
										viewBox="0 0 24 24"
										fill="none"
										stroke="var(--primary-ink)"
										strokeWidth="1.8"
										strokeLinecap="round"
										strokeLinejoin="round"
										aria-hidden="true"
									>
										<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
										<path d="M14 2v6h6M9 14h6M9 17h4" />
									</svg>
									<span style={{ fontWeight: 600, fontSize: "14.5px", color: "var(--text)" }}>
										Inspection report
									</span>
								</div>
								<span className="font-mono" style={{ fontSize: "12px", color: "var(--faint)" }}>
									10 req/min
								</span>
							</div>

							{repStage === "idle" && (
								<div style={{ padding: "18px" }}>
									{stage === "result" ? (
										<>
											<p style={{ margin: "0 0 14px", fontSize: "13.5px", lineHeight: 1.55, color: "var(--muted)" }}>
												Summarize this detection into a downloadable Markdown report.
											</p>
											{genaiOff ? (
												<div
													className="font-mono"
													style={{
														fontSize: "12px",
														color: "var(--warning-ink)",
														background: "var(--warning-soft)",
														border: "1px solid var(--warning-border)",
														borderRadius: "var(--r-ctrl)",
														padding: "10px 12px",
													}}
												>
													AI features are not active on the server.
												</div>
											) : (
												<MagneticButton onClick={genReport} className="btn-lime" style={{ width: "100%" }}>
													Generate report
												</MagneticButton>
											)}
										</>
									) : (
										<p style={{ margin: 0, fontSize: "13.5px", lineHeight: 1.55, color: "var(--muted)" }}>
											Analyze an image first. The report button unlocks once a
											detection result is ready.
										</p>
									)}
								</div>
							)}

							{repStage === "loading" && (
								<div role="status" style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "10px" }}>
									<div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
										<div
											style={{
												width: "15px",
												height: "15px",
												borderRadius: "50%",
												border: "2px solid var(--border)",
												borderTopColor: "var(--primary)",
												animation: "klspin .8s linear infinite",
											}}
											aria-hidden="true"
										/>
										<span className="font-mono" style={{ fontSize: "12px", fontWeight: 600, color: "var(--muted)" }}>
											Drafting inspection report...
										</span>
									</div>
									<div style={{ height: "11px", width: "84%", borderRadius: "4px", background: "var(--surface-3)" }} />
									<div style={{ height: "11px", width: "68%", borderRadius: "4px", background: "var(--surface-3)" }} />
								</div>
							)}

							{repStage === "error" && (
								<div role="alert" style={{ padding: "18px" }}>
									<p style={{ margin: "0 0 12px", fontSize: "13.5px", lineHeight: 1.55, color: "var(--danger-ink)" }}>
										{repError}
									</p>
									<button type="button" onClick={genReport} className="btn-secondary">
										Try again
									</button>
								</div>
							)}

							{repStage === "ready" && (
								<>
									<div
										style={{
											maxHeight: "290px",
											overflowY: "auto",
											padding: "16px 18px",
											fontSize: "13.5px",
											lineHeight: 1.6,
											color: "var(--text-2)",
										}}
									>
										<Markdown text={repMd} />
									</div>
									<div
										style={{
											padding: "12px 18px",
											borderTop: "1px solid var(--border)",
											display: "flex",
											gap: "9px",
										}}
									>
										<button
											type="button"
											onClick={downloadReport}
											className="btn-lime"
											style={{ flex: 1 }}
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
												aria-hidden="true"
											>
												<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
											</svg>
											<span>Download .md</span>
										</button>
										<button
											type="button"
											onClick={genReport}
											aria-label="Regenerate report"
											className="icon-btn"
										>
											<svg
												width="15"
												height="15"
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth="2"
												strokeLinecap="round"
												strokeLinejoin="round"
												aria-hidden="true"
											>
												<path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
												<path d="M3 3v5h5" />
											</svg>
										</button>
									</div>
								</>
							)}
						</div>

						{/* ADVISOR */}
						<div className="panel-card" style={{ display: "flex", flexDirection: "column" }}>
							<div
								style={{
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: "10px",
									padding: "15px 18px",
									borderBottom: "1px solid var(--border)",
								}}
							>
								<div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
									<svg
										width="17"
										height="17"
										viewBox="0 0 24 24"
										fill="none"
										stroke="var(--primary-ink)"
										strokeWidth="1.8"
										strokeLinecap="round"
										strokeLinejoin="round"
										aria-hidden="true"
									>
										<path d="M21 11.5a8.38 8.38 0 0 1-9 8.3 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7A8.38 8.38 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5z" />
									</svg>
									<span style={{ fontWeight: 600, fontSize: "14.5px", color: "var(--text)" }}>
										Advisor{" "}
										<span className="font-mono" style={{ fontSize: "12px", fontWeight: 500, color: "var(--faint)" }}>
											RAG + citations
										</span>
									</span>
								</div>
								<span className="font-mono" style={{ fontSize: "12px", color: "var(--faint)" }}>
									15 req/min
								</span>
							</div>

							<div
								style={{
									padding: "14px 16px",
									display: "flex",
									flexDirection: "column",
									gap: "12px",
									maxHeight: "340px",
									overflowY: "auto",
								}}
							>
								{advEmpty && (
									<>
										<div style={{ fontSize: "13.5px", lineHeight: 1.55, color: "var(--muted)" }}>
											{genaiOff
												? "Advisor requires Gemini services enabled on the backend to answer questions."
												: "Ask technical questions on concrete cracking. Answers include citations from the knowledge base."}
										</div>
										{!genaiOff && (
											<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
												<button
													type="button"
													onClick={() => advSend("When is a crack considered structural?")}
													className="chip-btn"
												>
													When is a crack considered structural?
												</button>
												<button
													type="button"
													onClick={() => advSend("How do you measure crack width?")}
													className="chip-btn"
												>
													How to measure crack width?
												</button>
											</div>
										)}
									</>
								)}

								{advMsgs.map((m, i) => {
									const isUser = m.role === "user";
									if (m.role === "error") {
										return (
											<div
												key={i}
												role="alert"
												style={{
													display: "flex",
													gap: "9px",
													alignItems: "flex-start",
													background: "var(--warning-soft)",
													border: "1px solid var(--warning-border)",
													borderRadius: "var(--r-ctrl)",
													padding: "11px 13px",
												}}
											>
												<AlertIcon color="var(--warning-ink)" size={15} />
												<span style={{ fontSize: "13px", lineHeight: 1.5, color: "var(--warning-ink)" }}>
													{m.text}
												</span>
											</div>
										);
									}
									return (
										<motion.div
											key={i}
											initial={reduce ? { opacity: 1 } : { opacity: 0, y: 8 }}
											animate={{ opacity: 1, y: 0 }}
											transition={{ duration: reduce ? 0 : 0.22 }}
											style={{
												display: "flex",
												flexDirection: "column",
												gap: "6px",
												alignItems: isUser ? "flex-end" : "flex-start",
											}}
										>
											<div
												style={{
													maxWidth: "88%",
													padding: "10px 13px",
													fontSize: "13.5px",
													lineHeight: 1.55,
													background: isUser ? "var(--primary-deep)" : "var(--surface-2)",
													border: isUser
														? "1px solid rgba(183, 243, 77, 0.28)"
														: "1px solid var(--border)",
													color: isUser ? "#FFFFFF" : "var(--text-2)",
													borderRadius: isUser ? "12px 12px 4px 12px" : "12px 12px 12px 4px",
												}}
											>
												{isUser ? m.text : <Markdown text={m.text} />}
											</div>
											{m.cites && m.cites.length > 0 && (
												<>
													<div style={{ display: "flex", flexWrap: "wrap", gap: "6px", maxWidth: "88%" }}>
														{m.cites.map((c, j) => {
															const key = i + "-" + j;
															const open = advCiteOpen === key;
															return (
																<button
																	key={j}
																	type="button"
																	onClick={() => setAdvCiteOpen((prev) => (prev === key ? null : key))}
																	aria-expanded={open}
																	className="tag-chip"
																	style={{ minHeight: "44px" }}
																>
																	<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
																		<path d="M14 3v5h5" />
																		<path d="M19 21H5V3h9l5 5v13z" />
																	</svg>
																	<span>{c.source}</span>
																	<span>{open ? "-" : "+"}</span>
																</button>
															);
														})}
													</div>
													<AnimatePresence>
														{m.cites.map((c, j) => {
															const key = i + "-" + j;
															return advCiteOpen === key ? (
																<motion.div
																	key={"snip" + j}
																	initial={reduce ? { opacity: 1 } : { opacity: 0, height: 0 }}
																	animate={{ opacity: 1, height: "auto" }}
																	exit={{ opacity: 0, height: 0 }}
																	style={{
																		maxWidth: "88%",
																		fontSize: "12.5px",
																		lineHeight: 1.55,
																		color: "var(--muted)",
																		fontStyle: "italic",
																		borderLeft: "2px solid var(--primary-border)",
																		padding: "4px 0 4px 10px",
																		overflow: "hidden",
																	}}
																>
																	{c.snippet}
																</motion.div>
															) : null;
														})}
													</AnimatePresence>
												</>
											)}
										</motion.div>
									);
								})}

								{advTyping && (
									<div
										role="status"
										aria-label="Advisor is typing"
										style={{
											display: "inline-flex",
											gap: "5px",
											background: "var(--surface-2)",
											border: "1px solid var(--border)",
											borderRadius: "12px 12px 12px 4px",
											padding: "12px 14px",
											width: "fit-content",
										}}
									>
										<span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--muted)", animation: "kldot 1.2s infinite" }} />
										<span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--muted)", animation: "kldot 1.2s .15s infinite" }} />
										<span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--muted)", animation: "kldot 1.2s .3s infinite" }} />
									</div>
								)}
							</div>

							{genaiOff ? (
								<div
									className="font-mono"
									style={{
										padding: "12px 14px",
										borderTop: "1px solid var(--border)",
										fontSize: "12px",
										color: "var(--warning-ink)",
										textAlign: "center",
									}}
								>
									Advisor disabled: AI features are not active on the server.
								</div>
							) : (
								<div
									style={{
										display: "flex",
										gap: "8px",
										padding: "12px 14px",
										borderTop: "1px solid var(--border)",
									}}
								>
									<input
										type="text"
										value={advInput}
										onChange={(e) => setAdvInput(e.target.value)}
										onKeyDown={(e) => {
											if (e.key === "Enter" && advInput.trim()) advSend(advInput.trim());
										}}
										placeholder="Type a question..."
										aria-label="Question for Advisor"
										className="field-input"
									/>
									<button
										type="button"
										onClick={() => {
											if (advInput.trim()) advSend(advInput.trim());
										}}
										aria-label="Send question"
										className="btn-lime"
										style={{ width: "44px", padding: 0, flexShrink: 0 }}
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
											aria-hidden="true"
										>
											<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
										</svg>
									</button>
								</div>
							)}
						</div>

						<div
							style={{
								display: "flex",
								alignItems: "flex-start",
								gap: "9px",
								background: "var(--warning-soft)",
								border: "1px solid var(--warning-border)",
								borderRadius: "var(--r-ctrl)",
								padding: "12px 14px",
							}}
						>
							<AlertIcon color="var(--warning-ink)" size={15} />
							<span style={{ fontSize: "12.5px", lineHeight: 1.5, color: "var(--warning-ink)" }}>
								AI output is for initial triage only and does not replace a
								licensed structural engineer's inspection.
							</span>
						</div>
					</div>
				</div>
			</section>
		</div>
	);
};

export default ImportPage;
