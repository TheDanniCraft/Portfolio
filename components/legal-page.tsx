import Link from "next/link";
import type { ReactNode } from "react";

type LegalSection = {
	title: string;
	content: ReactNode;
};

type LegalPageProps = {
	activePath: string;
	title: string;
	intro: string;
	sections: LegalSection[];
};

const legalDocuments = [
	{ href: "/legal/privacy", label: "Privacy" },
	{ href: "/legal/cookies", label: "Storage & Cookies" },
	{ href: "/legal/privacy-requests", label: "Privacy Requests" },
	{ href: "/legal/imprint", label: "Imprint" },
];

const linkClass = "flex min-h-11 items-center rounded-xl border-[1.5px] px-4 font-bold";

export function LegalPage({ activePath, title, intro, sections }: LegalPageProps) {
	return (
		<article className='page-wrap pb-[var(--section-gap)] pt-[clamp(2rem,5vw,4.5rem)]'>
			<header>
				<h1 className='text-[clamp(2.125rem,4.6vw,4.5rem)]'>{title}</h1>
				<p className='mt-5 text-lead'>{intro}</p>
				<p className='mt-4 flex flex-wrap gap-x-5 text-muted'>
					<span>Version 1.0.0</span>
					<span>Effective 3 October 2026</span>
				</p>
			</header>

			<div className='mt-10 grid items-start gap-x-[clamp(2.5rem,7vw,8rem)] gap-y-12 lg:mt-16 lg:grid-cols-[15rem_minmax(0,1fr)]'>
				<nav aria-label='Legal documents' className='flex flex-wrap gap-2 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:flex-col'>
					{legalDocuments.map((document) => {
						const isActive = activePath === document.href;
						return (
							<Link
								aria-current={isActive ? "page" : undefined}
								className={`${linkClass} ${isActive ? "border-foreground bg-foreground text-background" : "border-border text-muted hover:border-field-border hover:text-foreground"}`}
								href={document.href}
								key={document.href}
							>
								{document.label}
							</Link>
						);
					})}
				</nav>

				<div className='grid min-w-0 gap-12'>
					{sections.map((section) => (
						<section key={section.title}>
							<h2 className='text-[clamp(1.375rem,1.9vw,1.75rem)] leading-tight'>{section.title}</h2>
							<div className='mt-4 grid max-w-[68ch] gap-4 text-lg leading-relaxed text-muted [&_a]:font-semibold [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_a]:wrap-anywhere'>{section.content}</div>
						</section>
					))}
				</div>
			</div>
		</article>
	);
}
