"use client";

import { Slider } from "@heroui/react";
import { type CSSProperties, useRef, useState } from "react";
import styles from "@/components/home/build.module.css";
import { unlockStickerEvent } from "@/lib/sticker-unlocks";
import { useMediaQuery } from "@/lib/use-media-query";

const cards = ["bg-yellow", "bg-aqua", "bg-pink"];

const nameOfWidth = (value: number) => (value < 30 ? "Phone" : value < 70 ? "Tablet" : "Computer");

export function BuildScreens() {
	const isSmall = useMediaQuery("(max-width: 767px)");
	const [chosen, setChosen] = useState<number | null>(null);
	/** Which ends of the slider the visitor has seen. It starts at one of them. */
	const ends = useRef(new Set<string>());
	// The example starts in the shape of the device it is looked at with.
	const width = chosen ?? (isSmall ? 0 : 100);

	const resize = (value: number) => {
		if (chosen === null) ends.current.add(isSmall ? "smallest" : "largest");
		setChosen(value);
		if (value > 4 && value < 96) return;
		ends.current.add(value < 50 ? "smallest" : "largest");
		if (ends.current.size === 2) window.dispatchEvent(new CustomEvent(unlockStickerEvent, { detail: "resized" }));
	};

	return (
		<div className={`${styles.panel} ${styles.card} ${styles.screens}`} data-panel data-sticker-host='build-screens'>
			<div className={styles.cardHead}>
				<h3 className={styles.heading}>Websites and apps</h3>
				<p>For a phone, a computer, or both. With accounts, payments and hosting if you need them.</p>
			</div>
			<div className={styles.room}>
				<div aria-hidden className={styles.mini} style={chosen === null ? undefined : ({ "--width": chosen / 100 } as CSSProperties)}>
					<div className={styles.miniSite}>
						<div className={styles.miniNav}>
							<b />
							<strong>Your idea</strong>
							<i />
							<i />
							<em>Join</em>
						</div>
						<div className={styles.miniHero}>
							<p>Your idea, on every screen.</p>
							<em>Try it</em>
						</div>
						<svg className={styles.miniArt} preserveAspectRatio='xMidYMid slice' viewBox='0 0 300 190'>
							<rect className='fill-aqua' height='190' width='300' />
							<circle className='fill-yellow' cx='214' cy='66' r='40' />
							<path className='fill-pink' d='M0 150C60 90 120 100 170 140S260 160 300 120V190H0Z' />
							<path className='fill-red' d='M0 172C80 120 150 150 200 168S280 176 300 160V190H0Z' />
						</svg>
						<div className={styles.miniCards}>
							{cards.map((colour) => (
								<div key={colour}>
									<b className={colour} />
									<i />
								</div>
							))}
						</div>
						<div className={styles.miniTabs}>
							<i />
							<i />
							<i />
							<i />
						</div>
					</div>
				</div>
			</div>
			<div className={styles.widthControl}>
				<span aria-hidden>Phone</span>
				<Slider aria-label='Screen width of the example' className={styles.slider} onChange={(value) => resize(Number(value))} value={width}>
					<Slider.Output className='sr-only'>{({ state }) => nameOfWidth(state.values[0])}</Slider.Output>
					<Slider.Track className={styles.sliderTrack}>
						<Slider.Thumb className={styles.sliderThumb} />
					</Slider.Track>
				</Slider>
				<span aria-hidden>Computer</span>
			</div>
		</div>
	);
}
