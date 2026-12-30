import { type RefObject, useEffect, useEffectEvent, useRef } from "react";

const tearDistance = 130;
const resistance = 0.3;

const prefersStillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const place = (x: number, y: number) => `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(x * 0.04).toFixed(2)}deg)`;

/** Paper comes out line by line, like from a real receipt printer. */
function feed(slip: HTMLElement, printer: HTMLElement | null, distance: number, duration: number) {
	if (prefersStillness() || distance <= 0) return;
	const steps = Math.max(3, Math.round(distance / 7));
	const animation = slip.animate([{ transform: `translateY(${-distance}px)` }, { transform: "none" }], { duration, easing: `steps(${steps})` });

	if (!printer) return;
	printer.dataset.printing = "";
	animation.onfinish = animation.oncancel = () => delete printer.dataset.printing;
}

/** Prints the slip when it comes into view and feeds more paper when the text on it grows. */
export function useSlip() {
	const slipRef = useRef<HTMLDivElement>(null);
	const printerRef = useRef<HTMLDivElement>(null);

	const throwAway = () => {
		const paper = slipRef.current;
		if (!paper) return;
		const from = paper.style.transform || "none";
		const hide = () => {
			paper.style.visibility = "hidden";
			paper.style.transform = "";
		};
		if (prefersStillness()) return hide();

		paper.animate([{ transform: from }, { transform: `${from === "none" ? "" : from} translateY(28px) rotate(3deg)`, offset: 0.3, opacity: 1 }, { transform: `${from === "none" ? "" : from} translateY(75vh) rotate(-9deg)`, opacity: 0 }], {
			duration: 750,
			easing: "ease-in",
		}).onfinish = hide;
	};

	const comeBack = () => {
		const paper = slipRef.current;
		if (!paper) return;
		for (const animation of paper.getAnimations()) animation.cancel();
		paper.style.visibility = "";
		paper.style.transform = "";
		feed(paper, printerRef.current, paper.offsetHeight, 900);
	};

	useEffect(() => {
		const paper = slipRef.current;
		if (!paper) return;

		let isFirstLook = true;
		const arrival = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) {
					if (isFirstLook && !prefersStillness()) paper.style.visibility = "hidden";
					isFirstLook = false;
					return;
				}
				arrival.disconnect();
				paper.style.visibility = "";
				if (!isFirstLook) feed(paper, printerRef.current, paper.offsetHeight, 1400);
			},
			{ threshold: 0.1 },
		);
		arrival.observe(paper.parentElement ?? paper);

		let size: { width: number; height: number } | null = null;
		const growth = new ResizeObserver(([entry]) => {
			const { inlineSize: width, blockSize: height } = entry.borderBoxSize[0];
			if (size && size.width === width && paper.style.visibility !== "hidden") feed(paper, printerRef.current, Math.max(12, height - size.height), 240);
			size = { width, height };
		});
		growth.observe(paper);

		return () => {
			arrival.disconnect();
			growth.disconnect();
			for (const animation of paper.getAnimations()) animation.cancel();
			paper.style.visibility = "";
		};
	}, []);

	return { slipRef, printerRef, throwAway, comeBack };
}

/** Lets a mouse or pen tear the slip off. `onTear` answers whether it may leave, otherwise it springs back. */
export function useTearOff(slipRef: RefObject<HTMLElement | null>, onTear: () => boolean) {
	const askToLeave = useEffectEvent(onTear);

	useEffect(() => {
		const paper = slipRef.current;
		if (!paper) return;
		let grip: { id: number; x: number; y: number; slack: { x: number; y: number } | null } | null = null;

		const springBack = () => {
			const from = paper.style.transform;
			paper.style.transform = "";
			if (from && !prefersStillness()) paper.animate([{ transform: from }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(0.3, 1.5, 0.5, 1)" });
		};

		const grab = (event: PointerEvent) => {
			if (event.button !== 0 || event.pointerType === "touch" || grip) return;
			for (const animation of paper.getAnimations()) animation.finish();
			grip = { id: event.pointerId, x: event.clientX, y: event.clientY, slack: null };
			paper.setPointerCapture(event.pointerId);
			paper.dataset.held = "";
		};

		const pull = (event: PointerEvent) => {
			if (grip?.id !== event.pointerId) return;
			const x = event.clientX - grip.x;
			const y = Math.max(0, event.clientY - grip.y);
			// The paper holds on at first. Once torn, it follows the hand from where it was.
			if (!grip.slack && Math.hypot(x, y) > tearDistance) grip.slack = { x: x * (1 - resistance), y: y * (1 - resistance) };
			paper.style.transform = grip.slack ? place(x - grip.slack.x, Math.max(18, y - grip.slack.y)) : place(x * resistance, y * resistance);
		};

		const release = (event: PointerEvent) => {
			if (grip?.id !== event.pointerId) return;
			const isTorn = grip.slack !== null && event.type === "pointerup";
			grip = null;
			delete paper.dataset.held;
			if (!isTorn || !askToLeave()) springBack();
		};

		paper.addEventListener("pointerdown", grab);
		paper.addEventListener("pointermove", pull);
		paper.addEventListener("pointerup", release);
		paper.addEventListener("pointercancel", release);
		return () => {
			paper.removeEventListener("pointerdown", grab);
			paper.removeEventListener("pointermove", pull);
			paper.removeEventListener("pointerup", release);
			paper.removeEventListener("pointercancel", release);
			paper.style.transform = "";
		};
	}, [slipRef]);
}
