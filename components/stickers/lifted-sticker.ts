import { prefersReducedMotion, startTask } from "@/lib/animation-loop";
import styles from "./stickers.module.css";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
/** In the hand one corner hangs down. */
const peelInHand = 1.42;
/** The same as in the CSS. */
const liftedShadow = "drop-shadow(0 14px 9px rgb(0 0 0 / 0.35))";
/** On the way to the shredder, then through it. */
export const approachTime = 200;
export const shredTime = 620;

const findFace = (element: HTMLElement) => element.querySelector<HTMLElement>("[data-sticker-face]")!;
/** TypeScript does not know registered CSS variables as something to animate. */
const animateFold = (face: HTMLElement, frames: Array<Record<string, number | string>>, duration: number) => face.animate(frames as Keyframe[], { duration });

export type StickerPose = { x: number; y: number; rotation: number; scale: number; peel: number; curl: number };

/** Every sticker from the sheet gets its angle when it is picked up, and keeps it. */
export const pickAngle = () => Math.round(Math.random() * 24 - 12);

/** A copy of the sticker that hangs from the pointer above the page. It only comes up: larger, with a shadow. The fold stays for the moment it is stuck on. */
export function liftSticker(source: HTMLElement, start: { x: number; y: number; rotation: number }, angle = start.rotation) {
	const face = findFace(source);
	const element = face.cloneNode(true) as HTMLElement;
	// The hanging corner is there already when a mouse is over it. A finger gets it on the way up.
	element.style.setProperty("--peel", getComputedStyle(face).getPropertyValue("--peel"));
	element.className = `${styles.sticker} ${styles.lifted}`;
	document.body.append(element);
	const isCalm = prefersReducedMotion();
	const pose = { ...start, scale: isCalm ? 1.1 : face.offsetWidth / element.offsetWidth };
	element.getBoundingClientRect();
	element.style.setProperty("--peel", String(peelInHand));
	element.dataset.up = "true";

	const target = { x: start.x, y: start.y };
	let isFalling = false;
	const follow = () => {
		const distance = target.x - pose.x;
		pose.x += distance * 0.5;
		pose.y += (target.y - pose.y) * 0.5;
		pose.rotation += (clamp(distance * 0.5, -22, 22) + angle - pose.rotation) * 0.16;
		pose.scale += (1.1 - pose.scale) * 0.3;
		element.style.transform = `translate3d(${pose.x.toFixed(1)}px, ${pose.y.toFixed(1)}px, 0) rotate(${pose.rotation.toFixed(1)}deg) scale(${pose.scale.toFixed(3)})`;
		const isThere = Math.abs(distance) + Math.abs(target.y - pose.y) + Math.abs(1.1 - pose.scale) * 100 + Math.abs(angle - pose.rotation) < 0.2;
		return element.isConnected && !isThere && !isFalling;
	};
	follow();
	startTask(follow);

	return {
		target,
		angle,
		/** Exactly what is on the screen now. Sticking it on starts from here. */
		readPose(): StickerPose {
			const style = getComputedStyle(element);
			return { ...pose, peel: Number(style.getPropertyValue("--peel")), curl: Number(style.getPropertyValue("--curl")) };
		},
		moveTo(x: number, y: number) {
			target.x = x;
			target.y = y;
			startTask(follow);
		},
		/** Upright over the slot, then down through it. Everything below the slot is cut off. */
		shred(slot: { x: number; y: number; width: number }) {
			if (prefersReducedMotion()) return element.remove();
			isFalling = true;
			const curtain = document.createElement("div");
			curtain.className = styles.curtain;
			curtain.style.clipPath = `inset(-50vh -50vw ${window.innerHeight - slot.y}px)`;
			document.body.append(curtain);
			curtain.append(element);
			element.style.setProperty("--peel", "2");
			delete element.dataset.up;
			const size = slot.width / element.offsetWidth;
			const half = slot.width / 2;
			const at = (y: number, x = 0) => `translate3d(${slot.x + x}px, ${y}px, 0) rotate(0deg) scale(${size})`;
			const total = approachTime + shredTime;
			const steps = 12;
			element.animate(
				[
					{ transform: element.style.transform, easing: "ease-out" },
					// The motor pulls it in with small jerks from side to side.
					...Array.from({ length: steps + 1 }, (_, step) => ({
						transform: at(slot.y - half + (step / steps) * slot.width * 1.06, step % steps ? (step % 2 ? 1 : -1) : 0),
						offset: (approachTime + (step / steps) * shredTime) / total,
					})),
				],
				{ duration: total, fill: "forwards" },
			).onfinish = () => curtain.remove();
		},
		drop() {
			if (!isFalling) element.remove();
		},
	};
}

export type LiftedSticker = ReturnType<typeof liftSticker>;

/** One corner goes down and is pressed on. Then the rest, still bent away from the page, flaps over and lands with a slap. */
export function stickDown(element: HTMLElement, from: StickerPose) {
	// The pointer is still on it. The corner only lifts again when somebody comes back.
	element.dataset.landed = "true";
	element.addEventListener("pointerleave", () => delete element.dataset.landed, { once: true });
	if (prefersReducedMotion()) return;
	const box = element.getBoundingClientRect();
	const offset = `${from.x - box.left - box.width / 2}px ${from.y - box.top - box.height / 2}px`;
	const angle = element.style.rotate;
	const duration = 640;
	animateFold(
		findFace(element),
		[
			{ "--peel": from.peel, "--curl": from.curl, easing: "ease-in-out" },
			{ "--peel": 0.74, "--curl": 0.6, offset: 0.2, easing: "ease-in-out" },
			{ "--peel": 0.82, "--curl": 0.4, offset: 0.4, easing: "cubic-bezier(.5, 0, .8, .5)" },
			{ "--peel": 2, "--curl": 0.7, offset: 0.84 },
			{ "--peel": 2, "--curl": 0.85 },
		],
		duration,
	);
	findFace(element).animate([{ filter: liftedShadow }, { filter: "drop-shadow(0 0 0 rgb(0 0 0 / 0))" }], { duration: duration * 0.4 });
	element.animate(
		[
			{ translate: offset, rotate: `${from.rotation}deg`, scale: from.scale, easing: "ease-in-out" },
			{ translate: "0px 0px", rotate: angle, scale: 0.98, offset: 0.2, easing: "ease-out" },
			{ translate: "0px 0px", rotate: angle, scale: 1.03, offset: 0.4 },
			{ translate: "0px 0px", rotate: angle, scale: 1.03, offset: 0.78, easing: "ease-in" },
			{ translate: "0px 0px", rotate: angle, scale: 0.94, offset: 0.88, easing: "ease-out" },
			{ translate: "0px 0px", rotate: angle, scale: 1 },
		],
		{ duration },
	);
}

/** The same way back: it is pulled off corner by corner and flutters away. */
export async function peelAway(element: HTMLElement) {
	if (prefersReducedMotion()) return;
	animateFold(
		findFace(element),
		[
			{ "--peel": 2, "--curl": 0.7, easing: "cubic-bezier(.4, 0, .6, 1)" },
			{ "--peel": 0.12, "--curl": 0.6, offset: 0.6 },
			{ "--peel": 0.12, "--curl": 0.85 },
		],
		700,
	);
	const flight = element.animate(
		[
			{ transform: "none", opacity: 1 },
			{ transform: "none", opacity: 1, offset: 0.55, easing: "ease-in" },
			{ transform: "translate(-30px, 50px) rotate(-40deg) scale(0.8)", opacity: 0 },
		],
		{ duration: 700, fill: "forwards" },
	);
	await flight.finished.catch(() => undefined);
}
