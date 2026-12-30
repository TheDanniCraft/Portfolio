import { useSyncExternalStore } from "react";
import { clockText } from "@/lib/clock-text";

/** Checks more often than once a minute, so it never lags far behind. React only draws when the text is a new one. */
function subscribe(onChange: () => void) {
	const timer = setInterval(onChange, 5000);
	return () => clearInterval(timer);
}

const readClock = () => clockText(new Date());

/** The visitor's time. The server doesn't know it, so it says something plausible until the page is live. */
export const useVisitorClock = () => useSyncExternalStore(subscribe, readClock, () => "19:02");
