import { clamp } from "./pinned-scroll";

export type SensorRange = "hour" | "day" | "week";

export const readingLimits = { min: 14, max: 30 };

/** Invented temperatures of a greenhouse. Made of waves, so the server and the browser draw the same line. */
const shapes: Record<SensorRange, (part: number) => number> = {
	hour: (part) => 21 + Math.sin(part * 5) * 1.1 + Math.sin(part * 17) * 0.5,
	day: (part) => 21 - Math.cos(part * Math.PI * 2) * 5 + Math.sin(part * 23) * 0.7,
	week: (part) => 20.5 - Math.cos(part * Math.PI * 14) * 3.2 + Math.sin(part * 6) * 2.4,
};

const samples = 49;

export function sensorSeries(range: SensorRange) {
	return Array.from({ length: samples }, (_, index) => Math.round(clamp(shapes[range](index / (samples - 1)), readingLimits.min, readingLimits.max) * 10) / 10);
}

/** The next live value: a small step that is drawn back towards the middle. */
export function nextReading(value: number, tick: number) {
	const step = Math.sin(tick * 1.7) * 0.26 + Math.sin(tick * 0.6 + 1) * 0.14 + (21.4 - value) * 0.05;
	return Math.round(clamp(value + clamp(step, -0.45, 0.45), readingLimits.min, readingLimits.max) * 10) / 10;
}

export function linePoints(values: number[], width: number, height: number) {
	const span = readingLimits.max - readingLimits.min;
	return values.map((value, index) => ({ x: (index / (values.length - 1)) * width, y: height - ((value - readingLimits.min) / span) * height }));
}
