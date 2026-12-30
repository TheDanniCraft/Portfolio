/** Called once per frame with the time since the last one, in seconds. Return false when nothing moves any more. */
export type FrameTask = (seconds: number) => boolean;

const tasks = new Set<FrameTask>();
let isRunning = false;
let lastTime = 0;

/** An error in one task must not freeze everything else that shares the clock. */
function runTask(task: FrameTask, seconds: number) {
	try {
		return task(seconds);
	} catch (error) {
		reportError(error);
		return false;
	}
}

function runFrame(time: number) {
	const seconds = Math.min(0.032, Math.max(0.001, (time - lastTime) / 1000));
	lastTime = time;
	for (const task of [...tasks]) if (tasks.has(task) && !runTask(task, seconds)) tasks.delete(task);
	if (tasks.size) requestAnimationFrame(runFrame);
	else isRunning = false;
}

/** One shared clock for everything that moves by hand. It stops as soon as every task is done. */
export function startTask(task: FrameTask) {
	tasks.add(task);
	if (!isRunning) {
		isRunning = true;
		lastTime = performance.now();
		requestAnimationFrame(runFrame);
	}
	return () => stopTask(task);
}

export const stopTask = (task: FrameTask) => tasks.delete(task);

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
