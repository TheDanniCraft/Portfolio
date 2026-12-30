"use client";

import { Button, buttonVariants } from "@heroui/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { dealIn, dealOut, makePhotosMovable, whenLoaded } from "@/components/home/photo-motion";
import { prefersReducedMotion } from "@/lib/animation-loop";
import { offAirPhotos, type OffAirPhoto } from "@/lib/off-air-photos";
import { dealHand } from "@/lib/photo-deal";
import { unlockStickerEvent } from "@/lib/sticker-unlocks";
import { useMounted } from "@/lib/use-mounted";
import styles from "./photo-table.module.css";

const handSize = 6;

type Card = { photo: OffAirPhoto; lean: number; shiftX: number; shiftY: number };
type Hand = { id: number; cards: Card[]; seen: string[] };

/** Only kept until the page is reloaded, nothing about the visit is stored. */
let seenPhotos: string[] = [];

/** Nobody puts photos down in a straight line, so every card lies a little differently. */
function drawHand(id: number, seenBefore: string[]): Hand {
	const { hand, seen } = dealHand(offAirPhotos, handSize, seenBefore);
	const vary = (amount: number) => (Math.random() * 2 - 1) * amount;
	const cards = hand.map((photoId) => ({ photo: offAirPhotos.find((photo) => photo.id === photoId)!, lean: vary(3), shiftX: vary(6), shiftY: vary(5) }));
	return { id, cards, seen };
}

function PhotoCard({ card, seat, isEager }: { card: Card; seat: number; isEager: boolean }) {
	const { photo, lean, shiftX, shiftY } = card;
	const shape = Math.sqrt(photo.width / photo.height).toFixed(3);

	return (
		<li className={styles.seat} data-seat={seat} style={{ "--shape": shape, "--lean": `${lean.toFixed(1)}deg`, translate: `calc(${shiftX.toFixed(1)}% - 50%) calc(${shiftY.toFixed(1)}% - 50%)` } as React.CSSProperties}>
			<figure aria-describedby='photo-hint' className={styles.photo} data-avoid-stickers data-photo tabIndex={0}>
				<Image
					alt={photo.alt}
					className={styles.picture}
					draggable={false}
					height={photo.height}
					loading={isEager ? "eager" : "lazy"}
					sizes='(max-width: 767px) 66vw, 30vw'
					src={`/off-air/${photo.id}.webp`}
					width={photo.width}
				/>
				<figcaption className={styles.caption}>{photo.caption}</figcaption>
			</figure>
		</li>
	);
}

function PhotoHand({ hand, isWaiting }: { hand: Hand; isWaiting: boolean }) {
	const listRef = useRef<HTMLUListElement>(null);

	useEffect(() => makePhotosMovable(listRef.current!), []);

	return (
		<ul className={styles.hand} data-hand={hand.id} data-waiting={isWaiting || undefined} inert={isWaiting} ref={listRef}>
			{hand.cards.map((card, seat) => (
				<PhotoCard card={card} isEager={hand.id > 0} key={card.photo.id} seat={seat} />
			))}
		</ul>
	);
}

function PhotoBoard() {
	const boardRef = useRef<HTMLDivElement>(null);
	const [hand, setHand] = useState(() => drawHand(0, seenPhotos));
	/** The next hand waits outside the page until all its pictures are loaded. */
	const [nextHand, setNextHand] = useState<Hand | null>(null);
	const [isDealing, setIsDealing] = useState(false);

	const prepareNextHand = () => setNextHand((prepared) => prepared ?? drawHand(hand.id + 1, hand.seen));

	useEffect(() => {
		seenPhotos = hand.seen;
	}, [hand]);

	// The first hand is dealt when the table comes into view.
	useEffect(() => {
		const board = boardRef.current!;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				const list = board.querySelector<HTMLElement>("ul")!;
				if (!prefersReducedMotion()) dealIn(list, "middle");
				board.dataset.dealt = "true";
			},
			{ threshold: 0.2 },
		);
		observer.observe(board);
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		if (!isDealing || !nextHand) return;
		let isCurrent = true;
		const [oldList, newList] = [hand.id, nextHand.id].map((id) => boardRef.current!.querySelector<HTMLElement>(`[data-hand="${id}"]`)!);

		const deal = async () => {
			await whenLoaded(newList);
			if (!isCurrent) return;
			if (!prefersReducedMotion()) await dealOut(oldList);
			if (!isCurrent) return;
			if (!prefersReducedMotion()) dealIn(newList, "sides");
			setHand(nextHand);
			setNextHand(null);
			setIsDealing(false);
		};
		void deal();
		return () => {
			isCurrent = false;
		};
	}, [isDealing, hand.id, nextHand]);

	const hands = nextHand ? [hand, nextHand] : [hand];

	return (
		<>
			<div className={styles.board} ref={boardRef}>
				<BoardTitle />
				{hands.map((shownHand) => (
					<PhotoHand hand={shownHand} isWaiting={shownHand.id !== hand.id} key={shownHand.id} />
				))}
			</div>
			<BoardActions>
				<Button
					aria-disabled={isDealing}
					className={styles.action}
					onFocus={prepareNextHand}
					onHoverStart={prepareNextHand}
					onPress={() => {
						if (isDealing) return;
						prepareNextHand();
						setIsDealing(true);
						window.dispatchEvent(new CustomEvent(unlockStickerEvent, { detail: "photos" }));
					}}
					onPressStart={prepareNextHand}
					size='lg'
					variant='outline'
				>
					Deal new photos
				</Button>
			</BoardActions>
			<p className='sr-only' id='photo-hint'>
				Arrow keys move this photo.
			</p>
			<p className='sr-only' role='status'>
				{hand.id > 0 ? `New photos: ${hand.cards.map(({ photo }) => photo.caption).join(" ")}` : ""}
			</p>
		</>
	);
}

const BoardTitle = () => (
	<p aria-hidden className={styles.title}>
		off air
	</p>
);

const BoardActions = ({ children }: { children?: React.ReactNode }) => (
	<div className='relative mt-9 flex flex-wrap justify-center gap-3'>
		<Link className={`${buttonVariants({ variant: "secondary", size: "lg" })} ${styles.action}`} href='/about'>
			More about me
		</Link>
		{children}
	</div>
);

/** The photos are chosen in the browser. Until then an empty table keeps the same space. */
export function PhotoTable() {
	const isMounted = useMounted();
	if (isMounted) return <PhotoBoard />;

	return (
		<>
			<div className={styles.board}>
				<BoardTitle />
			</div>
			<BoardActions />
		</>
	);
}
