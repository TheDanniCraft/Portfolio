import { describe, expect, test } from "bun:test";
import { linePoints, nextReading, readingLimits, sensorSeries } from "./sensor-data";

describe("sensorSeries", () => {
	test("is the same on the server and in the browser", () => {
		expect(sensorSeries("day")).toEqual(sensorSeries("day"));
	});
	test("has its own shape for every range", () => {
		expect(sensorSeries("day")).not.toEqual(sensorSeries("week"));
		expect(sensorSeries("day")).toHaveLength(sensorSeries("week").length);
	});
	test("stays inside the scale of the chart", () => {
		for (const range of ["hour", "day", "week"] as const) {
			for (const value of sensorSeries(range)) {
				expect(value).toBeGreaterThanOrEqual(readingLimits.min);
				expect(value).toBeLessThanOrEqual(readingLimits.max);
			}
		}
	});
});

describe("nextReading", () => {
	test("moves in small steps and never leaves the scale", () => {
		let value = 21;
		for (let i = 0; i < 500; i++) {
			const next = nextReading(value, i);
			expect(Math.abs(next - value)).toBeLessThanOrEqual(0.5);
			expect(next).toBeGreaterThanOrEqual(readingLimits.min);
			expect(next).toBeLessThanOrEqual(readingLimits.max);
			value = next;
		}
	});
	test("really changes", () => {
		expect(new Set([0, 1, 2, 3].map((tick) => nextReading(21, tick))).size).toBeGreaterThan(2);
	});
});

describe("linePoints", () => {
	test("spreads the values over the width, high values on top", () => {
		const points = linePoints([readingLimits.min, readingLimits.max], 100, 50);
		expect(points).toEqual([{ x: 0, y: 50 }, { x: 100, y: 0 }]);
	});
});
