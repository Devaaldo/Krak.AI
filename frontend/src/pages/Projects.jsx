import React from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
	MagneticButton,
	Reveal,
	SpotlightSurface,
	StaggerGroup,
	StaggerItem,
	WordReveal,
} from "../components/animations/MotionPrimitives";

const REPO_ICON = (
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
		<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
	</svg>
);

const GITHUB_ICON = (
	<svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
		<path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.35.96.11-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.66.41.36.78 1.06.78 2.14v3.17c0 .3.2.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
	</svg>
);

const PROJECTS = [
	{
		featured: true,
		icon: GITHUB_ICON,
		badgeText: "ACTIVE",
		title: "Krak.AI Core",
		body: "Deep learning backend: 2-level Haar wavelet preprocessing, 24,082-parameter LightCrackCNN, Grad-CAM pipeline, and GenAI layer for real-time crack detection.",
		tags: ["Python", "PyTorch", "FastAPI", "React 19"],
		href: "https://github.com/Devaaldo/Krak.AI",
	},
	{
		featured: false,
		icon: (
			<svg
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.8"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<path d="M14.7 6.3a4.5 4.5 0 0 0-6.1 6.1L3 18l3 3 5.6-5.6a4.5 4.5 0 0 0 6.1-6.1L14 13l-3-3 3.7-3.7z" />
			</svg>
		),
		badgeText: "ARCHIVE & UTILITIES",
		title: "Devaaldo GitHub Repositories",
		body: "Collection of computer vision experiments, concrete image preprocessing pipelines, and evaluation utilities for structural inspection research.",
		tags: ["Jupyter", "Python", "PyWavelets"],
		href: "https://github.com/Devaaldo",
	},
];

const Projects = () => {
	const reduce = useReducedMotion();
	const navigate = useNavigate();

	return (
		<div className="workspace-page">
			<section className="container">
				<Reveal>
					<div className="page-hero-band">
						<div>
							<div className="hero-kicker-dark">Projects · Open source</div>
							<h1 className="page-hero-title">
								<WordReveal
									segments={[{ text: "Structural analysis tools, open to everyone" }]}
								/>
							</h1>
							<p className="page-hero-lead">
								Core Krak.AI components are available as open repositories.
								Inspect the Wavelet-CNN architecture, run training notebooks,
								and contribute directly.
							</p>
						</div>
						<div className="page-hero-meta">
							<span className="dark-pill">MIT / Open Source</span>
							<span className="pill-lime">2 Repositories</span>
						</div>
					</div>
				</Reveal>

				<StaggerGroup
					style={{
						display: "grid",
						gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
						gap: "18px",
					}}
				>
					{PROJECTS.map((p) => (
						<StaggerItem key={p.title} style={{ height: "100%" }}>
							<motion.div
								whileHover={reduce ? undefined : { y: -3 }}
								transition={{ type: "spring", stiffness: 320, damping: 24 }}
								style={{ height: "100%" }}
							>
								<SpotlightSurface
									className="panel-card"
									style={{
										padding: "28px",
										height: "100%",
										display: "flex",
										flexDirection: "column",
										gap: "15px",
									}}
								>
									<div
										style={{
											display: "flex",
											alignItems: "center",
											justifyContent: "space-between",
										}}
									>
										<div
											style={{
												width: "46px",
												height: "46px",
												borderRadius: "var(--r-ctrl)",
												background: p.featured
													? "var(--primary-deep)"
													: "var(--primary-soft)",
												border: p.featured
													? "1.5px solid var(--lime)"
													: "1px solid var(--primary-border)",
												display: "flex",
												alignItems: "center",
												justifyContent: "center",
												color: p.featured ? "var(--lime)" : "var(--primary-ink)",
											}}
										>
											{p.icon}
										</div>
										<span className={p.featured ? "pill-lime" : "tag-chip"}>
											{p.badgeText}
										</span>
									</div>

									<div>
										<h2
											className="font-display"
											style={{
												fontWeight: 700,
												fontSize: "21px",
												margin: 0,
												color: "var(--text)",
											}}
										>
											{p.title}
										</h2>
										<p
											style={{
												color: "var(--muted)",
												fontSize: "14.5px",
												lineHeight: 1.6,
												margin: "8px 0 0",
											}}
										>
											{p.body}
										</p>
									</div>

									<div style={{ display: "flex", gap: "7px", flexWrap: "wrap" }}>
										{p.tags.map((t) => (
											<span key={t} className="tag-chip">
												{t}
											</span>
										))}
									</div>

									<a
										href={p.href}
										target="_blank"
										rel="noreferrer"
										className={p.featured ? "btn-lime" : "btn-secondary"}
										style={{ marginTop: "auto", width: "fit-content" }}
									>
										<span>View repository</span>
										{REPO_ICON}
									</a>
								</SpotlightSurface>
							</motion.div>
						</StaggerItem>
					))}
				</StaggerGroup>

				<Reveal style={{ marginTop: "28px" }}>
					<div
						className="dark-emerald-band"
						style={{
							display: "flex",
							flexWrap: "wrap",
							alignItems: "center",
							justifyContent: "space-between",
							gap: "20px",
							padding: "clamp(26px, 4vw, 40px)",
						}}
					>
						<div>
							<div className="hero-kicker-dark">Ready to test</div>
							<h2
								className="font-display"
								style={{
									fontWeight: 700,
									fontSize: "clamp(22px, 3vw, 30px)",
									lineHeight: 1.15,
									margin: "4px 0 0",
									color: "#FFFFFF",
								}}
							>
								Want to test the model directly?
							</h2>
							<p
								style={{
									color: "#D3E6DF",
									fontSize: "14.5px",
									lineHeight: 1.55,
									margin: "8px 0 0",
									maxWidth: "50ch",
								}}
							>
								Upload a concrete surface photo on Import or stream a live
								camera feed on Live Monitor with zero local setup.
							</p>
						</div>
						<div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
							<MagneticButton
								onClick={() => navigate("/import")}
								className="btn-lime"
							>
								Open Image Import
							</MagneticButton>
							<button
								type="button"
								onClick={() => navigate("/live")}
								className="btn-hero-ghost"
							>
								Open Live Monitor
							</button>
						</div>
					</div>
				</Reveal>
			</section>
		</div>
	);
};

export default Projects;
