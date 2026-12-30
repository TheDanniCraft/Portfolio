import { EnquiryDesk } from "@/components/enquiry/enquiry-desk";

/** On the contact page this is the main thing, so its heading becomes the page title there. */
export function Enquiry({ as: Heading = "h2" }: { as?: "h1" | "h2" }) {
	return (
		<section aria-labelledby='enquiry-title' className={Heading === "h1" ? "relative pb-[var(--section-gap)] pt-[clamp(2.5rem,6vw,5.5rem)]" : "section-gap relative"} data-sticker-host='enquiry' id='enquiry'>
			<div className='page-wrap'>
				<EnquiryDesk>
					<Heading className='max-w-[9.5em] text-title' id='enquiry-title'>
						What can I build for you?
					</Heading>
					<p className='mt-5 text-lead'>Write it the way you&apos;d tell a friend. The printer takes notes.</p>
				</EnquiryDesk>
			</div>
		</section>
	);
}
