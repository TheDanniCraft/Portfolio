import { SERVICE_STATUS_SUMMARY_URL, serviceStatusBadge, UNKNOWN_SERVICE_STATUS, type ServiceStatusSummary } from "@/lib/service-status";

/** Asks the status page on the server, so a visitor's browser only talks to this site. */
export async function GET() {
	const badge = await fetch(SERVICE_STATUS_SUMMARY_URL, { next: { revalidate: 60 }, signal: AbortSignal.timeout(5_000) })
		.then(async (response) => (response.ok ? serviceStatusBadge((await response.json()) as ServiceStatusSummary) : UNKNOWN_SERVICE_STATUS))
		.catch(() => UNKNOWN_SERVICE_STATUS);

	return Response.json(badge, { headers: { "Cache-Control": "public, max-age=60" } });
}
