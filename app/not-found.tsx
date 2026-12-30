import { buttonVariants } from "@heroui/react";
import type { Metadata } from "next";
import Link from "next/link";
import { LostSignal } from "@/components/lost-signal";
import { DiscoverSticker } from "@/components/stickers/discover-sticker";

export const metadata: Metadata = {
	title: "Page not found",
	alternates: { canonical: null },
	openGraph: { title: "Page not found | TheDanniCraft", siteName: "TheDanniCraft" },
	twitter: { title: "Page not found | TheDanniCraft" },
};

export default function NotFound() {
	return (
		<>
			<DiscoverSticker id='lost' />
			<LostSignal
				screen='404'
				text="This page doesn't exist. The link may be old or mistyped."
				title={
					<>
						<span className='sr-only'>404: </span>Nothing on this channel.
					</>
				}
			>
				<Link className={buttonVariants({ variant: "primary", size: "lg" })} href='/'>
					Go to the home page
				</Link>
				<Link className={buttonVariants({ variant: "outline", size: "lg" })} href='/work'>
					See my projects
				</Link>
			</LostSignal>
		</>
	);
}
