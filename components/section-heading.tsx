import type { ReactNode } from "react";

type SectionHeadingProps = {
	id?: string;
	title: ReactNode;
	children?: ReactNode;
	as?: "h1" | "h2";
	className?: string;
};

export function SectionHeading({ id, title, children, as: Heading = "h2", className = "" }: SectionHeadingProps) {
	return (
		<div className={`mb-[clamp(2.5rem,5vw,5rem)] grid items-end gap-x-16 gap-y-6 lg:grid-cols-[1.5fr_1fr] ${className}`}>
			<Heading className='text-title' id={id}>
				{title}
			</Heading>
			{children ? <div className='text-lead'>{children}</div> : null}
		</div>
	);
}
