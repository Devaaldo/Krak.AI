import { createContext, useContext } from "react";

/**
 * Parse an inline CSS string ("display:flex;gap:8px") into a React style object.
 * Lets us port the Krak.AI design prototype's inline styles verbatim.
 */
export function s(css) {
	const out = {};
	if (!css) return out;
	css.split(";").forEach((decl) => {
		const i = decl.indexOf(":");
		if (i < 0) return;
		const rawKey = decl.slice(0, i).trim();
		const val = decl.slice(i + 1).trim();
		if (!rawKey || !val) return;
		const key = rawKey.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
		out[key] = val;
	});
	return out;
}

/** App-wide UI context: theme (light/dark) + isMobile flag + backend health. */
export const AppContext = createContext({
	theme: "light",
	isLight: true,
	isDark: false,
	toggleTheme: () => {},
	isMobile: false,
	// health: null = belum dicek; {reachable, genai_text, genai_vision}
	health: null,
});

export const useApp = () => useContext(AppContext);
