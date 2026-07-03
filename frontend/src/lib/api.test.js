import { describe, it, expect, vi, afterEach } from "vitest";
import { validateImageFile, predictImage, checkHealth, MAX_IMAGE_BYTES } from "./api";

afterEach(() => {
	vi.restoreAllMocks();
});

describe("validateImageFile", () => {
	it("rejects non-image files", () => {
		expect(validateImageFile({ type: "text/plain", size: 10 })).toMatch(/gambar/i);
	});
	it("rejects files over 20 MB", () => {
		expect(validateImageFile({ type: "image/png", size: MAX_IMAGE_BYTES + 1 })).toMatch(/20 MB/);
	});
	it("accepts a valid image", () => {
		expect(validateImageFile({ type: "image/png", size: 1000 })).toBeNull();
	});
});

describe("predictImage error mapping", () => {
	it("maps 503 to the GenAI-not-configured message", async () => {
		globalThis.fetch = vi.fn().mockResolvedValue({
			ok: false,
			status: 503,
			json: async () => ({ detail: "Fitur AI belum dikonfigurasi di server." }),
		});
		const file = new File(["x"], "x.png", { type: "image/png" });
		await expect(predictImage(file)).rejects.toThrow(/belum dikonfigurasi/i);
	});
});

describe("checkHealth", () => {
	it("reports reachable + genai flags on success", async () => {
		globalThis.fetch = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({ status: "ok", genai_text: true, genai_vision: false }),
		});
		const h = await checkHealth();
		expect(h.reachable).toBe(true);
		expect(h.genai_text).toBe(true);
		expect(h.genai_vision).toBe(false);
	});
	it("reports unreachable on network failure (never throws)", async () => {
		globalThis.fetch = vi.fn().mockRejectedValue(new Error("down"));
		const h = await checkHealth();
		expect(h.reachable).toBe(false);
		expect(h.genai_text).toBe(false);
	});
});
