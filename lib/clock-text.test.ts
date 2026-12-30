import { expect, test } from "bun:test";
import { clockText } from "@/lib/clock-text";

test("shows the time in the format of the visitor", () => {
	const evening = new Date(2026, 0, 5, 19, 4);
	expect(clockText(evening, "de")).toBe("19:04");
	expect(clockText(evening, "en-US")).toBe("7:04");
});
