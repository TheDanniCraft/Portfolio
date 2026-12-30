type Point = { x: number; y: number };
type RopePoint = Point & { previousX: number; previousY: number };

export type LanyardOptions = {
	ropeLength: number;
	badgeHeight: number;
	/** How far the badge can be pulled away. The strap pays out up to here. */
	maxReach: number;
	/** Edge of the window, seen from the anchor. The badge springs back from it. */
	maxX: number;
};

/** A strap made of points with the badge as a stiff last piece. The badge also turns around its own axis. */
export type Lanyard = LanyardOptions & {
	points: RopePoint[];
	/** The strap that is out right now. It winds itself back to ropeLength. */
	length: number;
	held: Point | null;
	turn: number;
	spin: number;
	tilt: number;
	calmFrames: number;
};

const ropePoints = 9;
const clipIndex = ropePoints - 1;
const badgeIndex = ropePoints;
const subStep = 1 / 120;
const gravity = 3000;
/** Share of the extra strap that is wound back per second. */
const rewind = 2.2;
const edgeSpring = 0.06;
/** Pixels per step. Below this the badge only trembles and may come to rest. */
const slowSpeed = 0.12;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const nearestSide = (turn: number) => Math.round(turn / 180) * 180;

export function createLanyard(options: LanyardOptions, lean: number): Lanyard {
	const segment = options.ropeLength / (ropePoints - 1);
	const points: RopePoint[] = Array.from({ length: ropePoints }, (_, index) => {
		const angle = (lean * index) / ropePoints;
		const x = Math.sin(angle) * segment * index;
		const y = Math.cos(angle) * segment * index;
		return { x, y, previousX: x, previousY: y };
	});
	const clip = points[clipIndex];
	const x = clip.x + Math.sin(lean) * options.badgeHeight * 0.8;
	const y = clip.y + Math.cos(lean) * options.badgeHeight * 0.8;
	points.push({ x, y, previousX: x, previousY: y });
	return { ...options, points, length: options.ropeLength, held: null, turn: 0, spin: 0, tilt: 0, calmFrames: 0 };
}

export const isBackVisible = (lanyard: Lanyard) => Math.abs(Math.round(lanyard.turn / 180)) % 2 === 1;

/** Moves the whole badge a little, for example when the page scrolls. */
export function nudgeLanyard(lanyard: Lanyard, force: number) {
	const { points } = lanyard;
	points[badgeIndex].previousX = points[badgeIndex].x - force;
	points[clipIndex].previousX = points[clipIndex].x - force * 0.5;
}

/** A hard flick should become spin, not flight. */
export function limitLanyardSpeed(lanyard: Lanyard, limit = 14) {
	for (const point of lanyard.points) {
		const speedX = point.x - point.previousX;
		const speedY = point.y - point.previousY;
		const speed = Math.hypot(speedX, speedY);
		const scale = speed > limit ? limit / speed : 1;
		point.previousX = point.x - speedX * scale;
		point.previousY = point.y - speedY * scale;
	}
}

/** Close to the place where it ends up. Anywhere else it keeps moving, also when it balances for a moment. */
function isHangingDown({ points, ropeLength }: Lanyard) {
	const clip = points[clipIndex];
	const badge = points[badgeIndex];
	return Math.abs(clip.x) < 3 && clip.y > ropeLength * 0.9 && badge.y > clip.y && Math.abs(badge.x - clip.x) < 4;
}

function fall(lanyard: Lanyard) {
	const { points, held, maxX } = lanyard;
	const badge = points[badgeIndex];
	const isSlow = Math.hypot(badge.x - badge.previousX, badge.y - badge.previousY) < slowSpeed && isHangingDown(lanyard);
	let energy = 0;
	for (let index = 1; index < points.length; index++) {
		if (held && index === clipIndex) continue;
		const point = points[index];
		// In the hand the badge must not whirl around the clip.
		const drag = held ? 0.95 : isSlow ? 0.97 : index === badgeIndex ? 0.9955 : 0.992;
		const speedX = (point.x - point.previousX) * drag;
		const speedY = (point.y - point.previousY) * drag;
		point.previousX = point.x;
		point.previousY = point.y;
		point.x += speedX;
		point.y += speedY + gravity * (held ? 3 : 1) * subStep * subStep;
		if (index >= clipIndex && !held && point.x > maxX) point.x -= (point.x - maxX) * edgeSpring;
		energy += speedX * speedX + speedY * speedY;
	}
	return energy;
}

function followHand(lanyard: Lanyard) {
	const { points, held, ropeLength, maxReach } = lanyard;
	if (!held) {
		lanyard.length = Math.max(ropeLength, lanyard.length - (lanyard.length - ropeLength) * rewind * subStep - 0.02);
		return;
	}
	const clip = points[clipIndex];
	const reach = Math.hypot(held.x, held.y);
	const scale = reach > maxReach ? (maxReach + (reach - maxReach) * 0.12) / reach : 1;
	clip.previousX = clip.x;
	clip.previousY = clip.y;
	clip.x += (held.x * scale - clip.x) * 0.28;
	clip.y += (held.y * scale - clip.y) * 0.28;
	lanyard.length = Math.max(ropeLength, Math.hypot(clip.x, clip.y));
}

/** Share of a correction each end takes. The badge is heavier than the strap, and the anchor never moves. */
function weightOf(index: number, isHeld: boolean, isUpperEnd: boolean) {
	if (index === 0 || (isHeld && index === clipIndex)) return 0;
	if (index === clipIndex) return isUpperEnd ? 0.5 : 0.25;
	return index === badgeIndex ? 0.3 : 1;
}

function keepLengths({ points, held, length: strap, badgeHeight }: Lanyard) {
	const segment = strap / (ropePoints - 1);
	for (let index = 0; index < badgeIndex; index++) {
		const upper = points[index];
		const lower = points[index + 1];
		const isBadge = index === clipIndex;
		const length = isBadge ? badgeHeight * 0.8 : segment;
		const dx = lower.x - upper.x;
		const dy = lower.y - upper.y;
		const distance = Math.hypot(dx, dy) || 1;
		// A strap can fold but not stretch.
		if (!isBadge && distance < length) continue;
		const upperWeight = weightOf(index, Boolean(held), true);
		const lowerWeight = weightOf(index + 1, Boolean(held), false);
		if (!(upperWeight + lowerWeight)) continue;
		const correction = (distance - length) / distance / (upperWeight + lowerWeight);
		upper.x += dx * correction * upperWeight;
		upper.y += dy * correction * upperWeight;
		lower.x -= dx * correction * lowerWeight;
		lower.y -= dy * correction * lowerWeight;
	}
}

/** Free while fast. Once slow, the nearest flat side pulls it in. */
function turnBadge(lanyard: Lanyard) {
	const pull = lanyard.held ? 0 : Math.max(0, 1 - Math.abs(lanyard.spin) / 640);
	const friction = lanyard.held ? 6 : 0.55 + 5.4 * pull;
	lanyard.spin += (nearestSide(lanyard.turn) - lanyard.turn) * 62 * pull * subStep - lanyard.spin * friction * subStep;
	lanyard.turn += lanyard.spin * subStep;
}

/** Advances the badge and returns false as soon as nothing moves any more. */
export function stepLanyard(lanyard: Lanyard, seconds: number) {
	let energy = 0;
	for (let count = Math.max(1, Math.round(seconds / subStep)); count > 0; count--) {
		energy += fall(lanyard);
		followHand(lanyard);
		for (let pass = 0; pass < 12; pass++) keepLengths(lanyard);
		turnBadge(lanyard);
	}

	const clip = lanyard.points[clipIndex];
	lanyard.tilt += (clamp((clip.y - clip.previousY) * -5, -20, 20) - lanyard.tilt) * 0.1;

	// Exactly upright there is no force to either side, so it gets a push.
	const badge = lanyard.points[badgeIndex];
	if (!lanyard.held && badge.y < clip.y && Math.abs(badge.x - clip.x) < 0.5) badge.x += 0.5;

	const isTurning = Math.abs(lanyard.spin) > 2 || Math.abs(lanyard.turn - nearestSide(lanyard.turn)) > 0.3;
	const isCalm = energy < 0.0006 && !isTurning && !lanyard.held && isHangingDown(lanyard);
	lanyard.calmFrames = isCalm ? lanyard.calmFrames + 1 : 0;
	return lanyard.calmFrames <= 30;
}

/** The strap as an SVG path. It starts above the anchor so its end is never visible. */
export function strapPath({ points }: Lanyard) {
	const [anchor] = points;
	const clip = points[clipIndex];
	const curves = points.slice(1, clipIndex).map((point, index) => {
		const next = points[index + 2];
		return `Q${point.x.toFixed(1)} ${point.y.toFixed(1)} ${((point.x + next.x) / 2).toFixed(1)} ${((point.y + next.y) / 2).toFixed(1)}`;
	});
	return `M${anchor.x} ${anchor.y - 40}L${anchor.x} ${anchor.y}${curves.join("")}L${clip.x.toFixed(1)} ${clip.y.toFixed(1)}`;
}

/** Where the badge hangs and how far it leans, in radians. */
export function badgePose({ points }: Lanyard) {
	const clip = points[clipIndex];
	const badge = points[badgeIndex];
	return { x: clip.x, y: clip.y, angle: Math.atan2(badge.x - clip.x, badge.y - clip.y) };
}
