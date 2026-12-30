export type SketchKind = "bar" | "text" | "image" | "card";

const round = (value: number) => Math.round(value * 10) / 10;

/** Random numbers that come out the same for the same seed, so a sketch never changes its lines. */
function wobble(seed: number) {
	let state = seed * 7919 + 1;
	return (amount: number) => {
		state = (state * 16807) % 2147483647;
		return (state / 2147483647 - 0.5) * amount;
	};
}

function createPen(seed: number) {
	const shake = wobble(seed);

	const line = (x1: number, y1: number, x2: number, y2: number, looseness = 4) => {
		const points = [x1 + shake(looseness), y1 + shake(looseness), (x1 + x2) / 2 + shake(looseness * 2.2), (y1 + y2) / 2 + shake(looseness * 2.2), x2 + shake(looseness), y2 + shake(looseness)].map(round);
		return `M${points[0]},${points[1]}Q${points[2]},${points[3]} ${points[4]},${points[5]}`;
	};

	// Drawn twice, the way a pen goes around a box on paper.
	const box = (x: number, y: number, width: number, height: number) =>
		[0, 1].map(() => line(x, y, x + width, y) + line(x + width, y, x + width, y + height) + line(x + width, y + height, x, y + height) + line(x, y + height, x, y)).join("");

	const circle = (x: number, y: number, radius: number) => {
		const points = Array.from({ length: 27 }, (_, index) => {
			const angle = (index / 12) * Math.PI;
			const reach = radius * (1 + shake(0.05)) + index * 0.12;
			return `${round(x + reach * Math.cos(angle))},${round(y + reach * Math.sin(angle))}`;
		});
		return `M${points.join("L")}`;
	};

	const wave = (x: number, y: number, width: number) => `M${x},${round(y)}` + Array.from({ length: Math.ceil(width / 12) }, () => `q3,${round(-6 + shake(5))} 6,0t6,0`).join("");

	return { line, box, circle, wave };
}

/** Pen strokes for one part of the first sketch. `line` is dark ink, `mark` is the red pen. */
export function sketchLines(kind: SketchKind, width: number, height: number, seed: number) {
	const { line, box, circle, wave } = createPen(seed);

	if (kind === "bar") return { line: line(0, height, width, height, 5) + line(0, height, width, height, 5), mark: "" };
	if (kind === "text") return { line: wave(4, height * 0.94, width * 0.8), mark: "" };
	if (kind === "card") return { line: box(0, 0, width, height), mark: "" };

	const radius = Math.min(width, height) * 0.42;
	const x = width / 2;
	const y = height / 2;
	const at = (dx: number, dy: number) => `${round(x + radius * dx)},${round(y + radius * dy)}`;
	const fish = `M${at(-0.5, 0.1)}Q${at(-0.1, -0.42)} ${at(0.3, -0.16)}L${at(0.52, -0.42)}L${at(0.5, 0.08)}L${at(0.3, -0.12)}Q${at(0, 0.34)} ${at(-0.5, 0.12)}`;
	const lemon = { x: x + radius * 0.2, y: y + radius * 0.36, radius: radius * 0.2 };

	return {
		line: box(width * 0.04, height * 0.04, width * 0.92, height * 0.92) + circle(x, y, radius) + circle(x, y, radius * 0.72) + fish,
		mark:
			circle(lemon.x, lemon.y, lemon.radius) +
			line(lemon.x - lemon.radius * 0.9, lemon.y, lemon.x + lemon.radius * 0.9, lemon.y) +
			line(lemon.x, lemon.y - lemon.radius * 0.9, lemon.x, lemon.y + lemon.radius * 0.9),
	};
}

/** One path for each line the pen draws without being lifted. */
export const penStrokes = (path: string) => path.split(/(?=M)/).filter(Boolean);
