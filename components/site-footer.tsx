import Link from "next/link";
import { BookingButton } from "@/components/booking-button";
import { CookiePreferencesButton } from "@/components/consent-manager";
import { CopyButton } from "@/components/copy-button";
import { ServiceStatusLink } from "@/components/service-status-link";
import { industries, industryPath } from "@/lib/industries";
import { contactEmail, cvUrl, socialLinks, supportUrl } from "@/lib/site";

type FooterLink = { href: string; label: string; kind?: "external" | "download" };

const columns: Array<{ title: string; links: FooterLink[] }> = [
	{
		title: "Pages",
		links: [
			{ href: "/", label: "Home" },
			{ href: "/work", label: "Projects" },
			{ href: "/about", label: "About me" },
			{ href: "/contact", label: "Contact" },
			{ href: cvUrl, label: "CV (PDF)", kind: "download" },
		],
	},
	{ title: "Websites for", links: industries.map((industry) => ({ href: industryPath(industry), label: industry.name })) },
	{ title: "Elsewhere", links: [...socialLinks, { href: supportUrl, label: "Support my work" }].map(({ href, label }) => ({ href, label, kind: "external" })) },
	{
		title: "Legal",
		links: [
			{ href: "/legal/imprint", label: "Imprint" },
			{ href: "/legal/privacy", label: "Privacy policy" },
			{ href: "/legal/cookies", label: "Storage and cookies" },
			{ href: "/legal/privacy-requests", label: "Privacy requests" },
		],
	},
];

const linkClass = "inline-flex min-h-11 items-center underline-offset-4 hover:underline";
const [mailbox, domain] = contactEmail.split("@");

function FooterAnchor({ link }: { link: FooterLink }) {
	if (link.kind === "download") {
		return (
			<a className={linkClass} download href={link.href}>
				{link.label}
			</a>
		);
	}
	if (link.kind === "external") {
		return (
			<a className={linkClass} href={link.href} rel='noreferrer' target='_blank'>
				{link.label}
			</a>
		);
	}
	return (
		<Link className={linkClass} href={link.href} prefetch={false}>
			{link.label}
		</Link>
	);
}

/** Red in both modes, so the text colours are fixed here instead of following the theme. */
export function SiteFooter() {
	return (
		<footer className='relative z-10 overflow-clip rounded-t-[2rem] bg-red pb-6 pt-[clamp(4rem,8vw,7.5rem)] text-white [--focus:var(--bone)] [--ring-offset-color:var(--red)] sm:rounded-t-[3rem]' data-sticker-host='footer'>
			<div className='page-wrap'>
				<div className='grid items-end gap-x-16 gap-y-7 lg:grid-cols-[1.5fr_1fr]'>
					<h2 className='text-title'>Or just write to me.</h2>
					<div>
						<p className='mb-6 max-w-[32em] text-lg'>Write me an email or book a video call. You&apos;ll always talk to me, and a rough idea is enough to start.</p>
						<div className='flex flex-wrap gap-3 [--foreground:var(--bone)] [--background:var(--ink)] [--field-border:rgb(255_255_255/0.75)] [--key-side:var(--red-deep)]'>
							<BookingButton />
							<CopyButton className='text-white' discovery='copied' value={contactEmail}>
								Copy address
							</CopyButton>
						</div>
					</div>
				</div>

				<a
					className='my-[clamp(2.75rem,6vw,5.5rem)] -ml-[0.03em] block font-display text-[clamp(2.25rem,11.4vw,11.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em] underline-offset-8 [font-stretch:82%] hover:underline hover:decoration-[0.05em]'
					href={`mailto:${contactEmail}`}
				>
					<span className='block'>{mailbox}@</span>
					<span className='block'>{domain}</span>
				</a>

				<div className='grid grid-cols-2 gap-x-8 gap-y-10 border-t-[1.5px] border-white/45 pt-8 sm:grid-cols-4 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]'>
					<div className='col-span-full lg:col-span-1'>
						<p className='font-display text-xl font-extrabold tracking-tight'>TheDanniCraft</p>
						<ServiceStatusLink />
					</div>
					{columns.map((column) => (
						<nav aria-label={column.title} key={column.title}>
							<p className='font-bold'>{column.title}</p>
							<ul className='mt-1'>
								{column.links.map((link) => (
									<li key={link.href}>
										<FooterAnchor link={link} />
									</li>
								))}
							</ul>
						</nav>
					))}
				</div>
				<div className='mt-8 flex flex-wrap items-center justify-between gap-x-6 border-t-[1.5px] border-white/45 pt-3'>
					<p>&copy; {new Date().getFullYear()} Daniel Trui, TheDanniCraft</p>
					<CookiePreferencesButton className='min-h-11 cursor-pointer underline-offset-4 hover:underline' />
				</div>
			</div>
		</footer>
	);
}
