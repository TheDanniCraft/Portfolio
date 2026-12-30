const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export type DragRelease = {
	/** Speed of the throw in pixels per second. */
	speedX: number;
	speedY: number;
	hasMoved: boolean;
	/** The browser took the pointer away: the visitor scrolls, or went to another window. */
	isCancelled: boolean;
};

type DragHandlers = {
	/** Return false to ignore this press. */
	onStart: (event: PointerEvent) => boolean | void;
	onMove: (deltaX: number, deltaY: number, event: PointerEvent) => void;
	onEnd: (release: DragRelease) => void;
};

type DragOptions = {
	/** For elements with touch-action pan-y: a finger that rests for a moment first can drag up and down as well. */
	holdToDrag?: boolean;
};

const holdTime = 180;

/** Follows one pointer from press to release. The element sets touch-action itself, so scrolling keeps working. */
export function listenForDrag(element: HTMLElement, { onStart, onMove, onEnd }: DragHandlers, { holdToDrag = false }: DragOptions = {}) {
	const controller = new AbortController();
	const { signal } = controller;
	let pointerId: number | null = null;
	let start = { x: 0, y: 0 };
	let last = { x: 0, y: 0, time: 0 };
	let speed = { x: 0, y: 0 };
	let hasMoved = false;
	let pressedAt = 0;
	let isScroll: boolean | null = null;

	const handleDown = (event: PointerEvent) => {
		const isOwnControl = event.target instanceof Element && event.target.closest("[data-no-drag]");
		if (event.button || !event.isPrimary || isOwnControl) return;
		// The end of the last press can get lost, for example in another window. A new press always counts.
		cancel();
		if (onStart(event) === false) return;
		pointerId = event.pointerId;
		start = { x: event.clientX, y: event.clientY };
		last = { ...start, time: event.timeStamp };
		speed = { x: 0, y: 0 };
		hasMoved = false;
		pressedAt = event.timeStamp;
		isScroll = null;
		element.setPointerCapture(pointerId);
	};

	const cancel = () => {
		if (pointerId === null) return;
		pointerId = null;
		onEnd({ speedX: 0, speedY: 0, hasMoved, isCancelled: true });
	};

	const handleMove = (event: PointerEvent) => {
		if (event.pointerId !== pointerId) return;
		if (event.pointerType === "mouse" && !event.buttons) return cancel();
		const seconds = Math.max(1, event.timeStamp - last.time) / 1000;
		speed = {
			x: speed.x * 0.6 + ((event.clientX - last.x) / seconds) * 0.4,
			y: speed.y * 0.6 + ((event.clientY - last.y) / seconds) * 0.4,
		};
		last = { x: event.clientX, y: event.clientY, time: event.timeStamp };
		const deltaX = last.x - start.x;
		const deltaY = last.y - start.y;
		if (Math.hypot(deltaX, deltaY) > 5) hasMoved = true;
		onMove(deltaX, deltaY, event);
	};

	const handleEnd = (event: PointerEvent) => {
		if (event.pointerId !== pointerId) return;
		pointerId = null;
		const wasResting = event.timeStamp - last.time > 90;
		onEnd({
			speedX: wasResting ? 0 : clamp(speed.x, -2200, 2200),
			speedY: wasResting ? 0 : clamp(speed.y, -2600, 2600),
			hasMoved,
			isCancelled: false,
		});
	};

	/** The first movement decides: a quick swipe up or down scrolls the page, everything else is a drag. */
	const keepFromScrolling = (event: TouchEvent) => {
		if (pointerId === null) return;
		const { clientX, clientY } = event.touches[0];
		isScroll ??= event.timeStamp - pressedAt < holdTime && Math.abs(clientY - start.y) > Math.abs(clientX - start.x);
		if (!isScroll && event.cancelable) event.preventDefault();
	};

	if (holdToDrag) {
		element.addEventListener("touchmove", keepFromScrolling, { passive: false, signal });
		element.addEventListener("contextmenu", (event) => pointerId !== null && event.preventDefault(), { signal });
	}
	element.addEventListener("dragstart", (event) => event.preventDefault(), { signal });
	element.addEventListener("pointerdown", handleDown, { signal });
	element.addEventListener("pointermove", handleMove, { signal });
	element.addEventListener("pointerup", handleEnd, { signal });
	element.addEventListener("pointercancel", cancel, { signal });
	element.addEventListener("lostpointercapture", cancel, { signal });
	window.addEventListener("blur", cancel, { signal });
	document.addEventListener("visibilitychange", cancel, { signal });
	return () => controller.abort();
}

/** The step of an arrow key, or null for every other key. */
export function arrowStep(key: string, distance: number) {
	const steps: Record<string, [number, number]> = { ArrowLeft: [-distance, 0], ArrowRight: [distance, 0], ArrowUp: [0, -distance], ArrowDown: [0, distance] };
	const step = steps[key];
	return step ? { x: step[0], y: step[1] } : null;
}
