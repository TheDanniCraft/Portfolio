import { buttonVariants } from "@heroui/react";
import { JsonLd } from "@/components/json-ld";
import { ProjectCard, ProjectGrid } from "@/components/project-card";
import { ProjectFilter } from "@/components/project-filter";
import { SectionHeading } from "@/components/section-heading";
import { pageMetadata, pages } from "@/lib/metadata";
import { filterProjects, parseProjectFilter, projectFilters, projects } from "@/lib/projects";
import { supportUrl } from "@/lib/site";
import { projectListJsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata(pages.work);

type WorkPageProps = { searchParams: Promise<{ type?: string | string[] }> };

export default async function WorkPage({ searchParams }: WorkPageProps) {
	const selected = parseProjectFilter((await searchParams).type);
	const visible = filterProjects(selected);
	const current = visible.filter((project) => project.featured);
	const more = visible.filter((project) => !project.featured);

	return (
		<div className='page-wrap pb-[var(--section-gap)] pt-[clamp(2.5rem,6vw,5.5rem)]'>
			<JsonLd data={projectListJsonLd(projects)} />
			<header className='mb-[clamp(3.5rem,6vw,5.5rem)]'>
				<SectionHeading as='h1' className='mb-8! lg:mb-12!' title='Things I built.'>
					<p>Products, tools, bots and games. Some are live, some are finished, and I learned something from each of them.</p>
				</SectionHeading>
				<ProjectFilter filters={projectFilters} selected={selected} />
				<p className='sr-only' role='status'>
					{visible.length} projects shown
				</p>
			</header>

			{current.length > 0 ? (
				<section aria-label='Current projects'>
					<ProjectGrid headingLevel='h2' priority projects={current} />
				</section>
			) : null}

			{more.length > 0 ? (
				<section aria-label='Earlier and smaller projects' className={current.length > 0 ? "mt-[var(--section-gap)]" : ""}>
					{current.length > 0 ? <h2 className='text-heading mb-[clamp(2.5rem,4vw,4rem)]'>Earlier and smaller things</h2> : null}
					<div className='grid gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-14 sm:grid-cols-2 lg:grid-cols-3'>
						{more.map((project) => (
							<ProjectCard headingLevel={current.length > 0 ? "h3" : "h2"} key={project.slug} project={project} size='small' />
						))}
					</div>
				</section>
			) : null}

			<section aria-labelledby='support-title' className='mt-[var(--section-gap)]'>
				<SectionHeading className='mb-0!' id='support-title' title='Does one of them help you?'>
					<p>Many of these are free to use. If you want to give something back, you can support my work once or every month.</p>
					<a className={`${buttonVariants({ variant: "primary", size: "lg" })} mt-6 max-sm:w-full`} href={supportUrl} rel='noreferrer' target='_blank'>
						Support my work
					</a>
				</SectionHeading>
			</section>
		</div>
	);
}
