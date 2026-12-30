"use client";

import { Slider } from "@heroui/react";
import { type CSSProperties, useState } from "react";
import styles from "@/components/home/build-lamp.module.css";
import { describeLight, lampLight } from "@/lib/lamp-light";
import { unlockStickerEvent } from "@/lib/sticker-unlocks";

/** A room at night. The lamp and everything it shines on take the colour from --light. */
function Room() {
	return (
		<svg aria-hidden className={styles.room} preserveAspectRatio='xMinYMax slice' viewBox='0 0 480 480'>
			<rect fill='#33204a' height='480' width='900' />
			<rect className={styles.lit} height='480' opacity='.34' width='900' />
			<rect fill='#1a1030' height='150' rx='8' width='112' x='28' y='62' />
			<circle cx='104' cy='98' fill='#fff3d1' r='13' />
			<path d='M56 100h2M72 130h2M50 150h2M98 146h2' stroke='#fff' strokeLinecap='round' strokeWidth='3' />
			<path d='M84 62v150M28 137h112' stroke='#4c3266' strokeWidth='6' />
			<path d='M20 212h128' stroke='#4c3266' strokeLinecap='round' strokeWidth='10' />
			<path className={styles.beam} d='M176 186H264L352 480H60z' />
			<rect fill='#1d1230' height='74' width='900' y='406' />
			<ellipse className={styles.lit} cx='196' cy='428' opacity='.55' rx='176' ry='20' />
			<path d='M8 330q0-22 22-22h104q22 0 22 22v66H8z' fill='#7a3f72' />
			<rect fill='#8f4c85' height='44' rx='14' width='172' x='-4' y='360' />
			<path d='M12 404v14M148 404v14' stroke='#1a1030' strokeLinecap='round' strokeWidth='9' />
			<rect className={styles.lit} height='38' opacity='.85' rx='9' transform='rotate(-10 104 340)' width='44' x='82' y='322' />
			<path d='M220 186V418' stroke='#120a1e' strokeLinecap='round' strokeWidth='7' />
			<path d='M186 420h68' stroke='#120a1e' strokeLinecap='round' strokeWidth='11' />
			<path d='M190 122h60l26 66H164z' fill='#4c3266' />
			<path d='M330 372h52l-7 46h-38z' fill='#e0764a' />
			<path
				d='M356 374C354 330 326 316 312 318 314 344 332 366 356 374zM356 374C352 322 366 292 386 286 394 322 380 356 356 374zM356 374C366 344 390 332 408 338 402 360 380 374 356 374z'
				fill='#3f9b6b'
			/>
			<rect className={styles.night} height='480' width='900' />
			<path className={styles.lit} d='M190 122h60l26 66H164z' />
		</svg>
	);
}

type LightSliderProps = { label: string; value: number; kind: "tone" | "brightness"; onChange: (value: number) => void };

function LightSlider({ label, value, kind, onChange }: LightSliderProps) {
	return (
		<Slider aria-label={label} className={styles.slider} onChange={(next) => onChange(Number(next))} value={value}>
			<span aria-hidden className={styles.label}>
				{label}
			</span>
			<Slider.Track className={`${styles.track} ${styles[kind]}`}>
				<Slider.Thumb className={styles.thumb} />
			</Slider.Track>
		</Slider>
	);
}

export function BuildLamp() {
	const [tone, setTone] = useState(18);
	const [brightness, setBrightness] = useState(90);
	const dim = (value: number) => {
		setBrightness(value);
		if (value === 0) window.dispatchEvent(new CustomEvent(unlockStickerEvent, { detail: "dimmed" }));
	};
	const { rgb, glow, shade } = lampLight(tone, brightness);

	return (
		<div className={styles.window} style={{ "--light": `rgb(${rgb.join(" ")})`, "--glow": glow, "--shade": shade } as CSSProperties}>
			<Room />
			<div className={styles.phone}>
				<span aria-hidden className={styles.island} />
				<div className={styles.screen}>
					<p className={styles.name}>Living room</p>
					<p className={styles.state}>{describeLight(tone, brightness)}</p>
					<span aria-hidden className={styles.bulb} />
					<LightSlider kind='brightness' label='Brightness' onChange={dim} value={brightness} />
					<LightSlider kind='tone' label='Colour' onChange={setTone} value={tone} />
				</div>
			</div>
		</div>
	);
}
