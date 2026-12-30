import { describe, expect, test } from "bun:test";
import { serviceStatusBadge, UNKNOWN_SERVICE_STATUS } from "./service-status";

const up = { isOperational: true };
const down = { isOperational: false };

describe("serviceStatusBadge", () => {
	test("is unknown without an answer", () => {
		expect(serviceStatusBadge(null)).toEqual(UNKNOWN_SERVICE_STATUS);
	});

	test("tells working, partly broken and fully broken apart", () => {
		expect(serviceStatusBadge({ overallStatus: up }).text).toBe("All systems operational");
		expect(serviceStatusBadge({ overallStatus: down, resources: [{ currentStatus: up }, { currentStatus: down }] }).text).toBe("Partial outage");
		expect(serviceStatusBadge({ overallStatus: down, resources: [{ currentStatus: down }] }).text).toBe("Major outage");
	});

	test("shows maintenance first", () => {
		expect(serviceStatusBadge({ overallStatus: down, ongoingScheduledMaintenance: [{}] }).text).toBe("Under maintenance");
	});
});
