const turns = (count: number) => Array.from({ length: count }, (_, index) => (index * 360) / count);

function LemonSlice() {
	return (
		<g id='zitrella-slice'>
			<circle fill='#EE9F00' r='100' />
			<circle fill='#FFC21F' r='96' />
			<circle fill='#FFF9E2' r='87' />
			{turns(9).map((angle) => (
				<g key={angle} transform={`rotate(${angle})`}>
					<path d='M15,0 L71.2,-20 Q83,0 71.2,20Z' fill='url(#zitrella-segment)' stroke='#FFCF33' strokeLinejoin='round' strokeWidth='5' />
					<path d='M33.9,-2.4 L61.6,-7.4M43.7,5.3 L65.7,6.6' opacity='.8' stroke='#FFF3A8' strokeLinecap='round' strokeWidth='3' />
				</g>
			))}
			<circle fill='#FFF9E2' r='6' />
		</g>
	);
}

function Plate() {
	return (
		<g id='zitrella-plate'>
			<circle fill='#FFFEF8' r='238' stroke='#1B3FAE' strokeWidth='5' />
			<circle fill='#F3F1E6' r='170' />
			<circle fill='#FFFEF8' r='164' />
			<circle fill='none' r='176' stroke='#1B3FAE' strokeWidth='3' />
			<circle fill='none' r='226' stroke='#1B3FAE' strokeWidth='1.6' />
			{turns(20).map((angle, index) => (
				<g key={angle} transform={`rotate(${angle})`}>
					<path d='M0,-216 C14,-206 14,-192 0,-184 C-14,-192 -14,-206 0,-216Z' fill={index % 2 ? "#1B3FAE" : "#E4402A"} />
					<path d='M0,-209V-190' stroke='#FFFEF8' strokeWidth='2' />
					<g transform='rotate(9)'>
						<circle cy='-201' fill='#1B3FAE' r='4.5' />
						<path d='M-9,-213Q0,-206 9,-213M-9,-188Q0,-195 9,-188' fill='none' stroke='#1B3FAE' strokeLinecap='round' strokeWidth='2.6' />
					</g>
				</g>
			))}
		</g>
	);
}

const scales = Array.from({ length: 22 }, (_, index) => `M${Math.round(92 + index * 8.5)},${index % 2 ? 35 : 22}q9,7 0,14`).join("");

function Fish() {
	return (
		<g id='zitrella-fish'>
			<path d='M284,46 C312,34 336,8 356,2 C346,28 346,62 358,92 C336,84 312,60 284,50Z' fill='#2D55C9' />
			<path d='M296,46 L346,14M298,49 L348,80' stroke='#8FB0FF' strokeLinecap='round' strokeWidth='2.5' />
			<path d='M150,2 C170,-18 204,-18 222,4Z' fill='#2D55C9' />
			<path d='M0,50 C46,2 176,-14 292,44 L292,52 C182,104 52,98 0,50Z' fill='#E6EEF6' />
			<path d='M0,50 C46,2 176,-14 292,44 C200,46 90,40 0,50Z' fill='#234BC0' />
			<path d='M8,54 C70,66 200,72 284,52' fill='none' opacity='.8' stroke='#B4C6DA' strokeWidth='3' />
			<path d={scales} fill='none' opacity='.65' stroke='#9DB9FF' strokeWidth='2' />
			<path d='M100,48.6H241' stroke='#0E2370' strokeDasharray='0 20' strokeLinecap='round' strokeWidth='6.8' />
			<path d='M70,18 C84,36 84,62 70,82' fill='none' stroke='#0E2370' strokeLinecap='round' strokeWidth='3' />
			<circle cx='36' cy='40' fill='#FFFEF8' r='10' />
			<circle cx='36' cy='40' fill='#0E1C4E' r='5.5' />
			<circle cx='34' cy='38' fill='#fff' r='1.8' />
			<path d='M6,54 Q18,58 26,56' fill='none' stroke='#0E2370' strokeLinecap='round' strokeWidth='2.4' />
			<path d='M96,66 C112,62 128,70 132,82 C116,84 102,78 96,66Z' fill='#8FA9D8' />
		</g>
	);
}

const leaves = [
	[24, -5, -60],
	[34, -8, 40],
	[58, -11, -66],
	[70, -14, 36],
	[92, -19, -70],
	[104, -25, 28],
	[126, -34, -78],
	[150, -46, -20],
];

function Sprig() {
	return (
		<g id='zitrella-sprig'>
			<path d='M0,0 C40,-10 90,-12 150,-46' fill='none' stroke='#1E6B3C' strokeLinecap='round' strokeWidth='5' />
			{leaves.map(([x, y, angle]) => (
				<g key={x} transform={`translate(${x},${y}) rotate(${angle})`}>
					<path d='M0,0 C12,-16 34,-16 46,0 C34,14 12,14 0,0Z' fill='#2F8F50' />
					<path d='M4,0H40' stroke='#1E6B3C' strokeWidth='2' />
				</g>
			))}
		</g>
	);
}

/** The drawn parts of the invented restaurant. They are used twice, on the laptop and on the phone. */
export function ZitrellaShapes() {
	return (
		<svg aria-hidden className='absolute' focusable='false' height='0' width='0'>
			<defs>
				<radialGradient cx='0' cy='0' gradientUnits='userSpaceOnUse' id='zitrella-segment' r='84'>
					<stop offset='0' stopColor='#FFE873' />
					<stop offset='1' stopColor='#FFC928' />
				</radialGradient>
				<LemonSlice />
				<Plate />
				<Fish />
				<Sprig />
			</defs>
		</svg>
	);
}

const pieces = [
	{ name: "sprig", href: "#zitrella-sprig", transform: "translate(232,196) rotate(24) scale(1.25)" },
	{ name: "fish-1", href: "#zitrella-fish", transform: "translate(122,300) rotate(-24)" },
	{ name: "fish-2", href: "#zitrella-fish", transform: "translate(162,384) rotate(-20)" },
	{ name: "slice-1", href: "#zitrella-slice", transform: "translate(196,176) scale(.62) rotate(12)" },
	{ name: "slice-2", href: "#zitrella-slice", transform: "translate(424,344) scale(.56) rotate(30)" },
	{ name: "slice-3", href: "#zitrella-slice", transform: "translate(96,474) scale(.86) rotate(-8)" },
	{ name: "slice-4", href: "#zitrella-slice", transform: "translate(536,84) scale(.6) rotate(20)" },
];

export function ZitrellaPicture() {
	return (
		<svg aria-hidden className='size-full overflow-visible' viewBox='0 0 600 560'>
			<g data-piece='plate'>
				<circle cx='312' cy='296' fill='#B97A00' opacity='.28' r='240' />
				<use href='#zitrella-plate' transform='translate(300,280)' />
			</g>
			{pieces.map(({ name, href, transform }) => (
				<g data-piece={name} key={name}>
					<use href={href} transform={transform} />
				</g>
			))}
		</svg>
	);
}
