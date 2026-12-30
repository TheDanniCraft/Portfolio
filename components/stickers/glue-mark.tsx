"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import type { PlacedSticker } from "@/lib/stickers";
import styles from "./stickers.module.css";

function dropCrumb(mark: HTMLElement, x: number, y: number) {
	const crumb = document.createElement("i");
	crumb.className = styles.crumb;
	crumb.style.left = `${x}px`;
	crumb.style.top = `${y}px`;
	mark.append(crumb);
	const fall = crumb.animate([{ opacity: 1 }, { transform: `translate(${Math.random() * 40 - 20}px, 60px) rotate(200deg)`, opacity: 0 }], { duration: 500, easing: "ease-in" });
	fall.onfinish = () => crumb.remove();
}

/** What a peeled sticker leaves behind. It fades by itself, or you rub it off. */
export function GlueMark({ sticker, onGone }: { sticker: PlacedSticker; onGone: () => void }) {
	const markRef = useRef<HTMLDivElement>(null);
	const finish = useEffectEvent(onGone);

	useEffect(() => {
		const mark = markRef.current;
		if (!mark) return;
		let strength = 1;
		const rub = (event: PointerEvent) => {
			const distance = Math.min(40, Math.hypot(event.movementX, event.movementY));
			if (!distance) return;
			const box = mark.getBoundingClientRect();
			const x = event.clientX - box.left;
			const y = event.clientY - box.top;
			if (x < 0 || y < 0 || x > box.width || y > box.height) return;
			strength -= distance / 420;
			mark.firstElementChild!.setAttribute("opacity", String(Math.max(0, strength)));
			if (Math.random() < 0.35) dropCrumb(mark, x, y);
			if (strength <= 0) finish();
		};
		window.addEventListener("pointermove", rub, { passive: true });
		return () => window.removeEventListener("pointermove", rub);
	}, []);

	return (
		<div
			aria-hidden
			className={styles.glue}
			onAnimationEnd={onGone}
			ref={markRef}
			style={{ left: `${sticker.x}%`, top: `${sticker.y}%`, rotate: `${sticker.rotation}deg` }}
		>
			<svg>
				<use href={`#sticker-glue-${sticker.kind}`} />
			</svg>
		</div>
	);
}
