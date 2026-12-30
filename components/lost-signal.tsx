import type { ReactNode } from "react";
import { TvFrame } from "@/components/about/tv-frame";
import { TestBars } from "@/components/test-bars";
import { TvReception } from "@/components/tv-reception";
import styles from "@/components/tv-reception.module.css";

type LostSignalProps = { title: ReactNode; text: string; screen: string; children: ReactNode };

/** For pages that have nothing to show: a television with bad reception, and the ways out next to it. */
export function LostSignal({ title, text, screen, children }: LostSignalProps) {
	return (
		<section className='relative pb-[var(--section-gap)] pt-[clamp(1.5rem,4vw,4rem)]' data-sticker-host='not-found'>
			<div className='page-wrap grid items-center gap-x-[clamp(2rem,6vw,7rem)] gap-y-12 lg:grid-cols-2'>
				<div>
					<h1 className='text-title'>{title}</h1>
					<p className='mt-6 text-lead'>{text}</p>
					<div className='mt-8 flex flex-wrap gap-3 max-sm:*:w-full'>{children}</div>
				</div>
				<TvFrame overlay={<TvReception isLost />}>
					<div aria-hidden className={styles.unsteady}>
						{/* Wider than the screen, so that no edge shows when the picture slips. */}
						<TestBars className='absolute -inset-[8%]' />
						<span className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-ink px-[0.35em] py-[0.18em] font-display font-extrabold leading-none tracking-tight text-bone [font-stretch:125%] ${screen.length > 3 ? "text-[clamp(2.75rem,6.6vw,6.25rem)]" : "text-[clamp(3.5rem,9vw,8.5rem)]"}`}>
							{screen}
						</span>
					</div>
				</TvFrame>
			</div>
		</section>
	);
}
