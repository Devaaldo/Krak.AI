import React from "react";
import { useNavigate } from "react-router-dom";
import { H } from "../lib/ui";
import { s } from "../lib/style";

const NotFound = () => {
	const navigate = useNavigate();
	const go = (path) => () => navigate(path);
	return (
		<div>
			<section style={s("max-width:640px;margin:0 auto;padding:clamp(56px,12vh,140px) clamp(16px,4vw,40px);text-align:center")}>
				<div style={s("position:relative;display:inline-block")}>
					<div style={s("font:700 clamp(88px,18vw,140px)/1 'IBM Plex Mono';letter-spacing:-.04em;color:var(--surface-3);user-select:none")}>404</div>
					<svg viewBox="0 0 300 120" style={s("position:absolute;inset:0;width:100%;height:100%")} preserveAspectRatio="none"><path d="M150,0 C144,28 158,44 148,66 S138,100 152,120" stroke="var(--primary)" strokeWidth="3" fill="none" strokeLinecap="round"></path><path d="M148,66 C162,72 174,68 190,78" stroke="var(--primary)" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7"></path></svg>
				</div>
				<h1 style={s("font-weight:600;font-size:clamp(22px,3.4vw,30px);letter-spacing:-.02em;margin:18px 0 0;color:var(--text)")}>Halaman retak — tidak ditemukan</h1>
				<p style={s("color:var(--muted);font-size:15px;line-height:1.6;margin:12px auto 28px;max-width:380px")}>Alamat yang kamu tuju tidak ada atau sudah dipindahkan. Confidence kami 99% soal ini.</p>
				<div style={s("display:flex;gap:11px;justify-content:center;flex-wrap:wrap")}>
					<H as="button" onClick={go("/")} style="background:var(--primary);color:var(--on-primary);border:0;font-weight:600;font-size:14.5px;padding:13px 22px;border-radius:12px" hover="filter:brightness(1.05)">← Ke beranda</H>
					<H as="button" onClick={go("/live")} style="background:var(--surface);color:var(--text);border:1px solid var(--border-strong);font-weight:600;font-size:14.5px;padding:13px 22px;border-radius:12px" hover="background:var(--surface-3)">Mulai deteksi</H>
				</div>
			</section>
		</div>
	);
};

export default NotFound;
