import { ArrowRight } from "@gravity-ui/icons";
import type { CSSProperties } from "react";
import { SectionHeading } from "@/components/section-heading";
import { experience } from "@/lib/profile";
import { yearBar, yearsUntil } from "@/lib/year-bars";
import styles from "./programme.module.css";

const firstYear = 2018;
const rowClass = "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-x-[clamp(2.5rem,5vw,6rem)]";

function barStyle({ firstColumn, lastColumn, skipStart, skipEnd }: ReturnType<typeof yearBar>) {
	return {
		gridColumn: `${firstColumn} / ${lastColumn + 1}`,
		"--years": lastColumn - firstColumn + 1,
		"--skip-start": skipStart,
		"--skip-end": skipEnd,
	} as CSSProperties;
}

/** A box under a full bar would shine through at the rounded corners. */
function isFilled({ firstColumn, lastColumn, skipStart, skipEnd }: ReturnType<typeof yearBar>, column: number) {
	if (column < firstColumn || column > lastColumn) return false;
	return !(column === firstColumn && skipStart > 0) && !(column === lastColumn && skipEnd > 0);
}

/** Every row has one box per year. The coloured part shows when it happened. */
export function Programme() {
	const now = new Date();
	const years = yearsUntil(firstYear, now);
	const columns = { gridTemplateColumns: `repeat(${years.length}, minmax(0, 1fr))` };

	return (
		<section aria-labelledby='story-title' className='relative pt-[var(--section-gap)]' data-sticker-host='story' id='story'>
			<div className='page-wrap'>
				<SectionHeading className='mb-10!' id='story-title' title='The programme so far.'>
					<p>Much of it ran at the same time. The colour shows when, an arrow means it still goes on.</p>
				</SectionHeading>

				<div aria-hidden className={`sticky top-[var(--header-height)] z-10 bg-background py-3 ${rowClass}`}>
					<span className='max-lg:hidden' />
					<div className='grid gap-x-1 text-center text-sm font-bold text-muted sm:gap-x-1.5 sm:text-base' style={columns}>
						{years.map((year) => (
							<span key={year}>
								<span className='sm:hidden'>&rsquo;{String(year).slice(2)}</span>
								<span className='max-sm:hidden'>{year}</span>
							</span>
						))}
					</div>
				</div>

				<ol className='mt-4 grid gap-14 lg:gap-12'>
					{experience.map((entry) => {
						const bar = yearBar(entry, firstYear, now);
						return (
							<li className={rowClass} key={entry.title}>
								<div>
									<h3 className='text-[clamp(1.375rem,1.8vw,1.75rem)] leading-tight'>{entry.title}</h3>
									<p className='mt-1.5 font-bold'>{entry.period}</p>
									<p className='mt-2 max-w-[36em] text-pretty text-muted'>{entry.text}</p>
								</div>
								<div aria-hidden className={`${styles.track} max-lg:mt-5`} style={columns}>
									{years.map((year, index) => (isFilled(bar, index + 1) ? null : <span className={styles.year} key={year} style={{ gridColumn: index + 1 }} />))}
									<div className={`${styles.bar} ${entry.color}`} style={barStyle(bar)}>
										{bar.isLive ? <ArrowRight className='size-4 sm:size-5' /> : null}
									</div>
								</div>
							</li>
						);
					})}
				</ol>
			</div>
		</section>
	);
}
