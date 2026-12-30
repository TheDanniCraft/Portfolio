"use client";

import { ArrowLeft, ArrowRight } from "@gravity-ui/icons";
import { Button, CloseButton, ProgressBar } from "@heroui/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { liftSticker, pickAngle, type LiftedSticker } from "@/components/stickers/lifted-sticker";
import { stickerColors } from "@/components/stickers/sticker-colors";
import { StickerFace } from "@/components/stickers/sticker-face";
import type { CarriedSticker } from "@/components/stickers/use-carried-sticker";
import { listenForDrag } from "@/lib/drag";
import { bookPages, countFound, isUnlocked, lockedHint, sheetLine, type Discovery } from "@/lib/sticker-unlocks";
import { stickerKinds, stickerNames, type StickerKind } from "@/lib/stickers";
import styles from "./stickers.module.css";

type Point = { x: number; y: number };

type SheetStickerProps = {
	kind: StickerKind;
	isLocked: boolean;
	isCarried: boolean;
	isAskedAbout: boolean;
	/** The line below the book talks about it. */
	onAsk: (isAsking: boolean) => void;
	/** A click or tap: the sticker hangs from the pointer until the next one. */
	onPickUp: (source: HTMLElement, by: CarriedSticker["by"], point: Point) => void;
	/** It was dragged out of the sheet and let go here. */
	onDragOut: (point: Point, lifted: LiftedSticker) => void;
	/** Outside the sheet the shredder wants to know where the pointer is. */
	onDragMove: (point: Point | null) => void;
	onLeaveSheet: (hasLeft: boolean) => void;
};

function SheetSticker({ kind, isLocked, isCarried, isAskedAbout, onAsk, onPickUp, onDragOut, onDragMove, onLeaveSheet }: SheetStickerProps) {
	const buttonRef = useRef<HTMLButtonElement>(null);
	const dragRef = useRef<{ lifted: LiftedSticker; sheet: DOMRect; hasLeft: boolean; pointer: Point } | null>(null);
	/** The browser sends a click after a drag as well. That one is no wish to pick anything up. */
	const wasDraggedRef = useRef(false);
	const pointerTypeRef = useRef("mouse");

	const startDrag = useEffectEvent((event: PointerEvent) => {
		dragRef.current = null;
		wasDraggedRef.current = false;
		pointerTypeRef.current = event.pointerType;
		return !isLocked;
	});

	const moveDrag = useEffectEvent((deltaX: number, deltaY: number, event: PointerEvent) => {
		const button = buttonRef.current!;
		if (!dragRef.current) {
			if (Math.hypot(deltaX, deltaY) < 6) return;
			void stickerColors(kind);
			const box = button.getBoundingClientRect();
			dragRef.current = { lifted: liftSticker(button, { x: box.left + box.width / 2, y: box.top + box.height / 2, rotation: 0 }, pickAngle()), sheet: button.closest("aside")!.getBoundingClientRect(), hasLeft: false, pointer: { x: event.clientX, y: event.clientY } };
			wasDraggedRef.current = true;
			button.dataset.lifted = "true";
		}
		const drag = dragRef.current;
		// On touch the sticker stays visible above the finger.
		drag.lifted.moveTo(event.clientX, event.clientY - (event.pointerType === "touch" ? 34 : 0));
		if (!drag.hasLeft && (event.clientX < drag.sheet.left - 8 || event.clientY < drag.sheet.top - 8)) {
			drag.hasLeft = true;
			onLeaveSheet(true);
		}
		if (drag.hasLeft) onDragMove({ x: event.clientX, y: event.clientY });
		drag.pointer = { x: event.clientX, y: event.clientY };
	});

	const endDrag = useEffectEvent((isCancelled: boolean) => {
		const drag = dragRef.current;
		dragRef.current = null;
		delete buttonRef.current!.dataset.lifted;
		if (!drag) return;
		onLeaveSheet(false);
		if (drag.hasLeft && !isCancelled) onDragOut(drag.pointer, drag.lifted);
		else onDragMove(null);
		drag.lifted.drop();
	});

	useEffect(() => {
		const drag = dragRef;
		const stop = listenForDrag(buttonRef.current!, {
			onStart: (event) => startDrag(event),
			onMove: (deltaX, deltaY, event) => moveDrag(deltaX, deltaY, event),
			onEnd: ({ isCancelled }) => endDrag(isCancelled),
		});
		return () => {
			stop();
			drag.current?.lifted.drop();
		};
	}, []);

	const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
		if (isLocked) return onAsk(true);
		if (wasDraggedRef.current && event.detail !== 0) return;
		const by = event.detail === 0 ? "keyboard" : pointerTypeRef.current === "touch" ? "touch" : "mouse";
		onPickUp(event.currentTarget, by, { x: event.clientX, y: event.clientY });
	};

	return (
		<button
			aria-label={isLocked ? `Not found yet. ${lockedHint(kind)}` : stickerNames[kind]}
			className={styles.sheetSticker}
			data-lifted={isCarried || undefined}
			data-asked={(isLocked && isAskedAbout) || undefined}
			data-locked={isLocked || undefined}
			onClick={handleClick}
			onBlur={() => onAsk(false)}
			onFocus={() => onAsk(true)}
			onMouseEnter={() => onAsk(true)}
			onMouseLeave={() => onAsk(false)}
			ref={buttonRef}
			type='button'
		>
			<StickerFace kind={kind} />
			<span aria-hidden className={styles.stickerName}>
				{isLocked ? "?" : stickerNames[kind]}
			</span>
		</button>
	);
}

type StickerSheetProps = {
	/** They share the corner. */
	isShredderShown: boolean;
	isOpen: boolean;
	page: number;
	onTurn: (page: number) => void;
	unlocked: Discovery[];
	carried: CarriedSticker | null;
	isFull: boolean;
	onClose: () => void;
	onPickUp: (kind: StickerKind, ...from: Parameters<SheetStickerProps["onPickUp"]>) => void;
	onDragOut: (kind: StickerKind, point: Point, lifted: LiftedSticker) => void;
	onDragMove: SheetStickerProps["onDragMove"];
	onRemoveAll: () => void;
};

export function StickerSheet({ isShredderShown, isOpen, page, onTurn, unlocked, carried, isFull, onClose, onPickUp, onDragOut, onDragMove, onRemoveAll }: StickerSheetProps) {
	const closeRef = useRef<HTMLButtonElement>(null);
	const [direction, setDirection] = useState<"left" | "right">();
	const [isTucked, setIsTucked] = useState(false);
	const [message, setMessage] = useState<string | null>(null);
	const [asked, setAsked] = useState<StickerKind | null>(null);

	useEffect(() => {
		if (!isOpen) return;
		closeRef.current?.focus({ preventScroll: true });
		const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
		window.addEventListener("keydown", closeOnEscape);
		return () => window.removeEventListener("keydown", closeOnEscape);
	}, [isOpen, onClose]);

	const askForRoom = () => setMessage("That's a lot of stickers. Take one off first.");
	// A small screen needs the room to see where the sticker goes.
	const isOutOfTheWay = isTucked || isShredderShown || carried?.by === "touch";

	const found = countFound(unlocked);
	/** After the last page comes the first one, so the buttons never go away under the focus. */
	const turnPage = (step: 1 | -1) => {
		setMessage(null);
		setAsked(null);
		setDirection(step > 0 ? "right" : "left");
		onTurn((page + step + bookPages.length) % bookPages.length);
	};

	return (
		<aside aria-label='Sticker book' className={styles.sheet} data-open={isOpen || undefined} data-theme='light' data-tucked={isOutOfTheWay || undefined} id='sticker-sheet' inert={!isOpen} role='dialog'>
			<div className='flex items-center justify-between gap-3'>
				<h2 className='text-[1.625rem] sm:text-3xl'>Sticker book</h2>
				<CloseButton aria-label='Close the sticker book' className='size-11 rounded-xl' onPress={onClose} ref={closeRef} />
			</div>
			<p className='mt-1 leading-snug'>Pick one up and stick it anywhere on this site.</p>
			<ProgressBar aria-label='Stickers found' className={styles.progress} maxValue={stickerKinds.length} value={found} valueLabel={`${found} of ${stickerKinds.length}`}>
				<ProgressBar.Track>
					<ProgressBar.Fill />
				</ProgressBar.Track>
				<ProgressBar.Output />
			</ProgressBar>

			<div className={styles.book}>
				<ul aria-label={`Page ${page + 1} of ${bookPages.length}`} className={styles.page} data-from={direction} key={page}>
					{bookPages[page].map((kind) => (
						<li key={kind}>
							<SheetSticker
								isAskedAbout={asked === kind}
								isCarried={carried?.kind === kind}
								isLocked={!isUnlocked(kind, unlocked)}
								kind={kind}
								onAsk={(isAsking) => {
									setMessage(null);
									setAsked(isAsking ? kind : null);
								}}
								onDragMove={onDragMove}
								onDragOut={(...drop) => {
									if (!isFull) return onDragOut(kind, ...drop);
									onDragMove(null);
									askForRoom();
								}}
								onLeaveSheet={setIsTucked}
								onPickUp={(...from) => {
									if (isFull) return askForRoom();
									setMessage(null);
									onPickUp(kind, ...from);
								}}
							/>
						</li>
					))}
				</ul>
			</div>
			<p className='mt-3 flex min-h-10 items-center text-[0.9375rem] font-semibold leading-tight' role='status'>
				{message ?? sheetLine(asked, unlocked)}
			</p>
			<div className='mt-2 flex items-center gap-2'>
				<Button aria-label='Previous page' className={styles.turn} isIconOnly onPress={() => turnPage(-1)} variant='outline'>
					<ArrowLeft aria-hidden className='size-5' />
				</Button>
				<Button aria-label='Next page' className={styles.turn} isIconOnly onPress={() => turnPage(1)} variant='outline'>
					<ArrowRight aria-hidden className='size-5' />
				</Button>
				<p aria-live='polite' className='ml-1 text-[0.9375rem] font-semibold'>
					<span className='sr-only'>Page </span>
					{page + 1} of {bookPages.length}
				</p>
				<Button
					className='ml-auto min-h-11'
					onPress={() => {
						onRemoveAll();
						setMessage("All stickers are gone, on every page.");
					}}
					variant='outline'
				>
					Remove all
				</Button>
			</div>
		</aside>
	);
}
