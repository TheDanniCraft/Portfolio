export type ExampleColor = "red" | "yellow" | "aqua" | "pink";

export type Example = {
	id: string;
	tab: string;
	title: string;
	text: string;
	inside: string[];
	color: ExampleColor;
};

/** Self-made sites of invented businesses. The files live in public/examples. */
export const examples: Example[] = [
	{
		id: "restaurant",
		tab: "Restaurant",
		title: "An evening restaurant",
		text: "Guests want to know three things: what's on the menu, when you're open and whether there's a table left.",
		inside: ["Menu", "Opening hours", "Table request"],
		color: "red",
	},
	{
		id: "craft",
		tab: "Workshop",
		title: "A joinery workshop",
		text: "Show the wood, show the work, and make it easy to ask for a quote on something custom.",
		inside: ["Materials", "What they build", "Start a request"],
		color: "yellow",
	},
	{
		id: "sales",
		tab: "Supplier",
		title: "A parts supplier",
		text: "Buyers find the right part fast, collect it in a list and ask for a quote in one go.",
		inside: ["Product finder", "Filters", "Quote list"],
		color: "aqua",
	},
	{
		id: "studio",
		tab: "Hair studio",
		title: "A hair studio",
		text: "Services, the team and a free appointment, without anyone having to pick up the phone.",
		inside: ["Services", "Team", "Appointments"],
		color: "pink",
	},
];

export function exampleUrl(id: string) {
	return `/examples/${id}/index.html`;
}
