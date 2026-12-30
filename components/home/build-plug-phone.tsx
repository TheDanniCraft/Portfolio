import { Calendar } from "@gravity-ui/icons";
import { useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import styles from "@/components/home/build-plug.module.css";
import { prefersReducedMotion } from "@/lib/animation-loop";
import { listenForDrag } from "@/lib/drag";
import { useVisitorClock } from "@/lib/use-visitor-clock";

export type PhoneNote = { id: number; text: string };

/** More than three look the same from the front. */
const visibleNotes = 3;

function Note({ note, depth, onDismiss }: { note: PhoneNote; depth: number; onDismiss: () => void }) {
	const ref = useRef<HTMLLIElement>(null);
	const isTop = depth === 0;
	/** Only a message that just came in drops from above. The ones below have been there all along. */
	const [isNew] = useState(isTop);

	/** The further the top one is away, the closer the next ones come: from 0 to 1. */
	const pull = (share: number) => ref.current!.parentElement!.style.setProperty("--pull", String(Math.min(1, share)));

	const flyAway = (from: number, direction: number) => {
		const element = ref.current!;
		if (prefersReducedMotion()) return onDismiss();
		pull(1);
		element.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${direction * 130}%)`, opacity: 0 }], { duration: 220, easing: "ease-out", fill: "forwards" }).onfinish = () => onDismiss();
	};
	const swipeAway = useEffectEvent(flyAway);
	const pullUp = useEffectEvent(pull);

	// Before the next picture is drawn, so the one that takes over stays exactly where it is.
	useLayoutEffect(() => {
		const element = ref.current!;
		if (!isTop) return;
		const list = element.parentElement!;
		let shift = 0;
		const stop = listenForDrag(element, {
			onStart() {
				shift = 0;
			},
			onMove(deltaX) {
				shift = deltaX;
				element.style.transform = `translateX(${deltaX}px)`;
				pullUp((Math.abs(deltaX) / element.offsetWidth) * 1.4);
				element.style.opacity = String(1 - Math.min(0.6, Math.abs(deltaX) / element.offsetWidth));
			},
			onEnd({ speedX, isCancelled }) {
				element.style.transform = element.style.opacity = "";
				const isThrown = Math.abs(speedX) > 500 && Math.sign(speedX) === Math.sign(shift);
				if (!isCancelled && (isThrown || Math.abs(shift) > element.offsetWidth * 0.35)) return swipeAway(shift, Math.sign(shift));
				pullUp(0);
				if (shift && !prefersReducedMotion()) element.animate([{ transform: `translateX(${shift}px)` }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2, 1.3, .4, 1)" });
			},
		});
		return () => {
			stop();
			list.style.removeProperty("--pull");
		};
	}, [isTop]);

	return (
		<li aria-hidden={!isTop || undefined} className={styles.note} data-depth={depth} data-new={isNew || undefined} ref={ref}>
			<i>
				<Calendar aria-hidden />
			</i>
			<p>
				<b>
					New request <small>now</small>
				</b>
				{note.text}. It&apos;s in your calendar.
			</p>
			{isTop ? (
				<button className={styles.dismiss} data-no-drag onClick={() => flyAway(0, 1)} type='button'>
					Dismiss
				</button>
			) : null}
		</li>
	);
}

/** The visitor's phone. New messages lie on top of the older ones and can be swiped away. */
export function BuildPlugPhone({ notes, onDismiss }: { notes: PhoneNote[]; onDismiss: (id: number) => void }) {
	const time = useVisitorClock();

	return (
		<div className={styles.phone} data-plug='phone'>
			<i className={styles.linkEnd} data-plug='link-end' />
			<div className={styles.phoneScreen}>
				<svg aria-hidden className={styles.wallpaper} preserveAspectRatio='xMidYMax slice' viewBox='0 0 180 390'>
					<rect className='fill-plum' height='390' width='180' />
					<circle className='fill-yellow' cx='122' cy='262' r='34' />
					<path className='fill-pink' d='M0 300C40 262 74 268 104 292S152 306 180 280V390H0z' />
					<path className='fill-red' d='M0 332C50 298 90 318 122 330S166 334 180 324V390H0z' />
				</svg>
				<div aria-hidden className={styles.statusBar}>
					<span>{time}</span>
					<svg viewBox='0 0 44 12'>
						<path d='M1 8h2v3H1zM5 6h2v5H5zM9 3.500h2V11H9zM13 1h2v10h-2z' fill='currentColor' />
						<rect fill='none' height='9' rx='2.500' stroke='currentColor' width='18' x='22.500' y='1.500' />
						<rect fill='currentColor' height='6' rx='1.200' width='12' x='24' y='3' />
						<path d='M42 4.500v3' stroke='currentColor' strokeLinecap='round' strokeWidth='1.500' />
					</svg>
				</div>
				<p className={styles.phoneName}>Your phone</p>
				<p aria-hidden className={styles.clock}>
					{time}
				</p>
				{notes.length ? (
					<ul aria-label='Messages on your phone' className={styles.notes}>
						{notes.slice(0, visibleNotes).map((note, depth) => (
							<Note depth={depth} key={note.id} note={note} onDismiss={() => onDismiss(note.id)} />
						))}
					</ul>
				) : (
					<p className={styles.noNote}>No messages</p>
				)}
				<span aria-hidden className={styles.homeBar} />
			</div>
			<span aria-hidden className={styles.island} />
		</div>
	);
}
