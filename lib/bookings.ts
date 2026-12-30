export type Booking = { day: number; row: number; when: string; guests: number };

const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
/** One line per row of the calendar: lunch, early evening, late evening. */
const times = [
	["12:00", "12:30", "13:00"],
	["18:00", "18:30", "19:00"],
	["19:30", "20:00", "20:30"],
];
const rows = times.length;
export const weekSize = dayNames.length * rows;

/** The server and the browser have to agree on the first one, so it is not random. */
export const firstBooking: Booking = { day: 4, row: 1, when: "Friday 19:00", guests: 4 };

export const cellOf = ({ day, row }: Pick<Booking, "day" | "row">) => `${day}-${row}`;

/** Somebody asks for one of the free tables. Null when the week is full. */
export function nextBooking(taken: string[], random: () => number = Math.random): Booking | null {
	const free = Array.from({ length: weekSize }, (_, index) => ({ day: index % dayNames.length, row: Math.floor(index / dayNames.length) })).filter((cell) => !taken.includes(cellOf(cell)));
	if (!free.length) return null;
	const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)];
	const cell = pick(free);
	return { ...cell, when: `${dayNames[cell.day]} ${pick(times[cell.row])}`, guests: 2 + Math.floor(random() * 6) };
}
