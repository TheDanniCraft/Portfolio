import { ArrowRight } from "@gravity-ui/icons";
import { buttonVariants } from "@heroui/styles";
import { BuildDeck } from "@/components/home/build-deck";
import { BuildExamples } from "@/components/home/build-examples";
import { BuildPin } from "@/components/home/build-pin";
import { BuildPlug } from "@/components/home/build-plug";
import { BuildScreens } from "@/components/home/build-screens";
import styles from "@/components/home/build.module.css";

export function BuildTrack() {
	return (
		<BuildPin>
			<div className={`${styles.panel} ${styles.intro}`} data-panel data-sticker-host='build-intro'>
				<h2 className={styles.title} id='build-heading'>
					I build what you have in mind.
				</h2>
				<div>
					<p className='text-lead'>A website, an app, a game, a bot, or a tool that only your team needs. Here are a few to try right now.</p>
					<p aria-hidden className={styles.keepGoing}>
						Keep scrolling <ArrowRight className='size-5' />
					</p>
				</div>
			</div>
			<BuildScreens />
			<BuildDeck />
			<BuildPlug />
			<BuildExamples />
			<div className={`${styles.panel} ${styles.end}`} data-panel data-sticker-host='build-end'>
				<h3 className={styles.endTitle}>If your idea isn&apos;t here, tell me anyway.</h3>
				<p className='text-lead'>What I don&apos;t know yet, I learn.</p>
				<a className={`${buttonVariants({ variant: "primary", size: "lg" })} mt-2 w-fit`} href='#enquiry'>
					Tell me your idea
				</a>
			</div>
		</BuildPin>
	);
}
