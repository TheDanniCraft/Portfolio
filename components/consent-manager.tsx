"use client";

import type { Key } from "@heroui/react";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { local } from "c15t";
import { ConsentDraftProvider, ConsentProvider, useConsentDraft, useExplicitChoice } from "c15t/react";
import { useHeadlessConsentUI } from "c15t/react/headless";
import { Accordion, Button, Modal, Switch } from "@heroui/react";
import { ChevronDown } from "@gravity-ui/icons";
import { consentCategoryDetails, necessaryConsentServices, optionalConsentServices, type ConsentCategory } from "@/lib/consent-services";
import { OPEN_CONSENT_PREFERENCES_EVENT, type OpenConsentPreferencesDetail } from "@/lib/consent-events";
import { useMounted } from "@/lib/use-mounted";

/** The same opt-in rule for every visitor. An allowed service is asked for again after six months. */
const consentMode = local({
	policyRules: [{ id: "portfolio-opt-in", match: { isDefault: true }, model: "opt-in", prompt: "choice", validity: { choiceDays: 180 } }],
});

/** Tells the page how much space the banner takes, so focused fields and floating buttons stay clear of it. */
function useBannerSpace(isVisible: boolean) {
	const bannerRef = useRef<HTMLElement>(null);

	useEffect(() => {
		const banner = bannerRef.current;
		if (!isVisible || !banner) return;
		const root = document.documentElement;
		const observer = new ResizeObserver(() => {
			const space = `${banner.offsetHeight + 24}px`;
			root.style.setProperty("--consent-banner-space", space);
			root.style.scrollPaddingBottom = space;
		});
		observer.observe(banner);
		return () => {
			observer.disconnect();
			root.style.removeProperty("--consent-banner-space");
			root.style.scrollPaddingBottom = "";
		};
	}, [isVisible]);

	return bannerRef;
}

function ServiceList({ category }: { category: ConsentCategory }) {
	const services = [...necessaryConsentServices, ...optionalConsentServices].filter((service) => service.category === category);

	return (
		<ul className='mt-4 divide-y divide-border border-t border-border'>
			{services.map((service) => (
				<li className='py-3.5 last:pb-0' key={service.id}>
					<div className='flex items-baseline justify-between gap-3'>
						<h4 className='font-bold text-foreground'>{service.name}</h4>
						{service.privacyUrl ? (
							<a className='shrink-0 font-bold text-link underline underline-offset-4' href={service.privacyUrl} rel='noreferrer' target='_blank'>
								Privacy
							</a>
						) : null}
					</div>
					<p className='mt-0.5 text-muted'>{service.description}</p>
					<dl className='mt-2 grid gap-x-4 gap-y-0.5 text-sm sm:grid-cols-[auto_minmax(0,1fr)]'>
						{[
							{ label: "Provider", value: service.provider },
							{ label: "Storage", value: service.storage },
							{ label: "Scope", value: service.scope },
						].map((detail) => (
							<div className='contents' key={detail.label}>
								<dt className='font-bold text-foreground max-sm:mt-1'>{detail.label}</dt>
								<dd className='text-muted'>{detail.value}</dd>
							</div>
						))}
					</dl>
				</li>
			))}
		</ul>
	);
}

function ConsentInterface() {
	const isMounted = useMounted();
	const { banner, dialog, openBanner, openDialog, closeUI, performBannerAction, performDialogAction, saveCustomPreferences } = useHeadlessConsentUI();
	const { displayedCategories, values, set: setSelectedConsent, reset: resetSelection } = useConsentDraft();
	const hasConsented = useExplicitChoice() !== null;
	const [pendingAction, setPendingAction] = useState<string | null>(null);
	const [returnToBanner, setReturnToBanner] = useState(false);
	const [expandedCategories, setExpandedCategories] = useState<Set<Key>>(new Set());
	const [saveError, setSaveError] = useState<string | null>(null);
	const pending = pendingAction !== null;
	const bannerRef = useBannerSpace(isMounted && banner.isVisible && !dialog.isVisible);

	useEffect(() => {
		function openRequestedPreferences(event: Event) {
			const detail = (event as CustomEvent<OpenConsentPreferencesDetail>).detail;
			setReturnToBanner(!hasConsented);
			setExpandedCategories(detail?.category ? new Set([detail.category]) : new Set());
		}

		window.addEventListener(OPEN_CONSENT_PREFERENCES_EVENT, openRequestedPreferences);
		return () => window.removeEventListener(OPEN_CONSENT_PREFERENCES_EVENT, openRequestedPreferences);
	}, [hasConsented]);

	if (!isMounted) return null;

	async function save(actionName: "accept" | "reject" | "save", action: () => ReturnType<typeof performDialogAction>) {
		setPendingAction(actionName);
		setSaveError(null);
		try {
			// c15t reports a failed save as a result, not as an error.
			const result = await action();
			if (result && !result.ok) throw new Error("Consent was not saved");
			setReturnToBanner(false);
		} catch {
			setSaveError("Your privacy choice could not be saved. Please try again.");
		} finally {
			setPendingAction(null);
		}
	}

	function showPreferencesFromBanner() {
		setReturnToBanner(true);
		setExpandedCategories(new Set());
		openDialog();
	}

	function leavePreferences() {
		resetSelection();
		if (returnToBanner || !hasConsented) {
			setReturnToBanner(false);
			openBanner();
			return;
		}
		closeUI();
	}

	if (dialog.isVisible) {
		return (
			<Modal.Backdrop className='z-[110] bg-black/70' isOpen onOpenChange={(isOpen) => !isOpen && leavePreferences()}>
				<Modal.Container className='max-sm:p-2' placement='center' scroll='inside' size='lg'>
					<Modal.Dialog aria-describedby='consent-dialog-description' className='max-w-2xl overflow-hidden border border-border p-0'>
						<Modal.Header className='flex-row items-center py-3 pl-5 pr-16 sm:pl-7'>
							<Modal.Heading className='flex min-h-11 items-center font-display text-xl font-extrabold leading-tight tracking-tight sm:text-2xl'>Privacy preferences</Modal.Heading>
							<Modal.CloseTrigger aria-label='Close privacy preferences' className='right-3 top-3 size-11' />
						</Modal.Header>
						<Modal.Body className='m-0! px-5 pb-5 pt-1 text-base sm:px-7'>
							<p className='leading-7 text-muted' id='consent-dialog-description'>
								Choose which optional categories this portfolio may use. Expand a category to see every service, provider, storage method, and scope.
							</p>
							<Accordion className='mt-5 overflow-hidden rounded-2xl border border-border' expandedKeys={expandedCategories} onExpandedChange={setExpandedCategories} variant='surface'>
								{displayedCategories.map((name) => {
									const category = name as ConsentCategory;
									const details = consentCategoryDetails[category];
									const necessary = category === "necessary";
									const selected = necessary || values[name];

									return (
										<Accordion.Item id={name} key={name}>
											<div className='flex min-h-14 items-center gap-3 pr-4'>
												<Accordion.Heading className='min-w-0 flex-1'>
													<Accordion.Trigger className='min-h-14 gap-2.5 py-2 pl-4 pr-2 text-base'>
														<span className='min-w-0 flex-1 text-left font-bold'>
															{details.title}
															{necessary ? <span className='block text-sm font-medium text-muted'>Always active</span> : null}
														</span>
														<Accordion.Indicator>
															<ChevronDown aria-hidden className='size-4' />
														</Accordion.Indicator>
													</Accordion.Trigger>
												</Accordion.Heading>
												<Switch aria-label={`Allow ${details.title}`} className='min-h-11' isDisabled={necessary || pending} isSelected={selected} onChange={(value) => setSelectedConsent(name, value)}>
													<Switch.Content>
														<Switch.Control>
															<Switch.Thumb />
														</Switch.Control>
													</Switch.Content>
												</Switch>
											</div>
											<Accordion.Panel>
												<Accordion.Body className='px-4 pb-5 pt-0 text-base'>
													<p className='text-muted'>{details.description}</p>
													<ServiceList category={category} />
												</Accordion.Body>
											</Accordion.Panel>
										</Accordion.Item>
									);
								})}
							</Accordion>
							{saveError ? (
								<p className='mt-4 font-bold text-danger' role='alert'>
									{saveError}
								</p>
							) : null}
						</Modal.Body>
						<Modal.Footer className='m-0! grid grid-cols-2 justify-stretch gap-3 border-t border-border px-5 pb-5 pt-4 sm:grid-cols-3 sm:px-7 sm:pb-6 *:w-full *:px-2'>
							<Button isDisabled={pending} isPending={pendingAction === "reject"} onPress={() => void save("reject", () => performDialogAction("reject"))} size='sm' variant='secondary'>
								Reject optional
							</Button>
							<Button className='max-sm:order-last max-sm:col-span-2' isDisabled={pending} isPending={pendingAction === "save"} onPress={() => void save("save", () => saveCustomPreferences())} size='sm' variant='secondary'>
								Save choices
							</Button>
							<Button isDisabled={pending} isPending={pendingAction === "accept"} onPress={() => void save("accept", () => performDialogAction("accept"))} size='sm' variant='primary'>
								Accept all
							</Button>
						</Modal.Footer>
					</Modal.Dialog>
				</Modal.Container>
			</Modal.Backdrop>
		);
	}

	if (!banner.isVisible) return null;

	// Lies below the header (z-index 40), so the open mobile menu covers it.
	return (
		<aside
			aria-labelledby='consent-banner-title'
			className='fixed inset-x-3 bottom-3 z-30 rounded-3xl border-[1.5px] border-field-border bg-overlay p-4 pt-2 text-overlay-foreground shadow-[0_18px_36px_-12px_var(--drop)] sm:left-auto sm:w-[29rem] sm:p-5 sm:pt-3'
			ref={bannerRef}
		>
			<div className='flex items-center justify-between gap-3'>
				<h2 className='text-base sm:text-lg' id='consent-banner-title'>
					Your privacy choices
				</h2>
				<Button className='-mr-2 px-2 text-base underline underline-offset-4' isDisabled={pending} onPress={showPreferencesFromBanner} size='sm' variant='ghost'>
					Preferences
				</Button>
			</div>
			<p className='text-[0.9375rem] leading-snug text-muted'>
				Optional functionality stays off until you choose. Essential security and cookieless analytics remain active.{" "}
				<a className='font-bold text-foreground underline underline-offset-2' href='/legal/privacy'>
					Privacy
				</a>
				,{" "}
				<a className='font-bold text-foreground underline underline-offset-2' href='/legal/cookies'>
					Cookies
				</a>
			</p>
			<div className='mb-1 mt-3.5 grid grid-cols-2 gap-3 *:w-full *:px-2'>
				<Button isDisabled={pending} isPending={pendingAction === "reject"} onPress={() => void save("reject", () => performBannerAction("reject"))} size='sm' variant='secondary'>
					Reject optional
				</Button>
				<Button isDisabled={pending} isPending={pendingAction === "accept"} onPress={() => void save("accept", () => performBannerAction("accept"))} size='sm' variant='primary'>
					Accept all
				</Button>
			</div>
			{saveError ? (
				<p className='mt-3 font-bold text-danger' role='alert'>
					{saveError}
				</p>
			) : null}
		</aside>
	);
}

export function CookiePreferencesButton({ className }: { className?: string }) {
	const { openDialog } = useHeadlessConsentUI();
	return <button className={className} onClick={openDialog} type='button'>Cookie preferences</button>;
}

export function ConsentManager({ children }: { children: ReactNode }) {
	return (
		<ConsentProvider options={{ mode: consentMode, consentCategories: ["necessary", "functionality"] }}>
			<ConsentDraftProvider>
				<ConsentInterface />
			</ConsentDraftProvider>
			{children}
		</ConsentProvider>
	);
}
