"use client";

import { Calendar, Hashtag, Persons } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import styles from "@/components/home/build-bot.module.css";

type Entry = { id: number; from: "bot" | "mossyfox" | "you"; content: ReactNode };
type Question = { ask: string; answer: ReactNode };

const questions: Question[] = [
	{
		ask: "Who's in tonight?",
		answer: (
			<>
				Three so far. I&apos;ll ask the others again at six.
				<span className={styles.card}>
					<Persons aria-hidden />
					<span>
						<b>Game night</b>
						mossyfox, zapfruit, lunarbagel
					</span>
				</span>
			</>
		),
	},
	{ ask: "Pick a game", answer: "Kart racing. You all liked it last time, and nobody has to install anything." },
	{
		ask: "Remind us at 8",
		answer: (
			<>
				Done. Everyone gets a message.
				<span className={styles.card}>
					<Calendar aria-hidden />
					<span>
						<b>Tonight, 20:00</b>
						Game night, bring snacks
					</span>
				</span>
			</>
		),
	},
];

const start: Entry[] = [
	{ id: 0, from: "bot", content: "Good morning! Zapfruit has a birthday today. Cake is in the voice channel." },
	{ id: 1, from: "mossyfox", content: "nice, and are we playing tonight?" },
	{ id: 2, from: "bot", content: "Friday is game night, so yes. What should I do?" },
];

function BotFace() {
	return (
		<svg aria-hidden className={styles.face} viewBox='0 0 40 40'>
			<rect className='fill-plum' height='40' rx='12' width='40' />
			<path className='stroke-yellow' d='M20 12V7' strokeLinecap='round' strokeWidth='2.500' />
			<circle className='fill-yellow' cx='20' cy='6.500' r='2.500' />
			<rect className='fill-bone' height='18' rx='6' width='26' x='7' y='12' />
			<circle className='fill-ink' cx='15' cy='20' r='2.500' />
			<circle className='fill-ink' cx='25' cy='20' r='2.500' />
			<path className='stroke-ink' d='M16 25.500q4 2.500 8 0' fill='none' strokeLinecap='round' strokeWidth='1.800' />
		</svg>
	);
}

export function BuildBot() {
	const list = useRef<HTMLUListElement>(null);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const [entries, setEntries] = useState(start);
	const [isTyping, setIsTyping] = useState(false);

	useEffect(() => () => clearTimeout(timer.current), []);
	useEffect(() => {
		list.current?.scrollTo({ top: list.current.scrollHeight });
	}, [entries, isTyping]);

	const add = (from: Entry["from"], content: ReactNode) => setEntries((current) => [...current, { id: current[current.length - 1].id + 1, from, content }].slice(-12));

	const ask = ({ ask: question, answer }: Question) => {
		if (isTyping) return;
		add("you", question);
		window.dispatchEvent(new CustomEvent("tdc:unlock-sticker", { detail: "robot" }));
		setIsTyping(true);
		timer.current = setTimeout(() => {
			setIsTyping(false);
			add("bot", answer);
		}, 900);
	};

	return (
		<div className={styles.window}>
			<p className={styles.channel}>
				<Hashtag aria-hidden />
				game-night
			</p>
			<ul aria-label='Chat with the bot' aria-live='polite' className={styles.messages} ref={list}>
				{entries.map(({ id, from, content }) => (
					<li data-from={from} key={id}>
						{from === "bot" ? <BotFace /> : null}
						{from === "mossyfox" ? (
							<span aria-hidden className={styles.initial}>
								m
							</span>
						) : null}
						<div>
							{from === "you" ? null : <b className={styles.author}>{from === "bot" ? "Beep, your bot" : from}</b>}
							<div className={styles.bubble}>{content}</div>
						</div>
					</li>
				))}
				{isTyping ? (
					<li data-from='bot'>
						<BotFace />
						<div className={`${styles.bubble} ${styles.typing}`}>
							<span className='sr-only'>Beep is writing</span>
							<i />
							<i />
							<i />
						</div>
					</li>
				) : null}
			</ul>
			<div aria-label='Ask the bot' className={styles.questions} role='group'>
				{questions.map((question) => (
					<Button className={styles.question} key={question.ask} onPress={() => ask(question)}>
						{question.ask}
					</Button>
				))}
			</div>
		</div>
	);
}
