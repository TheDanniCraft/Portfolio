"use client";

import type { CapWidget } from "cap-widget";
import { type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { contactEmail } from "@/lib/site";
import styles from "./enquiry.module.css";

const capBaseUrl = "https://challenge.cloud.thedannicraft.de";
const capEndpoint = `${capBaseUrl}/03d619b86e/`;
const longestCheck = 60_000;

export type SecurityCheckHandle = {
	/** Solves the check if the visitor has not done it yet. A token works only once. */
	getToken: () => Promise<string>;
	reset: () => void;
};

async function loadCap() {
	// Without these the widget would load its parts from a public CDN.
	window.CAP_CUSTOM_WASM_URL = `${capBaseUrl}/assets/cap_wasm_bg.wasm`;
	window.CAP_CUSTOM_HASHWX_URL = `${capBaseUrl}/assets/hashwx.wasm`;
	window.CAP_PAKO_URL = `${capBaseUrl}/assets/pako_inflate.min.js`;
	await import("cap-widget");
	await customElements.whenDefined("cap-widget");
}

export const securityCheckProblem = "The spam check can't be reached right now.";

type SecurityCheckProps = {
	ref: Ref<SecurityCheckHandle>;
	emailHref: string;
	/** Set while the form itself already explains the problem. */
	isQuiet: boolean;
};

export function SecurityCheck({ ref, emailHref, isQuiet }: SecurityCheckProps) {
	const widgetRef = useRef<CapWidget | null>(null);
	const [hasFailed, setHasFailed] = useState(false);

	useEffect(() => {
		const widget = widgetRef.current;
		if (!widget) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				loadCap().catch(() => {});
			},
			{ rootMargin: "500px" },
		);
		observer.observe(widget);

		const showProblem = () => setHasFailed(true);
		const hideProblem = () => setHasFailed(false);
		widget.addEventListener("error", showProblem);
		widget.addEventListener("solve", hideProblem);
		return () => {
			observer.disconnect();
			widget.removeEventListener("error", showProblem);
			widget.removeEventListener("solve", hideProblem);
		};
	}, []);

	useImperativeHandle(ref, () => ({
		getToken: async () => {
			await loadCap();
			const widget = widgetRef.current;
			if (!widget) throw new Error("The security check is gone");
			const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error("The security check took too long")), longestCheck));
			return (await Promise.race([widget.solve(), timeout])).token;
		},
		reset: () => widgetRef.current?.reset?.(),
	}));

	return (
		<div>
			<cap-widget
				className={styles.check}
				data-cap-api-endpoint={capEndpoint}
				data-cap-i18n-offline-label='Not reachable'
				data-cap-i18n-retry-label='Try again'
				data-cap-lang='en'
				ref={widgetRef}
			/>
			<p aria-live='polite' className='mt-2.5 text-base leading-snug empty:sr-only'>
				{hasFailed && !isQuiet ? (
					<>
						{securityCheckProblem} You can also write to{" "}
						<a className='font-bold underline underline-offset-4 wrap-anywhere' href={emailHref}>
							{contactEmail}
						</a>
						.
					</>
				) : null}
			</p>
		</div>
	);
}
