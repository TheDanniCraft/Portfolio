"use client";

import { useEffect, useRef } from "react";
import { TestBars } from "@/components/test-bars";
import { TvReception } from "@/components/tv-reception";
import { prefersReducedMotion, startTask, stopTask } from "@/lib/animation-loop";
import styles from "./hero-test-card.module.css";

/** The bars go down under the pointer like keys and spring back. */
function pressBars(card: HTMLElement) {
	const stage = card.closest<HTMLElement>("[data-stage]");
	if (!stage || prefersReducedMotion()) return;

	const bars = [...card.querySelectorAll<HTMLElement>("i")].map((element) => ({ element, depth: 0, speed: 0, target: 0 }));
	const controller = new AbortController();
	let box = card.getBoundingClientRect();

	const spring = () => {
		let movement = 0;
		for (const bar of bars) {
			bar.speed = (bar.speed + (bar.target - bar.depth) * 0.075) * 0.8;
			bar.depth += bar.speed;
			movement = Math.max(movement, Math.abs(bar.speed), Math.abs(bar.target - bar.depth));
			bar.element.style.translate = `0 ${(bar.depth * 100).toFixed(2)}%`;
		}
		return movement > 0.0005;
	};
	const press = (event: PointerEvent) => {
		const position = ((event.clientX - box.left) / box.width) * bars.length - 0.5;
		bars.forEach((bar, index) => (bar.target = Math.max(0, 0.24 - Math.abs(index - position) * 0.13)));
		startTask(spring);
	};
	const release = () => {
		bars.forEach((bar) => (bar.target = 0));
		startTask(spring);
	};

	stage.addEventListener("pointerenter", () => (box = card.getBoundingClientRect()), { signal: controller.signal });
	stage.addEventListener("pointermove", press, { signal: controller.signal });
	stage.addEventListener("pointerleave", release, { signal: controller.signal });
	return () => {
		controller.abort();
		stopTask(spring);
	};
}

export function HeroTestCard({ className }: { className: string }) {
	const cardRef = useRef<HTMLDivElement>(null);

	useEffect(() => (cardRef.current ? pressBars(cardRef.current) : undefined), []);

	return (
		<div className={className} ref={cardRef}>
			<div className={styles.screen}>
				<TestBars barClassName={styles.bar} className={styles.bars} />
				<TvReception />
			</div>
		</div>
	);
}
