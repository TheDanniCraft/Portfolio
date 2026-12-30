/** A tiny endless runner. Units are the 320 x 180 picture it is drawn in, time is in seconds. */
export type Game = {
	distance: number;
	y: number;
	speedY: number;
	isGrounded: boolean;
	isFalling: boolean;
	coins: number;
	/** Gaps the player has jumped in a row. A fall or a jump of the game itself starts over. */
	streak: number;
	/** Coins that were collected a moment ago, so they are not drawn or counted again. */
	taken: number[];
	/** Seconds until the game plays by itself again. It collects no coins then, so waiting earns nothing. */
	playerFor: number;
};

export const groundY = 122;
export const runnerX = 96;
const runnerHalf = 7;
const feet = 17;
const speed = 82;
const gravity = 640;
const jumpSpeed = -222;

const platforms = [
	{ width: 190, gap: 34 },
	{ width: 120, gap: 40 },
	{ width: 84, gap: 30 },
	{ width: 210, gap: 42 },
	{ width: 100, gap: 36 },
	{ width: 150, gap: 32 },
];

let position = 0;
const course = platforms.map(({ width, gap }) => {
	const start = position;
	position += width + gap;
	return { start, end: start + width, gap };
});
const courseLength = position;

const coinsOnCourse = course.flatMap(({ start, end, gap }) => [
	{ x: start + 46, y: groundY - feet },
	{ x: start + 62, y: groundY - feet },
	{ x: end + gap / 2 - 13, y: groundY - feet - 32 },
	{ x: end + gap / 2 + 5, y: groundY - feet - 35 },
]);

const wrap = (x: number) => ((x % courseLength) + courseLength) % courseLength;

/** Height of the ground at a place, or null above a gap. */
export function surfaceAt(x: number) {
	const place = wrap(x);
	return course.some(({ start, end }) => place >= start - runnerHalf && place <= end + runnerHalf) ? groundY : null;
}

function repeated<Item extends object>(items: Item[], place: (item: Item) => number, from: number, to: number) {
	const result: (Item & { x: number; id: number })[] = [];
	for (let lap = Math.floor(from / courseLength); lap <= Math.floor(to / courseLength); lap++) {
		items.forEach((item, index) => {
			const x = place(item) + lap * courseLength;
			if (x <= to) result.push({ ...item, x, id: lap * items.length + index });
		});
	}
	return result;
}

export const platformsBetween = (from: number, to: number) => repeated(course, (item) => item.start, from, to).map(({ x, start, end }) => ({ x, width: end - start }));
export const coinsBetween = (from: number, to: number) => repeated(coinsOnCourse, (item) => item.x, from, to);

export function createGame(): Game {
	return { distance: -40, y: groundY - feet, speedY: 0, isGrounded: true, isFalling: false, coins: 0, streak: 0, taken: [], playerFor: 0 };
}

const lift = (game: Game): Game => ({ ...game, speedY: jumpSpeed, isGrounded: false });

export function jump(game: Game): Game {
	return { ...(game.isGrounded ? lift(game) : game), playerFor: 5 };
}

/** A new try starts in the air above the next platform. */
function restart(game: Game): Game {
	const place = wrap(game.distance + runnerX);
	const next = course.find(({ start }) => start > place - 60 && start + 30 > place);
	const target = next ? next.start + 30 : courseLength + 30;
	return { ...game, distance: game.distance + target - place, y: 20, speedY: 0, isFalling: false, playerFor: 0 };
}

export function stepGame(before: Game, seconds: number): Game {
	if (before.y > 215) return restart(before);

	const playerFor = Math.max(0, before.playerFor - seconds);
	const edgeAhead = surfaceAt(before.distance + runnerX + 5) === null;
	const game = before.isGrounded && playerFor === 0 && edgeAhead ? { ...lift(before), streak: 0 } : before;

	const distance = game.distance + (game.isFalling ? speed * 0.35 : speed) * seconds;
	const surface = surfaceAt(distance + runnerX);
	let speedY = game.speedY + gravity * seconds;
	let y = game.y + speedY * seconds;
	const isFalling = game.isFalling || y > groundY - feet + 8;
	const hasCrossedGap = surface !== null && surfaceAt(game.distance + runnerX) === null;
	const streak = isFalling ? 0 : game.streak + (hasCrossedGap && playerFor > 0 ? 1 : 0);
	const isGrounded = !isFalling && surface !== null && y >= surface - feet && speedY >= 0;
	if (isGrounded) {
		y = groundY - feet;
		speedY = 0;
	}

	const found = playerFor === 0 ? [] : coinsBetween(distance + runnerX - 14, distance + runnerX + 14)
		.filter((coin) => Math.abs(coin.x - distance - runnerX) < 14 && Math.abs(coin.y - y) < 18 && !game.taken.includes(coin.id))
		.map((coin) => coin.id);

	return { distance, y, speedY, isGrounded, isFalling, playerFor, streak, coins: game.coins + found.length, taken: found.length ? [...game.taken, ...found].slice(-12) : game.taken };
}
