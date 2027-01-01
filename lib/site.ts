export type AvailabilityState = "available" | "limited" | "booked";

export const availability: { state: AvailabilityState; label: string } = {
	state: "available",
	label: "Available for new projects",
};

export const contactEmail = "projects@thedannicraft.de";
export const cvUrl = "/Daniel-Trui-CV.pdf";
export const supportUrl = "https://donate.thedannicraft.de/";
export const bookingUrl = "https://book.morgen.so/thedannicraft/project-inquiry";

export const socialLinks = [
	{ label: "GitHub", href: "https://github.com/TheDanniCraft/", description: "Code and open-source work" },
	{ label: "LinkedIn", href: "https://www.linkedin.com/in/thedannicraft/", description: "Background and updates" },
	{ label: "Blog", href: "https://blog.thedannicraft.de/", description: "Notes on things I build" },
];
