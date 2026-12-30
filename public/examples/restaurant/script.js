(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* The evening: five renders of one table, cross-faded by the slider. */
const at = [0, 90, 180, 255, 330];
const flame = [8.2, 11.2, 15, 23, 34], flameM = [15, 17.4, 20.4, 25.6, 31.5];
const say = ["Doors open. Bread, olives, the first glass.", "First plates. Burrata, black figs, basil.", "Mains. Duck, squash, blackberries.", "Something sweet. A whole pear in red wine.", "Last glass. The candle decides the rest."];
const frames = $$(".f"), time = $("#time"), clock = $("#clock"), what = $("#what"), scene = $(".scene"), stops = $$(".stops button");
stops.forEach(b => b.style.setProperty("--x", b.dataset.t / 330));
const fmt = m => { m = Math.round(m / 5) * 5 + 1080; const h = Math.floor(m / 60) - 12, n = m % 60; return h + (n ? "." + String(n).padStart(2, "0") : "") + " pm"; };
function draw(m) {
  let i = 0; while (i < 3 && m >= at[i + 1]) i++;
  let k = (m - at[i]) / (at[i + 1] - at[i]); const e = Math.min(1, Math.max(0, (k - .15) / .7)), s = e * e * (3 - 2 * e);
  frames.forEach((f, j) => { f.style.opacity = j === i ? 1 : j === i + 1 ? s : 0; f.style.zIndex = j === i + 1 ? 1 : 0; });
  scene.style.setProperty("--fy", flame[i] + (flame[i + 1] - flame[i]) * s + "%");
  scene.style.setProperty("--fym", flameM[i] + (flameM[i + 1] - flameM[i]) * s + "%");
  const n = k > .5 ? i + 1 : i;
  clock.textContent = fmt(m); if (what.textContent !== say[n]) what.textContent = say[n];
  stops.forEach((b, j) => b.classList.toggle("is", j === n));
  time.style.setProperty("--p", m / 3.3 + "%"); time.setAttribute("aria-valuetext", fmt(m) + ", " + say[n]);
}
let run = 0;
function glide(to, ms = 1100) {
  cancelAnimationFrame(run); const a = +time.value, t0 = performance.now();
  if (calm) { time.value = to; return draw(to); }
  (function f(now) { const x = Math.min(1, Math.max(0, (now - t0) / ms)), v = a + (to - a) * (1 - Math.pow(1 - x, 3)); time.value = v; draw(v); if (x < 1) run = requestAnimationFrame(f); })(t0);
}
time.addEventListener("input", () => { cancelAnimationFrame(run); draw(+time.value); });
stops.forEach(b => b.addEventListener("click", () => glide(+b.dataset.t)));
draw(90);
/* Once, on arrival: dusk turns into the first plates. */
if (!calm && scrollY < 50) { const two = frames.slice(0, 2).map(f => $("img", f).decode()); Promise.all(two).then(() => { if (+time.value === 90 && !document.hidden) { time.value = 0; draw(0); glide(90, 1900); } }).catch(() => {}); }

/* Plates turn a little while you scroll. */
const plates = $$(".plate img");
if (!calm) { let q = 0; const turn = () => { q = 0; plates.forEach((p, i) => { const r = p.parentNode.getBoundingClientRect(); if (r.bottom > -99 && r.top < innerHeight + 99) p.style.setProperty("--r", ((r.top + r.height / 2) / innerHeight - .5) * (i % 2 ? -34 : 34) + "deg"); }); }; addEventListener("scroll", () => q || (q = requestAnimationFrame(turn)), { passive: true }); turn(); }

/* The room */
const T = [
  { id: 1, n: "window table 1", x: 21, y: 17.5, s: 2 }, { id: 2, n: "window table 2", x: 21, y: 48.5, s: 2 }, { id: 3, n: "window table 3", x: 21, y: 79.5, s: 2 },
  { id: 4, n: "long table by the wall", x: 50, y: 17.5, s: 4 }, { id: 5, n: "table under the lamp", x: 50, y: 48.5, s: 4 }, { id: 6, n: "quiet corner", x: 88, y: 86, s: 2 }, { id: 7, n: "kitchen counter", x: 79, y: 36, s: 6 }];
const art = t => {
  const ch = (x, y) => `<rect x="${x - 13}" y="${y - 11}" width="26" height="22" rx="7" fill="#c78a55" stroke="#2c0c08" stroke-width="2"/>`;
  const pl = (x, y) => `<circle cx="${x}" cy="${y}" r="11.5" fill="#f4e3cc" stroke="#7a3b22" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#d9bfa2"/>`;
  const fl = (x, y) => `<circle class="ha" cx="${x}" cy="${y}" r="70" fill="url(#ha)"/><circle cx="${x}" cy="${y}" r="5" fill="#c9983f"/><path class="fl" d="M${x} ${y - 17}c3 6 6.500 9 6.500 14a6.500 6.500 0 0 1-13 0c0-5 3.500-8 6.500-14z" fill="#fff1b8" stroke="#ffb53e" stroke-width="2"/>`;
  const cl = (x, y, w, h) => `<rect x="${x + 3}" y="${y + 5}" width="${w}" height="${h}" fill="#000" opacity=".35"/><rect class="cl" x="${x}" y="${y}" width="${w}" height="${h}"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#5c0a0e" stroke-width="1" opacity=".7"/>`;
  if (t.s === 2) return [15, `<svg viewBox="0 0 90 120">${ch(45, 12)}${ch(45, 108)}${cl(15, 23, 60, 74)}${pl(45, 38)}${pl(45, 82)}${fl(45, 60)}</svg>`];
  if (t.s === 4) return [24, `<svg viewBox="0 0 144 120">${ch(47, 12)}${ch(97, 12)}${ch(47, 108)}${ch(97, 108)}${cl(16, 23, 112, 74)}${pl(47, 38)}${pl(97, 38)}${pl(47, 82)}${pl(97, 82)}${fl(72, 60)}</svg>`];
  let s = `<svg viewBox="0 0 72 400"><rect x="33" y="4" width="36" height="392" fill="#000" opacity=".35"/><rect class="cl" x="30" y="0" width="36" height="392"/>`;
  for (let i = 0; i < 6; i++) s += `<circle cx="13" cy="${36 + i * 64}" r="12" fill="#c78a55" stroke="#2c0c08" stroke-width="2"/>` + pl(46, 36 + i * 64);
  return [12, s + fl(48, 196) + "</svg>"];
};
$("#tables").innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><radialGradient id="ha"><stop stop-color="#ffd27a" stop-opacity=".85"/><stop offset=".4" stop-color="#ffa63c" stop-opacity=".3"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient></svg>` +
  T.map(t => { const [w, s] = art(t); return `<label class="t" style="left:${t.x}%;top:${t.y}%;width:${w}%"><input type="radio" name="table" value="${t.id}" aria-label="${t.n}, seats ${t.s}">${s}</label>`; }).join("");

const date = $("#date"), D = new Date(); D.setHours(12, 0, 0, 0);
for (let i = 0, c = 0; c < 12; i++) { const d = new Date(D); d.setDate(d.getDate() + i); if (d.getDay() === 1 || d.getDay() === 2) continue; c++; date.add(new Option((i === 0 ? "Tonight, " : i === 1 ? "Tomorrow, " : "") + d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }), d.getDate() + "-" + d.getDay())); }
const seg = (el, name, list, v) => el.innerHTML = list.map(x => `<label><input type="radio" name="${name}" value="${x}"${x == v ? " checked" : ""}><span>${x}</span></label>`).join("");
seg($("#guests"), "guests", [1, 2, 3, 4, 5, 6], 2);
const val = n => ($(`[name=${n}]:checked`) || {}).value;
function times() { const sun = date.value.endsWith("-0"), l = sun ? ["5.00", "5.30", "6.00", "6.30", "7.00"] : ["6.00", "6.30", "7.00", "7.30", "8.00"]; seg($("#arrive"), "arrive", l, l.includes(val("arrive")) ? val("arrive") : l[2]); }
function room(pick) {
  const day = parseInt(date.value), g = +val("guests"); let first = null;
  T.forEach(t => { const r = $(`[name=table][value="${t.id}"]`), gone = (day * 7 + t.id * 5) % 11 < 3; r.disabled = gone || t.s < g || (g < 3 && t.id === 4); if (r.disabled) r.checked = false; else if (!first || t.id === pick) first = r; });
  if (!val("table") && first) first.checked = true;
  sum();
}
function sum() { const t = T.find(t => t.id == val("table")), g = val("guests"), txt = date.selectedOptions[0].text; $("#done").hidden = true;
  $("#sum").textContent = t ? `${g} ${g == 1 ? "guest" : "guests"} at the ${t.n}, ${txt.replace(/^To/, "to")}, from ${val("arrive")} pm.` : `No table for ${g} that evening. Try another day or fewer guests.`; }
date.addEventListener("change", () => { times(); room(); });
$("#guests").addEventListener("change", () => room()); $("#arrive").addEventListener("change", sum); $("#tables").addEventListener("change", sum);
times(); room(5);

const check = (id, ok, msg) => { const i = $("#" + id), good = ok(i.value.trim()); i.setAttribute("aria-invalid", !good); i.setAttribute("aria-describedby", "e-" + id); $("#e-" + id).textContent = good ? "" : msg; return good; };
$("#ask").addEventListener("submit", e => { e.preventDefault();
  const a = check("name", v => v, "Enter the name for the table."), b = check("mail", v => /^\S+@\S+\.\S+$/.test(v), "Enter an email address, like you@example.com.");
  if (!a || !b) return $(a ? "#mail" : "#name").focus();
  if (!val("table")) return $("#date").focus();
  const d = $("#done"); d.innerHTML = "<strong></strong><p>This is a concept site, so nothing was sent and no table is held.</p>"; $("strong", d).textContent = "Your request is ready, " + $("#name").value.trim() + "."; d.hidden = false; d.focus(); });

/* Tonight */
const wd = new Date().getDay(); $$("tr[data-d]").forEach(r => r.classList.toggle("today", r.dataset.d.split(",").includes(String(wd))));
$("#tonight").textContent = wd === 0 ? "Open tonight until ten" : wd > 4 ? "Open tonight until one" : wd > 2 ? "Open tonight until midnight" : "Closed tonight, back on Wednesday";
})();
