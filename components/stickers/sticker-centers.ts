import type { StickerKind } from "@/lib/stickers";

/**
 * Where the eye sees the middle of each drawing (x, y) and its longest side with the white border, in the units of the sprite.
 * Measured from the outlines: the middle of the real bounds, moved a third of the way to the centre of mass.
 */
const centers: Record<StickerKind, [x: number, y: number, size: number]> = {
	hi: [49.7, 49.4, 92],
	tv: [50.0, 50.0, 92],
	face: [50.0, 50.0, 96],
	idea: [49.5, 51.8, 92],
	play: [50.0, 50.0, 88],
	cursor: [52.2, 44.0, 82],
	www: [50.0, 50.0, 98],
	bug: [50.0, 51.9, 86],
	works: [50.0, 50.0, 100],
	heart: [50.0, 49.0, 92],
	one: [50.0, 49.4, 84],
	noah: [50.2, 46.7, 104],
	smile: [51.6, 48.8, 101],
	shades: [49.9, 49.3, 100],
	robot: [49.9, 49.1, 98],
	plug: [50.0, 50.6, 94],
	explorer: [50.0, 50.0, 96],
	deck: [50.0, 50.0, 92],
	channels: [50.0, 50.0, 96],
	stories: [50.0, 51.3, 92],
	duck: [47.8, 52.7, 97],
	arcade: [50.0, 53.1, 94],
	lost: [50.5, 54.4, 95],
	raccoon: [50.0, 50.7, 99],
	cv: [50.0, 47.3, 104],
	coffee: [54.0, 51.4, 90],
	star: [52, 48, 97],
	booked: [50.0, 50.0, 97],
	gold: [50.1, 50.4, 101],
	bike: [50.0, 50.0, 96],
	laptop: [50.0, 51.0, 100],
	moon: [48.5, 51.5, 96],
	bulb: [50.0, 48.5, 96],
	magnifier: [49.0, 49.0, 96],
	letter: [50.0, 51.0, 96],
	cactus: [50.0, 52.0, 94],
};

/** Puts the drawing in the middle of a box and makes it as large as the box allows. The sprite is 110 units wide with its middle at 50. */
export function fitSticker(kind: StickerKind, box: number) {
	const [x, y, size] = centers[kind];
	const scale = box / size;
	return { "--sticker-size": `${(110 * scale).toFixed(1)}px`, transform: `translate(${((50 - x) * scale).toFixed(1)}px, ${((50 - y) * scale).toFixed(1)}px)` } as React.CSSProperties;
}
