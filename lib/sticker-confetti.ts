export type WeightedColor = { color: string; weight: number };

const maxColors = 6;
/** Shades closer than this look the same on a small piece of paper. */
const sameShade = 44;

/** The main colours of a drawing by area. Expects RGBA pixels like the ones from a canvas. */
export function dominantColors(pixels: Uint8ClampedArray): WeightedColor[] {
	const buckets = new Map<number, { count: number; r: number; g: number; b: number }>();
	let total = 0;
	for (let index = 0; index < pixels.length; index += 4) {
		if (pixels[index + 3] < 200) continue;
		const [r, g, b] = [pixels[index], pixels[index + 1], pixels[index + 2]];
		const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
		const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
		bucket.count++;
		bucket.r += r;
		bucket.g += g;
		bucket.b += b;
		buckets.set(key, bucket);
		total++;
	}

	const shades: Array<{ count: number; r: number; g: number; b: number }> = [];
	for (const { count, r, g, b } of [...buckets.values()].toSorted((one, other) => other.count - one.count)) {
		const color = { r: r / count, g: g / count, b: b / count };
		const similar = shades.find((shade) => Math.hypot(shade.r - color.r, shade.g - color.g, shade.b - color.b) < sameShade);
		if (similar) similar.count += count;
		else shades.push({ count, ...color });
	}
	return shades
		.filter(({ count }) => count / total > 0.02)
		.toSorted((one, other) => other.count - one.count)
		.slice(0, maxColors)
		.map(({ count, r, g, b }) => ({ color: `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`, weight: count / total }));
}

/** chance goes from 0 to 1. Large areas come up more often. */
export function pickWeighted(colors: WeightedColor[], chance: number) {
	let rest = chance * colors.reduce((sum, { weight }) => sum + weight, 0);
	return (colors.find(({ weight }) => (rest -= weight) < 0) ?? colors[colors.length - 1]).color;
}

/** How many stickers one press may add to the ones already in the air. */
export function burstSize(inAir: number, screenWidth: number) {
	const { burst, max } = screenWidth < 768 ? { burst: 12, max: 36 } : { burst: 24, max: 84 };
	return Math.max(0, Math.min(burst, max - inAir));
}
