// Helper terpusat untuk memanggil backend Krak.AI (CV + GenAI).
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// WebSocket untuk halaman Live. Kalau VITE_WS_URL tak diset, turunkan dari API_URL
// (http→ws, https→wss) dan tambahkan path /ws.
const WS_URL =
	import.meta.env.VITE_WS_URL ||
	API_URL.replace(/^http/, "ws").replace(/\/$/, "") + "/ws";

// Selaras dengan MAX_FILE_SIZE backend (20 MB).
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

/** Ambil gambar dari URL (mis. contoh di /samples) dan bungkus jadi File untuk diunggah. */
export async function urlToFile(url, filename = "sample.jpg") {
	const res = await fetch(url);
	const blob = await res.blob();
	return new File([blob], filename, { type: blob.type || "image/jpeg" });
}

/**
 * Validasi gambar sebelum diunggah — cegah bandwidth/memori terbuang untuk file
 * yang pasti ditolak backend. Return string error, atau null jika valid.
 */
export function validateImageFile(file) {
	if (!file) return "Tidak ada file yang dipilih.";
	if (!file.type || !file.type.startsWith("image/")) {
		return "File harus berupa gambar (JPG/PNG).";
	}
	if (file.size > MAX_IMAGE_BYTES) {
		const mb = (file.size / (1024 * 1024)).toFixed(1);
		return `Ukuran gambar ${mb} MB melebihi batas 20 MB.`;
	}
	return null;
}

/**
 * fetch dengan timeout via AbortController. Backend HF Spaces free tier bisa
 * "tidur" dan butuh ~30 dtk untuk bangun — timeout mencegah UI menggantung
 * selamanya dan memberi pesan yang jelas.
 */
async function fetchWithTimeout(url, opts = {}, ms = 45000) {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), ms);
	try {
		return await fetch(url, { ...opts, signal: controller.signal });
	} catch (e) {
		if (e.name === "AbortError") {
			throw new Error(
				"Server mungkin sedang menyala (hingga ~30 detik). Coba lagi sebentar lagi.",
			);
		}
		throw new Error(
			"Tidak dapat terhubung ke server. Periksa koneksi atau coba lagi.",
		);
	} finally {
		clearTimeout(timer);
	}
}

async function errMsg(res) {
	try {
		const data = await res.json();
		if (res.status === 503) {
			return (
				data.detail ||
				"Fitur AI belum dikonfigurasi di server (GEMINI_API_KEY)."
			);
		}
		if (res.status === 429) {
			return (
				data.detail || "Batas permintaan tercapai — coba lagi sebentar lagi."
			);
		}
		return data.detail || `Server error: ${res.status}`;
	} catch {
		return `Server error: ${res.status}`;
	}
}

/** Cek status backend + ketersediaan fitur GenAI (text/vision). Never throws. */
export async function checkHealth() {
	try {
		const res = await fetchWithTimeout(`${API_URL}/`, {}, 45000);
		if (!res.ok)
			return { reachable: false, genai_text: false, genai_vision: false };
		const data = await res.json();
		return {
			reachable: true,
			genai_text: !!data.genai_text,
			genai_vision: !!data.genai_vision,
			model: data.model || null,
		};
	} catch {
		return { reachable: false, genai_text: false, genai_vision: false };
	}
}

export async function predictImage(file) {
	const form = new FormData();
	form.append("file", file);
	const res = await fetchWithTimeout(`${API_URL}/predict`, {
		method: "POST",
		body: form,
	});
	if (!res.ok) throw new Error(await errMsg(res));
	return res.json();
}

export async function askAdvisor(question, detectionContext) {
	const res = await fetchWithTimeout(`${API_URL}/advisor`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			question,
			detection_context: detectionContext || null,
		}),
	});
	if (!res.ok) throw new Error(await errMsg(res));
	return res.json();
}

export async function generateReport({ label, confidence, metadata }) {
	const res = await fetchWithTimeout(`${API_URL}/report`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ label, confidence, metadata: metadata || null }),
	});
	if (!res.ok) throw new Error(await errMsg(res));
	return res.json();
}

export async function runAgent({ message, file, history }) {
	const form = new FormData();
	form.append("message", message);
	form.append("history", JSON.stringify(history || []));
	if (file) form.append("file", file);
	const res = await fetchWithTimeout(`${API_URL}/agent`, {
		method: "POST",
		body: form,
	});
	if (!res.ok) throw new Error(await errMsg(res));
	return res.json();
}

export { API_URL, WS_URL };
