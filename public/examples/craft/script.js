(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const fill = r => r.style.setProperty("--p", (r.value - r.min) / (r.max - r.min) * 100 + "%");
let wood = 0, age = 0, paint = () => {};
const whenIdle = f => (window.requestIdleCallback || (g => setTimeout(g, 300)))(f);

/* ---- the joint: 34 small renders from closed to open, number 27 is the one you see first ---- */
const J = $("#joint"), jr = $("#lift"), jo = $("#liftv"), jc = $("#jc"), jx = jc.getContext("2d"), LAST = 33, REST = 27;
let frames = null, step = REST, lift = REST / LAST, shown = lift, moving = 0;
function loadSteps() { if (frames) return; const tall = matchMedia("(max-width:699px)").matches; frames = Array.from({ length: LAST + 1 }, (_, i) => { const m = new Image(); m.decoding = "async"; m.onload = () => i === step && drawJoint(); m.src = `img/${tall ? "k" : "j"}${i}.webp`; return m; }); }
function drawJoint() {
  const m = frames && frames[step], ok = m && m.complete && m.naturalWidth; if (step !== REST && !ok) return;
  J.classList.toggle("has", step !== REST); if (step === REST) return;
  const k = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(J.clientWidth * k), h = Math.round(J.clientHeight * k); if (jc.width !== w || jc.height !== h) { jc.width = w; jc.height = h; }
  const z = Math.max(w / m.naturalWidth, h / m.naturalHeight), a = m.naturalWidth * z, b = m.naturalHeight * z; jx.clearRect(0, 0, w, h); jx.drawImage(m, (w - a) / 2, (h - b) / 2, a, b);
}
function setLift(v) {
  lift = Math.max(0, Math.min(1, v)); const s = Math.round((1 - lift) * 100), n = Math.round(lift * LAST); jr.value = s; fill(jr);
  const t = n === 0 ? "It fits" : n === LAST ? "Apart" : "Open"; if (jo.textContent !== t) jo.textContent = t; jr.setAttribute("aria-valuetext", s + " percent closed");
  if (calm) shown = lift; if (!moving && shown !== lift || calm) moving = requestAnimationFrame(follow);
}
/* the beam follows the slider softly, so a click on the far end doesn't make it jump */
function follow() {
  shown = Math.abs(lift - shown) < .004 ? lift : shown + (lift - shown) * .24; const n = Math.round(shown * LAST);
  if (n !== step) { step = n; loadSteps(); drawJoint(); }
  moving = shown === lift ? 0 : requestAnimationFrame(follow);
}
jr.addEventListener("input", () => setLift(1 - jr.value / 100)); setLift(lift);
addEventListener("load", () => { if (!(navigator.connection && navigator.connection.saveData)) whenIdle(loadSteps); });
new ResizeObserver(() => drawJoint()).observe(J);
{
  let y0 = null, v0;
  J.addEventListener("pointerdown", e => { if (e.pointerType === "touch") return; y0 = e.clientY; v0 = lift; J.setPointerCapture(e.pointerId); });
  J.addEventListener("pointermove", e => { if (y0 !== null) setLift(v0 + (y0 - e.clientY) / (J.clientHeight * .3)); });
  ["pointerup", "pointercancel"].forEach(n => J.addEventListener(n, () => { if (y0 === null) return; y0 = null; if (lift < .14) setLift(0); }));
}

/* ---- timber and time ---- */
const ar = $("#age"), names = ["Oak", "Walnut", "Ash", "Cherry"];
function timber() { paint(true); $("#planks").style.setProperty("--age", age); }
ar.addEventListener("input", () => { age = ar.value / 100; const y = Math.round(age * 10); $("#agev").textContent = y === 0 ? "new" : y === 1 ? "after a year" : `after ${y} years`; ar.setAttribute("aria-valuetext", $("#agev").textContent); fill(ar); timber(); });
const pick = v => { wood = +v; $(`[name=wood][value="${v}"]`).checked = true; $(`[name=wood2][value="${v}"]`).checked = true; timber(); piece(); };
$$("[name=wood],[name=wood2]").forEach(i => i.addEventListener("change", () => pick(i.value)));

/* ---- draw your piece ---- in metres, y up */
const B = (x, y, z, w, h, d, o = {}) => ({ c: [x, y, z], h: [w / 2, h / 2, d / 2], ...o });
const PIECES = {
  table({ l = 2, d = .9, h = .74 }) { const b = [], t = .034, n = Math.max(4, Math.round(d / .19)), bw = d / n; for (let i = 0; i < n; i++) b.push(B(0, h - t / 2, -d / 2 + bw * (i + .5), l, t, bw - .0012, { ax: 0, sd: 11 + i * 3.1 })); const lg = .075, ix = l / 2 - .16, iz = d / 2 - .12, rh = .085, ry = h - t - rh / 2; let s = 40;
    for (const x of [-ix, ix]) { for (const z of [-iz, iz]) b.push(B(x, (h - t) / 2, z, lg, h - t, lg, { ax: 1, sd: s++ })); b.push(B(x, ry, 0, .042, rh, 2 * iz + .17, { ax: 2, sd: s++ })); }
    for (const z of [-iz, iz]) b.push(B(0, ry - .0425, z, 2 * ix + .17, rh, .042, { ax: 0, sd: s++ })); return b; },
  bench({ l = 1.6, d = .38, h = .45 }) { const b = [], t = .045, x = l / 2 - .2; b.push(B(0, h - t / 2, -d / 4, l, t, d / 2 - .001, { ax: 0, sd: 4 }), B(0, h - t / 2, d / 4, l, t, d / 2 - .001, { ax: 0, sd: 7 })); for (const k of [-1, 1]) b.push(B(k * x, (h - t) / 2, 0, .045, h - t, d - .05, { ax: 1, sd: 20 + k })); b.push(B(0, h * .42, 0, 2 * x + .19, .09, .04, { ax: 0, sd: 31 }), B(0, h - t - .035, 0, 2 * x, .07, .035, { ax: 0, sd: 33 })); return b; },
  shelf({ l = 1.8, d = .32, h = 2.1 }) { const b = [], u = Math.max(2, Math.round(l / .72) + 1), n = Math.max(2, Math.round(h / .36)), t = .026; for (let i = 0; i < u; i++) b.push(B(-l / 2 + t / 2 + i * (l - t) / (u - 1), h / 2, 0, t, h, d, { ax: 1, sd: 5 + i * 2.3 })); const ys = []; for (let i = 0; i <= n; i++) { const y = .07 + i * (h - .07 - .06) / n; ys.push(y); b.push(B(0, y, .001, l + .05, t, d + .012, { ax: 0, sd: 21 + i * 1.9 })); }
    const cw = (l - t) / (u - 1), gap = ys[1] - ys[0]; let s = 3; for (let r = 1; r < n && b.length < 54; r += 1) { const c = (r * 2 + 1) % (u - 1); let x = -l / 2 + t + c * cw + .012; const m = r % 3 === 0 ? 2 : 5; for (let k = 0; k < m && b.length < 56; k++) { const w = .022 + .03 * ((s * 37 % 10) / 10), H = Math.min(gap - .06, .19 + .09 * ((s * 53 % 10) / 10)); s++; b.push(B(x + w / 2, ys[r] + t / 2 + H / 2, .02 - .03 * ((s * 17 % 10) / 10), w - .002, H, Math.min(d - .08, .2), { m: [1, 2, 2, 1, 4][s % 5] })); x += w; } } return b; },
  sideboard({ l = 1.8, d = .45, h = .72 }) { const b = [], t = .028, f = .15, n = Math.max(2, Math.round(l / .5)), ch = h - f; b.push(B(0, h - t / 2, 0, l, t, d, { ax: 0, sd: 6 }), B(0, f + t / 2, 0, l - 2 * t, t, d, { ax: 0, sd: 9 }), B(0, f + ch / 2, -d / 2 + .01, l - 2 * t, ch - 2 * t, .012, { ax: 0, sd: 13 })); for (const k of [-1, 1]) b.push(B(k * (l / 2 - t / 2), f + (ch - t) / 2, 0, t, ch - t, d, { ax: 1, sd: 15 + k })); const iw = l - 2 * t, dw = iw / n; for (let i = 0; i < n; i++) { const x = -iw / 2 + dw * (i + .5), y = f + ch / 2, H = ch - 2 * t - .005; b.push({ ...B(x, y, d / 2 - .018, dw - .004, H, .022, { ax: 1, sd: 41.3 + i * .021, or: [0, y, 0] }), nc: [x + (i % 2 ? -1 : 1) * (dw / 2), y + H * .18, d / 2], nh: [.022, .06, .05] }); } b.push(B(0, f + ch / 2, .0, iw, ch - 2 * t - .01, d - .1, { m: 3 }));
    for (const x of [-l / 2 + .16, l / 2 - .16]) { for (const z of [-d / 2 + .06, d / 2 - .06]) b.push(B(x, f / 2, z, .045, f, .045, { ax: 1, sd: 60 + x + z })); b.push(B(x, f - .03, 0, .03, .05, d - .06, { ax: 2, sd: 70 + x })); } return b; }
};
const K = { // ranges in cm: min, max, start
  table: { l: [120, 300, 200], d: [70, 110, 90], h: [70, 78, 74], base: 780, yaw: -.62, seat: "Seats" },
  shelf: { l: [80, 320, 180], d: [22, 42, 32], h: [80, 260, 210], base: 420, yaw: .5, seat: "Shelf length" },
  sideboard: { l: [90, 260, 180], d: [36, 56, 45], h: [55, 95, 72], base: 1150, yaw: .45, seat: "Doors" },
  bench: { l: [80, 260, 160], d: [30, 46, 38], h: [42, 48, 45], base: 260, yaw: -.55, seat: "Seats" } };
const rate = [5200, 9400, 4600, 7200], dens = [700, 640, 680, 580], S = $("#stage"), svg = $("#dims"), R = { l: $("#l"), d: $("#d"), h: $("#h") }, O = { l: $("#lo"), d: $("#do"), h: $("#ho") };
let kind = "table", yaw = K.table.yaw;

const cm = v => v >= 100 ? (v / 100).toFixed(2) + " m" : v + " cm";
function load() { for (const k in R) { const [a, b, v] = K[kind][k]; R[k].min = a; R[k].max = b; R[k].value = v; } yaw = K[kind].yaw; piece(); }
function piece() {
  const v = { l: +R.l.value, d: +R.d.value, h: +R.h.value }, m = { l: v.l / 100, d: v.d / 100, h: v.h / 100 }; for (const k in R) { O[k].textContent = cm(v[k]); fill(R[k]); R[k].setAttribute("aria-valuetext", cm(v[k])); }
  const b = PIECES[kind](m), vol = b.filter(x => !x.m).reduce((s, x) => s + 8 * x.h[0] * x.h[1] * x.h[2], 0), p = Math.round((K[kind].base + vol * rate[wood] * 1.9) / 10) * 10;
  $("#price").textContent = "€ " + p.toLocaleString("en-GB"); $("#kg").textContent = Math.round(vol * dens[wood]) + " kg"; $("#seatk").textContent = K[kind].seat;
  $("#seat").textContent = kind === "table" ? 2 * Math.floor((v.l - 30) / 58) + (v.d >= 80 ? 2 : 0) : kind === "bench" ? Math.floor(v.l / 50) : kind === "sideboard" ? Math.max(2, Math.round(m.l / .5)) : (m.l * (Math.max(2, Math.round(m.h / .36)) + 1)).toFixed(1) + " m";
  $("#wk").textContent = Math.round(6 + p / 900) + " weeks";
  $("#mine").textContent = `${{ table: "A table", shelf: "Shelving", sideboard: "A sideboard", bench: "A bench" }[kind]} in ${names[wood].toLowerCase()}, ${v.l} by ${v.d} cm and ${v.h} cm high, about € ${p.toLocaleString("en-GB")}.`;
  if (!$("#done").hidden) $("#done").hidden = true;
  boxes = cut(b); paint();
}

/* ---- a parallel projection of boards, drawn on a plain canvas with the plank images as material ---- */
const lo = b => b.c.map((v, i) => v - b.h[i]), hi = b => b.c.map((v, i) => v + b.h[i]);
/* where a board runs through another one, only the visible ends are kept */
function cut(list) {
  const src = list.map((b, i) => ({ ...b, id: i, a: lo(b), z: hi(b) })), out = [];
  for (const b of src) { const g = b.ax || 0, o = [0, 1, 2].filter(k => k !== g); let parts = [[b.a[g], b.z[g]]];
    for (const q of src) { if (q === b || !o.every(k => b.a[k] >= q.a[k] - 1e-4 && b.z[k] <= q.z[k] + 1e-4)) continue; if ([0, 1, 2].some(k => Math.min(b.z[k], q.z[k]) - Math.max(b.a[k], q.a[k]) < 2e-3)) continue; parts = parts.flatMap(([s, e]) => [[s, Math.min(e, q.a[g])], [Math.max(s, q.z[g]), e]].filter(p => p[1] - p[0] > 1e-3)); }
    for (const [s, e] of parts) { const a = [...b.a], z = [...b.z]; a[g] = s; z[g] = e; out.push({ ...b, a, z }); } }
  return out;
}
const SUN = [-.52, .78, .36], EL = { table: .42, bench: .40, sideboard: .34, shelf: .26 }, PAINT = { 1: "#1c3bb4", 2: "#e9eff0", 3: "#23262b", 4: "#c2492f" };
const planks = {}, tex = document.createElement("canvas"); let texKey = "", boxes = [], dirty = 0, seen = false;
tex.width = 1100; tex.height = 190;
const plank = n => planks[n] || (planks[n] = (() => { const m = new Image(); m.onload = () => { texKey = ""; paint(); }; m.src = `img/w${n}.webp`; return m; })());
function material() { const key = wood + "/" + age; if (key === texKey) return true; const n = plank(wood + "0"), o = age ? plank(wood + "1") : null; if (!n.complete || !n.naturalWidth) return false; const x = tex.getContext("2d"); x.globalAlpha = 1; x.drawImage(n, 0, 0, 1100, 190); if (o && o.complete && o.naturalWidth) { x.globalAlpha = age; x.drawImage(o, 0, 0, 1100, 190); } if (!o || o.complete) texKey = key; return true; }
const dc = $("#dc"), dx = dc.getContext("2d"), soft = document.createElement("canvas"), sx = soft.getContext("2d");
paint = () => { if (seen && !dirty) dirty = requestAnimationFrame(render); };
const hull = p => { p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = q => { const r = []; for (const v of q) { while (r.length > 1 && (r[r.length - 1][0] - r[r.length - 2][0]) * (v[1] - r[r.length - 2][1]) - (r[r.length - 1][1] - r[r.length - 2][1]) * (v[0] - r[r.length - 2][0]) <= 0) r.pop(); r.push(v); } r.pop(); return r; }; return half(p).concat(half([...p].reverse())); };
function render() {
  dirty = 0; const W = S.clientWidth, Hh = S.clientHeight, k = Math.min(devicePixelRatio || 1, 2); if (!W || !material()) return;
  if (dc.width !== Math.round(W * k) || dc.height !== Math.round(Hh * k)) { dc.width = Math.round(W * k); dc.height = Math.round(Hh * k); }
  const m = { l: R.l.value / 100, d: R.d.value / 100, h: R.h.value / 100 }, el = EL[kind], cy = Math.cos(yaw), sy = Math.sin(yaw), ce = Math.cos(el), se = Math.sin(el), v = [sy * ce, se, cy * ce];
  const raw = p => [p[0] * cy - p[2] * sy, p[0] * se * sy - p[1] * ce + p[2] * se * cy];
  const L = m.l / 2, Z = m.d / 2, g = .10 + Math.max(m.l, m.h) * .05, px = sy > 0 ? 1 : -1, pz = cy > 0 ? 1 : -1;
  /* fit the piece and its dimension lines into the stage */
  const ext = []; for (const x of [-L - g * 1.3, L + g * 1.3]) for (const z of [-Z - g * 1.3, Z + g * 1.3]) ext.push(raw([x, 0, z])); for (const x of [-L, L]) for (const z of [-Z, Z]) ext.push(raw([x, m.h, z]));
  const x0 = Math.min(...ext.map(p => p[0])), x1 = Math.max(...ext.map(p => p[0])), y0 = Math.min(...ext.map(p => p[1])), y1 = Math.max(...ext.map(p => p[1])), padX = W < 500 ? 26 : 50, padY = W < 500 ? 34 : 54, s = Math.min((W - 2 * padX) / (x1 - x0), (Hh - 2 * padY) / (y1 - y0), 520), ox = W / 2 - (x0 + x1) / 2 * s, oy = Hh / 2 - (y0 + y1) / 2 * s;
  const P = p => { const q = raw(p); return [q[0] * s + ox, q[1] * s + oy]; };
  dx.setTransform(k, 0, 0, k, 0, 0); dx.clearRect(0, 0, W, Hh);
  /* soft shadow: small canvas, enlarged */
  const f = 9; soft.width = Math.ceil(W / f); soft.height = Math.ceil(Hh / f); sx.setTransform(1 / f, 0, 0, 1 / f, 0, 0); sx.fillStyle = "#16296f";
  for (const b of boxes) { const c = []; for (const x of [b.a[0], b.z[0]]) for (const y of [b.a[1], b.z[1]]) for (const z of [b.a[2], b.z[2]]) c.push(P([x - SUN[0] * y / SUN[1], 0, z - SUN[2] * y / SUN[1]])); sx.beginPath(); hull(c).forEach((p, i) => i ? sx.lineTo(...p) : sx.moveTo(...p)); sx.fill(); }
  dx.imageSmoothingQuality = "high"; dx.globalAlpha = .15; for (const [a, b] of [[0, 0], [5, 3], [-5, 3], [0, -5]]) dx.drawImage(soft, a, b, soft.width * f, soft.height * f); dx.globalAlpha = 1;
  /* back to front */
  const n = boxes.length, deg = new Array(n).fill(0), next = boxes.map(() => []), e = 2e-4;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const A = boxes[i], B2 = boxes[j]; let ab = false, ba = false; for (let q = 0; q < 3; q++) { if (A.z[q] <= B2.a[q] + e) { if (v[q] > 0) ab = true; else ba = true; } else if (B2.z[q] <= A.a[q] + e) { if (v[q] > 0) ba = true; else ab = true; } } if (ab !== ba) { if (ab) { next[i].push(j); deg[j]++; } else { next[j].push(i); deg[i]++; } } }
  const done = new Array(n).fill(false); for (let c = 0; c < n; c++) { let i = -1; for (let j = 0; j < n; j++) if (!done[j] && (i < 0 || deg[j] < deg[i])) i = j; done[i] = true; next[i].forEach(j => deg[j]--); board(boxes[i]); }
  function board(b) { const G = b.ax || 0, dim = b.z.map((x, i) => x - b.a[i]);
    for (const N of [1, 0, 2]) { const side = N === 1 ? 1 : N === 0 ? px : pz, o = [...b.a]; if (side > 0) o[N] = b.z[N]; const ax2 = [0, 1, 2].filter(q => q !== N), u = ax2.includes(G) ? G : ax2[0], w = ax2.find(q => q !== u);
      const O = P(o), pu = [...o], pw = [...o]; pu[u] = b.z[u]; pw[w] = b.z[w]; const U2 = P(pu), V2 = P(pw); dx.setTransform((U2[0] - O[0]) * k, (U2[1] - O[1]) * k, (V2[0] - O[0]) * k, (V2[1] - O[1]) * k, O[0] * k, O[1] * k);
      if (b.m) { dx.fillStyle = PAINT[b.m]; dx.fillRect(0, 0, 1, 1); }
      else if (N === G) { const q = (b.id * 37) % 900; dx.drawImage(tex, q, 20, 60, 60, 0, 0, 1, 1); dx.fillStyle = "rgba(60,28,8,.22)"; dx.fillRect(0, 0, 1, 1); }
      else { const z = Math.max(.3, Math.min(1, s * k / 300)), sw = Math.min(1090, dim[u] * 420 * z), sh = Math.min(180, Math.max(10, dim[w] * 520 * z)); dx.drawImage(tex, (b.id * 233 + N * 71) % (1100 - sw), (b.id * 47 + N * 29) % (190 - sh), sw, sh, 0, 0, 1, 1); }
      let dark = N === 1 ? 0 : N === 0 ? (side < 0 ? .10 : .36) : (side > 0 ? .17 : .38);
      if (N === 1 && boxes.some(q => q.a[1] > b.z[1] - 1e-3 && q.a[1] - b.z[1] < .5 && q.z[0] - q.a[0] > .2 && q.a[0] < b.c[0] && q.z[0] > b.c[0] && q.a[2] < b.c[2] && q.z[2] > b.c[2])) dark = .26;
      if (dark) { dx.fillStyle = `rgba(42,18,22,${dark})`; dx.fillRect(0, 0, 1, 1); }
      /* the top throws a shade on whatever stands under it */
      if (N !== 1 && !b.m && boxes.some(q => Math.abs(q.a[1] - b.z[1]) < .1 && q.a[1] >= b.z[1] - 1e-3 && (side > 0 ? q.z[N] - b.z[N] : b.a[N] - q.a[N]) > .03 && q.a[0] < b.z[0] && q.z[0] > b.a[0] && q.a[2] < b.z[2] && q.z[2] > b.a[2])) { const r = Math.min(1, .24 / dim[1]), t = u === 1 ? dx.createLinearGradient(1, 0, 1 - r, 0) : dx.createLinearGradient(0, 1, 0, 1 - r); t.addColorStop(0, "rgba(36,14,20,.46)"); t.addColorStop(1, `rgba(36,14,20,${.46 * Math.max(0, 1 - dim[1] / .24)})`); dx.fillStyle = t; dx.fillRect(0, 0, 1, 1); }
      if (b.nh && N === 2 && pz > 0) { const r = [b.nc[u] - b.nh[u], b.nc[u] + b.nh[u]], q = [b.nc[w] - b.nh[w], b.nc[w] + b.nh[w]], c = (t, d) => Math.max(0, Math.min(1, (t - b.a[d]) / dim[d])); dx.fillStyle = "#1a1210"; dx.fillRect(c(r[0], u), c(q[0], w), c(r[1], u) - c(r[0], u), c(q[1], w) - c(q[0], w)); }
      dx.setTransform(k, 0, 0, k, 0, 0); dx.beginPath(); dx.moveTo(...O); dx.lineTo(...U2); dx.lineTo(U2[0] + V2[0] - O[0], U2[1] + V2[1] - O[1]); dx.lineTo(...V2); dx.closePath(); dx.lineWidth = .7; dx.strokeStyle = N === 1 ? "rgba(255,244,220,.30)" : "rgba(40,16,14,.30)"; dx.stroke(); } }
  /* dimension lines on the sides that face you */
  const line = (a, b, d, t) => { const A = P(a), B2 = P(b), A2 = P(a.map((x, i) => x + d[i])), C2 = P(b.map((x, i) => x + d[i])), tick = (p, q) => { const t2 = [q[0] - p[0], q[1] - p[1]]; return `M${p[0] + t2[0] * .25} ${p[1] + t2[1] * .25}L${p[0] + t2[0] * 1.12} ${p[1] + t2[1] * 1.12}`; }; return `<path d="${tick(A, A2)}${tick(B2, C2)}M${A2}L${C2}"/><text x="${(A2[0] + C2[0]) / 2}" y="${(A2[1] + C2[1]) / 2}">${t}</text>`; };
  svg.innerHTML = line([-L, 0, pz * Z], [L, 0, pz * Z], [0, 0, pz * g], cm(+R.l.value)) + line([px * L, 0, -Z], [px * L, 0, Z], [px * g, 0, 0], cm(+R.d.value)) + line([-px * L, 0, pz * Z], [-px * L, m.h, pz * Z], [-px * g, 0, 0], cm(+R.h.value));
  S.classList.add("has");
}
$$("[name=kind]").forEach(i => i.addEventListener("change", () => { kind = i.value; load(); })); Object.values(R).forEach(r => r.addEventListener("input", piece)); $("#set").addEventListener("submit", e => e.preventDefault());
load();
{
  const near = new IntersectionObserver(e => { if (e[0].isIntersecting) { near.disconnect(); seen = true; paint(); } }, { rootMargin: "700px" }); near.observe(S); new ResizeObserver(() => paint()).observe(S);
  let x0 = null, a0; S.addEventListener("pointerdown", e => { x0 = e.clientX; a0 = yaw; S.setPointerCapture(e.pointerId); });
  S.addEventListener("pointermove", e => { if (x0 === null) return; yaw = a0 - (e.clientX - x0) / S.clientWidth * 3.6; S.classList.add("used"); paint(); });
  ["pointerup", "pointercancel"].forEach(n => S.addEventListener(n, () => x0 = null));
}

/* ---- request ---- */
const check = (id, ok, msg) => { const i = $("#" + id), g = ok(i.value.trim()); i.setAttribute("aria-invalid", !g); i.setAttribute("aria-describedby", "e-" + id); $("#e-" + id).textContent = g ? "" : msg; return g; };
$("#req").addEventListener("submit", e => { e.preventDefault(); const a = check("name", v => v, "Enter your name so we know who to ask for."), b = check("mail", v => /^\S+@\S+\.\S+$/.test(v), "Enter an email address, like you@example.com."); if (!a || !b) return $(a ? "#mail" : "#name").focus(); const d = $("#done"); d.innerHTML = "<b>Your request is ready.</b><p></p>"; $("p", d).textContent = $("#mine").textContent + " This is a concept site, so nothing was sent."; d.hidden = false; d.focus(); });
$$("input[type=range]").forEach(fill);
})();
