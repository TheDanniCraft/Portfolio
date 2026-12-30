import { describe, expect, test } from "bun:test";
import { penStrokes, sketchLines } from "./scene-sketch";

describe("penStrokes", () => {
	test("splits a drawing wherever the pen is lifted", () => {
		expect(penStrokes("M0,0Q1,1 2,2M5,5L6,6")).toEqual(["M0,0Q1,1 2,2", "M5,5L6,6"]);
		expect(penStrokes("")).toEqual([]);
	});
});

describe("sketchLines", () => {
	test("draws the same wobbly lines every time", () => {
		expect(sketchLines("card", 200, 80, 7)).toEqual(sketchLines("card", 200, 80, 7));
		expect(sketchLines("card", 200, 80, 7)).not.toEqual(sketchLines("card", 200, 80, 8));
	});
	test("gives the picture a red mark and nothing else", () => {
		expect(sketchLines("image", 300, 300, 1).mark).not.toBe("");
		expect(sketchLines("card", 200, 80, 1).mark).toBe("");
	});
	test("underlines text with a wave instead of a box", () => {
		const { line } = sketchLines("text", 200, 80, 1);
		expect(line).toContain("q");
		expect(line).not.toContain("Q");
	});
	test("stays near the box it is drawn for", () => {
		const numbers = sketchLines("card", 200, 80, 3).line.match(/-?[\d.]+/g)!.map(Number);
		expect(Math.min(...numbers)).toBeGreaterThan(-12);
		expect(Math.max(...numbers)).toBeLessThan(212);
	});
});
