export type ProjectCategory = "web-apps" | "stream-deck" | "open-source" | "discord" | "experiments";
export type ProjectStatus = "active" | "maintained" | "completed" | "archived" | "retired";

export type ProjectLink = {
	label: string;
	href: string;
};

export type CaseStudy = {
	/** Title and description in search results. */
	search: { title: string; description: string };
	intro: string;
	facts: Array<{ label: string; value: string }>;
	challenge: string;
	constraints: string[];
	approach: string;
	architecture: string[];
	decisions: Array<{ title: string; detail: string }>;
	result: string;
};

/** "screen" fills the frame. "mark" is a logo centred on its own background colour. */
export type ProjectArtwork = {
	kind: "screen" | "mark";
	background: string;
	position?: string;
	pixelated?: boolean;
};

export type Project = {
	slug: string;
	title: string;
	summary: string;
	tags: string[];
	category: ProjectCategory;
	status: ProjectStatus;
	context: string;
	year: string;
	featured: boolean;
	/** Short sticker on the picture. */
	badge?: string;
	/** Colour of the mat behind the picture. */
	color: "yellow" | "aqua" | "pink" | "red" | "plum";
	/** Lists the project under Open source even when its main category is another one. */
	openSource?: boolean;
	image: string;
	imageAlt: string;
	artwork: ProjectArtwork;
	links: ProjectLink[];
	caseStudy?: CaseStudy;
};

export const projects: Project[] = [
	{
		slug: "clipify",
		title: "Clipify",
		summary: "A web app that plays a streamer's own Twitch clips during breaks, so the stream never stands still.",
		tags: ["Next.js", "Twitch", "SaaS"],
		category: "web-apps",
		openSource: true,
		status: "active",
		context: "Independent SaaS",
		year: "2025 to now",
		featured: true,
		badge: "Live product",
		color: "pink",
		image: "/projects/clipify.png",
		imageAlt: "Clipify plays a Twitch clip, next to the words: Let your clips talk. Even when you can’t.",
		artwork: { kind: "screen", background: "#5b0fc4" },
		links: [
			{ label: "Visit Clipify", href: "https://clipify.us" },
			{ label: "View code", href: "https://github.com/TheDanniCraft/clipify" },
		],
		caseStudy: {
			search: {
				title: "Clipify, a Twitch clip player for stream breaks",
				description: "Clipify plays a streamer's own Twitch clips during breaks, in OBS or Streamlabs. How Daniel Trui built the web app, the overlay and the remote control.",
			},
			intro: "Clipify plays a streamer's own Twitch clips while they take a break. The streamer adds one link to their streaming software, picks the clips on the website, and can control playback from a phone or a second screen.",
			facts: [
				{ label: "Works with", value: "OBS and Streamlabs" },
				{ label: "Source code", value: "Open source" },
			],
			challenge: "Playing clips is the easy part. The hard part is that the settings, the remote control, chat requests and the video on stream all have to agree at every moment, and the streamer should not have to install anything.",
			approach: "I split Clipify into three parts: a dashboard for setup, an overlay that plays the clips on stream, and a remote control for quick actions. A live connection keeps them in step, so pressing Skip on a phone changes what viewers see.",
			result: "Clipify is live at clipify.us, with a free plan and a paid plan. The code is open source, and I keep developing it.",
			decisions: [
				{ title: "Setup and live control are separate", detail: "The dashboard is for setup, the remote control is for quick actions during a stream, and the overlay only plays clips." },
				{ title: "The server decides what is playing", detail: "The queue, mute and visibility live on the server, so no single browser tab has to stay open." },
				{ title: "Teams do not share accounts", detail: "Every overlay and playlist checks who owns it and who may edit it, so moderators can help with their own login." },
				{ title: "The overlay stays small", detail: "It loads only what it needs to play clips. Billing and account settings never reach the stream." },
			],
			architecture: [
				"Next.js application with typed server actions and a Drizzle-backed relational data model.",
				"Dedicated overlay and controller routes connected through a real-time WebSocket channel.",
				"Twitch authentication and EventSub-driven integrations for channel activity and rewards.",
				"Permission and entitlement boundaries for owners, collaborators, and plan-specific resources.",
			],
			constraints: [
				"The playback surface must work as a browser source inside common streaming software.",
				"Dashboard and remote-control actions must reach an already-running overlay with little friction.",
				"Twitch authentication, clip data, chat commands, and channel-point events depend on external APIs and event delivery.",
				"Free and paid capabilities need explicit entitlement checks without splitting the product into separate experiences.",
			],
		},
	},
	{
		slug: "babbler-awards",
		title: "Babbler Awards",
		summary: "Custom work for the German Twitch streamer DerDummbabbler. Viewers suggest clips and vote, and the winners are announced live on stream.",
		tags: ["Next.js", "Twitch", "Custom work"],
		category: "web-apps",
		status: "active",
		context: "Custom work for a streamer",
		year: "2026",
		featured: true,
		badge: "Custom work",
		color: "plum",
		image: "/projects/babbler-awards.webp",
		imageAlt: "Results page of the Babbler Awards 2026 with three nominees and the winner",
		artwork: { kind: "screen", background: "#101010", position: "top" },
		links: [{ label: "See the awards", href: "https://babblerawards.clipify.us" }],
	},
	{
		slug: "cs2-companion",
		title: "CS2 Companion",
		summary: "Stream Deck keys that show your live Counter-Strike 2 match: health, money, score and round timer.",
		tags: ["Stream Deck", "CS2", "Local-first"],
		category: "stream-deck",
		status: "active",
		context: "Independent Stream Deck plugin",
		year: "2026 to now",
		featured: true,
		badge: "On Elgato",
		color: "yellow",
		image: "/projects/cs2-companion.png",
		imageAlt: "CS2 Companion live match dashboard on Stream Deck",
		artwork: { kind: "screen", background: "#080b0f", position: "left" },
		links: [
			{ label: "View on Elgato", href: "https://marketplace.elgato.com/product/cs2-companion-b6381b73-7155-407a-b6df-b3efef0c9040" },
			{ label: "Pro version", href: "https://marketplace.elgato.com/product/cs2-companion-pro-6f0ccf42-6392-4979-b8a7-8389353255ab" },
		],
		caseStudy: {
			search: {
				title: "CS2 Companion, live CS2 stats on your Stream Deck",
				description: "Health, money, score and round timer from your Counter-Strike 2 match on Stream Deck keys. How Daniel Trui built the plugin for the Elgato Marketplace.",
			},
			intro: "CS2 Companion shows your running Counter-Strike 2 match on a Stream Deck: health, money, score, round timer and more, each on its own key. You see it at a glance, even when the game is not in front.",
			facts: [
				{ label: "Available on", value: "Elgato Marketplace" },
				{ label: "Runs on", value: "Windows" },
				{ label: "Account needed", value: "No" },
			],
			challenge: "The game shares a lot of live data, but a Stream Deck key is tiny. Each key has to be readable in a split second, and what the game reports changes with the round, the game mode and whether you are playing or watching.",
			approach: "The plugin reads the data that Counter-Strike 2 itself offers, without changing the game. Each key shows one thing and says so clearly when there is nothing to show. Your match history is saved on your own computer.",
			result: "CS2 Companion and CS2 Companion Pro are both available on the Elgato Marketplace. Setup is automatic: install the plugin and restart the game once.",
			decisions: [
				{ title: "One key, one value", detail: "Each key shows a single value with its own label, colour and time period instead of a tiny statistics page." },
				{ title: "The basics work without an account", detail: "Live data and session history need no login and no cloud service." },
				{ title: "Missing data is shown as missing", detail: "If the game does not report a value, the key says so instead of showing a zero." },
				{ title: "FACEIT and Leetify are optional", detail: "They add ratings in the Pro version. The live match view works without them." },
			],
			architecture: [
				"Automatic local Game State Integration setup connects CS2 to the plugin without modifying gameplay.",
				"A normalized match-state layer feeds health, armor, weapon, economy, score, phase, timer, bomb, and performance actions.",
				"Local session state tracks performance across matches without requiring a cloud account.",
				"Optional FACEIT and Leetify clients add supported ratings and performance metrics in the Pro edition.",
				"Compatible game artwork is resolved from the local CS2 installation and rendered at runtime rather than redistributed.",
				"Stream Deck actions turn focused state slices into responsive key layouts with configurable labels, colors, precision, and time periods.",
			],
			constraints: [
				"Stream Deck keys provide limited space, so each action needs a clear hierarchy and useful fallback state.",
				"Game State Integration exposes different values depending on the current round, player state, and spectating context.",
				"Setup must not require game injection, modification, or manual configuration beyond installing the plugin and restarting CS2.",
				"Match history must stay on the user's computer, and FACEIT or Leetify keys may only be sent to that service.",
			],
		},
	},
	{
		slug: "payload-bay",
		title: "Payload Bay",
		summary: "A safe place for messages between apps. It keeps every event and delivers it again when your app was offline.",
		tags: ["Webhooks", "PostgreSQL", "Self-hosted"],
		category: "open-source",
		status: "active",
		context: "Open-source platform",
		year: "2026 to now",
		featured: true,
		badge: "Webhooks",
		color: "aqua",
		image: "/projects/payload-bay-social.png",
		imageAlt: "Payload Bay dashboard showing received webhook events and their delivery attempts",
		artwork: { kind: "screen", background: "#02040c", position: "left" },
		links: [
			{ label: "Visit Payload Bay", href: "https://payloadbay.dev" },
			{ label: "Read the docs", href: "https://docs.payloadbay.dev" },
			{ label: "View code", href: "https://github.com/payloadbay/payloadbay" },
		],
		caseStudy: {
			search: {
				title: "Payload Bay, an open-source webhook gateway",
				description: "Payload Bay stores every webhook and delivers it again when your app was offline. How Daniel Trui built it, and what is hard about never losing one.",
			},
			intro: "Many services tell your app when something happens, for example that a customer has paid. These messages are called webhooks. Payload Bay receives them, stores them and passes them on to your app. If your app is offline, the message is kept and sent again later.",
			facts: [
				{ label: "First release", value: "December 2026" },
				{ label: "Source code", value: "Open source" },
				{ label: "Hosted version", value: "By invitation" },
			],
			challenge: "Normally each service sends its messages straight to your app. If the app is down at that moment, a message can get lost, and often nobody notices until a customer asks.",
			approach: "Payload Bay saves every message before it confirms receipt, and only then delivers it. You draw on a canvas what should happen with it. Every delivery attempt is recorded, so you can see what went wrong and send the message again with one click.",
			result: "Version 0.1 was released in December 2026, and I keep developing it. You can run it on your own server for free. The hosted version is open by invitation.",
			decisions: [
				{ title: "Save first, confirm second", detail: "The sender only gets a success answer once the event is stored, even if your app is offline at that moment." },
				{ title: "An event can arrive twice", detail: "A retry can deliver the same event again. The documentation says so, because no system like this can honestly promise exactly one delivery." },
				{ title: "Routes are drawn", detail: "Routes used to be code. Now they are drawn on a canvas and can be tested with a recorded event before they go live. A code step is there for special cases." },
				{ title: "Private networks stay closed", detail: "A small program called Crane connects outward to Payload Bay, so a private app receives events without being reachable from the internet." },
			],
			architecture: [
				"A Next.js application provides the dashboard, the API, and the public webhook endpoints.",
				"PostgreSQL with Drizzle holds the operational record, while Graphile Worker runs deliveries and retries.",
				"A separate workerd-based executor runs user-written TypeScript away from the web application.",
				"Crane, a small outbound-only agent, forwards deliveries to applications without a public address.",
				"Failure alerts reach Slack, Discord, Microsoft Teams, or another webhook.",
				"Published container images are the installation path for self-hosted instances.",
			],
			constraints: [
				"Provider signatures must be checked against the unchanged request body.",
				"An event must be persisted before the provider receives an acknowledgment.",
				"Delivery is asynchronous and at-least-once, so duplicate attempts must be expected rather than hidden.",
				"Private applications must be reachable without opening a public inbound port.",
				"The Community edition must remain capable without event, source, or connection limits designed only to force an upgrade.",
			],
		},
	},
	{
		slug: "datadeal",
		title: "DataDeal",
		summary: "Enter a website and see what it does with your data, before you sign up.",
		tags: ["Privacy", "Next.js", "Browser Extension"],
		category: "web-apps",
		openSource: true,
		status: "active",
		context: "Early development",
		year: "2026 to now",
		featured: true,
		badge: "Early days",
		color: "red",
		image: "/projects/datadeal.png",
		imageAlt: "DataDeal privacy ratings for several websites",
		artwork: { kind: "screen", background: "#0c0d10" },
		links: [
			{ label: "Visit DataDeal", href: "https://datadeal.app" },
			{ label: "View code", href: "https://github.com/TheDanniCraft/datadeal" },
		],
	},
	{
		slug: "coolify-control",
		title: "Coolify Control",
		summary: "Stream Deck keys to watch your servers and put new versions online with one press.",
		tags: ["Stream Deck", "Coolify", "TypeScript"],
		category: "stream-deck",
		status: "active",
		context: "Independent Stream Deck plugin",
		year: "2026 to now",
		featured: true,
		badge: "On Elgato",
		color: "yellow",
		image: "/projects/coolify-control.png",
		imageAlt: "Coolify Control status and deployment keys on a Stream Deck",
		artwork: { kind: "screen", background: "#f4f0ff" },
		links: [
			{ label: "View on Elgato", href: "https://marketplace.elgato.com/product/coolify-control-56cb4b09-55b1-477d-878d-f33cc94fb2df" },
		],
	},
	{
		slug: "dach-cs",
		title: "DACH CS",
		summary: "A Counter-Strike league for Germany, Austria and Switzerland. I build its frontend with the team, as a volunteer.",
		tags: ["Frontend", "Esports", "Volunteering"],
		category: "web-apps",
		status: "active",
		context: "Frontend developer in a team, as a volunteer",
		year: "2026 to now",
		featured: true,
		badge: "Frontend developer",
		color: "yellow",
		image: "/off-air/stage.webp",
		imageAlt: "Daniel on the stage of the DACH CS Masters finals",
		artwork: { kind: "screen", background: "#17121a", position: "50% 55%" },
		links: [{ label: "Visit DACH CS", href: "https://dachcs.de" }],
	},
	{
		slug: "activity-log",
		title: "Activity Log",
		summary: "Keeps your GitHub profile up to date with what you did last. Add it once and it runs on its own.",
		tags: ["GitHub Actions", "JavaScript", "Open Source"],
		category: "open-source",
		status: "maintained",
		context: "Public open-source tool",
		year: "2024 to now",
		featured: true,
		badge: "Open source",
		color: "plum",
		image: "/projects/activity-log.png",
		imageAlt: "Activity Log logo, an A made of lines, next to the words: Your README, always up to date.",
		artwork: { kind: "screen", background: "#0d1117" },
		links: [
			{ label: "View on GitHub", href: "https://github.com/marketplace/actions/github-activity-log" },
			{ label: "View code", href: "https://github.com/TheDanniCraft/activity-log" },
		],
		caseStudy: {
			search: {
				title: "Activity Log, GitHub activity in your README",
				description: "A GitHub Action that keeps your profile README up to date with your latest activity. How Daniel Trui built it, and how it protects private projects.",
			},
			intro: "Activity Log adds a list of your latest GitHub activity to your profile page and keeps it up to date. You choose what appears and how it looks.",
			facts: [
				{ label: "Available on", value: "GitHub Marketplace" },
				{ label: "Source code", value: "Open source" },
			],
			challenge: "GitHub reports many kinds of activity, each in a different format. The tool has to turn them into short, readable lines, must not touch the rest of the page, and must not reveal details of private projects by accident.",
			approach: "It runs inside GitHub, so there is no extra service or account. It rewrites only the part of the page you marked for it, and a test mode shows the result before anything is saved.",
			result: "Activity Log is available on the GitHub Marketplace and I still maintain it. Setting it up takes one file.",
			decisions: [
				{ title: "You choose what is listed", detail: "EVENT_LIMIT sets how many entries appear, and IGNORE_EVENTS leaves out the types you do not want." },
				{ title: "One template for all entries", detail: "EVENT_TEMPLATE changes the wording and links without changing the code." },
				{ title: "Try it without saving", detail: "A dry run shows the result without changing the README or creating a commit." },
				{ title: "Wait when GitHub says so", detail: "When GitHub limits requests, the action waits for the time GitHub gives and then tries again." },
			],
			architecture: [
				"Workflow inputs define the account, output style, template, commit behavior, and privacy choices.",
				"Event-specific normalization produces consistent placeholders for one shared rendering template.",
				"Rate-limit responses trigger waiting and backoff rather than immediate repeated requests.",
				"Marker-scoped output keeps the rest of the target README under the repository owner’s control.",
			],
			constraints: [
				"The action must fit into an ordinary repository workflow without a separate service or account.",
				"Generated content must stay inside explicit README markers and preserve everything around them.",
				"GitHub API rate limiting and throttling must be handled without producing a misleading partial update.",
				"Private-repository activity requires a deliberate choice about how much detail is shown.",
			],
		},
	},
	{
		slug: "widgetbee",
		title: "Widgetbee",
		summary: "Little widgets for your GitHub profile. Pick one, choose a theme and copy it into your README.",
		tags: ["GitHub", "SVG", "Open Source"],
		category: "open-source",
		status: "active",
		context: "Public open-source tool",
		year: "2026 to now",
		featured: true,
		badge: "Brand new",
		color: "aqua",
		image: "/projects/widgetbee.png",
		imageAlt: "Widgetbee: Widgets for your README, next to a page view widget",
		artwork: { kind: "screen", background: "#ffc21a" },
		links: [
			{ label: "Visit Widgetbee", href: "https://widgetbee.dev" },
			{ label: "View code", href: "https://github.com/TheDanniCraft/widgetbee" },
		],
		caseStudy: {
			search: {
				title: "Widgetbee, free widgets for your GitHub README",
				description: "The view counter on his GitHub profile was shut down, so Daniel Trui built his own. How Widgetbee works without accounts, tokens or visitor tracking.",
			},
			intro: "I had a little view counter on my GitHub profile. Then the service behind it was shut down and all that was left was a broken picture. That annoyed me enough to build my own, and this time one that everybody can run themselves.",
			facts: [
				{ label: "Available on", value: "widgetbee.dev" },
				{ label: "Price", value: "Free" },
				{ label: "Account needed", value: "No" },
			],
			challenge: "A GitHub profile only shows pictures, no scripts. So the whole widget has to be one picture that is drawn fresh and looks good on a light and a dark page. And what happened to my old counter should not happen to anyone using this one.",
			approach: "You enter your GitHub name, pick one theme for light mode and one for dark mode, and copy the code into your README. The code is open and you can run Widgetbee on your own server, so your widget does not depend on mine.",
			result: "Widgetbee is online and free to use, and it counts the views on my own profile again. The first widget is the view counter, with more than 70 themes. The next ones can be added with a single file each.",
			decisions: [
				{ title: "No account, no token", detail: "The widget only needs a name. You do not have to give it access to your GitHub account." },
				{ title: "It counts views, not people", detail: "Only daily totals are saved. No IP addresses, no cookies and nothing about who visited." },
				{ title: "No number is better than a wrong one", detail: "If the storage is not available, you get no number instead of an invented one." },
				{ title: "Honest about its limits", detail: "GitHub keeps copies of pictures, so some views never arrive. The project page says so openly." },
			],
			architecture: [
				"A small Node.js server draws every widget as an SVG, so no browser and no script is needed on the GitHub side.",
				"Each widget is one file in a registry. The page, built with React and HeroUI, creates the gallery and its settings from that list.",
				"Counts are stored in Redis, or in a SQLite file when no Redis is set up.",
				"A Docker Compose setup starts the app together with its storage on your own server.",
			],
			constraints: [
				"GitHub loads README pictures through its own proxy, so visitors cannot be told apart and limits per address do not work well.",
				"Backgrounds are transparent, so each theme has to stay readable on the page around it.",
				"Names are not protected. Anyone can request a counter, so a public server can limit how many new ones are created per minute.",
			],
		},
	},
	{
		slug: "cs-stats-mcp",
		title: "cs-stats-mcp",
		summary: "Lets AI assistants answer questions about your Counter-Strike 2 stats.",
		tags: ["MCP", "TypeScript", "CS2"],
		category: "open-source",
		status: "active",
		context: "Public open-source tool",
		year: "2026 to now",
		featured: false,
		color: "aqua",
		image: "/projects/cs-stats-mcp.svg",
		imageAlt: "cs-stats-mcp artwork combining a crosshair with a bar chart",
		artwork: { kind: "mark", background: "#15161b" },
		links: [
			{ label: "View code", href: "https://github.com/TheDanniCraft/cs-stats-mcp" },
			{ label: "View on npm", href: "https://www.npmjs.com/package/cs-stats-mcp" },
		],
	},
	{
		slug: "globaldiscord",
		title: "GlobalDiscord",
		summary: "A Discord bot that connected chats across servers and reached 10,000 users.",
		tags: ["Discord.js", "Moderation", "Chat"],
		category: "discord",
		status: "retired",
		context: "Public Discord application",
		year: "2021 to 2023",
		featured: false,
		color: "pink",
		image: "/projects/globaldiscord.png",
		imageAlt: "GlobalDiscord logo, a speech bubble with a globe",
		artwork: { kind: "mark", background: "#dfe3ff" },
		links: [],
		caseStudy: {
			search: {
				title: "GlobalDiscord, a cross-server Discord chat bot",
				description: "A Discord bot that connected chats across servers and reached 10,000 users. How Daniel Trui built it, and how moderation worked everywhere at once.",
			},
			intro: "GlobalDiscord connected chat channels on different Discord servers. A message written on one server appeared on all the others in the same room.",
			facts: [],
			challenge: "People from communities with different rules were suddenly in one chat. Spam on one server reached all of them, so moderation had to work everywhere at once, and setup still had to be easy.",
			approach: "Everything was controlled with commands inside Discord. Each server chose its room and how messages looked, and moderators could remove a message or a user from all servers at once. Translation was optional.",
			result: "The bot reached 10,000 users. I retired it in 2023.",
			decisions: [
				{ title: "Moderation for the whole network", detail: "Deleting a message on one server does not stop spam on the others, so moderators acted on all servers at once." },
				{ title: "Each server chose its own look", detail: "Messages could appear as embeds or as normal messages sent through a webhook." },
				{ title: "Setup inside Discord", detail: "Slash commands meant that nobody had to open a separate website." },
			],
			architecture: [
				"Discord-native command surface for installation and configuration.",
				"Multiple shared rooms with per-server routing and presentation choices.",
				"Network-level moderation actions for behavior that crossed server boundaries.",
				"Optional translation as part of the relay pipeline.",
			],
			constraints: [
				"Participating servers kept their own channels, roles, and presentation preferences.",
				"A moderation decision needed to protect the wider network rather than only one server.",
				"Cross-language conversations required optional translation without forcing it on every room.",
				"Configuration had to remain understandable inside Discord rather than depend on a separate dashboard.",
			],
		},
	},
	{
		slug: "wiresense",
		title: "Wiresense",
		summary: "A school team project that shows live sensor data without connecting the sensor to a PC.",
		tags: ["TypeScript", "Sensors", "Real-time Data"],
		category: "experiments",
		status: "completed",
		context: "Collaborative school project",
		year: "2024",
		featured: false,
		color: "yellow",
		image: "/projects/wiresense.jpg",
		imageAlt: "Wiresense sensor visualization artwork",
		artwork: { kind: "mark", background: "#d5dee3" },
		links: [
			{ label: "View organization", href: "https://github.com/Wiresense/" },
		],
	},
	{
		slug: "flagsvg",
		title: "FlagSVG",
		summary: "A collection of country flags as SVG files, ready to use in any project.",
		tags: ["SVG", "Utility", "Open Source"],
		category: "open-source",
		status: "maintained",
		context: "Public utility",
		year: "2024 to now",
		featured: false,
		color: "red",
		image: "/projects/flagsvg.svg",
		imageAlt: "FlagSVG project artwork",
		artwork: { kind: "mark", background: "#0a1322" },
		links: [
			{ label: "View code", href: "https://github.com/TheDanniCraft/FlagSVG/" },
		],
	},
	{
		slug: "terminal-website",
		title: "Terminal Website",
		summary: "A personal website you use like a terminal, by typing commands.",
		tags: ["React", "Website", "Experiment"],
		category: "experiments",
		openSource: true,
		status: "completed",
		context: "Interface experiment",
		year: "2023",
		featured: false,
		color: "aqua",
		image: "/projects/terminal.png",
		imageAlt: "Terminal Website project artwork",
		artwork: { kind: "screen", background: "#3a4a55" },
		links: [
			{ label: "Open website", href: "https://terminal.thedannicraft.de" },
			{ label: "View code", href: "https://github.com/TheDanniCraft/TerminalWebsite" },
		],
	},
	{
		slug: "monsterbattle-cards",
		title: "MonsterBattle Cards",
		summary: "A card battle game I made in five days for a game jam.",
		tags: ["Unity", "C#", "Game Jam"],
		category: "experiments",
		status: "completed",
		context: "Five-day game jam",
		year: "2023",
		featured: false,
		color: "plum",
		image: "/projects/monsterbattle.png",
		imageAlt: "MonsterBattle Cards project artwork",
		artwork: { kind: "screen", background: "#17121a", pixelated: true },
		links: [
			{ label: "Play on itch.io", href: "https://thedannicraft.itch.io/monsterbattle-cards" },
		],
	},
	{
		slug: "time-kills-you",
		title: "Time Kills You",
		summary: "A puzzle game about racing against time, made with a teammate for a game jam.",
		tags: ["Unity", "C#", "Game Jam"],
		category: "experiments",
		status: "completed",
		context: "Game jam with a teammate",
		year: "2023",
		featured: false,
		color: "yellow",
		image: "/projects/time-kills-you.png",
		imageAlt: "Time Kills You project artwork",
		artwork: { kind: "screen", background: "#30356b", position: "top", pixelated: true },
		links: [
			{ label: "Play on itch.io", href: "https://thedannicraft.itch.io/time-kills-you" },
		],
	},
	{
		slug: "quickdrop",
		title: "Quickdrop",
		summary: "A simple file-sharing tool that let children take their digital projects home.",
		tags: ["Web App", "File Sharing"],
		category: "web-apps",
		status: "completed",
		context: "Built during my voluntary social year",
		year: "2025",
		featured: false,
		color: "pink",
		image: "/projects/quickdrop.webp",
		imageAlt: "Quickdrop project artwork",
		artwork: { kind: "mark", background: "#0d3f63" },
		links: [],
	},
	{
		slug: "gamerforge-system",
		title: "GamerForge System",
		summary: "My first released bot, built for the GamerForge community.",
		tags: ["Discord.js", "Node.js", "Automation"],
		category: "discord",
		status: "archived",
		context: "GamerForge community system",
		year: "2021",
		featured: false,
		color: "aqua",
		image: "/projects/gamerforge.webp",
		imageAlt: "GamerForge System project artwork",
		artwork: { kind: "mark", background: "#fb2e49" },
		links: [
			{ label: "View public guide", href: "https://github.com/TheDanniCraft/gamerforge-guide" },
		],
	},
];

export type ProjectFilter = "all" | ProjectCategory;

export const projectFilters: Array<{ id: ProjectFilter; label: string }> = [
	{ id: "all", label: "All" },
	{ id: "web-apps", label: "Web apps" },
	{ id: "stream-deck", label: "Stream Deck" },
	{ id: "open-source", label: "Open source" },
	{ id: "discord", label: "Discord" },
	{ id: "experiments", label: "Games and experiments" },
];

export function parseProjectFilter(value: string | string[] | undefined): ProjectFilter {
	return projectFilters.find((filter) => filter.id === value)?.id ?? "all";
}

export function filterProjects(filter: ProjectFilter) {
	if (filter === "all") return projects;
	return projects.filter((project) => project.category === filter || (filter === "open-source" && project.openSource));
}

/** Where a project is best explained: its case study here, otherwise its first public link. */
export function getProjectHref(project: Project) {
	return project.caseStudy ? `/work/${project.slug}` : project.links[0]?.href;
}

export const caseStudyProjects = projects.filter((project) => project.caseStudy);

export function getProject(slug: string) {
	return projects.find((project) => project.slug === slug);
}
