"use client";

import { Button, Tabs } from "@heroui/react";
import { type ReactNode, useRef } from "react";
import { useFolderStack } from "@/components/home/examples-use-folder-stack";
import type { ExampleColor } from "@/lib/examples";
import { useMediaQuery } from "@/lib/use-media-query";
import styles from "./examples.module.css";

type Folder = { id: string; tab: string; color: ExampleColor; content: ReactNode };

/** Large screens stack the folders while scrolling. Phones get one folder with real tabs. */
export function ExampleStack({ folders }: { folders: Folder[] }) {
	const isPhone = useMediaQuery("(max-width: 767px)");
	return isPhone ? <FolderTabs folders={folders} /> : <FolderStack folders={folders} />;
}

function FolderStack({ folders }: { folders: Folder[] }) {
	const stackRef = useRef<HTMLDivElement>(null);
	const { goToFolder } = useFolderStack(stackRef);

	return (
		<div className={styles.stack} ref={stackRef}>
			{folders.map((folder, index) => (
				<div
					className={styles.folder}
					data-color={folder.color}
					data-folder
					data-sticker-host={`folder-${folder.id}`}
					key={folder.id}
					onFocus={(event) => {
						// A folder further up in the stack is covered, so keyboard focus brings it back.
						if (event.target.matches(":focus-visible")) goToFolder(index);
					}}
				>
					<Button aria-label={`Show the ${folder.tab.toLowerCase()} example`} className={styles.flap} onPress={() => goToFolder(index)} variant='ghost'>
						{folder.tab}
					</Button>
					{index === 0 ? <WaitingFlaps folders={folders} onSelect={goToFolder} /> : null}
					{folder.content}
				</div>
			))}
		</div>
	);
}

/** The tabs of the folders still to come. Each one is covered by the real folder once that has arrived. */
function WaitingFlaps({ folders, onSelect }: { folders: Folder[]; onSelect: (index: number) => void }) {
	return folders.slice(1).map((folder, index) => (
		<Button aria-hidden className={styles.waitingFlap} data-color={folder.color} excludeFromTabOrder key={folder.id} onPress={() => onSelect(index + 1)} variant='ghost'>
			{folder.tab}
		</Button>
	));
}

function FolderTabs({ folders }: { folders: Folder[] }) {
	return (
		<Tabs className={styles.tabs}>
			<Tabs.ListContainer className={styles.tabBar}>
				<Tabs.List aria-label='Example sites' className={styles.tabList}>
					{folders.map((folder) => (
						<Tabs.Tab className={styles.tab} data-color={folder.color} id={folder.id} key={folder.id}>
							{folder.tab}
						</Tabs.Tab>
					))}
				</Tabs.List>
			</Tabs.ListContainer>
			{folders.map((folder) => (
				<Tabs.Panel className={styles.panel} data-color={folder.color} id={folder.id} key={folder.id}>
					{folder.content}
				</Tabs.Panel>
			))}
		</Tabs>
	);
}
