import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
	AnimatedCounter,
	InteractiveGradCamSpecimen,
	MagneticButton,
	Reveal,
	SpotlightSurface,
	StaggerGroup,
	StaggerItem,
	WordReveal,
} from "../components/animations/MotionPrimitives";

const EASE = [0.22, 1, 0.36, 1];

const SERVICE_CARDS = [
	{
		title: "Live 10 FPS Detection",
		desc: "Direct camera streaming via WebSocket with real-time Grad-CAM heatmaps.",
		img: "/samples/hero.jpg",
		alt: "Cracked concrete surface for live detection",
		path: "/live",
		cta: "Open Live",
		icon: (
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
				<path d="M23 7l-7 5 7 5V7z" />
				<rect x="1" y="5" width="15" height="14" rx="2" />
			</svg>
		),
	},
	{
		title: "Import & Grad-CAM",
		desc: "Upload photos up to 20 MB, adjust heatmap opacity, and inspect confidence scores.",
		img: "/samples/crack-1.jpg",
		alt: "Branching concrete crack sample",
		path: "/import",
		cta: "Analyze Photo",
		icon: (
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
				<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
				<path d="M17 8l-5-5-5 5M12 3v12" />
			</svg>
		),
	},
	{
		title: "Cited RAG Advisor",
		desc: "Structural engineering Q&A grounded in ACI 224R reference documents.",
		img: "/samples/clean-1.jpg",
		alt: "Intact concrete surface without cracks",
		path: "/import",
		cta: "Open Advisor",
		icon: (
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
				<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
				<path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
			</svg>
		),
	},
	{
		title: "Assistant & .md Report",
		desc: "Generate inspection reports automatically with VLM second opinion below 70% confidence.",
		img: "/samples/crack-3.jpg",
		alt: "Diagonal concrete crack sample",
		path: "/assistant",
		cta: "Open Assistant",
		icon: (
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
				<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
				<path d="M14 2v6h6M9 14h6M9 17h4" />
			</svg>
		),
	},
];

const PIPELINE_STEPS = [
	{
		step: "01",
		tag: "2-Level Haar DWT",
		title: "4-Channel Decomposition",
		desc: "128x128 grayscale images split into LL2, LH2, HL2, and HH2 subbands to sharpen crack edges and suppress concrete noise.",
	},
	{
		step: "02",
		tag: "24,082 Parameters",
		title: "LightCrackCNN",
		desc: "Three lightweight convolutional blocks with BatchNorm and GAP classify frames under 50 ms on a standard CPU.",
	},
	{
		step: "03",
		tag: "conv3 Layer",
		title: "Grad-CAM Attribution Map",
		desc: "Spatial heatmaps highlight the triggering pixels so engineers can verify the visual basis of every prediction.",
	},
	{
		step: "04",
		tag: "70% Threshold",
		title: "GenAI & VLM Triage",
		desc: "Confidence below 70% triggers Gemini Vision for a second opinion, paired with one-click Markdown reporting.",
	},
];

const DOMAINS = [
	{
		code: "STR-01",
		title: "Buildings and floor slabs",
		desc: "Monitor columns, beams, and load-bearing walls without disrupting building operations.",
	},
	{
		code: "STR-02",
		title: "Bridges and overpasses",
		desc: "Spot early shear or flexural cracks on abutments, piers, and concrete girders.",
	},
	{
		code: "STR-03",
		title: "Tunnels and retaining walls",
		desc: "Wavelet subbands preserve crack edge contrast even under dim lighting.",
	},
	{
		code: "STR-04",
		title: "Conduits and energy foundations",
		desc: "Document surface cracking systematically for preventive maintenance on critical assets.",
	},
];

const FAQS = [
	{
		q: "How does Krak.AI detect concrete cracks?",
		a: "Images pass through a 2-level Haar wavelet transform (4 frequency subbands) before classification by LightCrackCNN (24,082 parameters). Grad-CAM computes an attribution map on the conv3 layer to pinpoint active pixels.",
	},
	{
		q: "Does Krak.AI replace structural engineers?",
		a: "No. Krak.AI is a triage instrument that speeds up visual screening and documentation. Final engineering judgment and structural sign-off always remain with a licensed engineer.",
	},
	{
		q: "How does the model perform on test data?",
		a: "LightCrackCNN reached 98.27% best validation accuracy (epoch 12) and ~98% test accuracy on a 70/15/15 split of 40,000 Özgenel concrete images. Predictions below 70% confidence automatically request a Gemini Vision second opinion.",
	},
	{
		q: "What does the GenAI layer add on top of the CNN?",
		a: "Beyond core vision inference, Google Gemini powers a cited RAG advisor, an automated Markdown report generator, a LangChain multimodal tool-calling agent, and VLM second opinions.",
	},
	{
		q: "Can inspectors run this from a phone on site?",
		a: "Yes. Every interactive control uses responsive layouts, 44px minimum touch targets, rear-camera browser streaming on the Live page, and static photo uploads on Import.",
	},
];

const Home = () => {
	const navigate = useNavigate();
	const go = (path) => () => navigate(path);
	const [faqOpen, setFaqOpen] = useState(-1);
	const reduce = useReducedMotion();

	return (
		<div>
			{/* FULL-BLEED ROUNDED PHOTO HERO */}
			<section className="hero-wrap">
				<div className="hero-frame">
					<img
						src="/samples/hero-inspector.jpg"
						alt="Structural inspector checking concrete column with tablet"
						className="hero-bg-img"
					/>
					<div className="hero-scrim" aria-hidden="true" />
					<div className="container" style={{ position: "relative", zIndex: 2, width: "100%" }}>
						<div className="hero-content">
							<Reveal y={12}>
								<div className="hero-kicker-dark">
									Concrete structure inspection · Wavelet-CNN + Grad-CAM
								</div>
								<h1 className="hero-title-light">
									<WordReveal
										segments={[
											{ text: "Every crack,", spaceAfter: false },
											{ text: "with", breakBefore: true, spaceAfter: true },
											{ text: "visual proof", highlight: false },
										]}
									/>
								</h1>
								<p className="hero-lead-light">
									Real-time concrete surface crack detection up to 10 FPS on CPU.
									Every prediction includes a Grad-CAM attribution map,
									calibrated confidence score, and engineering citations.
								</p>
							</Reveal>

							<Reveal delay={0.08} y={10}>
								<div className="hero-highlights">
									<div className="hero-highlight-item">
										<div className="lime-icon-circle" aria-hidden="true">
											<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
												<path d="M23 7l-7 5 7 5V7z" />
												<rect x="1" y="5" width="15" height="14" rx="2" />
											</svg>
										</div>
										<div>
											<div style={{ fontWeight: 700, fontSize: "14px", color: "#FFFFFF" }}>
												Real-Time 10 FPS
											</div>
											<div style={{ fontSize: "12.5px", color: "#D3E6DF" }}>
												CPU inference &lt; 50 ms
											</div>
										</div>
									</div>

									<div className="hero-highlight-item">
										<div className="lime-icon-circle" aria-hidden="true">
											<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
												<path d="M2 12s4-8 10-8 10 8 10 8-4 8-10 8-10-8-10-8z" />
												<circle cx="12" cy="12" r="3" />
											</svg>
										</div>
										<div>
											<div style={{ fontWeight: 700, fontSize: "14px", color: "#FFFFFF" }}>
												Explainable Grad-CAM
											</div>
											<div style={{ fontSize: "12.5px", color: "#D3E6DF" }}>
												Plus VLM fallback &lt; 70%
											</div>
										</div>
									</div>
								</div>
							</Reveal>

							<Reveal delay={0.14} y={10}>
								<div className="hero-cta-row">
									<MagneticButton onClick={go("/live")} className="btn-lime">
										<span>Start detection</span>
										<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
											<path d="M5 12h14M13 6l6 6-6 6" />
										</svg>
									</MagneticButton>
									<button
										type="button"
										onClick={go("/import")}
										className="btn-hero-ghost"
									>
										Analyze a photo
									</button>
								</div>
							</Reveal>
						</div>
					</div>
				</div>

				{/* VERIFIED TELEMETRY BAR */}
				<div className="container">
					<Reveal delay={0.18} y={10}>
						<div className="telemetry-bar" aria-label="Verified model metrics">
							<div className="telemetry-cell">
								<div className="telemetry-val">
									<AnimatedCounter value={98.27} decimals={2} suffix="%" />
								</div>
								<div className="telemetry-lbl">Validation accuracy (epoch 12)</div>
							</div>
							<div className="telemetry-cell">
								<div className="telemetry-val">
									<AnimatedCounter
										value={24082}
										formatter={(v) => Math.round(v).toLocaleString("en-US")}
									/>
								</div>
								<div className="telemetry-lbl">LightCrackCNN parameters</div>
							</div>
							<div className="telemetry-cell">
								<div className="telemetry-val">
									&lt;<AnimatedCounter value={50} suffix="ms" />
								</div>
								<div className="telemetry-lbl">CPU inference latency</div>
							</div>
							<div className="telemetry-cell">
								<div className="telemetry-val">
									<AnimatedCounter value={10} suffix=" FPS" />
								</div>
								<div className="telemetry-lbl">WebSocket streaming</div>
							</div>
						</div>
					</Reveal>
				</div>
			</section>

			{/* OVERLAPPING PHOTO SHOWCASE: ABOUT KRAK.AI */}
			<section className="section-band">
				<div className="container overlap-grid">
					<Reveal y={16}>
						<div className="overlap-collage">
							<div className="overlap-main-photo">
								<img
									src="/samples/crack-1.jpg"
									alt="Concrete surface with structural crack"
									style={{ width: "100%", height: "100%", objectFit: "cover" }}
								/>
							</div>
							<div className="overlap-inset-photo">
								<img
									src="/samples/hero.jpg"
									alt="Close-up concrete crack texture"
									style={{ width: "100%", height: "100%", objectFit: "cover" }}
								/>
							</div>
						</div>
					</Reveal>

					<div>
						<Reveal y={14}>
							<div className="section-tag">About the architecture</div>
							<h2 className="section-heading">
								Wavelet signal precision and computer vision for field inspection
							</h2>
							<p
								style={{
									color: "var(--muted)",
									fontSize: "15.5px",
									lineHeight: 1.65,
									margin: "14px 0 0",
								}}
							>
								Trained on 40,000 Özgenel concrete images, Krak.AI separates
								coarse surface texture from crack edges in the frequency domain
								before predicting classification and spatial activation.
							</p>
						</Reveal>

						<Reveal delay={0.08} y={12}>
							<div className="stat-callout-box">
								<div>
									<div
										className="font-display tabular"
										style={{
											fontWeight: 700,
											fontSize: "34px",
											lineHeight: 1,
											color: "var(--text)",
										}}
									>
										98.27%
									</div>
									<div style={{ fontSize: "12.5px", color: "var(--muted)", marginTop: "6px" }}>
										Best validation accuracy (~98% on 70/15/15 test split)
									</div>
								</div>

								<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
									{[
										"2-level Haar DWT suppresses raw surface texture noise",
										"Grad-CAM conv3 highlights spatial crack evidence",
										"Automatic Gemini Vision second opinion below 70%",
									].map((item) => (
										<div key={item} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
											<span
												style={{
													width: "20px",
													height: "20px",
													borderRadius: "50%",
													background: "var(--lime)",
													color: "var(--on-lime)",
													display: "inline-flex",
													alignItems: "center",
													justifyContent: "center",
													flexShrink: 0,
												}}
												aria-hidden="true"
											>
												<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
													<path d="M20 6L9 17l-5-5" />
												</svg>
											</span>
											<span style={{ fontSize: "13.5px", color: "var(--text-2)" }}>
												{item}
											</span>
										</div>
									))}
								</div>
							</div>

							<div style={{ marginTop: "22px" }}>
								<button
									type="button"
									onClick={go("/about")}
									className="btn-lime"
								>
									<span>Explore architecture</span>
									<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
										<path d="M5 12h14M13 6l6 6-6 6" />
									</svg>
								</button>
							</div>
						</Reveal>
					</div>
				</div>
			</section>

			{/* LIME-HIGHLIGHTED HEADLINE + 4 CIRCULAR PHOTO CARDS */}
			<section className="section-band" style={{ paddingTop: "12px" }}>
				<div className="container">
					<Reveal style={{ textAlign: "center", maxWidth: "680px", margin: "0 auto" }}>
						<div className="section-tag">Work modules</div>
						<h2 className="section-heading" style={{ lineHeight: 1.28 }}>
							Crack detection built to be{" "}
							<span className="lime-marker">fast and transparent</span>
						</h2>
					</Reveal>

					<StaggerGroup className="circle-cards-grid">
						{SERVICE_CARDS.map((card) => (
							<StaggerItem key={card.title}>
								<SpotlightSurface className="circle-card" style={{ height: "100%" }}>
									<div className="circle-thumb-wrap">
										<img
											src={card.img}
											alt={card.alt}
											className="circle-thumb-img"
										/>
										<div className="circle-badge-icon">{card.icon}</div>
									</div>
									<h3
										className="font-display"
										style={{
											fontWeight: 700,
											fontSize: "17.5px",
											margin: "6px 0 0",
											color: "var(--text)",
										}}
									>
										{card.title}
									</h3>
									<p
										style={{
											margin: 0,
											fontSize: "13.5px",
											lineHeight: 1.55,
											color: "var(--muted)",
										}}
									>
										{card.desc}
									</p>
									<button
										type="button"
										onClick={go(card.path)}
										className="btn-secondary"
										style={{ marginTop: "auto", width: "100%" }}
									>
										<span>{card.cta}</span>
										<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
											<path d="M5 12h14M13 6l6 6-6 6" />
										</svg>
									</button>
								</SpotlightSurface>
							</StaggerItem>
						))}
					</StaggerGroup>
				</div>
			</section>

			{/* DEEP FOREST EMERALD DARK BAND: HOW IT WORKS */}
			<section className="section-band" style={{ paddingTop: "10px" }}>
				<div className="container">
					<div className="dark-emerald-band">
						<Reveal y={14}>
							<div
								style={{
									display: "flex",
									flexWrap: "wrap",
									alignItems: "flex-end",
									justifyContent: "space-between",
									gap: "16px",
								}}
							>
								<div>
									<div
										className="font-mono"
										style={{ fontSize: "12.5px", fontWeight: 600, color: "var(--lime)" }}
									>
										How it works
									</div>
									<h2
										className="font-display"
										style={{
											fontWeight: 700,
											fontSize: "clamp(26px, 3.6vw, 38px)",
											lineHeight: 1.12,
											letterSpacing: "-0.025em",
											margin: "8px 0 0",
											color: "#FFFFFF",
										}}
									>
										Four stages from raw pixels to audit proof
									</h2>
								</div>
								<button
									type="button"
									onClick={go("/projects")}
									className="btn-hero-ghost"
								>
									View repositories
								</button>
							</div>
						</Reveal>

						<StaggerGroup className="dark-cards-grid">
							{PIPELINE_STEPS.map((item) => (
								<StaggerItem key={item.step} className="dark-step-card">
									<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
										<span
											className="font-mono"
											style={{
												fontSize: "12px",
												fontWeight: 700,
												color: "#0B241C",
												background: "var(--lime)",
												padding: "3px 9px",
												borderRadius: "6px",
											}}
										>
											{item.step}
										</span>
										<span className="font-mono" style={{ fontSize: "12px", color: "#C7DBD3" }}>
											{item.tag}
										</span>
									</div>
									<h3
										className="font-display"
										style={{
											fontWeight: 700,
											fontSize: "18px",
											margin: "4px 0 0",
											color: "#FFFFFF",
										}}
									>
										{item.title}
									</h3>
									<p
										style={{
											margin: 0,
											fontSize: "13.5px",
											lineHeight: 1.58,
											color: "#D3E6DF",
										}}
									>
										{item.desc}
									</p>
								</StaggerItem>
							))}
						</StaggerGroup>

						<div className="dark-stack-bar">
							<span className="font-mono" style={{ fontSize: "12px", color: "#9EB5AC" }}>
								Verified production stack:
							</span>
							<div style={{ display: "flex", flexWrap: "wrap", gap: "18px" }}>
								{["PyTorch", "PyWavelets", "FastAPI + WS", "FAISS RAG", "Gemini Vision", "React 19"].map(
									(tech) => (
										<span
											key={tech}
											className="font-mono"
											style={{ fontSize: "12.5px", fontWeight: 600, color: "#EDF5F2" }}
										>
											{tech}
										</span>
									),
								)}
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* INTERACTIVE SPECIMEN COMPARATOR + STRUCTURAL DOMAINS */}
			<section className="section-band">
				<div className="container specimen-domain-grid">
					<div>
						<Reveal y={14}>
							<div className="section-tag">Interactive verification</div>
							<h2 className="section-heading">
								Compare raw concrete against Grad-CAM focus directly
							</h2>
							<p
								style={{
									color: "var(--muted)",
									fontSize: "15px",
									lineHeight: 1.65,
									margin: "12px 0 0",
								}}
							>
								Drag the comparator on the right to see how the activation
								layer targets cracks across different civil structures.
							</p>
						</Reveal>

						<StaggerGroup className="domain-list">
							{DOMAINS.map((d) => (
								<StaggerItem key={d.code} className="domain-card">
									<span className="font-mono" style={{ fontSize: "12px", fontWeight: 600, color: "var(--primary-ink)" }}>
										{d.code}
									</span>
									<h3 style={{ fontWeight: 600, fontSize: "15.5px", margin: 0, color: "var(--text)" }}>
										{d.title}
									</h3>
									<p style={{ margin: 0, fontSize: "13.5px", lineHeight: 1.55, color: "var(--muted)" }}>
										{d.desc}
									</p>
								</StaggerItem>
							))}
						</StaggerGroup>
					</div>

					<InteractiveGradCamSpecimen />
				</div>
			</section>

			{/* FAQ */}
			<section className="section-band" style={{ paddingTop: "8px" }}>
				<div className="container-narrow">
					<Reveal style={{ marginBottom: "28px" }}>
						<div className="section-tag">Frequently asked</div>
						<h2 className="section-heading">Technical clarifications</h2>
					</Reveal>
					<div>
						{FAQS.map((f, i) => {
							const open = faqOpen === i;
							const panelId = `faq-panel-${i}`;
							return (
								<div key={f.q} style={{ borderBottom: "1px solid var(--border)" }}>
									<button
										type="button"
										onClick={() => setFaqOpen((v) => (v === i ? -1 : i))}
										aria-expanded={open}
										aria-controls={panelId}
										className="faq-btn"
									>
										<span>{f.q}</span>
										<motion.span
											animate={{ rotate: open ? 180 : 0 }}
											transition={{ duration: reduce ? 0 : 0.2 }}
											style={{ flexShrink: 0, color: "var(--primary)", display: "inline-flex" }}
											aria-hidden="true"
										>
											<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
												<path d="M6 9l6 6 6-6" />
											</svg>
										</motion.span>
									</button>
									<AnimatePresence initial={false}>
										{open && (
											<motion.div
												id={panelId}
												initial={reduce ? { opacity: 1 } : { opacity: 0, height: 0 }}
												animate={reduce ? { opacity: 1 } : { opacity: 1, height: "auto" }}
												exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
												transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
												style={{ overflow: "hidden" }}
											>
												<p
													style={{
														margin: 0,
														padding: "0 4px 20px",
														color: "var(--muted)",
														fontSize: "14.5px",
														lineHeight: 1.65,
													}}
												>
													{f.a}
												</p>
											</motion.div>
										)}
									</AnimatePresence>
								</div>
							);
						})}
					</div>
				</div>
			</section>
		</div>
	);
};

export default Home;
