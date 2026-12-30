import { exampleUrl } from "@/lib/examples";
import { industries, industryExample, industryPath } from "@/lib/industries";
import { siteDescription, siteUrl } from "@/lib/metadata";
import { caseStudyProjects } from "@/lib/projects";

export const dynamic = "force-static";

const list = (items: string[]) => items.map((item) => `- ${item}`);

/** The text of the main pages in one file, for assistants that read more than the overview in llms.txt. */
export function GET() {
	const content = [
		"# TheDanniCraft",
		"",
		`> ${siteDescription}`,
		"",
		`Overview with links: ${siteUrl}/llms.txt`,
		`Contact for project inquiries: ${siteUrl}/contact`,
		"",
		"# Websites for businesses",
		"",
		"The businesses in the example sites are invented. The sites themselves work and were built by Daniel Trui.",
		"",
		...industries.flatMap((industry) => [
			`## ${industry.title}`,
			"",
			`Page: ${siteUrl}${industryPath(industry)}`,
			`Example site: ${siteUrl}${exampleUrl(industryExample(industry).id)}`,
			"",
			industry.lead,
			"",
			"What visitors want to know:",
			"",
			...list(industry.needs.map((need) => `${need.title}: ${need.text}`)),
			"",
			industry.shown.intro,
			"",
			...list(industry.shown.items),
			"",
			`What helps to start: ${industry.start}`,
			"",
		]),
		"# Projects",
		"",
		...caseStudyProjects.flatMap((project) => {
			const study = project.caseStudy;
			if (!study) return [];
			return [
				`## ${project.title}`,
				"",
				`Page: ${siteUrl}/work/${project.slug}`,
				`Status: ${project.status}`,
				...project.links.map((link) => `${link.label}: ${link.href}`),
				"",
				project.summary,
				"",
				study.intro,
				"",
				`The hard part: ${study.challenge}`,
				"",
				`How it was solved: ${study.approach}`,
				"",
				`Where it stands: ${study.result}`,
				"",
				"Decisions:",
				"",
				...list(study.decisions.map((decision) => `${decision.title}: ${decision.detail}`)),
				"",
			];
		}),
	].join("\n");

	return new Response(content, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
