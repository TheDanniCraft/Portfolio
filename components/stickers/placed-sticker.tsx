"use client";

import { Xmark } from "@gravity-ui/icons";
import { useEffect, useEffectEvent, useRef } from "react";
import { liftSticker, type LiftedSticker } from "@/components/stickers/lifted-sticker";
import { StickerFace } from "@/components/stickers/sticker-face";
import { arrowStep, listenForDrag, type DragRelease } from "@/lib/drag";
import { stickerNames, type PlacedSticker as Sticker } from "@/lib/stickers";
import styles from "./stickers.module.css";

type PlacedStickerProps = {
	sticker: Sticker;
	isSelected: boolean;
	onSelect: () => void;
	onLift: () => void;
	onHover: (x: number, y: number) => void;
	/** The pointer decides about the shredder, the centre of the sticker about its new place. */
	onDrop: (pointer: { x: number; y: number }, center: { x: number; y: number }, lifted: LiftedSticker) => void;
	onCancel: () => void;
	onNudge: (step: { x: number; y: number }, host: HTMLElement) => void;
	onPeelOff: () => void;
};

/** Small controls stay usable when somebody puts a sticker on them. */
function pressControlBelow(element: HTMLElement, x: number, y: number) {
	const below = document.elementsFromPoint(x, y).find((other) => !element.contains(other));
	const control = below?.closest<HTMLElement>("a, button, input, textarea");
	if (!control || control.closest("[data-sticker-id]")) return false;
	const { width, height } = control.getBoundingClientRect();
	if (width * height > 40000) return false;
	control.click();
	control.focus({ preventScroll: true });
	return true;
}

export function PlacedSticker({ sticker, isSelected, onSelect, onLift, onHover, onDrop, onCancel, onNudge, onPeelOff }: PlacedStickerProps) {
	const elementRef = useRef<HTMLDivElement>(null);
	const dragRef = useRef({ offsetX: 0, offsetY: 0, x: 0, y: 0, lifted: null as LiftedSticker | null });

	const startDrag = useEffectEvent((event: PointerEvent) => {
		const box = elementRef.current!.getBoundingClientRect();
		elementRef.current!.dataset.held = "true";
		dragRef.current = {
			offsetX: box.left + box.width / 2 - event.clientX,
			offsetY: box.top + box.height / 2 - event.clientY,
			x: event.clientX,
			y: event.clientY,
			lifted: null,
		};
	});

	const moveDrag = useEffectEvent((deltaX: number, deltaY: number, event: PointerEvent) => {
		const drag = dragRef.current;
		if (!drag.lifted) {
			if (Math.hypot(deltaX, deltaY) < 7) return;
			drag.lifted = liftSticker(elementRef.current!, { x: drag.x + drag.offsetX, y: drag.y + drag.offsetY, rotation: sticker.rotation });
			elementRef.current!.style.opacity = "0";
			onLift();
		}
		drag.x = event.clientX;
		drag.y = event.clientY;
		drag.lifted.moveTo(drag.x + drag.offsetX, drag.y + drag.offsetY);
		onHover(drag.x, drag.y);
	});

	const endDrag = useEffectEvent(({ isCancelled }: DragRelease) => {
		const { lifted, x, y, offsetX, offsetY } = dragRef.current;
		dragRef.current.lifted = null;
		const element = elementRef.current!;
		delete element.dataset.held;
		if (!lifted) {
			if (!isCancelled && !pressControlBelow(element, x, y)) onSelect();
			return;
		}
		element.style.opacity = "";
		if (isCancelled) onCancel();
		else onDrop({ x, y }, { x: x + offsetX, y: y + offsetY }, lifted);
		lifted.drop();
	});

	useEffect(() => {
		const drag = dragRef;
		const stop = listenForDrag(elementRef.current!, {
			onStart: (event) => startDrag(event),
			onMove: (deltaX, deltaY, event) => moveDrag(deltaX, deltaY, event),
			onEnd: (release) => endDrag(release),
		}, { holdToDrag: true });
		return () => {
			stop();
			drag.current.lifted?.drop();
		};
	}, []);

	const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		if (event.target !== event.currentTarget) return;
		const step = arrowStep(event.key, 16);
		if (event.key === "Delete" || event.key === "Backspace") onPeelOff();
		else if (step) onNudge(step, event.currentTarget.parentElement!);
		else return;
		event.preventDefault();
	};

	return (
		<div
			aria-label={`Sticker: ${stickerNames[sticker.kind]}. Arrow keys move it, Delete peels it off.`}
			className={styles.placed}
			data-selected={isSelected || undefined}
			data-sticker-id={sticker.id}
			onKeyDown={handleKeyDown}
			ref={elementRef}
			role='group'
			style={{ left: `${sticker.x}%`, top: `${sticker.y}%`, rotate: `${sticker.rotation}deg` }}
			tabIndex={0}
		>
			<StickerFace kind={sticker.kind} />
			<svg aria-hidden className={styles.grip}>
				<use href={`#sticker-glue-${sticker.kind}`} />
			</svg>
			<button aria-label='Peel this sticker off' className={styles.remove} data-no-drag onClick={onPeelOff} tabIndex={-1} type='button'>
				<Xmark aria-hidden className='size-4' />
			</button>
		</div>
	);
}
