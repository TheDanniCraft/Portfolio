import { expect, test } from "bun:test";
import { clockHands } from "./clock-hands";

test("points the hands like a real clock", () => {
	expect(clockHands("00:00")).toEqual({ hour: 0, minute: 0 });
	expect(clockHands("03:00")).toEqual({ hour: 90, minute: 0 });
	expect(clockHands("15:30")).toEqual({ hour: 105, minute: 180 });
});
test("shows ten past ten while the time is unknown", () => {
	expect(clockHands("")).toEqual(clockHands("10:10"));
});
