"use client";

import { Check, Minus, Plus } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import styles from "@/components/home/scene.module.css";
import { scenePinnedQuery, useSceneTimeline } from "@/components/home/use-scene-timeline";
import { clamp } from "@/lib/pinned-scroll";
import type { SketchKind } from "@/lib/scene-sketch";
import { useMediaQuery } from "@/lib/use-media-query";

const steps = [
	{ title: "You tell me your idea", text: "A chat, a few photos, a sketch on paper. That is enough to start.", scrollTo: 0.22 },
	{ title: "I put the parts in order", text: "What do people need first? That goes where they find it.", scrollTo: 0.5 },
	{ title: "It gets its own look", text: "Colours, lettering and pictures that belong to you and nobody else.", scrollTo: 0.76 },
	{ title: "It goes live", text: "People use it, and you see right away what comes in.", scrollTo: 1 },
];

const times = ["18:00", "19:30", "21:00"];

const describeRequest = (guests: number, time: string) => `${guests} ${guests === 1 ? "guest" : "guests"} at ${time}`;

type PartProps = {
	name: string;
	box: [left: number, top: number, width: number, height: number];
	wire: "bar" | "text" | "line" | "button" | "card" | "image";
	sketch: SketchKind;
	note?: string;
	children: ReactNode;
};

/** One part of the site in its three stages: pen on paper, plain block, finished. */
function Part({ name, box: [left, top, width, height], wire, sketch, note, children }: PartProps) {
	return (
		<div className={styles.part} data-part={name} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}>
			<div aria-hidden className={styles.sketch} data-note={note} data-sketch={sketch} />
			<div aria-hidden className={`${styles.wire} ${styles[`wire-${wire}`]}`} data-wire>
				<i />
				<i />
				<i />
			</div>
			<div className={styles.finished} data-finished>
				{children}
			</div>
		</div>
	);
}

function Laptop({ picture, request, isRequestShown }: { picture: ReactNode; request: string; isRequestShown: boolean }) {
	return (
		<div className={`${styles.device} ${styles.laptop}`} data-device='laptop'>
			<div className={styles.base} data-base />
			<div className={styles.lid}>
				<div className={styles.bezel} data-bezel />
				<div className={styles.screen}>
					<div className={styles.paper} data-paper />
					<div className={styles.site} data-site>
						<div className={styles.wash} data-wash />
						<div className={styles.guides} data-guides />
						<Part box={[4, 4.5, 92, 9]} name='nav' note={"Zitrella      menu   hours   where?"} sketch='bar' wire='bar'>
							<b className={styles.logo}>Zitrella</b>
							<span>Menu</span>
							<span>Hours</span>
							<span>Find us</span>
							<em className={styles.pill}>Book a table</em>
						</Part>
						<Part box={[4, 19, 43, 35]} name='head' note='Say what makes us special' sketch='text' wire='text'>
							<p className={styles.headline}>Lemons, fire and the catch of the day.</p>
						</Part>
						<Part box={[4, 56.5, 38, 8.5]} name='sub' note='where + when' sketch='text' wire='line'>
							<p>
								A small kitchen by the harbour.
								<br />
								Open from Tuesday to Sunday.
							</p>
						</Part>
						<Part box={[4, 67.5, 21, 8.5]} name='button' note='book a table!' sketch='card' wire='button'>
							<em className={styles.pill}>Book a table</em>
						</Part>
						<Part box={[49, 11, 49, 66]} name='art' sketch='image' wire='image'>
							{picture}
						</Part>
						<Part box={[4, 81, 29, 14]} name='card-1' note={"tonight's menu"} sketch='card' wire='card'>
							<b>Tonight</b>
							<p>Sardines, burnt lemon, new potatoes</p>
						</Part>
						<Part box={[35.5, 81, 29, 14]} name='card-2' note='open?' sketch='card' wire='card'>
							<b>Open today</b>
							<p>17:30 to 23:00</p>
						</Part>
						<Part box={[67, 81, 29, 14]} name='card-3' note='map' sketch='card' wire='card'>
							<b>Find us</b>
							<p>Pier 4, the blue door</p>
						</Part>
					</div>
					<div aria-hidden className={styles.toast} data-shown={isRequestShown}>
						<i>
							<Check className='size-5' />
						</i>
						<span>
							<b>New table request</b>
							<span>{request}</span>
						</span>
					</div>
				</div>
			</div>
		</div>
	);
}

function Phone({ picture, onRequest }: { picture: ReactNode; onRequest: (request: string) => void }) {
	const [guests, setGuests] = useState(2);
	const [time, setTime] = useState("19:30");
	const [answer, setAnswer] = useState("");
	const hideAnswer = useRef<ReturnType<typeof setTimeout>>(undefined);

	useEffect(() => () => clearTimeout(hideAnswer.current), []);

	const change = (step: number) => setGuests((current) => clamp(current + step, 1, 8));
	const send = () => {
		const request = describeRequest(guests, time);
		setAnswer(`Thank you! Your request is on its way: ${request}.`);
		clearTimeout(hideAnswer.current);
		hideAnswer.current = setTimeout(() => setAnswer(""), 4200);
		onRequest(request);
	};

	return (
		<div className={`${styles.device} ${styles.phone}`} data-device='phone'>
			<div className={styles.bezel} data-bezel />
			<div className={styles.screen}>
				<div className={styles.paper} data-paper />
				<div className={styles.site} data-site>
					<div className={styles.wash} data-wash />
					<div className={styles.guides} data-guides />
					<Part box={[7, 6.5, 86, 7]} name='nav' note='Zitrella' sketch='bar' wire='bar'>
						<b className={styles.logo}>Zitrella</b>
						<u />
					</Part>
					<Part box={[0, 12.5, 100, 33]} name='art' sketch='image' wire='image'>
						{picture}
					</Part>
					<Part box={[7, 45.5, 86, 14]} name='head' note='What we are!' sketch='text' wire='text'>
						<p className={styles.headline}>Lemons, fire, fish.</p>
					</Part>
					<Part box={[7, 60.5, 86, 25]} name='book' note='when? how many?' sketch='card' wire='card'>
						<div className={styles.guests}>
							<Button aria-label='One guest less' className={styles.count} isIconOnly onPress={() => change(-1)}>
								<Minus aria-hidden />
							</Button>
							<output aria-live='polite'>
								{guests} {guests === 1 ? "guest" : "guests"}
							</output>
							<Button aria-label='One guest more' className={styles.count} isIconOnly onPress={() => change(1)}>
								<Plus aria-hidden />
							</Button>
						</div>
						<div aria-label='Time' className={styles.times} role='group'>
							{times.map((option) => (
								<Button aria-pressed={option === time} className={styles.time} key={option} onPress={() => setTime(option)}>
									{option}
								</Button>
							))}
						</div>
					</Part>
					<Part box={[7, 87, 86, 10]} name='button' note='table please!' sketch='card' wire='button'>
						<Button className={styles.ask} onPress={send}>
							Ask for a table
						</Button>
					</Part>
				</div>
				<div className={styles.answer} data-shown={answer !== ""} role='status'>
					{answer}
				</div>
			</div>
			<div className={styles.island} data-bezel />
		</div>
	);
}

type SceneStageProps = { className: string; picture: ReactNode; children: ReactNode };

export function SceneStage({ className, picture, children }: SceneStageProps) {
	const section = useRef<HTMLElement>(null);
	const isPinned = useMediaQuery(scenePinnedQuery);
	const [step, setStep] = useState(0);
	const [isLive, setIsLive] = useState(false);
	const [request, setRequest] = useState({ text: describeRequest(2, "19:30"), isArriving: false });
	const arrival = useRef<ReturnType<typeof setTimeout>>(undefined);

	useSceneTimeline(section, isPinned, { onStep: setStep, onLive: setIsLive });
	useEffect(() => () => clearTimeout(arrival.current), []);

	const receive = (text: string) => {
		setRequest((current) => ({ ...current, isArriving: true }));
		clearTimeout(arrival.current);
		arrival.current = setTimeout(() => setRequest({ text, isArriving: false }), 500);
	};

	const goTo = (progress: number) => {
		if (!section.current) return;
		const top = section.current.getBoundingClientRect().top + window.scrollY;
		window.scrollTo({ top: top + (section.current.offsetHeight - window.innerHeight) * progress, behavior: "smooth" });
	};

	const activeStep = isPinned ? step : steps.length - 1;

	return (
		<section aria-labelledby='how-heading' className={`${styles.scene} ${className}`} id='how' ref={section}>
			{children}
			<div className={styles.pin} data-sticker-host='project-scene'>
				<div className={`page-wrap ${styles.layout}`}>
					<div className={styles.copy}>
						<h2 className={styles.title} id='how-heading'>
							Watch a project come together
						</h2>
						<ol className={styles.steps}>
							{steps.map(({ title, text, scrollTo }, index) => (
								<li data-active={index === activeStep} key={title}>
									<span aria-hidden className={styles.number}>
										{index + 1}
									</span>
									{isPinned ? (
										<Button aria-current={index === activeStep ? "step" : undefined} className={styles.stepButton} onPress={() => goTo(scrollTo)} variant='ghost'>
											{title}
										</Button>
									) : (
										<b className={styles.stepTitle}>{title}</b>
									)}
									<p>{text}</p>
								</li>
							))}
						</ol>
					</div>
					<div className={styles.stage} data-stage>
						<Laptop isRequestShown={(isLive || !isPinned) && !request.isArriving} picture={picture} request={request.text} />
						<Phone onRequest={receive} picture={picture} />
						<div aria-hidden className={`${styles.loose} ${styles.lettering}`} data-loose='lettering'>
							<b>Aa</b>
							<span>Lettering</span>
						</div>
						<div aria-hidden className={`${styles.loose} ${styles.colours}`} data-loose='colours'>
							<i />
							<i />
							<i />
							<i />
						</div>
						<div aria-hidden className={`${styles.loose} ${styles.address}`} data-loose='address'>
							<i />
							<span className='max-md:hidden'>zitrella.example</span>
							<span className='md:hidden'>Live</span>
						</div>
					</div>
					<p className={styles.hint} data-hint>
						Go on, ask for a table on the phone. <span>The restaurant is invented. Apps, games and bots start the same way.</span>
					</p>
				</div>
			</div>
		</section>
	);
}
