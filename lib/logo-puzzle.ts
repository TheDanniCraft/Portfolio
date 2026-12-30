export type LogoPart = {
	id: string;
	name: string;
	/** Place in the finished figure, in units of a 10 by 16 grid. */
	x: number;
	y: number;
	width: number;
	height: number;
};

/** Offset from the right place in the figure. Zero everywhere means the part is home. */
export type Pose = { x: number; y: number; rotation: number };

export type Yard = {
	width: number;
	height: number;
	/** Pixels per grid unit. */
	unit: number;
	/** Centre of the figure as a share of the yard width. */
	slotCenterX: number;
	/** The phone layout, where the parts lie around the figure instead of beside it. */
	isCompact: boolean;
};

export const figureWidth = 10;
export const figureHeight = 16;
export const floorInset = 34;

export const logoParts: LogoPart[] = [
	{ id: "case", name: "Left side of the screen", x: 0, y: 0, width: 4, height: 8 },
	{ id: "frame", name: "Bottom of the screen", x: 4, y: 6, width: 6, height: 2 },
	{ id: "bar-1", name: "First bar", x: 4, y: 0, width: 1, height: 6 },
	{ id: "bar-2", name: "Second bar", x: 5, y: 0, width: 1, height: 6 },
	{ id: "bar-3", name: "Third bar", x: 6, y: 0, width: 1, height: 6 },
	{ id: "bar-4", name: "Fourth bar", x: 7, y: 0, width: 1, height: 6 },
	{ id: "bar-5", name: "Fifth bar", x: 8, y: 0, width: 1, height: 6 },
	{ id: "bar-6", name: "Sixth bar", x: 9, y: 0, width: 1, height: 6 },
	{ id: "shoulders", name: "Shoulders", x: 0, y: 8, width: 10, height: 3 },
	{ id: "arm-left", name: "Left arm", x: 0, y: 11, width: 3, height: 5 },
	{ id: "torso", name: "Body", x: 3, y: 11, width: 4, height: 5 },
	{ id: "arm-right", name: "Right arm", x: 7, y: 11, width: 3, height: 5 },
];

/** Where each part lies: share of the yard width, units above the floor, rotation. */
type Resting = [centerX: number, lift: number, rotation: number];

const restingWide: Record<string, Resting> = {
	case: [0.04, 0, 90],
	frame: [0.24, 0, 0],
	"bar-1": [0.23, 2, 90],
	"bar-2": [0.33, 0, 90],
	"bar-3": [0.345, 1, 84],
	"bar-4": [0.46, 0, 90],
	"bar-5": [0.475, 1, 96],
	"bar-6": [0.235, 3, 94],
	shoulders: [0.5, 2, 0],
	"arm-left": [0.36, 2, -90],
	torso: [0.9, 0, 0],
	"arm-right": [0.93, 5, 90],
};

const restingCompact: Record<string, Resting> = {
	case: [0.12, 0, 0],
	frame: [0.8, 0, 0],
	"bar-1": [0.13, 8, 90],
	"bar-2": [0.86, 2, 90],
	"bar-3": [0.5, 0, 90],
	"bar-4": [0.32, 0, 90],
	"bar-5": [0.36, 1, 82],
	"bar-6": [0.8, 3, 98],
	shoulders: [0.55, 1, 0],
	"arm-left": [0.88, 4.2, -90],
	torso: [0.17, 9, 0],
	"arm-right": [0.9, 7.6, 90],
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function homeCenter(part: LogoPart, { width, height, unit, slotCenterX }: Yard) {
	return {
		x: slotCenterX * width + (part.x + part.width / 2 - figureWidth / 2) * unit,
		y: height - floorInset - (figureHeight - part.y - part.height / 2) * unit,
	};
}

/** Half the size of the upright box around a rotated part. */
export function halfSize(part: LogoPart, rotation: number, unit: number) {
	const angle = (rotation * Math.PI) / 180;
	const cos = Math.abs(Math.cos(angle));
	const sin = Math.abs(Math.sin(angle));
	return { x: ((part.width * cos + part.height * sin) * unit) / 2, y: ((part.height * cos + part.width * sin) * unit) / 2 };
}

export function boundsOf(part: LogoPart, pose: Pose, yard: Yard) {
	const home = homeCenter(part, yard);
	const half = halfSize(part, pose.rotation, yard.unit);
	return { left: home.x + pose.x - half.x, right: home.x + pose.x + half.x, top: home.y + pose.y - half.y, bottom: home.y + pose.y + half.y };
}

/** Keeps a part between the walls and off the floor, whatever its rotation. */
export function limitsFor(part: LogoPart, rotation: number, yard: Yard) {
	const home = homeCenter(part, yard);
	const half = halfSize(part, rotation, yard.unit);
	return { minX: half.x + 6 - home.x, maxX: yard.width - half.x - 6 - home.x, floorY: yard.height - floorInset - half.y - home.y };
}

export function restingPose(part: LogoPart, yard: Yard): Pose {
	const [centerX, lift, rotation] = (yard.isCompact ? restingCompact : restingWide)[part.id];
	const { minX, maxX, floorY } = limitsFor(part, rotation, yard);
	return { x: clamp(centerX * yard.width - homeCenter(part, yard).x, minX, maxX), y: floorY - lift * yard.unit, rotation };
}

const easeInOut = (value: number) => (value < 0.5 ? 2 * value * value : 1 - (2 - 2 * value) ** 2 / 2);

/** The way from the finished figure to the floor. It drops first and slides after, so it passes below the text. */
export function tumblePose(rest: Pose, progress: number): Pose {
	const time = clamp(progress, 0, 1);
	const drop = Math.min(1, time / 0.4);
	const slide = easeInOut(time);
	return { x: rest.x * slide, y: rest.y * drop * drop, rotation: rest.rotation * slide };
}

/** Close enough that letting go puts the part in place. */
export const isNearSlot = (pose: Pose, unit: number) => Math.hypot(pose.x, pose.y) < Math.max(38, unit * 2.4);
