import { StickerLayer } from "@/components/stickers/sticker-layer";
import { StickerSprite } from "@/components/stickers/sticker-sprite";

/** Stickers for the whole site. They attach to every element with data-sticker-host. */
export function Stickers() {
	return (
		<>
			<StickerSprite />
			<StickerLayer />
		</>
	);
}
