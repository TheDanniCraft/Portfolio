"use client";

import { ArrowUpRightFromSquare } from "@gravity-ui/icons";
import { buttonVariants } from "@heroui/react";
import { type PointerEvent, useRef } from "react";
import { Logo } from "@/components/logo";
import { TestBars } from "@/components/test-bars";
import { certification } from "@/lib/profile";
import styles from "./certificate.module.css";

/** Leans towards the mouse a little, and the seal shimmers with it. */
export function Certificate() {
	const paperRef = useRef<HTMLElement>(null);

	const lean = (event: PointerEvent<HTMLElement>) => {
		if (event.pointerType === "touch") return;
		const box = event.currentTarget.getBoundingClientRect();
		paperRef.current?.style.setProperty("--lean-x", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
		paperRef.current?.style.setProperty("--lean-y", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
	};
	const settle = () => {
		paperRef.current?.style.removeProperty("--lean-x");
		paperRef.current?.style.removeProperty("--lean-y");
	};

	return (
		<div className={styles.stage} onPointerLeave={settle} onPointerMove={lean}>
			<article className={styles.paper} ref={paperRef}>
				<TestBars className='absolute inset-x-0 top-0 z-1 h-5.5' />
				<p className='font-bold'>Certificate</p>
				<h3 className='mt-3 text-[clamp(1.875rem,3.5vw,3.5rem)]'>{certification.title}</h3>
				<p className='mt-5 text-lg font-medium'>Daniel Trui, certified by SAP</p>
				<div className='relative z-1 mt-[clamp(2.5rem,5vw,6rem)] flex flex-wrap items-end justify-between gap-4'>
					<a className={`${buttonVariants({ variant: "secondary" })} [--background:var(--bone)] [--foreground:var(--ink)] [--key-side:#a89b92]`} href={certification.href} rel='noreferrer' target='_blank'>
						Check it on Credly
						<ArrowUpRightFromSquare aria-hidden className='size-3.5' />
					</a>
					<span aria-hidden className={styles.seal}>
						<Logo className='h-auto w-[54%]' crop='tv' size={72} />
					</span>
				</div>
			</article>
		</div>
	);
}
