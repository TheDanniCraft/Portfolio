"use client";

import { Button } from "@heroui/react";
import { type ReactNode, useState } from "react";
import { BuildBot } from "@/components/home/build-bot";
import styles from "@/components/home/build-examples.module.css";
import { BuildGame } from "@/components/home/build-game";
import { BuildLamp } from "@/components/home/build-lamp";
import { BuildSensors } from "@/components/home/build-sensors";
import { BuildWorkshop } from "@/components/home/build-workshop";
import track from "@/components/home/build.module.css";

type ExampleProps = { id: string; title: string; hint: string; size: string; isChosen: boolean; children: ReactNode };

const names = { workshop: "Tool", game: "Game", bot: "Chat bot", sensors: "Dashboard", lamp: "Light" };
type Name = keyof typeof names;

function Example({ id, title, hint, size, isChosen, children }: ExampleProps) {
	return (
		<li className={`${styles.example} ${size}`} data-chosen={isChosen} data-panel data-sticker-host={`build-${id}`}>
			<div className={styles.caption}>
				<h4>{title}</h4>
				<p>{hint}</p>
			</div>
			<div className={styles.frame}>{children}</div>
		</li>
	);
}

/** On a wide screen all examples pass by. Everywhere else the buttons choose which one is shown. */
export function BuildExamples() {
	const [chosen, setChosen] = useState<Name>("workshop");

	return (
		<div className={styles.examples}>
			<div className={`${track.panel} ${styles.head}`} data-panel data-sticker-host='build-head'>
				<h3 className={track.heading}>And everything else</h3>
				<p>Tools, games, bots, dashboards, lights that answer. I made these five examples just for this page, so go ahead and play with them.</p>
			</div>
			<div aria-label='Choose an example' className={styles.chooser} role='group'>
				{Object.entries(names).map(([id, name]) => (
					<Button aria-pressed={chosen === id} className={styles.choice} key={id} onPress={() => setChosen(id as Name)} variant='outline'>
						{name}
					</Button>
				))}
			</div>
			<ul className={styles.row}>
				<Example hint='Move the repairs along.' id='workshop' isChosen={chosen === "workshop"} size={styles.workshop} title='A tool for your team'>
					<BuildWorkshop />
				</Example>
				<Example hint='It plays by itself until you jump in.' id='game' isChosen={chosen === "game"} size={styles.game} title='A game'>
					<BuildGame />
				</Example>
				<Example hint='Ask it something.' id='bot' isChosen={chosen === "bot"} size={styles.bot} title='A chat bot'>
					<BuildBot />
				</Example>
				<Example hint='Live values and history.' id='sensors' isChosen={chosen === "sensors"} size={styles.sensors} title='A dashboard'>
					<BuildSensors />
				</Example>
				<Example hint='Slide, and the room changes.' id='lamp' isChosen={chosen === "lamp"} size={styles.lamp} title='A light control'>
					<BuildLamp />
				</Example>
			</ul>
		</div>
	);
}
