import React, { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertIcon, StatusIcon } from "../lib/ui";
import { WS_URL } from "../lib/api";
import {
	MagneticButton,
	Reveal,
	WordReveal,
} from "../components/animations/MotionPrimitives";

const THRESHOLD = 70;
const FPS_TARGET = 10;

const Live = () => {
	const navigate = useNavigate();
	const reduce = useReducedMotion();
	const [status, setStatus] = useState("idle"); // idle | requesting | connected | error
	const [det, setDet] = useState(null); // { label, confidence, gradcam }
	const [fps, setFps] = useState(0);
	const [latency, setLatency] = useState(0);
	const [showCam, setShowCam] = useState(true);
	const [camOp, setCamOp] = useState(70);
	const [frames, setFrames] = useState(0);
	const [positives, setPositives] = useState(0);
	const [errorMsg, setErrorMsg] = useState("");

	const videoRef = useRef(null);
	const canvasRef = useRef(null);
	const wsRef = useRef(null);
	const streamRef = useRef(null);
	const intervalRef = useRef(null);
	const fpsCountRef = useRef(0);
	const fpsTimerRef = useRef(null);
	const lastSendRef = useRef(0);

	const stop = useCallback((resetStatus = true) => {
		clearInterval(intervalRef.current);
		intervalRef.current = null;
		if (wsRef.current) {
			wsRef.current.onclose = null;
			wsRef.current.onerror = null;
			wsRef.current.close();
			wsRef.current = null;
		}
		if (streamRef.current) {
			streamRef.current.getTracks().forEach((t) => t.stop());
			streamRef.current = null;
		}
		if (videoRef.current) videoRef.current.srcObject = null;
		setFps(0);
		fpsCountRef.current = 0;
		if (resetStatus) {
			setStatus("idle");
			setDet(null);
		}
	}, []);

	useEffect(() => {
		fpsTimerRef.current = setInterval(() => {
			setFps(fpsCountRef.current);
			fpsCountRef.current = 0;
		}, 1000);
		return () => clearInterval(fpsTimerRef.current);
	}, []);

	useEffect(() => {
		if (status === "connected" && streamRef.current && videoRef.current) {
			videoRef.current.srcObject = streamRef.current;
			videoRef.current.play().catch(() => {});
		}
	}, [status]);

	useEffect(() => () => stop(false), [stop]);

	const sendFrame = useCallback(() => {
		const ws = wsRef.current;
		const video = videoRef.current;
		const canvas = canvasRef.current;
		if (!ws || ws.readyState !== WebSocket.OPEN || !video || !canvas) return;
		canvas.width = 128;
		canvas.height = 128;
		canvas.getContext("2d").drawImage(video, 0, 0, 128, 128);
		canvas.toBlob(
			(blob) => {
				if (!blob) return;
				blob.arrayBuffer().then((buf) => {
					lastSendRef.current = performance.now();
					ws.send(buf);
				});
			},
			"image/jpeg",
			0.8,
		);
	}, []);

	const startLive = async () => {
		stop(false);
		setStatus("requesting");
		setErrorMsg("");
		setFrames(0);
		setPositives(0);
		setDet(null);

		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				video: { facingMode: "environment" },
			});
			streamRef.current = stream;
		} catch {
			setStatus("error");
			setErrorMsg(
				"Cannot access the camera. Allow camera permissions and try again.",
			);
			return;
		}

		let ws;
		try {
			ws = new WebSocket(WS_URL);
		} catch {
			setStatus("error");
			setErrorMsg("Failed to open connection to the server.");
			stop(false);
			return;
		}
		wsRef.current = ws;

		ws.onopen = () => {
			setStatus("connected");
			intervalRef.current = setInterval(sendFrame, 1000 / FPS_TARGET);
		};
		ws.onmessage = (e) => {
			try {
				const data = JSON.parse(e.data);
				if (data.error) return;
				setLatency(Math.round(performance.now() - lastSendRef.current));
				fpsCountRef.current += 1;
				setDet(data);
				setFrames((f) => f + 1);
				if (data.label === "Positive") setPositives((p) => p + 1);
			} catch {
				/* ignore non-JSON frame */
			}
		};
		ws.onerror = () => {
			setStatus("error");
			setErrorMsg(
				"Failed to reach backend. Ensure the server is running and WS URL is valid.",
			);
			stop(false);
		};
		ws.onclose = () => {
			setStatus((cur) => (cur === "connected" ? "idle" : cur));
		};
	};

	const conf = det ? det.confidence : 0;
	const pos = det && det.label === "Positive";
	const connected = status === "connected";
	const uncertain = connected && det && conf < THRESHOLD;
	const dotColor =
		!connected || !det
			? "var(--border-strong)"
			: uncertain
				? "var(--warning)"
				: pos
					? "var(--danger)"
					: "var(--success)";
	const barBg = uncertain
		? "linear-gradient(90deg,var(--warning),var(--warning-ink))"
		: pos
			? "linear-gradient(90deg,var(--warning),var(--danger))"
			: "linear-gradient(90deg,var(--primary),var(--success))";

	const wsMap = {
		idle: { l: "WS READY", c: "#D3E6DF", dot: "#9EB5AC" },
		requesting: { l: "CONNECTING", c: "#FDE68A", dot: "#FBBF24" },
		connected: { l: "WS CONNECTED", c: "#B7F34D", dot: "#B7F34D" },
		error: { l: "WS DISCONNECTED", c: "#FCA5A5", dot: "#F87171" },
	};
	const wsState = wsMap[status] || wsMap.idle;
	const heatOpacity =
		connected && det && det.gradcam && showCam ? camOp / 100 : 0;

	return (
		<div className="workspace-page">
			<canvas ref={canvasRef} style={{ display: "none" }} />
			<section className="container">
				<Reveal>
					<div className="page-hero-band">
						<div>
							<div className="hero-kicker-dark">Live monitor · Real-time WebSocket</div>
							<h1 className="page-hero-title">
								<WordReveal segments={[{ text: "Real-time camera detection" }]} />
							</h1>
							<p className="page-hero-lead">
								Point your camera at a concrete surface. Wavelet-CNN processes up
								to 10 frames per second with live Grad-CAM heatmaps directly in the
								browser.
							</p>
						</div>
						<div className="page-hero-meta">
							<div className="dark-pill" style={{ color: wsState.c }}>
								<span
									style={{
										width: "8px",
										height: "8px",
										borderRadius: "50%",
										background: wsState.dot,
									}}
									aria-hidden="true"
								/>
								{wsState.l}
							</div>
							<div className={connected ? "pill-lime tabular" : "dark-pill tabular"}>
								{connected ? fps.toFixed(1) : "0.0"} FPS
							</div>
						</div>
					</div>
				</Reveal>

				<div className="workspace-grid">
					{/* FEED PANEL */}
					<div className="panel-card cal-ticks">
						{status === "idle" && (
							<div
								className="console-viewport"
								style={{
									aspectRatio: "16/10",
									display: "flex",
									flexDirection: "column",
									alignItems: "center",
									justifyContent: "center",
									gap: "16px",
									padding: "32px",
									textAlign: "center",
								}}
							>
								<div className="lime-icon-circle" style={{ width: "64px", height: "64px" }}>
									<svg
										width="28"
										height="28"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="1.9"
										strokeLinecap="round"
										strokeLinejoin="round"
										aria-hidden="true"
									>
										<path d="M23 7l-7 5 7 5V7z" />
										<rect x="1" y="5" width="15" height="14" rx="2" />
									</svg>
								</div>
								<div>
									<div style={{ fontWeight: 700, fontSize: "18px", color: "#FFFFFF" }}>
										Camera inactive
									</div>
									<div
										style={{
											color: "#D3E6DF",
											fontSize: "14px",
											marginTop: "6px",
											maxWidth: "380px",
											lineHeight: 1.55,
										}}
									>
										Point the camera at a concrete surface. The model analyzes up
										to 10 frames per second over WebSocket.
									</div>
								</div>
								<div style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
									<MagneticButton onClick={startLive} className="btn-lime">
										<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
											<path d="M8 5v14l11-7z" />
										</svg>
										<span>Start camera</span>
									</MagneticButton>
									<button
										type="button"
										onClick={() => navigate("/import")}
										className="btn-hero-ghost"
									>
										Upload static photo
									</button>
								</div>
							</div>
						)}

						{status === "requesting" && (
							<div
								role="status"
								className="console-viewport"
								style={{
									aspectRatio: "16/10",
									display: "flex",
									flexDirection: "column",
									alignItems: "center",
									justifyContent: "center",
									gap: "18px",
									padding: "32px",
									textAlign: "center",
								}}
							>
								<div
									style={{
										width: "44px",
										height: "44px",
										borderRadius: "50%",
										border: "3px solid rgba(255, 255, 255, 0.2)",
										borderTopColor: "var(--lime)",
										animation: "klspin .8s linear infinite",
									}}
									aria-hidden="true"
								/>
								<div>
									<div style={{ fontWeight: 700, fontSize: "17px", color: "#FFFFFF" }}>
										Requesting camera permission and connecting
									</div>
									<div
										style={{
											color: "#D3E6DF",
											fontSize: "13.5px",
											marginTop: "5px",
											maxWidth: "380px",
											lineHeight: 1.55,
										}}
									>
										Allow camera access in your browser prompt. The free backend
										can take up to ~30 seconds to wake on first connection.
									</div>
								</div>
							</div>
						)}

						{status === "error" && (
							<div
								role="alert"
								className="console-viewport"
								style={{
									aspectRatio: "16/10",
									display: "flex",
									flexDirection: "column",
									alignItems: "center",
									justifyContent: "center",
									gap: "16px",
									padding: "32px",
									textAlign: "center",
								}}
							>
								<div
									style={{
										width: "64px",
										height: "64px",
										borderRadius: "50%",
										background: "rgba(248, 113, 113, 0.16)",
										border: "1px solid rgba(252, 165, 165, 0.45)",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										color: "#FCA5A5",
									}}
								>
									<svg
										width="28"
										height="28"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="1.8"
										strokeLinecap="round"
										strokeLinejoin="round"
										aria-hidden="true"
									>
										<path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34l1 1L23 7v10" />
										<path d="M1 1l22 22" />
									</svg>
								</div>
								<div>
									<div style={{ fontWeight: 700, fontSize: "17px", color: "#FFFFFF" }}>
										Camera or connection issue
									</div>
									<div
										style={{
											color: "#FECACA",
											fontSize: "14px",
											marginTop: "6px",
											maxWidth: "390px",
											lineHeight: 1.55,
										}}
									>
										{errorMsg || "An unexpected error occurred."} You can also
										use the Import page to analyze static concrete photos.
									</div>
								</div>
								<div style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
									<MagneticButton onClick={startLive} className="btn-lime">
										Try again
									</MagneticButton>
									<button
										type="button"
										onClick={() => navigate("/import")}
										className="btn-hero-ghost"
									>
										Go to Import
									</button>
								</div>
							</div>
						)}

						{connected && (
							<>
								<div
									style={{
										position: "relative",
										aspectRatio: "16/10",
										background: "#141918",
										overflow: "hidden",
									}}
								>
									<video
										ref={videoRef}
										muted
										playsInline
										style={{
											position: "absolute",
											inset: 0,
											width: "100%",
											height: "100%",
											objectFit: "cover",
										}}
									/>
									{det && det.gradcam && (
										<img
											alt="Grad-CAM Overlay"
											src={`data:image/jpeg;base64,${det.gradcam}`}
											style={{
												position: "absolute",
												inset: 0,
												width: "100%",
												height: "100%",
												objectFit: "cover",
												mixBlendMode: "screen",
												transition: "opacity 0.25s ease",
												opacity: heatOpacity,
											}}
										/>
									)}
									<div
										style={{
											position: "absolute",
											left: 0,
											right: 0,
											height: "2px",
											background:
												"linear-gradient(90deg, transparent, rgba(183, 243, 77, 0.9), transparent)",
											animation: "klscan 4.5s ease-in-out infinite",
										}}
										aria-hidden="true"
									/>
									<div
										style={{
											position: "absolute",
											top: "12px",
											left: "12px",
											right: "12px",
											display: "flex",
											justifyContent: "space-between",
											gap: "8px",
										}}
									>
										<div
											className="font-mono"
											style={{
												display: "inline-flex",
												alignItems: "center",
												gap: "6px",
												background: "rgba(18, 23, 22, 0.8)",
												color: "#FFFFFF",
												fontWeight: 700,
												fontSize: "12px",
												padding: "6px 10px",
												borderRadius: "6px",
											}}
										>
											<span
												style={{
													width: "7px",
													height: "7px",
													borderRadius: "50%",
													background: "#F43F5E",
													animation: "klblink 1.2s infinite",
												}}
												aria-hidden="true"
											/>
											LIVE
										</div>
										<div
											className="font-mono tabular"
											style={{
												display: "inline-flex",
												alignItems: "center",
												gap: "6px",
												background: "rgba(18, 23, 22, 0.8)",
												color: "#FFFFFF",
												fontWeight: 600,
												fontSize: "12px",
												padding: "6px 10px",
												borderRadius: "6px",
											}}
										>
											{fps.toFixed(1)} FPS · {latency}ms
										</div>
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
											minWidth: "160px",
										}}
									>
										<label
											htmlFor="live-opacity"
											className="font-mono"
											style={{ fontSize: "12px", color: "var(--muted)" }}
										>
											Opacity
										</label>
										<input
											id="live-opacity"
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

									<button
										type="button"
										onClick={() => stop(true)}
										className="btn-danger-soft"
									>
										<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
											<rect x="5" y="5" width="14" height="14" rx="2" />
										</svg>
										<span>Stop</span>
									</button>
								</div>
							</>
						)}
					</div>

					{/* SIDE TELEMETRY COLUMN */}
					<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
						<div className="panel-card panel-pad">
							<div
								className="font-mono"
								style={{
									fontSize: "12px",
									fontWeight: 600,
									color: "var(--faint)",
									marginBottom: "14px",
								}}
							>
								DETECTION RESULT · PER FRAME
							</div>
							{connected && det ? (
								<>
									<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
										<StatusIcon
											kind={uncertain ? "uncertain" : pos ? "crack" : "safe"}
											color={dotColor}
											size={20}
										/>
										<div
											style={{
												fontWeight: 700,
												fontSize: "19px",
												color: "var(--text)",
											}}
										>
											{pos ? "Crack detected" : "No crack detected"}
										</div>
										<div
											className="tabular font-display"
											style={{
												marginLeft: "auto",
												fontWeight: 700,
												fontSize: "28px",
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
											marginTop: "14px",
											overflow: "hidden",
										}}
									>
										<motion.div
											animate={{ width: `${conf}%` }}
											transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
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
										<span>{det.label + (pos ? " (Crack)" : " (Safe)")}</span>
									</div>
								</>
							) : (
								<>
									<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
										<span
											style={{
												width: "10px",
												height: "10px",
												borderRadius: "50%",
												background: "var(--surface-3)",
											}}
											aria-hidden="true"
										/>
										<div style={{ fontWeight: 600, fontSize: "16px", color: "var(--muted)" }}>
											Waiting for camera
										</div>
									</div>
									<div
										style={{
											height: "8px",
											background: "var(--surface-3)",
											borderRadius: "4px",
											marginTop: "14px",
										}}
									/>
									<div className="font-mono" style={{ fontSize: "12px", color: "var(--faint)", marginTop: "8px" }}>
										confidence: no frames yet
									</div>
								</>
							)}
						</div>

						<AnimatePresence>
							{uncertain && (
								<motion.div
									initial={reduce ? { opacity: 1 } : { opacity: 0, y: 8 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0 }}
									style={{
										background: "var(--warning-soft)",
										border: "1px solid var(--warning-border)",
										borderRadius: "var(--r-card)",
										padding: "16px 18px",
										display: "flex",
										gap: "12px",
										alignItems: "flex-start",
									}}
								>
									<AlertIcon color="var(--warning-ink)" size={18} />
									<div>
										<div style={{ fontWeight: 600, fontSize: "14px", color: "var(--warning-ink)" }}>
											Model uncertain (&lt; {THRESHOLD}%)
										</div>
										<div style={{ fontSize: "13px", lineHeight: 1.5, color: "var(--warning-ink)", marginTop: "3px" }}>
											Take a still photo and analyze it on the Import page for a
											Gemini Vision second opinion.
										</div>
									</div>
								</motion.div>
							)}
						</AnimatePresence>

						<div className="dark-telemetry-card">
							<div
								className="font-mono"
								style={{
									fontSize: "12px",
									fontWeight: 600,
									color: "#B7F34D",
									marginBottom: "14px",
								}}
							>
								SESSION TELEMETRY
							</div>
							<div className="dark-telemetry-grid">
								<div className="dark-telemetry-cell">
									<div className="font-mono tabular" style={{ fontWeight: 700, fontSize: "22px", color: "#B7F34D" }}>
										{frames}
									</div>
									<div className="font-mono" style={{ fontSize: "12px", color: "#D3E6DF", marginTop: "3px" }}>
										frames
									</div>
								</div>
								<div className="dark-telemetry-cell">
									<div
										className="font-mono tabular"
										style={{
											fontWeight: 700,
											fontSize: "22px",
											color: positives > 0 ? "#FCA5A5" : "#FFFFFF",
										}}
									>
										{positives}
									</div>
									<div className="font-mono" style={{ fontSize: "12px", color: "#D3E6DF", marginTop: "3px" }}>
										cracks
									</div>
								</div>
								<div className="dark-telemetry-cell">
									<div className="font-mono tabular" style={{ fontWeight: 700, fontSize: "22px", color: "#FFFFFF" }}>
										{latency}
										<span style={{ fontSize: "12px" }}>ms</span>
									</div>
									<div className="font-mono" style={{ fontSize: "12px", color: "#D3E6DF", marginTop: "3px" }}>
										latency
									</div>
								</div>
							</div>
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

export default Live;
