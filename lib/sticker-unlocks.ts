import { stickerKinds, stickerNames, type PlacedSticker, type StickerKind } from "@/lib/stickers";

/** Any component may send it: new CustomEvent("tdc:unlock-sticker", { detail: "plug" }). */
export const unlockStickerEvent = "tdc:unlock-sticker";

export const discoveries = ["gold", "noah", "plug", "channels", "stories", "explorer", "deck", "peeler", "collector", "receipt", "photos", "lights", "robot", "arcade", "lost", "shredded", "cv", "reader", "catcher", "booked", "repaired", "resized", "dimmed", "matched", "sorted", "copied", "greenhouse"] as const;
export type Discovery = (typeof discoveries)[number];

/** Before: a hint at the place, but not at what to do there. After: what it was for. */
const rewards: Record<Discovery, { sticker: StickerKind; hint: string; reason: string }> = {
	gold: { sticker: "gold", hint: "Something at the end of the home page fell apart.", reason: "You put my logo back together." },
	noah: { sticker: "noah", hint: "My badge on the home page has another side.", reason: "You found Noah on the back of my badge." },
	plug: { sticker: "plug", hint: "Something on the home page needs power.", reason: "You plugged in the cable." },
	channels: { sticker: "channels", hint: "There's more than one thing on TV on the About page.", reason: "You watched every channel." },
	stories: { sticker: "stories", hint: "The About page has a pile of cards. How deep is it?", reason: "You read every card." },
	explorer: { sticker: "explorer", hint: "Some doors on the home page lead to invented businesses.", reason: "You opened an example site." },
	deck: { sticker: "deck", hint: "The stream deck on the home page has a few keys. Tried them all?", reason: "You pressed every key on the stream deck." },
	peeler: { sticker: "bug", hint: "Is that sticker really in the right place?", reason: "You peeled a sticker off again." },
	collector: { sticker: "works", hint: "This page could use a few more stickers.", reason: "You put five stickers on one page." },
	receipt: { sticker: "one", hint: "The printer on the contact page has nothing to do.", reason: "You started the receipt printer." },
	photos: { sticker: "smile", hint: "The photos on the home page are only one hand of many.", reason: "You dealt new photos." },
	lights: { sticker: "shades", hint: "It's a bit dark in here. Where were the lights?", reason: "You turned the lights on." },
	robot: { sticker: "robot", hint: "Somebody in the chat on the home page is waiting for a question.", reason: "You asked the bot something." },
	arcade: { sticker: "arcade", hint: "The jump game on the home page is generous to collectors.", reason: "You collected 50 coins in the jump game." },
	lost: { sticker: "lost", hint: "Get lost. Any wrong address will do.", reason: "You found a page that doesn't exist." },
	shredded: { sticker: "raccoon", hint: "Not every sticker has to stay.", reason: "You got rid of a sticker. Somebody loves the confetti." },
	cv: { sticker: "cv", hint: "At the top of every page there's a short version of me.", reason: "You had a look at my CV." },
	reader: { sticker: "coffee", hint: "Some projects on the Projects page have a whole story. Who reads to the end?", reason: "You read a project to the end." },
	catcher: { sticker: "star", hint: "Sometimes something special flies by with the other stickers. Be quick.", reason: "You caught it in mid-air." },
	booked: { sticker: "booked", hint: "Automation on the home page: the week still has free tables. Fill them all.", reason: "You filled the whole week." },
	repaired: { sticker: "bike", hint: "In the bike workshop on the home page, three bikes have to be picked up.", reason: "Three bikes are back with their owners." },
	resized: { sticker: "laptop", hint: "The website on the home page fits every screen, from the smallest to the largest.", reason: "You tried the smallest and the largest screen." },
	dimmed: { sticker: "moon", hint: "Nobody can sleep with that lamp on the home page.", reason: "You turned the lamp all the way down. Good night." },
	matched: { sticker: "bulb", hint: "The angel, the heart and the candle on the About page all want the same colour.", reason: "You gave all three sculptures the same light." },
	sorted: { sticker: "magnifier", hint: "The Projects page is sorted by type. Have a look at every type.", reason: "You looked through every type of project." },
	copied: { sticker: "letter", hint: "At the bottom of every page you can copy my email address.", reason: "You copied my address. I'm looking forward to your message." },
	greenhouse: { sticker: "cactus", hint: "The greenhouse on the home page remembers more than one day.", reason: "You looked at the hour, the day and the week." },
};

const discoveryOf = (kind: StickerKind) => discoveries.find((discovery) => rewards[discovery].sticker === kind);
const isDiscovery = (value: unknown): value is Discovery => discoveries.includes(value as Discovery);

export const stickerFrom = (discovery: Discovery) => rewards[discovery].sticker;

export function isUnlocked(kind: StickerKind, unlocked: Discovery[]) {
	const discovery = discoveryOf(kind);
	return !discovery || unlocked.includes(discovery);
}

export function lockedHint(kind: StickerKind) {
	const discovery = discoveryOf(kind);
	return discovery && rewards[discovery].hint;
}

function reasonFor(kind: StickerKind) {
	const discovery = discoveryOf(kind);
	return discovery ? rewards[discovery].reason : "Yours from the start.";
}

/** The free ones and everything that was found. */
export const ownStickers = (unlocked: Discovery[]) => stickerKinds.filter((kind) => isUnlocked(kind, unlocked));
export const countFound = (unlocked: Discovery[]) => ownStickers(unlocked).length;

/** The sticker book. Stickers for everyone and hidden ones side by side. */
export const bookPages: StickerKind[][] = [
	["hi", "noah", "plug", "robot", "tv", "explorer", "smile", "deck", "face"],
	["raccoon", "duck", "arcade", "idea", "cv", "channels", "lost", "heart", "shades"],
	["one", "bug", "play", "coffee", "cursor", "stories", "www", "works", "gold"],
	["bike", "star", "moon", "letter", "booked", "bulb", "cactus", "laptop", "magnifier"],
];
export const pageOf = (kind: StickerKind) => bookPages.findIndex((page) => page.includes(kind));

/** The line below the stickers: about one of them, or how many there are. It is made from what is unlocked right now, so it can't be out of date. */
export function sheetLine(asked: StickerKind | null, unlocked: Discovery[]) {
	if (asked && !isUnlocked(asked, unlocked)) return lockedHint(asked)!;
	if (asked) return `${stickerNames[asked]}: ${reasonFor(asked)}`;
	return countFound(unlocked) === stickerKinds.length ? "You found them all." : "The grey ones are hidden on this site. Choose one for a hint.";
}

/** Made just by using the stickers. */
export function discoveriesFrom(stickers: PlacedSticker[]): Discovery[] {
	return stickers.some(({ path }) => stickers.filter((other) => other.path === path).length >= 5) ? ["collector"] : [];
}

/** Returns the same list when there is nothing new. */
export const addUnlock = (unlocked: Discovery[], id: unknown) => (isDiscovery(id) && !unlocked.includes(id) ? [...unlocked, id] : unlocked);

const oldNames: Record<string, Discovery> = { traveller: "receipt", binned: "shredded" };

/** The gold sticker used to be saved on its own, and some discoveries had other names. */
export function parseUnlocks(saved: string | null, savedGold: string | null): Discovery[] {
	let ids: unknown = [];
	try {
		ids = JSON.parse(saved ?? "[]");
	} catch {
		// Broken storage counts as nothing found yet.
	}
	const all: unknown[] = [...(Array.isArray(ids) ? ids : []).map((id) => oldNames[String(id)] ?? id), ...(savedGold === "true" ? ["gold"] : [])];
	return all.reduce<Discovery[]>(addUnlock, []);
}
