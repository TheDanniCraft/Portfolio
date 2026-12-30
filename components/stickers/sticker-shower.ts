import { getOwnStickers, unlock } from "@/components/stickers/sticker-store";
import { prefersReducedMotion } from "@/lib/animation-loop";
import { bringsStar, findCaught, landsByItself } from "@/lib/sticker-catch";
import { burstSize } from "@/lib/sticker-confetti";
import type { StickerKind } from "@/lib/stickers";
import styles from "./stickers.module.css";

const svgNamespace = "http://www.w3.org/2000/svg";
const between = (min: number, max: number) => min + Math.random() * (max - min);

type Flying = { kind: StickerKind; size: number; element: HTMLElement; flight: Animation };
const inAir = new Set<Flying>();
let throwsWithoutStar = 0;
let throwsWithoutPointer = 0;

function createFlyingSticker(kind: StickerKind, size: number) {
	const element = document.createElement("div");
	element.className = styles.flying;
	element.style.width = element.style.height = `${size}px`;
	const drawing = document.createElementNS(svgNamespace, "svg");
	const use = document.createElementNS(svgNamespace, "use");
	use.setAttribute("href", `#sticker-front-${kind}`);
	drawing.append(use);
	element.append(drawing);
	return element;
}

/** All bursts share one layer. It is there as long as something flies. */
function openShower() {
	const open = document.querySelector<HTMLElement>(`.${styles.shower}`);
	if (open) return open;
	const shower = document.createElement("div");
	shower.className = styles.shower;
	shower.setAttribute("aria-hidden", "true");
	document.body.append(shower);
	return shower;
}

function land(sticker: Flying) {
	const shower = sticker.element.parentElement;
	inAir.delete(sticker);
	sticker.element.remove();
	if (!shower?.childElementCount) shower?.remove();
}

/** Up from the bottom edge and down again. */
function launch(shower: HTMLElement, kind: StickerKind, { size, seconds, isSpecial = false }: { size: number; seconds: number; isSpecial?: boolean }) {
	const { innerWidth: width, innerHeight: height } = window;
	const element = createFlyingSticker(kind, size);
	if (isSpecial) element.dataset.special = "true";
	shower.append(element);
	const x = (isSpecial ? between(0.2, 0.8) : Math.random()) * width - size / 2;
	const below = height + size;
	const top = height * (1 - between(isSpecial ? 0.6 : 0.35, 0.85));
	const drift = between(-130, 130);
	const turn = isSpecial ? between(-40, 40) : between(-180, 180);
	const flight = element.animate(
		[
			{ transform: `translate3d(${x}px, ${below}px, 0) rotate(0deg)`, easing: "cubic-bezier(.15,.7,.4,1)" },
			{ transform: `translate3d(${x + drift / 2}px, ${top}px, 0) rotate(${turn}deg)`, offset: 0.42, easing: "cubic-bezier(.55,0,.85,.4)" },
			{ transform: `translate3d(${x + drift}px, ${below}px, 0) rotate(${turn * 2}deg)` },
		],
		{ duration: seconds * 1000, delay: between(0, 260), fill: "both" },
	);
	const sticker = { kind, size, element, flight };
	inAir.add(sticker);
	flight.onfinish = () => land(sticker);
}

export const isAnythingInAir = () => inAir.size > 0;

const placesInAir = () =>
	[...inAir].map((sticker) => {
		const box = sticker.element.getBoundingClientRect();
		return { sticker, size: sticker.size, x: box.left + box.width / 2, y: box.top + box.height / 2 };
	});

export const isAboveFlying = (pointer: { x: number; y: number }) => findCaught(placesInAir(), pointer, 0) !== null;

/** Takes the sticker below the pointer out of the air. */
export function catchFlying(pointer: { x: number; y: number }, slop: number) {
	const caught = findCaught(placesInAir(), pointer, slop);
	if (!caught) return null;
	const { sticker, x, y, size } = caught;
	sticker.flight.onfinish = null;
	land(sticker);
	return { kind: sticker.kind, x, y, size };
}

/** The visitor's own stickers fly up from the bottom edge and fall down again. Every call adds some, until the air is full. */
export function throwStickers() {
	const isCalm = prefersReducedMotion();
	// Keyboards and visitors without motion have nothing to catch, so the special one finds them.
	if ((isCalm || document.activeElement?.matches(":focus-visible")) && landsByItself(++throwsWithoutPointer)) unlock("catcher");
	if (isCalm) return;
	const shower = openShower();
	const kinds = getOwnStickers();
	const first = Math.floor(Math.random() * kinds.length);
	for (let index = 0, count = burstSize(shower.childElementCount, window.innerWidth); index < count; index++) launch(shower, kinds[(first + index) % kinds.length], { size: between(48, 104), seconds: between(1.7, 2.6) });

	// Only until it is caught. After that it is one of the visitor's own.
	if (kinds.includes("star") || [...inAir].some(({ kind }) => kind === "star")) return;
	const hasStar = bringsStar(throwsWithoutStar, Math.random());
	throwsWithoutStar = hasStar ? 0 : throwsWithoutStar + 1;
	if (hasStar) launch(shower, "star", { size: 108, seconds: 3.2, isSpecial: true });
}
