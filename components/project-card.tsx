import { ArrowUpRight } from "@gravity-ui/icons";
import { buttonVariants } from "@heroui/react";
import Link from "next/link";
import { ProjectImage } from "@/components/project-image";
import { getProjectHref, type Project } from "@/lib/projects";

export const matColors: Record<Project["color"], string> = {
	yellow: "bg-yellow",
	aqua: "bg-aqua",
	pink: "bg-pink",
	red: "bg-red",
	plum: "bg-plum",
};

type ProjectCardProps = {
	project: Project;
	size?: "large" | "small";
	headingLevel?: "h2" | "h3";
	priority?: boolean;
	className?: string;
};

/** A picture on a coloured mat. Cards next to each other lean to opposite sides. */
export function ProjectCard({ project, size = "large", headingLevel: Heading = "h3", priority = false, className = "" }: ProjectCardProps) {
	const isLarge = size === "large";
	const [mainLink, secondLink] = project.links;
	const href = getProjectHref(project);
	const picture = (
		<ProjectImage
			className={`w-full shadow-[0_18px_40px_-10px_rgb(20_12_19/0.6)] transition-transform duration-500 ease-settle group-hover:-translate-y-1.5 group-hover:scale-[1.012] motion-reduce:transition-none ${isLarge ? "rounded-[10px] md:rounded-[14px]" : "rounded-[10px]"}`}
			priority={priority}
			project={project}
			sizes={isLarge ? "(min-width: 1024px) 56vw, (min-width: 768px) 90vw, 92vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"}
		/>
	);
	const matClass = `block rotate-(--tilt) transition-transform duration-500 ease-settle group-hover:rotate-0 motion-reduce:transition-none ${matColors[project.color]} ${isLarge ? "-mx-1.5 rounded-[1.375rem] p-[clamp(1rem,2.6vw,2.5rem)] md:mx-0 md:rounded-[1.75rem]" : "rounded-[1.25rem] p-4"}`;

	return (
		<article className={`group relative odd:[--tilt:-1.2deg] even:[--tilt:1.3deg] ${className}`}>
			{!href ? (
				<div className={matClass}>{picture}</div>
			) : project.caseStudy ? (
				<Link className={matClass} href={href} tabIndex={-1}>
					{picture}
				</Link>
			) : (
				<a className={matClass} href={href} rel='noreferrer' tabIndex={-1} target='_blank'>
					{picture}
				</a>
			)}
			{project.badge ? (
				<span className='absolute -top-5 z-1 rounded-[0.875rem] border-3 border-white bg-bone px-4 py-2.5 font-display text-lg leading-none font-extrabold tracking-tight text-ink shadow-[0_5px_12px_rgb(20_12_19/0.45)] transition-transform duration-450 ease-spring group-odd:-left-1 group-odd:-rotate-7 group-even:-right-1 group-even:rotate-6 group-hover:-translate-y-1 group-hover:scale-105 group-hover:rotate-3 motion-reduce:transition-none md:group-odd:-left-2.5 md:group-even:-right-2'>
					{project.badge}
				</span>
			) : null}
			<div className={isLarge ? "pt-7" : "pt-6"}>
				<Heading className={isLarge ? "text-heading" : "text-2xl"}>{project.title}</Heading>
				{isLarge ? null : (
					<p className='mt-2 text-muted'>
						{project.context}, {project.year}
					</p>
				)}
				<p className={`mt-2.5 max-w-[34em] text-pretty ${isLarge ? "text-lg text-muted" : "text-base"}`}>{project.summary}</p>
				{mainLink || project.caseStudy ? (
					<div className='mt-5 flex flex-wrap gap-3 pb-1.5'>
						{mainLink ? (
							<a className={buttonVariants({ variant: isLarge ? "secondary" : "outline", size: isLarge ? "md" : "sm" })} href={mainLink.href} rel='noreferrer' target='_blank'>
								{mainLink.label}
								{isLarge ? null : <span className='sr-only'> of {project.title}</span>}
								<ArrowUpRight aria-hidden className='size-4' />
							</a>
						) : null}
						{project.caseStudy ? (
							<Link aria-label={`Read the case study about ${project.title}`} className={buttonVariants({ variant: "outline", size: isLarge ? "md" : "sm" })} href={`/work/${project.slug}`}>
								Case study
							</Link>
						) : secondLink ? (
							<a className={buttonVariants({ variant: "outline", size: isLarge ? "md" : "sm" })} href={secondLink.href} rel='noreferrer' target='_blank'>
								{secondLink.label}
								<span className='sr-only'> of {project.title}</span>
							</a>
						) : null}
					</div>
				) : null}
			</div>
		</article>
	);
}

/** Wide and narrow cards take turns: 7 and 5 columns, then 5 and 7. */
export function ProjectGrid({ projects, headingLevel, priority = false }: { projects: Project[]; headingLevel?: "h2" | "h3"; priority?: boolean }) {
	return (
		<div className='grid gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-16 lg:grid-cols-12 lg:items-end lg:gap-y-[clamp(3.5rem,6vw,6rem)]'>
			{projects.map((project, index) => (
				<ProjectCard className={index % 4 === 1 || index % 4 === 2 ? "lg:col-span-5" : "lg:col-span-7"} headingLevel={headingLevel} key={project.slug} priority={priority && index === 0} project={project} />
			))}
		</div>
	);
}
