import { startTask } from "@/lib/animation-loop";
import { pickWeighted, type WeightedColor } from "@/lib/sticker-confetti";
import styles from "./stickers.module.css";

const between = (min: number, max: number) => min + Math.random() * (max - min);
/** Paper falls slowly, in pixels per second. */
const fallSpeed = 150;

/** Small strips of paper come out below the machine while the sticker goes in on top. One canvas, gone when the last strip is. */
export function dropConfetti(machine: DOMRect, colors: WeightedColor[], seconds: number) {
	if (!colors.length) return;
	const spread = 36;
	const width = machine.width + spread * 2;
	const top = machine.bottom - 8;
	const height = window.innerHeight - top;
	const density = Math.min(2, window.devicePixelRatio);
	const canvas = document.createElement("canvas");
	canvas.className = styles.confetti;
	canvas.width = width * density;
	canvas.height = height * density;
	Object.assign(canvas.style, { left: `${machine.left - spread}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
	document.body.append(canvas);
	const context = canvas.getContext("2d")!;

	const strips = Array.from({ length: window.innerWidth < 768 ? 34 : 48 }, () => ({
		color: pickWeighted(colors, Math.random()),
		wait: between(0, seconds),
		x: spread + between(0.14, 0.86) * machine.width,
		y: -4,
		speed: between(0, 30),
		drift: between(-26, 26),
		angle: between(-0.4, 0.4),
		spin: between(-7, 7),
		flip: between(0, 6),
		long: between(5, 9),
		wide: between(2.5, 4),
	}));

	startTask((passed) => {
		context.setTransform(density, 0, 0, density, 0, 0);
		context.clearRect(0, 0, width, height);
		let isFalling = false;
		for (const strip of strips) {
			strip.wait -= passed;
			if (strip.wait > 0) isFalling = true;
			if (strip.wait > 0 || strip.y > height + 8) continue;
			isFalling = true;
			strip.speed += (fallSpeed - strip.speed) * 4 * passed;
			strip.y += strip.speed * passed;
			strip.x += strip.drift * passed;
			strip.angle += strip.spin * passed;
			strip.flip += 9 * passed;
			context.setTransform(density, 0, 0, density, strip.x * density, strip.y * density);
			context.rotate(strip.angle);
			context.scale(0.35 + 0.65 * Math.abs(Math.cos(strip.flip)), 1);
			context.fillStyle = strip.color;
			context.fillRect(-strip.wide / 2, -strip.long / 2, strip.wide, strip.long);
		}
		if (!isFalling || !canvas.isConnected) canvas.remove();
		return isFalling && canvas.isConnected;
	});
}
