import { award, courses } from "@/lib/profile";
import { Certificate } from "./certificate";

export function Papers() {
	const entries = [{ title: award.title, text: award.issuer }, ...courses.map((course) => ({ title: course, text: "Udemy course, completed" }))];

	return (
		<section aria-labelledby='papers-title' className='relative pt-[var(--section-gap)]' data-sticker-host='papers'>
			<div className='page-wrap grid items-center gap-x-[clamp(2.5rem,7vw,7.5rem)] gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]'>
				<div>
					<h2 className='text-title' id='papers-title'>
						On paper, too.
					</h2>
					<p className='mt-6 text-lead'>One certificate, one prize and a few courses I finished.</p>
					<dl className='mt-8 divide-y divide-border border-t border-border'>
						{entries.map((entry) => (
							<div className='py-4' key={entry.title}>
								<dt className='text-lg font-bold'>{entry.title}</dt>
								<dd className='text-muted'>{entry.text}</dd>
							</div>
						))}
					</dl>
				</div>
				<Certificate />
			</div>
		</section>
	);
}
