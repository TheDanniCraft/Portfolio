"use client";

import { type RefObject, useEffect, useEffectEvent } from "react";
import { approach } from "@/lib/pinned-scroll";

export type PinnedFrame = {
	/** Softly followed distance in pixels since the top of the section met the top of the window. */
	scrolled: number;
	sectionHeight: number;
	windowHeight: number;
};

/**
 * Reports where a tall section with a sticky child stands. It measures only when the page changes its size,
 * and draws only while the position moves. The heights come from CSS, so anchors are right before this runs.
 */
export function usePinnedScroll(ref: RefObject<HTMLElement | null>, isPinned: boolean, onFrame: (frame: PinnedFrame) => void, softness = 0.09) {
	const draw = useEffectEvent(onFrame);

	useEffect(() => {
		const section = ref.current;
		if (!section || !isPinned) return;

		let top = 0;
		let sectionHeight = 0;
		let windowHeight = 0;
		let scrolled: number | null = null;
		let request = 0;
		let previousTime = 0;
		let isNear = true;

		const frame = (time: number) => {
			const target = window.scrollY - top;
			const seconds = Math.min(0.05, (time - previousTime) / 1000);
			previousTime = time;
			scrolled = scrolled === null ? target : approach(scrolled, target, seconds, softness);
			draw({ scrolled, sectionHeight, windowHeight });
			request = scrolled === target ? 0 : requestAnimationFrame(frame);
		};
		const wake = () => {
			if (request || !isNear) return;
			previousTime = performance.now();
			request = requestAnimationFrame(frame);
		};
		const measure = () => {
			const box = section.getBoundingClientRect();
			top = box.top + window.scrollY;
			sectionHeight = box.height;
			windowHeight = window.innerHeight;
			wake();
		};

		const sizes = new ResizeObserver(measure);
		sizes.observe(document.body);
		const nearby = new IntersectionObserver(
			([entry]) => {
				isNear = entry.isIntersecting;
				wake();
			},
			{ rootMargin: "60% 0px" },
		);
		nearby.observe(section);
		window.addEventListener("scroll", wake, { passive: true });
		window.addEventListener("resize", measure);
		measure();

		return () => {
			cancelAnimationFrame(request);
			sizes.disconnect();
			nearby.disconnect();
			window.removeEventListener("scroll", wake);
			window.removeEventListener("resize", measure);
		};
	}, [ref, isPinned, softness]);
}
