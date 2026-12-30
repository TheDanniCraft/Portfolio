"use client";

import { ArrowDownToLine } from "@gravity-ui/icons";
import { buttonVariants, Modal } from "@heroui/react";
import dynamic from "next/dynamic";
import { type ComponentProps, type MouseEvent, useState } from "react";
import { cvUrl } from "@/lib/site";

const loadPages = () => import("@/components/cv-pages");
const CvPages = dynamic(loadPages, { ssr: false, loading: () => <div className='aspect-[210/297] w-full rounded-xl bg-white' /> });

/** Shows the CV on the page before anyone downloads it. Without JavaScript it is a plain link to the file. */
export function CvLink(props: Omit<ComponentProps<"a">, "href" | "onClick" | "target">) {
	const [isOpen, setIsOpen] = useState(false);

	const showPreview = (event: MouseEvent) => {
		if (event.metaKey || event.ctrlKey || event.shiftKey) return;
		event.preventDefault();
		setIsOpen(true);
		window.dispatchEvent(new CustomEvent("tdc:unlock-sticker", { detail: "cv" }));
	};

	return (
		<>
			<a {...props} href={cvUrl} onClick={showPreview} onPointerEnter={() => void loadPages()} rel='noopener' target='_blank' />
			<Modal.Backdrop isOpen={isOpen} onOpenChange={setIsOpen}>
				<Modal.Container placement='center' scroll='inside' size='lg'>
					<Modal.Dialog className='max-h-[94dvh] w-full max-w-[52rem] gap-4 p-3 sm:p-4'>
						<Modal.Header className='flex-row items-center gap-3 pr-12 pl-1'>
							<Modal.Heading className='mr-auto text-2xl font-extrabold'>My CV</Modal.Heading>
							<a className={buttonVariants({ variant: "primary", size: "sm" })} download href={cvUrl}>
								<ArrowDownToLine aria-hidden className='size-4' />
								Download
							</a>
						</Modal.Header>
						<Modal.Body className='m-0 p-0 [scrollbar-gutter:stable]'>
							<CvPages />
						</Modal.Body>
						<Modal.CloseTrigger />
					</Modal.Dialog>
				</Modal.Container>
			</Modal.Backdrop>
		</>
	);
}
