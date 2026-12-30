import { describe, expect, test } from "bun:test";
import { emptyDraft, findProblems, inquiryLimits, inquiryNote, inquirySummary, mailtoLink, readInquiry, receiptItems } from "./inquiry";

const complete = { message: "A website for my bakery", kinds: ["website"], name: "Anna", email: "anna@example.com" };

function formWith(values: Record<string, string | string[]>) {
	const form = new FormData();
	for (const [key, value] of Object.entries(values)) for (const entry of [value].flat()) form.append(key, entry);
	return form;
}

describe("findProblems", () => {
	test("accepts a complete enquiry", () => {
		expect(findProblems(complete)).toEqual({});
	});

	test("names every missing field in plain words", () => {
		expect(findProblems(emptyDraft)).toEqual({
			message: "Tell me a little about it. One sentence is enough.",
			name: "What should I call you?",
			email: "I need an address to answer you.",
		});
	});

	test("does not need a text when a suggestion is chosen", () => {
		expect(findProblems({ ...complete, message: "" }).message).toBeUndefined();
	});

	test("points out an email address with a typo", () => {
		expect(findProblems({ ...complete, email: "anna@example" }).email).toBe("This address looks incomplete. Is there a typo?");
	});

	test("treats spaces as empty", () => {
		expect(Object.keys(findProblems({ message: "  ", kinds: [], name: " ", email: " " }))).toEqual(["message", "name", "email"]);
	});
});

describe("readInquiry", () => {
	test("reads all chosen suggestions from the form", () => {
		const result = readInquiry(formWith({ ...complete, kinds: ["website", "bot"], name: "  Anna  " }));
		expect(result.success && result.data).toEqual({ ...complete, kinds: ["website", "bot"] });
	});

	test("rejects suggestions that do not exist", () => {
		expect(readInquiry(formWith({ ...complete, kinds: "hacked" })).success).toBe(false);
	});

	test("rejects missing and oversized values", () => {
		expect(readInquiry(new FormData()).success).toBe(false);
		expect(readInquiry(formWith({ ...complete, message: "x".repeat(inquiryLimits.message + 1) })).success).toBe(false);
	});

	test("keeps the name on one line", () => {
		const result = readInquiry(formWith({ ...complete, name: "Anna\nSubject: spam" }));
		expect(result.success && result.data.name).toBe("Anna Subject: spam");
	});
});

describe("what Daniel receives", () => {
	const inquiry = { ...complete, kinds: ["website", "not-sure"] } as Parameters<typeof inquiryNote>[0];

	test("lists the suggestions above the text", () => {
		expect(inquiryNote(inquiry)).toBe("New portfolio inquiry from Anna <anna@example.com>\nSuggestions tapped: Website, Not sure yet\n\nA website for my bakery");
	});

	test("says so when only suggestions were chosen or none at all", () => {
		expect(inquiryNote({ ...inquiry, message: "" })).toEndWith("(no text, only the suggestions above)");
		expect(inquiryNote({ ...inquiry, kinds: [] })).not.toContain("Suggestions");
	});

	test("has a short summary for the subject", () => {
		expect(inquirySummary(["website", "bot"])).toBe("Website, Bot");
		expect(inquirySummary([])).toBe("General inquiry");
	});
});

describe("receiptItems", () => {
	test("starts with a blank page", () => {
		expect(receiptItems([])).toEqual([{ label: "1 x blank page", note: "also fine" }]);
	});

	test("prints each suggestion with its note, in the order of the list", () => {
		expect(receiptItems(["not-sure", "stream-deck", "website", "other"])).toEqual([
			{ label: "1 x website", note: "with your name on it" },
			{ label: "1 x Stream Deck plugin", note: "one press away" },
			{ label: "1 x something else entirely", note: "even better" },
			{ label: "1 x not sure yet", note: "we find out" },
		]);
	});
});

describe("mailtoLink", () => {
	test("takes the typed text along", () => {
		const url = new URL(mailtoLink("a@b.de", complete));
		expect(url.pathname).toBe("a@b.de");
		expect(decodeURIComponent(url.search)).toContain("A website for my bakery");
	});

	test("leaves out text that is too long for a link", () => {
		expect(mailtoLink("a@b.de", { ...complete, message: "x".repeat(3000) })).toBe("mailto:a@b.de?subject=My%20idea");
	});
});
