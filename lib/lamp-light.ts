import { clamp } from "./pinned-scroll";

type Rgb = [number, number, number];

const tones: { at: number; rgb: Rgb; name: string }[] = [
	{ at: 0, rgb: [255, 168, 60], name: "warm" },
	{ at: 50, rgb: [255, 128, 190], name: "pink" },
	{ at: 100, rgb: [108, 214, 255], name: "cool" },
];

/** Colour of the lamp and how much of the dark room it lights up. Both inputs go from 0 to 100. */
export function lampLight(tone: number, brightness: number) {
	const next = Math.max(1, tones.findIndex(({ at }) => at >= tone));
	const [from, to] = [tones[next - 1], tones[next]];
	const part = clamp((tone - from.at) / (to.at - from.at), 0, 1);
	const rgb = from.rgb.map((channel, index) => Math.round(channel + (to.rgb[index] - channel) * part)) as Rgb;
	const glow = clamp(brightness, 0, 100) / 100;
	return { rgb, glow, shade: 0.72 * (1 - glow) };
}

export function describeLight(tone: number, brightness: number) {
	if (brightness === 0) return "Off";
	const strength = brightness > 66 ? "Bright" : brightness > 33 ? "Soft" : "Dim";
	const name = tone < 30 ? tones[0].name : tone > 70 ? tones[2].name : tones[1].name;
	return `${strength} and ${name}`;
}
