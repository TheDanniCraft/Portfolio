"use client";

import { Alert, Button, FieldError, Form, Input, Label, Tag, TagGroup, TextArea, TextField } from "@heroui/react";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { submitInquiry } from "@/app/actions/submit-inquiry";
import { emptyDraft, findProblems, type InquiryDraft, type InquiryField, inquiryKinds, inquiryLimits, type InquiryProblems, mailtoLink } from "@/lib/inquiry";
import { contactEmail } from "@/lib/site";
import { ReceiptPrinter } from "./receipt-printer";
import { SecurityCheck, type SecurityCheckHandle, securityCheckProblem } from "./security-check";
import { useSlip, useTearOff } from "./use-slip";

type Status = { kind: "writing" } | { kind: "sending" } | { kind: "sent" } | { kind: "failed"; message: string };

const fieldClass = "w-full px-4 text-lg! font-medium";
const labelClass = "mb-1 text-base font-bold";
const errorClass = "text-base font-semibold";
const tagClass =
	"min-h-11.5 rounded-xl border-[1.5px] border-field-border bg-transparent px-4 text-base font-semibold text-foreground hover:bg-surface-secondary data-[selected=true]:border-highlight data-[selected=true]:bg-highlight data-[selected=true]:text-ink data-[selected=true]:hover:bg-highlight";

function toFormData(draft: InquiryDraft, token: string) {
	const form = new FormData();
	form.set("message", draft.message);
	form.set("name", draft.name);
	form.set("email", draft.email);
	for (const kind of draft.kinds) form.append("kinds", kind);
	form.set("cap-token", token);
	return form;
}

function Thanks({ onAgain }: { onAgain: () => void }) {
	const headingRef = useRef<HTMLParagraphElement>(null);

	useEffect(() => {
		headingRef.current?.focus({ preventScroll: true });
		headingRef.current?.scrollIntoView({ block: "center" });
	}, []);

	return (
		<div className='mt-10'>
			<p className='max-w-[14em] scroll-mt-40 font-display text-heading font-extrabold tracking-tight outline-none [font-stretch:112%]' ref={headingRef} tabIndex={-1}>
				Thank you. I will reply by email.
			</p>
			<Button className='mt-8' onPress={onAgain} size='lg' variant='outline'>
				Write another one
			</Button>
		</div>
	);
}

/** The words go in on the left, a receipt comes out on the right. Tearing it off sends it. */
export function EnquiryDesk({ children }: { children: ReactNode }) {
	const [draft, setDraft] = useState(emptyDraft);
	const [problems, setProblems] = useState<InquiryProblems>({});
	const [status, setStatus] = useState<Status>({ kind: "writing" });
	const formRef = useRef<HTMLFormElement>(null);
	const noticeRef = useRef<HTMLDivElement>(null);
	const checkRef = useRef<SecurityCheckHandle>(null);
	const { slipRef, printerRef, throwAway, comeBack } = useSlip();
	const isSending = status.kind === "sending";

	// The slip may have been torn off far above the place where the notice appears.
	useEffect(() => {
		if (status.kind === "failed") noticeRef.current?.scrollIntoView({ block: "center" });
	}, [status]);

	const fail = (message: string) => {
		setStatus({ kind: "failed", message });
		comeBack();
	};

	const deliver = async () => {
		setStatus({ kind: "sending" });
		throwAway();

		let token: string;
		try {
			token = (await checkRef.current?.getToken()) ?? "";
		} catch {
			fail(securityCheckProblem);
			return;
		}

		try {
			const result = await submitInquiry(toFormData(draft, token));
			if (!result.success) {
				fail(result.message ?? "Your message could not be sent.");
				return;
			}
			setDraft(emptyDraft);
			setStatus({ kind: "sent" });
		} catch {
			fail("Your message could not be sent.");
		} finally {
			// A captcha token works only once, whether or not the message arrived.
			checkRef.current?.reset();
		}
	};

	/** Returns whether everything was filled in and the slip is on its way. */
	const send = () => {
		if (status.kind === "sending" || status.kind === "sent") return false;
		const found = findProblems(draft);
		setProblems(found);

		const firstField = Object.keys(found)[0];
		if (firstField) {
			setStatus({ kind: "writing" });
			formRef.current?.querySelector<HTMLElement>(`[name="${firstField}"]`)?.focus();
			return false;
		}
		void deliver();
		return true;
	};

	useTearOff(slipRef, send);

	const update = (change: Partial<InquiryDraft>) => {
		const next = { ...draft, ...change };
		setDraft(next);
		window.dispatchEvent(new CustomEvent("tdc:unlock-sticker", { detail: "receipt" }));
		// Only clears or updates problems that are already on screen. New ones wait until sending.
		const found = findProblems(next);
		setProblems((current) => Object.fromEntries(Object.keys(current).flatMap((field) => (found[field as InquiryField] ? [[field, found[field as InquiryField]]] : []))));
	};

	const writeAnother = () => {
		setStatus({ kind: "writing" });
		comeBack();
		requestAnimationFrame(() => formRef.current?.querySelector("textarea")?.focus());
	};

	const textField = (field: InquiryField) => ({
		isInvalid: Boolean(problems[field]),
		isReadOnly: isSending,
		maxLength: inquiryLimits[field],
		name: field,
		onChange: (value: string) => update({ [field]: value }),
		value: draft[field],
	});

	return (
		<div className='grid items-start gap-x-[clamp(2.5rem,7vw,8rem)] gap-y-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]'>
			<div className='min-w-0'>
				{children}
				{status.kind === "sent" ? (
					<Thanks onAgain={writeAnother} />
				) : (
					<Form
						aria-label='Tell Daniel about your idea'
						className='mt-9 grid grid-cols-[minmax(0,1fr)] gap-7'
						method='post'
						onSubmit={(event: FormEvent) => {
							event.preventDefault();
							send();
						}}
						ref={formRef}
						validationBehavior='aria'
					>
						<noscript>
							<p className='text-lg'>
								This form needs JavaScript. Please write to{" "}
								<a className='font-bold underline underline-offset-4 wrap-anywhere' href={`mailto:${contactEmail}`}>
									{contactEmail}
								</a>{" "}
								instead.
							</p>
						</noscript>
						<TextField {...textField("message")}>
							<Label className={labelClass}>Your idea</Label>
							<TextArea className={`${fieldClass} min-h-34 resize-y py-3.5 leading-normal`} placeholder='I’d love to have something that…' rows={4} />
							<FieldError className={errorClass}>{problems.message}</FieldError>
						</TextField>

						<TagGroup onSelectionChange={(keys) => update({ kinds: keys === "all" ? inquiryKinds.map((kind) => kind.id) : [...keys].map(String) })} selectedKeys={draft.kinds} selectionMode='multiple' size='lg'>
							<Label className={labelClass}>Tap what fits, if it helps</Label>
							<TagGroup.List className='gap-2'>
								{inquiryKinds.map((kind) => (
									<Tag className={tagClass} id={kind.id} key={kind.id}>
										{kind.label}
									</Tag>
								))}
							</TagGroup.List>
						</TagGroup>

						<div className='grid items-start gap-x-4.5 gap-y-7 sm:grid-cols-2'>
							<TextField {...textField("name")}>
								<Label className={labelClass}>Your name</Label>
								<Input autoComplete='name' className={`${fieldClass} h-14`} />
								<FieldError className={errorClass}>{problems.name}</FieldError>
							</TextField>
							<TextField {...textField("email")} type='email'>
								<Label className={labelClass}>Your email</Label>
								<Input autoComplete='email' className={`${fieldClass} h-14`} />
								<FieldError className={errorClass}>{problems.email}</FieldError>
							</TextField>
						</div>

						<div aria-live='polite' className='empty:sr-only' ref={noticeRef}>
							{status.kind === "failed" ? (
								<Alert className='rounded-2xl border border-danger shadow-none' status='danger'>
									<Alert.Indicator />
									<Alert.Content>
										<Alert.Title className='text-base font-bold'>{status.message}</Alert.Title>
										<Alert.Description className='text-base'>
											Your text is still here. Try again, or write to{" "}
											<a className='text-foreground underline underline-offset-4 wrap-anywhere' href={mailtoLink(contactEmail, draft)}>
												{contactEmail}
											</a>
											.
										</Alert.Description>
									</Alert.Content>
								</Alert>
							) : null}
						</div>

						<div className='grid items-start gap-x-4.5 gap-y-5 noscript:hidden sm:grid-cols-2'>
							<SecurityCheck emailHref={mailtoLink(contactEmail, draft)} isQuiet={status.kind === "failed"} ref={checkRef} />
							<Button fullWidth isPending={isSending} size='lg' type='submit' variant='primary'>
								{isSending ? "Sending" : "Send it to Daniel"}
							</Button>
						</div>
					</Form>
				)}
			</div>
			<div className={`min-w-0 lg:sticky lg:top-[calc(var(--header-height)+1.75rem)] ${status.kind === "sent" ? "max-lg:hidden" : ""}`}>
				<ReceiptPrinter draft={draft} isSending={isSending} isSlipGone={isSending || status.kind === "sent"} printerRef={printerRef} slipRef={slipRef} />
			</div>
		</div>
	);
}
