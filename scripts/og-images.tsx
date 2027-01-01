/**
 * Draws the link previews in public/og. Run it with `bun run og` after changing a title, a picture or this file.
 * Needs Edge or Chrome (or BROWSER with the path to one) and an internet connection for the fonts.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { StickerSprite } from "@/components/stickers/sticker-sprite";
import type { StickerKind } from "@/lib/stickers";

const root = path.resolve(import.meta.dir, "..");
const outDir = path.join(root, "public/og");
const browser = [process.env.BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((file) => file && existsSync(file));
if (!browser) throw new Error("No browser found. Set BROWSER to the path of Edge or Chrome.");

const file = (name: string) => pathToFileURL(path.join(root, "public", name)).href;
const sticker = (kind: StickerKind, size: number, x: number, y: number, turn: number) =>
	`<svg class="sticker" style="width:${size}px;height:${size}px;left:${x}px;top:${y}px;rotate:${turn}deg" viewBox="-5 -5 110 110"><use href="#sticker-front-${kind}"/></svg>`;
const print = (src: string, width: number, height: number, x: number, y: number, turn: number, position = "50% 50%") =>
	`<img class="print" src="${file(src)}" style="width:${width}px;height:${height}px;left:${x}px;top:${y}px;rotate:${turn}deg;object-position:${position}">`;
const screen = (src: string, width: number, ratio: number, x: number, y: number, turn: number) =>
	`<img class="screen" src="${file(src)}" style="width:${width}px;height:${Math.round(width / ratio)}px;left:${x}px;top:${y}px;rotate:${turn}deg">`;

const colors = { bone: "#f6ede3", yellow: "#ffcb2e", aqua: "#74ddd0", pink: "#ff93c4", red: "#e0261e", plum: "#5b2a55" };
const bars = `<div class="bars">${Object.values(colors).map((color) => `<i style="background:${color}"></i>`).join("")}</div>`;
const mat = (color: keyof typeof colors) => `<div class="mat" style="background:${colors[color]}"></div>`;

const receiptLine = (left: string, right: string) => `<div><span>${left}</span><span>${right}</span></div>`;
const receipt = `<div class="receipt"><b>THEDANNICRAFT</b><hr>${receiptLine("1 x your idea", "tell me")}<hr>${receiptLine("From", "you")}${receiptLine("Person to talk to", "always there")}<hr><div class="total"><span>TOTAL</span><span>one good idea</span></div><s></s></div>`;

/** size: height of the headline in pixels. art: everything on the right side. */
type Preview = { name: string; title: string; size?: number; text: string; art: string };

const legal = (name: string, title: string, size = 84): Preview => ({ name, title, size, text: "Daniel Trui, TheDanniCraft", art: bars });
const caseStudy = (name: string, title: string, text: string, art: string, size = 84): Preview => ({ name, title, text, art, size });
const example = (name: string, title: string, color: keyof typeof colors, art = ""): Preview => ({
	name: `example-${name}`,
	title,
	size: 66,
	text: "Example page by TheDanniCraft",
	art: mat(color) + screen(`examples/previews/${name}-desktop.webp`, 800, 1.6, 738, 74, 2.5) + art,
});

const previews: Preview[] = [
	{ name: "home", title: "<em>Daniel</em><br>builds things<br>you want<br>to touch.", size: 72, text: "Websites, apps, games, bots and tools", art: `${bars}<img class="portrait" src="${file("daniel.webp")}">` },
	{
		name: "about",
		title: "<em>Hi, I'm Daniel.</em>",
		size: 104,
		text: "Software developer and founder of Clipify",
		art: mat("aqua") + print("off-air/dog.webp", 270, 270, 895, 28, 7, "50% 60%") + print("off-air/dog-hug.webp", 270, 300, 715, 296, -7, "50% 42%") + print("beach.webp", 320, 320, 840, 214, 3, "60% 30%") + sticker("shades", 128, 1052, 470, 10),
	},
	{
		name: "work",
		title: "<em>Things</em> I built.",
		size: 104,
		text: "Web apps, bots, games and plugins to try out",
		art: mat("pink") + screen("projects/monsterbattle.png", 430, 1.6, 806, 32, 5) + screen("projects/cs2-companion.png", 470, 1.9, 704, 190, -4) + screen("projects/clipify.png", 520, 1.905, 744, 330, 3) + sticker("robot", 126, 1062, 486, 9),
	},
	{ name: "contact", title: "<em>What can I build</em> for you?", size: 92, text: "Tell me about your idea", art: mat("yellow") + receipt + sticker("idea", 138, 1040, 446, 9) },
	legal("imprint", "Imprint"),
	legal("privacy", "Privacy policy"),
	legal("cookies", "Storage and cookies", 76),
	legal("privacy-requests", "Privacy requests"),
	caseStudy("clipify", "<em>Clipify</em>", "Plays a streamer's own Twitch clips during breaks", mat("pink") + screen("projects/clipify.png", 860, 1.905, 726, 106, 2.5) + sticker("play", 132, 700, 452, -9), 118),
	caseStudy("cs2-companion", "<em>CS2 Companion</em>", "Your live Counter-Strike 2 match on a Stream Deck", mat("yellow") + screen("projects/cs2-companion.png", 900, 2, 726, 106, 2.5) + sticker("deck", 132, 700, 462, -9), 84),
	caseStudy("payload-bay", "<em>Payload Bay</em>", "Keeps every webhook, even when your app is offline", mat("aqua") + screen("projects/payload-bay-social.png", 860, 1.905, 726, 106, 2.5) + sticker("works", 138, 700, 452, -9), 104),
	caseStudy("activity-log", "<em>Activity<br>Log</em>", "Keeps your GitHub profile up to date on its own", mat("plum") + screen("projects/activity-log-icon.png", 440, 1, 716, 92, 3), 108),
	caseStudy("widgetbee", "<em>Widgetbee</em>", "Little widgets for your GitHub profile", mat("aqua") + screen("projects/widgetbee.png", 860, 1.905, 726, 106, 2.5) + sticker("star", 132, 700, 452, -9), 82),
	caseStudy("globaldiscord", "<em>Global<br>Discord</em>", "One chat across many Discord servers", `${mat("pink")}<div class="tile"><img src="${file("projects/globaldiscord.png")}"></div>`, 108),
	example("restaurant", "A website for <em>an evening restaurant</em>", "red"),
	example("craft", "A website for <em>a joinery workshop</em>", "yellow"),
	example("sales", "A website for <em>a parts supplier</em>", "aqua"),
	example("studio", "A website for <em>a hair studio</em>", "pink"),
];

const sprite = renderToStaticMarkup(<StickerSprite />).replace(/href="\/(?=[a-z])/g, `href="${pathToFileURL(path.join(root, "public")).href}/`);
const page = ({ title, size = 84, text, art }: Preview) => `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,100..900&family=Hanken+Grotesk:wght@400..800&family=IBM+Plex+Mono:wght@500;600&display=block">
<style>
:root{--ink:#140c13;--font-display:Anybody;${Object.entries(colors).map(([name, value]) => `--${name}:${value}`).join(";")}}
*{box-sizing:border-box;margin:0}body{position:relative;width:1200px;height:630px;overflow:hidden;background:var(--ink);color:var(--bone);font-family:"Hanken Grotesk"}
main{position:absolute;inset:0;overflow:hidden}
h1{position:absolute;left:64px;top:60px;width:600px;font:800 ${size}px/.98 Anybody;font-stretch:112%;letter-spacing:-.03em;text-wrap:balance}h1 em{font-style:normal;color:var(--yellow)}
p{position:absolute;left:66px;bottom:58px;width:560px;font-size:30px;font-weight:600;line-height:1.3;text-wrap:balance}p b{display:block;margin-top:10px;color:var(--yellow);font-weight:700}
.bars,.mat{position:absolute;left:680px;right:0;top:0;bottom:0;display:flex}.bars i{flex:1}
.portrait{position:absolute;right:-6px;bottom:0;height:560px}
.print,.screen,.tile{position:absolute;object-fit:cover;box-shadow:0 22px 44px -12px rgb(20 12 19/.55)}
.print{border:12px solid #fffaf3;border-radius:8px}.screen{border-radius:18px;object-position:left top}
.tile{left:742px;top:118px;width:394px;height:394px;border-radius:80px;background:#dfe3ff;display:grid;place-items:center;rotate:3deg}.tile img{width:270px}
.sticker{position:absolute;overflow:visible;filter:drop-shadow(0 6px 8px rgb(20 12 19/.35))}
.receipt{position:absolute;left:742px;top:-14px;width:396px;height:600px;padding:58px 30px 0;rotate:2.5deg;background:var(--bone);color:var(--ink);font:500 18px/2 "IBM Plex Mono";filter:drop-shadow(0 18px 22px rgb(20 12 19/.35));clip-path:polygon(0 0,100% 0,100% 100%,${Array.from({ length: 23 }, (_, index) => `${100 - ((index + 1) * 100) / 24}% ${index % 2 ? "100%" : "98%"}`).join(",")},0 100%)}
.receipt b{display:block;text-align:center;font:800 31px/1.2 Anybody;font-stretch:125%}.receipt div{display:flex;justify-content:space-between}.receipt hr{margin:20px 0;border:0;border-top:3px dashed #a99da3}.receipt .total{font-weight:600;font-size:25px}
.receipt s{display:block;height:74px;width:250px;margin-top:22px;background:repeating-linear-gradient(90deg,var(--ink) 0 4px,transparent 4px 7px,var(--ink) 7px 9px,transparent 9px 14px)}
</style><div style="position:absolute;width:0;height:0;overflow:hidden">${sprite}</div>
<main>${art}<h1>${title}</h1><p>${text}<b>thedannicraft.de</b></p></main>`;

mkdirSync(outDir, { recursive: true });
const work = mkdtempSync(path.join(tmpdir(), "og-"));
const wanted = process.argv.slice(2);
for (const preview of previews.filter(({ name }) => wanted.length === 0 || wanted.includes(name))) {
	const html = path.join(work, `${preview.name}.html`);
	const shot = path.join(work, `${preview.name}.png`);
	writeFileSync(html, page(preview));
	// The window is taller than the picture, because the browser takes some of its height for itself.
	spawnSync(browser, ["--headless=new", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=2", "--window-size=1200,800", "--virtual-time-budget=8000", `--user-data-dir=${path.join(work, "profile")}`, `--screenshot=${shot}`, pathToFileURL(html).href], { stdio: "ignore" });
	const { size } = await sharp(shot).extract({ left: 0, top: 0, width: 2400, height: 1260 }).resize(1200, 630).jpeg({ quality: 88, chromaSubsampling: "4:4:4", mozjpeg: true }).toFile(path.join(outDir, `${preview.name}.jpg`));
	console.log(`${preview.name}.jpg ${Math.round(size / 1024)} kB`);
}
rmSync(work, { recursive: true, force: true });
