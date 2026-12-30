export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** How far a pinned section has been scrolled through, 0 to 1. `scrolled` is the distance since its top met the top of the window. */
export function pinProgress(scrolled: number, sectionHeight: number, windowHeight: number) {
	const room = sectionHeight - windowHeight;
	return room > 0 ? clamp(scrolled / room, 0, 1) : 1;
}

/** Index of the last mark that has been reached. */
export function currentStep(progress: number, marks: number[]) {
	return Math.max(0, marks.findLastIndex((mark) => progress >= mark - 0.001));
}

/** Follows a target softly and independently of the frame rate. */
export function approach(current: number, target: number, seconds: number, softness: number) {
	const next = target + (current - target) * Math.exp(-seconds / softness);
	return Math.abs(target - next) < 0.3 ? target : next;
}

/** Where the sideways track has to stand so that a panel can be seen completely. */
export function trackOffset(panel: { left: number; width: number }, windowWidth: number, maxOffset: number) {
	const start = panel.width > windowWidth ? panel.left : panel.left - (windowWidth - panel.width) / 2;
	return clamp(start, 0, maxOffset);
}
