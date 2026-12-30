import { buttonVariants } from "@heroui/react";
import { pageMetadata, pages } from "@/lib/metadata";
import { CookiePreferencesButton } from "@/components/consent-manager";
import { LegalPage } from "@/components/legal-page";
import { necessaryConsentServices, optionalConsentServices, type ConsentService } from "@/lib/consent-services";

export const metadata = pageMetadata(pages.cookies);

const storageServices = [...necessaryConsentServices, ...optionalConsentServices];

function StorageServiceCard({ service }: { service: ConsentService }) {
	const details = [
		{ label: "Provider", value: service.provider },
		{ label: "Storage", value: service.storage },
		{ label: "Purpose", value: service.purpose },
		{ label: "Retention", value: service.retention },
	];

	return (
		<article className='overflow-hidden rounded-3xl border border-border bg-surface p-5 text-foreground sm:p-7'>
			<div className='flex flex-wrap items-center justify-between gap-x-4 gap-y-2'>
				<h3 className='text-xl leading-tight'>{service.name}</h3>
				<span className={`rounded-lg px-3 py-1 text-base font-bold ${service.category === "functionality" ? "bg-highlight text-ink" : "bg-surface-tertiary"}`}>{service.category === "functionality" ? "Optional" : "Always active"}</span>
			</div>
			<p className='mt-3 text-muted'>{service.description}</p>
			{service.privacyUrl ? (
				<a className='mt-2 inline-block' href={service.privacyUrl} rel='noreferrer' target='_blank'>
					Privacy policy
				</a>
			) : null}
			<dl className='mt-5 grid gap-x-8 gap-y-4 border-t border-border pt-5 sm:grid-cols-2'>
				{details.map((detail) => (
					<div key={detail.label}>
						<dt className='font-bold'>{detail.label}</dt>
						<dd className='text-muted'>{detail.value}</dd>
					</div>
				))}
			</dl>
		</article>
	);
}

export default function CookiesPage() {
	return (
		<LegalPage
			activePath='/legal/cookies'
			title='Storage & Cookies'
			intro='A plain-language record of the browser storage and external services used by this portfolio, when they activate, and what choices you have.'
			sections={[
				{
					title: "What is stored in your browser",
					content: <><p>Cookies are small records a website can ask a browser to store. Local storage and short-lived challenge tokens serve similar technical purposes, but they are not all cookies.</p><p>This portfolio does not use advertising cookies, build cross-site profiles, or sell browsing activity. It stores a theme preference and the stickers you place or unlock, protects the inquiry form against abuse, and measures aggregate traffic without placing an analytics cookie.</p></>,
				},
				{
					title: "How optional consent works",
					content: <><p>The services loaded by default are limited to privacy and interface preferences, protected forms, and cookieless aggregate measurement. The external booking interface remains blocked until functionality consent is granted through c15t.</p><p>The consent banner and preference center let you accept, reject, or later change optional choices. No advertising or behavioral-tracking category is currently used.</p></>,
				},
				{
					title: "Service and storage inventory",
					content: <div className='grid gap-5'>{storageServices.map((service) => <StorageServiceCard key={service.name} service={service} />)}</div>,
				},
				{
					title: "Your choices",
					content: <><p>You can change optional choices at any time. Withdrawing functionality consent prevents the Morgen embed from loading again after c15t applies the updated preference.</p><CookiePreferencesButton className={`${buttonVariants({ variant: "outline" })} w-fit text-foreground`} /><p>You can also clear this site&apos;s browser storage. Blocking necessary storage may prevent privacy preferences, protected forms, or interface settings from working as expected.</p></>,
				},
			]}
		/>
	);
}
