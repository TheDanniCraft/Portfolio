import { describe, expect, test } from "bun:test";
import { firstJobs, lastReadyJob, nextJob, nextStage, withStage } from "./workshop-jobs";

describe("workshop board", () => {
	test("a job goes from new to ready and then leaves the board", () => {
		expect(nextStage("new")).toBe("working");
		expect(nextStage("working")).toBe("ready");
		expect(nextStage("ready")).toBeNull();
	});
	test("every new job gets its own id and starts at the beginning", () => {
		const jobs = [0, 1, 2, 3, 4, 5, 6, 7].map(nextJob);
		expect(new Set(jobs.map(({ id }) => id)).size).toBe(8);
		expect(jobs.every(({ stage }) => stage === "new")).toBe(true);
		expect(jobs.some(({ id }) => firstJobs.some((job) => job.id === id))).toBe(false);
	});
	test("knows whose job became ready last", () => {
		expect(lastReadyJob(firstJobs)).toBeUndefined();
		const jobs = [withStage(firstJobs[0], "ready", 200), withStage(firstJobs[1], "ready", 100), firstJobs[2]];
		expect(lastReadyJob(jobs)?.customer).toBe(firstJobs[0].customer);
	});
});
