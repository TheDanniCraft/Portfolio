import { describe, expect, test } from "bun:test";
import { burstSize, dominantColors, pickWeighted } from "./sticker-confetti";

const pixels = (...runs: Array<[count: number, rgba: [number, number, number, number]]>) => new Uint8ClampedArray(runs.flatMap(([count, rgba]) => Array.from({ length: count }, () => rgba).flat()));

describe("confetti colours", () => {
	test("come from the drawing, the largest area first", () => {
		const colors = dominantColors(pixels([30, [224, 38, 30, 255]], [60, [255, 203, 46, 255]], [10, [20, 12, 19, 255]]));
		expect(colors).toEqual([
			{ color: "rgb(255 203 46)", weight: 0.6 },
			{ color: "rgb(224 38 30)", weight: 0.3 },
			{ color: "rgb(20 12 19)", weight: 0.1 },
		]);
	});

	test("ignore everything see-through", () => {
		expect(dominantColors(pixels([90, [0, 0, 0, 0]], [50, [0, 255, 0, 120]], [10, [255, 147, 196, 255]]))).toEqual([{ color: "rgb(255 147 196)", weight: 1 }]);
		expect(dominantColors(pixels([5, [0, 0, 0, 0]]))).toEqual([]);
	});

	test("put the many shades of a photo together", () => {
		const colors = dominantColors(new Uint8ClampedArray(Array.from({ length: 200 }, (_, index) => [150 + (index % 12), 100 + (index % 9), 70, 255]).flat()));
		expect(colors).toHaveLength(1);
	});

	test("leave out specks and stay few", () => {
		expect(dominantColors(pixels([99, [255, 203, 46, 255]], [1, [0, 0, 255, 255]]))).toHaveLength(1);
		const many = pixels(...[0, 1, 2, 3, 4, 5, 6, 7].map((n): [number, [number, number, number, number]] => [10, [n & 1 ? 255 : 0, n & 2 ? 255 : 0, n & 4 ? 255 : 0, 255]]));
		expect(dominantColors(many)).toHaveLength(6);
	});

	test("are picked as often as their area is large", () => {
		const colors = [
			{ color: "a", weight: 0.6 },
			{ color: "b", weight: 0.4 },
		];
		expect(pickWeighted(colors, 0)).toBe("a");
		expect(pickWeighted(colors, 0.59)).toBe("a");
		expect(pickWeighted(colors, 0.61)).toBe("b");
		expect(pickWeighted(colors, 0.999)).toBe("b");
	});
});

describe("throwing stickers", () => {
	test("adds a burst with every press until the air is full", () => {
		let inAir = 0;
		for (let press = 0; press < 20; press++) inAir += burstSize(inAir, 1440);
		expect(burstSize(0, 1440)).toBe(24);
		expect(inAir).toBe(84);
		expect(burstSize(80, 1440)).toBe(4);
		expect(burstSize(84, 1440)).toBe(0);
	});

	test("is smaller on phones", () => {
		expect(burstSize(0, 390)).toBe(12);
		expect(burstSize(36, 390)).toBe(0);
	});
});
