import { useSyncExternalStore } from "react";
import { pointInHost } from "@/lib/stickers";

const hostSelector = "[data-sticker-host]";
const noHosts: HTMLElement[] = [];
let currentHosts = noHosts;

/** The same list as long as the same elements are on the page, so React only updates when a page changes. */
function getHosts() {
	const found = [...document.querySelectorAll<HTMLElement>(hostSelector)];
	const isUnchanged = found.length === currentHosts.length && found.every((host, index) => host === currentHosts[index]);
	if (!isUnchanged) currentHosts = found;
	return currentHosts;
}

function subscribe(onChange: () => void) {
	const observer = new MutationObserver(onChange);
	observer.observe(document.body, { childList: true, subtree: true });
	return () => observer.disconnect();
}

export const useStickerHosts = () => useSyncExternalStore(subscribe, getHosts, () => noHosts);

const nextHostAround = (element: Element) => element.parentElement?.closest<HTMLElement>(hostSelector) ?? null;

/** True when a sticker on this host would be cut off by the host or something around it. */
function cutsOff(host: HTMLElement, clientX: number, clientY: number, radius: number) {
	const outer = nextHostAround(host);
	for (let element: HTMLElement | null = host; element && element !== outer; element = element.parentElement) {
		if (getComputedStyle(element).overflow === "visible") continue;
		const box = element.getBoundingClientRect();
		if (clientX - radius < box.left || clientX + radius > box.right || clientY - radius < box.top || clientY + radius > box.bottom) return true;
	}
	return false;
}

function hostAt(clientX: number, clientY: number, radius: number) {
	const under = document.elementsFromPoint(clientX, clientY).filter((element) => !element.closest("[data-sticker-id]"));
	const closest = under.map((element) => element.closest<HTMLElement>(hostSelector)).find(Boolean) ?? getHosts().at(-1) ?? null;
	for (let host = closest; host; host = nextHostAround(host)) if (!cutsOff(host, clientX, clientY, radius)) return host;
	return closest;
}

/** Where a sticker lands when it is let go at this point of the screen. */
export function placeAt(clientX: number, clientY: number) {
	const radius = window.innerWidth < 768 ? 39 : 52;
	const host = hostAt(clientX, clientY, radius);
	if (!host) return null;
	// Percentages count from inside the border.
	const box = host.getBoundingClientRect();
	const inside = { left: box.left + host.clientLeft, top: box.top + host.clientTop, width: host.clientWidth, height: host.clientHeight };
	return { host: host.dataset.stickerHost!, ...pointInHost(inside, clientX, clientY) };
}
