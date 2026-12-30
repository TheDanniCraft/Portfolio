export type DealPhoto = {
	id: string;
	isDog?: boolean;
	/** Photos that share this name are too similar for one hand. */
	alike?: string;
};

export type Deal = {
	hand: string[];
	/** Every photo shown so far, the latest at the end. Pass it to the next deal. */
	seen: string[];
};

type RandomSource = () => number;

const pickOne = <T>(items: T[], random: RandomSource) => items[Math.floor(random() * items.length)];

function shuffle<T>(items: T[], random: RandomSource) {
	const result = [...items];
	for (let index = result.length - 1; index > 0; index--) {
		const other = Math.floor(random() * (index + 1));
		[result[index], result[other]] = [result[other], result[index]];
	}
	return result;
}

/** Photos nobody has seen come first. After that, one of those that were shown longest ago. */
function pickFresh(candidates: DealPhoto[], seen: string[], random: RandomSource) {
	const unseen = candidates.filter((photo) => !seen.includes(photo.id));
	if (unseen.length) return pickOne(unseen, random);
	const oldestFirst = [...candidates].sort((a, b) => seen.indexOf(a.id) - seen.indexOf(b.id));
	return pickOne(oldestFirst.slice(0, Math.ceil(oldestFirst.length / 3)), random);
}

/** One or two dogs, the rest from everything else, and nothing that looks alike. */
export function dealHand(pool: DealPhoto[], size: number, seenBefore: string[], random: RandomSource = Math.random): Deal {
	const seen = seenBefore.filter((id) => pool.some((photo) => photo.id === id));
	const dogs = random() < 0.5 ? 1 : 2;
	const hand: DealPhoto[] = [];

	for (let index = 0; index < size; index++) {
		const wantsDog = index < dogs;
		const candidates = pool.filter((photo) => Boolean(photo.isDog) === wantsDog && !hand.includes(photo) && !hand.some((other) => photo.alike && other.alike === photo.alike));
		if (candidates.length) hand.push(pickFresh(candidates, seen, random));
	}

	const ids = shuffle(hand, random).map((photo) => photo.id);
	return { hand: ids, seen: [...seen.filter((id) => !ids.includes(id)), ...ids] };
}
