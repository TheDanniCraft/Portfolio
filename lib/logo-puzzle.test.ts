import { describe, expect, test } from "bun:test";
import { boundsOf, isNearSlot, logoParts, restingPose, tumblePose } from "@/lib/logo-puzzle";

const yards = [
	{ name: "desktop", width: 1310, height: 640, unit: 25, slotCenterX: 0.76, textRight: 0.48, textBottom: 380, isCompact: false },
	{ name: "large desktop", width: 1480, height: 662, unit: 27, slotCenterX: 0.76, textRight: 0.48, textBottom: 400, isCompact: false },
	{ name: "phone", width: 366, height: 670, unit: 12, slotCenterX: 0.5, textRight: 1, textBottom: 290, isCompact: true },
	{ name: "small phone", width: 296, height: 700, unit: 10.5, slotCenterX: 0.5, textRight: 1, textBottom: 330, isCompact: true },
];

describe("logo parts", () => {
	test("cover the whole figure without gaps or overlaps", () => {
		const cells = new Set<string>();
		for (const part of logoParts) for (let x = part.x; x < part.x + part.width; x++) for (let y = part.y; y < part.y + part.height; y++) cells.add(`${x},${y}`);
		const area = logoParts.reduce((sum, part) => sum + part.width * part.height, 0);
		expect(area).toBe(160);
		expect(cells.size).toBe(160);
	});
});

describe.each(yards)("loose parts on $name", (yard) => {
	test("lie inside the yard and below the text", () => {
		for (const part of logoParts) {
			const box = boundsOf(part, restingPose(part, yard), yard);
			expect(box.left).toBeGreaterThanOrEqual(0);
			expect(box.right).toBeLessThanOrEqual(yard.width);
			expect(box.top).toBeGreaterThan(yard.textBottom);
			expect(box.bottom).toBeLessThanOrEqual(yard.height);
		}
	});

	test("do not cross the text while they tumble down", () => {
		for (const part of logoParts) {
			const rest = restingPose(part, yard);
			for (let progress = 0; progress <= 1; progress += 0.05) {
				const box = boundsOf(part, tumblePose(rest, progress), yard);
				if (box.left < yard.textRight * yard.width) expect(box.top).toBeGreaterThan(yard.textBottom);
			}
		}
	});
});

test("snaps gently near the right place only", () => {
	expect(isNearSlot({ x: 20, y: 20, rotation: 0 }, 25)).toBe(true);
	expect(isNearSlot({ x: 90, y: 0, rotation: 0 }, 25)).toBe(false);
	expect(isNearSlot({ x: 30, y: 0, rotation: 0 }, 10)).toBe(true);
});
