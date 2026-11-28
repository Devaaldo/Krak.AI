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
		expect(screen.getByText(/Frequently asked/i)).toBeTruthy();
		expect(screen.getByText(/How it works/i)).toBeTruthy();
		expect(screen.getByRole("button", { name: /Start detection/i })).toBeTruthy();
	});
});
