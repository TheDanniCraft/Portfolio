import { useEffect, useEffectEvent } from "react";
import { liftSticker, pickAngle, type LiftedSticker } from "@/components/stickers/lifted-sticker";
import { stickerColors } from "@/components/stickers/sticker-colors";
import { catchFlying, isAboveFlying, isAnythingInAir } from "@/components/stickers/sticker-shower";
import { unlock } from "@/components/stickers/sticker-store";
import type { CarriedSticker } from "@/components/stickers/use-carried-sticker";
import type { StickerKind } from "@/lib/stickers";

type Point = { x: number; y: number };

type CatchHandlers = {
	isOff: boolean;
	/** A sticker of this kind to lift, standing where the caught one was. */
	createSource: (kind: StickerKind, at: Point, size: number) => HTMLElement;
	/** Null when the browser took the pointer away. */
	onDrag: (point: Point | null) => void;
	onDrop: (kind: StickerKind, point: Point, lifted: LiftedSticker) => void;
	/** It was only tapped, so it stays in the hand. */
	onHold: (kind: StickerKind, source: HTMLElement, by: CarriedSticker["by"], point: Point) => void;
};

/** Stickers in the air can be grabbed. While one is held, the press belongs to it and not to the page below. */
export function useStickerCatch({ isOff, createSource, onDrag, onDrop, onHold }: CatchHandlers) {
	const checkIsOff = useEffectEvent(() => isOff);
	const create = useEffectEvent(createSource);
	const drag = useEffectEvent(onDrag);
	const drop = useEffectEvent(onDrop);
	const hold = useEffectEvent(onHold);

	useEffect(() => {
		const controller = new AbortController();
		const { signal } = controller;
		let held: { kind: StickerKind; lifted: LiftedSticker; start: Point; hasMoved: boolean; pointerId: number; isTouch: boolean } | null = null;
		let isClickOurs = false;
		let isChecking = false;

		const setCursor = (cursor: string) => (document.body.style.cursor = cursor);
		const letGo = () => {
			held?.lifted.drop();
			held = null;
			setCursor("");
		};

		const handleDown = (event: PointerEvent) => {
			isClickOurs = false;
			if (held || event.button || !event.isPrimary || checkIsOff() || !isAnythingInAir()) return;
			// The key that throws them has to keep working in the middle of the shower.
			if (event.target instanceof Element && event.target.closest("button, input, textarea, select, label, [role='dialog']")) return;
			const point = { x: event.clientX, y: event.clientY };
			const isTouch = event.pointerType === "touch";
			const caught = catchFlying(point, isTouch ? 26 : 12);
			if (!caught) return;
			event.stopPropagation();
			isClickOurs = true;
			void stickerColors(caught.kind);
			const source = create(caught.kind, caught, caught.size);
			held = { kind: caught.kind, lifted: liftSticker(source, { x: caught.x, y: caught.y, rotation: 0 }, pickAngle()), start: point, hasMoved: false, pointerId: event.pointerId, isTouch };
			source.remove();
			setCursor("grabbing");
			held.lifted.moveTo(point.x, point.y - (isTouch ? 34 : 0));
			if (caught.kind === "star") unlock("catcher");
		};

		const handleMove = (event: PointerEvent) => {
			if (held) {
				if (event.pointerId !== held.pointerId) return;
				event.stopPropagation();
				held.lifted.moveTo(event.clientX, event.clientY - (held.isTouch ? 34 : 0));
				held.hasMoved ||= Math.hypot(event.clientX - held.start.x, event.clientY - held.start.y) > 10;
				if (held.hasMoved) drag({ x: event.clientX, y: event.clientY });
				return;
			}
			if (event.pointerType !== "mouse" || isChecking || (!isAnythingInAir() && !document.body.style.cursor)) return;
			isChecking = true;
			requestAnimationFrame(() => {
				isChecking = false;
				if (!held) setCursor(!checkIsOff() && isAboveFlying({ x: event.clientX, y: event.clientY }) ? "grab" : "");
			});
		};

		const handleUp = (event: PointerEvent) => {
			if (!held || event.pointerId !== held.pointerId) return;
			event.stopPropagation();
			const { kind, lifted, hasMoved, isTouch } = held;
			const point = { x: event.clientX, y: event.clientY };
			if (hasMoved) drop(kind, point, lifted);
			else {
				const source = create(kind, lifted.target, 104);
				hold(kind, source, isTouch ? "touch" : "mouse", point);
				source.remove();
			}
			letGo();
			// The click of this press comes right after it, or not at all.
			setTimeout(() => (isClickOurs = false), 60);
		};

		const handleCancel = (event: PointerEvent) => {
			if (!held || event.pointerId !== held.pointerId) return;
			letGo();
			drag(null);
		};

		const keepFromPage = (event: Event) => {
			if (!held || !event.cancelable) return;
			event.preventDefault();
			event.stopPropagation();
		};
		const keepClick = (event: MouseEvent) => {
			if (!isClickOurs || event.detail === 0) return;
			isClickOurs = false;
			event.preventDefault();
			event.stopImmediatePropagation();
		};

		const options = { capture: true, signal };
		window.addEventListener("pointerdown", handleDown, options);
		window.addEventListener("pointermove", handleMove, options);
		window.addEventListener("pointerup", handleUp, options);
		window.addEventListener("pointercancel", handleCancel, options);
		window.addEventListener("mousedown", keepFromPage, options);
		window.addEventListener("touchstart", keepFromPage, { ...options, passive: false });
		window.addEventListener("click", keepClick, options);
		return () => {
			controller.abort();
			letGo();
		};
	}, []);
}
