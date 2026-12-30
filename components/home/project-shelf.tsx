import { buttonVariants } from "@heroui/react";
import Link from "next/link";
import { ProjectGrid } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { projects } from "@/lib/projects";

const featured = projects.filter((project) => project.featured);

export function ProjectShelf() {
	return (
		<section aria-labelledby='projects-title' className='section-gap relative' data-sticker-host='project-shelf' id='projects'>
			<div className='page-wrap'>
				<SectionHeading id='projects-title' title='Things I built and look after.'>
					<p>My own products, custom work and a league I help with. All of it is real, so go ahead and try it.</p>
				</SectionHeading>
				<ProjectGrid projects={featured} />
				<div className='mt-[clamp(4rem,7vw,7rem)] flex justify-center'>
					<Link className={buttonVariants({ variant: "primary", size: "lg" })} href='/work'>
						See all projects
					</Link>
				</div>
			</div>
		</section>
	);
}
