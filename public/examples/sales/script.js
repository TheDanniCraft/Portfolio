(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const KIND = {
    bearing: ["Bearings", "Deep groove ball bearing", "bearing", "sealed"], seal: ["Shaft seals", "Rotary shaft seal", "seal", "seal"], oring: ["O-rings", "O-ring", "oring", "oring"],
    collar: ["Collars", "Clamping collar", "collar", "collar"], gear: ["Gears", "Spur gear", "gear", "gear"], bush: ["Bushings", "Flanged bushing", "bush", "bush"],
    spring: ["Springs", "Compression spring", "spring", "spring"], nut: ["Nuts", "Hex nut", "nut", "nut"], washer: ["Washers", "Flat washer", "washer", "washer"],
  };
  // kind, code, size text, outer size in mm, material, stock
  const P = `bearing|625-2RS|5 x 16 x 5 mm|16|Bearing steel|310
bearing|6000-2RS|10 x 26 x 8 mm|26|Bearing steel|184
bearing|6200-2RS|10 x 30 x 9 mm|30|Bearing steel|96
bearing|6202-2RS|15 x 35 x 11 mm|35|Bearing steel|220
bearing|6004|20 x 42 x 12 mm|42|Bearing steel|75
bearing|6204-2RS|20 x 47 x 14 mm|47|Bearing steel|142
bearing|6205-2RS|25 x 52 x 15 mm|52|Bearing steel|168
bearing|6206|30 x 62 x 16 mm|62|Bearing steel|58
bearing|6207-2RS|35 x 72 x 17 mm|72|Bearing steel|34
seal|TS 12-22-7|12 x 22 x 7 mm|22|NBR rubber|130
seal|TS 20-35-7|20 x 35 x 7 mm|35|NBR rubber|88
seal|TS 25-47-7|25 x 47 x 7 mm|47|NBR rubber|64
seal|TS 30-52-7|30 x 52 x 7 mm|52|FKM rubber|40
seal|TS 35-62-7|35 x 62 x 7 mm|62|NBR rubber|51
oring|OR 12-2|12 x 2 mm|16|NBR rubber|900
oring|OR 20-3|20 x 3 mm|26|NBR rubber|640
oring|OR 24-3|24 x 3 mm|30|FKM rubber|410
oring|OR 40-4|40 x 4 mm|48|NBR rubber|275
oring|OR 44-4|44 x 4 mm|52|NBR rubber|230
oring|OR 60-5|60 x 5 mm|70|FKM rubber|120
collar|CC 10|10 mm shaft, 24 mm outside|24|Black steel|85
collar|CC 15|15 mm shaft, 34 mm outside|34|Black steel|70
collar|CC 20|20 mm shaft, 40 mm outside|40|Black steel|92
collar|CC 25|25 mm shaft, 45 mm outside|45|Black steel|61
collar|CC 30|30 mm shaft, 54 mm outside|54|Black steel|38
gear|SG 1-24|Module 1, 24 teeth|26|Carbon steel|44
gear|SG 1.5-24|Module 1.5, 24 teeth|39|Carbon steel|36
gear|SG 2-24|Module 2, 24 teeth|52|Carbon steel|29
gear|SG 2.5-24|Module 2.5, 24 teeth|65|Carbon steel|17
bush|FB 10-15|10 mm shaft, 20 mm flange|20|Bronze|160
bush|FB 16-22|16 mm shaft, 28 mm flange|28|Bronze|115
bush|FB 25-32|25 mm shaft, 40 mm flange|40|Bronze|72
bush|FB 35-45|35 mm shaft, 55 mm flange|55|Bronze|25
spring|CS 16-40|16 mm wide, 40 mm long|16|Spring steel|350
spring|CS 25-50|25 mm wide, 50 mm long|25|Spring steel|190
spring|CS 32-60|32 mm wide, 60 mm long|32|Spring steel|140
spring|CS 50-90|50 mm wide, 90 mm long|50|Spring steel|46
nut|M8|13 mm spanner|13|Zinc-plated steel|4200
nut|M12|18 mm spanner|18|Zinc-plated steel|2600
nut|M16|24 mm spanner|24|Zinc-plated steel|1500
nut|M20|30 mm spanner|30|Zinc-plated steel|740
nut|M24|36 mm spanner|36|Zinc-plated steel|420
washer|W 10|10.5 x 20 x 2 mm|20|Zinc-plated steel|5000
washer|W 16|17 x 30 x 3 mm|30|Zinc-plated steel|2100
washer|W 24|25 x 44 x 4 mm|44|Zinc-plated steel|880
washer|W 30|31 x 56 x 4 mm|56|Zinc-plated steel|310`.split("\n").map((l) => { const [k, c, d, o, m, s] = l.split("|"); return { k, c, d, o: +o, m, s: +s }; }).sort((a, b) => a.o - b.o);
  const top = (p) => `img/top-${p.k === "bearing" && p.c.includes("RS") ? "sealed" : KIND[p.k][2]}.webp`;
  const thumb = (p) => `img/v-${KIND[p.k][2]}.webp`;
  const by = (c) => P.find((p) => p.c === c);
  const plural = (n, w) => `${n.toLocaleString("en-GB")} ${w}${n === 1 ? "" : "s"}`;

  /* ---------- quote list ---------- */
  const list = new Map();
  try { JSON.parse(sessionStorage.getItem("tolmark") || "[]").forEach(([c, n]) => by(c) && list.set(c, n)); } catch {}
  const addBtn = (p) => `<button type="button" class="add${list.has(p.c) ? " in" : ""}" data-add="${p.c}" aria-label="${list.has(p.c) ? `${p.c} is on your list, add one more` : `Add ${p.c} to the quote list`}"></button>`;
  function sync(draw = true) {
    try { sessionStorage.setItem("tolmark", JSON.stringify([...list])); } catch {}
    $("#count").textContent = list.size;
    $$(".add[data-add]").forEach((b) => b.classList.toggle("in", list.has(b.dataset.add)));
    $("#qnote").textContent = list.size ? `${plural(list.size, "part")}, ${plural([...list.values()].reduce((a, b) => a + b, 0), "piece")}. Change the numbers, then tell us where to send the price.` : "Nothing on it yet. Measure a part at the top or pick one from the shelf.";
    if (draw) $("#qrows").innerHTML = list.size ? [...list].map(([c, n]) => { const p = by(c); return `<li data-c="${c}"><img src="${thumb(p)}" alt="" width="960" height="960"><div><b>${c}</b>${KIND[p.k][1]}, ${p.d}</div><div class="qty"><button type="button" data-s="-1" aria-label="One less ${c}">−</button><input type="number" min="1" max="9999" value="${n}" aria-label="Pieces of ${c}"><button type="button" data-s="1" aria-label="One more ${c}">+</button></div><button type="button" class="x" aria-label="Remove ${c}">×</button></li>`; }).join("") : `<li class="ghosted"><a href="#top">Measure a part</a></li>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]"); if (!b) return; const c = b.dataset.add;
    list.set(c, (list.get(c) || 0) + 1); sync(); const n = $("#count"); n.classList.remove("hit"); void n.offsetWidth; n.classList.add("hit");
    if (b.classList.contains("btn")) b.textContent = `${c} is on your list`;
  });
  $("#qrows").addEventListener("click", (e) => {
    const li = e.target.closest("li[data-c]"); if (!li) return; const c = li.dataset.c;
    if (e.target.closest(".x")) { list.delete(c); sync(); ($("#qrows button") || $("#qrows a")).focus(); }
    const s = e.target.closest("[data-s]"); if (s) { const i = $("input", li); i.value = Math.min(9999, Math.max(1, +i.value + +s.dataset.s)); list.set(c, +i.value); sync(false); }
  });
  $("#qrows").addEventListener("change", (e) => { const li = e.target.closest("li[data-c]"); if (li) { e.target.value = Math.min(9999, Math.max(1, Math.round(+e.target.value) || 1)); list.set(li.dataset.c, +e.target.value); sync(false); } });
  $("#qform").addEventListener("submit", (e) => {
    e.preventDefault(); const co = $("#co"), em = $("#em"), er = $("#err");
    const bad = !list.size ? ["Add at least one part first.", null] : !co.value.trim() ? ["Add your company name so we can address the quote.", co] : !/^\S+@\S+\.\S+$/.test(em.value) ? ["Check the email address. It should look like name@company.com.", em] : null;
    if (bad) { er.textContent = bad[0]; bad[1]?.focus(); return; }
    const d = document.createElement("div"); d.className = "done"; d.tabIndex = -1; const b = document.createElement("b"); b.textContent = `Ready for ${co.value.trim()}`;
    d.append(b, `${plural(list.size, "part")} would now go to our sales desk. This site is a concept, so nothing was sent.`);
    $("#qform").replaceWith(d); d.focus();
  });

  /* ---------- caliper ---------- */
  const tool = $("#tool"), sl = $("#slider"), part = $("#part"), pimg = $("#pimg"), MIN = 10, MAX = 72;
  const START = innerWidth < 860 ? 30 : 52, FIRST = START === 30 ? "6200-2RS" : "6205-2RS";
  let x = START, shown = null, raf = 0;
  $("#scale").setAttribute("viewBox", "0 0 160 16"); $("#scale").setAttribute("preserveAspectRatio", "none");
  { let h = ""; for (let i = 0; i <= 155; i++) { const l = i % 10 === 0 ? 5.4 : i % 5 === 0 ? 4 : 2.7; h += `<line x1="${i}" x2="${i}" y1="${15.7 - l}" y2="15.700"/>`; if (i % 10 === 0 && i) h += `<text x="${i}" y="9">${i}</text>`; } $("#scale").innerHTML = h; }
  const SEG = { a: "8,0 52,0 44,9 16,9", b: "54,2 54,47 45,42 45,11", c: "54,53 54,98 45,89 45,58", d: "8,100 52,100 44,91 16,91", e: "6,53 6,98 15,89 15,58", f: "6,2 6,47 15,42 15,11", g: "9,50 16,45 44,45 51,50 44,55 16,55" };
  const ON = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"];
  $("#lcd").innerHTML = [0, 1, 2, 3].map((i) => `<g transform="translate(${34 + i * 82 + (i > 1 ? 22 : 0)} 30) skewX(-5)">${Object.entries(SEG).map(([k, p]) => `<polygon data-k="${k}" points="${p}"/>`).join("")}</g>`).join("") + `<rect class="s" x="188" y="120" width="11" height="11"/><text x="394" y="130">mm</text>`;
  const cells = $$("#lcd g").map((g) => $$("polygon", g));
  function lcd(v) { const s = v.toFixed(2).padStart(5, " ").replace(".", ""); cells.forEach((c, i) => c.forEach((p) => p.setAttribute("class", s[i] !== " " && ON[+s[i]].includes(p.dataset.k) ? "s" : "off"))); }
  const near = (v) => P.reduce((a, p) => (Math.abs(p.o - v) < Math.abs(a.o - v) - 1e-6 ? p : a));
  let key = "";
  function place(v, held) {
    x = Math.max(MIN, Math.min(MAX, v)); tool.style.setProperty("--x", x.toFixed(3)); lcd(x);
    const p = shown && Math.abs(shown.o - x) < 0.9 && !held ? shown : fits(x);
    if (p !== shown) { shown = p; pimg.src = top(p); }
    const full = p.k === "nut" ? 2 / 1.732 : p.k === "spring" ? 2 / 1.95 : 1; // nuts are measured across the flats
    part.style.setProperty("--w", (p.o * full * 1.6).toFixed(2)); part.style.setProperty("--py", Math.max(16, Math.min(33, p.o / 2 + 5)).toFixed(1)); 
    const size = Math.round(p.o), k = size + "";
    sl.setAttribute("aria-valuenow", x.toFixed(1)); sl.setAttribute("aria-valuetext", `${x.toFixed(1)} millimetres, closest part ${p.c}`);
    if (k !== key) { key = k; const m = P.filter((q) => Math.abs(q.o - size) <= 1).sort((a, b) => (b === p) - (a === p) || Math.abs(a.o - size) - Math.abs(b.o - size)); const n = innerWidth < 860 ? 2 : innerHeight < 800 ? 2 : 4;
      $("#fh").textContent = `${plural(m.length, "part")} around ${size} mm`;
      $("#flist").innerHTML = m.slice(0, n).map((q) => `<li><img src="${thumb(q)}" alt="" width="960" height="960"><div><b>${q.c}</b><small>${KIND[q.k][1].replace("Deep groove b", "B")}, ${q.k === "gear" || q.k === "collar" || q.k === "bush" || q.k === "spring" || q.k === "nut" ? q.o + " mm" : q.d}</small></div>${addBtn(q)}</li>`).join("");
      $("#fmore").textContent = m.length > n ? `Show all ${m.length} in the full list` : "Show in the full list"; }
  }
  // biggest part that still fits between the jaws, so nothing overlaps while you drag
  function fits(v) { const f = P.filter((p) => p.o <= v + 0.35); const o = Math.max(...f.map((p) => p.o)); const c = f.filter((p) => p.o === o); return c.find((p) => p === shown) || c[Math.floor(o) % c.length] || P.find((p) => p.o === 13); }
  function glide(to, ms = 420) {
    cancelAnimationFrame(raf); if (calm) return place(to); const a = x, t0 = performance.now();
    const f = (t) => { const u = Math.min(1, (t - t0) / ms), k = 1 - Math.pow(1 - u, 4); place(a + (to - a) * k, true); if (u < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
  }
  const mm = () => sl.querySelector("img").getBoundingClientRect().width / 92.86;
  let g = null;
  sl.addEventListener("pointerdown", (e) => { cancelAnimationFrame(raf); clearTimeout(intro); g = { x: e.clientX, v: x, m: mm() }; sl.setPointerCapture(e.pointerId); sl.classList.add("on"); });
  sl.addEventListener("pointermove", (e) => { if (g) place(g.v + (e.clientX - g.x) / g.m, true); });
  const drop = () => { if (!g) return; g = null; sl.classList.remove("on"); $(".grip").style.opacity = 0; glide(near(x).o); };
  sl.addEventListener("pointerup", drop); sl.addEventListener("pointercancel", drop);
  const sizes = [...new Set(P.map((p) => p.o))].sort((a, b) => a - b);
  sl.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 4, PageDown: -4 }[e.key]; let i = sizes.indexOf(near(x).o);
    if (e.key === "Home") i = 0; else if (e.key === "End") i = sizes.length - 1; else if (d) i = Math.max(0, Math.min(sizes.length - 1, i + d)); else return;
    e.preventDefault(); clearTimeout(intro); glide(sizes[i], 260);
  });
  $("#fmore").addEventListener("click", () => { f.lo = Math.max(MIN, Math.round(x) - 1); f.hi = Math.min(MAX, Math.round(x) + 1); f.k = null; f.q = ""; f.m = ""; ctrl(); draw(); });
  let intro = 0;

  /* ---------- shelf ---------- */
  const f = { k: null, q: "", m: "", lo: MIN, hi: MAX, all: false };
  $("#kinds").innerHTML = Object.entries(KIND).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="false"><img src="img/v-${v[2]}.webp" alt="" loading="lazy" width="960" height="960">${v[0]}</button>`).join("");
  $("#mat").innerHTML = `<option value="">Any material</option>` + [...new Set(P.map((p) => p.m))].sort().map((m) => `<option>${m}</option>`).join("");
  function ctrl() {
    $("#lo").value = f.lo; $("#hi").value = f.hi; $("#q").value = f.q; $("#mat").value = f.m;
    $$("#kinds button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === f.k));
    const t = $(".two"), pc = (v) => 1.5 + ((v - MIN) / (MAX - MIN)) * 97 + "%"; t.style.setProperty("--a", pc(f.lo)); t.style.setProperty("--b", pc(f.hi));
    $("#rl").textContent = `Outer size, ${f.lo} to ${f.hi} mm`;
  }
  function draw() {
    const q = f.q.toLowerCase().replace(/[×*]/g, "x").replace(/\s+/g, "");
    const m = P.filter((p) => (!f.k || p.k === f.k) && (!f.m || p.m === f.m) && p.o >= f.lo && p.o <= f.hi && (!q || (p.c + "|" + p.d + "|" + KIND[p.k][1] + "|" + KIND[p.k][0]).toLowerCase().replace(/\s+/g, "").includes(q)));
    const n = f.all ? m.length : 8;
    $("#n").textContent = m.length === P.length ? `All ${P.length} parts` : plural(m.length, "part") + (m.length === 1 ? " fits" : " fit");
    $("#rows").innerHTML = m.length ? m.slice(0, n).map((p) => `<li><img src="${thumb(p)}" alt="" loading="lazy" width="960" height="960"><b>${p.c}</b><span>${KIND[p.k][1]}</span><span>${p.d}</span><span>${p.m}</span><span>${p.s.toLocaleString("en-GB")} in stock</span>${addBtn(p)}</li>`).join("") : `<li class="none">Nothing on the shelf matches all of that. Widen the size range, or call 555 0186 and we’ll look for it elsewhere.</li>`;
    $("#all").hidden = m.length <= 8; $("#all").textContent = f.all ? "Show fewer" : `Show all ${m.length}`;
  }
  $("#kinds").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { f.k = f.k === b.dataset.k ? null : b.dataset.k; ctrl(); draw(); } });
  $("#q").addEventListener("input", (e) => { f.q = e.target.value; draw(); });
  $("#mat").addEventListener("change", (e) => { f.m = e.target.value; draw(); });
  $("#lo").addEventListener("input", (e) => { f.lo = Math.min(+e.target.value, f.hi - 1); ctrl(); draw(); });
  $("#hi").addEventListener("input", (e) => { f.hi = Math.max(+e.target.value, f.lo + 1); ctrl(); draw(); });
  $("#reset").addEventListener("click", () => { Object.assign(f, { k: null, q: "", m: "", lo: MIN, hi: MAX, all: false }); ctrl(); draw(); });
  $("#all").addEventListener("click", () => { f.all = !f.all; draw(); });

  /* ---------- code reader ---------- */
  const MEAN = { balls: ["6 is the family", "A deep groove ball bearing. Runs quietly, takes load from the side and a little from the front."], outer: ["2 is the weight class", "The light series. A 3 here would mean a thicker ring for heavier loads on the same shaft."], inner: ["05 is the shaft", "Multiply by five: this one fits a 25 mm shaft. It works for every code from 04 upwards."], seal: ["2RS is the protection", "A rubber seal on both sides. It keeps grease in and dust out, so you never have to oil it."] };
  const layers = $$("#blow img");
  function mean(k) { $("#means").innerHTML = `<b>${MEAN[k][0]}</b>${MEAN[k][1]}`; $$("#stamp button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === k)); layers.forEach((i) => i.classList.toggle("dim", i.dataset.l !== k)); }
  $("#stamp").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) mean(b.dataset.k); });
  const blow = $("#blow");
  function spread() {
    const r = blow.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) return;
    const u = calm ? 1 : Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * 0.5 + r.height * 0.55))), k = 0.24 + 0.76 * u * u * (3 - 2 * u);
    for (const i of layers) { const d = +i.dataset.x * k; i.style.transform = `translate(${(d * 24.7).toFixed(2)}%,${(d * -14.1).toFixed(2)}%)`; }
  }
  addEventListener("scroll", spread, { passive: true }); addEventListener("resize", spread);

  /* ---------- today's van ---------- */
  {
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60, wk = d.getDay() > 0 && d.getDay() < 6, A = 7, B = 17, pc = (t) => ((t - A) / (B - A)) * 100;
    $(".track").style.setProperty("--cut", pc(16) + "%");
    $("#day").insertAdjacentHTML("beforeend", [[7, "7:00 counter opens"], [12, "12:00"], [16, "16:00 last orders"], [17, "17:00 van"]].map(([t, l]) => `<s style="left:${pc(t)}%">${l}</s>`).join("") + (wk && h >= A && h <= B ? `<em style="left:${pc(h)}%" data-t="Now, ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}"></em>` : ""));
    if (wk && h < 7) $("#vp").textContent = "Order by four today and your parts leave this afternoon.";
    else if (wk && h < 16) { const m = Math.floor((16 - h) * 60 + 0.01); $("#vp").textContent = `You have ${m >= 60 ? plural(Math.floor(m / 60), "hour") + " and " : ""}${plural(m % 60, "minute")} left to get on today’s van.`; }
    else $("#vp").textContent = `Today’s van has gone. Order now and your parts leave ${d.getDay() === 5 || d.getDay() === 6 ? "on Monday" : d.getDay() === 0 ? "tomorrow" : "tomorrow"} at five.`;
  }

  shown = by(FIRST); sync(); ctrl(); draw(); mean("balls"); spread(); place(START);
  if (!calm) { place(START + 19, true); shown = by(FIRST); pimg.src = top(shown); part.style.setProperty("--w", START * 1.6); intro = setTimeout(() => { const s = shown; const a = x, t0 = performance.now(); const go = (t) => { const u = Math.min(1, (t - t0) / 900), k = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, v = a + (START - a) * k; x = v; tool.style.setProperty("--x", v); lcd(v); if (u < 1) raf = requestAnimationFrame(go); else { key = ""; shown = s; place(START); } }; raf = requestAnimationFrame(go); }, 450); }
})();
