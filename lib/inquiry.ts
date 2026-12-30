import { z } from "zod";

export const inquiryLimits = { name: 120, email: 254, messageMin: 4, message: 10_000 } as const;

export const inquiryKinds = [
	{ id: "website", label: "Website" },
	{ id: "web-app", label: "Web app" },
	{ id: "mobile-app", label: "Mobile app" },
	{ id: "game", label: "Game" },
	{ id: "bot", label: "Bot" },
	{ id: "stream-deck", label: "Stream Deck plugin" },
	{ id: "automation", label: "Automation" },
	{ id: "other", label: "Something else entirely" },
	{ id: "not-sure", label: "Not sure yet" },
] as const;

export type InquiryKind = (typeof inquiryKinds)[number]["id"];
export type InquiryDraft = { message: string; kinds: readonly string[]; name: string; email: string };
export type InquiryField = "message" | "name" | "email";
export type InquiryProblems = Partial<Record<InquiryField, string>>;

export const emptyDraft: InquiryDraft = { message: "", kinds: [], name: "", email: "" };

const missing = {
	message: "Tell me a little about it. One sentence is enough.",
	name: "What should I call you?",
	email: "I need an address to answer you.",
};

export const inquirySchema = z
	.object({
		message: z.string({ error: missing.message }).trim().max(inquiryLimits.message, "Please shorten your text a little."),
		kinds: z.array(z.enum(inquiryKinds.map((kind) => kind.id) as [InquiryKind, ...InquiryKind[]])).max(inquiryKinds.length),
		// One line only, so a name can't fake further lines in the message Daniel receives.
		name: z
			.string({ error: missing.name })
			.trim()
			.min(1, missing.name)
			.max(inquiryLimits.name, "Please shorten your name.")
			.transform((name) => name.replace(/\s+/g, " ")),
		email: z
			.string({ error: missing.email })
			.trim()
			.min(1, missing.email)
			.max(inquiryLimits.email, "Please enter a shorter email address.")
			.pipe(z.email("This address looks incomplete. Is there a typo?")),
	})
	.refine(({ message, kinds }) => (typeof message === "string" && message.length >= inquiryLimits.messageMin) || kinds.length > 0, {
		error: missing.message,
		path: ["message"],
		// Also checked when another field is wrong, so the form can name everything at once.
		when: () => true,
	});

export type Inquiry = z.infer<typeof inquirySchema>;

/** The first problem of each field, in the order the form shows them. */
export function findProblems(draft: InquiryDraft): InquiryProblems {
	const result = inquirySchema.safeParse(draft);
	const problems: InquiryProblems = {};
	if (result.success) return problems;

	for (const field of ["message", "name", "email"] as const) {
		const issue = result.error.issues.find((candidate) => candidate.path[0] === field);
		if (issue) problems[field] = issue.message;
	}
	return problems;
}

export function readInquiry(form: FormData) {
	return inquirySchema.safeParse({
		message: form.get("message"),
		kinds: form.getAll("kinds"),
		name: form.get("name"),
		email: form.get("email"),
	});
}

const labelsOf = (kinds: readonly string[]) => inquiryKinds.filter((kind) => kinds.includes(kind.id)).map((kind) => kind.label);

export function inquirySummary(kinds: readonly InquiryKind[]) {
	return labelsOf(kinds).join(", ") || "General inquiry";
}

/** The note that arrives in Chatwoot. */
export function inquiryNote({ name, email, kinds, message }: Inquiry) {
	return [
		`New portfolio inquiry from ${name} <${email}>`,
		...(kinds.length ? [`Suggestions tapped: ${labelsOf(kinds).join(", ")}`] : []),
		"",
		message || "(no text, only the suggestions above)",
	].join("\n");
}

const itemNotes: Record<InquiryKind, string> = {
	website: "with your name on it",
	"web-app": "nothing to install",
	"mobile-app": "fits in a pocket",
	game: "high score included",
	bot: "never sleeps",
	"stream-deck": "one press away",
	automation: "no more copying",
	other: "even better",
	"not-sure": "we find out",
};

export function receiptItems(kinds: readonly string[]) {
	const chosen = inquiryKinds.filter((kind) => kinds.includes(kind.id));
	if (chosen.length === 0) return [{ label: "1 x blank page", note: "also fine" }];

	return chosen.map(({ id, label }) => ({
		label: `1 x ${id === "stream-deck" ? label : label[0].toLowerCase() + label.slice(1)}`,
		note: itemNotes[id],
	}));
}

const longestMailtoText = 1500;

/** Takes the typed text into the visitor's mail program, unless it is too long for a link. */
export function mailtoLink(address: string, draft: InquiryDraft) {
	const subject = `mailto:${address}?subject=${encodeURIComponent("My idea")}`;
	const text = [draft.message.trim(), labelsOf(draft.kinds).join(", "), draft.name.trim()].filter(Boolean).join("\n\n");
	return text && text.length <= longestMailtoText ? `${subject}&body=${encodeURIComponent(text)}` : subject;
}
