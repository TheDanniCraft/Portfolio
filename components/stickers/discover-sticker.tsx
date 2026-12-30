"use client";

import { useEffect, useRef } from "react";
import { unlockStickerEvent, type Discovery } from "@/lib/sticker-unlocks";

/** An invisible mark on a page. Whoever gets to see this place has made the discovery. */
export function DiscoverSticker({ id }: { id: Discovery }) {
	const markRef = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) return;
			observer.disconnect();
			window.dispatchEvent(new CustomEvent(unlockStickerEvent, { detail: id }));
		});
		observer.observe(markRef.current!);
		return () => observer.disconnect();
	}, [id]);

	return <span aria-hidden className='block h-px' ref={markRef} />;
}
