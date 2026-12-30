import { describe, expect, test } from "bun:test";
import { filterProjects, getProject, getProjectHref, parseProjectFilter, projects } from "./projects";

describe("project catalog", () => {
	test("gives every featured project a sticker text", () => {
		expect(projects.filter((project) => project.featured && !project.badge)).toEqual([]);
	});

	test("lists projects that are open source under that filter, whatever their category is", () => {
		expect(filterProjects("open-source").map((project) => project.slug)).toContain("clipify");
	});

	test("falls back to all projects for an unknown filter", () => {
		expect(parseProjectFilter("nope")).toBe("all");
		expect(parseProjectFilter(["discord", "web-apps"])).toBe("all");
	});

	test("leaves out the retired GlobalDiscord listing but keeps its case study", () => {
		const bot = getProject("globaldiscord")!;
		expect(bot.links).toEqual([]);
		expect(getProjectHref(bot)).toBe("/work/globaldiscord");
	});
});
