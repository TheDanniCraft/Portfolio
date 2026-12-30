/** The time the way a phone shows it: in the visitor's own format, without AM and PM. */
export function clockText(date: Date, locale?: string) {
	const parts = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).formatToParts(date);
	const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
	return `${read("hour")}:${read("minute")}`;
}
