import styles from "./stickers.module.css";

export type ShredderState = "hidden" | "waiting" | "open" | "shredding";

const head = "M16 4H84A8 8 0 0 1 92 12V26H8V12A8 8 0 0 1 16 4Z";
const body = "M4 20H96V56A9 9 0 0 1 87 65H13A9 9 0 0 1 4 56Z";
/** Where the sticker disappears, as a share of the height of the drawing. */
export const slotAt = 20 / 70;

/** Two layers with the sticker in between, so it really goes in at the top. */
export function StickerShredder({ state, ref }: { state: ShredderState; ref: React.Ref<HTMLDivElement> }) {
	return (
		<>
			<div aria-hidden={state === "hidden"} aria-label='Shredder. Drop a sticker here to get rid of it.' className={`${styles.shredder} ${styles.shredderBack}`} data-state={state} ref={ref} role='img'>
				<svg aria-hidden viewBox='0 0 100 70'>
					<path className={styles.shredderBorder} d={`${head}${body}`} />
					<path d={head} fill='#c9c3c9' />
					<rect fill='#4c454e' height='12' rx='3' width='72' x='14' y='12' />
				</svg>
			</div>
			<div aria-hidden className={`${styles.shredder} ${styles.shredderFront}`} data-state={state}>
				<svg viewBox='0 0 100 70'>
					<path d={body} fill='#817983' />
					<path d='M14 30H60' stroke='#fff' strokeLinecap='round' strokeOpacity='.75' strokeWidth='5' />
					<circle className={styles.shredderLight} cx='82' cy='31' fill='var(--yellow)' r='5' />
					<path d='M14 65V50H86V65H80V56H74V65H68V56H62V65H56V56H50V65H44V56H38V65H32V56H26V65H20V56H14Z' fill='#fff' />
				</svg>
			</div>
			<p className='sr-only' role='status'>
				{state === "shredding" ? "The sticker is gone." : ""}
			</p>
		</>
	);
}
