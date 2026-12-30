/** Angles of both hands in degrees, clockwise from twelve. */
export function clockHands(time: string) {
	const [hours, minutes] = (time || "10:10").split(":").map(Number);
	return { hour: (hours % 12) * 30 + minutes / 2, minute: minutes * 6 };
}
