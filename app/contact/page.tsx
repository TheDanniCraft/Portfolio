import { Enquiry } from "@/components/home/enquiry";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata, pages } from "@/lib/metadata";
import { contactJsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata(pages.contact);

export default function ContactPage() {
	return (
		<>
			<JsonLd data={contactJsonLd} />
			<Enquiry as='h1' />
		</>
	);
}
