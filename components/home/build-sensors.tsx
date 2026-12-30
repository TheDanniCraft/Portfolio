"use client";

import { Droplet, Sun, Thunderbolt } from "@gravity-ui/icons";
import { ToggleButton, ToggleButtonGroup } from "@heroui/react";
import { type PointerEvent, useEffect, useEffectEvent, useRef, useState } from "react";
import styles from "@/components/home/build-sensors.module.css";
import { clamp } from "@/lib/pinned-scroll";
import { linePoints, nextReading, readingLimits, type SensorRange, sensorSeries } from "@/lib/sensor-data";
import { useAllSeen } from "@/lib/use-all-seen";
import { useInView } from "@/lib/use-in-view";
import { reducedMotion, useMediaQuery } from "@/lib/use-media-query";

const ranges: { id: SensorRange; label: string; axis: string[] }[] = [
	{ id: "hour", label: "Hour", axis: ["60 min ago", "30 min ago", "now"] },
	{ id: "day", label: "Day", axis: ["24 h ago", "12 h ago", "now"] },
	{ id: "week", label: "Week", axis: ["7 days ago", "3 days ago", "now"] },
];
/** The one that is shown first comes first. */
const allRanges: SensorRange[] = ["day", "hour", "week"];
const allSeries: Record<SensorRange, number[]> = { hour: sensorSeries("hour"), day: sensorSeries("day"), week: sensorSeries("week") };

const chart = { width: 600, height: 200 };
const gridValues = [15, 20, 25];
const heightOf = (value: number) => (1 - (value - readingLimits.min) / (readingLimits.max - readingLimits.min)) * 100;

/** The line slides from one range to the next. */
function useMorph(target: number[], isCalm: boolean) {
	const [values, setValues] = useState(target);
	const current = useRef(target);

	useEffect(() => {
		const from = current.current;
		if (from === target) return;
		const start = performance.now();
		let request = 0;
		const frame = (now: number) => {
			const part = isCalm ? 1 : clamp((now - start) / 520, 0, 1);
			const eased = 1 - (1 - part) ** 3;
			current.current = part === 1 ? target : target.map((value, index) => from[index] + (value - from[index]) * eased);
			setValues(current.current);
			if (part < 1) request = requestAnimationFrame(frame);
		};
		request = requestAnimationFrame(frame);
		return () => cancelAnimationFrame(request);
	}, [target, isCalm]);

	return values;
}

export function BuildSensors() {
	const root = useRef<HTMLDivElement>(null);
	const isInView = useInView(root);
	const isCalm = useMediaQuery(reducedMotion);
	const [range, setRange] = useState<SensorRange>("day");
	const [temperature, setTemperature] = useState(21.4);
	const [air, setAir] = useState(58);
	const [pointed, setPointed] = useState<number | null>(null);
	const see = useAllSeen(allRanges.length, "greenhouse");
	const tick = useRef(0);
	const series = allSeries[range];
	const values = useMorph(series, isCalm);

	const measure = useEffectEvent(() => {
		tick.current++;
		setTemperature(nextReading(temperature, tick.current));
		if (tick.current % 2 === 0) setAir(58 + Math.round(Math.sin(tick.current / 3) * 3));
	});
	useEffect(() => {
		if (!isInView || isCalm) return;
		const timer = setInterval(measure, 1600);
		return () => clearInterval(timer);
	}, [isInView, isCalm]);

	const line = linePoints(values, chart.width, chart.height)
		.map(({ x, y }, index) => `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
		.join("");
	const shown = pointed === null ? null : { left: (pointed / (values.length - 1)) * 100, value: values[pointed] };

	const point = (event: PointerEvent<HTMLDivElement>) => {
		const box = event.currentTarget.getBoundingClientRect();
		setPointed(Math.round(clamp((event.clientX - box.left) / box.width, 0, 1) * (values.length - 1)));
	};

	return (
		<div className={styles.window} ref={root}>
			<div className={styles.head}>
				<p>Greenhouse</p>
				<ToggleButtonGroup
					aria-label='Time range'
					className={styles.ranges}
					disallowEmptySelection
					onSelectionChange={(keys) => {
						const next = [...keys][0] as SensorRange;
						setRange(next);
						see(allRanges.indexOf(next));
					}}
					selectedKeys={[range]}
					selectionMode='single'
				>
					{ranges.map(({ id, label }) => (
						<ToggleButton id={id} key={id}>
							{label}
						</ToggleButton>
					))}
				</ToggleButtonGroup>
			</div>
			<dl className={styles.values}>
				<div>
					<dt>
						<Sun aria-hidden /> Warmth
					</dt>
					<dd>
						{temperature.toFixed(1)}
						<small>°C</small>
					</dd>
				</div>
				<div>
					<dt>
						<Droplet aria-hidden /> Air
					</dt>
					<dd>
						{air}
						<small>%</small>
					</dd>
				</div>
				<div>
					<dt>
						<Thunderbolt aria-hidden /> Pump
					</dt>
					<dd>
						{air < 57 ? "On" : "Off"}
						<i data-on={air < 57} />
					</dd>
				</div>
			</dl>
			<p className={styles.chartTitle}>Warmth in °C, example data</p>
			<div className={styles.plot}>
				{gridValues.map((value) => (
					<span className={styles.gridLine} key={value} style={{ top: `${heightOf(value)}%` }}>
						<small>{value}</small>
					</span>
				))}
				<div className={styles.canvas} onPointerLeave={() => setPointed(null)} onPointerMove={point}>
					<svg
						aria-label={`Warmth over one ${range}, between ${Math.min(...series).toFixed(0)} and ${Math.max(...series).toFixed(0)} degrees`}
						preserveAspectRatio='none'
						role='img'
						viewBox={`0 0 ${chart.width} ${chart.height}`}
					>
						<path className={styles.area} d={`${line}V${chart.height}H0z`} />
						<path className={styles.line} d={line} vectorEffect='non-scaling-stroke' />
					</svg>
					{shown ? (
						<span className={styles.pointer} data-side={shown.left > 70 ? "left" : "right"} style={{ left: `${shown.left}%` }}>
							<i style={{ top: `${heightOf(shown.value)}%` }} />
							<b>{shown.value.toFixed(1)}°</b>
						</span>
					) : (
						<i className={styles.last} style={{ top: `${heightOf(values[values.length - 1])}%` }} />
					)}
				</div>
			</div>
			<p aria-hidden className={styles.axis}>
				{ranges
					.find(({ id }) => id === range)
					?.axis.map((label) => (
						<span key={label}>{label}</span>
					))}
			</p>
		</div>
	);
}
