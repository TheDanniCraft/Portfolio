"use client";

import { type CSSProperties, useState } from "react";
import { unlockStickerEvent } from "@/lib/sticker-unlocks";
import styles from "./light-sculptures.module.css";

const lights = [
	{ name: "yellow", color: "var(--yellow)" },
	{ name: "aqua", color: "var(--aqua)" },
	{ name: "pink", color: "var(--pink)" },
	{ name: "red", color: "#ff5a4f" },
	{ name: "white", color: "var(--bone)" },
];

const sculptures = [
	{ name: "Angel", src: "/facts/light-angel.webp" },
	{ name: "Heart", src: "/facts/light-heart.webp" },
	{ name: "Candle", src: "/facts/light-candle.webp" },
];

/** Three sculptures in the dark. A press gives one the next colour. */
export function LightSculptures() {
	const [chosen, setChosen] = useState([0, 2, 1]);

	const changeLight = (index: number) => {
		const next = chosen.map((value, at) => (at === index ? (value + 1) % lights.length : value));
		setChosen(next);
		if (next.every((value) => value === next[0])) window.dispatchEvent(new CustomEvent(unlockStickerEvent, { detail: "matched" }));
	};

	return (
		<div className={styles.night}>
			{sculptures.map((sculpture, index) => {
				const light = lights[chosen[index]];
				return (
					<button
						aria-label={`${sculpture.name}, ${light.name} light. Change the colour`}
						className={styles.sculpture}
						key={sculpture.name}
						onClick={() => changeLight(index)}
						style={{ "--light": light.color, "--shape": `url("${sculpture.src}")` } as CSSProperties}
						type='button'
					>
						<span className={styles.glow}>
							<span className={styles.line} />
						</span>
					</button>
				);
			})}
		</div>
	);
}
