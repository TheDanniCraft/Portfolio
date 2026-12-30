"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./moving-row.module.css";

type MovingRowProps = { label: string; isReversed?: boolean; children: ReactNode };

/** Expects the same list twice, so the row can run without an end. It stands still while nobody can see it. */
export function MovingRow({ label, isReversed = false, children }: MovingRowProps) {
	const rowRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const row = rowRef.current;
		if (!row) return;
		const observer = new IntersectionObserver(([entry]) => row.toggleAttribute("data-running", entry.isIntersecting));
		observer.observe(row);
		return () => observer.disconnect();
	}, []);

	return (
		// Focusable, so keyboard users can stop the movement too.
		<div aria-label={label} className={`${styles.row} ${isReversed ? styles.reversed : ""}`} ref={rowRef} role='group' tabIndex={0}>
			{children}
		</div>
	);
}
