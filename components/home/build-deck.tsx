"use client";

import { Button } from "@heroui/react";
import { useTheme } from "next-themes";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "@/components/home/build-deck.module.css";
import { ClockIcon, ColourIcon, CountIcon, LightsIcon, StickersIcon, SurpriseIcon, TestCardIcon } from "@/components/home/build-key-icons";
import { scrollToPanel } from "@/components/home/build-scroll";
import track from "@/components/home/build.module.css";
import { TestBars } from "@/components/test-bars";
import { TvReception } from "@/components/tv-reception";
import { type Highlight, nextHighlight, pageHighlight } from "@/lib/highlight";
import { useClock } from "@/lib/use-clock";
import { reducedMotion, useMediaQuery } from "@/lib/use-media-query";
import { useMounted } from "@/lib/use-mounted";

type Sweep = { from: Highlight | null; x: number; y: number; radius: number };

const colourNames: Record<Highlight, string> = { yellow: "Yellow", aqua: "Aqua", pink: "Pink" };
const keyCount = 6;
/** Outside the component, so a look at another page in between does not start the count again. */
const pressed = new Set<string>();
const surprises = ["build-workshop", "build-game", "build-bot", "build-sensors", "build-lamp", "build-plug", "project-shelf", "off-air", "logo-puzzle"];

const pieceColours = ["red", "yellow", "aqua", "pink", "bone", "plum"];
const between = (from: number, to: number) => from + Math.random() * (to - from);
const makeConfetti = () =>
	Array.from({ length: 110 }, (_, index) => ({
		"--piece": `var(--${pieceColours[index % pieceColours.length]})`,
		"--x": `${between(0, 100)}%`,
		"--y": `${between(4, 94)}%`,
		"--drift": `${between(-90, 90)}px`,
		"--spin": `${between(-900, 900)}deg`,
		"--time": `${between(1500, 2900)}ms`,
		"--wait": `${between(0, 500)}ms`,
	})) as CSSProperties[];

/** Runs once after the given time, unless `isActive` ends before that. */
function useTimeout(isActive: boolean, milliseconds: number, onEnd: () => void) {
	const end = useRef(onEnd);
	useEffect(() => {
		end.current = onEnd;
	});
	useEffect(() => {
		if (!isActive) return;
		const timer = setTimeout(() => end.current(), milliseconds);
		return () => clearTimeout(timer);
	}, [isActive, milliseconds]);
}

type KeyProps = { label: string; value: string; icon: ReactNode; colour?: string; onPress: (key: Element) => void };

function Key({ label, value, icon, colour, onPress }: KeyProps) {
	return (
		<Button className={styles.key} onPress={(event) => onPress(event.target)} style={{ "--key-colour": colour } as CSSProperties}>
			<span className={styles.face} data-lit={colour !== undefined}>
				<small>{label}</small>
				<svg aria-hidden viewBox='0 0 40 40'>
					{icon}
				</svg>
				<b>{value}</b>
			</span>
		</Button>
	);
}

export function BuildDeck() {
	const field = useRef<HTMLDivElement>(null);
	const { resolvedTheme, setTheme } = useTheme();
	const isLight = useMounted() && resolvedTheme === "light";
	const isCalm = useMediaQuery(reducedMotion);
	const time = useClock();
	const highlight = useSyncExternalStore(pageHighlight.subscribe, pageHighlight.get, pageHighlight.getOnServer);
	const [sweep, setSweep] = useState<Sweep | null>(null);
	const [count, setCount] = useState(0);
	const [confetti, setConfetti] = useState<CSSProperties[] | null>(null);
	const [isTestCard, setIsTestCard] = useState(false);
	const [message, setMessage] = useState("Press a key.");

	useTimeout(count === 3, 800, () => setCount(2));
	useTimeout(count === 2, 800, () => setCount(1));
	useTimeout(count === 1, 800, () => {
		setCount(0);
		setConfetti(makeConfetti());
		setMessage("Time is up. Confetti!");
	});
	useTimeout(confetti !== null, 3500, () => setConfetti(null));
	useTimeout(isTestCard, 2600, () => setIsTestCard(false));

	const remember = (key: string) => {
		if (pressed.has(key)) return;
		pressed.add(key);
		if (pressed.size === keyCount) window.dispatchEvent(new CustomEvent("tdc:unlock-sticker", { detail: "deck" }));
	};

	const switchLights = () => {
		remember("lights");
		setTheme(isLight ? "dark" : "light");
		setMessage(isLight ? "Lights off." : "Lights on.");
	};

	const changeColour = (key: Element) => {
		remember("colour");
		const next = nextHighlight(highlight);
		if (field.current && !isCalm) {
			const area = field.current.getBoundingClientRect();
			const button = key.getBoundingClientRect();
			const x = button.left + button.width / 2 - area.left;
			const y = button.top + button.height / 2 - area.top;
			setSweep({ from: highlight, x, y, radius: Math.hypot(Math.max(x, area.width - x), Math.max(y, area.height - y)) });
		}
		pageHighlight.set(next);
		setMessage(`${colourNames[next]}. The whole page joins in.`);
	};

	const throwStickers = () => {
		remember("stickers");
		window.dispatchEvent(new CustomEvent("tdc:throw-stickers"));
		setMessage("Stickers, catch!");
	};

	const startCountdown = () => {
		remember("countdown");
		if (count) return;
		setCount(3);
		setMessage("Wait for it.");
	};

	const showTestCard = () => {
		remember("test-card");
		setIsTestCard(!isTestCard);
		setMessage("Testing, testing.");
	};

	const surprise = () => {
		remember("surprise");
		const targets = surprises.map((name) => document.querySelector<HTMLElement>(`[data-sticker-host=${name}]`)).filter((target) => target !== null);
		const target = targets[Math.floor(Math.random() * targets.length)];
		const behavior = isCalm ? "instant" : "smooth";
		setMessage("Off you went. Welcome back!");
		if (target.closest("[data-build-track]")) scrollToPanel(target, behavior);
		else target.scrollIntoView({ behavior, block: "start" });
	};

	return (
		<div className={styles.panel} data-colour={highlight ?? undefined} data-panel data-sticker-host='build-deck'>
			<div aria-hidden className={styles.field} data-colour={(sweep ? sweep.from : highlight) ?? undefined} ref={field}>
				{sweep ? (
					<i
						data-colour={highlight ?? undefined}
						key={highlight}
						onAnimationEnd={() => setSweep(null)}
						style={{ "--x": `${sweep.x}px`, "--y": `${sweep.y}px`, "--radius": `${sweep.radius}px` } as CSSProperties}
					/>
				) : null}
			</div>
			<div className={styles.text}>
				<h3 className={track.heading}>Stream&nbsp;Deck plugins</h3>
				<p>Real keys on your desk that show something live or start something in your software. These six control this website.</p>
			</div>
			{isTestCard ? (
				<div aria-hidden className={styles.testCard}>
					<TestBars />
					<TvReception />
					<p>Back in a second.</p>
				</div>
			) : null}
			<div className={styles.deck}>
				<p className={styles.display} role='status'>
					{message}
				</p>
				<div aria-label='Keys that control this page' className={styles.keys} role='group'>
					<Key colour={isLight ? "var(--bone)" : undefined} icon={<LightsIcon />} label='Lights' onPress={switchLights} value={isLight ? "On" : "Off"} />
					<Key colour={`var(--${highlight ?? "yellow"})`} icon={<ColourIcon />} label='Colour' onPress={changeColour} value={colourNames[highlight ?? "yellow"]} />
					<Key icon={<StickersIcon />} label='Stickers' onPress={throwStickers} value='Throw' />
					<Key colour={count ? "var(--yellow)" : undefined} icon={count ? <CountIcon count={count} /> : <ClockIcon time={time} />} label='Countdown' onPress={startCountdown} value={time} />
					<Key colour={isTestCard ? "var(--bone)" : undefined} icon={<TestCardIcon />} label='Test card' onPress={showTestCard} value={isTestCard ? "On air" : "Show"} />
					<Key icon={<SurpriseIcon />} label='Surprise' onPress={surprise} value='Go' />
				</div>
			</div>
			{confetti ? (
				<div aria-hidden className={styles.confetti}>
					{confetti.map((style, index) => (
						<i key={index} style={style} />
					))}
				</div>
			) : null}
		</div>
	);
}
