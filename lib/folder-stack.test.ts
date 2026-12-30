import { describe, expect, test } from "bun:test";
import { isFlapTucked, slideProgress } from "./folder-stack";

describe("slideProgress", () => {
	test("keeps the pictures in the pocket until the folder comes into view", () => {
		expect(slideProgress(1000, 900)).toBe(0);
	});

	test("has the pictures fully out before the folder reaches the top", () => {
		expect(slideProgress(200, 900)).toBe(1);
		expect(slideProgress(-500, 900)).toBe(1);
	});

	test("moves up steadily in between", () => {
		const early = slideProgress(700, 900);
		const late = slideProgress(500, 900);
		expect(early).toBeGreaterThan(0);
		expect(late).toBeGreaterThan(early);
		expect(late).toBeLessThan(1);
	});
});

describe("isFlapTucked", () => {
	test("shows the flap while the folder is still below the previous one", () => {
		expect(isFlapTucked(800, 752)).toBe(false);
	});

	test("hides the flap while it would slide over the previous folder", () => {
		expect(isFlapTucked(700, 752)).toBe(true);
		expect(isFlapTucked(60, 752)).toBe(true);
	});

	test("shows the flap again when the folder is in place", () => {
		expect(isFlapTucked(10, 752)).toBe(false);
		expect(isFlapTucked(-300, 752)).toBe(false);
	});
});
