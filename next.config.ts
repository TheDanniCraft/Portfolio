import crypto from "node:crypto";
import type { NextConfig } from "next";
import { withPlausibleProxy } from "next-plausible";

const plausibleSrc = "https://analytics.thedannicraft.de/js/pa-vjEfRmCPakwCirroPOV8h.js";
const plausibleScriptName = process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_NAME ?? process.env.PLAUSIBLE_SCRIPT_NAME ?? `${crypto.randomInt(1000, 10000)}-${crypto.randomBytes(8).toString("hex")}`;

/** Pictures that older posts and link previews may still point to. */
const movedFiles: Record<string, string> = {
	"/portrait.webp": "/portrait-2026.webp",
	"/hockenheim-map-poster.png": "/about",
	"/projects/activity-log-penpot.png": "/projects/activity-log.png",
	"/projects/activity-log.jpeg": "/projects/activity-log.png",
	"/projects/clipify-penpot.png": "/projects/clipify.png",
	"/projects/flagsvg-penpot.png": "/projects/flagsvg.svg",
	"/projects/gamerforge.png": "/projects/gamerforge.webp",
	"/projects/globaldiscord-penpot.png": "/projects/globaldiscord.png",
	"/projects/payload-bay.png": "/projects/payload-bay-social.png",
	"/projects/quickdrop.svg": "/projects/quickdrop.webp",
};

const nextConfig: NextConfig = {
	// Keeps `next dev` from writing its own notes into AGENTS.md.
	agentRules: false,
	experimental: { agentUpgrade: false },
	allowedDevOrigins: ["*.coder.cloud.thedannicraft.de"],
	poweredByHeader: false,
	async redirects() {
		return [
			{ source: "/case-studies", destination: "/work", permanent: true },
			// The example sites use relative paths, so they need their real address.
			{ source: "/examples/:site(restaurant|craft|sales|studio)", destination: "/examples/:site/index.html", permanent: false },
			...Object.entries(movedFiles).map(([source, destination]) => ({ source, destination, permanent: true })),
		];
	},
	async headers() {
		return [
			{
				source: "/:path*",
				headers: [
					{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
					{ key: "X-Content-Type-Options", value: "nosniff" },
					{ key: "X-Frame-Options", value: "DENY" },
					{ key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=()" },
					{ key: "Strict-Transport-Security", value: "max-age=31536000" },
					{ key: "Content-Security-Policy", value: "base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'" },
				],
			},
			{ source: "/examples/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
		];
	},
};

export default withPlausibleProxy({
	src: plausibleSrc,
	scriptPath: `/js/${plausibleScriptName}.js`,
})(nextConfig);
