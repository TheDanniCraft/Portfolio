"use client";

import type { gsap as Gsap } from "gsap";
import { type RefObject, useEffect, useEffectEvent, useRef } from "react";
import { clamp, currentStep, pinProgress } from "@/lib/pinned-scroll";
import { penStrokes, type SketchKind, sketchLines } from "@/lib/scene-sketch";
import { type PinnedFrame, usePinnedScroll } from "@/lib/use-pinned-scroll";

/** The same condition as in scene.module.css. */
export const scenePinnedQuery = "(scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-height: 640px)";

/** When each of the four steps begins, in seconds of the timeline. */
const stepStarts = [0, 2.55, 4.95, 7.65];

/** How large the plain blocks are while they lie around. Smaller than in the layout, so that none covers another. */
const scatteredScale = 0.6;

/** Where the middle of each plain block lies before it finds its place, clear of the places that are filled earlier: x and y in percent of the screen, then the turn in degrees. */
const scattered = {
	laptop: [[34, 8, -5], [42, 38, -9], [38, 63, 7], [37, 75, -8], [88, 34, 11], [14, 88, 10], [42, 88, -8], [74, 86, 13]],
	phone: [[30, 6, -10], [72, 25, 9], [18, 54, 11], [80, 77, -9], [24, 94, 13]],
};

/** Which colour of the palette belongs to which parts, in the order of the swatches. The first one is the background. */
const colourPlan = [
	{ lands: "site", parts: ["art"], leaves: 5.45 },
	{ lands: "button", parts: ["nav", "button"], leaves: 5.95 },
	{ lands: "head", parts: ["head", "sub"], leaves: 5.8 },
	{ lands: "card-2", parts: ["card-1", "card-2", "card-3", "book"], leaves: 5.65 },
];

const svgNode = (name: string, attributes: Record<string, string>) => {
	const node = document.createElementNS("http://www.w3.org/2000/svg", name);
	for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
	return node;
};

type PenMove = { from: number; to: number; at: (part: number) => { x: number; y: number } };

/** Puts the pen drawing into every part and draws it line by line and letter by letter, with a pencil that leads the way. */
function drawSketch(gsap: typeof Gsap, device: HTMLElement, drawing: gsap.core.Timeline) {
	const site = device.querySelector<HTMLElement>("[data-site]")!;
	const moves: PenMove[] = [];
	let time = 0;

	[...device.querySelectorAll<HTMLElement>("[data-sketch]")].forEach((holder, index) => {
		const part = holder.parentElement!;
		const width = holder.offsetWidth;
		const height = holder.offsetHeight;
		const { line, mark } = sketchLines(holder.dataset.sketch as SketchKind, width, height, 77 + index);

		const svg = svgNode("svg", { viewBox: `0 0 ${width} ${height}` });
		holder.replaceChildren(svg);
		const strokes = [...penStrokes(line).map((d) => ({ d })), ...penStrokes(mark).map((d) => ({ d, "data-mark": "" }))];
		for (const attributes of strokes) {
			const path = svgNode("path", { ...attributes, pathLength: "1", "stroke-dasharray": "1 2" }) as SVGPathElement;
			svg.append(path);
			const length = path.getTotalLength();
			// Long lines are drawn faster, the way a hand does it.
			const duration = Math.sqrt(length) / 60;
			drawing.fromTo(path, { strokeDashoffset: 1.02 }, { strokeDashoffset: 0, duration }, time);
			moves.push({
				from: time,
				to: time + duration,
				at: (progress) => {
					const point = path.getPointAtLength(length * progress);
					return { x: part.offsetLeft + holder.offsetLeft + point.x, y: part.offsetTop + holder.offsetTop + point.y };
				},
			});
			time += duration;
		}

		if (!holder.dataset.note) return;
		const note = document.createElement("em");
		const text = document.createElement("span");
		const letters = [...holder.dataset.note].map((letter) => Object.assign(document.createElement("span"), { textContent: letter }));
		text.append(...letters);
		note.append(text);
		holder.append(note);
		for (const letter of letters) {
			if (letter.textContent === " ") continue;
			const x = part.offsetLeft + holder.offsetLeft + letter.offsetLeft + letter.offsetWidth;
			const y = part.offsetTop + holder.offsetTop + letter.offsetTop + letter.offsetHeight * 0.8;
			drawing.fromTo(letter, { opacity: 0 }, { opacity: 1, duration: 0.03 }, time);
			moves.push({ from: time, to: time + 0.06, at: () => ({ x, y }) });
			time += 0.06;
		}
	});

	const pencil = svgNode("svg", { viewBox: "0 0 64 64", "data-pencil": "" });
	pencil.append(
		svgNode("path", { d: "M2 62 7 46 18 57Z", fill: "#f3d3a4" }),
		svgNode("path", { d: "M2 62 4 55 9 60Z", fill: "#2a1a27" }),
		svgNode("path", { d: "M7 46 46 7 57 18 18 57Z", fill: "#ffcb2e" }),
		svgNode("path", { d: "M10.700 49.700 49.700 10.700 53.300 14.300 14.300 53.300Z", fill: "#e0a400" }),
		svgNode("path", { d: "M46 7 50 3Q53 0 56 3L61 8Q64 11 61 14L57 18Z", fill: "#ff8fc4" }),
	);
	site.append(pencil);
	gsap.set(pencil, { opacity: 0 });
	const toX = gsap.quickTo(pencil, "x", { duration: 0.14, ease: "power2.out" });
	const toY = gsap.quickTo(pencil, "y", { duration: 0.14, ease: "power2.out" });
	drawing.eventCallback("onUpdate", () => {
		const now = drawing.time();
		const isDrawing = now > 0 && drawing.progress() < 0.998;
		pencil.style.opacity = isDrawing ? "1" : "0";
		const move = isDrawing && moves.find(({ to }) => to >= now);
		if (!move) return;
		const { x, y } = move.at(clamp((now - move.from) / (move.to - move.from), 0, 1));
		toX(x);
		toY(y);
	});
}

type Timelines = { story: gsap.core.Timeline; drawing: gsap.core.Timeline };

function buildTimelines(gsap: typeof Gsap, section: HTMLElement): Timelines {
	const isSmall = window.matchMedia("(max-width: 767px)").matches;
	const laptop = section.querySelector<HTMLElement>("[data-device=laptop]")!;
	const phone = section.querySelector<HTMLElement>("[data-device=phone]")!;
	const stage = section.querySelector<HTMLElement>("[data-stage]")!;
	const [main, second] = isSmall ? [phone, laptop] : [laptop, phone];

	const all = (selector: string) => [...main.querySelectorAll(selector)];
	const one = (name: string) => section.querySelector(`[data-loose=${name}]`);
	const piece = (name: string) => main.querySelector(`[data-piece=${name}]`);
	const site = all("[data-site]");
	const width = main.offsetWidth;
	const height = main.offsetHeight;

	// On a phone the sketch starts in the middle of the stage and moves to its corner at the end.
	const stageBox = stage.getBoundingClientRect();
	const mainBox = main.getBoundingClientRect();
	const start = isSmall
		? {
				x: stageBox.left + stageBox.width / 2 - (mainBox.left + width / 2),
				y: stageBox.top + stageBox.height / 2 - (mainBox.top + height / 2),
				scale: Math.min(1.1, (stageBox.height - 20) / height),
			}
		: { x: 0, y: 0, scale: 1 };

	const story = gsap.timeline({ paused: true, defaults: { ease: "none" } });
	const drawing = gsap.timeline({ paused: true, defaults: { ease: "none" } });

	const swatches = [...one("colours")!.children].map((swatch, index) => {
		const box = swatch.getBoundingClientRect();
		const { lands, parts, leaves } = colourPlan[index];
		const target = (main.querySelector(`[data-part=${lands}]`) ?? main.querySelector(lands === "site" ? "[data-site]" : "[data-part=book]"))!.getBoundingClientRect();
		const middle = { x: mainBox.left + width / 2, y: mainBox.top + height / 2 };
		return {
			swatch,
			leaves,
			parts: parts.flatMap((name) => all(`[data-part=${name}]`)),
			x: middle.x + start.x + (target.left + target.width / 2 - middle.x) * start.scale - (box.left + box.width / 2),
			y: middle.y + start.y + (target.top + target.height / 2 - middle.y) * start.scale - (box.top + box.height / 2),
		};
	});

	drawSketch(gsap, main, drawing);

	gsap.set(site, { overflow: "visible" });
	gsap.set([...all("[data-wash], [data-finished], [data-bezel]"), second, ...section.querySelectorAll("[data-loose]"), ...(isSmall ? [] : all("[data-base]"))], { autoAlpha: 0 });
	gsap.set(all("[data-sketch], [data-paper]"), { opacity: 1 });

	// 1: the paper
	story.fromTo(main, { ...start, rotation: -5 }, { ...start, rotation: -3, duration: 2.2 }, 0);

	// 2: paper away, blocks fly apart and line up
	story
		.to(main, { rotation: 0, duration: 0.8, ease: "power2.inOut" }, 2.5)
		.to(all("[data-paper]"), { yPercent: 26, rotation: 9, autoAlpha: 0, duration: 0.8, ease: "power1.in" }, 2.6)
		.to(all("[data-sketch]"), { autoAlpha: 0, duration: 0.35 }, 2.75)
		.to(all("[data-wire]"), { opacity: 1, duration: 0.35 }, 2.7);
	all("[data-part]").forEach((part, index) => {
		const [left, top, rotation] = scattered[isSmall ? "phone" : "laptop"][index];
		const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = part as HTMLElement;
		const x = (left / 100) * width - offsetLeft - offsetWidth / 2;
		const y = (top / 100) * height - offsetTop - offsetHeight / 2;
		story
			.to(part, { x, y, rotation, scale: scatteredScale, duration: 0.75, ease: "power2.out" }, 2.7 + index * 0.02)
			.to(part, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.5, ease: "back.out(1.4)" }, 3.75 + index * 0.11);
	});
	story.to(all("[data-guides]"), { opacity: 0.7, duration: 0.3 }, 3.6).to(all("[data-guides]"), { opacity: 0, duration: 0.3 }, 5.2);

	// 3: lettering and colours arrive and become the look
	story
		.set(site, { overflow: "hidden" }, 5.3)
		.set(one("lettering"), { autoAlpha: 1 }, 4.7)
		.set(one("colours"), { autoAlpha: 1 }, 4.85)
		.fromTo(one("lettering"), { x: isSmall ? -260 : -520, y: 60, rotation: -40 }, { x: 0, y: 0, rotation: -7, duration: 0.55, ease: "back.out(1.4)" }, 4.75)
		.fromTo(one("colours"), { x: isSmall ? 260 : 620, y: -40, rotation: 36 }, { x: 0, y: 0, rotation: 6, duration: 0.55, ease: "back.out(1.4)" }, 4.9)
		.to(one("colours"), { rotation: 0, backgroundColor: "rgba(255, 255, 255, 0)", boxShadow: "0 0 0 rgba(0, 0, 0, 0)", duration: 0.2 }, 5.45)
		.set(all("[data-wash]"), { autoAlpha: 1 }, 5.75)
		// The first colour lands like a drop of paint and runs to the edges.
		.fromTo(all("[data-wash]"), { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(100% at 50% 50%)", duration: 0.55, ease: "power2.out" }, 5.75)
		.to(one("lettering"), { x: isSmall ? 90 : 180, y: isSmall ? 150 : 170, scale: 0.2, rotation: 0, duration: 0.4, ease: "power2.in" }, 5.75)
		.set(one("lettering"), { autoAlpha: 0 }, 6.15)
		.from(piece("plate"), { scale: 0, rotation: -160, svgOrigin: "300 280", duration: 0.7, ease: "back.out(1.3)" }, 6)
		.from(all("[data-part=head] [data-finished] p"), { scale: 0.7, rotation: -6, transformOrigin: "0 100%", duration: 0.5, ease: "back.out(2)" }, 6.12)
		.from(piece("fish-1"), { x: 460, y: -190, opacity: 0, duration: 0.5, ease: "back.out(1.2)" }, 6.5)
		.from(piece("fish-2"), { x: -460, y: 190, opacity: 0, duration: 0.5, ease: "back.out(1.2)" }, 6.65)
		.from(piece("sprig"), { scale: 0, svgOrigin: "232 196", duration: 0.4, ease: "back.out(2)" }, 6.8);
	[[-300, -240], [300, 120], [-260, 120], [200, -160]].forEach(([x, y], index) => {
		story.from(piece(`slice-${index + 1}`), { x, y, opacity: 0, duration: 0.55, ease: "power2.out" }, 6.75 + index * 0.1);
	});

	for (const { swatch, parts, leaves, x, y } of swatches) {
		const lands = leaves + 0.35;
		story
			.to(swatch, { x, y, rotation: 200, duration: 0.35, ease: "power1.in" }, leaves)
			.to(swatch, { scale: 1.7, opacity: 0, duration: 0.18 }, lands)
			.to(parts.map((part) => part.querySelector("[data-wire]")), { opacity: 0, duration: 0.2, stagger: 0.04 }, lands)
			.to(parts.map((part) => part.querySelector("[data-finished]")), { autoAlpha: 1, duration: 0.2, stagger: 0.04 }, lands);
	}

	// 4: the devices, the address, live
	story.to(all("[data-bezel]"), { autoAlpha: 1, duration: 0.3 }, 7.7);
	if (isSmall) story.to(main, { x: 0, y: 0, scale: 1, duration: 0.7, ease: "power2.inOut" }, 7.8);
	else story.set(all("[data-base]"), { autoAlpha: 1 }, 7.75).from(all("[data-base]"), { y: 260, duration: 0.5, ease: "back.out(1.3)" }, 7.75);
	story
		.set(second, { autoAlpha: 1 }, 7.9)
		.from(second, isSmall ? { x: -420, rotation: -14, duration: 0.75, ease: "back.out(1.2)" } : { x: 420, y: 60, rotation: 22, duration: 0.75, ease: "back.out(1.2)" }, 7.9)
		.set(one("address"), { autoAlpha: 1 }, 8.3)
		.fromTo(one("address"), { y: isSmall ? 300 : -190 }, { y: 0, duration: 0.45, ease: "back.out(1.7)" }, 8.3)
		.from(section.querySelector("[data-hint]"), { opacity: 0, y: 20, duration: 0.35 }, 8.7)
		.to({}, { duration: 1.1 }, 8.9);

	return { story, drawing };
}

type Callbacks = { onStep: (step: number) => void; onLive: (isLive: boolean) => void };

/** Turns scrolling through the section into the story from the paper to the live site. */
export function useSceneTimeline(sectionRef: RefObject<HTMLElement | null>, isPinned: boolean, { onStep, onLive }: Callbacks) {
	const timelines = useRef<Timelines | null>(null);
	const lastFrame = useRef<PinnedFrame | null>(null);
	const reported = useRef({ step: 0, isLive: false });

	const draw = (frame: PinnedFrame) => {
		lastFrame.current = frame;
		if (!timelines.current) return;
		const { story, drawing } = timelines.current;
		const progress = pinProgress(frame.scrolled, frame.sectionHeight, frame.windowHeight);
		story.progress(progress);
		// The empty paper is in full view before the pen starts. It is done before the paper goes away.
		drawing.progress(clamp((frame.scrolled / frame.windowHeight - 0.04) / 0.68, 0, 1));

		const step = currentStep(progress, stepStarts.map((start) => start / story.duration()));
		const isLive = progress > (reported.current.isLive ? 0.86 : 0.94);
		if (step !== reported.current.step) onStep(step);
		if (isLive !== reported.current.isLive) onLive(isLive);
		reported.current = { step, isLive };
	};
	const redraw = useEffectEvent(() => {
		if (lastFrame.current) draw(lastFrame.current);
	});

	usePinnedScroll(sectionRef, isPinned, draw, 0.12);

	useEffect(() => {
		const section = sectionRef.current;
		if (!section || !isPinned) return;

		let isCancelled = false;
		let context: gsap.Context | undefined;
		let rebuild: ReturnType<typeof setTimeout>;
		let width = window.innerWidth;

		const clear = () => {
			context?.revert();
			timelines.current = null;
			for (const holder of section.querySelectorAll("[data-sketch]")) holder.replaceChildren();
			section.querySelector("[data-pencil]")?.remove();
		};
		const build = async () => {
			const { gsap } = await import("gsap");
			if (isCancelled) return;
			clear();
			context = gsap.context(() => {
				timelines.current = buildTimelines(gsap, section);
			}, section);
			redraw();
		};
		// The height changes all the time on a phone when the address bar hides. Only a new width needs new drawings.
		const onResize = () => {
			if (window.innerWidth === width) return;
			width = window.innerWidth;
			clearTimeout(rebuild);
			rebuild = setTimeout(build, 200);
		};

		build();
		window.addEventListener("resize", onResize);
		return () => {
			isCancelled = true;
			clearTimeout(rebuild);
			window.removeEventListener("resize", onResize);
			clear();
		};
	}, [sectionRef, isPinned]);
}
