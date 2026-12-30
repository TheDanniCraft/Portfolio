import { describe, expect, test } from "bun:test";
import { createLanyard, isBackVisible, stepLanyard, type Lanyard } from "@/lib/lanyard";

const options = { ropeLength: 180, badgeHeight: 284, maxReach: 900, maxX: 70 };
const frame = 1 / 60;

function runUntilStill(lanyard: Lanyard, maxFrames = 60 * 20) {
	for (let index = 0; index < maxFrames; index++) if (!stepLanyard(lanyard, frame)) return index;
	return -1;
}

describe("lanyard", () => {
	test("comes to rest straight below its anchor, so no loop keeps running", () => {
		const lanyard = createLanyard(options, 0.4);
		expect(runUntilStill(lanyard)).toBeGreaterThan(0);
		const clip = lanyard.points[lanyard.points.length - 2];
		expect(Math.abs(clip.x)).toBeLessThan(2);
		expect(clip.y).toBeGreaterThan(170);
		expect(clip.y).toBeLessThan(190);
	});

	test("a flick turns it to the back, a second flick to the front again", () => {
		const lanyard = createLanyard(options, 0);
		lanyard.spin = 860;
		runUntilStill(lanyard);
		expect(isBackVisible(lanyard)).toBe(true);
		lanyard.spin = 860;
		runUntilStill(lanyard);
		expect(isBackVisible(lanyard)).toBe(false);
	});

	test("always rests flat on one side, however hard it was flicked", () => {
		for (const spin of [-2600, -1300, 700, 1900, 2600]) {
			const lanyard = createLanyard(options, 0);
			lanyard.spin = spin;
			expect(runUntilStill(lanyard)).toBeGreaterThan(0);
			expect(Math.abs(lanyard.turn - Math.round(lanyard.turn / 180) * 180)).toBeLessThan(0.5);
		}
	});

	test("the strap pays out, so the badge follows the hand across the page", () => {
		const lanyard = createLanyard(options, 0);
		lanyard.held = { x: -600, y: 300 };
		for (let index = 0; index < 60; index++) stepLanyard(lanyard, frame);
		const clip = lanyard.points[lanyard.points.length - 2];
		expect(Math.hypot(clip.x + 600, clip.y - 300)).toBeLessThan(3);
	});

	test("swings back and forth several times after it was let go, then hangs in its old place", () => {
		const lanyard = createLanyard(options, 0);
		lanyard.held = { x: -400, y: 200 };
		for (let index = 0; index < 60; index++) stepLanyard(lanyard, frame);
		lanyard.held = null;
		let side = -1;
		let turns = 0;
		for (let index = 0; index < 60 * 20 && stepLanyard(lanyard, frame); index++) {
			const { x } = lanyard.points[lanyard.points.length - 2];
			if (Math.abs(x) > 10 && Math.sign(x) !== side) {
				side = Math.sign(x);
				turns++;
			}
		}
		const clip = lanyard.points[lanyard.points.length - 2];
		expect(turns).toBeGreaterThanOrEqual(5);
		expect(Math.abs(clip.x)).toBeLessThan(2);
		expect(Math.abs(clip.y - 180)).toBeLessThan(5);
	});

	test("springs back at the edge of the window instead of flying out", () => {
		const lanyard = createLanyard(options, 0);
		lanyard.held = { x: -700, y: 300 };
		for (let index = 0; index < 60; index++) stepLanyard(lanyard, frame);
		lanyard.held = null;
		let furthest = 0;
		for (let index = 0; index < 60 * 10; index++) {
			stepLanyard(lanyard, frame);
			furthest = Math.max(furthest, lanyard.points[lanyard.points.length - 2].x);
		}
		expect(furthest).toBeLessThan(options.maxX + 60);
	});

	test("hangs down from the hand soon after a quick pull", () => {
		const lanyard = createLanyard(options, 0);
		lanyard.held = { x: -800, y: 300 };
		for (let index = 0; index < 40; index++) stepLanyard(lanyard, frame);
		const [clip, badge] = lanyard.points.slice(-2);
		expect(badge.y - clip.y).toBeGreaterThan(options.badgeHeight * 0.6);
	});

	test("never falls asleep while it balances upside down", () => {
		const lanyard = createLanyard(options, Math.PI);
		expect(runUntilStill(lanyard)).toBeGreaterThan(0);
		const [clip, badge] = lanyard.points.slice(-2);
		expect(clip.y).toBeGreaterThan(170);
		expect(badge.y).toBeGreaterThan(clip.y);
	});
});
