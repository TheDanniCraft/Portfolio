import { industries, industryPath } from "@/lib/industries";
import { siteDescription, siteUrl } from "@/lib/metadata";
import { caseStudyProjects } from "@/lib/projects";
import { cvUrl, supportUrl } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
	const caseStudies = caseStudyProjects.map((project) =>
		`- [${project.title}](${siteUrl}/work/${project.slug}): ${project.summary}`,
	);
	const content = [
		"# TheDanniCraft",
		"",
		`> ${siteDescription}`,
		"",
		"The portfolio of Daniel Trui, a software developer who builds websites, apps, games, bots, Stream Deck plugins and other tools for clients and also runs independent products. For project inquiries, use the contact page.",
		"",
		"## Main pages",
		"",
		`- [Home](${siteUrl}/): What Daniel builds, example sites and current projects.`,
		`- [Projects](${siteUrl}/work): All projects with links to try them.`,
		`- [About](${siteUrl}/about): Background, experience and skills.`,
		`- [CV](${siteUrl}${cvUrl}): Curriculum vitae as a PDF.`,
		`- [Contact](${siteUrl}/contact): Project inquiries and professional profiles.`,
		`- [Support](${supportUrl}): Support Daniel's free projects once or every month.`,
		"",
		"## Websites for businesses",
		"",
		...industries.map((industry) => `- [${industry.title}](${siteUrl}${industryPath(industry)}): ${industry.search.description}`),
		"",
		"## Project case studies",
		"",
		...caseStudies,
		"",
		"## Optional",
		"",
		`- [Full text](${siteUrl}/llms-full.txt): The text of the business and project pages in one file.`,
		`- [Sitemap](${siteUrl}/sitemap.xml): Canonical public page URLs.`,
		`- [Imprint](${siteUrl}/legal/imprint): Provider information.`,
		`- [Privacy policy](${siteUrl}/legal/privacy): Personal data handling.`,
		`- [Storage and cookies](${siteUrl}/legal/cookies): Browser storage and privacy preferences.`,
		`- [Privacy requests](${siteUrl}/legal/privacy-requests): How to exercise privacy rights.`,
		"",
	].join("\n");

	return new Response(content, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
}
