import { coinsBetween, type Game, groundY, platformsBetween, runnerX } from "./jump-game";

const picture = { width: 320, height: 180 };

function drawCloud(brush: CanvasRenderingContext2D, x: number, y: number) {
	brush.beginPath();
	brush.arc(x, y, 10, 0, Math.PI * 2);
	brush.arc(x + 12, y - 4, 13, 0, Math.PI * 2);
	brush.arc(x + 27, y, 10, 0, Math.PI * 2);
	brush.fill();
}

function drawBox(brush: CanvasRenderingContext2D, colour: string, x: number, y: number, width: number, height: number, radius = 0) {
	brush.fillStyle = colour;
	brush.beginPath();
	brush.roundRect(x, y, width, height, radius);
	brush.fill();
}

function drawRunner(brush: CanvasRenderingContext2D, { y, speedY, isGrounded, isFalling, distance }: Game) {
	brush.save();
	brush.translate(runnerX, y);
	if (isFalling) brush.rotate((y - groundY) * 0.05);
	else if (!isGrounded) brush.rotate(Math.max(-0.2, Math.min(0.2, speedY / 1100)));
	const step = isGrounded ? Math.sin(distance / 4) * 3 : 2;
	drawBox(brush, "#7a2d9a", -10, 10 + Math.min(0, step), 8, 7, 2);
	drawBox(brush, "#7a2d9a", 3, 10 + Math.min(0, -step), 8, 7, 2);
	drawBox(brush, "#ff5a4e", -12, -13, 24, 25, 7);
	drawBox(brush, "#fff", -7, -6, 18, 10, 3);
	brush.fillStyle = "#222";
	for (const eye of [0.5, 7]) {
		brush.beginPath();
		brush.arc(eye, -1, 2.2, 0, Math.PI * 2);
		brush.fill();
	}
	brush.restore();
}

/** Paints one picture of the game. The scene is 320 x 180 and fills the canvas from the bottom, whatever its shape. */
export function drawGame(brush: CanvasRenderingContext2D, width: number, height: number, game: Game) {
	if (!width || !height) return;
	const scale = Math.max(width / picture.width, height / picture.height);
	const visibleWidth = width / scale;
	const top = picture.height - height / scale;
	// On a narrow screen the figure moves closer to the edge, so there is something to see ahead.
	const left = Math.max(0, Math.min(runnerX - visibleWidth * 0.28, picture.width - visibleWidth));
	brush.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);

	const sky = brush.createLinearGradient(0, 0, 0, 180);
	sky.addColorStop(0, "#4cc9ff");
	sky.addColorStop(1, "#c8f3ff");
	brush.fillStyle = sky;
	brush.fillRect(0, 0, 320, 180);

	brush.fillStyle = "rgb(255 255 255 / 0.9)";
	const drift = (game.distance * 0.18) % 160;
	for (let index = 0; index < 7; index++) drawCloud(brush, index * 80 - drift - 40, 26 + (index % 2) * 20);

	brush.fillStyle = "#7fd6a4";
	brush.beginPath();
	brush.moveTo(0, 180);
	for (let x = 0; x <= 320; x += 8) brush.lineTo(x, 122 + Math.sin((x + game.distance * 0.4) / 44) * 20);
	brush.lineTo(320, 180);
	brush.fill();

	for (const platform of platformsBetween(game.distance, game.distance + 320)) {
		const x = platform.x - game.distance;
		drawBox(brush, "#a8623a", x, groundY, platform.width, 70);
		for (let brick = 0; brick * 24 + 24 < platform.width; brick++) drawBox(brush, "#8a4d2c", x + 10 + brick * 24, 144 + (brick % 2) * 16, 14, 7);
		drawBox(brush, "#4fc45b", x, groundY, platform.width, 12);
	}

	for (const coin of coinsBetween(game.distance, game.distance + 330)) {
		if (game.taken.includes(coin.id)) continue;
		brush.beginPath();
		brush.ellipse(coin.x - game.distance, coin.y, 7 * Math.abs(Math.cos(game.distance / 26 + coin.id)) + 1, 8, 0, 0, Math.PI * 2);
		brush.fillStyle = "#ffcf33";
		brush.fill();
		brush.lineWidth = 2;
		brush.strokeStyle = "#e59a12";
		brush.stroke();
	}

	drawRunner(brush, game);
}
