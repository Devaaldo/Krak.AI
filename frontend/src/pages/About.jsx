import React from "react";
import {
	Reveal,
	SpotlightSurface,
	StaggerGroup,
	StaggerItem,
	WordReveal,
} from "../components/animations/MotionPrimitives";

const TECH = [
	[
		"01",
		"Wavelet Transform (4 channels)",
		"2-level Haar DWT preprocessing highlights high-frequency crack edges while suppressing coarse concrete surface noise.",
	],
	[
		"02",
		"LightCrackCNN",
		"Compact 24,082-parameter CNN achieving 98.27% best validation accuracy (~98% test set) with sub-50 ms CPU inference.",
	],
	[
		"03",
		"Grad-CAM (conv3 layer)",
		"Built-in explainability: spatial heatmaps mark the pixels driving the model decision on every prediction.",
	],
	[
		"04",
		"GenAI Layer (Google Gemini)",
		"Cited RAG advisor, Markdown report generator, multimodal LangChain tool-calling agent, and Gemini Vision second opinion below 70% confidence.",
	],
];

const REFS = [
	[
		"[1]",
		<>
			Selvaraju, R.R., et al. (2017).{" "}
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

const SPECS = [
	"24,082 params",
	"98.27% val",
	"< 50 ms CPU",
	"40,000 images",
];

const About = () => (
	<div className="workspace-page">
		<section className="container">
			<Reveal>
				<div className="page-hero-band">
					<div>
						<div className="hero-kicker-dark">About · Architecture &amp; team</div>
						<h1 className="page-hero-title">
							<WordReveal
								segments={[
									{
										text: "Protecting tomorrow's infrastructure by spotting micro-defects today",
									},
								]}
							/>
						</h1>
						<p className="page-hero-lead">
							Krak.AI combines Haar DWT frequency decomposition, lightweight CPU
							CNN inference, and Gemini multimodal reasoning so structural
							triage stays auditable in the field.
						</p>
					</div>
					<div className="page-hero-meta">
						<span className="pill-lime">Wavelet-CNN + Gemini</span>
					</div>
				</div>
			</Reveal>

			{/* MISSION + SPECIMEN COLLAGE */}
			<Reveal style={{ marginTop: "clamp(28px, 4vw, 44px)" }}>
				<div className="about-split-grid">
					<div>
						<div className="section-tag">Project mission</div>
						<h2
							className="section-heading"
							style={{ fontSize: "clamp(24px, 3vw, 34px)" }}
						>
							Crack inspection you can{" "}
							<span className="lime-marker">audit and verify</span>
						</h2>
						<p
							style={{
								color: "var(--muted)",
								fontSize: "15.5px",
								lineHeight: 1.68,
								margin: "16px 0 0",
								maxWidth: "56ch",
							}}
						>
							Krak.AI automates the repetitive triage step of visual
							infrastructure inspection. Pairing wavelet preprocessing with
							deep learning keeps structural safety checks fast, consistent, and{" "}
							<b style={{ color: "var(--text)" }}>traceable</b>: every
							prediction carries a Grad-CAM heatmap, confidence score, and
							technical references.
						</p>
						<div
							style={{
								display: "flex",
								flexWrap: "wrap",
								gap: "8px",
								marginTop: "20px",
							}}
						>
							{SPECS.map((s) => (
								<span key={s} className="tag-chip tabular">
									{s}
								</span>
							))}
						</div>
					</div>

					<div className="overlap-collage">
						<div className="overlap-main-photo cal-ticks">
							<img
								src="/samples/crack-1.jpg"
								alt="Cracked concrete specimen for Wavelet-CNN inspection"
								style={{ width: "100%", height: "100%", objectFit: "cover" }}
							/>
						</div>
						<div className="overlap-inset-photo">
							<img
								src="/samples/crack-2.jpg"
								alt="Detailed branching concrete crack from field sample"
								style={{ width: "100%", height: "100%", objectFit: "cover" }}
							/>
						</div>
					</div>
				</div>
			</Reveal>

			{/* 4-STAGE ARCHITECTURE BAND (FLATTENED TOP-RULE COLUMNS, NO NESTED CARDS) */}
			<Reveal style={{ marginTop: "clamp(36px, 5vw, 56px)" }}>
				<div className="dark-emerald-band">
					<div className="hero-kicker-dark">Technology architecture · 4 stages</div>
					<h2
						className="font-display"
						style={{
							fontWeight: 700,
							fontSize: "clamp(24px, 3.2vw, 34px)",
							lineHeight: 1.12,
							letterSpacing: "-0.025em",
							margin: "6px 0 0",
							color: "#FFFFFF",
							maxWidth: "34ch",
						}}
					>
						Built to run light without losing the evidence trail
					</h2>

					<StaggerGroup className="dark-cards-grid">
						{TECH.map(([n, t, b]) => (
							<StaggerItem key={n} className="dark-step-card">
								<span
									className="font-mono tabular"
									style={{
										fontSize: "12.5px",
										fontWeight: 700,
										color: "var(--lime)",
									}}
								>
									STAGE {n}
								</span>
								<div
									style={{
										fontWeight: 700,
										fontSize: "16.5px",
										color: "#FFFFFF",
										lineHeight: 1.3,
									}}
								>
									{t}
								</div>
								<div
									style={{
										fontSize: "14px",
										lineHeight: 1.6,
										color: "#D3E6DF",
									}}
								>
									{b}
								</div>
							</StaggerItem>
						))}
					</StaggerGroup>
				</div>
			</Reveal>

			{/* DEVELOPER + ACADEMIC REFERENCES */}
			<Reveal style={{ marginTop: "clamp(32px, 4.5vw, 48px)" }}>
				<div className="about-split-grid">
					<SpotlightSurface className="panel-card panel-pad">
						<div className="section-tag">Developer</div>
						<h2
							className="font-display"
							style={{
								fontWeight: 700,
								fontSize: "22px",
								margin: "6px 0 18px",
								color: "var(--text)",
							}}
						>
							The team behind the Krak.AI pipeline
						</h2>
						<div
							style={{
								display: "flex",
								alignItems: "center",
								gap: "16px",
								flexWrap: "wrap",
							}}
						>
							<div
								className="font-display"
								style={{
									width: "60px",
									height: "60px",
									borderRadius: "var(--r-card)",
									background: "var(--primary-deep)",
									border: "2px solid var(--lime)",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									fontWeight: 700,
									fontSize: "20px",
									color: "var(--lime)",
									flexShrink: 0,
								}}
							>
								MA
							</div>
							<div style={{ flex: 1, minWidth: "200px" }}>
								<div style={{ fontWeight: 700, fontSize: "17px", color: "var(--text)" }}>
									Muhammad Akbar Pradana
								</div>
								<div
									className="font-mono"
									style={{
										fontWeight: 600,
										fontSize: "12px",
										color: "var(--primary-ink)",
										marginTop: "3px",
									}}
								>
									DATA SCIENTIST &amp; ARTIFICIAL INTELLIGENCE ENGINEER
								</div>
							</div>
						</div>
						<p
							style={{
								color: "var(--muted)",
								fontSize: "14.5px",
								lineHeight: 1.6,
								margin: "14px 0 18px",
							}}
						>
							Leads development of the structural inspection pipeline combining
							Edge AI, Wavelet-CNN, and multimodal GenAI tooling.
						</p>
						<a
							href="https://github.com/Devaaldo"
							target="_blank"
							rel="noreferrer"
							className="btn-lime"
						>
							<svg
								width="15"
								height="15"
								viewBox="0 0 24 24"
								fill="currentColor"
								aria-hidden="true"
							>
								<path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.35.96.11-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.66.41.36.78 1.06.78 2.14v3.17c0 .3.2.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
							</svg>
							<span>GitHub @Devaaldo</span>
						</a>
					</SpotlightSurface>

					<div className="panel-card panel-pad">
						<div className="section-tag">Scientific references</div>
						<h2
							className="font-display"
							style={{
								fontWeight: 700,
								fontSize: "22px",
								margin: "6px 0 18px",
								color: "var(--text)",
							}}
						>
							Academic references
						</h2>
						<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
							{REFS.map(([n, body], i) => (
								<div
									key={i}
									style={{
										display: "flex",
										gap: "12px",
										alignItems: "flex-start",
										paddingTop: i > 0 ? "12px" : 0,
										borderTop: i > 0 ? "1px solid var(--border)" : "none",
									}}
								>
									<span
										className="font-mono tabular"
										style={{
											fontWeight: 700,
											fontSize: "12.5px",
											color: "var(--primary-ink)",
											flexShrink: 0,
											marginTop: "2px",
										}}
									>
										{n}
									</span>
									<span style={{ fontSize: "14px", lineHeight: 1.6, color: "var(--muted)" }}>
										{body}
									</span>
								</div>
							))}
						</div>
					</div>
				</div>
			</Reveal>
		</section>
	</div>
);

export default About;
