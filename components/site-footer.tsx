"use client";

import { ArrowUpRightFromSquare } from "@gravity-ui/icons";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CookiePreferencesButton } from "@/components/consent-manager";
import { LOADING_SERVICE_STATUS, SERVICE_STATUS_PAGE_URL, SERVICE_STATUS_SUMMARY_URL, serviceStatusBadge, UNKNOWN_SERVICE_STATUS, type ServiceStatusSummary } from "@/lib/service-status";
import { socialLinks } from "@/lib/site-content";

type FooterLink = {
	href: string;
	label: string;
	external?: boolean;
};

type FooterColumn = {
	title: string;
	links: FooterLink[];
};

const footerColumns: FooterColumn[] = [
	{
		title: "Explore",
		links: [
			{ href: "/work", label: "Work" },
			{ href: "/case-studies", label: "Case Studies" },
			{ href: "/contact", label: "Contact" },
		],
	},
	{
		title: "Services",
		links: [
			{ href: "/contact", label: "Technical Advisory" },
			{ href: "/contact", label: "System Architecture" },
			{ href: "/contact", label: "Custom Product Build" },
			{ href: "/contact", label: "Workflow Automation" },
			{ href: "/contact", label: "Performance Optimization" },
			{ href: "/contact", label: "Technical SEO & Growth" },
		],
	},
	{
		title: "Legal",
		links: [
			{ href: "/legal/imprint", label: "Imprint" },
			{ href: "/legal/privacy", label: "Privacy Policy" },
			{ href: "/legal/cookies", label: "Storage & Cookies" },
			{ href: "/legal/privacy-requests", label: "Privacy Requests" },
		],
	},
];

export function SiteFooter() {
	const [status, setStatus] = useState(LOADING_SERVICE_STATUS);

	useEffect(() => {
		const readStatus = async () => {
			try {
				const response = await fetch(SERVICE_STATUS_SUMMARY_URL, { cache: "no-store" });
				if (!response.ok) throw new Error(`Status summary returned ${response.status}`);

				setStatus(serviceStatusBadge((await response.json()) as ServiceStatusSummary));
			} catch {
				setStatus(UNKNOWN_SERVICE_STATUS);
			}
		};

		void readStatus();
	}, []);

	return (
		<footer className='border-t border-border bg-surface-secondary/40'>
			<div className='mx-auto grid w-full max-w-6xl gap-10 px-6 py-14'>
				<div className='grid gap-8 lg:grid-cols-[1.2fr_2fr]'>
					<div>
						<h2 className='text-3xl font-black'>TheDanniCraft</h2>

						<p className='mt-3 max-w-md text-base leading-7 text-muted'>Architecture-first digital products. Built for clarity, speed, and durable scaling.</p>

						<a className='mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-foreground' href={SERVICE_STATUS_PAGE_URL} rel='noreferrer' target='_blank'>
							<span aria-hidden='true' className='size-2.5 rounded-full' style={{ backgroundColor: status.color }} />
							<span>{status.text}</span>
							<ArrowUpRightFromSquare className='size-3.5 text-muted' />
						</a>
					</div>

					<div className='grid gap-8 sm:grid-cols-2 lg:grid-cols-4'>
						{footerColumns.map((column) => (
							<div key={column.title}>
								<h3 className='text-xs font-bold uppercase tracking-[0.18em] text-muted'>{column.title}</h3>

								<ul className='mt-4 grid gap-2'>
									{column.links.map((link) => (
										<li key={link.label}>
											{link.external ? (
												<a className='text-sm text-foreground hover:text-accent' href={link.href} rel='noreferrer' target='_blank'>
													{link.label}
												</a>
											) : (
												<Link className='text-sm text-foreground hover:text-accent' href={link.href}>
													{link.label}
												</Link>
											)}
										</li>
									))}
								</ul>
							</div>
						))}

						<div>
							<h3 className='text-xs font-bold uppercase tracking-[0.18em] text-muted'>Social</h3>

							<ul className='mt-4 grid gap-2'>
								{socialLinks.map((link) => (
									<li key={link.label}>
										<a className='text-sm text-foreground hover:text-accent' href={link.href} rel='noreferrer' target='_blank'>
											{link.label}
										</a>
									</li>
								))}
							</ul>
						</div>
					</div>
				</div>

				<div className='flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5'>
					<p className='text-xs text-muted'>&copy; {new Date().getFullYear()} TheDanniCraft</p>
					<div className='flex items-center gap-4 text-xs text-muted'>
						<CookiePreferencesButton className='hover:text-accent' />
						<p>Crafted with precision.</p>
					</div>
				</div>
			</div>
		</footer>
	);
}
