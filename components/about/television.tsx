"use client";

import { ToggleButton, ToggleButtonGroup } from "@heroui/react";
import Image from "next/image";
import { type CSSProperties, useState } from "react";
import { TvReception } from "@/components/tv-reception";
import styles from "./television.module.css";
import { PeopleIMet } from "./people-i-met";
import { TvFrame } from "./tv-frame";
import { useAllSeen } from "@/lib/use-all-seen";

type Channel = { name: string; color: string; textColor?: string } & ({ src: string; alt: string; caption: string; position?: string } | { isPeople: true });

const channels: Channel[] = [
	{ name: "Me", src: "/about/studio.webp", alt: "Portrait of Daniel in blue glasses", caption: "The official photo", position: "50% 25%", color: "var(--yellow)" },
	{ name: "Noah", src: "/off-air/dog-teddy.webp", alt: "Golden dog Noah asleep on a sofa, head on a big teddy bear", caption: "Noah. Out of office.", color: "var(--aqua)" },
	{ name: "Beach", src: "/about/beach-sea.webp", alt: "Daniel laughing on a beach, the sea behind", caption: "Somewhere with more sand", color: "var(--pink)" },
	{ name: "People I met", isPeople: true, color: "var(--red)", textColor: "#fff" },
	{ name: "Gamescom", src: "/off-air/gamescom-dev-2.webp", alt: "Daniel laughing in the sun with a staff badge at gamescom dev", caption: "Support team at gamescom dev 2026. Badge included.", position: "55% 50%", color: "var(--bone)" },
];

export function Television() {
	const [current, setCurrent] = useState(0);
	const [switches, setSwitches] = useState(0);
	const see = useAllSeen(channels.length, "channels");
	const channel = channels[current];

	const switchTo = (next: number) => {
		if (next === current) return;
		setCurrent(next);
		setSwitches(switches + 1);
		see(next);
	};

	return (
		<TvFrame
			controls={
				<ToggleButtonGroup
					aria-label='Change the channel'
					className={styles.keys}
					disallowEmptySelection
					isDetached
					onSelectionChange={(keys) => {
						const [key] = keys;
						if (key !== undefined) switchTo(Number(key));
					}}
					selectedKeys={[String(current)]}
					selectionMode='single'
				>
					{channels.map((entry, index) => (
						<ToggleButton
							aria-label={`Channel ${index + 1}: ${entry.name}`}
							className={styles.key}
							id={String(index)}
							key={entry.name}
							style={{ "--channel": entry.color, "--channel-text": entry.textColor } as CSSProperties}
						>
							{index + 1}
						</ToggleButton>
					))}
				</ToggleButtonGroup>
			}
			label={"isPeople" in channel ? undefined : `CH ${current + 1}`}
			overlay={<TvReception switches={switches} />}
		>
			{"isPeople" in channel ? (
				<PeopleIMet />
			) : (
				<figure className='absolute inset-0'>
					<Image alt={channel.alt} className='object-cover' fill key={channel.src} preload={current === 0} sizes='(min-width: 1024px) 46vw, 92vw' src={channel.src} style={{ objectPosition: channel.position }} />
					<figcaption aria-live='polite' className='absolute bottom-3.5 left-3.5 max-w-[calc(100%-1.75rem)] rounded-xl bg-ink px-4 py-2 font-semibold leading-tight text-bone'>
						{channel.caption}
					</figcaption>
				</figure>
			)}
		</TvFrame>
	);
}
