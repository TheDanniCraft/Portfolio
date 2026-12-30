import { ArrowLeft, ArrowRight, ArrowUpRight } from "@gravity-ui/icons";
import { Accordion, buttonVariants } from "@heroui/react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/json-ld";
import { matColors } from "@/components/project-card";
import { ProjectImage } from "@/components/project-image";
import { DiscoverSticker } from "@/components/stickers/discover-sticker";
import { caseStudyPage, pageMetadata } from "@/lib/metadata";
import { caseStudyProjects, getProject, type Project } from "@/lib/projects";
import { caseStudyJsonLd } from "@/lib/structured-data";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
	return caseStudyProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const project = getProject((await params).slug);
	if (!project?.caseStudy) notFound();
	return pageMetadata(caseStudyPage(project));
}

function Chapter({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className='grid gap-x-16 gap-y-4 border-t-[1.5px] border-border py-[clamp(2rem,4vw,3.5rem)] lg:grid-cols-[1fr_1.7fr]'>
			<h2 className='text-heading'>{title}</h2>
			<div className='min-w-0'>{children}</div>
		</section>
	);
}

function ChapterText({ children }: { children: ReactNode }) {
	return <p className='max-w-[36em] text-lg leading-relaxed text-pretty lg:text-xl lg:leading-relaxed'>{children}</p>;
}

function NextProject({ project }: { project: Project }) {
	return (
		<Link className='group mt-[clamp(3rem,6vw,6rem)] grid items-center gap-8 rounded-[1.75rem] border-[1.5px] border-border bg-surface p-6 sm:grid-cols-[1fr_1.1fr] sm:p-8 lg:gap-16 lg:p-12' href={`/work/${project.slug}`}>
			<span>
				<span className='block font-semibold text-muted'>Next project</span>
				<span className='text-title mt-3 block font-display font-extrabold tracking-tight [font-stretch:112%] wrap-anywhere sm:text-[clamp(2rem,4vw,4rem)]'>{project.title}</span>
				<ArrowRight aria-hidden className='mt-6 size-7 transition-transform duration-300 ease-settle group-hover:translate-x-2 motion-reduce:transition-none' />
			</span>
			<span className={`block rotate-[1.3deg] rounded-[1.25rem] p-4 transition-transform duration-500 ease-settle group-hover:rotate-0 motion-reduce:transition-none lg:p-6 ${matColors[project.color]}`}>
				<ProjectImage className='rounded-[10px]' project={project} sizes='(min-width: 640px) 45vw, 85vw' />
			</span>
		</Link>
	);
}

export default async function ProjectCaseStudy({ params }: PageProps) {
	const project = getProject((await params).slug);
	if (!project?.caseStudy) notFound();

	const study = project.caseStudy;
	const next = caseStudyProjects[(caseStudyProjects.indexOf(project) + 1) % caseStudyProjects.length];
	const status = project.status.charAt(0).toUpperCase() + project.status.slice(1);
	const facts = [{ label: "Status", value: status }, { label: "Period", value: project.year }, ...study.facts, { label: "Topics", value: project.tags.join(", ") }];
	const developerLists = [
		{ id: "architecture", title: "How it is built", items: study.architecture },
		{ id: "constraints", title: "What I had to respect", items: study.constraints },
	];

	return (
		<article className='page-wrap pb-[var(--section-gap)] pt-[clamp(1rem,3vw,2.5rem)]'>
			<JsonLd data={caseStudyJsonLd(project, caseStudyPage(project))} />
			<Link className='inline-flex min-h-11 items-center gap-2 font-semibold text-muted hover:text-foreground' href='/work'>
				<ArrowLeft aria-hidden className='size-4' /> All projects
			</Link>

			<header className='mt-5 grid items-end gap-x-16 gap-y-6 lg:grid-cols-[1.5fr_1fr]'>
				<h1 className='text-title wrap-anywhere'>{project.title}</h1>
				<p className='text-lead'>{project.summary}</p>
				{project.links.length > 0 ? (
					<div className='flex flex-wrap gap-3 lg:col-span-full'>
						{project.links.map((link, index) => (
							<a className={buttonVariants({ variant: index === 0 ? "primary" : "outline", size: "lg" })} href={link.href} key={link.href} rel='noreferrer' target='_blank'>
								{link.label}
								<ArrowUpRight aria-hidden className='size-4' />
							</a>
						))}
					</div>
				) : null}
			</header>

			<div className={`mt-[clamp(2.5rem,5vw,4.5rem)] rounded-[1.375rem] p-[clamp(1rem,3vw,3rem)] md:rounded-[2rem] ${matColors[project.color]}`}>
				<ProjectImage className='rounded-[10px] shadow-[0_24px_50px_-12px_rgb(20_12_19/0.6)] md:rounded-[1.125rem]' priority project={project} sizes='(min-width: 1600px) 1384px, 90vw' />
			</div>

			<dl className='my-[clamp(2.5rem,5vw,4.5rem)] grid grid-cols-2 gap-x-6 gap-y-7 md:grid-cols-3 lg:flex lg:flex-wrap lg:justify-between lg:gap-x-12'>
				{facts.map((fact) => (
					<div key={fact.label}>
						<dt className='text-muted'>{fact.label}</dt>
						<dd className='mt-1 text-lg font-bold'>{fact.value}</dd>
					</div>
				))}
			</dl>

			<Chapter title='What it is'>
				<ChapterText>{study.intro}</ChapterText>
			</Chapter>
			<Chapter title='The hard part'>
				<ChapterText>{study.challenge}</ChapterText>
			</Chapter>
			<Chapter title='How I solved it'>
				<ChapterText>{study.approach}</ChapterText>
			</Chapter>
			<Chapter title='Where it stands'>
				<ChapterText>{study.result}</ChapterText>
			</Chapter>
			<Chapter title='For developers'>
				<Accordion allowsMultipleExpanded className='rounded-[1.25rem] border-[1.5px] border-border' variant='surface'>
					<Accordion.Item id='decisions'>
						<Accordion.Heading>
							<Accordion.Trigger className='min-h-14 text-lg font-bold'>
								Decisions I made
								<Accordion.Indicator />
							</Accordion.Trigger>
						</Accordion.Heading>
						<Accordion.Panel>
							<Accordion.Body className='grid gap-5 text-base leading-7'>
								{study.decisions.map((decision) => (
									<div key={decision.title}>
										<h3 className='font-sans text-base leading-7 font-bold tracking-normal text-foreground [font-stretch:100%]'>{decision.title}</h3>
										<p className='text-muted'>{decision.detail}</p>
									</div>
								))}
							</Accordion.Body>
						</Accordion.Panel>
					</Accordion.Item>
					{developerLists.map((list) => (
						<Accordion.Item id={list.id} key={list.id}>
							<Accordion.Heading>
								<Accordion.Trigger className='min-h-14 text-lg font-bold'>
									{list.title}
									<Accordion.Indicator />
								</Accordion.Trigger>
							</Accordion.Heading>
							<Accordion.Panel>
								<Accordion.Body>
									<ul className='grid list-disc gap-3 pl-5 text-base leading-7 text-muted'>
										{list.items.map((item) => (
											<li key={item}>{item}</li>
										))}
									</ul>
								</Accordion.Body>
							</Accordion.Panel>
						</Accordion.Item>
					))}
				</Accordion>
			</Chapter>

			<DiscoverSticker id='reader' />
			<NextProject project={next} />
		</article>
	);
}
