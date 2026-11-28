# Krak.AI Design System: Deep Forest Emerald + Electric Lime

**Design Read:** Editorial industrial inspection web app and product showcase for civil engineers and structural inspectors, built with **Deep Forest Emerald (`#0B2E24`)** structural frames, crisp mineral white surfaces (`#F5F7F6` / `#FFFFFF`), and **Electric Lime (`#B7F34D`)** action highlights.

**Dial:** `ENERGY 3 / RHYTHM 3 / MOTION 3`

---

## 1. Visual Identity & Core Palette (WCAG AA/AAA Verified)

### Light Mode
- `--bg`: `#F5F7F6`
- `--surface`: `#FFFFFF`
- `--surface-2`: `#ECF0EE`
- `--surface-3`: `#DFE6E3`
- `--border`: `#D4DDD9`
- `--border-strong`: `#B0BEB8`
- `--text`: `#0B241C`
- `--text-2`: `#243831`
- `--muted`: `#4A5954` (7.37:1 on `--surface`)
- `--faint`: `#566660`
- `--primary`: `#0F4C3A` (`--on-primary: #FFFFFF`, 9.93:1 PASS)
- `--primary-deep`: `#0B2E24` (14.68:1 with `#FFFFFF`)
- `--primary-ink`: `#0F4C3A`
- `--primary-soft`: `#E6F2EE`
- `--primary-border`: `#B2CFC4`
- `--lime`: `#B7F34D` (`--on-lime: #0B241C`, 12.42:1 PASS)
- `--lime-marker`: `#C9F763` (13.22:1 with `#0B241C` PASS)
- `--accent`: `#B93815` (`--accent-ink: #9A2D0F`, `--accent-soft: #FDF0EC`, `--accent-border: #F2C4B5`)
- Semantic: `--danger: #C81E1E`, `--danger-ink: #991B1B`, `--danger-soft: #FEF2F2`, `--danger-border: #F3C6C6`; `--success: #15803D`, `--success-ink: #166534`, `--success-soft: #ECFDF3`, `--success-border: #B7E4C7`; `--warning: #B45309`, `--warning-ink: #92400E`, `--warning-soft: #FFFBEB`, `--warning-border: #FCD34D`

### Dark Mode (`[data-theme="dark"]`)
- `--bg`: `#081914`
- `--surface`: `#0E241D`
- `--surface-2`: `#143027`
- `--surface-3`: `#1C3D32`
- `--border`: `#224439`
- `--border-strong`: `#325C4E`
- `--text`: `#EDF5F2`
- `--text-2`: `#C7DBD3`
- `--muted`: `#9EB5AC`
- `--faint`: `#84A096`
- `--primary`: `#B7F34D` (`--on-primary: #0B241C`, 12.42:1 PASS)
- `--primary-deep`: `#071E17`
- `--primary-ink`: `#C9F763`
- `--primary-soft`: `#143328`
- `--primary-border`: `#255243`
- `--lime`: `#B7F34D`
- `--lime-marker`: `#C9F763`
- `--accent`: `#FB923C` (`--accent-ink: #FDBA74`, `--accent-soft: #2A1910`, `--accent-border: #5C321A`)
- Semantic: `--danger: #F87171`, `--danger-ink: #FCA5A5`, `--danger-soft: #2A1414`, `--danger-border: #542525`; `--success: #34D399`, `--success-ink: #6EE7B7`, `--success-soft: #0D261D`, `--success-border: #1D4D3B`; `--warning: #FBBF24`, `--warning-ink: #FDE68A`, `--warning-soft: #29200D`, `--warning-border: #574317`

---

## 2. Typography & Composition
- **Display:** `'Bricolage Grotesque'` (600, 700)
- **Body:** `'IBM Plex Sans'` (400, 500, 600, 700)
- **Telemetry / Data:** `'IBM Plex Mono'` (`tabular-nums`)
- **Rhythm:** Rounded full-bleed dark emerald photo hero -> telemetry strip -> overlapping concrete photo showcase -> lime-highlighted headline + 4 circular photo service cards -> dark emerald 4-stage pipeline showcase -> interactive Grad-CAM specimen split + domains -> animated FAQ -> deep emerald footer.

---

## 3. Written Decision Reasons (R-31)
- **Color:** Deep Forest Emerald (`#0B2E24`) creates strong editorial authority around concrete photography, while Electric Lime (`#B7F34D`) highlights key calls-to-action with 12.42:1 contrast against dark emerald text (`#0B241C`).
- **Layout:** Alternating light mineral canvases (`#F5F7F6`/`#FFFFFF`) with full-bleed rounded dark emerald frames (`#0B2E24`) prevents repetitive grid fatigue and matches `RHYTHM 3`.
- **Motion:** Word-by-word hero headline entrance, pointer-tracking `MagneticButton`, `SpotlightSurface`, 3D specimen tilt, `TextScramble` telemetry decode, and `AnimatedCounter` respect `useReducedMotion()`.
