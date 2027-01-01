"use client";

import { ArrowUpRightFromSquare } from "@gravity-ui/icons";
import { Button, buttonVariants } from "@heroui/react";
import Image from "next/image";
import { type CSSProperties, type PointerEvent, useEffect, useEffectEvent, useRef, useState } from "react";
import styles from "./facts.module.css";
import { LightSculptures } from "./light-sculptures";
import { useAllSeen } from "@/lib/use-all-seen";

type Picture = { src: string; alt: string; position?: string };

type Fact = {
	title: string;
	text: string;
	color: string;
	textColor?: string;
	link?: { href: string; label: string };
	pictures?: Picture[];
	/** Shows the whole picture on this colour instead of cropping it. */
	background?: string;
	isPixelArt?: boolean;
	hasLights?: boolean;
};

const facts: Fact[] = [
	{
		title: "My first release was a bot",
		text: "I made it in 2021 for a Discord community called GamerForge.",
		color: "var(--yellow)",
		pictures: [{ src: "/projects/gamerforge.webp", alt: "Logo of GamerForge, a server with a shield" }],
		background: "#ff2f4b",
	},
	{
		title: "I first flew at 21",
		text: "Of course I took a photo of the wing.",
		color: "var(--aqua)",
		pictures: [
			{ src: "/facts/first-flight.webp", alt: "Daniel smiling in an airplane seat", position: "50% 35%" },
			{ src: "/facts/first-flight-wing.webp", alt: "View over the wing and the clouds", position: "50% 25%" },
		],
	},
	{
		title: "10,000 people used my bot",
		text: "GlobalDiscord connected chats across servers until I retired it in 2023.",
		color: "var(--red)",
		textColor: "#fff",
		pictures: [{ src: "/projects/globaldiscord.png", alt: "Logo of GlobalDiscord, a speech bubble with a globe" }],
		background: "var(--ink)",
	},
	{
		title: "I met a GitHub co‑founder",
		text: "Scott Chacon, at The Merge in Berlin in June 2024.",
		color: "var(--bone)",
		pictures: [{ src: "/off-air/scott-chacon.webp", alt: "Daniel next to Scott Chacon, both smiling", position: "50% 62%" }],
	},
	{
		title: "I made a card game in 5 days",
		text: "It’s called MonsterBattle Cards, and you can still play it.",
		color: "var(--pink)",
		link: { href: "https://thedannicraft.itch.io/monsterbattle-cards", label: "Play it" },
		pictures: [{ src: "/projects/monsterbattle.png", alt: "Title picture of MonsterBattle Cards", position: "50% 42%" }],
		isPixelArt: true,
	},
	{
		title: "My dog can drive",
		text: "At least Noah thinks so.",
		color: "var(--aqua)",
		pictures: [{ src: "/off-air/dog.webp", alt: "Golden dog Noah behind the steering wheel of a car", position: "50% 62%" }],
	},
	{
		title: "I made lights talk back",
		text: "In 2024 I worked on a trail of light sculptures you can control and chat with from your phone.",
		color: "var(--yellow)",
		hasLights: true,
	},
	{
		title: "I met one of the makers of Doom",
		text: "John Romero, also at The Merge in Berlin.",
		color: "var(--red)",
		textColor: "#fff",
		pictures: [{ src: "/off-air/john-romero.webp", alt: "Daniel next to John Romero, both smiling", position: "50% 45%" }],
	},
	{
		title: "My GitHub profile updates itself",
		text: "Activity Log does it, a tool I made. It writes down what I did last.",
		color: "var(--bone)",
		link: { href: "https://github.com/TheDanniCraft/activity-log", label: "See how" },
		pictures: [{ src: "/projects/activity-log.png", alt: "Logo of Activity Log, an A made of lines with a green one on top" }],
		background: "#0d1117",
	},
	{
		title: "I met Germany’s president",
		text: "Frank-Walter Steinmeier. We took a selfie.",
		color: "var(--pink)",
		pictures: [{ src: "/about/met-steinmeier.webp", alt: "Selfie of Daniel and Frank-Walter Steinmeier, both laughing", position: "50% 45%" }],
	},
	{
		title: "I built Quickdrop for children",
		text: "It lets them take home the great digital things they make.",
		color: "var(--aqua)",
		pictures: [{ src: "/projects/quickdrop.webp", alt: "Logo of Quickdrop, a flying sheet of paper" }],
		background: "var(--bone)",
	},
	{
		title: "I made a game where time kills you",
		text: "It was for a game jam, so we had a deadline, too.",
		color: "var(--red)",
		textColor: "#fff",
		link: { href: "https://thedannicraft.itch.io/time-kills-you", label: "Beat the clock" },
		pictures: [{ src: "/facts/time-kills-you.webp", alt: "A level of Time Kills You with the timer and the red player" }],
		background: "#333",
		isPixelArt: true,
	},
	{
		title: "My old website has no menu",
		text: "You type commands instead. It’s still online.",
		color: "var(--bone)",
		link: { href: "https://terminal.thedannicraft.de", label: "Open it" },
		pictures: [{ src: "/projects/terminal.png", alt: "The old website, it looks like a terminal" }],
		background: "#3a4a55",
	},
	{
		title: "I volunteer in esports",
		text: "I’m a frontend developer at DACH CS, a Counter-Strike league, and helped out at the finals.",
		color: "var(--pink)",
		link: { href: "https://dachcs.de", label: "See the league" },
		pictures: [{ src: "/off-air/stage.webp", alt: "Daniel on the stage of the DACH CS Masters finals", position: "50% 55%" }],
	},
];

/** Cards further down would only stick out at the sides. */
const visibleCards = 5;
const throwDistance = 110;
const leaveTime = 240;

/** A stack of cards: pull the top one away or use the buttons. */
export function Facts() {
	const [current, setCurrent] = useState(0);
	const [leaving, setLeaving] = useState<{ index: number; side: "left" | "right" } | null>(null);
	const see = useAllSeen(facts.length, "stories");
	const seeFact = useEffectEvent(see);
	const gripRef = useRef<{ x: number; y: number } | null>(null);

	useEffect(() => {
		if (!leaving) return;
		const timer = setTimeout(() => {
			const next = (leaving.index + 1) % facts.length;
			setCurrent(next);
			setLeaving(null);
			seeFact(next);
		}, leaveTime);
		return () => clearTimeout(timer);
	}, [leaving]);

	const showNext = (side: "left" | "right" = "right") => {
		if (!leaving) return setLeaving({ index: current, side });
		// Clicked again while a card is still on its way out: that one is gone now and the next one follows.
		const index = (leaving.index + 1) % facts.length;
		setCurrent(index);
		see(index);
		setLeaving({ index, side });
	};
	const showPrevious = () => {
		const previous = (current + facts.length - 1) % facts.length;
		setLeaving(null);
		setCurrent(previous);
		see(previous);
	};

	const letGo = (card: HTMLElement) => {
		gripRef.current = null;
		delete card.dataset.held;
		card.style.transform = "";
	};

	const drag = {
		onPointerDown: (event: PointerEvent<HTMLElement>) => {
			if (event.button !== 0 || leaving || (event.target as Element).closest("a, button")) return;
			gripRef.current = { x: event.clientX, y: event.clientY };
			event.currentTarget.setPointerCapture(event.pointerId);
			event.currentTarget.dataset.held = "";
		},
		onPointerMove: (event: PointerEvent<HTMLElement>) => {
			if (!gripRef.current) return;
			const x = event.clientX - gripRef.current.x;
			const y = event.clientY - gripRef.current.y;
			event.currentTarget.style.transform = `translate(${x}px, ${y * 0.4}px) rotate(${x * 0.045}deg)`;
		},
		onPointerUp: (event: PointerEvent<HTMLElement>) => {
			if (!gripRef.current) return;
			const x = event.clientX - gripRef.current.x;
			letGo(event.currentTarget);
			if (Math.abs(x) > throwDistance) showNext(x > 0 ? "right" : "left");
		},
		onPointerCancel: (event: PointerEvent<HTMLElement>) => letGo(event.currentTarget),
	};

	return (
		<section aria-labelledby='facts-title' className='section-gap relative overflow-x-clip' data-sticker-host='stories'>
			<div className='page-wrap grid items-center gap-x-[clamp(3rem,7vw,7.5rem)] gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]'>
				<div>
					<h2 className='text-title' id='facts-title'>
						Facts about me.
					</h2>
					<p className='mt-6 text-lead'>Pull the top card away to read the next one.</p>
					<div className='mt-8 flex flex-wrap items-center gap-3'>
						<Button aria-label='Previous fact' onPress={showPrevious} variant='outline'>
							Back
						</Button>
						<Button aria-label='Next fact' onPress={() => showNext()} variant='secondary'>
							Next
						</Button>
						<p aria-live='polite' className='ml-2 font-bold'>
							{current + 1} of {facts.length}
							<span className='sr-only'>: {facts[current].title}</span>
						</p>
					</div>
				</div>
				<div className={styles.stack}>
					{facts.map((fact, index) => {
						const depth = (index - current + facts.length) % facts.length;
						const isTop = depth === 0;
						const isNear = depth < 3 || depth === facts.length - 1;
						return (
							<article
								className={styles.card}
								data-hidden={depth >= visibleCards || undefined}
								data-leaving={leaving?.index === index ? leaving.side : undefined}
								data-top={isTop || undefined}
								inert={!isTop}
								key={fact.title}
								style={{ "--card": fact.color, "--card-text": fact.textColor, "--depth": Math.min(depth, visibleCards - 1), zIndex: leaving?.index === index ? undefined : facts.length - depth } as CSSProperties}
								{...(isTop ? drag : {})}
							>
								<h3 className='text-[clamp(1.875rem,3.2vw,3.25rem)]'>{fact.title}</h3>
								{fact.hasLights && isNear ? <LightSculptures /> : null}
								{fact.pictures && isNear ? (
									<div className='mt-4 flex min-h-0 w-full flex-1 gap-2'>
										{fact.pictures.map((picture) => (
											<div className='relative flex-1 overflow-hidden rounded-2xl' key={picture.src} style={{ background: fact.background }}>
												<Image
													alt={picture.alt}
													className={`${fact.background ? "object-contain" : "object-cover"} ${fact.isPixelArt ? "[image-rendering:pixelated]" : ""}`}
													draggable={false}
													fill
													sizes='(min-width: 640px) 500px, 85vw'
													src={picture.src}
													style={{ objectPosition: picture.position }}
													unoptimized={fact.isPixelArt}
												/>
											</div>
										))}
									</div>
								) : null}
								<p className='mt-auto text-pretty pt-4 text-lg font-medium leading-snug'>{fact.text}</p>
								{fact.link ? (
									<a
										className={`${buttonVariants({ variant: "secondary" })} mt-5 [--background:var(--bone)] [--foreground:var(--ink)] [--key-side:rgb(20_12_19/0.45)]`}
										draggable={false}
										href={fact.link.href}
										rel='noreferrer'
										target='_blank'
									>
										{fact.link.label}
										<ArrowUpRightFromSquare aria-hidden className='size-3.5' />
									</a>
								) : null}
							</article>
						);
					})}
				</div>
			</div>
		</section>
	);
}
