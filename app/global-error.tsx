"use client";

import { fontVariables } from "@/app/fonts";
import "./globals.css";
import { BrokenPage, type BrokenPageProps } from "@/components/broken-page";

/** The last resort, when even the layout has crashed. It replaces the whole document. */
export default function GlobalErrorPage(props: BrokenPageProps) {
	return (
		<html className={`${fontVariables} dark h-full antialiased`} data-theme='dark' lang='en'>
			<body className='flex min-h-full flex-col justify-center overflow-x-clip bg-background text-foreground'>
				<main>
					<BrokenPage {...props} />
				</main>
			</body>
		</html>
	);
}
