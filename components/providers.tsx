"use client";

import { RouterProvider } from "@heroui/react";
import { ThemeProvider, useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";

/** Gives the browser bar on phones the colour of the page. */
function BrowserBarColour() {
	const { resolvedTheme } = useTheme();
	useEffect(() => {
		document.querySelector("meta[name=theme-color]")?.setAttribute("content", getComputedStyle(document.body).backgroundColor);
	}, [resolvedTheme]);
	return null;
}

/** Lets every HeroUI link navigate without a full page load. */
export function Providers({ children }: { children: ReactNode }) {
	const router = useRouter();

	return (
		<RouterProvider navigate={router.push}>
			<ThemeProvider attribute={["class", "data-theme"]} defaultTheme='dark' disableTransitionOnChange enableSystem={false} storageKey='tdc-lights'>
				<BrowserBarColour />
				{children}
			</ThemeProvider>
		</RouterProvider>
	);
}
