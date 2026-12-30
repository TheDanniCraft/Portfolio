import { describe, expect, test } from "bun:test";
import { describeLight, lampLight } from "./lamp-light";

describe("lampLight", () => {
	test("goes from warm to cool", () => {
		const [warmRed, , warmBlue] = lampLight(0, 100).rgb;
		const [coolRed, , coolBlue] = lampLight(100, 100).rgb;
		expect(warmRed).toBeGreaterThan(warmBlue);
		expect(coolBlue).toBeGreaterThan(coolRed);
	});
	test("gets darker with less brightness", () => {
		expect(lampLight(30, 100).glow).toBe(1);
		expect(lampLight(30, 50).glow).toBeLessThan(1);
		expect(lampLight(30, 0).glow).toBe(0);
	});
	test("the room is never completely black", () => {
		expect(lampLight(0, 0).shade).toBeLessThan(1);
		expect(lampLight(0, 100).shade).toBeLessThan(lampLight(0, 0).shade);
	});
});

describe("describeLight", () => {
	test("says it in words", () => {
		expect(describeLight(0, 90)).toBe("Bright and warm");
		expect(describeLight(100, 20)).toBe("Dim and cool");
		expect(describeLight(50, 50)).toBe("Soft and pink");
		expect(describeLight(50, 0)).toBe("Off");
	});
});
