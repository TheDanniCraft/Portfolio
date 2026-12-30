import { describe, expect, test } from "bun:test";
import { addUnlock, bookPages, countFound, discoveries, discoveriesFrom, isUnlocked, lockedHint, ownStickers, pageOf, parseUnlocks, sheetLine, stickerFrom } from "@/lib/sticker-unlocks";
import { stickerKinds, type PlacedSticker } from "@/lib/stickers";

describe("sticker unlocks", () => {
	test("keeps six to nine stickers free", () => {
		const free = stickerKinds.filter((kind) => isUnlocked(kind, []));
		expect(free.length).toBeGreaterThanOrEqual(6);
		expect(free.length).toBeLessThanOrEqual(9);
	});

	test("one discovery gives one sticker, and every locked sticker has a hint", () => {
		expect(new Set(discoveries.map(stickerFrom)).size).toBe(discoveries.length);
		for (const kind of stickerKinds) if (!isUnlocked(kind, [])) expect(lockedHint(kind)).toBeTruthy();
		expect(stickerKinds.every((kind) => isUnlocked(kind, [...discoveries]))).toBe(true);
	});

	test("adds a discovery once and ignores unknown ids", () => {
		const first = addUnlock([], "plug");
		expect(first).toEqual(["plug"]);
		expect(addUnlock(first, "plug")).toBe(first);
		expect(addUnlock(first, "nope")).toBe(first);
		expect(addUnlock(first, undefined)).toBe(first);
		expect(addUnlock(first, "toString")).toBe(first);
	});

	test("reads back what was saved and drops the rest", () => {
		expect(parseUnlocks(JSON.stringify(["gold", "nope", "gold", 3]), null)).toEqual(["gold"]);
		expect(parseUnlocks("{broken", null)).toEqual([]);
		expect(parseUnlocks(null, null)).toEqual([]);
	});

	test("keeps a gold sticker that was earned before there were other ones", () => {
		expect(parseUnlocks(null, "true")).toEqual(["gold"]);
		expect(parseUnlocks(JSON.stringify(["noah"]), "true")).toEqual(["noah", "gold"]);
	});

	test("finds what the stickers on the pages have earned", () => {
		const on = (path: string, index: number): PlacedSticker => ({ id: `${path}${index}`, path, host: "page", kind: "hi", x: 1, y: 1, rotation: 0 });
		expect(discoveriesFrom([on("/", 1), on("/", 2), on("/about", 1)])).toEqual([]);
		expect(discoveriesFrom([1, 2, 3, 4, 5].map((index) => on("/", index)))).toEqual(["collector"]);
	});

	test("the line on the sheet never explains how to get a sticker you already have", () => {
		expect(sheetLine("deck", [])).toBe(lockedHint("deck")!);
		expect(sheetLine("deck", ["deck"])).toBe("Stream deck: You pressed every key on the stream deck.");
		expect(sheetLine("duck", [])).toBe("Duck: Yours from the start.");
		expect(sheetLine(null, [])).toBe("The grey ones are hidden on this site. Choose one for a hint.");
		expect(countFound([])).toBe(9);
		expect(countFound(["deck"])).toBe(10);
		expect(sheetLine(null, [...discoveries])).toBe("You found them all.");
	});

	test("keeps the receipt that used to be a reward for something else", () => {
		expect(parseUnlocks(JSON.stringify(["traveller", "plug"]), null)).toEqual(["receipt", "plug"]);
	});
});

describe("sticker book", () => {
	test("has every sticker once, nine on every page", () => {
		expect(bookPages.flat().toSorted()).toEqual(stickerKinds.toSorted());
		expect(bookPages.map((page) => page.length)).toEqual([9, 9, 9, 9]);
	});

	test("mixes free and hidden stickers on the first three pages", () => {
		for (const page of bookPages.slice(0, 3)) {
			const free = page.filter((kind) => isUnlocked(kind, [])).length;
			expect(free).toBe(3);
		}
	});

	test("finds the page of a sticker", () => {
		expect(pageOf(bookPages[1][3])).toBe(1);
		expect(pageOf(bookPages[0][0])).toBe(0);
	});

	test("every hint names the place", () => {
		for (const kind of stickerKinds) {
			const hint = lockedHint(kind);
			if (hint) expect(hint).toMatch(/home page|About page|contact page|Projects page|every page|sticker|lights|address/);
		}
	});

	test("only what the visitor has is thrown around, gold only when it was found", () => {
		expect(ownStickers([])).toHaveLength(9);
		expect(ownStickers([])).not.toContain("gold");
		expect(ownStickers(["gold"])).toContain("gold");
		expect(ownStickers(["gold"])).toHaveLength(10);
	});

	test("the shredder reward survives its old name", () => {
		expect(parseUnlocks(JSON.stringify(["binned"]), null)).toEqual(["shredded"]);
	});
});
