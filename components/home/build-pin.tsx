"use client";

import { type FocusEvent, type ReactNode, useRef } from "react";
import { scrollToPanel } from "@/components/home/build-scroll";
import styles from "@/components/home/build.module.css";
import { pinProgress } from "@/lib/pinned-scroll";
import { useMediaQuery } from "@/lib/use-media-query";
import { usePinnedScroll } from "@/lib/use-pinned-scroll";

/** The same condition as in build.module.css. */
const buildPinnedQuery = "(scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 640px)";

/** The page scrolls down, the panels move sideways. On small screens they are normal sections below each other. */
export function BuildPin({ children }: { children: ReactNode }) {
	const section = useRef<HTMLElement>(null);
	const track = useRef<HTMLDivElement>(null);
	const isPinned = useMediaQuery(buildPinnedQuery);

	usePinnedScroll(section, isPinned, ({ scrolled, sectionHeight, windowHeight }) => {
		const share = pinProgress(scrolled, sectionHeight, windowHeight);
		// 100cqw is the width of the window without its scrollbar, 100% the whole track. So nothing has to be measured.
		if (track.current) track.current.style.transform = `translate3d(calc(${share.toFixed(5)} * (100cqw - 100%)), 0, 0)`;
	});

	// Whoever walks through with the Tab key gets to see the panel that has the focus.
	const showFocused = (event: FocusEvent) => {
		const panel = (event.target as HTMLElement).closest<HTMLElement>("[data-panel]");
		if (!isPinned || !panel || !event.target.matches(":focus-visible")) return;
		const box = panel.getBoundingClientRect();
		const windowWidth = document.documentElement.clientWidth;
		if (box.left >= -8 && box.right <= windowWidth + 8) return;

		scrollToPanel(panel, "instant");
	};

	return (
		<section aria-labelledby='build-heading' className={styles.section} id='build' ref={section}>
			<div className={styles.pin}>
				<div className={styles.track} data-build-track data-sticker-host='build-track' onFocus={showFocused} ref={track}>
					{children}
				</div>
			</div>
		</section>
	);
}
