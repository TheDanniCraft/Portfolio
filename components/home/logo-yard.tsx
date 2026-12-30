"use client";

import { Button } from "@heroui/react";
import { useEffect, useRef, useState } from "react";
import { createYard, type YardControls } from "@/components/home/logo-yard-motion";
import { Logo } from "@/components/logo";
import { arrowStep } from "@/lib/drag";
import { logoParts, type LogoPart } from "@/lib/logo-puzzle";
import { unlockStickerEvent } from "@/lib/sticker-unlocks";
import { throwStickersEvent } from "@/lib/stickers";
import styles from "./logo-yard.module.css";

/** The figure in the logo file starts here and is drawn in steps of 300. */
const logoOrigin = 947.368;
const logoStep = 300;

const slotStyle = ({ x, y, width, height }: LogoPart) => ({ "--x": x, "--y": y, "--w": width, "--h": height }) as React.CSSProperties;
const viewBoxOf = ({ x, y, width, height }: LogoPart) => [logoOrigin + x * logoStep, logoOrigin + y * logoStep, width * logoStep, height * logoStep].join(" ");

export function LogoYard() {
	const yardRef = useRef<HTMLDivElement>(null);
	const againRef = useRef<HTMLButtonElement>(null);
	const controlsRef = useRef<YardControls | null>(null);
	const [homeParts, setHomeParts] = useState<string[]>([]);
	const isWhole = homeParts.length === logoParts.length;

	useEffect(() => {
		const controls = createYard(yardRef.current!, {
			onHome: (id) => setHomeParts((ids) => (ids.includes(id) ? ids : [...ids, id])),
			onWhole: () => {
				window.dispatchEvent(new CustomEvent(unlockStickerEvent, { detail: "gold" }));
				window.dispatchEvent(new CustomEvent(throwStickersEvent));
			},
		});
		controlsRef.current = controls;
		return controls.stop;
	}, []);

	const moveByKeyboard = (event: React.KeyboardEvent, id: string) => {
		const step = arrowStep(event.key, 1);
		if (!step) return;
		event.preventDefault();
		const isHome = controlsRef.current?.nudge(id, step);
		if (!isHome) return;
		const nextPart = logoParts.find((part) => part.id !== id && !homeParts.includes(part.id));
		if (nextPart) yardRef.current?.querySelector<HTMLElement>(`[data-part="${nextPart.id}"]`)?.focus({ preventScroll: true });
		else requestAnimationFrame(() => againRef.current?.focus({ preventScroll: true }));
	};

	const takeApart = () => {
		setHomeParts([]);
		controlsRef.current?.takeApart();
	};

	return (
		<div className={styles.yard} data-whole={isWhole || undefined} ref={yardRef}>
			<svg aria-hidden className='absolute' height='0' width='0'>
				<symbol id='logo-figure' viewBox='0 0 6000 6000'>
					<Logo size={6000} />
				</symbol>
			</svg>
			<div className={styles.text}>
				<h2 className={styles.title} id='logo-title'>
					My logo fell apart. Can you fix it?
				</h2>
				<p className='mt-4 max-w-[30em] font-medium'>Drag the parts back to where they belong. There&apos;s a small thank you when it&apos;s complete.</p>
				<div className='mt-4 flex min-h-12 flex-wrap items-center gap-x-5 gap-y-2'>
					<p className='font-bold' role='status'>
						{isWhole ? "Done! A gold sticker is waiting in your sticker book." : `${homeParts.length} of ${logoParts.length} parts`}
					</p>
					{isWhole ? (
						<Button className={styles.again} onPress={takeApart} ref={againRef} variant='secondary'>
							Take it apart again
						</Button>
					) : null}
				</div>
			</div>
			<div aria-hidden>
				{logoParts.map((part) => (
					<i className={styles.slot} key={part.id} style={slotStyle(part)} />
				))}
			</div>
			{logoParts.map((part) => {
				const isHome = homeParts.includes(part.id);
				return (
					<button
						aria-label={`${part.name}. Arrow keys move it, and it snaps in when it is close to its place.`}
						className={styles.part}
						data-home={isHome || undefined}
						data-part={part.id}
						disabled={isHome}
						key={part.id}
						onKeyDown={(event) => moveByKeyboard(event, part.id)}
						style={slotStyle(part)}
						type='button'
					>
						<svg aria-hidden viewBox={viewBoxOf(part)}>
							<use height='6000' href='#logo-figure' width='6000' />
						</svg>
					</button>
				);
			})}
			<p aria-hidden className={styles.thanks}>
				Much better. Thank you!
			</p>
		</div>
	);
}
