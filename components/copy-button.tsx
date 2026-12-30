"use client";

import { Button } from "@heroui/react";
import { useEffect, useState } from "react";
import { unlockStickerEvent, type Discovery } from "@/lib/sticker-unlocks";

export function CopyButton({ value, children, className, discovery }: { value: string; children: string; className?: string; discovery?: Discovery }) {
	const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

	useEffect(() => {
		if (state === "idle") return;
		const timer = setTimeout(() => setState("idle"), 2500);
		return () => clearTimeout(timer);
	}, [state]);

	return (
		<Button
			className={className}
			onPress={() =>
				navigator.clipboard.writeText(value).then(
					() => {
						setState("copied");
						if (discovery) window.dispatchEvent(new CustomEvent(unlockStickerEvent, { detail: discovery }));
					},
					() => setState("failed"),
				)
			}
			variant='outline'
		>
			<span aria-live='polite'>{state === "copied" ? "Copied" : state === "failed" ? "Please copy it by hand" : children}</span>
		</Button>
	);
}
