"use client";

import { Calendar } from "@gravity-ui/icons";
import { useConsentManager } from "@c15t/nextjs";
import { useHeadlessConsentUI } from "@c15t/nextjs/headless";
import { Button, buttonVariants, Modal } from "@heroui/react";
import { useState } from "react";
import { OPEN_CONSENT_PREFERENCES_EVENT, type OpenConsentPreferencesDetail } from "@/lib/consent-events";
import { bookingUrl } from "@/lib/site";

/** "asked" and "choosing" wait for the privacy preferences to open and to close again. */
type State = "closed" | "open" | "asked" | "choosing";

export function BookingButton() {
	const [state, setState] = useState<State>("closed");
	const { has, hasConsented } = useConsentManager();
	const { openDialog, dialog: preferences } = useHeadlessConsentUI();
	const embedAllowed = hasConsented() && has("functionality");

	if (state === "asked" && preferences.isVisible) setState("choosing");
	// Without the permission the calendar must not pop up later, when the visitor is doing something else.
	if (state === "choosing" && !preferences.isVisible) setState(embedAllowed ? "open" : "closed");

	const reviewPrivacyChoices = () => {
		setState("asked");
		openDialog();
		window.dispatchEvent(new CustomEvent<OpenConsentPreferencesDetail>(OPEN_CONSENT_PREFERENCES_EVENT, { detail: { category: "functionality" } }));
	};

	return (
		<Modal isOpen={state === "open"} onOpenChange={(open) => setState(open ? "open" : "closed")}>
			<Button variant='secondary'>
				<Calendar aria-hidden className='size-4' />
				Book a video call
			</Button>
			<Modal.Backdrop className='bg-black/70'>
				<Modal.Container className='max-sm:p-2' placement='center' scroll='inside' size='lg'>
					<Modal.Dialog className={`w-full overflow-hidden border border-border p-0 text-foreground ${embedAllowed ? "max-w-4xl" : "max-w-xl"}`}>
						<Modal.Header className='flex-row items-center py-3 pl-5 pr-16 sm:pl-7'>
							<Modal.Heading className='flex min-h-11 items-center font-display text-xl font-extrabold leading-tight tracking-tight sm:text-2xl'>Book a video call</Modal.Heading>
							<Modal.CloseTrigger aria-label='Close' className='right-3 top-3 size-11' />
						</Modal.Header>
						<Modal.Body className='m-0! p-0 text-base'>
							{embedAllowed ? (
								<iframe className='h-[min(700px,75dvh)] w-full border-0 bg-white' src={bookingUrl} title='Calendar with free times for a video call with Daniel' />
							) : (
								<div className='px-5 pb-7 sm:px-7'>
									<p className='text-lg text-foreground'>Pick a time that suits you in my calendar.</p>
									<p className='mt-3 leading-7 text-muted'>
										The calendar comes from Morgen. Loading it connects your browser to Morgen AG, which receives technical data and may store data needed for the booking.{" "}
										<a className='text-link underline underline-offset-4' href='https://www.morgen.so/privacy' rel='noreferrer' target='_blank'>
											Morgen&apos;s privacy policy
										</a>
									</p>
									<div className='mt-6 grid gap-4 sm:grid-cols-2'>
										<Button fullWidth onPress={reviewPrivacyChoices} variant='primary'>
											Allow it here
										</Button>
										<a className={buttonVariants({ variant: "outline", fullWidth: true })} href={bookingUrl} rel='noreferrer' target='_blank'>
											Open in a new tab
										</a>
									</div>
								</div>
							)}
						</Modal.Body>
					</Modal.Dialog>
				</Modal.Container>
			</Modal.Backdrop>
		</Modal>
	);
}
