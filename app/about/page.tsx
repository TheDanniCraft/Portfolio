import { FileText } from "@gravity-ui/icons";
import { buttonVariants } from "@heroui/react";
import { Papers } from "@/components/about/papers";
import { Programme } from "@/components/about/programme";
import { Facts } from "@/components/about/facts";
import { Television } from "@/components/about/television";
import { CvLink } from "@/components/cv-link";
import { Toolbox } from "@/components/home/toolbox";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata, pages } from "@/lib/metadata";
import { aboutJsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata(pages.about);

export default function AboutPage() {
	return (
		<>
			<JsonLd data={aboutJsonLd} />
			<section aria-labelledby='about-title' className='relative pb-8 pt-[clamp(1.5rem,4vw,4rem)]' data-sticker-host='about'>
				<div className='page-wrap grid items-center gap-x-[clamp(2rem,5vw,5.5rem)] gap-y-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]'>
					<div>
						<h1 className='text-[clamp(2.0625rem,4.5vw,4.875rem)]' id='about-title'>
							<span className='block text-[1.46em] text-highlight-text'>Hi, I&apos;m Daniel.</span> I build things people use.
						</h1>
						<p className='mt-6 text-lead'>
							I started developing in 2021. Since then I&apos;ve made websites, bots, games, Stream Deck keys and Clipify, my own product. If I don&apos;t know something yet, I learn it. Online you&apos;ll find me as TheDanniCraft.
						</p>
						<div className='mt-8 flex flex-wrap gap-3 max-sm:*:w-full'>
							<CvLink className={buttonVariants({ variant: "primary", size: "lg" })}>
								<FileText aria-hidden className='size-4.5' />
								View my CV
							</CvLink>
							<a className={buttonVariants({ variant: "outline", size: "lg" })} href='#story'>
								Read my story
							</a>
						</div>
					</div>
					<Television />
				</div>
			</section>
			<Programme />
			<Papers />
			<Toolbox />
			<Facts />
		</>
	);
}
