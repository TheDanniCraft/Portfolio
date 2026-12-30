import { StickerFace } from "@/components/stickers/sticker-face";
import type { CarriedSticker } from "@/components/stickers/use-carried-sticker";
import { stickerNames, type StickerKind } from "@/lib/stickers";
import styles from "./stickers.module.css";

const instructions: Record<CarriedSticker["by"], string> = {
	mouse: "Click where it should go.",
	touch: "Tap where it should go.",
	keyboard: "Arrow keys move it, Enter sticks it on, Escape puts it back.",
};

const newsText = (news: StickerKind[]) => (news.length === 1 ? `New sticker: ${stickerNames[news[0]]}. It's in your sticker book.` : `${news.length} new stickers. They're in your sticker book.`);

/** A calm line next to the sticker button: what to do with the sticker in the hand, or which one was just found. */
export function StickerNote({ carried, isBesideSheet, news }: { carried: CarriedSticker | null; isBesideSheet: boolean; news: StickerKind[] }) {
	const kind = carried?.kind ?? news.at(-1);

	return (
		<div role='status'>
			{kind ? (
				<p className={styles.note} data-beside-sheet={isBesideSheet || undefined} key={carried ? "carried" : news.length}>
					<StickerFace kind={kind} />
					{carried ? instructions[carried.by] : newsText(news)}
				</p>
			) : null}
		</div>
	);
}
