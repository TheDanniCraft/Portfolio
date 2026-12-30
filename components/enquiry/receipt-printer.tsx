"use client";

import { ArrowDown } from "@gravity-ui/icons";
import type { RefObject } from "react";
import { TestBars } from "@/components/test-bars";
import { type InquiryDraft, receiptItems } from "@/lib/inquiry";
import { useMounted } from "@/lib/use-mounted";
import styles from "./enquiry.module.css";

type ReceiptPrinterProps = {
	draft: InquiryDraft;
	isSending: boolean;
	isSlipGone: boolean;
	slipRef: RefObject<HTMLDivElement | null>;
	printerRef: RefObject<HTMLDivElement | null>;
};

const today = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

function Row({ label, value, isItem }: { label: string; value: string; isItem?: boolean }) {
	return (
		<p className={styles.row} data-item={isItem || undefined}>
			<span>{label}</span>
			<span>{value}</span>
		</p>
	);
}

/** Repeats what the form already says, so it is hidden from screen readers. */
export function ReceiptPrinter({ draft, isSending, isSlipGone, slipRef, printerRef }: ReceiptPrinterProps) {
	const isMounted = useMounted();
	const message = draft.message.trim();

	return (
		<div aria-hidden className={styles.station}>
			<div className={styles.printer} data-sending={isSending || undefined} ref={printerRef}>
				<TestBars className={styles.bars} />
				<span className={styles.light} />
				<span className={styles.slot} />
			</div>
			<div className={styles.feed}>
				<div className={styles.slip} ref={slipRef}>
					<p className={styles.shop}>THEDANNICRAFT</p>
					<p className={styles.small}>{isMounted ? today() : "Your idea on paper"}</p>
					<div className={styles.block}>
						{receiptItems(draft.kinds).map((item) => (
							<Row isItem key={item.label} label={item.label} value={item.note} />
						))}
						{message ? <p className={styles.quote}>&ldquo;{message}&rdquo;</p> : null}
					</div>
					<div className={styles.block}>
						<Row label='From' value={draft.name.trim() || "you"} />
						<Row label='Person to talk to' value='always there' />
						<Row label='Price' value='we talk first' />
					</div>
					<div className={`${styles.block} ${styles.total}`}>
						<Row label='TOTAL' value='one good idea' />
					</div>
					<div className={styles.barcode} />
					<p className={styles.small}>This is not a bill.</p>
				</div>
			</div>
			<p className={styles.tearHint} data-hidden={isSlipGone || undefined}>
				<ArrowDown className='size-5' />
				Drag to rip it off
			</p>
		</div>
	);
}
