import { PhotoTable } from "@/components/home/photo-table";
import { SectionHeading } from "@/components/section-heading";

export function OffAir() {
	return (
		<section aria-labelledby='off-air-title' className='section-gap relative' data-sticker-host='off-air' id='off-air'>
			<div className='page-wrap'>
				<SectionHeading className='mb-7!' id='off-air-title' title='Get to know me.'>
					You&apos;ll be talking to a person, so here is one. Not every photo is a good one. Move them around, or deal a new hand.
				</SectionHeading>
				<PhotoTable />
			</div>
		</section>
	);
}
