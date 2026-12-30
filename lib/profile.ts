import type { Period } from "@/lib/year-bars";

type Experience = Period & { title: string; period: string; text: string; color: string };

export const experience: Experience[] = [
	{
		title: "Apprentice application developer",
		period: "June 2025 to now",
		from: "2025-06",
		text: "Next to my own work I develop business software for SAP systems with ABAP, Fiori and SQL.",
		color: "bg-red text-white",
	},
	{
		title: "Volunteer at DACH CS",
		period: "January 2026 to now",
		from: "2026-01",
		text: "Frontend developer in the team behind a Counter-Strike league for Germany, Austria and Switzerland. I also helped out at the finals.",
		color: "bg-[#ffb35c] text-ink",
	},
	{
		title: "Founder of Clipify",
		period: "April 2025 to now",
		from: "2025-04",
		text: "A web app that plays a streamer's Twitch clips during breaks. Product, design, development, hosting and support are all me.",
		color: "bg-pink text-ink",
	},
	{
		title: "Web development trainer",
		period: "September 2024 to June 2025",
		from: "2024-09",
		to: "2025-06",
		text: "In my voluntary social year I planned and led a weekly course where teenagers built their first websites. I also built Quickdrop, so children could take their digital projects home.",
		color: "bg-yellow text-ink",
	},
	{
		title: "Light sculptures you can talk to",
		period: "2024",
		from: "2024",
		to: "2024",
		text: "For a public trail of light sculptures I added features that let visitors control the lights from their phones and chat with the sculptures.",
		color: "bg-aqua text-ink",
	},
	{
		title: "Freelance developer",
		period: "May 2022 to now",
		from: "2022-05",
		text: "Websites, web apps, bots and automation for clients. I started on Fiverr and later registered my own business.",
		color: "bg-foreground text-background",
	},
	{
		title: "Technical high school",
		period: "2018 to 2024",
		from: "2018",
		to: "2024",
		text: "Where I also took part in Jugend forscht, a science competition for young people.",
		color: "bg-[#a77ba1]",
	},
];

export const certification = {
	title: "SAP Fiori Application Developer",
	issuer: "Certified by SAP",
	href: "https://www.credly.com/badges/9704e2e4-6e59-4fda-9e4d-5cd785f397ab/public_url",
};

export const award = {
	title: "Special prize for environmental technology",
	issuer: "Deutsche Bundesstiftung Umwelt, 2023",
};

export const courses = ["Web development", "C# and Unity", "Java"];

export const services = [
	{
		title: "Web apps and websites",
		text: "From your first idea to a finished product, with accounts, payments and hosting if you need them.",
		examples: ["clipify", "datadeal"],
	},
	{
		title: "Stream Deck plugins",
		text: "Keys that show live information or start something in your software with one press.",
		examples: ["cs2-companion", "coolify-control"],
	},
	{
		title: "Automation",
		text: "Connecting the tools you already use, so nobody has to copy things over by hand.",
		examples: ["payload-bay", "activity-log"],
	},
];
