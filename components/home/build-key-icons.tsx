import { clockHands } from "@/lib/clock-hands";

export const LightsIcon = () => (
	<>
		<circle cx='20' cy='20' r='7' />
		<path d='M20 4v5M20 31v5M4 20h5M31 20h5M9 9l3 3M28 28l3 3M9 31l3-3M28 12l3-3' />
	</>
);
export const ColourIcon = () => <path d='M20 6s11 11 11 18a11 11 0 0 1-22 0C9 17 20 6 20 6z' />;
export const StickersIcon = () => <path d='M7 7h26v16L23 33H7zM23 33V23h10' />;
export const SurpriseIcon = () => (
	<>
		<rect height='26' rx='6' width='26' x='7' y='7' />
		<path d='M14 14h.01M26 14h.01M20 20h.01M14 26h.01M26 26h.01' strokeWidth='4.500' />
	</>
);
export const TestCardIcon = () => (
	<g stroke='none'>
		{["bone", "yellow", "aqua", "pink", "red"].map((colour, index) => (
			<rect height='24' key={colour} style={{ fill: `var(--${colour})` }} width='6.500' x={4 + index * 6.4} y='8' />
		))}
	</g>
);

export function ClockIcon({ time }: { time: string }) {
	const { hour, minute } = clockHands(time);
	return (
		<>
			<circle cx='20' cy='20' r='15' />
			<path d='M20 20V12.500' transform={`rotate(${hour} 20 20)`} />
			<path d='M20 20V9' transform={`rotate(${minute} 20 20)`} />
		</>
	);
}
export const CountIcon = ({ count }: { count: number }) => (
	<text dominantBaseline='central' fill='currentColor' fontFamily='var(--font-display)' fontSize='34' fontWeight='800' stroke='none' textAnchor='middle' x='20' y='21'>
		{count}
	</text>
);
