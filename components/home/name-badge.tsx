"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { hangBadge } from "@/components/home/hang-badge";
import { Logo } from "@/components/logo";
import { TestBars } from "@/components/test-bars";
import { unlockStickerEvent } from "@/lib/sticker-unlocks";
import styles from "./name-badge.module.css";

const edgeLayers = [-2, -1, 0, 1, 2];

/** Daniel's staff badge on a lanyard. Noah has one too, on the back. */
export function NameBadge() {
	const lanyardRef = useRef<HTMLDivElement>(null);
	const [isFlipped, setIsFlipped] = useState(false);

	useEffect(() => {
		if (!lanyardRef.current) return;
		return hangBadge(lanyardRef.current, (isBack) => {
			setIsFlipped(isBack);
			if (isBack) window.dispatchEvent(new CustomEvent(unlockStickerEvent, { detail: "noah" }));
		});
	}, []);

	return (
		<div className={styles.lanyard} ref={lanyardRef}>
			<svg aria-hidden className={styles.strap}>
				<path d='M0 -40V-20' data-part='strap' id='lanyard-strap' />
				<text dy='4'>
					<textPath href='#lanyard-strap'>{"THEDANNICRAFT   ".repeat(16).trim()}</textPath>
				</text>
			</svg>
			<button aria-label='Staff badge of Daniel Trui, developer. Flip it over to meet Noah, the dog.' aria-pressed={isFlipped} className={styles.badge} data-part='badge' type='button'>
				<span aria-hidden className={styles.clip} />
				<span aria-hidden className={styles.card} data-part='card'>
					{edgeLayers.map((depth) => (
						<i className={styles.edge} key={depth} style={{ transform: `translateZ(${depth}px)` }} />
					))}
					<span className={`${styles.side} ${styles.front}`}>
						<span className={styles.slot} />
						<span className={styles.picture}>
							<Logo className={styles.logo} crop='tv' size={120} />
						</span>
						<span className={styles.name}>Daniel Trui</span>
						<span className={styles.role}>Developer</span>
						<TestBars className={styles.bars} />
						<span className={styles.shine} data-part='shine' />
					</span>
					<span className={`${styles.side} ${styles.back}`}>
						<span className={styles.slot} />
						<span className={styles.picture}>
							<Image alt='' className={styles.photo} fill loading='eager' sizes='170px' src='/off-air/dog-sunset.webp' />
						</span>
						<span className={styles.name}>Noah</span>
						<span className={styles.role}>Head of Snacks</span>
						<TestBars className={styles.bars} />
						<span className={styles.shine} data-part='shine' />
					</span>
				</span>
			</button>
			<span aria-hidden className={styles.hint} data-avoid-stickers data-part='hint'>
				Flick me
			</span>
		</div>
	);
}
