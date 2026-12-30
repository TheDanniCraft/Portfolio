"use client";

import { Bell, CircleCheck } from "@gravity-ui/icons";
import { Kanban, useKanban, useKanbanCardPlaceholder, useKanbanColumn, type UseKanbanReturn } from "@heroui-pro/react";
import { Button } from "@heroui/react";
import { useRef } from "react";
import styles from "@/components/home/build-workshop.module.css";
import { unlockStickerEvent } from "@/lib/sticker-unlocks";
import { firstJobs, type Job, lastReadyJob, nextJob, nextStage, type Stage, withStage } from "@/lib/workshop-jobs";

/** This many bikes back with their owners earn a sticker. */
const bikesForSticker = 3;

const columns: { stage: Stage; title: string; action: string; empty: string }[] = [
	{ stage: "new", title: "New", action: "Start", empty: "Nothing waiting" },
	{ stage: "working", title: "In repair", action: "Finish", empty: "Hands are free" },
	{ stage: "ready", title: "Ready", action: "Picked up", empty: "Nothing here yet" },
];

function Bike({ colour }: { colour: string }) {
	return (
		<svg aria-hidden className={styles.bike} viewBox='0 0 48 40'>
			<g fill='none' stroke='#140c13' strokeWidth='3'>
				<circle cx='11' cy='28' r='8.500' />
				<circle cx='37' cy='28' r='8.500' />
			</g>
			<path d='M11 28L18 13H32L37 28M32 13L23 28H11M18 13L23 28M32 13L31 8H36M15 11H21' fill='none' stroke={`var(--${colour})`} strokeLinecap='round' strokeLinejoin='round' strokeWidth='3.500' />
		</svg>
	);
}

type ColumnProps = { column: (typeof columns)[number]; board: UseKanbanReturn<Job>; onNext: (job: Job) => void };

function Column({ column, board, onNext }: ColumnProps) {
	const { renderDropIndicator } = useKanbanCardPlaceholder({ renderIndicator: (target) => <Kanban.DropIndicator target={target} /> });
	const { items, dragAndDropHooks } = useKanbanColumn(board, column.stage, { renderDropIndicator });

	return (
		<Kanban.Column className={styles.column}>
			<Kanban.ColumnHeader className={styles.columnHead}>
				<Kanban.ColumnTitle className={styles.columnTitle}>{column.title}</Kanban.ColumnTitle>
				<Kanban.ColumnCount className={styles.count}>{items.length}</Kanban.ColumnCount>
			</Kanban.ColumnHeader>
			<Kanban.ColumnBody className={styles.lane}>
				<Kanban.CardList
					aria-label={column.title}
					className={styles.list}
					dragAndDropHooks={dragAndDropHooks}
					items={items}
					renderEmptyState={() => <span className={styles.empty}>{column.empty}</span>}
				>
					{(job) => (
						<Kanban.Card className={styles.card} textValue={`${job.title} for ${job.customer}`}>
							<div className={styles.job}>
								<Bike colour={job.colour} />
								<p>
									<b>{job.title}</b>
									{job.customer}
								</p>
								<Button className={styles.next} onPress={() => onNext(job)}>
									{column.action}
								</Button>
							</div>
						</Kanban.Card>
					)}
				</Kanban.CardList>
			</Kanban.ColumnBody>
		</Kanban.Column>
	);
}

/** The kind of tool a small company orders: one board for all repairs, and the customer hears about it by itself. */
export function BuildWorkshop() {
	/** A ref, because the board keeps cards it has already drawn, and with them the numbers they knew back then. */
	const pickedUp = useRef(0);
	const board = useKanban<Job>({
		initialItems: firstJobs,
		getColumn: ({ stage }) => stage,
		setColumn: (job, stage) => withStage(job, stage as Stage, performance.now()),
	});
	const ready = lastReadyJob(board.list.items);

	const moveOn = (job: Job) => {
		const stage = nextStage(job.stage);
		if (stage) return board.moveItem(job.id, stage);
		board.removeItem(job.id);
		board.addItem(nextJob(pickedUp.current));
		pickedUp.current++;
		if (pickedUp.current === bikesForSticker) window.dispatchEvent(new CustomEvent(unlockStickerEvent, { detail: "repaired" }));
	};

	return (
		<div className={styles.window}>
			<div className={styles.head}>
				<p className={styles.name}>Bike workshop</p>
				<p className={styles.notice} data-sent={Boolean(ready)} role='status'>
					{ready ? <CircleCheck aria-hidden /> : <Bell aria-hidden />}
					{ready ? `${ready.customer} just got a message: your bike is ready.` : "When a bike is ready, its owner gets a message."}
				</p>
			</div>
			<Kanban className={styles.board}>
				{columns.map((column) => (
					<Column board={board} column={column} key={column.stage} onNext={moveOn} />
				))}
			</Kanban>
		</div>
	);
}
