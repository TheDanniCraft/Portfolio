"use client";

import { Button } from "@heroui/react";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "@/components/home/build-game.module.css";
import { drawGame } from "@/lib/draw-game";
import { createGame, jump, stepGame } from "@/lib/jump-game";
import { useInView } from "@/lib/use-in-view";
import { reducedMotion, useMediaQuery } from "@/lib/use-media-query";

/** This many coins caught while somebody is playing earn a sticker. */
const coinsForSticker = 50;

export function BuildGame() {
	const root = useRef<HTMLDivElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const game = useRef(createGame());
	const caught = useRef(0);
	const wake = useRef<() => void>(undefined);
	const isInView = useInView(root);
	const isCalm = useMediaQuery(reducedMotion);
	const [coins, setCoins] = useState(0);

	useEffect(() => {
		const screen = canvas.current;
		const brush = screen?.getContext("2d");
		if (!screen || !brush) return;

		let request = 0;
		let previous = 0;
		const paint = () => drawGame(brush, screen.width, screen.height, game.current);
		const frame = (time: number) => {
			const before = game.current;
			game.current = stepGame(before, Math.min(0.033, (time - previous) / 1000));
			if (before.playerFor > 0 && caught.current < coinsForSticker) {
				caught.current += game.current.coins - before.coins;
				if (caught.current >= coinsForSticker) window.dispatchEvent(new CustomEvent("tdc:unlock-sticker", { detail: "arcade" }));
			}
			previous = time;
			setCoins(game.current.coins);
			paint();
			// With reduced motion the game only runs while somebody is playing it.
			request = !isCalm || game.current.playerFor > 0 || !game.current.isGrounded ? requestAnimationFrame(frame) : 0;
		};
		wake.current = () => {
			if (request || !isInView) return;
			previous = performance.now();
			request = requestAnimationFrame(frame);
		};

		const sizes = new ResizeObserver(([entry]) => {
			const sharpness = Math.min(2, window.devicePixelRatio);
			screen.width = Math.round(entry.contentRect.width * sharpness);
			screen.height = Math.round(entry.contentRect.height * sharpness);
			paint();
		});
		sizes.observe(screen);
		if (!isCalm) wake.current();

		return () => {
			cancelAnimationFrame(request);
			sizes.disconnect();
			wake.current = undefined;
		};
	}, [isInView, isCalm]);

	const press = useCallback(() => {
		game.current = jump(game.current);
		wake.current?.();
	}, []);

	return (
		<div className={styles.console} ref={root}>
			<div className={styles.screen} onPointerDown={press}>
				<canvas aria-label='A small red figure runs over grass and jumps over gaps' ref={canvas} role='img' />
				<span className={styles.coins}>
					<i aria-hidden />
					{coins}
				</span>
			</div>
			<span aria-hidden className={styles.cross} />
			<span aria-hidden className={styles.speaker} />
			<Button className={styles.jump} onPressStart={press}>
				Jump
			</Button>
		</div>
	);
}
