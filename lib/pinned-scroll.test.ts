import { describe, expect, test } from "bun:test";
import { approach, clamp, currentStep, pinProgress, trackOffset } from "./pinned-scroll";

describe("clamp", () => {
	test("keeps a value between its limits", () => {
		expect(clamp(-2, 0, 10)).toBe(0);
		expect(clamp(12, 0, 10)).toBe(10);
		expect(clamp(4, 0, 10)).toBe(4);
	});
});

describe("pinProgress", () => {
	test("runs from 0 to 1 while the section is pinned", () => {
		expect(pinProgress(0, 4000, 1000)).toBe(0);
		expect(pinProgress(1500, 4000, 1000)).toBe(0.5);
		expect(pinProgress(3000, 4000, 1000)).toBe(1);
	});
	test("stays inside its limits before and after", () => {
		expect(pinProgress(-300, 4000, 1000)).toBe(0);
		expect(pinProgress(9000, 4000, 1000)).toBe(1);
	});
	test("counts a section without spare height as finished", () => {
		expect(pinProgress(10, 800, 1000)).toBe(1);
	});
});

describe("currentStep", () => {
	const marks = [0, 0.3, 0.6];
	test("returns the last step that has begun", () => {
		expect(currentStep(0, marks)).toBe(0);
		expect(currentStep(0.3, marks)).toBe(1);
		expect(currentStep(0.59, marks)).toBe(1);
		expect(currentStep(1, marks)).toBe(2);
	});
});

describe("approach", () => {
	test("covers the same distance at 60 and 120 frames per second", () => {
		const slow = approach(0, 100, 1 / 60, 0.1);
		const fast = approach(approach(0, 100, 1 / 120, 0.1), 100, 1 / 120, 0.1);
		expect(slow).toBeCloseTo(fast, 5);
	});
	test("lands exactly instead of creeping for ever", () => {
		expect(approach(99.9, 100, 1 / 60, 0.1)).toBe(100);
	});
});

describe("trackOffset", () => {
	test("centres a panel that fits", () => {
		expect(trackOffset({ left: 2000, width: 800 }, 1000, 5000)).toBe(1900);
	});
	test("shows the start of a panel that is wider than the screen", () => {
		expect(trackOffset({ left: 2000, width: 1200 }, 1000, 5000)).toBe(2000);
	});
	test("never leaves the track", () => {
		expect(trackOffset({ left: 0, width: 400 }, 1000, 5000)).toBe(0);
		expect(trackOffset({ left: 5900, width: 100 }, 1000, 5000)).toBe(5000);
	});
});
