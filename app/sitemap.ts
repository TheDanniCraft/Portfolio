import type { MetadataRoute } from "next";
import { industries, industryPage } from "@/lib/industries";
import { caseStudyPage, pages, siteUrl } from "@/lib/metadata";
import { caseStudyProjects } from "@/lib/projects";

/** The picture that shows what a page is about, for the image search. */
const pictures: Record<string, string> = {
	[pages.home.path]: "/portrait-2026.webp",
	[pages.about.path]: "/portrait-2026.webp",
	...Object.fromEntries(caseStudyProjects.map((project) => [caseStudyPage(project).path, project.image])),
	...Object.fromEntries(industries.map((industry) => [industryPage(industry).path, `/examples/previews/${industry.example}-desktop.webp`])),
};

export default function sitemap(): MetadataRoute.Sitemap {
	return [...Object.values(pages), ...industries.map(industryPage), ...caseStudyProjects.map(caseStudyPage)].map(({ path }) => ({
		url: path === "/" ? siteUrl : `${siteUrl}${path}`,
		...(pictures[path] ? { images: [`${siteUrl}${pictures[path]}`] } : {}),
	}));
}
