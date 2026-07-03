import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Home from "./Home";

describe("Home page", () => {
	it("renders key marketing sections without crashing", () => {
		render(
			<MemoryRouter>
				<Home />
			</MemoryRouter>
		);
		expect(screen.getByText(/Pertanyaan umum/)).toBeTruthy();
		expect(screen.getByText(/Cara kerja/i)).toBeTruthy();
		expect(screen.getByRole("button", { name: /Mulai deteksi/i })).toBeTruthy();
	});
});
