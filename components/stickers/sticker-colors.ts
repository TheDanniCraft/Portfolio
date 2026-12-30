import { dominantColors, type WeightedColor } from "@/lib/sticker-confetti";
import type { StickerKind } from "@/lib/stickers";

const sampleSize = 48;
const known = new Map<StickerKind, Promise<WeightedColor[]>>();

const toDataUrl = async (url: string) => {
	const blob = await (await fetch(url)).blob();
	return new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = reject;
		reader.readAsDataURL(blob);
	});
};

/** Draws the sticker from the sprite once, very small, and looks at the pixels. */
async function readColors(kind: StickerKind) {
	const drawing = document.getElementById(`sticker-front-${kind}`)!.cloneNode(true) as Element;
	// The first path is the white border every sticker has.
	drawing.firstElementChild?.remove();
	// A drawing used as a picture can't load anything or see the variables of the page.
	for (const image of drawing.querySelectorAll("image")) image.setAttribute("href", await toDataUrl(image.getAttribute("href")!));
	const root = getComputedStyle(document.documentElement);
	const content = [...drawing.childNodes]
		.map((node) => new XMLSerializer().serializeToString(node))
		.join("")
		.replace(/var\((--[\w-]+)\)/g, (_, name: string) => root.getPropertyValue(name).trim().replaceAll('"', "'"));
	const picture = new Image();
	picture.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${sampleSize}" height="${sampleSize}" viewBox="${drawing.getAttribute("viewBox")}">${content}</svg>`)}`;
	await picture.decode();
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = sampleSize;
	const context = canvas.getContext("2d", { willReadFrequently: true })!;
	context.drawImage(picture, 0, 0, sampleSize, sampleSize);
	return dominantColors(context.getImageData(0, 0, sampleSize, sampleSize).data);
}

/** Asked for when a sticker is picked up, so the answer is there when it reaches the shredder. */
export function stickerColors(kind: StickerKind) {
	let colors = known.get(kind);
	if (!colors) {
		colors = readColors(kind).catch(() => {
			known.delete(kind);
			return [];
		});
		known.set(kind, colors);
	}
	return colors;
}
