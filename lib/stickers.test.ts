import { describe, expect, test } from "bun:test";
import { addSticker, maxStickers, moveSticker, parseStickers, pointInHost, removeSticker, type PlacedSticker } from "@/lib/stickers";

const sticker: PlacedSticker = { id: "a", path: "/", host: "hero", kind: "hi", x: 50, y: 40, rotation: 6 };

describe("pointInHost", () => {
	const host = { left: 100, top: -200, width: 400, height: 1000 };

	test("turns a screen point into percentages of the host", () => {
		expect(pointInHost(host, 300, 300)).toEqual({ x: 50, y: 50 });
	});

	test("keeps the centre of a sticker inside its host", () => {
		expect(pointInHost(host, -500, 5000)).toEqual({ x: 1, y: 100 });
	});
});

describe("parseStickers", () => {
	test("reads back what was saved", () => {
		expect(parseStickers(JSON.stringify([sticker]))).toEqual([sticker]);
	});

	test("starts with a clean page", () => {
		expect(parseStickers(null)).toEqual([]);
	});

	test("forgets the stickers an older version placed by itself", () => {
		expect(parseStickers(JSON.stringify([{ ...sticker, id: "starter-hi" }, sticker, { ...sticker, id: "starter-idea" }]))).toEqual([sticker]);
	});

	test("drops broken entries and survives broken storage", () => {
		expect(parseStickers(JSON.stringify([sticker, { ...sticker, kind: "nope" }, { ...sticker, x: "1" }, null]))).toEqual([sticker]);
		expect(parseStickers("{not json")).toEqual([]);
		expect(parseStickers('{"a":1}')).toEqual([]);
	});
});

describe("changing the list", () => {
	test("adds until the page is full", () => {
		let list: PlacedSticker[] = [];
		for (let index = 0; index < maxStickers + 5; index++) list = addSticker(list, { ...sticker, id: String(index) });
		expect(list).toHaveLength(maxStickers);
	});

	test("moves one sticker to another host and leaves the rest alone", () => {
		const other = { ...sticker, id: "b" };
		expect(moveSticker([sticker, other], "a", { host: "footer", x: 10, y: 20 })).toEqual([{ ...sticker, host: "footer", x: 10, y: 20 }, other]);
	});

	test("removes only the peeled one", () => {
		const other = { ...sticker, id: "b" };
		expect(removeSticker([sticker, other], "a")).toEqual([other]);
	});
});
