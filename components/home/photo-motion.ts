import { prefersReducedMotion, startTask, stopTask, type FrameTask } from "@/lib/animation-loop";
import { arrowStep, listenForDrag } from "@/lib/drag";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const photosIn = (list: HTMLElement) => [...list.querySelectorAll<HTMLElement>("[data-photo]")].filter((photo) => photo.offsetParent);

/** Resolves once every picture can be painted, or after a moment on a slow line. */
export function whenLoaded(list: HTMLElement) {
	const pictures = photosIn(list).map((photo) => photo.querySelector("img")!.decode().catch(() => undefined));
	return Promise.race([Promise.all(pictures), wait(4000)]);
}

/** Distance that takes a card completely out of the window, whatever its place. */
function wayOut(photo: HTMLElement) {
	const box = photo.getBoundingClientRect();
	const viewport = document.documentElement.clientWidth;
	const goesLeft = box.left + box.width / 2 < viewport / 2;
	return goesLeft ? -box.right - 60 : viewport - box.left + 60;
}

/** The cards slide out to the nearest side. Only the individual transforms move, so nothing on the page shifts. */
export async function dealOut(list: HTMLElement) {
	const slides = photosIn(list).map((photo) => ({ photo, distance: wayOut(photo) }));
	const moves = slides.map(({ photo, distance }, index) =>
		photo.animate([{ translate: "0 0", rotate: "0deg" }, { translate: `${distance}px 30px`, rotate: `${Math.sign(distance) * 22}deg` }], {
			duration: 420,
			delay: index * 35,
			easing: "cubic-bezier(.5, 0, .85, .5)",
			fill: "both",
		}),
	);
	await Promise.allSettled(moves.map((move) => move.finished));
}

/** Cards arrive from outside the window, or fan out from a pile in the middle for the first hand. */
export function dealIn(list: HTMLElement, from: "sides" | "middle") {
	const board = list.getBoundingClientRect();
	const starts = photosIn(list).map((photo) => {
		if (from === "sides") return { photo, x: wayOut(photo), y: 80 };
		const box = photo.getBoundingClientRect();
		return { photo, x: board.left + board.width / 2 - box.left - box.width / 2, y: board.top + board.height / 2 - box.top - box.height / 2 };
	});
	starts.forEach(({ photo, x, y }, index) => {
		const tilt = from === "sides" ? Math.sign(x) * 26 : (index - 2) * 5;
		photo.animate([{ translate: `${x}px ${y}px`, rotate: `${tilt}deg` }, { translate: "0 0", rotate: "0deg" }], {
			duration: 760,
			delay: index * 60,
			easing: "cubic-bezier(.16, .9, .3, 1)",
			fill: "backwards",
		});
	});
}

let topLayer = 5;

function makeMovable(photo: HTMLElement) {
	const seat = photo.parentElement!;
	const board = seat.parentElement!;
	const pose = { x: 0, y: 0, tilt: 0, scale: 1 };
	const start = { x: 0, y: 0 };
	let speed = { x: 0, y: 0 };
	let isHeld = false;
	let wantedTilt = 0;

	const draw = () => {
		photo.style.transform = `translate3d(${pose.x.toFixed(1)}px, ${pose.y.toFixed(1)}px, 0) rotate(${pose.tilt.toFixed(2)}deg) scale(${pose.scale.toFixed(3)})`;
	};
	const raise = () => (seat.style.zIndex = String(++topLayer));

	/** A card may hang over the edge, but there is always enough of it left to get hold of. */
	const limits = () => {
		const { offsetWidth: width, offsetHeight: height } = photo;
		const table = board.getBoundingClientRect();
		const place = seat.getBoundingClientRect();
		const left = place.left - table.left;
		const top = place.top - table.top;
		return { minX: -left - width * 0.12, maxX: table.width - left - width * 0.88, minY: -top - height * 0.1, maxY: table.height - top - height * 0.88 };
	};

	const lift: FrameTask = () => {
		pose.scale += (1.05 - pose.scale) * 0.2;
		pose.tilt += (wantedTilt - pose.tilt) * 0.3;
		draw();
		return isHeld;
	};

	let area = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
	const settle: FrameTask = (seconds) => {
		speed = { x: speed.x * 0.93, y: speed.y * 0.93 };
		pose.x += speed.x * seconds;
		pose.y += speed.y * seconds;
		pose.scale += (1 - pose.scale) * 0.2;
		const pullX = clamp(pose.x, area.minX, area.maxX) - pose.x;
		const pullY = clamp(pose.y, area.minY, area.maxY) - pose.y;
		pose.x += pullX * 0.16;
		pose.y += pullY * 0.16;
		if (pullX) speed.x *= 0.7;
		if (pullY) speed.y *= 0.7;
		draw();
		return Math.abs(speed.x) + Math.abs(speed.y) > 4 || Math.abs(pullX) + Math.abs(pullY) > 0.5 || pose.scale > 1.001;
	};

	const stopDrag = listenForDrag(photo, {
		onStart() {
			stopTask(settle);
			start.x = pose.x;
			start.y = pose.y;
			wantedTilt = pose.tilt;
			isHeld = true;
			raise();
			startTask(lift);
		},
		onMove(deltaX, deltaY) {
			const x = start.x + deltaX;
			wantedTilt = clamp(wantedTilt + (x - pose.x) * 0.035, -14, 14);
			pose.x = x;
			pose.y = start.y + deltaY;
		},
		onEnd({ speedX, speedY, isCancelled }) {
			isHeld = false;
			stopTask(lift);
			speed = prefersReducedMotion() ? { x: 0, y: 0 } : { x: speedX, y: speedY };
			// Somebody only wanted to scroll, so the card goes back to where it was.
			area = isCancelled ? { minX: start.x, maxX: start.x, minY: start.y, maxY: start.y } : limits();
			startTask(settle);
		},
	});

	const moveByKey = (event: KeyboardEvent) => {
		const step = arrowStep(event.key, 24);
		if (!step) return;
		event.preventDefault();
		area = limits();
		pose.x = clamp(pose.x + step.x, area.minX, area.maxX);
		pose.y = clamp(pose.y + step.y, area.minY, area.maxY);
		raise();
		draw();
	};
	photo.addEventListener("keydown", moveByKey);

	return () => {
		stopDrag();
		stopTask(lift);
		stopTask(settle);
		photo.removeEventListener("keydown", moveByKey);
	};
}

/** Lets every photo of one hand be dragged, thrown and moved with the arrow keys. */
export function makePhotosMovable(list: HTMLElement) {
	const stops = [...list.querySelectorAll<HTMLElement>("[data-photo]")].map(makeMovable);
	return () => stops.forEach((stop) => stop());
}
