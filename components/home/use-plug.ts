"use client";

import { type RefObject, useEffect, useEffectEvent, useImperativeHandle, useRef } from "react";
import { clamp } from "@/lib/pinned-scroll";
import { cablePath, magnet, plugRules, type Point, seatOffset, wantsRelease, wiggle } from "@/lib/plug-snap";

export type PlugHandle = {
	/** Moves a light along the cable or on to the phone. Resolves to false when it was stopped. */
	travel: (along: "cable" | "link", milliseconds: number) => Promise<boolean>;
	toggle: () => void;
	shake: () => void;
};

type Pose = Point & { angle: number };
type Places = { socket: Pose; home: Pose; cable: Point; bodyLength: number; prongLength: number; width: number; height: number };

type Options = { board: RefObject<HTMLElement | null>; handle: RefObject<PlugHandle | null>; isCalm: boolean; onConnect: (isConnected: boolean) => void };

/**
 * Drives the plug. Its position always means the middle of its front, the place where the prongs begin.
 * Socket, resting place and cable are elements in the layout, so every number comes from where they really are.
 */
export function usePlug({ board, handle, isCalm, onConnect }: Options) {
	const report = useEffectEvent(onConnect);
	const control = useRef<PlugHandle | null>(null);

	useImperativeHandle(handle, () => ({
		travel: (along, milliseconds) => control.current?.travel(along, milliseconds) ?? Promise.resolve(false),
		toggle: () => control.current?.toggle(),
		shake: () => control.current?.shake(),
	}));

	useEffect(() => {
		const root = board.current;
		if (!root) return;
		const find = <Target extends Element>(name: string) => root.querySelector<Target>(`[data-plug=${name}]`)!;
		const body = find<HTMLButtonElement>("body");
		const prongs = find<HTMLElement>("prongs");
		const cable = find<SVGPathElement>("cable");
		const cableShadow = find<SVGPathElement>("cable-shadow");
		const link = find<SVGPathElement>("link");
		const light = find<SVGCircleElement>("light");

		let places: Places;
		let pose: Pose = { x: 0, y: 0, angle: 0 };
		let isConnected = false;
		let hold: { id: number; startX: number; startY: number; from: Point; hasMoved: boolean } | null = null;
		let moveRequest = 0;
		let lightRequest = 0;
		let stopLight: (() => void) | null = null;

		const draw = () => {
			const transform = `translate3d(${pose.x.toFixed(2)}px, ${pose.y.toFixed(2)}px, 0) rotate(${pose.angle.toFixed(2)}deg)`;
			body.style.transform = transform;
			prongs.style.transform = transform;
			const radians = (pose.angle * Math.PI) / 180;
			const back = { x: pose.x - Math.cos(radians) * places.bodyLength, y: pose.y - Math.sin(radians) * places.bodyLength };
			const path = cablePath(places.cable, back, pose.angle);
			cable.setAttribute("d", path);
			cableShadow.setAttribute("d", path);
		};

		const measure = () => {
			const area = root.getBoundingClientRect();
			const at = (name: string): Point => {
				const box = find(name).getBoundingClientRect();
				return { x: box.left + box.width / 2 - area.left, y: box.top + box.height / 2 - area.top };
			};
			const angleOf = (name: string) => Number.parseFloat(getComputedStyle(root).getPropertyValue(name)) || 0;
			places = {
				socket: { ...at("mouth"), angle: angleOf("--socket-angle") },
				home: { ...at("home"), angle: angleOf("--home-angle") },
				cable: at("cable-start"),
				bodyLength: body.offsetWidth * 0.94,
				prongLength: body.offsetHeight / 2,
				width: area.width,
				height: area.height,
			};

			const [from, to] = [at("link-start"), at("link-end")];
			const isPhoneBeside = find("phone").getBoundingClientRect().left > find("calendar").getBoundingClientRect().right;
			link.setAttribute("d", isPhoneBeside ? `M${from.x} ${from.y}H${to.x}` : `M${from.x} ${from.y}V${to.y}`);

			if (hold || moveRequest) return;
			pose = { ...(isConnected ? places.socket : places.home) };
			draw();
		};

		const stopMoving = () => {
			cancelAnimationFrame(moveRequest);
			moveRequest = 0;
		};
		const moveTo = (target: Pose, milliseconds: number, onArrive?: () => void) => {
			stopMoving();
			const from = { ...pose };
			const start = performance.now();
			const step = (now: number) => {
				const part = isCalm ? 1 : clamp((now - start) / milliseconds, 0, 1);
				const eased = 1 - (1 - part) ** 3;
				pose = { x: from.x + (target.x - from.x) * eased, y: from.y + (target.y - from.y) * eased, angle: from.angle + (target.angle - from.angle) * eased };
				draw();
				moveRequest = part < 1 ? requestAnimationFrame(step) : 0;
				if (part === 1) onArrive?.();
			};
			step(start);
		};

		const setNear = (isNear: boolean) => root.toggleAttribute("data-near", isNear);

		/** Prongs in front of the holes first, then straight in. */
		const plugIn = () => {
			const { socket, prongLength } = places;
			const radians = (socket.angle * Math.PI) / 180;
			const ready = { x: socket.x - Math.cos(radians) * prongLength, y: socket.y - Math.sin(radians) * prongLength, angle: socket.angle };
			const distance = Math.hypot(pose.x - ready.x, pose.y - ready.y);
			isConnected = true;
			const land = () =>
				moveTo(socket, 110, () => {
					setNear(false);
					root.toggleAttribute("data-connected", true);
					report(true);
				});
			// Already with its tips in the holes: it must not go back out first.
			const isInside = Math.hypot(pose.x - socket.x, pose.y - socket.y) < prongLength;
			if (distance < 6 || isInside) land();
			else moveTo(ready, clamp(distance * 1.6, 70, 420), land);
		};
		const pullOut = () => {
			isConnected = false;
			stopLight?.();
			root.toggleAttribute("data-connected", false);
			report(false);
		};
		const goHome = () => {
			setNear(false);
			moveTo(places.home, 420);
		};
		const toggle = () => {
			if (!isConnected) return plugIn();
			pullOut();
			goHome();
		};

		const onDown = (event: PointerEvent) => {
			if (event.button !== 0 || hold) return;
			stopMoving();
			if (isConnected) pose = { ...places.socket };
			hold = { id: event.pointerId, startX: event.clientX, startY: event.clientY, from: { x: pose.x, y: pose.y }, hasMoved: false };
			body.setPointerCapture(event.pointerId);
		};
		const onMove = (event: PointerEvent) => {
			if (event.pointerId !== hold?.id) return;
			const dx = event.clientX - hold.startX;
			const dy = event.clientY - hold.startY;
			if (!hold.hasMoved && Math.hypot(dx, dy) < 6) return;
			hold.hasMoved = true;
			const hand = { x: clamp(hold.from.x + dx, 20, places.width), y: clamp(hold.from.y + dy, 10, places.height - 10) };

			if (isConnected) {
				if (moveRequest) return;
				if (!wantsRelease(hand, places.socket)) {
					const give = seatOffset(hand, places.socket);
					pose = { x: places.socket.x + give.x, y: places.socket.y + give.y, angle: places.socket.angle };
					draw();
					return;
				}
				pullOut();
			}
			const next = magnet(hand, places.socket, { angle: places.home.angle, seatAngle: places.socket.angle });
			setNear(next.isNear);
			if (next.isSeated) return plugIn();
			pose = { x: next.x, y: next.y, angle: next.angle };
			draw();
		};
		const onUp = (event: PointerEvent) => {
			if (event.pointerId !== hold?.id) return;
			const { hasMoved } = hold;
			hold = null;
			if (!hasMoved) {
				if (event.type === "pointerup") toggle();
				return;
			}
			if (isConnected) {
				if (!moveRequest) moveTo(places.socket, 160);
				return;
			}
			// Let go close to the socket: the magnet does the rest.
			if (Math.hypot(pose.x - places.socket.x, pose.y - places.socket.y) < plugRules.drop && event.type === "pointerup") plugIn();
			else goHome();
		};
		const onKey = (event: KeyboardEvent) => {
			if (event.key !== "Enter" && event.key !== " ") return;
			event.preventDefault();
			if (!event.repeat) toggle();
		};

		control.current = {
			toggle,
			shake() {
				if (isCalm || hold || moveRequest || isConnected) return;
				const start = performance.now();
				const { home } = places;
				// Turns the real pose, so the cable swings along.
				const step = (now: number) => {
					const part = clamp((now - start) / 700, 0, 1);
					const turn = wiggle(part);
					pose = { x: home.x + turn * 0.5, y: home.y - Math.abs(turn) * 0.4, angle: home.angle + turn };
					draw();
					moveRequest = part < 1 ? requestAnimationFrame(step) : 0;
				};
				step(start);
			},
			travel(along, milliseconds) {
				stopLight?.();
				if (isCalm) return Promise.resolve(isConnected);
				const path = along === "cable" ? cable : link;
				return new Promise((resolve) => {
					const start = performance.now();
					const finish = (hasArrived: boolean) => {
						cancelAnimationFrame(lightRequest);
						light.style.opacity = "0";
						stopLight = null;
						resolve(hasArrived);
					};
					stopLight = () => finish(false);
					const step = (now: number) => {
						const part = clamp((now - start) / milliseconds, 0, 1);
						const eased = part < 0.5 ? 2 * part * part : 1 - (2 - 2 * part) ** 2 / 2;
						const { x, y } = path.getPointAtLength(path.getTotalLength() * eased);
						light.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
						light.style.opacity = "1";
						if (part === 1) finish(true);
						else lightRequest = requestAnimationFrame(step);
					};
					step(start);
				});
			},
		};

		measure();
		root.toggleAttribute("data-ready", true);
		const sizes = new ResizeObserver(measure);
		sizes.observe(root);
		for (const name of ["form", "calendar", "phone"]) sizes.observe(find(name));
		body.addEventListener("pointerdown", onDown);
		body.addEventListener("pointermove", onMove);
		body.addEventListener("pointerup", onUp);
		body.addEventListener("pointercancel", onUp);
		body.addEventListener("keydown", onKey);

		return () => {
			stopMoving();
			stopLight?.();
			sizes.disconnect();
			control.current = null;
			for (const name of ["data-near", "data-connected", "data-ready"]) root.removeAttribute(name);
			body.removeEventListener("pointerdown", onDown);
			body.removeEventListener("pointermove", onMove);
			body.removeEventListener("pointerup", onUp);
			body.removeEventListener("pointercancel", onUp);
			body.removeEventListener("keydown", onKey);
		};
	}, [board, isCalm]);
}
