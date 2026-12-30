import { useRef } from "react";
import type { Discovery } from "@/lib/sticker-unlocks";

/** Counts what a visitor has looked at, starting with the first one. Seeing everything unlocks a sticker. */
export function useAllSeen(count: number, discovery: Discovery) {
	const seenRef = useRef<Set<number> | null>(null);

	return (index: number) => {
		seenRef.current ??= new Set([0]);
		if (seenRef.current.has(index)) return;
		seenRef.current.add(index);
		if (seenRef.current.size === count) window.dispatchEvent(new CustomEvent("tdc:unlock-sticker", { detail: discovery }));
	};
}
