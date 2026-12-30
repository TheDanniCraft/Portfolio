"use client";

import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { cvUrl } from "@/lib/site";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

const message = "grid aspect-[210/297] w-full place-items-center p-6 text-center font-medium text-ink";

/** Draws the CV as wide as the space it gets. The frame always has the height of a page, so the window doesn't collapse while the file loads. */
export default function CvPages() {
	const frameRef = useRef<HTMLDivElement>(null);
	const [width, setWidth] = useState(0);
	const [pageCount, setPageCount] = useState(0);

	useEffect(() => {
		const frame = frameRef.current;
		if (!frame) return;
		const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
		observer.observe(frame);
		return () => observer.disconnect();
	}, []);

	return (
		<div className='aspect-[210/297] w-full overflow-clip rounded-xl bg-white' ref={frameRef}>
			<Document
				error={<p className={message}>The preview didn&apos;t load. The download still works.</p>}
				externalLinkRel='noopener noreferrer'
				externalLinkTarget='_blank'
				file={cvUrl}
				loading={<p className={message}>Opening my CV…</p>}
				onLoadSuccess={({ numPages }) => setPageCount(numPages)}
			>
				{width > 0 ? Array.from({ length: pageCount }, (_, index) => <Page key={index} loading={<div className='aspect-[210/297] w-full' />} pageNumber={index + 1} width={width} />) : null}
			</Document>
		</div>
	);
}
