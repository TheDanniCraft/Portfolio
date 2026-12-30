/** Room above the first line of text in a folder. A flap may cover this much of the folder behind it. */
const freeEdge = 24;

/** How far the pictures have come out of the pocket, from 0 to 1, for a folder at this distance from the top of the window. */
export function slideProgress(folderTop: number, viewportHeight: number) {
	const travelled = (viewportHeight * 0.92 - folderTop) / (viewportHeight * 0.62);
	const linear = Math.min(1, Math.max(0, travelled));
	return 1 - (1 - linear) ** 3;
}

/** The flap ducks behind its folder while it would pass over the text and pictures of the folder before it. */
export function isFlapTucked(distanceToPlace: number, folderHeight: number) {
	return distanceToPlace > freeEdge && distanceToPlace < folderHeight;
}
