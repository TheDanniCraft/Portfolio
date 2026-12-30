import { type Example, examples } from "@/lib/examples";
import type { PageInfo } from "@/lib/metadata";

/** One page per kind of business, for people who search for a website for their own. */
export type Industry = {
	slug: string;
	/** Id of the example site that shows it. */
	example: string;
	/** Short name for links, after "Websites for". */
	name: string;
	title: string;
	lead: string;
	search: { title: string; description: string };
	needs: Array<{ title: string; text: string }>;
	/** What the example site does, so visitors know where to look. */
	shown: { intro: string; items: string[] };
	/** What helps to get started. */
	start: string;
};

export const industries: Industry[] = [
	{
		slug: "hair-studios",
		example: "studio",
		name: "Hair studios",
		title: "A website for your hair studio",
		lead: "Your phone rings while you have scissors in your hand. A good site answers the usual questions and takes the appointment request for you.",
		search: { title: "Website for a hair studio or salon", description: "Need a website for your hair studio? Services, prices, your team and appointment requests on one site. Click through a working example by Daniel Trui." },
		needs: [
			{ title: "What it costs and how long it takes", text: "Most people want to know this before they call. Put services, prices and duration in one place that you can change yourself." },
			{ title: "Who will cut my hair", text: "People book a person, not a chair. Show your team with real photos and what each of them likes to do." },
			{ title: "When is there a free slot", text: "Visitors ask for an appointment at any hour. If you already use a booking tool, the site can lead straight into it." },
		],
		shown: { intro: "Whorl is an invented studio with a site that works. You can:", items: ["Pick a shade, a length and a texture and watch the hair change", "See the price and the time for exactly that look", "Take the look with you to the appointment"] },
		start: "A few photos of your studio, your list of services and the way you take appointments today.",
	},
	{
		slug: "restaurants",
		example: "restaurant",
		name: "Restaurants",
		title: "A website for your restaurant",
		lead: "Someone is hungry, standing outside, with a phone in one hand. Your menu, your hours and a table should be two taps away.",
		search: { title: "Website for a restaurant or café", description: "Need a website for your restaurant? A menu that is easy to read on a phone, opening hours and table requests. Try a working example by Daniel Trui." },
		needs: [
			{ title: "What's on the menu", text: "As real text instead of a PDF, so it reads well on a phone and search engines can find your dishes. With notes for vegetarian and vegan food." },
			{ title: "Are you open right now", text: "Hours, holidays and the way to you belong where nobody has to look for them. You can change them yourself." },
			{ title: "Is there a table left", text: "Guests send a request with day, time and number of people. If you use a reservation system, it can be connected instead." },
		],
		shown: { intro: "Oxlamp is an invented evening restaurant with a site that works. You can:", items: ["Read a short menu with prices and vegetarian notes", "Get an idea of the room before you go", "Ask for a table"] },
		start: "Your current menu, your opening hours and a few photos of the food and the room.",
	},
	{
		slug: "workshops",
		example: "craft",
		name: "Workshops",
		title: "A website for your workshop",
		lead: "Your work is better than your website? Show what you make and how you make it, and get requests you can actually do something with.",
		search: { title: "Website for a workshop or trade business", description: "Need a website for your joinery, workshop or trade? Show your work and get useful requests with sizes and materials. Working example by Daniel Trui." },
		needs: [
			{ title: "Can you build this for me", text: "Pictures of finished pieces answer that faster than any text. Sorted by what people look for, such as tables, stairs or kitchens." },
			{ title: "What is it made of", text: "Materials decide about price and feeling. A site can explain the differences better than a small sample on the counter." },
			{ title: "How do I ask for a quote", text: "A form that asks for size, material and a photo saves you the first two phone calls." },
		],
		shown: { intro: "Halflap is an invented joinery with a site that works. You can:", items: ["Push a wooden joint together", "Compare kinds of timber, new and after ten years", "Draw your own piece and start a request with it"] },
		start: "Photos of things you have built, even from your phone, and the questions customers always ask you.",
	},
	{
		slug: "suppliers",
		example: "sales",
		name: "Suppliers",
		title: "A website for your parts business",
		lead: "Your customers know the size, not the article number. Help them find the right part, and they send you a clean list instead of a photo of an old one.",
		search: { title: "Website for a supplier or wholesaler", description: "Need a website for your parts or wholesale business? A product finder with filters and a quote list for buyers. Working example by Daniel Trui." },
		needs: [
			{ title: "Which part fits", text: "Search by size, material or code. Filters that match how your customers think, not how your storage is sorted." },
			{ title: "Do you have it", text: "Stock numbers can come from the system you already use, as long as it lets other programs read them." },
			{ title: "What do ten different ones cost", text: "Buyers collect parts in a list and send one request, so you write one quote instead of ten emails." },
		],
		shown: { intro: "Tolmark is an invented supplier with a site that works. You can:", items: ["Drag a caliper to the size of your part and see what fits", "Tap a part code to learn what each piece of it means", "Collect parts in a quote list"] },
		start: "An export of your products, even as a spreadsheet, and an example of a typical request.",
	},
];

export const industryPath = (industry: Industry) => `/websites/${industry.slug}`;

export function industryExample(industry: Industry): Example {
	const example = examples.find(({ id }) => id === industry.example);
	if (!example) throw new Error(`No example site called ${industry.example}`);
	return example;
}

export function industryPage(industry: Industry): PageInfo {
	return {
		path: industryPath(industry),
		title: industry.search.title,
		description: industry.search.description,
		image: `/og/example-${industry.example}.jpg`,
		imageAlt: `The example site, next to the words: A website for ${industryExample(industry).title.toLowerCase()}`,
	};
}
