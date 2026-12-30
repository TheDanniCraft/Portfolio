import { describe, expect, test } from "bun:test";
import { cellOf, firstBooking, nextBooking, weekSize } from "@/lib/bookings";

describe("bookings", () => {
	test("fills the whole week without asking for a table twice", () => {
		const taken = [cellOf(firstBooking)];
		for (let booking = nextBooking(taken); booking; booking = nextBooking(taken)) {
			expect(taken).not.toContain(cellOf(booking));
			taken.push(cellOf(booking));
		}
		expect(taken).toHaveLength(weekSize);
	});

	test("the day and the time fit to the place in the calendar", () => {
		expect(nextBooking([], () => 0)).toEqual({ day: 0, row: 0, when: "Monday 12:00", guests: 2 });
		expect(nextBooking([], () => 0.999)).toEqual({ day: 6, row: 2, when: "Sunday 20:30", guests: 7 });
	});
});
