"use client";

import { FileText } from "@gravity-ui/icons";
import { Navbar } from "@heroui-pro/react";
import { buttonVariants } from "@heroui/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CvLink } from "@/components/cv-link";
import { Logo } from "@/components/logo";
import { ThemeSwitch } from "@/components/theme-switch";
import { supportUrl } from "@/lib/site";

const navItems = [
	{ href: "/#build", label: "What I build" },
	{ href: "/#examples", label: "Examples" },
	{ href: "/work", label: "Projects" },
	{ href: "/about", label: "About me" },
];

const subscribeToScroll = (onChange: () => void) => {
	window.addEventListener("scroll", onChange, { passive: true });
	return () => window.removeEventListener("scroll", onChange);
};

export function SiteNavbar() {
	const pathname = usePathname();
	// Remembering the page the menu was opened on closes it on every navigation, including browser back.
	const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
	const isMenuOpen = menuOpenOn === pathname;
	const isScrolled = useSyncExternalStore(subscribeToScroll, () => window.scrollY > 24, () => false);
	const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

	// The Navbar locks the body, which makes the body a scroll box and drops the sticky header out of view.
	useEffect(() => {
		document.documentElement.toggleAttribute("data-menu-open", isMenuOpen);
		if (!isMenuOpen) return;
		// The page behind the menu can't be reached until the menu is closed.
		const behind = [...document.querySelectorAll<HTMLElement>("#main, body footer")];
		for (const element of behind) element.inert = true;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return;
			setMenuOpenOn(null);
			document.querySelector<HTMLElement>("[data-menu-toggle]")?.focus();
		};
		document.addEventListener("keydown", onKeyDown);
		return () => {
			for (const element of behind) element.inert = false;
			document.removeEventListener("keydown", onKeyDown);
			document.documentElement.removeAttribute("data-menu-open");
		};
	}, [isMenuOpen]);

	const contactHref = pathname === "/" ? "#enquiry" : "/contact";

	return (
		<Navbar
			aria-label='Main'
			className={`transition-colors duration-300 ${isScrolled || isMenuOpen ? "" : "bg-transparent!"}`}
			isMenuOpen={isMenuOpen}
			maxWidth='full'
			onMenuOpenChange={(open) => setMenuOpenOn(open ? pathname : null)}
			position='sticky'
			shouldBlockScroll={false}
		>
			<Navbar.Header className='page-wrap max-w-none gap-2 px-0 sm:gap-3'>
				<Navbar.Brand>
					<Link className='group flex min-h-11 items-center gap-2 font-display text-base whitespace-nowrap min-[22rem]:gap-3 min-[22rem]:text-lg font-extrabold tracking-tight [font-stretch:112%] sm:text-xl' href='/'>
						<Logo className='transition-transform duration-500 ease-spring group-hover:-rotate-8 group-hover:scale-110 motion-reduce:transition-none' crop='tv' size={40} />
						Daniel Trui
					</Link>
				</Navbar.Brand>
				<Navbar.Spacer />
				<Navbar.Content className='hidden min-[68rem]:flex'>
					{navItems.map((item) => (
						<Navbar.Item className='min-h-11 text-base font-semibold whitespace-nowrap text-muted data-[current=true]:text-foreground' href={item.href} isCurrent={isCurrent(item.href)} key={item.href}>
							{item.label}
						</Navbar.Item>
					))}
				</Navbar.Content>
				<div className='hidden min-[68rem]:block'>
					<ThemeSwitch />
				</div>
				<CvLink aria-label='View my CV' className={`${buttonVariants({ variant: "outline", size: "sm" })} shrink-0 max-[22rem]:px-3!`}>
					<FileText aria-hidden className='size-4' />
					<span>
						<span className='hidden sm:inline'>View </span>CV
					</span>
				</CvLink>
				<Link className={`${buttonVariants({ variant: "primary", size: "sm" })} hidden md:inline-flex`} href={contactHref}>
					Let&apos;s talk
				</Link>
				<Navbar.MenuToggle aria-expanded={isMenuOpen} data-menu-toggle className='size-11 shrink-0 rounded-xl bg-background min-[68rem]:hidden' srLabel={isMenuOpen ? "Close menu" : "Open menu"} />
			</Navbar.Header>

			<Navbar.Menu className='min-[68rem]:hidden' inert={!isMenuOpen}>
				{[{ href: "/", label: "Home" }, ...navItems, { href: contactHref, label: "Let's talk" }].map((item) => (
					<Navbar.MenuItem
						className='min-h-14 font-display text-[clamp(1.75rem,8vw,3rem)] font-extrabold tracking-tight data-[current=true]:text-highlight-text'
						href={item.href}
						isCurrent={item.href === "/" ? pathname === "/" : isCurrent(item.href)}
						key={item.label}
						onClick={() => setMenuOpenOn(null)}
					>
						{item.label}
					</Navbar.MenuItem>
				))}
				<div className='mt-6 flex flex-wrap items-center gap-x-6 gap-y-3'>
					<ThemeSwitch withLabel />
					<a className='inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline' href={supportUrl} rel='noreferrer' target='_blank'>
						Support my work
					</a>
				</div>
			</Navbar.Menu>
		</Navbar>
	);
}
