import React, { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { s } from "../lib/style";
import { StatusIcon } from "../lib/ui";
import { WS_URL } from "../lib/api";

const THRESHOLD = 70;
const FPS_TARGET = 10; // kirim frame tiap 100ms

const Live = () => {
	const navigate = useNavigate();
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

	// Hitung FPS (frame terproses per detik) dari balasan server.
	useEffect(() => {
		fpsTimerRef.current = setInterval(() => {
			setFps(fpsCountRef.current);
			fpsCountRef.current = 0;
		}, 1000);
		return () => clearInterval(fpsTimerRef.current);
	}, []);

	// Pasang stream kamera ke elemen <video> begitu panel connected ter-mount.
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
			0.8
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
			const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
			streamRef.current = stream;
		} catch {
			setStatus("error");
			setErrorMsg("Tidak bisa mengakses kamera. Izinkan akses kamera lalu coba lagi.");
			return;
		}

		let ws;
		try {
			ws = new WebSocket(WS_URL);
		} catch {
			setStatus("error");
			setErrorMsg("Gagal membuka koneksi ke server.");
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
				/* abaikan frame non-JSON */
			}
		};
		ws.onerror = () => {
			setStatus("error");
			setErrorMsg("Gagal terhubung ke backend. Pastikan server berjalan dan alamat WS benar.");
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
	const dotColor = !connected || !det ? "var(--surface-3)" : uncertain ? "var(--warning)" : pos ? "var(--danger)" : "var(--success)";
	const dotHalo = uncertain ? "var(--warning-soft)" : pos ? "var(--danger-soft)" : "var(--success-soft)";
	const barBg = uncertain
		? "linear-gradient(90deg,var(--warning),var(--warning-ink))"
		: pos
		? "linear-gradient(90deg,var(--warning),var(--danger))"
		: "linear-gradient(90deg,var(--primary),var(--success))";

	const wsMap = {
		idle: { l: "WS SIAP", c: "var(--faint)", p: "none" },
		requesting: { l: "MENGHUBUNGKAN", c: "var(--warning-ink)", p: "klpulse 1s infinite" },
		connected: { l: "WS TERSAMBUNG", c: "var(--success-ink)", p: "klpulse 2s infinite" },
		error: { l: "WS TERPUTUS", c: "var(--danger-ink)", p: "none" },
	};
	const ws = wsMap[status] || wsMap.idle;
	const heatOpacity = connected && det && det.gradcam && showCam ? camOp / 100 : 0;

	return (
		<div>
			<canvas ref={canvasRef} style={{ display: "none" }} />
			<section style={s("max-width:1240px;margin:0 auto;padding:clamp(24px,4vw,44px) clamp(16px,4vw,40px) clamp(48px,6vw,72px)")}>
				<div style={s("display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:22px")}>
					<div>
						<div style={s("font:600 12px 'IBM Plex Mono';color:var(--primary-ink);letter-spacing:.06em")}>LIVE · REAL-TIME</div>
						<h1 style={s("font-weight:600;font-size:clamp(26px,3.6vw,36px);letter-spacing:-.02em;margin:8px 0 0;color:var(--text)")}>Deteksi langsung dari kamera</h1>
					</div>
					<div style={s("display:flex;gap:10px;flex-wrap:wrap")}>
						<div style={s(`display:inline-flex;align-items:center;gap:7px;background:var(--surface);border:1px solid var(--border);border-radius:100px;padding:8px 14px;font:600 12px 'IBM Plex Mono';color:${ws.c}`)}>
							<span style={s(`width:7px;height:7px;border-radius:50%;background:${ws.c};animation:${ws.p}`)}></span>{ws.l}
						</div>
						<div style={s("display:inline-flex;align-items:center;gap:7px;background:var(--surface);border:1px solid var(--border);border-radius:100px;padding:8px 14px;font:600 12px 'IBM Plex Mono';color:var(--text-2)")}>{connected ? fps.toFixed(1) : "—"} FPS</div>
					</div>
				</div>

				<div style={s("display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start")}>
					{/* FEED PANEL */}
					<div style={s("flex:2 1 480px;min-width:300px;background:var(--surface);border:1px solid var(--border);border-radius:18px;overflow:hidden;box-shadow:var(--shadow-sm)")}>
						{status === "idle" && (
							<div style={s("aspect-ratio:16/10;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:32px;text-align:center")}>
								<div style={s("width:64px;height:64px;border-radius:18px;background:var(--primary-soft);border:1px solid var(--primary-border);display:flex;align-items:center;justify-content:center;color:var(--primary-ink)")}>
									<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M23 7l-7 5 7 5V7z"></path><rect x="1" y="5" width="15" height="14" rx="2"></rect></svg>
								</div>
								<div><div style={s("font-weight:600;font-size:17px;color:var(--text)")}>Kamera belum aktif</div><div style={s("color:var(--muted);font-size:14px;margin-top:5px;max-width:340px")}>Arahkan kamera ke permukaan beton — model menganalisis hingga 10 frame per detik.</div></div>
								<button onClick={startLive} style={s("display:inline-flex;align-items:center;gap:8px;background:var(--primary);color:var(--on-primary);border:0;font-weight:600;font-size:15px;padding:14px 24px;border-radius:12px;box-shadow:var(--shadow-sm)")}>
									<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"></path></svg>Mulai kamera
								</button>
							</div>
						)}

						{status === "requesting" && (
							<div style={s("aspect-ratio:16/10;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:32px;text-align:center")}>
								<div style={s("width:44px;height:44px;border-radius:50%;border:3px solid var(--surface-3);border-top-color:var(--primary);animation:klspin .8s linear infinite")}></div>
								<div><div style={s("font-weight:600;font-size:16px;color:var(--text)")}>Meminta izin kamera & menyambung…</div><div style={s("color:var(--muted);font-size:13.5px;margin-top:5px;max-width:340px")}>Izinkan akses kamera pada dialog browser. Server gratis bisa perlu ~30 detik untuk menyala pertama kali.</div></div>
							</div>
						)}

						{status === "error" && (
							<div style={s("aspect-ratio:16/10;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:32px;text-align:center")}>
								<div style={s("width:64px;height:64px;border-radius:18px;background:var(--danger-soft);border:1px solid var(--danger-border);display:flex;align-items:center;justify-content:center;color:var(--danger)")}>
									<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34l1 1L23 7v10"></path><path d="M1 1l22 22"></path></svg>
								</div>
								<div><div style={s("font-weight:600;font-size:17px;color:var(--text)")}>Kamera / koneksi bermasalah</div><div style={s("color:var(--muted);font-size:14px;margin-top:5px;max-width:380px")}>{errorMsg || "Terjadi kesalahan."} Atau gunakan halaman <b style={{ color: "var(--text-2)" }}>Import</b> untuk menganalisis foto.</div></div>
								<div style={s("display:flex;gap:10px;flex-wrap:wrap;justify-content:center")}>
									<button onClick={startLive} style={s("background:var(--primary);color:var(--on-primary);border:0;font-weight:600;font-size:14px;padding:12px 20px;border-radius:11px")}>Coba lagi</button>
									<button onClick={() => navigate("/import")} style={s("background:var(--surface);color:var(--text);border:1px solid var(--border-strong);font-weight:600;font-size:14px;padding:12px 20px;border-radius:11px")}>Ke halaman Import</button>
								</div>
							</div>
						)}

						{connected && (
							<>
								<div style={s("position:relative;aspect-ratio:16/10;background:#1a1917;overflow:hidden")}>
									<video ref={videoRef} muted playsInline style={s("position:absolute;inset:0;width:100%;height:100%;object-fit:cover")} />
									{det && det.gradcam && (
										<img alt="Overlay Grad-CAM" src={`data:image/jpeg;base64,${det.gradcam}`} style={{ ...s("position:absolute;inset:0;width:100%;height:100%;object-fit:cover;mix-blend-mode:screen;transition:opacity .3s"), opacity: heatOpacity }} />
									)}
									<div style={s("position:absolute;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,rgba(94,234,212,.85),transparent);animation:klscan 4.5s ease-in-out infinite")}></div>
									<div style={s("position:absolute;top:12px;left:12px;right:12px;display:flex;justify-content:space-between;gap:8px")}>
										<div style={s("display:inline-flex;align-items:center;gap:6px;background:rgba(16,24,23,.72);backdrop-filter:blur(6px);color:#fff;font:700 11px 'IBM Plex Mono';padding:7px 11px;border-radius:8px")}><span style={s("width:7px;height:7px;border-radius:50%;background:#f43f5e;animation:klblink 1.2s infinite")}></span>LIVE</div>
										<div style={s("display:inline-flex;align-items:center;gap:6px;background:rgba(16,24,23,.72);backdrop-filter:blur(6px);color:#fff;font:600 11px 'IBM Plex Mono';padding:7px 11px;border-radius:8px")}>{fps.toFixed(1)} FPS · {latency}ms</div>
									</div>
								</div>
								<div style={s("display:flex;flex-wrap:wrap;align-items:center;gap:14px;padding:13px 16px;border-top:1px solid var(--border)")}>
									<button onClick={() => setShowCam((v) => !v)} role="switch" aria-checked={showCam} style={s("display:inline-flex;align-items:center;gap:8px;background:none;border:0;padding:4px;font:600 12px 'IBM Plex Mono';color:var(--text-2)")}>
										<span style={{ ...s("position:relative;width:34px;height:20px;border-radius:100px;transition:background .2s"), background: showCam ? "var(--primary)" : "var(--border-strong)" }}>
											<span style={{ ...s("position:absolute;top:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:left .2s"), left: showCam ? "16px" : "2px" }}></span>
										</span>GRAD-CAM
									</button>
									<div style={s("flex:1;display:flex;align-items:center;gap:10px;min-width:160px")}>
										<span style={s("font:500 11px 'IBM Plex Mono';color:var(--faint)")}>opacity</span>
										<input type="range" min="0" max="100" value={camOp} onChange={(e) => setCamOp(Number(e.target.value))} aria-label="Opasitas heatmap" style={s("flex:1;accent-color:var(--primary);height:5px")} />
										<span style={s("font:600 11px 'IBM Plex Mono';color:var(--primary-ink);min-width:34px;text-align:right")}>{camOp}%</span>
									</div>
									<button onClick={() => stop(true)} style={s("display:inline-flex;align-items:center;gap:7px;background:var(--danger-soft);color:var(--danger-ink);border:1px solid var(--danger-border);font-weight:600;font-size:13px;padding:9px 15px;border-radius:10px")}>
										<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="2"></rect></svg>Hentikan
									</button>
								</div>
							</>
						)}
					</div>

					{/* SIDE COLUMN */}
					<div style={s("flex:1 1 300px;min-width:280px;display:flex;flex-direction:column;gap:14px")}>
						<div style={s("background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:20px;box-shadow:var(--shadow-sm)")}>
							<div style={s("font:600 11px 'IBM Plex Mono';color:var(--faint);letter-spacing:.05em;margin-bottom:14px")}>HASIL DETEKSI · PER FRAME</div>
							{connected && det ? (
								<>
									<div style={s("display:flex;align-items:center;gap:11px")}>
										<span style={{ ...s("width:12px;height:12px;border-radius:50%;transition:background .4s"), background: dotColor, boxShadow: `0 0 0 4px ${dotHalo}` }}></span>
										<StatusIcon kind={uncertain ? "uncertain" : pos ? "crack" : "safe"} color={dotColor} size={18} />
										<div style={s("font-weight:700;font-size:20px;color:var(--text);letter-spacing:-.01em")}>{pos ? "Retak terdeteksi" : "Tidak ada retak"}</div>
										<div style={{ ...s("margin-left:auto;font:700 28px 'IBM Plex Sans';letter-spacing:-.02em;transition:color .4s"), color: dotColor }}>{Math.round(conf)}<span style={{ fontSize: "15px" }}>%</span></div>
									</div>
									<div style={s("height:8px;background:var(--surface-3);border-radius:5px;margin-top:14px;position:relative;overflow:hidden")}><div style={{ ...s("position:absolute;left:0;top:0;bottom:0;border-radius:5px;transition:width .5s,background .5s"), width: conf + "%", background: barBg }}></div></div>
									<div style={s("display:flex;justify-content:space-between;font:500 10.5px 'IBM Plex Mono';color:var(--faint);margin-top:7px")}><span>confidence</span><span>{det.label + (pos ? " · Retak" : " · Aman")}</span></div>
								</>
							) : (
								<>
									<div style={s("display:flex;align-items:center;gap:11px")}>
										<span style={s("width:12px;height:12px;border-radius:50%;background:var(--surface-3)")}></span>
										<div style={s("font-weight:600;font-size:16px;color:var(--faint)")}>Menunggu kamera</div>
									</div>
									<div style={s("height:8px;background:var(--surface-3);border-radius:5px;margin-top:14px")}></div>
									<div style={s("font:500 10.5px 'IBM Plex Mono';color:var(--faint);margin-top:7px")}>confidence —</div>
								</>
							)}
						</div>

						{uncertain && (
							<div style={s("background:var(--warning-soft);border:1px solid var(--warning-border);border-radius:16px;padding:16px 18px;display:flex;gap:12px;align-items:flex-start")}>
								<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--warning-ink)" strokeWidth="2" strokeLinecap="round" style={s("flex-shrink:0;margin-top:2px")}><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"></path></svg>
								<div><div style={s("font-weight:600;font-size:14px;color:var(--warning-ink)")}>Model ragu (&lt; {THRESHOLD}%)</div><div style={s("font-size:13px;line-height:1.5;color:var(--warning-ink);opacity:.85;margin-top:3px")}>Ambil foto &amp; analisis di halaman Import untuk second opinion Gemini Vision.</div></div>
							</div>
						)}

						<div style={s("background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:20px;box-shadow:var(--shadow-sm)")}>
							<div style={s("font:600 11px 'IBM Plex Mono';color:var(--faint);letter-spacing:.05em;margin-bottom:14px")}>SESI</div>
							<div style={s("display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px")}>
								<div><div style={s("font:600 20px 'IBM Plex Mono';color:var(--text)")}>{frames}</div><div style={s("font:500 10.5px 'IBM Plex Mono';color:var(--faint);margin-top:3px")}>frame</div></div>
								<div><div style={s("font:600 20px 'IBM Plex Mono';color:var(--danger)")}>{positives}</div><div style={s("font:500 10.5px 'IBM Plex Mono';color:var(--faint);margin-top:3px")}>retak</div></div>
								<div><div style={s("font:600 20px 'IBM Plex Mono';color:var(--text)")}>{latency}<span style={{ fontSize: "12px" }}>ms</span></div><div style={s("font:500 10.5px 'IBM Plex Mono';color:var(--faint);margin-top:3px")}>latensi</div></div>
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

export default Live;
