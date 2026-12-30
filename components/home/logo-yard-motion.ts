import { prefersReducedMotion, startTask, stopTask, type FrameTask } from "@/lib/animation-loop";
import { listenForDrag, type DragRelease } from "@/lib/drag";
import { homeCenter, isNearSlot, limitsFor, logoParts, restingPose, tumblePose, type LogoPart, type Pose, type Yard } from "@/lib/logo-puzzle";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

type LoosePart = {
	part: LogoPart;
	element: HTMLElement;
	pose: Pose;
	isHome: boolean;
	task: FrameTask | null;
};

type YardEvents = { onHome: (id: string) => void; onWhole: () => void };

export type YardControls = {
	/** One step with the keyboard, in units of the figure. True when the part snapped into place. */
	nudge: (id: string, step: { x: number; y: number }) => boolean;
	takeApart: () => void;
	stop: () => void;
};

export function createYard(root: HTMLElement, { onHome, onWhole }: YardEvents): YardControls {
	const isCalm = prefersReducedMotion();
	const parts: LoosePart[] = logoParts.map((part) => ({
		part,
		element: root.querySelector<HTMLElement>(`[data-part="${part.id}"]`)!,
		pose: { x: 0, y: 0, rotation: 0 },
		isHome: false,
		task: null,
	}));
	const timers = new Set<ReturnType<typeof setTimeout>>();
	let yard = measure();
	let hasFallen = false;
	let topLayer = 3;

	function measure(): Yard {
		const style = getComputedStyle(root);
		return {
			width: root.clientWidth,
			height: root.clientHeight,
			unit: parts[0].element.offsetWidth / logoParts[0].width,
			slotCenterX: Number(style.getPropertyValue("--center")) / 100,
			isCompact: !window.matchMedia("(min-width: 48rem)").matches,
		};
	}

	const draw = ({ element, pose }: LoosePart) => {
		element.style.transform = `translate3d(${pose.x.toFixed(1)}px, ${pose.y.toFixed(1)}px, 0) rotate(${pose.rotation.toFixed(1)}deg)`;
	};
	const stopMoving = (loose: LoosePart) => {
		if (loose.task) stopTask(loose.task);
		loose.task = null;
	};
	const move = (loose: LoosePart, step: FrameTask) => {
		stopMoving(loose);
		loose.task = step;
		startTask(step);
	};
	const later = (action: () => void, milliseconds: number) => {
		const timer = setTimeout(() => {
			timers.delete(timer);
			action();
		}, milliseconds);
		timers.add(timer);
	};

	/** From the finished figure to the floor. */
	const tumble = (loose: LoosePart, delay: number) => {
		const rest = restingPose(loose.part, yard);
		if (isCalm) {
			loose.pose = rest;
			return draw(loose);
		}
		let time = -delay;
		move(loose, (seconds) => {
			time += seconds;
			loose.pose = tumblePose(rest, time / 0.8);
			draw(loose);
			return time < 0.8;
		});
	};

	/** A part that was let go drops straight down and bounces a little. */
	const fall = (loose: LoosePart, speedX: number, speedY: number) => {
		const { pose, part } = loose;
		const rotation = Math.round(pose.rotation / 90) * 90;
		const { minX, maxX, floorY } = limitsFor(part, rotation, yard);
		if (isCalm) {
			loose.pose = { x: clamp(pose.x, minX, maxX), y: floorY, rotation };
			return draw(loose);
		}
		move(loose, (seconds) => {
			speedY += 2600 * seconds;
			pose.x += speedX * seconds;
			pose.y += speedY * seconds;
			pose.rotation += (rotation - pose.rotation) * 0.2;
			if (pose.x < minX || pose.x > maxX) {
				pose.x = clamp(pose.x, minX, maxX);
				speedX *= -0.4;
			}
			if (pose.y >= floorY) {
				pose.y = floorY;
				speedY = speedY > 160 ? -speedY * 0.28 : 0;
				speedX *= 0.6;
			}
			draw(loose);
			return speedY !== 0 || Math.abs(speedX) > 6 || Math.abs(rotation - pose.rotation) > 0.3;
		});
	};

	const celebrate = () => {
		onWhole();
		if (isCalm) return;
		const { unit } = yard;
		parts.forEach(({ element }) =>
			element.animate([{ translate: "0 0" }, { translate: `0 ${-unit * 2.2}px`, easing: "ease-in" }, { translate: "0 0" }, { translate: `0 ${-unit * 0.7}px` }, { translate: "0 0" }], { duration: 760, easing: "ease-out" }),
		);
		parts
			.filter(({ part }) => part.id.startsWith("bar"))
			.forEach(({ element }, index) => element.animate([{ filter: "brightness(1)" }, { filter: "brightness(1.9)" }, { filter: "brightness(1)" }], { duration: 420, delay: 500 + index * 80, iterations: 2 }));
	};

	const sendHome = (loose: LoosePart) => {
		if (loose.isHome) return;
		loose.isHome = true;
		delete loose.element.dataset.near;
		onHome(loose.part.id);
		const arrive = () => {
			loose.pose = { x: 0, y: 0, rotation: 0 };
			loose.element.style.zIndex = "2";
			draw(loose);
			if (!isCalm) loose.element.animate([{ scale: 1.07 }, { scale: 0.98 }, { scale: 1 }], { duration: 260, easing: "ease-out" });
			if (parts.every(({ isHome }) => isHome)) later(celebrate, isCalm ? 0 : 260);
		};
		if (isCalm) return arrive();
		const { pose } = loose;
		move(loose, () => {
			pose.x -= pose.x * 0.32;
			pose.y -= pose.y * 0.32;
			pose.rotation -= pose.rotation * 0.32;
			draw(loose);
			if (Math.abs(pose.x) + Math.abs(pose.y) + Math.abs(pose.rotation) > 0.8) return true;
			arrive();
			return false;
		});
	};

	const dragHandlers = (loose: LoosePart) => {
		let start = { x: 0, y: 0 };
		let isUpright = false;
		let isHeld = false;
		return {
			onStart() {
				if (loose.isHome) return false;
				stopMoving(loose);
				start = { x: loose.pose.x, y: loose.pose.y };
				isUpright = false;
				isHeld = true;
				loose.element.style.zIndex = String(++topLayer);
				const lying = Math.round(loose.pose.rotation / 90) * 90;
				// It turns the right way round while it is carried.
				move(loose, () => {
					loose.pose.rotation += ((isUpright ? 0 : lying) - loose.pose.rotation) * (isCalm ? 1 : 0.16);
					draw(loose);
					return isHeld;
				});
			},
			onMove(deltaX: number, deltaY: number) {
				const home = homeCenter(loose.part, yard);
				loose.pose.x = clamp(start.x + deltaX, -home.x, yard.width - home.x);
				loose.pose.y = clamp(start.y + deltaY, -home.y, yard.height - home.y - 20);
				isUpright = Math.hypot(deltaX, deltaY) > 30;
				loose.element.toggleAttribute("data-near", isNearSlot(loose.pose, yard.unit));
			},
			onEnd({ speedX, speedY, isCancelled }: DragRelease) {
				isHeld = false;
				loose.element.removeAttribute("data-near");
				if (isCancelled) return fall(loose, 0, 0);
				if (isNearSlot(loose.pose, yard.unit)) return sendHome(loose);
				fall(loose, speedX * 0.5, speedY * 0.5);
			},
		};
	};
	const stopDrags = parts.map((loose) => listenForDrag(loose.element, dragHandlers(loose), { holdToDrag: true }));

	const takeApart = () => {
		hasFallen = true;
		parts.forEach((loose, index) => {
			loose.isHome = false;
			tumble(loose, index * 0.05);
		});
	};

	// The whole logo stands there until somebody looks. Then it falls apart.
	const watching = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting || hasFallen) return;
			watching.disconnect();
			later(takeApart, isCalm ? 0 : 500);
		},
		{ threshold: 0.45 },
	);
	watching.observe(root);

	const resizing = new ResizeObserver(() => {
		if (Math.abs(root.clientWidth - yard.width) < 1 && Math.abs(root.clientHeight - yard.height) < 1) return;
		yard = measure();
		if (!hasFallen) return;
		for (const loose of parts) {
			if (loose.isHome) continue;
			stopMoving(loose);
			loose.pose = restingPose(loose.part, yard);
			draw(loose);
		}
	});
	resizing.observe(root);

	return {
		nudge(id, step) {
			const loose = parts.find(({ part }) => part.id === id);
			if (!loose || loose.isHome) return false;
			stopMoving(loose);
			const home = homeCenter(loose.part, yard);
			loose.pose = {
				x: clamp(loose.pose.x + step.x * yard.unit, -home.x, yard.width - home.x),
				y: clamp(loose.pose.y + step.y * yard.unit, -home.y, yard.height - home.y - 20),
				rotation: 0,
			};
			loose.element.style.zIndex = String(++topLayer);
			draw(loose);
			if (!isNearSlot(loose.pose, yard.unit)) return false;
			sendHome(loose);
			return true;
		},
		takeApart,
		stop() {
			watching.disconnect();
			resizing.disconnect();
			timers.forEach(clearTimeout);
			stopDrags.forEach((stop) => stop());
			parts.forEach(stopMoving);
		},
	};
}
