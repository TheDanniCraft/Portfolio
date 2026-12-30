import { type RefObject, useCallback, useEffect } from "react";
import { isFlapTucked, slideProgress } from "@/lib/folder-stack";

/** The folders stick to the top only in this case; examples.module.css uses the same condition. */
const stackQuery = "(min-width: 768px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";

type Layout = { tops: number[]; height: number; stickyTop: number; viewport: number };

/** Where every folder would lie on the page if it did not stick. */
function measure(stack: HTMLElement): Layout {
	const folders = stack.querySelectorAll<HTMLElement>("[data-folder]");
	const gap = Number.parseFloat(getComputedStyle(stack).rowGap) || 0;
	const top = stack.getBoundingClientRect().top + window.scrollY;
	const height = folders[0].offsetHeight;
	let next = top;
	const tops = Array.from(folders, (folder) => {
		const current = next;
		next += folder.offsetHeight + gap;
		return current;
	});
	return { tops, height, stickyTop: Number.parseFloat(getComputedStyle(folders[0]).top) || 0, viewport: window.innerHeight };
}

export function useFolderStack(stackRef: RefObject<HTMLDivElement | null>) {
	const goToFolder = useCallback(
		(index: number) => {
			const stack = stackRef.current;
			if (!stack) return;
			const { tops } = measure(stack);
			const headerSpace = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
			const isStacking = window.matchMedia(stackQuery).matches;
			window.scrollTo({ top: tops[index] - (isStacking ? measure(stack).stickyTop : headerSpace) });
		},
		[stackRef],
	);

	useEffect(() => {
		const stack = stackRef.current;
		if (!stack) return;
		const media = window.matchMedia(stackQuery);
		const folders = Array.from(stack.querySelectorAll<HTMLElement>("[data-folder]"), (element) => ({
			element,
			laptop: element.querySelector<HTMLElement>("[data-screen='laptop']"),
			phone: element.querySelector<HTMLElement>("[data-screen='phone']"),
			progress: -1,
		}));
		let layout = measure(stack);
		let isNear = false;
		let frame = 0;

		const show = (index: number, progress: number, tucked: boolean) => {
			const folder = folders[index];
			folder.element.toggleAttribute("data-tucked", tucked);
			if (folder.progress === progress) return;
			folder.progress = progress;
			if (folder.laptop) folder.laptop.style.translate = progress === 1 ? "" : `0 ${((1 - progress) * 62).toFixed(1)}%`;
			if (folder.phone) folder.phone.style.translate = progress === 1 ? "" : `0 ${((1 - progress) * 95).toFixed(1)}%`;
		};

		const update = () => {
			frame = 0;
			const isStacking = media.matches;
			folders.forEach((_, index) => {
				const top = layout.tops[index] - window.scrollY;
				show(index, isStacking ? slideProgress(top, layout.viewport) : 1, isStacking && index > 0 && isFlapTucked(top - layout.stickyTop, layout.height));
			});
		};
		const requestUpdate = () => {
			if (isNear && !frame) frame = requestAnimationFrame(update);
		};
		const remeasure = () => {
			layout = measure(stack);
			update();
		};

		const visibility = new IntersectionObserver(
			([entry]) => {
				isNear = entry.isIntersecting;
				if (isNear) remeasure();
			},
			{ rootMargin: "30% 0px" },
		);
		// The page above can change its height, which moves the folders.
		const resize = new ResizeObserver(remeasure);
		visibility.observe(stack);
		resize.observe(document.body);
		media.addEventListener("change", remeasure);
		window.addEventListener("scroll", requestUpdate, { passive: true });

		return () => {
			cancelAnimationFrame(frame);
			visibility.disconnect();
			resize.disconnect();
			media.removeEventListener("change", remeasure);
			window.removeEventListener("scroll", requestUpdate);
			folders.forEach((_, index) => show(index, 1, false));
		};
	}, [stackRef]);

	return { goToFolder };
}
