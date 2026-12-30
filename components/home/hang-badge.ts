import { prefersReducedMotion, startTask, stopTask } from "@/lib/animation-loop";
import { listenForDrag } from "@/lib/drag";
import { badgePose, createLanyard, isBackVisible, limitLanyardSpeed, nudgeLanyard, stepLanyard, strapPath, type Lanyard } from "@/lib/lanyard";

const flickSpin = 860;
/** Share of the portrait where the face ends. The badge stays to the right of it. */
const faceEnd = 0.775;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function findParts(root: HTMLElement) {
	const part = <T extends Element>(name: string) => root.querySelector<T>(`[data-part="${name}"]`)!;
	return {
		badge: part<HTMLButtonElement>("badge"),
		card: part<HTMLElement>("card"),
		strap: part<SVGPathElement>("strap"),
		hint: part<HTMLElement>("hint"),
		shines: [...root.querySelectorAll<HTMLElement>('[data-part="shine"]')],
		stage: root.parentElement!.querySelector<HTMLElement>("[data-stage]")!,
		portrait: root.parentElement!.querySelector<HTMLElement>("[data-portrait]")!,
		hook: root.parentElement!.querySelector<HTMLElement>("[data-badge-hook]")!,
	};
}

/**
 * From where the badge hangs and how long the strap is. Beside the text it hangs from the top edge of the page.
 * Where the portrait stands below the text it reaches down to it, on phones from the button above the portrait.
 */
function measureStrap({ stage, hook }: ReturnType<typeof findParts>, hero: HTMLElement) {
	const viewport = document.documentElement.clientWidth;
	if (viewport >= 1024) return { top: 0, ropeLength: clamp(window.innerHeight * 0.2, 150, 210) };
	const heroTop = hero.getBoundingClientRect().top;
	const stageTop = stage.getBoundingClientRect().top - heroTop;
	if (viewport >= 768) return { top: 0, ropeLength: stageTop + 110 };
	const top = hook.getBoundingClientRect().bottom - heroTop - 4;
	return { top, ropeLength: stageTop + 78 - top };
}

/** Hangs the badge next to the face. */
function hang(root: HTMLElement, parts: ReturnType<typeof findParts>, startsSwinging: boolean) {
	const { badge, hint, portrait } = parts;
	const viewport = document.documentElement.clientWidth;
	const halfWidth = badge.offsetWidth / 2;
	const badgeHeight = badge.offsetHeight;
	const { top, ropeLength } = measureStrap(parts, root.parentElement!);

	root.style.top = `${top}px`;
	root.style.left = "";
	const portraitBox = portrait.getBoundingClientRect();
	const face = portraitBox.left + portraitBox.width * faceEnd;
	const right = viewport - halfWidth - (viewport < 768 ? 4 : viewport < 1024 ? 14 : 26);
	root.style.left = `${Math.max(face + halfWidth + 8, Math.min(right, root.offsetLeft))}px`;
	hint.style.top = `${ropeLength + badgeHeight + 22}px`;

	const maxReach = ropeLength + clamp(viewport * 0.7, 260, 900);
	return createLanyard({ ropeLength, badgeHeight, maxReach, maxX: viewport - root.offsetLeft - halfWidth * 0.4 }, startsSwinging ? Math.min(0.5, Math.atan(80 / ropeLength)) : 0);
}

export function hangBadge(root: HTMLElement, onSideChange: (isBack: boolean) => void) {
	const parts = findParts(root);
	const { badge, card, strap, hint, shines } = parts;
	const isCalm = prefersReducedMotion();
	const controller = new AbortController();
	const { signal } = controller;
	let lanyard: Lanyard = hang(root, parts, !isCalm);
	let hoverTurn = 0;

	const draw = () => {
		const { x, y, angle } = badgePose(lanyard);
		const turn = lanyard.turn + hoverTurn;
		strap.setAttribute("d", strapPath(lanyard));
		badge.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${(-angle).toFixed(4)}rad)`;
		card.style.transform = `rotateX(${lanyard.tilt.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)`;
		// Light runs over the surface while it turns and leaves it alone when it faces the viewer.
		const light = (((((turn % 180) + 270) % 180) - 90) * 2.4);
		shines.forEach((shine) => (shine.style.transform = `translateX(${Math.abs(light) < 4 ? -110 : light.toFixed(0)}%)`));
	};
	const move = (seconds: number) => {
		const isMoving = stepLanyard(lanyard, seconds);
		draw();
		if (!isMoving) onSideChange(isBackVisible(lanyard));
		return isMoving;
	};
	const wake = () => {
		lanyard.calmFrames = 0;
		if (isCalm) draw();
		else startTask(move);
	};
	const flick = (spin: number) => {
		hint.dataset.visible = "false";
		if (isCalm) {
			lanyard.turn += 180;
			onSideChange(isBackVisible(lanyard));
		} else lanyard.spin += spin;
		wake();
	};

	const stopDrag = listenForDrag(badge, startDrag(), { holdToDrag: true });

	function startDrag() {
		let grip = { x: 0, y: 0 };
		let origin = { left: 0, top: 0 };
		let startTurn = 0;
		return {
			onStart(event: PointerEvent) {
				const { x, y } = badgePose(lanyard);
				origin = root.getBoundingClientRect();
				grip = { x: x - (event.clientX - origin.left), y: y - (event.clientY - origin.top) };
				startTurn = lanyard.turn;
				hoverTurn = 0;
				hint.dataset.visible = "false";
				if (isCalm) return;
				lanyard.held = { x, y };
				wake();
			},
			onMove(deltaX: number, _deltaY: number, event: PointerEvent) {
				if (isCalm) return;
				if (!lanyard.held) return;
				origin = root.getBoundingClientRect();
				const viewport = document.documentElement.clientWidth;
				lanyard.held = { x: clamp(event.clientX, 24, viewport - 24) - origin.left + grip.x, y: event.clientY - origin.top + grip.y };
				lanyard.spin = (startTurn + clamp(deltaX * 0.3, -48, 48) - lanyard.turn) * 9;
				lanyard.calmFrames = 0;
			},
			onEnd({ speedX, speedY, hasMoved, isCancelled }: { speedX: number; speedY: number; hasMoved: boolean; isCancelled: boolean }) {
				lanyard.held = null;
				if (isCancelled) return wake();
				if (!hasMoved) return flick(flickSpin);
				if (isCalm) return;
				const speed = Math.abs(speedX) > Math.abs(speedY) * 0.5 ? speedX : Math.sign(speedX || 1) * Math.abs(speedY);
				const push = Math.abs(speed) > 420 ? speed * 0.95 : 0;
				limitLanyardSpeed(lanyard);
				lanyard.spin = push && Math.sign(push) * clamp(Math.abs(push), 760, 2600);
				wake();
			},
		};
	}

	// A press with the pointer is handled by the drag above, so only keyboards and screen readers arrive here.
	badge.addEventListener("click", (event) => event.detail === 0 && flick(flickSpin), { signal });
	badge.addEventListener(
		"keydown",
		(event) => {
			if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
			event.preventDefault();
			flick(event.key === "ArrowLeft" ? -flickSpin : flickSpin);
		},
		{ signal },
	);
	badge.addEventListener(
		"pointermove",
		(event) => {
			if (event.pointerType !== "mouse" || lanyard.held || isCalm || Math.abs(lanyard.spin) > 40) return;
			const box = badge.getBoundingClientRect();
			hoverTurn = ((event.clientX - box.left) / box.width - 0.5) * 24;
			wake();
		},
		{ signal },
	);
	badge.addEventListener(
		"pointerleave",
		() => {
			hoverTurn = 0;
			wake();
		},
		{ signal },
	);

	let scrollTop = window.scrollY;
	window.addEventListener(
		"scroll",
		() => {
			const distance = window.scrollY - scrollTop;
			scrollTop = window.scrollY;
			if (isCalm || lanyard.held || scrollTop > window.innerHeight || Math.abs(distance) < 3) return;
			nudgeLanyard(lanyard, clamp(distance * 0.012, -0.7, 0.7));
			wake();
		},
		{ passive: true, signal },
	);

	// Text that wraps differently moves the portrait, a new width moves everything.
	const hero = root.parentElement!;
	let width = hero.clientWidth;
	const resizing = new ResizeObserver(() => {
		const { top, ropeLength } = measureStrap(parts, hero);
		if (Math.abs(hero.clientWidth - width) < 1 && Math.abs(ropeLength - lanyard.ropeLength) < 1 && Math.abs(top - root.offsetTop) < 1) return;
		width = hero.clientWidth;
		const { turn } = lanyard;
		lanyard = hang(root, parts, false);
		lanyard.turn = Math.round(turn / 180) * 180;
		draw();
		wake();
	});
	resizing.observe(hero);

	draw();
	const timers = [setTimeout(() => (hint.dataset.visible = "true"), isCalm ? 0 : 2600)];
	// It spins on arrival, so both sides are seen.
	if (!isCalm)
		timers.push(
			setTimeout(() => {
				lanyard.spin = 900;
				wake();
			}, 350),
		);

	return () => {
		controller.abort();
		resizing.disconnect();
		stopDrag();
		stopTask(move);
		timers.forEach(clearTimeout);
	};
}
