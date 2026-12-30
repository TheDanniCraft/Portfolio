"use client";

import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
	const timer = setInterval(onChange, 1000);
	return () => clearInterval(timer);
};
const readTime = () => new Date().toTimeString().slice(0, 5);

/** The visitor's own time as "14:05". The server does not know it and leaves it empty. */
export const useClock = () => useSyncExternalStore(subscribe, readTime, () => "");
