import type { StickerKind } from "@/lib/stickers";
import styles from "./stickers.module.css";

/** A sticker with its paper back. The CSS variable --peel says where it is folded. */
export function StickerFace({ kind, className = "", style }: { kind: StickerKind; className?: string; style?: React.CSSProperties }) {
	return (
		<span aria-hidden className={`${styles.sticker} ${className}`} data-sticker-face style={style}>
			<span className={styles.front}>
				<svg>
					<use href={`#sticker-front-${kind}`} />
				</svg>
			</span>
			<span className={styles.back}>
				<span className={styles.flap}>
					<svg>
						<use href={`#sticker-back-${kind}`} />
					</svg>
					<span className={styles.shade} style={{ clipPath: `url(#sticker-shape-${kind})` }} />
				</span>
			</span>
		</span>
	);
}
