import React, { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertIcon, Markdown } from "../lib/ui";
import { useApp } from "../lib/style";
import { runAgent, validateImageFile, urlToFile } from "../lib/api";
import { Reveal, WordReveal } from "../components/animations/MotionPrimitives";

const DEMO_IMG = "/samples/crack-2.jpg";

const Assistant = () => {
	const reduce = useReducedMotion();
	const [msgs, setMsgs] = useState([]);
	const [input, setInput] = useState("");
	const [phase, setPhase] = useState("idle"); // idle | thinking
	const [attachFile, setAttachFile] = useState(null);
	const [attachPreview, setAttachPreview] = useState(null);
	const mounted = useRef(true);
	const { health } = useApp();
	const genaiOff = health && !health.genai_text;

	useEffect(() => () => (mounted.current = false), []);

	const send = async (text, file, previewImg) => {
		if (phase !== "idle") return;
		const message = text || (file ? "Please analyze this image." : "");
		if (!message && !file) return;
		const history = msgs
			.filter((m) => m.role === "user" || m.role === "ai")
			.map((m) => ({
				role: m.role === "ai" ? "assistant" : "user",
				content: m.text,
			}));

		setMsgs((prev) => [
			...prev,
			{ role: "user", text: message, img: previewImg || null },
		]);
		setInput("");
		setAttachFile(null);
		setAttachPreview(null);
		setPhase("thinking");
		try {
			const res = await runAgent({ message, file, history });
			if (!mounted.current) return;
			setMsgs((prev) => [...prev, { role: "ai", text: res.answer }]);
		} catch (e) {
			if (!mounted.current) return;
			setMsgs((prev) => [
				...prev,
				{ role: "error", text: e.message || "Failed to load answer." },
			]);
		} finally {
			if (mounted.current) setPhase("idle");
		}
	};

	const onFilePick = (e) => {
		const f = e.target.files && e.target.files[0];
		if (!f) return;
		const err = validateImageFile(f);
		if (err) {
			setMsgs((prev) => [...prev, { role: "error", text: err }]);
			return;
		}
		setAttachFile(f);
		const rd = new FileReader();
		rd.onload = () => mounted.current && setAttachPreview(rd.result);
		rd.onerror = () => mounted.current && setAttachPreview(null);
		rd.readAsDataURL(f);
	};

	const sendDemoPhoto = async () => {
		try {
			const file = await urlToFile(DEMO_IMG, "sample.jpg");
			send("Please analyze this concrete photo.", file, DEMO_IMG);
		} catch {
			setMsgs((prev) => [
				...prev,
				{ role: "error", text: "Failed to load sample image." },
			]);
		}
	};

	const empty = msgs.length === 0 && phase === "idle";

	return (
		<div className="workspace-page">
			<section
				className="container-narrow"
				style={{
					display: "flex",
					flexDirection: "column",
					minHeight: "calc(100dvh - 180px)",
				}}
			>
				<Reveal>
					<div className="page-hero-band">
						<div>
							<div className="hero-kicker-dark">Assistant · Multimodal agent</div>
							<h1 className="page-hero-title">
								<WordReveal segments={[{ text: "Ask with text or concrete photos" }]} />
							</h1>
							<p className="page-hero-lead">
								Attach a structural photo or ask about ACI 224R-01 crack
								standards. The agent runs Wavelet-CNN detection and RAG queries
								automatically.
							</p>
						</div>
						<div className="page-hero-meta">
							<span className="dark-pill">10 req/min</span>
							<span className="pill-lime">tool-calling</span>
						</div>
					</div>
				</Reveal>

				<div
					className="panel-card"
					style={{
						flex: 1,
						display: "flex",
						flexDirection: "column",
					}}
				>
					<div
						style={{
							flex: 1,
							padding: "20px 18px",
							display: "flex",
							flexDirection: "column",
							gap: "14px",
							overflowY: "auto",
							minHeight: "320px",
						}}
					>
						{empty && (
							<div
								style={{
									flex: 1,
									display: "flex",
									flexDirection: "column",
									alignItems: "center",
									justifyContent: "center",
									gap: "16px",
									textAlign: "center",
									padding: "24px 12px",
								}}
							>
								<div className="lime-icon-circle" style={{ width: "58px", height: "58px" }}>
									<svg
										width="24"
										height="24"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="1.9"
										strokeLinecap="round"
										strokeLinejoin="round"
										aria-hidden="true"
									>
										<rect x="3" y="4" width="18" height="14" rx="2" />
										<path d="M8 20h8M12 18v2M7 10h10M7 13h6" />
									</svg>
								</div>
								<div>
									<div style={{ fontWeight: 700, fontSize: "18px", color: "var(--text)" }}>
										Start an inspection conversation
									</div>
									<div
										style={{
											color: "var(--muted)",
											fontSize: "14px",
											marginTop: "6px",
											maxWidth: "430px",
										}}
									>
										Attach a concrete photo for analysis or ask about crack
										standards and remediation. The agent invokes tools
										automatically.
									</div>
								</div>
								{genaiOff ? (
									<div
										role="status"
										className="font-mono"
										style={{
											fontSize: "12.5px",
											color: "var(--warning-ink)",
											background: "var(--warning-soft)",
											border: "1px solid var(--warning-border)",
											borderRadius: "var(--r-ctrl)",
											padding: "11px 14px",
											maxWidth: "420px",
										}}
									>
										Assistant disabled: AI features are not active on the server.
									</div>
								) : (
									<div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center", alignItems: "center" }}>
										<button
											type="button"
											onClick={sendDemoPhoto}
											className="chip-btn"
											style={{ padding: "6px 14px 6px 6px" }}
										>
											<img
												src={DEMO_IMG}
												alt="Concrete sample photo preview"
												style={{
													width: "32px",
													height: "32px",
													borderRadius: "6px",
													objectFit: "cover",
												}}
											/>
											<span>Analyze sample photo</span>
										</button>
										<button
											type="button"
											onClick={() => send("What are the common types of concrete cracks?", null)}
											className="chip-btn"
										>
											Types of concrete cracks?
										</button>
										<button
											type="button"
											onClick={() => send("When should I escalate to a structural engineer?", null)}
											className="chip-btn"
										>
											When should I escalate?
										</button>
									</div>
								)}
							</div>
						)}

						{msgs.map((m, i) => {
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
											padding: "12px 14px",
										}}
									>
										<AlertIcon color="var(--warning-ink)" size={16} />
										<span style={{ fontSize: "13.5px", lineHeight: 1.5, color: "var(--warning-ink)" }}>
											{m.text}
										</span>
									</div>
								);
							}
							return (
								<motion.div
									key={i}
									initial={reduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: reduce ? 0 : 0.24 }}
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "6px",
										alignItems: isUser ? "flex-end" : "flex-start",
									}}
								>
									{m.img && (
										<img
											src={m.img}
											alt="Attached concrete photo"
											style={{
												maxWidth: "220px",
												maxHeight: "160px",
												borderRadius: "var(--r-ctrl)",
												border: "1px solid var(--border)",
												objectFit: "cover",
											}}
										/>
									)}
									{m.text && (
										<div
											style={{
												maxWidth: "82%",
												padding: "11px 15px",
												fontSize: "14px",
												lineHeight: 1.6,
												background: isUser ? "var(--primary-deep)" : "var(--surface-2)",
												border: isUser
													? "1px solid rgba(183, 243, 77, 0.28)"
													: "1px solid var(--border)",
												color: isUser ? "#FFFFFF" : "var(--text-2)",
												borderRadius: isUser ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
											}}
										>
											{isUser ? m.text : <Markdown text={m.text} />}
										</div>
									)}
								</motion.div>
							);
						})}

						{phase === "thinking" && (
							<div
								role="status"
								style={{
									display: "inline-flex",
									alignItems: "center",
									gap: "9px",
									background: "var(--primary-soft)",
									border: "1px solid var(--primary-border)",
									borderRadius: "12px 12px 12px 4px",
									padding: "10px 14px",
									width: "fit-content",
								}}
							>
								<div
									style={{
										width: "14px",
										height: "14px",
										borderRadius: "50%",
										border: "2px solid var(--primary-border)",
										borderTopColor: "var(--primary-ink)",
										animation: "klspin .8s linear infinite",
									}}
									aria-hidden="true"
								/>
								<span className="font-mono" style={{ fontSize: "12px", fontWeight: 500, color: "var(--primary-ink)" }}>
									Agent is processing and calling tools...
								</span>
							</div>
						)}
					</div>

					{/* COMPOSER */}
					<div style={{ borderTop: "1px solid var(--border)", padding: "12px 14px" }}>
						<AnimatePresence>
							{attachPreview && (
								<motion.div
									initial={reduce ? { opacity: 1 } : { opacity: 0, y: 6 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: 6 }}
									style={{
										display: "inline-flex",
										alignItems: "center",
										gap: "8px",
										background: "var(--surface-2)",
										border: "1px solid var(--border)",
										borderRadius: "var(--r-ctrl)",
										padding: "4px 6px",
										marginBottom: "10px",
									}}
								>
									<img
										src={attachPreview}
										alt="Attachment preview"
										style={{ width: "36px", height: "36px", borderRadius: "6px", objectFit: "cover" }}
									/>
									<span className="font-mono" style={{ fontSize: "12px", color: "var(--muted)" }}>
										image attached
									</span>
									<button
										type="button"
										onClick={() => {
											setAttachFile(null);
											setAttachPreview(null);
										}}
										aria-label="Remove attachment"
										style={{
											width: "44px",
											height: "44px",
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											background: "none",
											border: 0,
											color: "var(--muted)",
										}}
									>
										<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
											<path d="M18 6L6 18M6 6l12 12" />
										</svg>
									</button>
								</motion.div>
							)}
						</AnimatePresence>

						<div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
							<label
								htmlFor="agFile"
								aria-label="Attach image"
								className="icon-btn"
								style={{ cursor: genaiOff ? "not-allowed" : "pointer", flexShrink: 0 }}
							>
								<svg
									width="18"
									height="18"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.8"
									strokeLinecap="round"
									strokeLinejoin="round"
									aria-hidden="true"
								>
									<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
								</svg>
							</label>
							<input
								type="file"
								id="agFile"
								accept="image/*"
								onChange={onFilePick}
								disabled={genaiOff}
								style={{ display: "none" }}
							/>
							<input
								type="text"
								value={input}
								onChange={(e) => setInput(e.target.value)}
								onKeyDown={(e) => {
									if (!genaiOff && e.key === "Enter" && (input.trim() || attachFile))
										send(input.trim(), attachFile, attachPreview);
								}}
								disabled={genaiOff}
								placeholder={
									genaiOff
										? "AI features are not active on the server"
										: "Write a message (Enter to send)..."
								}
								aria-label="Message for assistant"
								className="field-input"
							/>
							<button
								type="button"
								onClick={() => {
									if (!genaiOff && (input.trim() || attachFile))
										send(input.trim(), attachFile, attachPreview);
								}}
								disabled={genaiOff}
								aria-label="Send message"
								className="btn-lime"
								style={{ width: "44px", padding: 0, flexShrink: 0 }}
							>
								<svg
									width="17"
									height="17"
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

						<div style={{ display: "flex", alignItems: "center", gap: "7px", marginTop: "9px" }}>
							<AlertIcon color="var(--warning-ink)" size={13} />
							<span style={{ fontSize: "12px", color: "var(--muted)" }}>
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

export default Assistant;
