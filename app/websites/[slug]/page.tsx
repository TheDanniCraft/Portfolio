import { ArrowRight, ArrowUpRight } from "@gravity-ui/icons";
import { buttonVariants } from "@heroui/react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExampleLink } from "@/components/home/examples-link";
import { JsonLd } from "@/components/json-ld";
import { matColors } from "@/components/project-card";
import { exampleUrl } from "@/lib/examples";
import { industries, industryExample, industryPage, industryPath } from "@/lib/industries";
import { pageMetadata } from "@/lib/metadata";
import { industryJsonLd } from "@/lib/structured-data";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
	return industries.map(({ slug }) => ({ slug }));
}

async function getIndustry(params: PageProps["params"]) {
	const { slug } = await params;
	return industries.find((industry) => industry.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	return pageMetadata(industryPage(await getIndustry(params)));
}

export default async function IndustryPage({ params }: PageProps) {
	const industry = await getIndustry(params);
	const example = industryExample(industry);
	const href = exampleUrl(example.id);

	return (
		<article className='page-wrap pb-[var(--section-gap)] pt-[clamp(2.5rem,6vw,5.5rem)]'>
			<JsonLd data={industryJsonLd(industry.title, industryPage(industry))} />
			<header className='grid items-end gap-x-16 gap-y-6 lg:grid-cols-[1.5fr_1fr]'>
				<h1 className='text-title'>{industry.title}</h1>
				<p className='text-lead'>{industry.lead}</p>
				<div className='flex flex-wrap gap-3 lg:col-span-full'>
					<Link className={buttonVariants({ variant: "primary", size: "lg" })} href='/contact'>
						Tell me about yours
					</Link>
					<ExampleLink className={buttonVariants({ variant: "outline", size: "lg" })} href={href}>
						Open the example
						<span className='sr-only'> in a new tab</span>
						<ArrowUpRight aria-hidden className='size-4' />
					</ExampleLink>
				</div>
			</header>

			<ExampleLink aria-hidden className={`relative mt-[clamp(2.5rem,5vw,4.5rem)] block overflow-hidden rounded-[1.375rem] px-[clamp(1rem,6vw,6rem)] pt-[clamp(1.5rem,5vw,4.5rem)] md:rounded-[2rem] ${matColors[example.color]}`} href={href} tabIndex={-1}>
				<Image alt='' className='w-[90%] rounded-t-[0.875rem] border-[7px] border-b-0 border-[#140c13]' height={1125} priority sizes='(min-width: 1600px) 1080px, 80vw' src={`/examples/previews/${example.id}-desktop.webp`} width={1800} />
				<Image alt='' className='absolute bottom-0 right-[clamp(1rem,6vw,6rem)] w-[23%] translate-y-[12%] rounded-t-3xl border-[7px] border-b-0 border-[#140c13] max-sm:rounded-t-xl max-sm:border-4' height={1688} sizes='(min-width: 1600px) 300px, 22vw' src={`/examples/previews/${example.id}-phone.webp`} width={780} />
			</ExampleLink>

			<section aria-labelledby='needs-title' className='mt-[clamp(3.5rem,7vw,7rem)]'>
				<h2 className='text-heading' id='needs-title'>
					What your visitors want to know
				</h2>
				<ul className='mt-[clamp(1.75rem,3vw,3rem)] grid gap-x-12 gap-y-9 lg:grid-cols-3'>
					{industry.needs.map((need) => (
						<li className='border-t-[1.5px] border-border pt-5' key={need.title}>
							<h3 className='text-xl leading-snug'>{need.title}</h3>
							<p className='mt-3 text-lg leading-relaxed text-muted text-pretty'>{need.text}</p>
						</li>
					))}
				</ul>
			</section>

			<div className='mt-[clamp(3.5rem,7vw,7rem)] grid gap-x-16 gap-y-12 lg:grid-cols-2'>
				<section aria-labelledby='example-title'>
					<h2 className='text-heading' id='example-title'>
						Try it in the example
					</h2>
					<p className='mt-5 text-lg leading-relaxed'>{industry.shown.intro}</p>
					<ul className='mt-4 grid list-disc gap-2.5 pl-5 text-lg leading-relaxed'>
						{industry.shown.items.map((item) => (
							<li key={item}>{item}</li>
						))}
					</ul>
				</section>
				<section aria-labelledby='start-title'>
					<h2 className='text-heading' id='start-title'>
						What helps me start
					</h2>
					<p className='mt-5 text-lg leading-relaxed'>{industry.start}</p>
					<p className='mt-4 text-lg leading-relaxed'>Nothing ready yet? That&apos;s fine too. Yours will not look like the example: it starts with your business, not with a template.</p>
					<Link className={`mt-7 ${buttonVariants({ variant: "primary", size: "lg" })}`} href='/contact'>
						Tell me about yours
					</Link>
				</section>
			</div>

			<nav aria-labelledby='others-title' className='mt-[clamp(3.5rem,7vw,7rem)] border-t-[1.5px] border-border pt-6'>
				<h2 className='font-sans text-lg font-bold tracking-normal [font-stretch:100%]' id='others-title'>
					Websites for other businesses
				</h2>
				<ul className='mt-2 flex flex-wrap gap-x-8'>
					{industries
						.filter((other) => other !== industry)
						.map((other) => (
							<li key={other.slug}>
								<Link className='inline-flex min-h-11 items-center gap-2 text-lg font-semibold underline-offset-4 hover:underline' href={industryPath(other)}>
									{other.name}
									<ArrowRight aria-hidden className='size-4' />
								</Link>
							</li>
						))}
				</ul>
			</nav>
		</article>
	);
}
