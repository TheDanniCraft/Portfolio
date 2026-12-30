import { toJsonLd } from "@/lib/structured-data";

/** Tells search engines in their own words what a page is about. */
export function JsonLd({ data }: { data: unknown }) {
	return <script dangerouslySetInnerHTML={{ __html: toJsonLd(data) }} type='application/ld+json' />;
}
