import { trackOffset } from "@/lib/pinned-scroll";

/** Scrolls the page so that a panel of the sideways track stands in the middle. */
export function scrollToPanel(panel: HTMLElement, behavior: ScrollBehavior) {
	const track = panel.closest<HTMLElement>("[data-build-track]");
	const section = track?.closest("section");
	const windowWidth = document.documentElement.clientWidth;
	const isSideways = track && getComputedStyle(track).flexDirection === "row";
	if (!isSideways || !section) return panel.scrollIntoView({ behavior, block: "center", inline: "center" });

	const maxOffset = track.offsetWidth - windowWidth;
	const share = trackOffset({ left: panel.offsetLeft, width: panel.offsetWidth }, windowWidth, maxOffset) / maxOffset;
	const top = section.getBoundingClientRect().top + window.scrollY;
	window.scrollTo({ top: top + share * (section.offsetHeight - window.innerHeight), behavior });
}
