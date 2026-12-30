"use client";

import type { ComponentProps } from "react";

/** Opens an example site in a new tab. Visitors who look at one find a sticker for it when they come back. */
export function ExampleLink(props: ComponentProps<"a">) {
	return <a {...props} onClick={() => window.dispatchEvent(new CustomEvent("tdc:unlock-sticker", { detail: "explorer" }))} rel='noopener' target='_blank' />;
}
