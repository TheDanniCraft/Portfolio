import { describe, expect, test } from "bun:test";
import { createGame, jump, runnerX, stepGame, surfaceAt, type Game } from "./jump-game";

const frame = 1 / 60;
const run = (game: Game, seconds: number, onFrame: (game: Game) => Game = (current) => current) => {
	let current = game;
	for (let i = 0; i < seconds * 60; i++) current = onFrame(stepGame(current, frame));
	return current;
};

describe("jump game", () => {
	test("plays a whole minute by itself and collects coins, but earns no row", () => {
		let falls = 0;
		const game = run(createGame(), 60, (current) => {
			if (current.isFalling) falls++;
			return current;
		});
		expect(falls).toBe(0);
		expect(game.coins).toBeGreaterThan(10);
		expect(game.streak).toBe(0);
	});
	test("a press lifts the figure off the ground", () => {
		const start = createGame();
		const later = run(jump(start), 0.15);
		expect(later.y).toBeLessThan(start.y - 10);
		expect(later.isGrounded).toBe(false);
	});
	test("a second press in the air does nothing", () => {
		const inAir = run(jump(createGame()), 0.1);
		expect(jump(inAir).speedY).toBe(inAir.speedY);
	});
	test("after a press the player is in charge and can fall, then starts again on solid ground", () => {
		let current = jump(createGame());
		let fell = false;
		for (let i = 0; i < 60 * 12 && !fell; i++) {
			current = stepGame({ ...current, playerFor: 5 }, frame);
			fell = current.isFalling;
		}
		expect(fell).toBe(true);
		const back = run(current, 3);
		expect(back.y).toBeLessThan(200);
		expect(back.isFalling).toBe(false);
	});
	test("takes over again when nobody presses", () => {
		expect(run(jump(createGame()), 8).playerFor).toBe(0);
	});
	test("counts the gaps a player jumps in a row and starts over after a fall", () => {
		const jumpAtEdge = (current: Game) => (surfaceAt(current.distance + runnerX + 5) === null ? jump(current) : current);
		const good = run(jump(createGame()), 30, jumpAtEdge);
		expect(good.streak).toBeGreaterThanOrEqual(10);
		const idle = run({ ...good, playerFor: 5 }, 4, (current) => ({ ...current, playerFor: 5 }));
		expect(idle.streak).toBe(0);
	});
	test("the game's own jumps end the row", () => {
		expect(run({ ...createGame(), streak: 7 }, 8).streak).toBe(0);
	});
	test("a coin counts once", () => {
		const collected = new Set<number>();
		const game = run(createGame(), 20, (current) => {
			for (const id of current.taken) collected.add(id);
			return jump(current);
		});
		expect(game.coins).toBeGreaterThan(3);
		expect(game.coins).toBe(collected.size);
	});
	test("the figure starts on ground", () => {
		expect(surfaceAt(createGame().distance + runnerX)).not.toBeNull();
	});
});
