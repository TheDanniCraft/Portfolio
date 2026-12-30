import type { ReactNode } from "react";
import styles from "./television.module.css";

/** The television itself: a case with a screen, and room for keys under it. */
export function TvFrame({ label, overlay, children, controls }: { label?: string; overlay?: ReactNode; children: ReactNode; controls?: ReactNode }) {
	return (
		<div className={styles.set}>
			<div className={styles.screen}>
				{children}
				{overlay}
				{label ? (
					<span aria-hidden className={styles.number}>
						{label}
					</span>
				) : null}
			</div>
			{controls}
		</div>
	);
}
