import { useEffect, useEffectEvent, useRef, useState } from "react";
import { liftSticker, pickAngle, type LiftedSticker } from "@/components/stickers/lifted-sticker";
import { arrowStep } from "@/lib/drag";
import type { StickerKind } from "@/lib/stickers";

type Point = { x: number; y: number };
export type CarriedSticker = { kind: StickerKind; by: "mouse" | "touch" | "keyboard" };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const isWayBack = (target: EventTarget | null) => target instanceof Element && target.closest("#sticker-sheet, [data-sticker-opener]") !== null;

/**
 * A sticker that was picked up with a click hangs from the pointer until the next click sticks it on.
 * While it is in the hand, that click belongs to the sticker and not to the page below.
 */
export function useCarriedSticker(onStick: (kind: StickerKind, point: Point, lifted: LiftedSticker, takesFocus: boolean) => void) {
	const [carried, setCarried] = useState<CarriedSticker | null>(null);
	const liftedRef = useRef<LiftedSticker | null>(null);

	const letGo = () => {
		liftedRef.current?.drop();
		liftedRef.current = null;
		setCarried(null);
	};

	const pickUp = (kind: StickerKind, source: HTMLElement, by: CarriedSticker["by"], point: Point) => {
		liftedRef.current?.drop();
		const box = source.getBoundingClientRect();
		liftedRef.current = liftSticker(source, { x: box.left + box.width / 2, y: box.top + box.height / 2, rotation: 0 }, pickAngle());
		// Without a pointer to hang from, it waits in the middle of the screen.
		if (by === "mouse") liftedRef.current.moveTo(point.x, point.y);
		else liftedRef.current.moveTo(window.innerWidth / 2, window.innerHeight * 0.42);
		setCarried({ kind, by });
	};

	const stick = useEffectEvent((point: Point) => {
		if (!carried) return;
		// The sticker on the page takes over before the one in the hand is gone.
		onStick(carried.kind, point, liftedRef.current!, carried.by === "keyboard");
		letGo();
	});

	const handleClick = useEffectEvent((event: MouseEvent) => {
		event.preventDefault();
		event.stopPropagation();
		if (event.detail === 0) stick(liftedRef.current!.target);
		else if (isWayBack(event.target)) letGo();
		else stick({ x: event.clientX, y: event.clientY });
	});

	const handleKey = useEffectEvent((event: KeyboardEvent) => {
		const lifted = liftedRef.current;
		const step = arrowStep(event.key, event.shiftKey ? 64 : 16);
		if (!lifted || (!step && event.key !== "Escape" && event.key !== "Enter")) return;
		event.preventDefault();
		event.stopPropagation();
		if (event.key === "Escape") return letGo();
		if (!step) return event.repeat ? undefined : stick(lifted.target);
		const y = lifted.target.y + step.y;
		const nextY = clamp(y, 130, window.innerHeight - 60);
		// At the edge of the screen the page moves instead.
		if (y !== nextY) window.scrollBy({ top: (y - nextY) * 4, behavior: "instant" });
		lifted.moveTo(clamp(lifted.target.x + step.x, 30, window.innerWidth - 30), nextY);
	});

	useEffect(() => {
		if (!carried) return;
		const controller = new AbortController();
		const options = { capture: true, signal: controller.signal };
		const keepFromPage = (event: Event) => {
			event.stopPropagation();
			// A finger may still scroll, so only the mouse loses its default here.
			if (event.type === "mousedown") event.preventDefault();
		};
		window.addEventListener("pointermove", (event) => event.pointerType !== "touch" && liftedRef.current?.moveTo(event.clientX, event.clientY), options);
		for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup"]) window.addEventListener(type, keepFromPage, options);
		window.addEventListener("click", (event) => handleClick(event), options);
		window.addEventListener("keydown", (event) => handleKey(event), options);
		return () => controller.abort();
	}, [carried]);

	useEffect(() => () => liftedRef.current?.drop(), []);

	return { carried, pickUp, letGo };
}
