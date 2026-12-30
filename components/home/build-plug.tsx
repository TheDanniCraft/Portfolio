"use client";

import { Button } from "@heroui/react";
import { useEffect, useRef, useState } from "react";
import { BuildPlugPhone, type PhoneNote } from "@/components/home/build-plug-phone";
import styles from "@/components/home/build-plug.module.css";
import track from "@/components/home/build.module.css";
import { type PlugHandle, usePlug } from "@/components/home/use-plug";
import { type Booking, cellOf, firstBooking, nextBooking, weekSize } from "@/lib/bookings";
import { unlockStickerEvent } from "@/lib/sticker-unlocks";
import { reducedMotion, useMediaQuery } from "@/lib/use-media-query";

const days = ["M", "T", "W", "T", "F", "S", "S"];
const rows = [0, 1, 2];

/** Side view of a plug. Its front is on the right, flush with the edge of the picture. */
function PlugBody() {
	return (
		<svg aria-hidden viewBox='0 0 72 48'>
			<path d='M0 19h12v10H0z' fill='#0d070c' />
			<path d='M4 16.500h3.500v15H4zM10 15h3.500v18H10z' fill='#33232f' />
			<path d='M14 14C20 14 22 5 31 5h30v38H31C22 43 20 34 14 34z' fill='#2a1b27' />
			<path d='M15 15C21 14 23 7 31 7h30v6H32C24 13 22 18 15 19z' fill='#5d4a58' />
			<path d='M33 16v16M39 16v16M45 16v16' stroke='#4b3947' strokeLinecap='round' strokeWidth='3' />
			<rect fill='#3a2935' height='46' rx='3.500' width='13' x='59' y='1' />
			<path d='M62.500 1H68.500V7H59V4.500A3.500 3.500 0 0 1 62.500 1z' fill='#6b5767' />
		</svg>
	);
}

/** Side view of the matching socket. The two dark notches on the left are its holes. */
function Socket() {
	return (
		<span className={styles.socket}>
			<i data-plug='mouth' />
			<svg aria-hidden viewBox='0 0 40 80'>
				<rect className={styles.housing} height='68' rx='7' width='34' x='8' y='6' />
				<rect className={styles.plate} height='80' rx='5' width='13' />
				<path className={styles.holes} d='M0 25.500h9v7H0zM0 47.500h9v7H0z' />
				<circle className={styles.lamp} cx='27' cy='19' r='4' />
				<path className={styles.bolt} d='M28.500 32l-8 11h6l-2 9 8-11.500h-6z' />
			</svg>
		</span>
	);
}

export function BuildPlug() {
	const board = useRef<HTMLDivElement>(null);
	const plug = useRef<PlugHandle>(null);
	const isCalm = useMediaQuery(reducedMotion);
	const [isConnected, setIsConnected] = useState(false);
	/** What the next guest asks for. Null when every table is taken. */
	const [request, setRequest] = useState<Booking | null>(firstBooking);
	const [filled, setFilled] = useState<string[]>([]);
	const [calendarNote, setCalendarNote] = useState("Empty this week");
	const [notes, setNotes] = useState<PhoneNote[]>([]);
	const [status, setStatus] = useState("Not connected to anything yet");
	const isBusy = useRef(false);
	const isGone = useRef(false);
	const lastNote = useRef(0);

	useEffect(() => {
		isGone.current = false;
		return () => {
			isGone.current = true;
		};
	}, []);

	const deliver = async () => {
		if (isBusy.current || !request) return;
		isBusy.current = true;
		setStatus("On its way");
		// The form is ready for the next guest as soon as this request is sent.
		const taken = [...filled, cellOf(request)];
		setRequest(nextBooking(taken));
		// Who fills a whole week doesn't want to watch every single one.
		const isPractised = filled.length > 2;
		const hasArrived = await plug.current?.travel("cable", isPractised ? 420 : 850);
		if (isGone.current) return;
		if (hasArrived) {
			const text = `${request.when}, table for ${request.guests}`;
			const isFull = taken.length === weekSize;
			setFilled(taken);
			setCalendarNote(isFull ? "Not a single free table" : text);
			await plug.current?.travel("link", isPractised ? 300 : 550);
			if (isGone.current) return;
			const id = ++lastNote.current;
			setNotes((older) => [{ id, text }, ...older]);
			setStatus(isFull ? "The whole week is full" : "Done, all by itself");
			if (isFull) window.dispatchEvent(new CustomEvent(unlockStickerEvent, { detail: "booked" }));
		} else {
			setRequest(request);
			setStatus("Unplugged too early");
		}
		isBusy.current = false;
	};

	const startNewWeek = () => {
		setFilled([]);
		setRequest(nextBooking([]));
		setCalendarNote("Empty this week");
		setStatus("A new week");
	};

	const send = () => {
		if (!request) return isBusy.current ? undefined : startNewWeek();
		if (isConnected) return void deliver();
		plug.current?.shake();
		setStatus("Sent, but nobody saw it");
	};

	usePlug({
		board,
		handle: plug,
		isCalm,
		onConnect(nowConnected) {
			setIsConnected(nowConnected);
			if (nowConnected) {
				window.dispatchEvent(new CustomEvent(unlockStickerEvent, { detail: "plug" }));
				void deliver();
			} else if (!isBusy.current) setStatus("Not connected any more");
		},
	});

	return (
		<div className={`${track.panel} ${track.card} ${styles.panel}`} data-panel data-sticker-host='build-plug'>
			<div className={styles.board} ref={board}>
				<div className={styles.text}>
					<h3 className={track.heading}>Automation</h3>
					<p>Your tools pass things on to each other, so nobody copies anything by hand. Plug it in, or just tap the plug.</p>
				</div>

				<div className={`${styles.paper} ${styles.form}`} data-plug='form'>
					<p className={styles.name}>Your website</p>
					<p className={styles.request}>
						{request ? `Table for ${request.guests}, ${request.when}` : "Sorry, we're full this week"}
					</p>
					<Button className={styles.send} fullWidth onPress={send}>
						{request ? "Send a request" : "Start a new week"}
					</Button>
					<p className={styles.status} role='status'>
						{status}
					</p>
					<i className={styles.cableStart} data-plug='cable-start' />
				</div>

				<i className={styles.home} data-plug='home' />

				<div className={`${styles.paper} ${styles.calendar}`} data-plug='calendar'>
					<Socket />
					<p className={styles.name}>Your calendar</p>
					<div aria-hidden className={styles.days}>
						{days.map((day, index) => (
							<div key={index}>
								<span>{day}</span>
								{rows.map((row) => (
									<i data-full={filled.includes(cellOf({ day: index, row }))} key={row} />
								))}
							</div>
						))}
					</div>
					<p className={styles.status}>{calendarNote}</p>
					<i className={styles.linkStart} data-plug='link-start' />
				</div>

				<BuildPlugPhone notes={notes} onDismiss={(id) => setNotes((all) => all.filter((note) => note.id !== id))} />

				<svg aria-hidden className={styles.wires}>
					<path className={styles.link} data-plug='link' />
					<path className={styles.cableShadow} data-plug='cable-shadow' />
					<path className={styles.cable} data-plug='cable' />
					<circle className={styles.light} data-plug='light' r='9' />
				</svg>
				<span aria-hidden className={styles.prongs} data-plug='prongs'>
					<i />
					<i />
				</span>
				<button aria-label='Plug of your website' aria-pressed={isConnected} className={styles.plug} data-plug='body' type='button'>
					<PlugBody />
				</button>
			</div>
		</div>
	);
}
