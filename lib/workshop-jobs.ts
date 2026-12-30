export type Stage = "new" | "working" | "ready";
export type Job = { id: string; title: string; customer: string; colour: string; stage: Stage; movedAt: number };

const stages: Stage[] = ["new", "working", "ready"];

const pool = [
	{ title: "New brakes", customer: "Mia", colour: "red" },
	{ title: "Flat tyre", customer: "Jonas", colour: "aqua" },
	{ title: "Full check", customer: "Ela", colour: "yellow" },
	{ title: "New chain", customer: "Sam", colour: "pink" },
	{ title: "Bent wheel", customer: "Noor", colour: "plum" },
	{ title: "New lights", customer: "Ben", colour: "aqua" },
	{ title: "Loose saddle", customer: "Ida", colour: "red" },
];

const createJob = (index: number, stage: Stage): Job => ({ ...pool[index % pool.length], id: `job-${index}`, stage, movedAt: 0 });

export const firstJobs = [createJob(0, "working"), createJob(1, "new"), createJob(2, "new")];

export const nextJob = (count: number) => createJob(firstJobs.length + count, "new");

/** After "ready" the bike is picked up, so there is no next stage. */
export const nextStage = (stage: Stage): Stage | null => stages[stages.indexOf(stage) + 1] ?? null;

export const withStage = (job: Job, stage: Stage, movedAt: number): Job => ({ ...job, stage, movedAt });

export const lastReadyJob = (jobs: Job[]): Job | undefined => jobs.filter(({ stage }) => stage === "ready").toSorted((a, b) => b.movedAt - a.movedAt)[0];
