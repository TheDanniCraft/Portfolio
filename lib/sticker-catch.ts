type Point = { x: number; y: number };

const starChance = 1 / 5;
const longestWait = 7;

/** The special one comes along now and then, and at the latest with the seventh throw. */
export const bringsStar = (throwsWithout: number, chance: number) => throwsWithout + 1 >= longestWait || chance < starChance;

/** Without a pointer nothing can be caught. After enough throws one lands by itself. */
export const landsByItself = (throws: number) => throws >= longestWait;

/** The sticker closest to the pointer, if it is close enough. slop is what a finger may miss by. */
export function findCaught<T extends Point & { size: number }>(flying: T[], pointer: Point, slop: number): T | null {
	let caught: T | null = null;
	let shortest = Infinity;
	for (const sticker of flying) {
		const distance = Math.hypot(sticker.x - pointer.x, sticker.y - pointer.y) - sticker.size / 2;
		if (distance > slop || distance >= shortest) continue;
		caught = sticker;
		shortest = distance;
	}
	return caught;
}
