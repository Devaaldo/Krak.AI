import React, { useState, useRef, useEffect } from "react";
import { H, Markdown } from "../lib/ui";
import { s, useApp } from "../lib/style";
import { runAgent, validateImageFile, urlToFile } from "../lib/api";

// Gambar contoh nyata (dataset retak) untuk pill "Analisis foto ini".
const DEMO_IMG = "/samples/crack-2.jpg";

const Assistant = () => {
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
		const message = text || (file ? "Tolong analisis gambar ini." : "");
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
				{ role: "error", text: e.message || "Gagal memuat jawaban." },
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
			const file = await urlToFile(DEMO_IMG, "contoh.jpg");
			send("Tolong analisis foto beton ini.", file, DEMO_IMG);
		} catch {
			setMsgs((prev) => [
				...prev,
				{ role: "error", text: "Gagal memuat gambar contoh." },
			]);
		}
	};

	const empty = msgs.length === 0 && phase === "idle";

	return (
		<div>
			<section
				style={s(
					"max-width:860px;margin:0 auto;padding:clamp(24px,4vw,44px) clamp(16px,4vw,40px) clamp(40px,6vw,64px);display:flex;flex-direction:column;min-height:calc(100vh - 64px - 120px)",
				)}
			>
				<div
					style={s(
						"display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px;margin-bottom:20px",
					)}
				>
					<div>
						<div
							style={s(
								"font:600 12px 'IBM Plex Mono';color:var(--primary-ink);letter-spacing:.06em",
							)}
						>
							ASISTEN · AGENT MULTIMODAL
						</div>
						<h1
							style={s(
								"font-weight:600;font-size:clamp(26px,3.6vw,36px);letter-spacing:-.02em;margin:8px 0 0;color:var(--text)",
							)}
						>
							Tanya dengan teks atau gambar
						</h1>
					</div>
					<div
						style={s(
							"display:inline-flex;align-items:center;gap:7px;background:var(--surface);border:1px solid var(--border);border-radius:100px;padding:8px 14px;font:500 11px 'IBM Plex Mono';color:var(--faint)",
						)}
					>
						10 req/menit · tool-calling
					</div>
				</div>

				<div
					style={s(
						"flex:1;background:var(--surface);border:1px solid var(--border);border-radius:18px;box-shadow:var(--shadow-sm);display:flex;flex-direction:column;overflow:hidden",
					)}
				>
					<div
						style={s(
							"flex:1;padding:20px 18px;display:flex;flex-direction:column;gap:14px;overflow-y:auto;min-height:320px",
						)}
					>
						{empty && (
							<div
								style={s(
									"flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;padding:24px 12px",
								)}
							>
								<div
									style={s(
										"width:58px;height:58px;border-radius:16px;background:var(--primary-soft);border:1px solid var(--primary-border);display:flex;align-items:center;justify-content:center;color:var(--primary-ink)",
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
										<rect x="3" y="11" width="18" height="10" rx="2"></rect>
										<circle cx="12" cy="5" r="2"></circle>
										<path d="M12 7v4M8 16h.01M16 16h.01"></path>
									</svg>
								</div>
								<div>
									<div
										style={s(
											"font-weight:600;font-size:16.5px;color:var(--text)",
										)}
									>
										Mulai percakapan
									</div>
									<div
										style={s(
											"color:var(--muted);font-size:14px;margin-top:5px;max-width:400px",
										)}
									>
										Lampirkan foto beton untuk dianalisis, atau tanya soal
										standar &amp; penanganan retak. Agent akan memanggil tools
										sesuai kebutuhan.
									</div>
								</div>
								{genaiOff ? (
									<div
										style={s(
											"font:500 12.5px 'IBM Plex Mono';color:var(--warning-ink);background:var(--warning-soft);border:1px solid var(--warning-border);border-radius:12px;padding:11px 14px;max-width:400px",
										)}
									>
										Asisten nonaktif — fitur AI belum aktif di server.
									</div>
								) : (
									<div
										style={s(
											"display:flex;flex-wrap:wrap;gap:8px;justify-content:center",
										)}
									>
										<H
											as="button"
											onClick={sendDemoPhoto}
											style="background:var(--primary-soft);border:1px solid var(--primary-border);border-radius:100px;padding:9px 15px;font:500 13px 'IBM Plex Sans';color:var(--primary-ink)"
											hover="filter:brightness(.97)"
										>
											Analisis foto ini 📎
										</H>
										<H
											as="button"
											onClick={() =>
												send("Apa saja jenis-jenis retak beton?", null)
											}
											style="background:var(--primary-soft);border:1px solid var(--primary-border);border-radius:100px;padding:9px 15px;font:500 13px 'IBM Plex Sans';color:var(--primary-ink)"
											hover="filter:brightness(.97)"
										>
											Jenis-jenis retak beton?
										</H>
										<H
											as="button"
											onClick={() =>
												send("Kapan saya harus eskalasi ke engineer?", null)
											}
											style="background:var(--primary-soft);border:1px solid var(--primary-border);border-radius:100px;padding:9px 15px;font:500 13px 'IBM Plex Sans';color:var(--primary-ink)"
											hover="filter:brightness(.97)"
										>
											Kapan harus eskalasi?
										</H>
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
										style={s(
											"display:flex;gap:9px;align-items:flex-start;background:var(--warning-soft);border:1px solid var(--warning-border);border-radius:12px;padding:12px 14px",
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
											style={s("flex-shrink:0;margin-top:2px")}
										>
											<circle cx="12" cy="12" r="10"></circle>
											<path d="M12 8v4M12 16h.01"></path>
										</svg>
										<span
											style={s(
												"font-size:13px;line-height:1.5;color:var(--warning-ink)",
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
									{m.img && (
										<img
											src={m.img}
											alt="Lampiran"
											style={s(
												"max-width:200px;max-height:150px;border-radius:12px;border:1px solid var(--border);object-fit:cover",
											)}
										/>
									)}
									{m.text && (
										<div
											style={{
												...s(
													"max-width:82%;padding:11px 15px;font-size:14px;line-height:1.6",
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
									)}
								</div>
							);
						})}

						{phase === "thinking" && (
							<div
								style={s(
									"display:inline-flex;align-items:center;gap:9px;background:var(--primary-soft);border:1px solid var(--primary-border);border-radius:12px 12px 12px 4px;padding:10px 14px;width:fit-content",
								)}
							>
								<div
									style={s(
										"width:14px;height:14px;border-radius:50%;border:2px solid var(--primary-border);border-top-color:var(--primary-ink);animation:klspin .8s linear infinite",
									)}
								></div>
								<span
									style={s(
										"font:500 12px 'IBM Plex Mono';color:var(--primary-ink)",
									)}
								>
									agent bekerja — memanggil tools…
								</span>
							</div>
						)}
					</div>

					{/* composer */}
					<div
						style={s("border-top:1px solid var(--border);padding:12px 14px")}
					>
						{attachPreview && (
							<div
								style={s(
									"display:inline-flex;align-items:center;gap:8px;background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:6px 8px;margin-bottom:10px",
								)}
							>
								<img
									src={attachPreview}
									alt="Lampiran"
									style={s(
										"width:38px;height:38px;border-radius:7px;object-fit:cover",
									)}
								/>
								<span
									style={s("font:500 11px 'IBM Plex Mono';color:var(--muted)")}
								>
									gambar terlampir
								</span>
								<H
									as="button"
									onClick={() => {
										setAttachFile(null);
										setAttachPreview(null);
									}}
									aria-label="Hapus lampiran"
									style="width:22px;height:22px;display:flex;align-items:center;justify-content:center;background:none;border:0;color:var(--faint);font-size:15px"
									hover="color:var(--danger)"
								>
									×
								</H>
							</div>
						)}
						<div style={s("display:flex;gap:8px;align-items:center")}>
							<H
								as="label"
								htmlFor="agFile"
								aria-label="Lampirkan gambar"
								style="width:44px;height:44px;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:var(--surface-2);border:1px solid var(--border);border-radius:11px;color:var(--text-2);cursor:pointer"
								hover="border-color:var(--primary-border);color:var(--primary-ink)"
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
								>
									<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
								</svg>
							</H>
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
									if (
										!genaiOff &&
										e.key === "Enter" &&
										(input.trim() || attachFile)
									)
										send(input.trim(), attachFile, attachPreview);
								}}
								disabled={genaiOff}
								placeholder={
									genaiOff
										? "Fitur AI belum aktif di server"
										: "Tulis pesan… (Enter untuk kirim)"
								}
								aria-label="Pesan untuk asisten"
								style={s(
									"flex:1;min-width:0;background:var(--surface-2);border:1px solid var(--border);border-radius:11px;padding:12px 15px;font-size:14px;color:var(--text);outline:none;height:44px",
								)}
							/>
							<H
								as="button"
								onClick={() => {
									if (!genaiOff && (input.trim() || attachFile))
										send(input.trim(), attachFile, attachPreview);
								}}
								disabled={genaiOff}
								aria-label="Kirim"
								style="width:44px;height:44px;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:var(--primary);color:var(--on-primary);border:0;border-radius:11px"
								hover="filter:brightness(1.05)"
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
								>
									<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"></path>
								</svg>
							</H>
						</div>
						<div
							style={s(
								"display:flex;align-items:center;gap:6px;margin-top:9px",
							)}
						>
							<svg
								width="12"
								height="12"
								viewBox="0 0 24 24"
								fill="none"
								stroke="var(--warning-ink)"
								strokeWidth="2"
								strokeLinecap="round"
							>
								<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"></path>
							</svg>
							<span style={s("font-size:11.5px;color:var(--faint)")}>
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

export default Assistant;
