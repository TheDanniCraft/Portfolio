import { describe, expect, test } from "bun:test";
import { nextHighlight, readHighlight } from "./highlight";

describe("page highlight", () => {
	test("goes round yellow, aqua, pink", () => {
		expect(nextHighlight("yellow")).toBe("aqua");
		expect(nextHighlight("aqua")).toBe("pink");
		expect(nextHighlight("pink")).toBe("yellow");
	});
	test("a page nobody has coloured yet counts as yellow", () => {
		expect(nextHighlight(null)).toBe("aqua");
	});
	test("ignores values it does not know", () => {
		expect(readHighlight("aqua")).toBe("aqua");
		expect(readHighlight("green")).toBeNull();
		expect(readHighlight(undefined)).toBeNull();
	});
});
