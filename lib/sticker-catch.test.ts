import { describe, expect, test } from "bun:test";
import { bringsStar, findCaught, landsByItself } from "@/lib/sticker-catch";

describe("catching stickers", () => {
	test("the special one is rare, but never takes longer than seven throws", () => {
		expect(bringsStar(0, 0.9)).toBe(false);
		expect(bringsStar(0, 0.1)).toBe(true);
		expect(bringsStar(5, 0.9)).toBe(false);
		expect(bringsStar(6, 0.9)).toBe(true);
	});

	test("comes by itself to visitors who can't catch", () => {
		expect(landsByItself(6)).toBe(false);
		expect(landsByItself(7)).toBe(true);
	});

	test("catches the closest one within reach", () => {
		const near = { x: 100, y: 100, size: 60 };
		const far = { x: 160, y: 100, size: 60 };
		expect(findCaught([far, near], { x: 118, y: 100 }, 10)).toBe(near);
		expect(findCaught([far, near], { x: 205, y: 100 }, 10)).toBeNull();
		expect(findCaught([far, near], { x: 205, y: 100 }, 20)).toBe(far);
		expect(findCaught([], { x: 0, y: 0 }, 20)).toBeNull();
	});
});
