/** A folder this close to its place counts as arrived. A flap covers only the free edge above the text of the folder behind it. */
const freeEdge = 24;

/** How far the pictures have come out of the pocket, from 0 to 1, for a folder at this distance from the top of the window. */
export function slideProgress(folderTop: number, viewportHeight: number) {
	const travelled = (viewportHeight * 0.92 - folderTop) / (viewportHeight * 0.62);
	const linear = Math.min(1, Math.max(0, travelled));
	return 1 - (1 - linear) ** 3;
}

/** The flap stays behind its folder until the folder has been scrolled up to its place. */
export function isFlapTucked(distanceToPlace: number) {
	return distanceToPlace > freeEdge;
}
