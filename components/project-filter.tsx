"use client";

import { Tag, TagGroup } from "@heroui/react";
import { useRouter } from "next/navigation";
import { startTransition, useOptimistic } from "react";
import type { ProjectFilter as FilterId } from "@/lib/projects";
import { useAllSeen } from "@/lib/use-all-seen";

type ProjectFilterProps = {
	filters: Array<{ id: FilterId; label: string }>;
	selected: FilterId;
};

export function ProjectFilter({ filters, selected }: ProjectFilterProps) {
	const router = useRouter();
	const see = useAllSeen(filters.length, "sorted");
	const [current, setCurrent] = useOptimistic(selected);

	return (
		<TagGroup
			aria-label='Filter projects by type'
			disallowEmptySelection
			onSelectionChange={(selection) => {
				const id = selection === "all" ? "all" : (Array.from(selection)[0] as FilterId | undefined);
				if (!id || id === current) return;
				see(filters.findIndex((filter) => filter.id === id));
				startTransition(() => {
					setCurrent(id);
					router.replace(id === "all" ? "/work" : `/work?type=${id}`, { scroll: false });
				});
			}}
			selectedKeys={[current]}
			selectionMode='single'
			size='lg'
		>
			<TagGroup.List className='gap-2.5'>
				{filters.map((filter) => (
					<Tag
						className='min-h-11 rounded-[0.875rem] bg-surface px-4 text-base font-bold inset-ring-[1.5px] inset-ring-field-border data-[selected=true]:bg-highlight data-[selected=true]:text-ink data-[selected=true]:inset-ring-highlight data-[selected=true]:hover:bg-highlight'
						id={filter.id}
						key={filter.id}
					>
						{filter.label}
					</Tag>
				))}
			</TagGroup.List>
		</TagGroup>
	);
}
