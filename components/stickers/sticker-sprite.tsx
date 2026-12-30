import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import type { StickerKind } from "@/lib/stickers";

const viewBox = "-5 -5 110 110";

function StickerText({ y, size, children }: { y: number; size: number; children: string }) {
	return (
		<text fill='var(--ink)' fontSize={size} fontWeight='800' letterSpacing='-.8' style={{ fontFamily: "var(--font-display)" }} textAnchor='middle' x='50' y={y}>
			{children}
		</text>
	);
}

const speechBubble = "M50 12C74 12 92 26 92 47S74 82 50 82C43 82 37 81 31 79L12 88 17 69C11 63 8 56 8 47 8 26 26 12 50 12Z";
const folder = "M16 20H40L48 30H84A8 8 0 0 1 92 38V74A8 8 0 0 1 84 82H16A8 8 0 0 1 8 74V28A8 8 0 0 1 16 20Z";
const cursor = "M24 8L84 46 57 53 44 82Z";
const starburst = "M50 6L60 16 73 12 77 25 90 28 87 41 96 50 87 59 90 72 77 75 73 88 60 84 50 94 40 84 27 88 23 75 10 72 13 59 4 50 13 41 10 28 23 25 27 12 40 16Z";
const pixelHeart = "M18 14H40V24H60V14H82V24H92V50H82V60H72V70H62V80H56V88H44V80H38V70H28V60H18V50H8V24H18Z";
const receipt = "M14 12H86V88L77 80 68 88 59 80 50 88 41 80 32 88 23 80 14 88Z";
const seal = "M50 4L62 13 77 11 82 25 95 33 91 48 96 63 84 72 80 87 65 87 53 97 41 88 26 90 20 76 7 69 10 54 4 39 16 29 20 14 35 14Z";
const plug = "M36 8H44V28H56V8H64V28H72A6 6 0 0 1 78 34V50C78 63 69 72 58 74V94H42V74C31 72 22 63 22 50V34A6 6 0 0 1 28 28H36Z";
const book = "M8 22C22 16 38 17 50 26 62 17 78 16 92 22V80C78 75 62 76 50 86 38 76 22 75 8 80Z";
/** Cut out by hand along the picture, so the clip path has no background in it. */
const noahOutline = "M34.6 92.0C33.6 91.2 32.7 90.4 32.4 89.1C32.0 87.9 32.3 86.2 32.5 84.5C32.8 82.7 33.4 80.9 33.9 78.6C34.4 76.4 35.1 73.5 35.3 71.0C35.5 68.6 35.5 65.8 35.1 64.1C34.6 62.3 33.9 61.1 32.7 60.3C31.6 59.5 29.9 60.3 28.3 59.2C26.7 58.0 24.7 55.7 23.3 53.6C21.9 51.5 20.4 48.7 19.7 46.6C19.0 44.4 18.7 44.8 19.0 40.7C19.3 36.7 19.9 27.0 21.4 22.1C22.8 17.2 25.2 14.4 27.9 11.4C30.6 8.5 34.1 6.3 37.6 4.5C41.1 2.8 45.1 1.7 48.9 1.1C52.7 0.5 56.7 0.5 60.3 1.0C63.9 1.4 67.5 2.4 70.5 3.9C73.4 5.5 76.3 7.6 78.1 10.2C79.8 12.8 80.5 16.4 81.0 19.7C81.5 23.1 81.2 26.2 81.0 30.2C80.9 34.3 80.8 40.3 80.1 44.2C79.4 48.2 77.9 52.4 76.8 54.0C75.8 55.6 74.3 52.5 73.8 53.8C73.2 55.1 74.0 59.6 73.5 61.7C73.1 63.8 72.5 64.8 71.2 66.4C69.9 67.9 67.2 69.4 65.9 71.0C64.5 72.7 63.8 74.4 63.1 76.3C62.3 78.2 62.0 80.6 61.2 82.7C60.4 84.8 59.2 87.4 58.3 89.1C57.3 90.9 56.8 92.1 55.4 93.2C53.9 94.3 51.5 95.3 49.5 95.8C47.6 96.2 45.5 96.2 43.7 96.0C41.9 95.8 40.0 95.0 38.5 94.4C36.9 93.7 35.6 92.9 34.6 92.0Z";
const noahHead = "M32.6 23.2C33.4 22.6 35.8 22.8 37.9 22.8C39.9 22.7 42.5 23.0 44.9 23.0C47.2 23.0 49.6 22.9 51.9 22.8C54.1 22.6 56.9 22.8 58.3 22.1C59.7 21.3 59.3 19.4 60.3 18.3C61.2 17.3 62.6 16.0 64.1 15.5C65.6 15.0 68.1 15.4 69.4 15.3C70.6 15.2 71.0 15.4 71.8 15.1C72.6 14.8 72.9 13.7 74.0 13.4C75.2 13.2 77.6 13.0 78.7 13.4C79.8 13.9 80.4 13.4 80.8 16.2C81.2 19.0 81.1 25.6 81.0 30.2C80.9 34.9 80.8 40.3 80.1 44.2C79.4 48.2 77.9 52.4 76.8 54.0C75.8 55.6 74.3 52.5 73.8 53.8C73.2 55.1 74.0 59.6 73.6 61.7C73.1 63.8 72.5 64.8 71.2 66.4C69.9 67.9 67.2 69.4 65.9 71.0C64.5 72.7 63.8 74.4 63.1 76.3C62.3 78.2 62.0 80.6 61.2 82.7C60.4 84.8 59.3 87.4 58.3 89.1C57.3 90.9 56.8 92.1 55.4 93.2C53.9 94.3 51.5 95.3 49.5 95.8C47.6 96.2 45.5 96.2 43.7 96.0C41.9 95.8 40.0 95.0 38.5 94.4C36.9 93.7 35.6 92.9 34.6 92.0C33.6 91.2 32.7 90.4 32.4 89.1C32.0 87.9 32.3 86.2 32.5 84.5C32.8 82.7 33.4 80.9 33.9 78.6C34.4 76.4 35.1 73.5 35.3 71.0C35.5 68.6 35.5 65.8 35.1 64.1C34.6 62.3 33.9 61.1 32.7 60.3C31.6 59.5 29.9 60.3 28.3 59.2C26.7 58.0 24.7 55.7 23.3 53.6C21.9 51.5 20.4 48.7 19.7 46.6C19.0 44.4 18.9 42.5 19.0 40.7C19.1 39.0 19.7 37.2 20.4 36.1C21.0 34.9 22.2 34.7 22.9 33.7C23.7 32.8 24.1 31.2 25.0 30.5C26.0 29.7 27.4 29.2 28.5 29.1C29.7 29.0 31.2 30.2 32.0 29.8C32.9 29.4 33.3 27.8 33.4 26.7C33.5 25.6 31.9 23.9 32.6 23.2Z";
const smile = "M49.0 19.3C50.9 18.9 53.1 18.7 55.2 18.6C57.3 18.5 59.5 18.2 61.4 18.6C63.3 19.0 64.9 19.9 66.7 20.9C68.5 21.9 70.2 23.1 72.0 24.6C73.8 26.0 75.9 28.4 77.6 29.5C79.4 30.6 80.9 30.5 82.6 31.3C84.3 32.1 86.3 32.7 87.9 34.5C89.5 36.3 90.9 39.5 92.3 42.1C93.6 44.6 95.4 47.7 96.0 49.6C96.6 51.6 96.5 52.9 96.0 53.9C95.5 54.9 94.2 55.4 92.8 55.7C91.5 55.9 89.3 55.8 87.9 55.3C86.4 54.8 85.1 53.1 84.0 52.8C82.9 52.5 82.3 52.2 81.5 53.5C80.7 54.8 80.0 58.4 79.0 60.6C78.1 62.8 77.0 64.7 75.9 66.8C74.8 68.8 73.4 71.0 72.3 73.0C71.2 74.9 70.7 77.2 69.3 78.6C68.0 80.0 66.1 81.0 64.0 81.4C62.0 81.8 59.1 81.7 57.0 81.1C54.8 80.5 52.8 79.5 51.1 77.9C49.5 76.3 48.6 73.6 47.3 71.2C46.0 68.7 44.7 65.9 43.4 63.2C42.0 60.6 40.5 57.6 39.1 55.3C37.8 53.0 36.6 51.0 35.3 49.6C34.0 48.3 33.0 47.7 31.4 47.2C29.7 46.6 27.0 46.2 25.2 46.5C23.4 46.8 22.7 48.4 20.8 48.9C18.9 49.5 15.9 49.9 13.7 49.8C11.5 49.7 9.3 49.3 7.7 48.4C6.1 47.6 4.4 45.9 4.0 44.7C3.6 43.6 3.9 42.8 5.2 41.5C6.6 40.2 9.9 38.1 11.9 36.8C13.9 35.4 15.2 34.5 17.2 33.4C19.3 32.3 22.0 31.0 24.3 29.9C26.7 28.7 28.9 27.3 31.4 26.3C33.9 25.3 37.2 24.8 39.3 23.9C41.4 23.0 42.5 21.6 44.1 20.9C45.7 20.1 47.2 19.7 49.0 19.3Z";
const shades = "M37.8 5.8C39.9 5.2 42.8 4.3 45.4 4.0C48.0 3.7 51.0 3.7 53.4 4.0C55.8 4.3 57.5 4.7 59.8 5.8C62.2 6.9 65.0 9.4 67.4 10.6C69.9 11.9 72.2 12.3 74.5 13.2C76.7 14.2 79.5 14.7 80.7 16.2C81.9 17.8 81.6 20.2 81.7 22.6C81.7 25.0 81.4 28.8 81.1 30.7C80.8 32.5 79.9 32.4 79.9 33.9C79.8 35.4 81.0 37.5 80.7 39.7C80.3 41.8 78.4 43.9 77.9 46.7C77.3 49.5 77.6 53.7 77.5 56.7C77.3 59.7 77.5 61.9 77.1 64.7C76.7 67.6 76.2 70.7 75.1 73.8C74.0 76.8 72.0 79.9 70.4 82.8C68.9 85.6 67.6 88.7 65.8 90.8C64.1 92.9 62.2 94.3 59.8 95.2C57.4 96.1 54.3 96.1 51.4 96.0C48.5 95.9 45.1 95.4 42.4 94.4C39.6 93.4 37.1 91.7 35.0 90.0C32.9 88.2 31.4 86.2 29.8 84.0C28.2 81.8 26.4 79.3 25.3 76.8C24.3 74.2 23.9 71.4 23.3 68.7C22.8 66.1 22.3 63.7 21.9 60.7C21.6 57.7 21.6 53.7 21.3 50.7C21.0 47.7 20.4 45.0 20.1 42.7C19.9 40.3 19.8 38.7 19.7 36.7C19.7 34.7 20.0 32.8 19.7 30.7C19.5 28.5 18.5 25.8 18.3 23.6C18.2 21.5 18.1 19.1 18.9 17.6C19.8 16.1 21.9 15.8 23.3 14.6C24.8 13.5 26.2 11.8 27.8 10.6C29.3 9.4 30.7 8.2 32.4 7.4C34.0 6.6 35.6 6.4 37.8 5.8Z";
const robot = "M18.3 18.1C21.8 16.8 27.1 11.2 32.2 9.2C37.3 7.1 42.9 5.8 48.9 5.8C54.9 5.8 62.8 6.8 68.3 9.2C73.9 11.6 78.3 17.1 82.2 20.3C86.1 23.4 89.5 24.4 91.7 28.1C93.8 31.7 95.0 36.6 95.0 41.9C95.0 47.3 94.1 55.4 91.7 60.3C89.3 65.2 85.0 68.6 80.6 71.4C76.1 74.2 67.5 74.7 65.0 76.9C62.5 79.2 63.9 82.9 65.6 84.7C67.2 86.6 73.6 86.8 75.0 88.1C76.4 89.4 78.2 91.5 73.9 92.5C69.5 93.5 57.0 94.2 48.9 94.2C40.7 94.2 29.2 93.5 25.0 92.5C20.8 91.5 21.9 89.4 23.9 88.1C25.9 86.8 35.0 86.9 37.2 84.7C39.4 82.5 39.9 77.5 37.2 74.7C34.5 71.9 25.7 70.3 21.1 68.1C16.5 65.8 12.1 64.4 9.4 61.4C6.8 58.4 5.6 55.6 5.0 50.3C4.4 44.9 5.0 34.7 6.1 29.2C7.2 23.6 9.6 18.8 11.7 16.9C13.7 15.1 14.9 19.4 18.3 18.1Z";

type CutoutProps = { kind: StickerKind; path: string; picture: string; x: number; y: number; width: number; height: number };

function Cutout({ kind, path, picture, ...box }: CutoutProps) {
	return (
		<>
			<clipPath id={`sticker-cut-${kind}`}>
				<path d={path} />
			</clipPath>
			<image clipPath={`url(#sticker-cut-${kind})`} href={`/stickers/${picture}.webp`} preserveAspectRatio='none' {...box} />
		</>
	);
}
const duck = "M37 12C52 12 61 22 60 35 59 42 56 46 54 49 66 53 77 51 84 41 94 47 96 64 88 76 81 87 66 91 50 91 28 91 12 81 12 66 12 57 17 51 23 47 19 43 16 41 14 41L6 38C2 36 3 31 8 30L15 29C17 18 26 12 37 12Z";
const arcade = "M50 6A15 15 0 0 1 57 34V56H74A10 10 0 0 1 84 66V68A8 8 0 0 1 92 76V84A8 8 0 0 1 84 92H16A8 8 0 0 1 8 84V76A8 8 0 0 1 16 68V66A10 10 0 0 1 26 56H43V34A15 15 0 0 1 50 6Z";
const lostSign = "M14 22H78L95 41 78 60H57V94H43V60H14A6 6 0 0 1 8 54V28A6 6 0 0 1 14 22Z";
const raccoonHead = "M16 12C26 8 35 13 39 21 46 19 54 19 61 21 65 13 74 8 84 12 90 20 89 31 85 39 94 48 97 58 95 66 84 70 76 74 68 82 62 90 56 92 50 92S38 90 32 82C24 74 16 70 5 66 3 58 6 48 15 39 11 31 10 20 16 12Z";
const calendar = "M26 9A4 4 0 0 1 34 9V16H66V9A4 4 0 0 1 74 9V16H82A10 10 0 0 1 92 26V84A10 10 0 0 1 82 94H18A10 10 0 0 1 8 84V26A10 10 0 0 1 18 16H26Z";
const clipboard = "M38 10A12 12 0 0 1 62 10H76A10 10 0 0 1 86 20V84A10 10 0 0 1 76 94H24A10 10 0 0 1 14 84V20A10 10 0 0 1 24 10Z";
const mug = "M16 34H72V40H78A17 17 0 0 1 78 74H70C67 84 60 90 50 90H38C24 90 16 80 16 66ZM30 28C24 20 36 16 30 8H36C42 16 30 20 36 28ZM50 28C44 20 56 16 50 8H56C62 16 50 20 56 28Z";
const star = "M68.9 5.7L75.0 26.3L94.8 34.6L77.2 46.8L75.4 68.1L58.4 55.1L37.5 60.1L44.6 39.8L33.4 21.5L54.9 22.0Z";
const starTail = "M75.4 51.4L39.4 87.5L35.1 87.5L30.9 83.3L30.9 79.0L17.5 91.0L13.2 91.0L9.0 86.8L9.0 82.5L18.2 71.9L13.9 71.9L9.7 67.7L9.7 63.5L48.6 24.6Z";
const circle = "M50 6A44 44 0 1 1 49.9 6Z";
const laptop = "M22 16H78A8 8 0 0 1 86 24V66L95 78A6 6 0 0 1 90 87H10A6 6 0 0 1 5 78L14 66V24A8 8 0 0 1 22 16Z";
const moon = "M62 8A44 44 0 1 0 94 64A33 33 0 1 1 62 8Z";
const bulb = "M50 6A32 32 0 0 1 70 63C66 67 65 70 65 74V84A10 10 0 0 1 55 94H45A10 10 0 0 1 35 84V74C35 70 34 67 30 63A32 32 0 0 1 50 6Z";
const magnifier = "M41 7A34 34 0 1 1 40.9 7ZM57 69L69 57 93 81A8.500 8.500 0 0 1 81 93Z";
const letter = "M14 20H86A8 8 0 0 1 94 28V74A8 8 0 0 1 86 82H14A8 8 0 0 1 6 74V28A8 8 0 0 1 14 20Z";
const cactusPlant = "M50 8A13 13 0 0 1 63 21V66H37V21A13 13 0 0 1 50 8ZM21 28A7 7 0 0 1 28 35V42H40V56H24A10 10 0 0 1 14 46V35A7 7 0 0 1 21 28ZM79 20A7 7 0 0 1 86 27V42A10 10 0 0 1 76 52H60V38H72V27A7 7 0 0 1 79 20Z";
const pot = "M25 60H75V72H71L67 94H33L29 72H25Z";
const barColors = ["var(--bone)", "var(--yellow)", "var(--aqua)", "var(--pink)", "var(--red)", "var(--plum)"];

/** The outline is used several times: as the white border, as the paper back and as the glue that stays, which is also the area you can grab. */
const art: Record<StickerKind, { outline: string; picture: ReactNode }> = {
	hi: {
		outline: speechBubble,
		picture: (
			<>
				<path d={speechBubble} fill='var(--yellow)' />
				<StickerText size={36} y={60}>
					hi!
				</StickerText>
			</>
		),
	},
	tv: {
		outline: "M20 14H80A12 12 0 0 1 92 26V74A12 12 0 0 1 80 86H20A12 12 0 0 1 8 74V26A12 12 0 0 1 20 14Z",
		picture: (
			<>
				<rect fill='var(--case-raised)' height='72' rx='12' width='84' x='8' y='14' />
				{barColors.map((color, index) => (
					<rect fill={color} height='42' key={color} width='11' x={18 + index * 10.7} y='24' />
				))}
				<path d='M20 76h26' stroke='var(--bone)' strokeLinecap='round' strokeWidth='4' />
				<circle cx='78' cy='76' fill='#5fd66b' r='4' />
			</>
		),
	},
	face: {
		outline: "M50 6A44 44 0 1 1 49.9 6Z",
		picture: (
			<>
				<circle cx='50' cy='50' fill='var(--aqua)' r='44' />
				<clipPath id='sticker-face-clip'>
					<path d='M6 0H94V50A44 44 0 0 1 6 50Z' />
				</clipPath>
				<image clipPath='url(#sticker-face-clip)' height='84' href='/sticker-face.webp' width='84' x='9' y='10' />
			</>
		),
	},
	idea: {
		outline: folder,
		picture: (
			<>
				<path d={folder} fill='var(--pink)' />
				<StickerText size={24} y={66}>
					ideas
				</StickerText>
			</>
		),
	},
	play: {
		outline: "M26 10H74A16 16 0 0 1 90 26V74A16 16 0 0 1 74 90H26A16 16 0 0 1 10 74V26A16 16 0 0 1 26 10Z",
		picture: (
			<>
				<rect fill='var(--ink)' height='80' rx='16' width='80' x='10' y='10' />
				<path d='M39 31v38l31-19z' fill='var(--bone)' stroke='var(--bone)' strokeLinejoin='round' strokeWidth='5' />
			</>
		),
	},
	cursor: { outline: cursor, picture: <path d={cursor} fill='var(--red)' /> },
	www: {
		outline: "M28 27H72A23 23 0 0 1 72 73H28A23 23 0 0 1 28 27Z",
		picture: (
			<>
				<rect fill='var(--bone)' height='46' rx='23' width='90' x='5' y='27' />
				<StickerText size={29} y={59}>
					www
				</StickerText>
			</>
		),
	},
	bug: {
		outline: "M50 12C60 12 66 18 67 26 82 32 88 46 88 58 88 77 71 90 50 90S12 77 12 58C12 46 18 32 33 26 34 18 40 12 50 12Z",
		picture: (
			<>
				<path d='M50 12C60 12 66 18 67 26H33C34 18 40 12 50 12Z' fill='var(--ink)' />
				<path d='M33 26H67C82 32 88 46 88 58 88 77 71 90 50 90S12 77 12 58C12 46 18 32 33 26Z' fill='var(--red)' />
				<path d='M50 26V90' stroke='var(--ink)' strokeWidth='4' />
				<g fill='var(--ink)'>
					<circle cx='32' cy='46' r='7' />
					<circle cx='68' cy='46' r='7' />
					<circle cx='29' cy='68' r='6' />
					<circle cx='71' cy='68' r='6' />
				</g>
				<circle cx='43' cy='20' fill='#fff' r='2.6' />
				<circle cx='57' cy='20' fill='#fff' r='2.6' />
			</>
		),
	},
	works: {
		outline: starburst,
		picture: (
			<>
				<path d={starburst} fill='var(--aqua)' />
				<StickerText size={20} y={47}>
					it
				</StickerText>
				<StickerText size={20} y={66}>
					works!
				</StickerText>
			</>
		),
	},
	heart: {
		outline: pixelHeart,
		picture: (
			<>
				<path d={pixelHeart} fill='var(--pink)' />
				<path d='M20 26h12v10H20z' fill='#fff' />
			</>
		),
	},
	one: {
		outline: receipt,
		picture: (
			<>
				<path d={receipt} fill='var(--bone)' />
				<StickerText size={24} y={42}>
					1 x
				</StickerText>
				<path d='M26 54h48M26 64h34' stroke='var(--ink)' strokeLinecap='round' strokeWidth='4.5' />
			</>
		),
	},

	noah: {
		outline: noahOutline,
		picture: (
			<>
				<path d='M22.5 36.1C19.2 -3.6 78.7 -4.7 78.2 19.7' fill='none' stroke='#1d1a20' strokeLinecap='round' strokeWidth='5.5' />
				<Cutout kind='noah' path={noahHead} picture='noah-headset' x={18.28} y={12.75} width={63.43} height={83.95} />
			</>
		),
	},
	smile: {
		outline: smile,
		picture: <Cutout kind='smile' path={smile} picture='noah-smile' x={2.94} y={17.51} width={94.12} height={64.98} />,
	},
	shades: {
		outline: shades,
		picture: <Cutout kind='shades' path={shades} picture='shades' x={17.13} y={2.8} width={65.74} height={94.41} />,
	},
	robot: {
		outline: robot,
		picture: <Cutout kind='robot' path={robot} picture='robot' x={1.67} y={2.50} width={96.67} height={95.00} />,
	},
	plug: {
		outline: plug,
		picture: (
			<>
				<path d={plug} fill='var(--red)' />
				<path d='M36 8H44V28H36ZM56 8H64V28H56Z' fill='#b9adb4' />
				<path d='M42 74H58V94H42Z' fill='var(--ink)' />
				<path d='M53 36 41 53H49L46 66 59 48H51Z' fill='var(--yellow)' />
			</>
		),
	},
	explorer: {
		outline: "M50 6A44 44 0 1 1 49.9 6Z",
		picture: (
			<>
				<circle cx='50' cy='50' fill='var(--plum)' r='44' />
				<circle cx='50' cy='50' fill='var(--bone)' r='33' />
				<path d='M50 21v7M50 72v7M21 50h7M72 50h7' stroke='var(--ink)' strokeLinecap='round' strokeWidth='4' />
				<path d='M67 33 56 56 44 44Z' fill='var(--red)' />
				<path d='M33 67 44 44 56 56Z' fill='var(--ink)' />
			</>
		),
	},
	deck: {
		outline: "M18 16H82A10 10 0 0 1 92 26V74A10 10 0 0 1 82 84H18A10 10 0 0 1 8 74V26A10 10 0 0 1 18 16Z",
		picture: (
			<>
				<rect fill='var(--ink)' height='68' rx='10' width='84' x='8' y='16' />
				{["var(--yellow)", "var(--aqua)", "var(--pink)", "var(--bone)", "var(--red)", "var(--yellow)"].map((color, index) => (
					<rect fill={color} height='21' key={index} rx='5' width='20' x={17 + (index % 3) * 23} y={26 + Math.floor(index / 3) * 27} />
				))}
			</>
		),
	},
	channels: {
		outline: "M40 6H60A12 12 0 0 1 72 18V82A12 12 0 0 1 60 94H40A12 12 0 0 1 28 82V18A12 12 0 0 1 40 6Z",
		picture: (
			<>
				<rect fill='var(--case-raised)' height='88' rx='12' width='44' x='28' y='6' />
				<circle cx='50' cy='20' fill='var(--red)' r='6' />
				{["var(--bone)", "var(--yellow)", "var(--aqua)", "var(--pink)", "var(--bone)", "var(--yellow)", "var(--aqua)", "var(--pink)"].map((color, index) => (
					<circle cx={index % 2 ? 59 : 41} cy={37 + Math.floor(index / 2) * 15} fill={color} key={index} r='5' />
				))}
			</>
		),
	},
	stories: {
		outline: book,
		picture: (
			<>
				<path d={book} fill='var(--bone)' />
				<path d='M50 26C62 17 78 16 92 22V80C78 75 62 76 50 86Z' fill='var(--aqua)' />
				<path d='M50 26V86' stroke='var(--ink)' strokeWidth='3.5' />
				<path d='M17 36C25 34 33 35 40 39M17 49C25 47 33 48 40 52M17 62C25 60 33 61 40 65M60 39C67 35 75 34 83 36M60 52C67 48 75 47 83 49' fill='none' stroke='var(--ink)' strokeLinecap='round' strokeWidth='3.5' />
			</>
		),
	},
	duck: {
		outline: duck,
		picture: (
			<>
				<path d={duck} fill='var(--yellow)' />
				<path d='M15 29L8 30C3 31 2 36 6 38L14 41C19 41 24 39 26 35 24 31 20 29 15 29Z' fill='#f0862a' />
				<circle cx='36' cy='27' fill='var(--ink)' r='4.6' />
				<circle cx='37.6' cy='25.4' fill='#fff' r='1.5' />
				<path d='M44 63C50 75 68 76 77 62' fill='none' stroke='#d99a10' strokeLinecap='round' strokeWidth='5' />
			</>
		),
	},
	arcade: {
		outline: arcade,
		picture: (
			<>
				<rect fill='var(--ink)' height='34' width='10' x='45' y='30' />
				<path d='M26 56H74A10 10 0 0 1 84 66V74H16V66A10 10 0 0 1 26 56Z' fill='var(--pink)' />
				<rect fill='var(--plum)' height='24' rx='8' width='84' x='8' y='68' />
				<ellipse cx='50' cy='60' fill='var(--ink)' rx='13' ry='4' />
				<circle cx='50' cy='21' fill='var(--red)' r='15' />
				<circle cx='45' cy='16' fill='#fff' fillOpacity='.7' r='4' />
				<circle cx='72' cy='64' fill='var(--yellow)' r='5' />
				<path d='M22 80H40' stroke='var(--bone)' strokeLinecap='round' strokeWidth='4' />
			</>
		),
	},
	lost: {
		outline: lostSign,
		picture: (
			<>
				<rect fill='#8a5a3c' height='40' width='14' x='43' y='54' />
				<path d='M14 22H78L95 41 78 60H14A6 6 0 0 1 8 54V28A6 6 0 0 1 14 22Z' fill='var(--aqua)' />
				<StickerText size={27} y={51}>
					404
				</StickerText>
			</>
		),
	},
	raccoon: {
		outline: raccoonHead,
		picture: (
			<>
				<path d={raccoonHead} fill='#9a8f9c' />
				<path d='M20 18C26 16 31 19 34 25L21 34C18 28 18 22 20 18ZM80 18C74 16 69 19 66 25L79 34C82 28 82 22 80 18Z' fill='var(--ink)' />
				<path d='M10 56C22 40 40 38 50 46 60 38 78 40 90 56 80 60 66 62 50 62S20 60 10 56Z' fill='#fff' />
				<path d='M12 58C22 47 38 45 46 54 44 66 32 70 24 68 18 66 14 62 12 58ZM88 58C78 47 62 45 54 54 56 66 68 70 76 68 82 66 86 62 88 58Z' fill='#3d3040' />
				<path d='M50 58C60 62 66 70 64 79 60 86 55 88 50 88S40 86 36 79C34 70 40 62 50 58Z' fill='#fff' />
				<circle cx='34' cy='57' fill='#fff' r='5' />
				<circle cx='66' cy='57' fill='#fff' r='5' />
				<circle cx='35' cy='57' fill='var(--ink)' r='2.8' />
				<circle cx='65' cy='57' fill='var(--ink)' r='2.8' />
				<path d='M43 69C44 65 56 65 57 69S52 76 50 76 42 73 43 69Z' fill='var(--ink)' />
				<path d='M42 79C45 83 49 82 50 78 51 82 55 83 58 79' fill='none' stroke='var(--ink)' strokeLinecap='round' strokeWidth='2.4' />
				<path d='M44 24L50 22 51 27 45 29Z' fill='var(--yellow)' />
				<path d='M55 31L61 29 62 34 56 36Z' fill='var(--aqua)' />
				<path d='M37 32L42 35 39 39 34 36Z' fill='var(--red)' />
				<path d='M69 39L75 40 74 45 68 44Z' fill='var(--yellow)' />
				<path d='M22 41L27 38 30 42 25 45Z' fill='var(--pink)' />
				<path d='M47 37L52 36 53 41 48 42Z' fill='var(--pink)' />
			</>
		),
	},
	cv: {
		outline: clipboard,
		picture: (
			<>
				<rect fill='var(--red)' height='84' rx='10' width='72' x='14' y='10' />
				<rect fill='var(--bone)' height='66' rx='4' width='56' x='22' y='20' />
				<path d='M38 10A12 12 0 0 1 62 10H66V22H34V10Z' fill='var(--plum)' />
				<StickerText size={27} y={52}>
					CV
				</StickerText>
				<path d='M31 63H69M31 73H56' stroke='var(--ink)' strokeLinecap='round' strokeWidth='4.5' />
			</>
		),
	},
	coffee: {
		outline: mug,
		picture: (
			<>
				<path d='M72 45H78A12 12 0 0 1 78 69H70' fill='none' stroke='var(--pink)' strokeWidth='9' />
				<path d='M16 34H72V66C72 80 64 90 50 90H38C24 90 16 80 16 66Z' fill='var(--pink)' />
				<path d='M16 34H72V42H16Z' fill='#6b3d26' />
				<path d='M33 9C40 17 26 20 33 28M53 9C60 17 46 20 53 28' fill='none' stroke='var(--plum)' strokeLinecap='round' strokeWidth='5' />
				<path d='M32 57v12M56 57v12M37 72C41 77 47 77 51 72' fill='none' stroke='var(--ink)' strokeLinecap='round' strokeWidth='4' />
			</>
		),
	},
	star: {
		outline: `${star}${starTail}`,
		picture: (
			<>
				<g fill='none' strokeLinecap='round' strokeWidth='13'>
					<path d='M47.2 34.5L16.0 65.6' stroke='var(--aqua)' />
					<path d='M65.5 52.8L37.3 81.1' stroke='var(--red)' />
					<path d='M56.3 43.7L15.3 84.7' stroke='var(--pink)' />
				</g>
				<path d={star} fill='var(--yellow)' stroke='var(--yellow)' strokeLinejoin='round' strokeWidth='4' />
				<circle cx='54' cy='35' fill='var(--ink)' r='3.6' />
				<circle cx='71' cy='35' fill='var(--ink)' r='3.6' />
				<path d='M55 44C58 50 67 50 70 44' fill='none' stroke='var(--ink)' strokeLinecap='round' strokeWidth='3.6' />
			</>
		),
	},
	booked: {
		outline: calendar,
		picture: (
			<>
				<path d={calendar} fill='#fff' />
				<path d='M18 16H82A10 10 0 0 1 92 26V38H8V26A10 10 0 0 1 18 16Z' fill='var(--red)' />
				<path d='M30 9V24M70 9V24' stroke='var(--ink)' strokeLinecap='round' strokeWidth='7' />
				{[0, 1, 2, 3, 4, 5, 6, 7].map((cell) => (
					<rect fill={barColors[1 + (cell % 4)]} height='17' key={cell} rx='4' width='15' x={16 + (cell % 4) * 17.7} y={46 + Math.floor(cell / 4) * 21} />
				))}
			</>
		),
	},
	bike: {
		outline: circle,
		picture: (
			<>
				<path d={circle} fill='var(--pink)' />
				<g fill='none' stroke='var(--ink)' strokeWidth='5'>
					<circle cx='29' cy='60' r='14' />
					<circle cx='71' cy='60' r='14' />
				</g>
				<path d='M29 60L41 36H63L71 60M63 36L49 60H29M41 36L49 60M63 36L61 27H70M35 32H46' fill='none' stroke='var(--red)' strokeLinecap='round' strokeLinejoin='round' strokeWidth='6' />
			</>
		),
	},
	laptop: {
		outline: laptop,
		picture: (
			<>
				<path d='M22 16H78A8 8 0 0 1 86 24V68H14V24A8 8 0 0 1 22 16Z' fill='var(--ink)' />
				<rect fill='var(--aqua)' height='38' rx='3' width='58' x='21' y='23' />
				<path d='M14 66H86L95 78A6 6 0 0 1 90 87H10A6 6 0 0 1 5 78Z' fill='#b9adb4' />
				<path d='M39 77H61' stroke='#7d6f78' strokeLinecap='round' strokeWidth='5' />
				<circle cx='41' cy='38' fill='var(--ink)' r='3.6' />
				<circle cx='59' cy='38' fill='var(--ink)' r='3.6' />
				<path d='M42 47C45 53 55 53 58 47' fill='none' stroke='var(--ink)' strokeLinecap='round' strokeWidth='3.8' />
			</>
		),
	},
	moon: {
		outline: moon,
		picture: (
			<>
				<path d={moon} fill='var(--yellow)' />
				<circle cx='30' cy='29' fill='#e0a713' r='5' />
				<circle cx='70' cy='82' fill='#e0a713' r='4' />
				<path d='M17 57C19 61 24 61 26 57M36 65C38 69 43 69 45 65' fill='none' stroke='var(--ink)' strokeLinecap='round' strokeWidth='3.8' />
				<ellipse cx='26' cy='73' fill='var(--ink)' rx='3.2' ry='4' />
			</>
		),
	},
	bulb: {
		outline: bulb,
		picture: (
			<>
				<path d={bulb} fill='var(--aqua)' />
				<path d='M35 72H65V84A10 10 0 0 1 55 94H45A10 10 0 0 1 35 84Z' fill='var(--plum)' />
				<path d='M35 79H65M37 87H63' stroke='var(--bone)' strokeWidth='3.5' />
				<path d='M50 72V57C38 50 34 44 36 38 38 32 46 32 50 39 54 32 62 32 64 38 66 44 62 50 50 57' fill='none' stroke='var(--red)' strokeLinecap='round' strokeLinejoin='round' strokeWidth='5' />
				<path d='M27 32C29 24 34 19 40 16' fill='none' stroke='#fff' strokeLinecap='round' strokeWidth='5' />
			</>
		),
	},
	magnifier: {
		outline: magnifier,
		picture: (
			<>
				<path d='M57 69L69 57 93 81A8.500 8.500 0 0 1 81 93Z' fill='var(--plum)' />
				<circle cx='41' cy='41' fill='var(--red)' r='34' />
				<circle cx='41' cy='41' fill='#fff' r='25' />
				<circle cx='46' cy='44' fill='var(--aqua)' r='14' />
				<circle cx='47' cy='45' fill='var(--ink)' r='7.500' />
				<circle cx='43.500' cy='40.500' fill='#fff' r='3' />
			</>
		),
	},
	letter: {
		outline: letter,
		picture: (
			<>
				<path d={letter} fill='var(--bone)' />
				<path d='M9 77L39 50M91 77L61 50' stroke='#c9b8ab' strokeLinecap='round' strokeWidth='4' />
				<path d='M8 24L44 55C48 58 52 58 56 55L92 24' fill='#fff' stroke='#c9b8ab' strokeLinejoin='round' strokeWidth='4' />
				<circle cx='50' cy='54' fill='var(--red)' r='14' />
				<path d='M50 62C42 56 41 53 42 50 44 46 48 46 50 50 52 46 56 46 58 50 59 53 58 56 50 62Z' fill='#fff' />
			</>
		),
	},
	cactus: {
		outline: `${cactusPlant}${pot}`,
		picture: (
			<>
				<path d={cactusPlant} fill='#3f9b6b' />
				<path d='M50 27V33M43 38V44M57 40V46M50 50V56M21 38V43M79 31V36' stroke='#c9f0d8' strokeLinecap='round' strokeWidth='3' />
				<g fill='var(--pink)'>
					<circle cx='43' cy='11' r='5.500' />
					<circle cx='57' cy='11' r='5.500' />
					<circle cx='50' cy='6' r='5.500' />
				</g>
				<circle cx='50' cy='11' fill='var(--yellow)' r='4' />
				<path d='M29 70H71L67 94H33Z' fill='#e0764a' />
				<rect fill='#f0915f' height='12' width='50' x='25' y='60' />
				<circle cx='43' cy='79' fill='var(--ink)' r='2.6' />
				<circle cx='57' cy='79' fill='var(--ink)' r='2.6' />
				<path d='M46 84C48 87 52 87 54 84' fill='none' stroke='var(--ink)' strokeLinecap='round' strokeWidth='2.6' />
			</>
		),
	},
	gold: {
		outline: seal,
		picture: (
			<>
				<path d={seal} fill='var(--yellow)' />
				<g transform='translate(10.8 -3.6)'>
					<Logo size={96} />
				</g>
			</>
		),
	},
};

/** All sticker drawings, once per page. The stickers themselves only point here. */
export function StickerSprite() {
	return (
		<svg aria-hidden className='absolute' height='0' width='0'>
			<defs>
				{Object.entries(art).map(([kind, { outline, picture }]) => (
					<g key={kind}>
						<clipPath clipPathUnits='objectBoundingBox' id={`sticker-shape-${kind}`}>
							<path d={outline} transform='scale(.0090909) translate(5 5)' />
						</clipPath>
						<symbol id={`sticker-front-${kind}`} viewBox={viewBox}>
							<path d={outline} fill='#fff' stroke='#fff' strokeLinejoin='round' strokeWidth='8' />
							{picture}
						</symbol>
						<symbol id={`sticker-back-${kind}`} viewBox={viewBox}>
							<path d={outline} fill='#e6dbd0' stroke='#e6dbd0' strokeLinejoin='round' strokeWidth='8' />
						</symbol>
						<symbol id={`sticker-glue-${kind}`} viewBox={viewBox}>
							<path d={outline} strokeLinejoin='round' />
						</symbol>
					</g>
				))}
			</defs>
		</svg>
	);
}
