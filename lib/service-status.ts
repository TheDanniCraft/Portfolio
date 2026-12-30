export const SERVICE_STATUS_PAGE_URL = "https://status.thedannicraft.de";

const STATUS_PAGE_ID = "9529060e-4d7e-4b03-b95c-0f7370456a42";

// OneUptime's public summary: the overall status, each resource and any maintenance in progress.
export const SERVICE_STATUS_SUMMARY_URL = `${SERVICE_STATUS_PAGE_URL}/status-page-api/summary/${STATUS_PAGE_ID}`;

type SummaryStatus = { isOperational?: boolean } | null | undefined;

export type ServiceStatusSummary = {
	overallStatus?: SummaryStatus;
	resources?: { currentStatus?: SummaryStatus; isMonitored?: boolean }[];
	ongoingScheduledMaintenance?: unknown[];
};

export type ServiceStatusBadge = { color: string; text: string };

export const LOADING_SERVICE_STATUS: ServiceStatusBadge = { color: "#8a8a8a", text: "Checking service status" };
export const UNKNOWN_SERVICE_STATUS: ServiceStatusBadge = { color: "#8a8a8a", text: "Service status unknown" };

export function serviceStatusBadge(summary: ServiceStatusSummary | null | undefined): ServiceStatusBadge {
	if (!summary?.overallStatus) return UNKNOWN_SERVICE_STATUS;
	if (summary.ongoingScheduledMaintenance?.length) return { color: "#1747f5", text: "Under maintenance" };
	if (summary.overallStatus.isOperational) return { color: "#5cdd8b", text: "All systems operational" };

	const monitored = (summary.resources ?? []).filter((resource) => resource.isMonitored !== false && resource.currentStatus);
	const allDown = monitored.length > 0 && monitored.every((resource) => !resource.currentStatus?.isOperational);
	return allDown ? { color: "#dc3545", text: "Major outage" } : { color: "#f8a306", text: "Partial outage" };
}
