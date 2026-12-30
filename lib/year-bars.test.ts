import { describe, expect, test } from "bun:test";
import { yearBar, yearsUntil } from "./year-bars";

describe("yearsUntil", () => {
	test("lists every year including the current one", () => {
		expect(yearsUntil(2023, new Date("2026-05-10"))).toEqual([2023, 2024, 2025, 2026]);
	});
});

describe("yearBar", () => {
	const now = new Date("2021-12-15");

	test("fills exactly the columns of whole years", () => {
		expect(yearBar({ from: "2019", to: "2020" }, 2018, now)).toEqual({ firstColumn: 2, lastColumn: 3, skipStart: 0, skipEnd: 0, isLive: false });
	});

	test("leaves out the months before the start and after the end, as parts of one column", () => {
		expect(yearBar({ from: "2018-07", to: "2019-06" }, 2018, now)).toEqual({ firstColumn: 1, lastColumn: 2, skipStart: 0.5, skipEnd: 0.5, isLive: false });
	});

	test("stays inside one column when it is shorter than a year", () => {
		expect(yearBar({ from: "2020-04", to: "2020-09" }, 2018, now)).toEqual({ firstColumn: 3, lastColumn: 3, skipStart: 0.25, skipEnd: 0.25, isLive: false });
	});

	test("runs until the current month when it is still going on", () => {
		expect(yearBar({ from: "2020" }, 2018, new Date("2021-06-15"))).toEqual({ firstColumn: 3, lastColumn: 4, skipStart: 0, skipEnd: 0.5, isLive: true });
	});
});
