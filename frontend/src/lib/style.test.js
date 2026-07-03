import { describe, it, expect } from "vitest";
import { s } from "./style";

describe("s() CSS-string parser", () => {
	it("parses declarations and camelCases kebab keys", () => {
		expect(s("display:flex;border-radius:8px")).toEqual({
			display: "flex",
			borderRadius: "8px",
		});
	});

	it("returns empty object for empty/nullish input", () => {
		expect(s("")).toEqual({});
		expect(s(null)).toEqual({});
		expect(s(undefined)).toEqual({});
	});

	it("keeps var() and gradient values intact", () => {
		expect(s("color:var(--text);background:linear-gradient(90deg,#000,#fff)")).toEqual({
			color: "var(--text)",
			background: "linear-gradient(90deg,#000,#fff)",
		});
	});

	it("ignores malformed declarations without a colon", () => {
		expect(s("display:flex;garbage;gap:4px")).toEqual({ display: "flex", gap: "4px" });
	});
});
