import { ArrowUpRight } from "@gravity-ui/icons";
import { buttonVariants } from "@heroui/react";
import Image from "next/image";
import { ExampleLink } from "@/components/home/examples-link";
import { type Example, exampleUrl } from "@/lib/examples";
import styles from "./examples.module.css";

/** The inside of one folder: text, a laptop and a phone picture, and the pocket they stick in. */
export function ExampleFolder({ example }: { example: Example }) {
	const href = exampleUrl(example.id);

	return (
		<div className={styles.body}>
			<div className={styles.text}>
				<p className='font-bold'>Concept for an invented business</p>
				<h3 className={styles.title}>{example.title}</h3>
				<p className={styles.description}>{example.text}</p>
				<ExampleLink className={`${buttonVariants({ variant: "primary" })} ${styles.open}`} href={href}>
					Open this site
					<span className='sr-only'>: {example.title}, in a new tab</span>
					<ArrowUpRight aria-hidden className='size-4' />
				</ExampleLink>
			</div>
			<ExampleLink aria-hidden className={styles.screens} href={href} tabIndex={-1}>
				<Image alt='' className={styles.laptop} data-screen='laptop' height={1125} sizes='(min-width: 1600px) 780px, (min-width: 1024px) 50vw, (min-width: 768px) 68vw, 75vw' src={`/examples/previews/${example.id}-desktop.webp`} width={1800} />
				<Image alt='' className={styles.phone} data-screen='phone' height={1688} sizes='(min-width: 1024px) 200px, (min-width: 768px) 18vw, 36vw' src={`/examples/previews/${example.id}-phone.webp`} width={780} />
			</ExampleLink>
			<div className={styles.pocket}>
				<p className='max-md:sr-only'>Inside</p>
				<ul className={styles.inside}>
					{example.inside.map((item) => (
						<li key={item}>{item}</li>
					))}
				</ul>
			</div>
		</div>
	);
}
