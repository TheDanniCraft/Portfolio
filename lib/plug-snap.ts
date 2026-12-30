import { clamp } from "./pinned-scroll";

export type Point = { x: number; y: number };

/** All distances in CSS pixels between the front of the plug and the socket. */
export const plugRules = {
	/** Here the socket lights up and starts to pull. */
	reach: 84,
	/** Here the plug jumps in. */
	snap: 12,
	/** Let go this close and it goes in by itself. */
	drop: 40,
	/** A plug that sits has to be pulled this far before it lets go. */
	release: 60,
	/** How much of the way the magnet takes over just before the plug jumps in. */
	strength: 0.45,
};

export type PlugPose = Point & { angle: number; isNear: boolean; isSeated: boolean };

const distanceBetween = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Where the plug really is while the hand holds it at `hand`. */
export function magnet(hand: Point, socket: Point, { angle, seatAngle }: { angle: number; seatAngle: number }): PlugPose {
	const distance = distanceBetween(hand, socket);
	if (distance >= plugRules.reach) return { ...hand, angle, isNear: false, isSeated: false };
	if (distance <= plugRules.snap) return { ...socket, angle: seatAngle, isNear: true, isSeated: true };

	const closeness = (plugRules.reach - distance) / (plugRules.reach - plugRules.snap);
	const pull = closeness * plugRules.strength;
	return {
		x: hand.x + (socket.x - hand.x) * pull,
		y: hand.y + (socket.y - hand.y) * pull,
		angle: angle + (seatAngle - angle) * closeness,
		isNear: true,
		isSeated: false,
	};
}

export const wantsRelease = (hand: Point, socket: Point) => distanceBetween(hand, socket) > plugRules.release;

/** A seated plug gives a few pixels when it is pulled, so you feel that it holds. */
export function seatOffset(hand: Point, socket: Point): Point {
	const give = (pull: number) => clamp(pull * 0.08, -5, 5);
	return { x: give(hand.x - socket.x), y: give(hand.y - socket.y) };
}

/** How far a plug that is not connected turns, in degrees, while it shakes. `part` runs from 0 to 1. */
export const wiggle = (part: number) => Math.sin(part * Math.PI * 5) * 11 * (1 - part);

/** A cable that hangs down from `start` and runs straight into the back of the plug. */
export function cablePath(start: Point, plugBack: Point, angle: number) {
	const slack = clamp(distanceBetween(start, plugBack) * 0.5, 34, 190);
	const radians = (angle * Math.PI) / 180;
	const round = (value: number) => Math.round(value * 10) / 10;
	const bend = { x: round(plugBack.x - Math.cos(radians) * slack), y: round(plugBack.y - Math.sin(radians) * slack) };
	return `M${round(start.x)} ${round(start.y)}C${round(start.x)} ${round(start.y + slack)} ${bend.x} ${bend.y} ${round(plugBack.x)} ${round(plugBack.y)}`;
}
