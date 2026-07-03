import React from "react";
import { H } from "../lib/ui";
import { s } from "../lib/style";

const REPO_ICON = (
	<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"></path></svg>
);

const GITHUB_ICON = (
	<svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.35.96.11-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.66.41.36.78 1.06.78 2.14v3.17c0 .3.2.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"></path></svg>
);

const PROJECTS = [
	{
		icon: GITHUB_ICON,
		badge: { text: "AKTIF", style: "background:var(--success-soft);color:var(--success-ink);border:1px solid var(--success-border)" },
		title: "Krak.AI Core",
		body: "Backend deep learning: pra-proses wavelet, LightCrackCNN, dan pipeline Grad-CAM untuk deteksi retak real-time.",
		tags: ["Python", "PyTorch", "FastAPI"],
		href: "https://github.com/Devaaldo/Crack-Detection",
	},
	{
		icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a4.5 4.5 0 0 0-6.1 6.1L3 18l3 3 5.6-5.6a4.5 4.5 0 0 0 6.1-6.1L14 13l-3-3 3.7-3.7z"></path></svg>,
		badge: { text: "UTILITAS", style: "background:var(--surface-2);color:var(--muted);border:1px solid var(--border)" },
		title: "Crack-Detection-MLTools",
		body: "Kumpulan skrip utilitas: pra-proses citra, pembuatan data retak sintetis, dan evaluasi metrik untuk varian model kustom.",
		tags: ["Jupyter", "Python", "Keras"],
		href: "https://github.com/Devaaldo",
	},
];

const Projects = () => (
	<div>
		<section style={s("max-width:1000px;margin:0 auto;padding:clamp(32px,5vw,56px) clamp(16px,4vw,40px) clamp(48px,6vw,72px)")}>
			<div style={s("text-align:center;margin-bottom:40px")}>
				<div style={s("font:600 12px 'IBM Plex Mono';color:var(--primary-ink);letter-spacing:.06em")}>PROYEK · OPEN SOURCE</div>
				<h1 style={s("font-weight:600;font-size:clamp(28px,4vw,40px);letter-spacing:-.025em;margin:10px 0 0;color:var(--text)")}>Alat analisis struktur, terbuka untuk semua</h1>
				<p style={s("color:var(--muted);font-size:15.5px;line-height:1.6;margin:12px auto 0;max-width:480px")}>Komponen inti Krak.AI tersedia sebagai proyek open-source — pakai, pelajari, dan berkontribusi.</p>
			</div>
			<div style={s("display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px")}>
				{PROJECTS.map((p, i) => (
					<H key={i} style="background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:28px;display:flex;flex-direction:column;gap:14px" hover="border-color:var(--primary-border);box-shadow:var(--shadow-md)">
						<div style={s("display:flex;align-items:center;justify-content:space-between")}>
							<div style={s("width:44px;height:44px;border-radius:12px;background:var(--primary-soft);border:1px solid var(--primary-border);display:flex;align-items:center;justify-content:center;color:var(--primary-ink)")}>{p.icon}</div>
							<span style={s(`font:600 10.5px 'IBM Plex Mono';padding:4px 10px;border-radius:100px;${p.badge.style}`)}>{p.badge.text}</span>
						</div>
						<div><h3 style={s("font-weight:600;font-size:18px;margin:0;color:var(--text)")}>{p.title}</h3><p style={s("color:var(--muted);font-size:14px;line-height:1.6;margin:7px 0 0")}>{p.body}</p></div>
						<div style={s("display:flex;gap:7px;flex-wrap:wrap")}>
							{p.tags.map((t) => (
								<span key={t} style={s("font:500 11px 'IBM Plex Mono';background:var(--surface-2);border:1px solid var(--border);color:var(--muted);padding:4px 10px;border-radius:100px")}>{t}</span>
							))}
						</div>
						<H as="a" href={p.href} target="_blank" rel="noreferrer" style="margin-top:auto;display:inline-flex;align-items:center;gap:7px;width:fit-content;background:var(--surface-2);border:1px solid var(--border-strong);border-radius:10px;padding:10px 16px;font:600 13.5px 'IBM Plex Sans';color:var(--text);text-decoration:none" hover="background:var(--surface-3)">Lihat repositori{REPO_ICON}</H>
					</H>
				))}
			</div>
		</section>
	</div>
);

export default Projects;
