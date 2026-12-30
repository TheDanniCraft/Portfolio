import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { offAirPhotos } from "@/lib/off-air-photos";
import { dealHand, type DealPhoto } from "@/lib/photo-deal";

/** A small repeatable random source, so a failure can be replayed. */
function seeded(seed: number) {
	let state = seed;
	return () => {
		state = (state * 1664525 + 1013904223) % 4294967296;
		return state / 4294967296;
	};
}

function dealMany(rounds: number, seed = 1) {
	const random = seeded(seed);
	let seen: string[] = [];
	return Array.from({ length: rounds }, () => {
		const deal = dealHand(offAirPhotos, 6, seen, random);
		seen = deal.seen;
		return deal.hand;
	});
}

const byId = new Map<string, DealPhoto>(offAirPhotos.map((photo) => [photo.id, photo]));
const pick = (hand: string[]) => hand.map((id) => byId.get(id)!);

describe("dealHand", () => {
	test("deals the asked number of different photos", () => {
		for (const hand of dealMany(200)) {
			expect(hand).toHaveLength(6);
			expect(new Set(hand).size).toBe(6);
		}
	});

	test("shows one or two dogs, never more", () => {
		for (const hand of dealMany(200)) {
			const dogs = pick(hand).filter((photo) => photo.isDog).length;
			expect(dogs).toBeGreaterThanOrEqual(1);
			expect(dogs).toBeLessThanOrEqual(2);
		}
	});

	test("never puts two photos of the same kind in one hand", () => {
		for (const hand of dealMany(200)) {
			const kinds = pick(hand).flatMap((photo) => photo.alike ?? []);
			expect(new Set(kinds).size).toBe(kinds.length);
		}
	});

	test("never repeats a photo from the hand before", () => {
		const hands = dealMany(200);
		hands.slice(1).forEach((hand, index) => expect(hand.filter((id) => hands[index].includes(id))).toEqual([]));
	});

	test("lets every photo reach every seat", () => {
		const firstSeat = new Set(dealMany(1500).map((hand) => hand[0]));
		expect(firstSeat.size).toBe(offAirPhotos.length);
	});

	test("ignores photos in a saved list that no longer exist", () => {
		const { hand } = dealHand(offAirPhotos, 6, ["gone", "also-gone"], seeded(4));
		expect(hand.every((id) => byId.has(id))).toBe(true);
	});

	test("still deals from a pool that is too small for the rules", () => {
		const pool: DealPhoto[] = [{ id: "a", isDog: true }, { id: "b", isDog: true }, { id: "c", isDog: true }];
		expect(dealHand(pool, 6, [], seeded(2)).hand.length).toBeLessThanOrEqual(3);
	});
});

describe("photo pool", () => {
	test("has a file and texts for every photo", () => {
		for (const photo of offAirPhotos) {
			expect(existsSync(join(import.meta.dir, "../public/off-air", `${photo.id}.webp`))).toBe(true);
			expect(photo.alt.length).toBeGreaterThan(5);
			expect(photo.caption.length).toBeGreaterThan(5);
		}
	});

	test("keeps the famous people and both staff badge photos apart", () => {
		expect(byId.get("john-romero")?.alike).toBe(byId.get("scott-chacon")?.alike);
		expect(byId.get("gamescom-dev")?.alike).toBe(byId.get("gamescom-dev-2")?.alike);
	});
});
