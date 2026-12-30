import { useSyncExternalStore } from "react";
import { addUnlock, discoveriesFrom, ownStickers, parseUnlocks, stickerFrom, unlockStickerEvent, type Discovery } from "@/lib/sticker-unlocks";
import { parseStickers, type PlacedSticker, type StickerKind } from "@/lib/stickers";

const stickersKey = "tdc-stickers";
const unlocksKey = "tdc-unlocked-stickers";
const goldKey = "tdc-gold-sticker";

type StickerState = {
	stickers: PlacedSticker[];
	unlocked: Discovery[];
	/** Found on this page view and not looked at yet. */
	news: StickerKind[];
};

const serverState: StickerState = { stickers: [], unlocked: [], news: [] };
const listeners = new Set<() => void>();
let state: StickerState | null = null;

function readStorage(key: string) {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

function writeStorage(key: string, value: unknown) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Private windows can refuse storage. The stickers then last until the page closes.
	}
}

function getState() {
	state ??= { stickers: parseStickers(readStorage(stickersKey)), unlocked: parseUnlocks(readStorage(unlocksKey), readStorage(goldKey)), news: [] };
	return state;
}

function setState(changes: Partial<StickerState>) {
	state = { ...getState(), ...changes };
	listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => void listeners.delete(listener);
}

export const useStickers = () => useSyncExternalStore(subscribe, getState, () => serverState);

export const getOwnStickers = () => ownStickers(getState().unlocked);

let greeter: StickerKind | null = null;

/** One of the visitor's own stickers, picked once per visit. */
function getGreeter() {
	if (!greeter) {
		const own = getOwnStickers();
		greeter = own[Math.floor(Math.random() * own.length)];
	}
	return greeter;
}

/** The server can't know the pick, so it is null until the page is live. */
export const useGreeter = () => useSyncExternalStore(subscribe, getGreeter, () => null);

export function changeStickers(change: (stickers: PlacedSticker[]) => PlacedSticker[]) {
	const stickers = change(getState().stickers);
	writeStorage(stickersKey, stickers);
	setState({ stickers });
	discoveriesFrom(stickers).forEach(unlock);
}

export const forgetNews = () => {
	if (getState().news.length) setState({ news: [] });
};

export function unlock(id: unknown) {
	const before = getState();
	const unlocked = addUnlock(before.unlocked, id);
	if (unlocked === before.unlocked) return;
	writeStorage(unlocksKey, unlocked);
	setState({ unlocked, news: [...before.news, stickerFrom(id as Discovery)] });
}

// Listening starts with this file and not with a component, so nothing found early gets lost.
if (typeof window !== "undefined") window.addEventListener(unlockStickerEvent, (event) => unlock((event as CustomEvent<unknown>).detail));
