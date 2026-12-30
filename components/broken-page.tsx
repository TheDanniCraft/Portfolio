import { Button, buttonVariants } from "@heroui/react";
import { useEffect } from "react";
import { LostSignal } from "@/components/lost-signal";
import { contactEmail } from "@/lib/site";

export type BrokenPageProps = { error: unknown; retry: () => void };

/** Shown instead of a page that crashed. The number is all a visitor gets to see of the error, it leads to the entry in the server log. */
export function BrokenPage({ error, retry }: BrokenPageProps) {
	const digest = error instanceof Error && "digest" in error ? String(error.digest) : undefined;

	useEffect(() => console.error(error), [error]);

	return (
		<>
			<title>Something broke | TheDanniCraft</title>
			<LostSignal screen='Oops' text="Something broke on my side, not on yours. Try again, that often helps. If it doesn't, tell me and I'll fix it." title='We lost the picture.'>
				<Button onPress={retry} size='lg'>
					Try again
				</Button>
				<a className={buttonVariants({ variant: "outline", size: "lg" })} href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Something broke on your website${digest ? ` (${digest})` : ""}`)}`}>
					Tell me
				</a>
				{/* A full page load on purpose: it also helps when the app itself is stuck. */}
				{/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
				<a className={buttonVariants({ variant: "ghost", size: "lg" })} href='/'>
					Go to the home page
				</a>
			</LostSignal>
		</>
	);
}
