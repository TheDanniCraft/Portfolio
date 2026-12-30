"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion, startTask, stopTask } from "@/lib/animation-loop";
import { useMounted } from "@/lib/use-mounted";

/** The letters give way when somebody touches them. */
function squashLetters(word: HTMLElement) {
	if (prefersReducedMotion()) return;
	const letters = [...word.querySelectorAll<HTMLElement>("b")].map((element) => ({ element, depth: 0, speed: 0, target: 0 }));
	const controller = new AbortController();
	const { signal } = controller;

	const spring = () => {
		let movement = 0;
		for (const letter of letters) {
			letter.speed = (letter.speed + (letter.target - letter.depth) * 0.16) * 0.78;
			letter.depth += letter.speed;
			movement = Math.max(movement, Math.abs(letter.speed), Math.abs(letter.target - letter.depth));
			letter.element.style.transform = `scale(${(1 + letter.depth * 0.16).toFixed(3)}, ${(1 - letter.depth * 0.42).toFixed(3)})`;
		}
		return movement > 0.001;
	};
	const press = (event: PointerEvent) => {
		const left = word.getBoundingClientRect().left;
		for (const letter of letters) {
			const { offsetLeft, offsetWidth } = letter.element;
			const distance = Math.abs(event.clientX - left - offsetLeft - offsetWidth / 2);
			letter.target = Math.max(0, 1 - distance / offsetWidth / 0.95);
		}
		startTask(spring);
	};
	const release = () => {
		letters.forEach((letter) => (letter.target = 0));
		startTask(spring);
	};

	// One small wave on arrival shows that the word is alive.
	const wave = letters.map((letter, index) =>
		setTimeout(() => {
			letter.speed = 0.34;
			startTask(spring);
		}, 1300 + index * 80),
	);

	word.addEventListener("pointermove", press, { signal });
	word.addEventListener("pointerdown", press, { signal });
	word.addEventListener("pointerleave", release, { signal });
	word.addEventListener("pointercancel", release, { signal });
	return () => {
		controller.abort();
		wave.forEach(clearTimeout);
		stopTask(spring);
	};
}

export function TouchWord({ children }: { children: string }) {
	const wordRef = useRef<HTMLSpanElement>(null);
	const isMounted = useMounted();

	useEffect(() => (isMounted && wordRef.current ? squashLetters(wordRef.current) : undefined), [isMounted]);

	// The server sends the plain word, so search engines read it once.
	if (!isMounted) return <span className='inline-block'>{children}</span>;

	return (
		<span className='relative inline-block whitespace-nowrap' ref={wordRef}>
			<span className='sr-only'>{children}</span>
			{[...children].map((letter, index) => (
				<b aria-hidden className='inline-block origin-[50%_88%] font-[inherit]' key={index}>
					{letter}
				</b>
			))}
		</span>
	);
}
