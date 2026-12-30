import type { Metadata, Viewport } from "next";
import { pageMetadata, pages, siteTitle, siteUrl } from "@/lib/metadata";
import { fontVariables } from "@/app/fonts";
import "./globals.css";
import PlausibleProvider from "next-plausible";
import { ConsentManager } from "@/components/consent-manager";
import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { SiteNavbar } from "@/components/site-navbar";
import { Stickers } from "@/components/stickers/stickers";

export const metadata: Metadata = {
	...pageMetadata(pages.home),
	robots: { "max-image-preview": "large", "max-snippet": -1 },
	metadataBase: new URL(siteUrl),
	title: {
		default: siteTitle,
		template: "%s | TheDanniCraft",
	},
	appleWebApp: {
		title: "TheDanniCraft",
	},
};

/** The years in the footer and in the programme come from the date, so the pages are built again once a day. */
export const revalidate = 86400;

export const viewport: Viewport = {
	themeColor: "#140c13",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang='en' className={`${fontVariables} h-full antialiased`} suppressHydrationWarning>
			<head />
			<body className='flex min-h-full flex-col overflow-x-clip bg-background text-foreground' suppressHydrationWarning>
				<ConsentManager>
					<PlausibleProvider enabled>
						<Providers>
							<a className='sr-only z-50 rounded-lg bg-accent px-4 py-3 font-semibold text-accent-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4' href='#main'>
								Skip to content
							</a>
							<SiteNavbar />
							<main className='relative flex-1' data-sticker-host='page' id='main' tabIndex={-1}>{children}</main>
							<SiteFooter />
							<Stickers />
						</Providers>
					</PlausibleProvider>
				</ConsentManager>
			</body>
		</html>
	);
}
