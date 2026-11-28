import React, { useEffect, useRef, useState } from "react";
import {
	motion,
	useInView,
	useMotionTemplate,
	useMotionValue,
	useReducedMotion,
	useScroll,
	useSpring,
} from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];
const HAS_IO = typeof IntersectionObserver !== "undefined";
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-";

export function ScrollProgressBar() {
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll();
	const scaleX = useSpring(scrollYProgress, {
		stiffness: 280,
		damping: 32,
		restDelta: 0.001,
	});
	if (reduce) return null;
	return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

export function Reveal({ children, delay = 0, y = 18, className = "", style }) {
	const reduce = useReducedMotion();
	if (reduce || !HAS_IO) {
		return (
			<div className={className} style={style}>
				{children}
			</div>
		);
	}
	return (
		<motion.div
			initial={{ opacity: 0, y }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, amount: 0.18 }}
			transition={{ duration: 0.48, delay, ease: EASE }}
			className={className}
			style={style}
		>
			{children}
		</motion.div>
	);
}

export function StaggerGroup({ children, className = "", style, delay = 0 }) {
	const reduce = useReducedMotion();
	if (reduce || !HAS_IO) {
		return (
			<motion.div
				initial="show"
				animate="show"
				variants={{ hidden: {}, show: {} }}
				className={className}
				style={style}
			>
				{children}
			</motion.div>
		);
	}
	return (
		<motion.div
			initial="hidden"
			whileInView="show"
			viewport={{ once: true, amount: 0.14 }}
			variants={{
				hidden: {},
				show: {
					transition: {
						staggerChildren: 0.07,
						delayChildren: delay,
					},
				},
			}}
			className={className}
			style={style}
		>
			{children}
		</motion.div>
	);
}

export function StaggerItem({ children, className = "", style }) {
	const reduce = useReducedMotion();
	return (
		<motion.div
			variants={{
				hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 14 },
				show: {
					opacity: 1,
					y: 0,
					transition: { duration: reduce ? 0 : 0.42, ease: EASE },
				},
			}}
			className={className}
			style={style}
		>
			{children}
		</motion.div>
	);
}

/** Per-word staggered entrance for display headlines (adapted for unslop §9). */
export function WordReveal({ segments }) {
	const reduce = useReducedMotion();
	if (reduce || !HAS_IO) {
		return (
			<>
				{segments.map((seg, i) => (
					<React.Fragment key={i}>
						{seg.breakBefore && <br />}
						<span style={seg.highlight ? { color: "var(--primary)" } : undefined}>
							{seg.text}
						</span>
						{seg.spaceAfter ? " " : ""}
					</React.Fragment>
				))}
			</>
		);
	}
	let wordIndex = 0;
	return (
		<>
			{segments.map((seg, sIdx) => {
				const words = seg.text.split(" ");
				return (
					<React.Fragment key={sIdx}>
						{seg.breakBefore && <br />}
						{words.map((word, wIdx) => {
							const idx = wordIndex++;
							const isLastInSeg = wIdx === words.length - 1;
							return (
								<React.Fragment key={`${sIdx}-${wIdx}`}>
									<span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom" }}>
										<motion.span
											initial={{ y: "100%", opacity: 0 }}
											animate={{ y: "0%", opacity: 1 }}
											transition={{
												duration: 0.42,
												delay: 0.04 + idx * 0.055,
												ease: EASE,
											}}
											style={{
												display: "inline-block",
												color: seg.highlight ? "var(--primary)" : undefined,
											}}
										>
											{word}
										</motion.span>
									</span>
									{(!isLastInSeg || seg.spaceAfter) && " "}
								</React.Fragment>
							);
						})}
					</React.Fragment>
				);
			})}
		</>
	);
}

/** Adapted from ui-design-vault/motion-primitives TextScramble for telemetry decode. */
export function TextScramble({ text, triggerKey, className = "", style }) {
	const reduce = useReducedMotion();
	const [scrambled, setScrambled] = useState(null);
	const mountedRef = useRef(false);

	useEffect(() => {
		if (!mountedRef.current) {
			mountedRef.current = true;
			return undefined;
		}
		if (reduce || !HAS_IO) return undefined;
		const totalSteps = 12;
		let step = 0;
		const id = setInterval(() => {
			step += 1;
			const progress = step / totalSteps;
			let out = "";
			for (let i = 0; i < text.length; i++) {
				if (text[i] === " ") {
					out += " ";
				} else if (progress * text.length > i) {
					out += text[i];
				} else {
					out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
				}
			}
			if (step >= totalSteps) {
				clearInterval(id);
				setScrambled(null);
			} else {
				setScrambled(out);
			}
		}, 32);
		return () => clearInterval(id);
	}, [text, triggerKey, reduce]);

	return (
		<span className={className} style={style}>
			{scrambled ?? text}
		</span>
	);
}

/** Adapted from ui-design-vault/motion-primitives Spotlight (mineral concrete tint). */
export function SpotlightSurface({ children, className = "", style }) {
	const reduce = useReducedMotion();
	const [hovered, setHovered] = useState(false);
	const mouseX = useMotionValue(-999);
	const mouseY = useMotionValue(-999);
	const smoothX = useSpring(mouseX, { stiffness: 280, damping: 30 });
	const smoothY = useSpring(mouseY, { stiffness: 280, damping: 30 });
	const bg = useMotionTemplate`radial-gradient(240px circle at ${smoothX}px ${smoothY}px, rgba(11, 118, 106, 0.085), transparent 72%)`;

	const canTrack =
		!reduce &&
		typeof window !== "undefined" &&
		window.matchMedia?.("(pointer: fine)").matches;

	return (
		<div
			className={className}
			style={{ position: "relative", overflow: "hidden", ...style }}
			onPointerEnter={() => canTrack && setHovered(true)}
			onPointerLeave={() => setHovered(false)}
			onPointerMove={(e) => {
				if (!canTrack) return;
				const rect = e.currentTarget.getBoundingClientRect();
				mouseX.set(e.clientX - rect.left);
				mouseY.set(e.clientY - rect.top);
			}}
		>
			{canTrack && (
				<motion.div
					aria-hidden="true"
					style={{
						position: "absolute",
						inset: 0,
						background: bg,
						opacity: hovered ? 1 : 0,
						transition: "opacity 0.2s ease",
						pointerEvents: "none",
						zIndex: 0,
					}}
				/>
			)}
			<div style={{ position: "relative", zIndex: 1, height: "100%", display: "contents" }}>
				{children}
			</div>
		</div>
	);
}

function AnimatedCounterInner({
	value,
	decimals = 0,
	prefix = "",
	suffix = "",
	formatter,
}) {
	const reduce = useReducedMotion();
	const ref = useRef(null);
	const inView = useInView(ref, { once: true, amount: 0.5 });
	const [display, setDisplay] = useState(value);

	useEffect(() => {
		if (reduce || !inView) return undefined;
		let raf = 0;
		const start = performance.now();
		const dur = 750;
		const tick = (now) => {
			const t = Math.min(1, (now - start) / dur);
			const eased = 1 - Math.pow(1 - t, 3);
			setDisplay(value * eased);
			if (t < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [inView, value, reduce]);

	const activeVal = reduce || !inView ? value : display;
	const formatted = formatter
		? formatter(activeVal)
		: decimals > 0
			? activeVal.toFixed(decimals)
			: Math.round(activeVal).toString();

	return (
		<span ref={ref} className="tabular">
			{prefix}
			{formatted}
			{suffix}
		</span>
	);
}

export function AnimatedCounter(props) {
	if (!HAS_IO) {
		const { value, decimals = 0, prefix = "", suffix = "", formatter } = props;
		const formatted = formatter
			? formatter(value)
			: decimals > 0
				? value.toFixed(decimals)
				: Math.round(value).toString();
		return (
			<span className="tabular">
				{prefix}
				{formatted}
				{suffix}
			</span>
		);
	}
	return <AnimatedCounterInner {...props} />;
}

/** Adapted from ui-design-vault/motion-primitives Magnetic (fine-pointer spring pull). */
export function MagneticButton({
	children,
	className = "",
	style,
	onClick,
	type = "button",
	disabled = false,
	...rest
}) {
	const reduce = useReducedMotion();
	const x = useMotionValue(0);
	const y = useMotionValue(0);
	const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.25 });
	const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.25 });

	const canTrack =
		!reduce &&
		!disabled &&
		typeof window !== "undefined" &&
		window.matchMedia?.("(pointer: fine)").matches;

	return (
		<motion.button
			type={type}
			disabled={disabled}
			onClick={onClick}
			onPointerMove={(e) => {
				if (!canTrack) return;
				const rect = e.currentTarget.getBoundingClientRect();
				const dx = e.clientX - (rect.left + rect.width / 2);
				const dy = e.clientY - (rect.top + rect.height / 2);
				x.set(Math.max(-6, Math.min(6, dx * 0.16)));
				y.set(Math.max(-4, Math.min(4, dy * 0.16)));
			}}
			onPointerLeave={() => {
				x.set(0);
				y.set(0);
			}}
			whileHover={reduce || disabled ? undefined : { y: -1 }}
			whileTap={reduce || disabled ? undefined : { scale: 0.97 }}
			transition={{ type: "spring", stiffness: 340, damping: 24 }}
			className={className}
			style={{ x: springX, y: springY, ...style }}
			{...rest}
		>
			{children}
		</motion.button>
	);
}

const SPECIMENS = [
	{
		id: "hero",
		label: "Sample 01: Transverse crack",
		src: "/samples/hero.jpg",
		status: "Positive (Crack)",
		confidence: "96.4%",
		band: "LH2 + HL2 edge peak",
		spot: "54% 52%",
		hasCrack: true,
	},
	{
		id: "crack1",
		label: "Sample 02: Branching crack",
		src: "/samples/crack-1.jpg",
		status: "Positive (Crack)",
		confidence: "98.1%",
		band: "HH2 diagonal energy",
		spot: "48% 48%",
		hasCrack: true,
	},
	{
		id: "clean1",
		label: "Sample 03: Clean concrete",
		src: "/samples/clean-1.jpg",
		status: "Negative (Safe)",
		confidence: "99.2%",
		band: "DWT noise suppressed",
		spot: "50% 50%",
		hasCrack: false,
	},
];

export function InteractiveGradCamSpecimen() {
	const [activeId, setActiveId] = useState("hero");
	const [split, setSplit] = useState(56);
	const viewportRef = useRef(null);
	const draggingRef = useRef(false);
	const reduce = useReducedMotion();

	const rotX = useMotionValue(0);
	const rotY = useMotionValue(0);
	const tiltX = useSpring(rotX, { stiffness: 200, damping: 24 });
	const tiltY = useSpring(rotY, { stiffness: 200, damping: 24 });

	const current = SPECIMENS.find((item) => item.id === activeId) || SPECIMENS[0];

	const updateFromClientX = (clientX) => {
		const el = viewportRef.current;
		if (!el) return;
		const rect = el.getBoundingClientRect();
		if (rect.width <= 0) return;
		const pct = ((clientX - rect.left) / rect.width) * 100;
		setSplit(Math.max(8, Math.min(92, Math.round(pct))));
	};

	const canTilt =
		!reduce &&
		typeof window !== "undefined" &&
		window.matchMedia?.("(pointer: fine)").matches;

	return (
		<motion.div
			initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: reduce ? 0 : 0.5, delay: 0.1, ease: EASE }}
			style={
				canTilt
					? {
							perspective: 900,
							rotateX: tiltX,
							rotateY: tiltY,
						}
					: undefined
			}
			onPointerMove={(e) => {
				if (!canTilt || draggingRef.current) return;
				const rect = e.currentTarget.getBoundingClientRect();
				const nx = (e.clientX - rect.left) / rect.width - 0.5;
				const ny = (e.clientY - rect.top) / rect.height - 0.5;
				rotX.set(-ny * 3.5);
				rotY.set(nx * 3.5);
			}}
			onPointerLeave={() => {
				rotX.set(0);
				rotY.set(0);
			}}
			className="specimen-card cal-ticks"
		>
			<div className="specimen-header">
				<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
					<span
						style={{
							width: "8px",
							height: "8px",
							borderRadius: "50%",
							background: current.hasCrack ? "var(--accent)" : "var(--success)",
						}}
						aria-hidden="true"
					/>
					<span className="font-mono" style={{ fontSize: "12px", fontWeight: 600, color: "var(--text)" }}>
						{current.status}
					</span>
				</div>
				<span
					className="font-mono tabular"
					style={{
						fontSize: "12px",
						fontWeight: 700,
						color: current.hasCrack ? "var(--accent-ink)" : "var(--success-ink)",
					}}
				>
					{current.confidence}
				</span>
			</div>

			<div
				ref={viewportRef}
				className="specimen-viewport"
				onPointerDown={(e) => {
					draggingRef.current = true;
					updateFromClientX(e.clientX);
				}}
				onPointerMove={(e) => {
					if (draggingRef.current) updateFromClientX(e.clientX);
				}}
				onPointerUp={() => {
					draggingRef.current = false;
				}}
				onPointerLeave={() => {
					draggingRef.current = false;
				}}
			>
				<img
					src={current.src}
					alt={`${current.label} raw concrete image`}
					style={{
						position: "absolute",
						inset: 0,
						width: "100%",
						height: "100%",
						objectFit: "cover",
					}}
				/>

				<div
					style={{
						position: "absolute",
						inset: 0,
						clipPath: `inset(0 0 0 ${split}%)`,
						pointerEvents: "none",
					}}
				>
					<img
						src={current.src}
						alt=""
						aria-hidden="true"
						style={{
							position: "absolute",
							inset: 0,
							width: "100%",
							height: "100%",
							objectFit: "cover",
							filter: "contrast(1.12) saturate(0.85)",
						}}
					/>
					{current.hasCrack ? (
						<svg
							viewBox="0 0 400 300"
							preserveAspectRatio="none"
							aria-hidden="true"
							style={{
								position: "absolute",
								inset: 0,
								width: "100%",
								height: "100%",
								mixBlendMode: "screen",
							}}
						>
							<defs>
								<filter id="gradcam-blur" x="-30%" y="-30%" width="160%" height="160%">
									<feGaussianBlur stdDeviation="24" />
								</filter>
							</defs>
							<g filter="url(#gradcam-blur)">
								<ellipse
									cx={current.id === "hero" ? 216 : 192}
									cy={current.id === "hero" ? 156 : 144}
									rx="92"
									ry="68"
									fill="#0B766A"
									opacity="0.35"
								/>
								<ellipse
									cx={current.id === "hero" ? 216 : 192}
									cy={current.id === "hero" ? 156 : 144}
									rx="62"
									ry="44"
									fill="#F59E0B"
									opacity="0.58"
								/>
								<ellipse
									cx={current.id === "hero" ? 216 : 192}
									cy={current.id === "hero" ? 156 : 144}
									rx="34"
									ry="24"
									fill="#B93815"
									opacity="0.82"
								/>
							</g>
						</svg>
					) : (
						<div
							aria-hidden="true"
							style={{
								position: "absolute",
								inset: 0,
								background: "rgba(21, 128, 61, 0.18)",
								mixBlendMode: "screen",
							}}
						/>
					)}
				</div>

				<div
					className="font-mono"
					style={{
						position: "absolute",
						top: "12px",
						left: "12px",
						background: "rgba(18, 23, 22, 0.84)",
						color: "#FFFFFF",
						fontSize: "12px",
						fontWeight: 600,
						padding: "4px 8px",
						borderRadius: "4px",
						pointerEvents: "none",
					}}
				>
					Raw RGB
				</div>
				<div
					className="font-mono"
					style={{
						position: "absolute",
						top: "12px",
						right: "12px",
						background: "rgba(18, 23, 22, 0.84)",
						color: "#FFFFFF",
						fontSize: "12px",
						fontWeight: 600,
						padding: "4px 8px",
						borderRadius: "4px",
						pointerEvents: "none",
					}}
				>
					Grad-CAM (conv3)
				</div>

				<div className="specimen-divider" style={{ left: `${split}%` }}>
					<div className="specimen-handle" aria-hidden="true">
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
							<path d="M9 18l-6-6 6-6" />
							<path d="M15 6l6 6-6 6" />
						</svg>
					</div>
				</div>
			</div>

			<div className="specimen-footer">
				<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
					<label
						htmlFor="hero-gradcam-split"
						className="font-mono"
						style={{ fontSize: "12px", color: "var(--muted)", whiteSpace: "nowrap" }}
					>
						Comparator
					</label>
					<input
						id="hero-gradcam-split"
						type="range"
						min={8}
						max={92}
						value={split}
						onChange={(e) => setSplit(Number(e.target.value))}
						aria-label="Slide to compare raw image and Grad-CAM overlay"
						style={{ flex: 1, accentColor: "var(--primary)", minHeight: "44px" }}
					/>
					<span className="font-mono tabular" style={{ fontSize: "12px", fontWeight: 600, color: "var(--primary-ink)", minWidth: "38px", textAlign: "right" }}>
						{split}%
					</span>
				</div>

				<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
					<div className="specimen-tabs" role="tablist" aria-label="Select concrete surface sample">
						{SPECIMENS.map((item, idx) => {
							const active = item.id === activeId;
							return (
								<button
									key={item.id}
									type="button"
									role="tab"
									aria-selected={active}
									onClick={() => setActiveId(item.id)}
									className={`specimen-tab-btn${active ? " is-active" : ""}`}
								>
									0{idx + 1}
								</button>
							);
						})}
					</div>
					<TextScramble
						text={current.band}
						triggerKey={activeId}
						className="font-mono"
						style={{ fontSize: "12px", color: "var(--muted)" }}
					/>
				</div>
			</div>
		</motion.div>
	);
}
