import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import path from "node:path";
import sitemap from "@/app/sitemap";
import { examples } from "./examples";
import { industries, industryPage } from "./industries";
import { caseStudyPage, pageMetadata, pages } from "./metadata";
import { caseStudyProjects } from "./projects";
import { breadcrumbJsonLd, toJsonLd } from "./structured-data";

const allPages = [...Object.values(pages), ...industries.map(industryPage), ...caseStudyProjects.map(caseStudyPage)];
const fullTitle = (page: (typeof allPages)[number]) => String(pageMetadata(page).openGraph?.title);

describe("search results and link previews", () => {
	test("gives every page its own title, description and picture", () => {
		for (const values of [allPages.map(fullTitle), allPages.map((page) => page.description), allPages.map((page) => page.image), allPages.map((page) => page.imageAlt)]) {
			expect(new Set(values).size).toBe(allPages.length);
		}
	});

	test("keeps titles and descriptions short enough to be shown in full", () => {
		expect(allPages.filter((page) => fullTitle(page).length > 65).map(fullTitle)).toEqual([]);
		expect(allPages.filter((page) => page.description.length < 70 || page.description.length > 160).map((page) => `${page.description.length} ${page.path}`)).toEqual([]);
	});

	test("has a picture file for every page and every example", () => {
		const examplePictures = examples.map(({ id }) => `/og/example-${id}.jpg`);
		expect([...allPages.map((page) => page.image), ...examplePictures].filter((image) => !existsSync(path.join(import.meta.dir, "../public", image)))).toEqual([]);
	});

	test("lists every page in the sitemap", () => {
		expect(sitemap().map((entry) => new URL(entry.url).pathname).sort()).toEqual(allPages.map((page) => page.path).sort());
	});
});

describe("structured data", () => {
	test("can't close its own script tag", () => {
		expect(toJsonLd({ name: "</script><b>" })).not.toContain("<");
		expect(JSON.parse(toJsonLd({ name: "</script>" }))).toEqual({ name: "</script>" });
	});

	test("numbers the way to a page from the home page on", () => {
		const { itemListElement } = breadcrumbJsonLd([{ name: "Projects", path: "/work" }, { name: "Clipify", path: "/work/clipify" }]);
		expect(itemListElement.map(({ position, name }) => `${position} ${name}`)).toEqual(["1 Home", "2 Projects", "3 Clipify"]);
	});
});
