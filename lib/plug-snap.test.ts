import { describe, expect, test } from "bun:test";
import { cablePath, magnet, plugRules, seatOffset, wantsRelease, wiggle } from "./plug-snap";

const socket = { x: 500, y: 300 };
const loose = { angle: 14, seatAngle: 0 };

describe("magnet", () => {
	test("leaves the plug alone outside its reach", () => {
		const far = { x: 500 - plugRules.reach - 1, y: 300 };
		expect(magnet(far, socket, loose)).toEqual({ x: far.x, y: far.y, angle: 14, isNear: false, isSeated: false });
	});
	test("pulls towards the socket and turns the plug straight inside its reach", () => {
		const hand = { x: 500 - (plugRules.reach + plugRules.snap) / 2, y: 300 };
		const result = magnet(hand, socket, loose);
		expect(result.isNear).toBe(true);
		expect(result.isSeated).toBe(false);
		expect(result.x).toBeGreaterThan(hand.x);
		expect(result.x).toBeLessThan(socket.x);
		expect(result.angle).toBeLessThan(14);
		expect(result.angle).toBeGreaterThan(0);
	});
	test("pulls harder the closer the hand comes", () => {
		const gain = (distance: number) => magnet({ x: 500 - distance, y: 300 }, socket, loose).x - (500 - distance);
		const [close, far] = [plugRules.snap + 5, plugRules.reach - 5];
		expect(gain(close) / close).toBeGreaterThan(gain(far) / far);
	});
	test("starts without a jump at the edge of its reach", () => {
		const edge = 500 - plugRules.reach + 0.5;
		expect(magnet({ x: edge, y: 300 }, socket, loose).x - edge).toBeLessThan(1);
	});
	test("seats the plug exactly once it is close enough, from every side", () => {
		for (const [dx, dy] of [[-1, 0], [0, 1], [0, -1], [1, 0]]) {
			const result = magnet({ x: 500 + dx * (plugRules.snap - 1), y: 300 + dy * (plugRules.snap - 1) }, socket, loose);
			expect(result).toEqual({ x: 500, y: 300, angle: 0, isNear: true, isSeated: true });
		}
	});
	test("only jumps in once the prongs are almost at the holes", () => {
		expect(magnet({ x: 480, y: 300 }, socket, loose).isSeated).toBe(false);
	});
	test("works for a socket that looks up", () => {
		expect(magnet({ x: 500, y: 290 }, socket, { angle: 60, seatAngle: 90 }).angle).toBe(90);
	});
});

describe("release", () => {
	test("needs a clear pull, so the plug cannot flicker in and out", () => {
		expect(plugRules.release).toBeGreaterThan(plugRules.snap);
		expect(wantsRelease({ x: 500 - plugRules.release + 1, y: 300 }, socket)).toBe(false);
		expect(wantsRelease({ x: 500 - plugRules.release - 1, y: 300 }, socket)).toBe(true);
	});
	test("gives a little while it is pulled, then holds", () => {
		expect(seatOffset({ x: 500, y: 300 }, socket)).toEqual({ x: 0, y: 0 });
		const pulled = seatOffset({ x: 440, y: 300 }, socket);
		expect(pulled.x).toBeLessThan(0);
		expect(pulled.x).toBeGreaterThanOrEqual(-5);
		expect(pulled.y).toBe(0);
	});
});

describe("wiggle", () => {
	test("starts and ends straight and swings to both sides in between", () => {
		expect(wiggle(0)).toBeCloseTo(0);
		expect(wiggle(1)).toBeCloseTo(0);
		const swings = Array.from({ length: 50 }, (_, index) => wiggle(index / 50));
		expect(Math.min(...swings)).toBeLessThan(-3);
		expect(Math.max(...swings)).toBeGreaterThan(3);
	});
});

describe("cablePath", () => {
	test("starts at the card and ends at the back of the plug", () => {
		const path = cablePath({ x: 10, y: 20 }, { x: 200, y: 150 }, 0);
		expect(path.startsWith("M10 20C")).toBe(true);
		expect(path.endsWith("200 150")).toBe(true);
	});
	test("leaves the plug straight, along its own axis", () => {
		const numbers = cablePath({ x: 10, y: 20 }, { x: 200, y: 150 }, 0).match(/-?[\d.]+/g)!.map(Number);
		expect(numbers[5]).toBe(150);
		expect(numbers[4]).toBeLessThan(200);
	});
});
