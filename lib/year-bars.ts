/** "2024" or "2024-09". Without "to" it is still going on. */
export type Period = { from: string; to?: string };

export function yearsUntil(firstYear: number, now: Date) {
	return Array.from({ length: now.getFullYear() - firstYear + 1 }, (_, index) => firstYear + index);
}

/** Which year columns a period touches, and which part of the first and last one it leaves empty (0 to 1). */
export function yearBar({ from, to }: Period, firstYear: number, now: Date) {
	const [startYear, startMonth = 1] = from.split("-").map(Number);
	const [endYear, endMonth = 12] = to ? to.split("-").map(Number) : [now.getFullYear(), now.getMonth() + 1];

	return {
		firstColumn: startYear - firstYear + 1,
		lastColumn: endYear - firstYear + 1,
		skipStart: (startMonth - 1) / 12,
		skipEnd: (12 - endMonth) / 12,
		isLive: !to,
	};
}
