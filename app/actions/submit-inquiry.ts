"use server";

import { createHash } from "node:crypto";
import { z } from "zod";
import { readInquiry } from "@/lib/inquiry";
import { createInquiryConversation } from "@/lib/server/inquiry-chatwoot";

type SubmitInquiryResult = {
	success: boolean;
	message?: string;
};

const tokenSchema = z.string({ error: "Please complete the security check before sending." }).min(1, "Please complete the security check before sending.").max(2_000);

const capResponseSchema = z.object({
	success: z.boolean(),
	error: z.string().optional(),
	"error-codes": z.array(z.string()).optional(),
});

export async function submitInquiry(formData: FormData): Promise<SubmitInquiryResult> {
	const parsedInquiry = readInquiry(formData);
	const parsedToken = tokenSchema.safeParse(formData.get("cap-token"));

	if (!parsedInquiry.success) return { success: false, message: parsedInquiry.error.issues[0].message };
	if (!parsedToken.success) return { success: false, message: parsedToken.error.issues[0].message };

	const inquiry = parsedInquiry.data;
	const token = parsedToken.data;

	try {
		const capVerifyUrl = process.env.CAP_VERIFY_URL ?? "https://challenge.cloud.thedannicraft.de/03d619b86e/siteverify";
		const capSecret = process.env.CAP_SECRET;

		if (!capSecret) {
			console.error("Cap verification configuration is incomplete", { missing: "CAP_SECRET" });
			return { success: false, message: "Security verification is not configured for this deployment." };
		}

		const capResponse = await fetch(capVerifyUrl, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ secret: capSecret, response: token }),
			signal: AbortSignal.timeout(8_000),
		});
		const capResponseBody: unknown = await capResponse.json().catch(() => null);
		const capResult = capResponseSchema.safeParse(capResponseBody);

		if (!capResponse.ok || !capResult.success || !capResult.data.success) {
			console.error("Cap verification failed", {
				status: capResponse.status,
				error: capResult.success ? capResult.data.error : "Invalid response body",
				errorCodes: capResult.success ? capResult.data["error-codes"] : undefined,
			});
			return { success: false, message: "Security check failed. Please try again." };
		}

		if ((process.env.INQUIRY_DELIVERY_MODE ?? "disabled") !== "chatwoot") {
			return { success: false, message: "Project inquiries are not enabled for this deployment." };
		}

		const inquiryId = createHash("sha256").update(token).digest("hex").slice(0, 20);
		await createInquiryConversation(inquiry, inquiryId);

		return { success: true };
	} catch (error) {
		console.error(
			"Inquiry submission failed",
			error instanceof z.ZodError
				? { name: error.name, issues: error.issues }
				: error instanceof Error
					? { name: error.name, message: error.message }
					: { message: "Unknown error" },
		);
		return { success: false, message: "The inquiry could not be sent. Please try again." };
	}
}
