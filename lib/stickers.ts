export const stickerNames = {
	hi: "Hi",
	tv: "TV",
	face: "Daniel",
	idea: "Ideas",
	play: "Play",
	cursor: "Cursor",
	www: "www",
	heart: "Heart",
	duck: "Duck",
	noah: "Noah",
	smile: "Big smile",
	shades: "Shades",
	robot: "Robot",
	plug: "Plug",
	works: "It works",
	explorer: "Compass",
	bug: "Ladybird",
	deck: "Stream deck",
	arcade: "Arcade",
	lost: "404",
	raccoon: "Raccoon",
	cv: "CV",
	coffee: "Coffee",
	channels: "Remote",
	stories: "Book",
	one: "Receipt",
	star: "Shooting star",
	booked: "Full week",
	bike: "Bike",
	laptop: "Laptop",
	moon: "Moon",
	bulb: "Light bulb",
	magnifier: "Magnifier",
	letter: "Letter",
	cactus: "Cactus",
	gold: "Logo",
} as const;

export type StickerKind = keyof typeof stickerNames;
export const stickerKinds = Object.keys(stickerNames) as StickerKind[];

export type PlacedSticker = {
	id: string;
	/** Page the sticker belongs to. */
	path: string;
	/** Value of the data-sticker-host element it sticks to. */
	host: string;
	kind: StickerKind;
	/** Centre of the sticker in percent of its host, so it keeps its place at every width. */
	x: number;
	y: number;
	rotation: number;
};

export const throwStickersEvent = "tdc:throw-stickers";
export const maxStickers = 40;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function pointInHost(host: { left: number; top: number; width: number; height: number }, clientX: number, clientY: number) {
	return {
		x: clamp(((clientX - host.left) / host.width) * 100, 1, 99),
		y: clamp(((clientY - host.top) / host.height) * 100, 0, 100),
	};
}

function isSticker(value: unknown): value is PlacedSticker {
	if (typeof value !== "object" || value === null) return false;
	const sticker = value as Record<string, unknown>;
	const hasTexts = ["id", "path", "host"].every((key) => typeof sticker[key] === "string");
	const hasNumbers = ["x", "y", "rotation"].every((key) => Number.isFinite(sticker[key]));
	return hasTexts && hasNumbers && stickerKinds.includes(sticker.kind as StickerKind);
}

/** An older version placed two stickers by itself. Only what the visitor stuck on counts. */
const isAutomatic = ({ id }: PlacedSticker) => id.startsWith("starter-");

export function parseStickers(saved: string | null): PlacedSticker[] {
	try {
		const list: unknown = JSON.parse(saved ?? "[]");
		return Array.isArray(list) ? list.filter(isSticker).filter((sticker) => !isAutomatic(sticker)) : [];
	} catch {
		return [];
	}
}

export const addSticker = (list: PlacedSticker[], sticker: PlacedSticker) => (list.length < maxStickers ? [...list, sticker] : list);

export const removeSticker = (list: PlacedSticker[], id: string) => list.filter((sticker) => sticker.id !== id);

export const moveSticker = (list: PlacedSticker[], id: string, place: Pick<PlacedSticker, "host" | "x" | "y">) =>
	list.map((sticker) => (sticker.id === id ? { ...sticker, ...place } : sticker));
