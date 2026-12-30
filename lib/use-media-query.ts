"use client";

import { useCallback, useSyncExternalStore } from "react";

/** False on the server and during hydration, then whatever the browser says. */
export function useMediaQuery(query: string) {
	const subscribe = useCallback(
		(onChange: () => void) => {
			const media = window.matchMedia(query);
			media.addEventListener("change", onChange);
			return () => media.removeEventListener("change", onChange);
		},
		[query],
	);
	return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

export const reducedMotion = "(prefers-reduced-motion: reduce)";
