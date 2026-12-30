import styles from "./tv-reception.module.css";

/** Lies over the picture of every television on the site: fine lines, grain, and snow after `switches` has changed. */
export function TvReception({ switches = 0, isLost = false }: { switches?: number; isLost?: boolean }) {
	return (
		<>
			<span aria-hidden className={styles.reception} data-lost={isLost || undefined} />
			<span aria-hidden className={styles.snow} data-on={switches > 0 || undefined} key={switches} />
		</>
	);
}
