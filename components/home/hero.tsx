import { buttonVariants } from "@heroui/react";
import Image from "next/image";
import { HeroTestCard } from "@/components/home/hero-test-card";
import { NameBadge } from "@/components/home/name-badge";
import { TouchWord } from "@/components/home/touch-word";
import { availability } from "@/lib/site";
import styles from "./hero.module.css";

const lightColor = { available: "bg-success", limited: "bg-warning", booked: "bg-danger" } as const;

export function Hero() {
	return (
		<section aria-label='Daniel Trui' className='relative isolate -mt-(--header-height)' data-sticker-host='hero' id='top'>
			<div aria-hidden className={styles.glow} />
			<div className={`page-wrap ${styles.layout}`}>
				<div className={styles.copy}>
					<p className='mb-4 flex items-center gap-3 font-semibold lg:mb-6'>
						<i aria-hidden className={`ml-1 size-3 rounded-full ring-4 ring-success/20 ${lightColor[availability.state]}`} />
						{availability.label}
					</p>
					<h1 className={styles.title}>
						<span className={styles.name}>Daniel Trui</span> <span className='block'>builds things</span> <span className='block'>you want</span>{" "}
						<span className='block'>
							to <TouchWord>touch</TouchWord>.
						</span>
					</h1>
					<p className='text-lead mb-7 mt-6'>Websites, apps, games, bots, tools. Tell me what you have in mind and I&apos;ll build it. What I don&apos;t know yet, I learn.</p>
					<div className='flex flex-wrap gap-3'>
						<a className={`${buttonVariants({ variant: "primary", size: "lg" })} ${styles.action}`} href='#enquiry'>
							Start a project
						</a>
						<a className={`${buttonVariants({ variant: "outline", size: "lg" })} ${styles.action} ${styles.solid}`} data-badge-hook href='#projects'>
							See my projects
						</a>
					</div>
				</div>
				<div className={styles.stage} data-stage>
					<HeroTestCard className={styles.television} />
					<Image
						alt='Daniel Trui, smiling, with blue glasses and a dark polo shirt'
						className={styles.portrait}
						data-portrait
						fetchPriority='high'
						height={1085}
						preload
						sizes='(max-width: 767px) 94vw, (max-width: 1023px) 70vw, 52vw'
						src='/daniel.webp'
						width={1062}
					/>
					<div aria-hidden className={styles.fade} />
				</div>
			</div>
			<NameBadge />
		</section>
	);
}
