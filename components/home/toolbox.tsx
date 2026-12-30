import {
	siCloudflare,
	siCoolify,
	siCplusplus,
	siDocker,
	siDrizzle,
	siGithubactions,
	siJavascript,
	siLinux,
	siModelcontextprotocol,
	siMysql,
	siN8n,
	siNextdotjs,
	siNodedotjs,
	siOpenjdk,
	siPostgresql,
	siPython,
	siReact,
	siSap,
	siTailwindcss,
	siTypescript,
	siUnity,
	siVuedotjs,
	type SimpleIcon,
} from "simple-icons";
import { MovingRow } from "@/components/home/moving-row";
import { SectionHeading } from "@/components/section-heading";

type Tool = { name: string; use: string; icon: SimpleIcon };

const rows: Array<{ label: string; tools: Tool[] }> = [
	{
		label: "Websites, apps and databases",
		tools: [
			{ name: "TypeScript", use: "Safer JavaScript", icon: siTypescript },
			{ name: "React", use: "Reusable pieces", icon: siReact },
			{ name: "Next.js", use: "Fast websites", icon: siNextdotjs },
			{ name: "JavaScript", use: "Pages that react", icon: siJavascript },
			{ name: "Vue", use: "Interactive pages", icon: siVuedotjs },
			{ name: "Node.js", use: "Behind the scenes", icon: siNodedotjs },
			{ name: "Tailwind CSS", use: "Consistent design", icon: siTailwindcss },
			{ name: "PostgreSQL", use: "Main database", icon: siPostgresql },
			{ name: "MySQL", use: "Database", icon: siMysql },
			{ name: "Drizzle", use: "Talks to databases", icon: siDrizzle },
		],
	},
	{
		label: "Servers, automation and other languages",
		tools: [
			{ name: "Linux", use: "Servers", icon: siLinux },
			{ name: "Docker", use: "Packs apps", icon: siDocker },
			{ name: "Coolify", use: "Puts apps online", icon: siCoolify },
			{ name: "GitHub Actions", use: "Routine jobs", icon: siGithubactions },
			{ name: "Cloudflare", use: "In front of sites", icon: siCloudflare },
			{ name: "n8n", use: "Automation", icon: siN8n },
			{ name: "SAP Fiori", use: "Certified by SAP", icon: siSap },
			{ name: "ABAP", use: "Business software", icon: siSap },
			{ name: "AI-assisted development", use: "Part of my daily work", icon: siModelcontextprotocol },
			{ name: "Python", use: "Scripts and tools", icon: siPython },
			{ name: "Java", use: "Course completed", icon: siOpenjdk },
			{ name: "C# and Unity", use: "Two game jams", icon: siUnity },
			{ name: "C++", use: "Programming language", icon: siCplusplus },
		],
	},
];

const iconId = (icon: SimpleIcon) => `tool-icon-${icon.slug}`;

function ToolList({ tools, isCopy = false }: { tools: Tool[]; isCopy?: boolean }) {
	return (
		<ul aria-hidden={isCopy || undefined}>
			{tools.map((tool) => (
				<li className='flex items-center gap-4 whitespace-nowrap rounded-[1.25rem] border border-border bg-surface py-3 pl-4 pr-6' key={tool.name}>
					<svg aria-hidden className='size-8 shrink-0 fill-current' viewBox='0 0 24 24'>
						<use href={`#${iconId(tool.icon)}`} />
					</svg>
					<span>
						<span className='block font-bold leading-snug'>{tool.name}</span>
						<span className='block text-[0.9375rem] leading-snug text-muted'>{tool.use}</span>
					</span>
				</li>
			))}
		</ul>
	);
}

export function Toolbox() {
	const icons = [...new Set(rows.flatMap((row) => row.tools.map((tool) => tool.icon)))];

	return (
		<section aria-labelledby='skills-title' className='section-gap relative pb-0' data-sticker-host='toolbox' id='skills'>
			{/* Each icon is in the page once, both copies of a row point to it. */}
			<svg aria-hidden className='absolute' height='0' width='0'>
				<defs>
					{icons.map((icon) => (
						<path d={icon.path} id={iconId(icon)} key={icon.slug} />
					))}
				</defs>
			</svg>
			<div className='page-wrap'>
				<SectionHeading id='skills-title' title='What I build with.'>
					My everyday tools. The list keeps growing, because every new idea teaches me something.
				</SectionHeading>
			</div>
			<div className='grid gap-4'>
				{rows.map((row, index) => (
					<MovingRow isReversed={index % 2 === 1} key={row.label} label={row.label}>
						<ToolList tools={row.tools} />
						<ToolList isCopy tools={row.tools} />
					</MovingRow>
				))}
			</div>
		</section>
	);
}
