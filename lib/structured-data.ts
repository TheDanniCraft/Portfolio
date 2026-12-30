import { pages, siteDescription, siteUrl, type PageInfo } from "@/lib/metadata";
import { award, certification } from "@/lib/profile";
import { getProjectHref, type Project } from "@/lib/projects";
import { socialLinks } from "@/lib/site";

const context = "https://schema.org";
const personRef = { "@id": `${siteUrl}/#person` };
const websiteRef = { "@id": `${siteUrl}/#website` };
const absolute = (href: string) => new URL(href, siteUrl).href;

/** JSON inside a script tag must not be able to close that tag. */
export function toJsonLd(data: unknown) {
	return JSON.stringify(data).replaceAll("<", "\\u003c");
}

export const personJsonLd = {
	"@context": context,
	"@type": "Person",
	...personRef,
	name: "Daniel Trui",
	alternateName: "TheDanniCraft",
	url: siteUrl,
	image: absolute("/portrait-2026.webp"),
	jobTitle: "Software developer",
	description: siteDescription,
	knowsAbout: ["Websites", "Web apps", "Games", "Discord bots", "Stream Deck plugins", "Automation"],
	hasCredential: { "@type": "EducationalOccupationalCredential", name: certification.title, url: certification.href, recognizedBy: { "@type": "Organization", name: "SAP" } },
	award: `${award.title}, ${award.issuer}`,
	sameAs: socialLinks.map((link) => link.href),
};

export const websiteJsonLd = {
	"@context": context,
	"@type": "WebSite",
	...websiteRef,
	name: "TheDanniCraft",
	alternateName: "Daniel Trui",
	url: siteUrl,
	description: siteDescription,
	inLanguage: "en",
	author: personRef,
};

/** The way to a page, starting at the home page. */
export function breadcrumbJsonLd(steps: Array<{ name: string; path: string }>) {
	return {
		"@context": context,
		"@type": "BreadcrumbList",
		itemListElement: [{ name: "Home", path: "/" }, ...steps].map(({ name, path }, index) => ({ "@type": "ListItem", position: index + 1, name, item: absolute(path) })),
	};
}

function webPage(type: string, page: PageInfo) {
	return { "@context": context, "@type": type, url: absolute(page.path), name: page.title, description: page.description, image: absolute(page.image), inLanguage: "en", isPartOf: websiteRef };
}

export const aboutJsonLd = [{ ...webPage("ProfilePage", pages.about), mainEntity: personJsonLd }, breadcrumbJsonLd([{ name: "About me", path: pages.about.path }])];

export const contactJsonLd = [{ ...webPage("ContactPage", pages.contact), about: personRef }, breadcrumbJsonLd([{ name: "Contact", path: pages.contact.path }])];

export function industryJsonLd(name: string, page: PageInfo) {
	return [{ ...webPage("WebPage", page), about: { "@type": "Service", name, serviceType: "Website development", provider: personRef } }, breadcrumbJsonLd([{ name, path: page.path }])];
}

export function projectListJsonLd(projects: Project[]) {
	const items = projects.flatMap((project) => {
		const href = getProjectHref(project);
		return href ? [{ name: project.title, url: absolute(href) }] : [];
	});
	return [
		{ ...webPage("CollectionPage", pages.work), author: personRef, mainEntity: { "@type": "ItemList", itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })) } },
		breadcrumbJsonLd([{ name: "Projects", path: pages.work.path }]),
	];
}

export function caseStudyJsonLd(project: Project, page: PageInfo) {
	return [
		{
			"@context": context,
			"@type": "CreativeWork",
			name: project.title,
			headline: page.title,
			description: page.description,
			url: absolute(page.path),
			image: absolute(page.image),
			keywords: project.tags.join(", "),
			inLanguage: "en",
			author: personRef,
			isPartOf: websiteRef,
			about: { "@type": "SoftwareApplication", name: project.title, author: personRef, sameAs: project.links.map((link) => link.href) },
		},
		breadcrumbJsonLd([{ name: "Projects", path: pages.work.path }, { name: project.title, path: page.path }]),
	];
}
