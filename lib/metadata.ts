import type { Metadata } from "next";
import type { Project } from "@/lib/projects";

export const siteUrl = "https://thedannicraft.de";
export const siteTitle = "Daniel Trui (TheDanniCraft) | Websites, apps, games and bots";
export const siteDescription = "I'm Daniel Trui, a software developer. I build websites, apps, games, bots and tools. Tell me what you have in mind, and I'll build it with you.";

/** What search results and link previews show. The pictures come from `bun run og`. */
export type PageInfo = { path: string; title: string; description: string; image: string; imageAlt: string };

const preview = (name: string) => `/og/${name}.jpg`;

export const pages = {
	home: {
		path: "/",
		title: siteTitle,
		description: siteDescription,
		image: preview("home"),
		imageAlt: "Daniel in front of coloured stripes, next to the words: Daniel builds things you want to touch.",
	},
	about: {
		path: "/about",
		title: "About Daniel Trui, software developer",
		description: "Who is behind TheDanniCraft? Daniel Trui, software developer and founder of Clipify. Experience, skills, SAP certificate, CV and a dog called Noah.",
		image: preview("about"),
		imageAlt: "Three photos of Daniel and his dog Noah, next to the words: Hi, I'm Daniel.",
	},
	work: {
		path: "/work",
		title: "Projects: web apps, bots, games and plugins",
		description: "Everything Daniel Trui has built so far: web apps like Clipify, Stream Deck plugins, Discord bots, open-source tools and games. With links to try them.",
		image: preview("work"),
		imageAlt: "Pictures of three projects on top of each other, next to the words: Things I built.",
	},
	contact: {
		path: "/contact",
		title: "Contact Daniel Trui about your project",
		description: "Do you need a website, an app, a bot or a tool? Tell Daniel Trui what you want to build, by form, email or video call. A rough idea is enough.",
		image: preview("contact"),
		imageAlt: "A receipt for one good idea, next to the words: What can I build for you?",
	},
	imprint: {
		path: "/legal/imprint",
		title: "Imprint",
		description: "Who runs thedannicraft.de and how to reach them: provider and contact information for TheDanniCraft.",
		image: preview("imprint"),
		imageAlt: "Imprint of thedannicraft.de",
	},
	privacy: {
		path: "/legal/privacy",
		title: "Privacy policy",
		description: "Which personal data thedannicraft.de processes, what it is used for, how long it is kept and which rights you have.",
		image: preview("privacy"),
		imageAlt: "Privacy policy of thedannicraft.de",
	},
	cookies: {
		path: "/legal/cookies",
		title: "Storage and cookies",
		description: "What thedannicraft.de stores in your browser, why it does so and how you can change your choice at any time.",
		image: preview("cookies"),
		imageAlt: "Storage and cookies on thedannicraft.de",
	},
	privacyRequests: {
		path: "/legal/privacy-requests",
		title: "Privacy requests",
		description: "How to ask thedannicraft.de for a copy, a correction or the deletion of your personal data, and what happens next.",
		image: preview("privacy-requests"),
		imageAlt: "Privacy requests to thedannicraft.de",
	},
} satisfies Record<string, PageInfo>;

export function caseStudyPage(project: Project): PageInfo {
	return {
		path: `/work/${project.slug}`,
		title: project.caseStudy?.search.title ?? project.title,
		description: project.caseStudy?.search.description ?? project.summary,
		image: preview(project.slug),
		imageAlt: `${project.imageAlt}, next to the name ${project.title}`,
	};
}

export function pageMetadata({ path, title, description, image, imageAlt }: PageInfo): Metadata {
	const isHome = path === "/";
	const socialTitle = isHome ? title : `${title} | TheDanniCraft`;
	return {
		title: isHome ? { absolute: title } : title,
		description,
		alternates: { canonical: path },
		openGraph: {
			type: "website",
			locale: "en_US",
			siteName: "TheDanniCraft",
			url: path,
			title: socialTitle,
			description,
			images: [{ url: image, width: 1200, height: 630, type: "image/jpeg", alt: imageAlt }],
		},
		twitter: {
			card: "summary_large_image",
			title: socialTitle,
			description,
			images: [{ url: image, alt: imageAlt }],
		},
	};
}
