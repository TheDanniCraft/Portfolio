import { useEffect, useState } from "react";

/** The size of the sticker button and its distance to the edges. */
const cornerSize = 66;
const controls = ["main", "footer"].flatMap((area) => ["a", "button", "input", "textarea"].map((tag) => `${area} ${tag}`)).concat("[data-avoid-stickers]").join(",");

/**
 * True while something people may want to press is in the bottom right corner.
 * The observed area is cut down to that corner, so nothing is measured while scrolling.
 */
export function useCornerIsBusy(hosts: HTMLElement[]) {
	const [isBusy, setIsBusy] = useState(false);

	useEffect(() => {
		const inCorner = new Set<Element>();
		let observer: IntersectionObserver | undefined;

		const observe = () => {
			observer?.disconnect();
			inCorner.clear();
			const { clientWidth, clientHeight } = document.documentElement;
			observer = new IntersectionObserver(
				(entries) => {
					for (const { target, isIntersecting } of entries) {
						if (isIntersecting) inCorner.add(target);
						else inCorner.delete(target);
					}
					setIsBusy(inCorner.size > 0);
				},
				{ rootMargin: `${cornerSize - clientHeight}px 0px 0px ${cornerSize - clientWidth}px` },
			);
			for (const element of document.querySelectorAll(controls)) if (!element.closest("[data-sticker-id]")) observer.observe(element);
		};

		observe();
		let timer: ReturnType<typeof setTimeout>;
		const observeAgain = () => {
			clearTimeout(timer);
			timer = setTimeout(observe, 200);
		};
		window.addEventListener("resize", observeAgain);
		return () => {
			clearTimeout(timer);
			window.removeEventListener("resize", observeAgain);
			observer?.disconnect();
		};
	}, [hosts]);

	return isBusy;
}
