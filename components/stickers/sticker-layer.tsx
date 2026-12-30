"use client";

import { useHeadlessConsentUI } from "@c15t/nextjs/headless";
import { Button } from "@heroui/react";
import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { GlueMark } from "@/components/stickers/glue-mark";
import { approachTime, peelAway, shredTime, stickDown, type LiftedSticker } from "@/components/stickers/lifted-sticker";
import { dropConfetti } from "@/components/stickers/shredder-confetti";
import { PlacedSticker } from "@/components/stickers/placed-sticker";
import { fitSticker } from "@/components/stickers/sticker-centers";
import { stickerColors } from "@/components/stickers/sticker-colors";
import { StickerFace } from "@/components/stickers/sticker-face";
import { placeAt, useStickerHosts } from "@/components/stickers/sticker-hosts";
import { StickerNote } from "@/components/stickers/sticker-note";
import { slotAt, StickerShredder, type ShredderState } from "@/components/stickers/sticker-shredder";
import { StickerSheet } from "@/components/stickers/sticker-sheet";
import { throwStickers } from "@/components/stickers/sticker-shower";
import { changeStickers, forgetNews, unlock, useGreeter, useStickers } from "@/components/stickers/sticker-store";
import { useCarriedSticker } from "@/components/stickers/use-carried-sticker";
import { useStickerCatch } from "@/components/stickers/use-sticker-catch";
import { useCornerIsBusy } from "@/components/stickers/use-corner-is-busy";
import { prefersReducedMotion } from "@/lib/animation-loop";
import { pageOf } from "@/lib/sticker-unlocks";
import { addSticker, maxStickers, moveSticker, removeSticker, throwStickersEvent, type PlacedSticker as Sticker, type StickerKind } from "@/lib/stickers";
import styles from "./stickers.module.css";

const maxGlueMarks = 6;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
/** Lifting copies a face that is on the page. In the air there is only the drawing, so the face comes from the template below. */
function createSource(kind: StickerKind, at: { x: number; y: number }, size: number) {
	const source = document.createElement("div");
	source.className = styles.source;
	source.style.setProperty("--sticker-size", `${size}px`);
	source.style.translate = `${at.x - size / 2}px ${at.y - size / 2}px`;
	const face = document.querySelector("[data-sticker-template]")!.firstElementChild!.cloneNode(true) as HTMLElement;
	for (const use of face.querySelectorAll("use")) use.setAttribute("href", use.getAttribute("href")!.replace(/-hi$/, `-${kind}`));
	face.querySelector<HTMLElement>("[style]")!.style.clipPath = `url(#sticker-shape-${kind})`;
	source.append(face);
	document.body.append(source);
	return source;
}

const findSticker = (id: string) => document.querySelector<HTMLElement>(`[data-sticker-id="${id}"]`);

export function StickerLayer() {
	const pathname = usePathname();
	const hosts = useStickerHosts();
	const { stickers, unlocked, news } = useStickers();
	const greeter = useGreeter();
	const { banner, dialog } = useHeadlessConsentUI();
	const isCornerBusy = useCornerIsBusy(hosts);
	const buttonRef = useRef<HTMLButtonElement>(null);
	const [page, setPage] = useState(0);
	const [isSheetOpen, setIsSheetOpen] = useState(false);
	const [selectedId, setSelectedId] = useState<string | null>(null);
	/** The news whose note was already on the screen long enough. */
	const [readNews, setReadNews] = useState<StickerKind[]>([]);
	const [glue, setGlue] = useState<Array<{ id: string; sticker: Sticker }>>([]);
	/** It takes the place of the button while a sticker is dragged. */
	const [shredder, setShredder] = useState<ShredderState>("hidden");
	const shredderRef = useRef<HTMLDivElement>(null);
	const { resolvedTheme } = useTheme();
	const lastThemeRef = useRef(resolvedTheme);

	const hostNamed = (name: string) => hosts.find((host) => host.dataset.stickerHost === name);
	const pageStickers = stickers.filter((sticker) => sticker.path === pathname);

	useEffect(() => {
		window.addEventListener(throwStickersEvent, throwStickers);
		return () => window.removeEventListener(throwStickersEvent, throwStickers);
	}, []);

	useEffect(() => {
		if (lastThemeRef.current === "dark" && resolvedTheme === "light") unlock("lights");
		lastThemeRef.current = resolvedTheme;
	}, [resolvedTheme]);

	useEffect(() => {
		if (shredder !== "shredding") return;
		const timer = setTimeout(() => setShredder("hidden"), approachTime + shredTime + 900);
		return () => clearTimeout(timer);
	}, [shredder]);

	useEffect(() => {
		if (!selectedId) return;
		const deselect = (event: PointerEvent) => event.target instanceof Element && !event.target.closest("[data-sticker-id]") && setSelectedId(null);
		window.addEventListener("pointerdown", deselect);
		return () => window.removeEventListener("pointerdown", deselect);
	}, [selectedId]);

	const closeSheet = useCallback(() => {
		setIsSheetOpen(false);
		// What was found while it was open has been seen.
		forgetNews();
		// The button is hidden until React has closed the sheet.
		requestAnimationFrame(() => buttonRef.current?.focus({ preventScroll: true }));
	}, []);

	const leaveGlue = (sticker: Sticker) => {
		if (prefersReducedMotion()) return;
		setGlue((marks) => [...marks, { id: crypto.randomUUID(), sticker }].slice(-maxGlueMarks));
	};

	const isOverShredder = ({ x, y }: { x: number; y: number }) => {
		const box = shredderRef.current!.getBoundingClientRect();
		// Much bigger than the drawing, for fingers.
		return x > box.left - 34 && y > box.top - 40;
	};

	const showShredder = (point: { x: number; y: number }) => setShredder(isOverShredder(point) ? "open" : "waiting");

	const throwAway = async (kind: StickerKind, lifted: LiftedSticker) => {
		// Where it stands at rest. On the screen it is still a little larger from being pointed at.
		const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = shredderRef.current!;
		const machine = new DOMRect(offsetLeft, offsetTop, offsetWidth, offsetHeight);
		setShredder("shredding");
		unlock("shredded");
		lifted.shred({ x: machine.left + machine.width / 2, y: machine.top + machine.height * slotAt, width: machine.width * 0.7 });
		if (prefersReducedMotion()) return;
		const [colors] = await Promise.all([stickerColors(kind), new Promise((resolve) => setTimeout(resolve, approachTime + 120))]);
		dropConfetti(machine, colors, shredTime / 1000);
	};

	/** Straight from the sheet to the page, or into the shredder. */
	const dropFromSheet = (kind: StickerKind, pointer: { x: number; y: number }, lifted: LiftedSticker) => {
		setShredder("hidden");
		if (isOverShredder(pointer)) void throwAway(kind, lifted);
		else stickOn(kind, { ...lifted.target }, lifted);
	};

	const stickOn = (kind: StickerKind, point: { x: number; y: number }, lifted: LiftedSticker, takesFocus = false) => {
		setIsSheetOpen(false);
		const place = placeAt(point.x, point.y);
		if (!place) return;
		const id = crypto.randomUUID();
		flushSync(() => changeStickers((list) => addSticker(list, { id, path: pathname, kind, rotation: lifted.angle, ...place })));
		const element = findSticker(id);
		if (!element) return;
		stickDown(element, lifted.readPose());
		if (takesFocus) element.focus({ preventScroll: true });
	};
	const { carried, pickUp, letGo } = useCarriedSticker(stickOn);
	useStickerCatch({
		isOff: carried !== null || stickers.length >= maxStickers,
		createSource,
		onDrag: (point) => (point ? showShredder(point) : setShredder("hidden")),
		onDrop: dropFromSheet,
		onHold: pickUp,
	});
	const leavePage = useEffectEvent(letGo);
	// A new page starts with empty hands.
	useEffect(() => () => leavePage(), [pathname]);
	const isWaitingForTap = carried?.by === "touch";
	const isConsentOpen = banner.isVisible || dialog.isVisible;
	const freshNews = news.filter((kind) => !readNews.includes(kind));
	const isNewsShown = !carried && shredder === "hidden" && !isConsentOpen && freshNews.length > 0;
	const isAway = shredder !== "hidden" || (!isWaitingForTap && (isSheetOpen || isConsentOpen || (isCornerBusy && !isNewsShown)));

	useEffect(() => {
		if (!isNewsShown) return;
		const timer = setTimeout(() => setReadNews(news), 5500);
		return () => clearTimeout(timer);
	}, [isNewsShown, news]);

	const dropSticker = (sticker: Sticker, pointer: { x: number; y: number }, center: { x: number; y: number }, lifted: LiftedSticker) => {
		setShredder("hidden");
		if (isOverShredder(pointer)) {
			void throwAway(sticker.kind, lifted);
			return changeStickers((list) => removeSticker(list, sticker.id));
		}
		const place = placeAt(center.x, center.y);
		if (!place) return;
		flushSync(() => changeStickers((list) => moveSticker(list, sticker.id, place)));
		const element = findSticker(sticker.id);
		if (element) stickDown(element, lifted.readPose());
		unlock("peeler");
	};

	const nudgeSticker = (sticker: Sticker, step: { x: number; y: number }, host: HTMLElement) => {
		const x = clamp(sticker.x + (step.x / host.clientWidth) * 100, 1, 99);
		const y = clamp(sticker.y + (step.y / host.clientHeight) * 100, 0, 100);
		changeStickers((list) => moveSticker(list, sticker.id, { host: sticker.host, x, y }));
		unlock("peeler");
	};

	const peelOff = async (sticker: Sticker) => {
		const element = findSticker(sticker.id);
		const hadFocus = element?.contains(document.activeElement);
		leaveGlue(sticker);
		if (element) await peelAway(element);
		changeStickers((list) => removeSticker(list, sticker.id));
		unlock("shredded");
		if (hadFocus) buttonRef.current?.focus({ preventScroll: true });
	};

	return (
		<>
			{pageStickers.map((sticker) => {
				const host = hostNamed(sticker.host);
				return (
					host &&
					createPortal(
						<PlacedSticker
							isSelected={selectedId === sticker.id}
							onCancel={() => {
								setShredder("hidden");
								setGlue((marks) => marks.filter((mark) => mark.sticker.id !== sticker.id));
							}}
							onDrop={(...drop) => dropSticker(sticker, ...drop)}
							onHover={(x, y) => showShredder({ x, y })}
							onLift={() => {
								leaveGlue(sticker);
								void stickerColors(sticker.kind);
								setSelectedId(null);
								setShredder("waiting");
							}}
							onNudge={(step, element) => nudgeSticker(sticker, step, element)}
							onPeelOff={() => void peelOff(sticker)}
							onSelect={() => setSelectedId((id) => (id === sticker.id ? null : sticker.id))}
							sticker={sticker}
						/>,
						host,
						sticker.id,
					)
				);
			})}
			{glue.map(({ id, sticker }) => {
				const host = sticker.path === pathname && hostNamed(sticker.host);
				return host && createPortal(<GlueMark onGone={() => setGlue((marks) => marks.filter((mark) => mark.id !== id))} sticker={sticker} />, host, id);
			})}

			<Button
				aria-controls='sticker-sheet'
				aria-expanded={isSheetOpen}
				aria-label={isWaitingForTap ? "Put it back" : "Open the sticker book"}
				className={`${styles.opener} noscript:hidden`}
				data-away={isAway || undefined}
				data-way-back={isWaitingForTap || undefined}
				data-news={news.length > 0 || undefined}
				data-sticker-opener
				excludeFromTabOrder={isSheetOpen}
				onPress={() => {
					setIsSheetOpen(true);
					// The book opens where the new one is.
					if (news.length) setPage(pageOf(news[news.length - 1]));
					forgetNews();
				}}
				ref={buttonRef}
				variant='outline'
			>
				{isWaitingForTap ? "Put it back" : greeter && <StickerFace className={styles.openerSticker} kind={greeter} style={fitSticker(greeter, 42)} />}
			</Button>
			<div data-sticker-template hidden>
				<StickerFace kind='hi' />
			</div>
			<StickerShredder ref={shredderRef} state={shredder} />
			<StickerNote carried={carried} isBesideSheet={isSheetOpen} news={isNewsShown ? freshNews : []} />
			<StickerSheet
				carried={carried}
				isFull={stickers.length >= maxStickers}
				isShredderShown={shredder !== "hidden"}
				isOpen={isSheetOpen}
				onClose={closeSheet}
				onDragMove={(point) => (point ? showShredder(point) : setShredder("hidden"))}
				onDragOut={dropFromSheet}
				onPickUp={pickUp}
				onTurn={setPage}
				page={page}
				onRemoveAll={() => {
					pageStickers.forEach(leaveGlue);
					changeStickers(() => []);
				}}
				unlocked={unlocked}
			/>
		</>
	);
}
