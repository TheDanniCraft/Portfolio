const highlights = ["yellow", "aqua", "pink"] as const;

export type Highlight = (typeof highlights)[number];

export const readHighlight = (value: string | undefined): Highlight | null => highlights.find((name) => name === value) ?? null;

/** Yellow is what the page shows until somebody picks a colour. */
export const nextHighlight = (current: Highlight | null) => highlights[(highlights.indexOf(current ?? "yellow") + 1) % highlights.length];

/** The colour lives on <html>, so it lasts until the page is loaded again and every part of the site can follow it. */
export const pageHighlight = {
	subscribe(onChange: () => void) {
		const observer = new MutationObserver(onChange);
		observer.observe(document.documentElement, { attributeFilter: ["data-highlight"] });
		return () => observer.disconnect();
	},
	get: () => readHighlight(document.documentElement.dataset.highlight),
	getOnServer: () => null,
	set(highlight: Highlight) {
		document.documentElement.dataset.highlight = highlight;
	},
};
