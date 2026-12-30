(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const root = document.documentElement;

  /* root colour, tip colour, page ground, text on it, knit, extra minutes, extra price */
  const SHADES = {
    copper: { n: "Copper", r: "#5e1c07", t: "#cf5f22", hi: "#ffc79a", g: "#b9d2e5", ink: "#101d33", c: "#1f3252", m: 90, p: 120 },
    chestnut: { n: "Chestnut", r: "#1d0c05", t: "#77401f", hi: "#d9a47a", g: "#d3dbb4", ink: "#1c2413", c: "#e9e4cf", m: 75, p: 105 },
    ink: { n: "Ink", r: "#050508", t: "#23222e", hi: "#a9b3d6", g: "#f3bcc6", ink: "#2c0f1b", c: "#b3202f", m: 75, p: 105 },
    cherry: { n: "Cherry", r: "#2b0209", t: "#9c1430", hi: "#ff9aa6", g: "#cfc4ec", ink: "#20123c", c: "#33205f", m: 105, p: 140 },
    honey: { n: "Honey", r: "#6b431a", t: "#dba65a", hi: "#fff0c9", g: "#1d5a50", ink: "#ffffff", c: "#0d2f2b", m: 120, p: 165 },
    platinum: { n: "Platinum", r: "#8d8478", t: "#ece4d6", hi: "#ffffff", g: "#2d3d92", ink: "#ffffff", c: "#d8452e", m: 180, p: 230 },
  };
  const LEN = { jaw: { cut: -0.93, layer: 0.05, p: 74, m: 60 }, shoulder: { cut: -1.62, layer: 0.2, p: 82, m: 60 }, long: { cut: -2.42, layer: 0.35, p: 94, m: 75 } };
  const TEX = { straight: { w: 0, c: 0, p: 0, m: 0 }, wave: { w: 1, c: 0, p: 0, m: 0 }, curl: { w: 0, c: 1, p: 12, m: 15 } };
  const SERVICES = [
    { id: "cut", n: "Cut", d: "Any length up to the shoulder", m: 60, p: 78 },
    { id: "long", n: "Long hair", d: "On top of a cut, past the shoulder", m: 15, p: 16 },
    { id: "curl", n: "Curl by curl", d: "On top of a cut, one ringlet at a time", m: 15, p: 12 },
    { id: "colour", n: "All-over colour", d: "One shade, root to tip", m: 90, p: 120 },
    { id: "light", n: "Hand-painted light", d: "Brighter only where the sun would do it", m: 135, p: 175 },
    { id: "fringe", n: "Fringe trim", d: "Free if your last cut was with us", m: 15, p: 15 },
  ];
  const PEOPLE = [
    { id: "ilse", n: "Ilse", g: "#f3bcc6", d: "Sharp lines and short necks. Opened the studio, still sweeps the floor.", days: [2, 3, 4, 5], s: 3 },
    { id: "teo", n: "Teo", g: "#c9d7a6", d: "Curls. Cuts them dry and never says the word frizz.", days: [3, 4, 5, 6], s: 11 },
    { id: "mara", n: "Mara", g: "#2d3d92", d: "Colour, from barely there to platinum. Keeps notes on every shade.", days: [2, 4, 5, 6], s: 19 },
    { id: "jo", n: "Jo", g: "#f2b24a", d: "Long hair, plaits and people who hate the hairdresser.", days: [2, 3, 5, 6], s: 29 },
  ];
  const time = (m) => (m >= 60 ? Math.floor(m / 60) + " h" : "") + (m % 60 ? (m >= 60 ? " " : "") + (m % 60) + " min" : "");

  const st = { shade: "copper", length: "long", texture: "wave", only: false, look: true, picks: new Set(), who: "ilse", day: null, t: null };

  /* ---------- hero ---------- */
  $("#shades").innerHTML = Object.entries(SHADES).map(([k, s]) => `<label title="${s.n}"><input type="radio" name="shade" value="${k}" aria-label="${s.n}"${k === "copper" ? " checked" : ""}><span><i style="--r:${s.r};--t:${s.t};--hi:${s.hi}"></i></span></label>`).join("");

  const stage = $(".stage"), cv = $("#hair");
  let hair = null, dirty = 2, seen = true, goal = { wave: 1, curl: 0, cut: LEN.long.cut, layer: LEN.long.layer, yaw: 0 };
  const small = () => innerWidth <= 1020;
  try {
    hair = new WhorlHair(cv, { count: small() ? 9000 : 14500, style: { wave: 1, cut: calm ? goal.cut : LEN.jaw.cut, layer: 0.4, dye: 1, sway: calm ? 0 : 1 } });
    document.body.classList.add("live");
    cv.addEventListener("webglcontextlost", () => { document.body.classList.remove("live"); hair = null; });
  } catch { hair = null; }

  function fit() {
    if (!hair) return;
    const r = stage.getBoundingClientRect();
    hair.resize(r.width, r.height, Math.min(devicePixelRatio || 1, small() ? 2 : 1.75));
    const asp = r.width / r.height, s = hair.s;
    if (small()) { s.fov = Math.max(0.36, 0.33 / Math.min(1, asp) * 0.95); s.cy = -0.72; s.cx = 0; }
    else { s.fov = Math.max(0.365, 0.35 / Math.min(1, asp)); s.cy = -0.74; s.cx = asp > 1.1 ? 0.0 : -0.12; }
    s.cy = Math.max(s.cy, -4.15 + s.dist * Math.tan(s.fov / 2) * 1.12); // never show the lower edge of the torso
    dirty = 2;
  }
  function dye(k) {
    const s = SHADES[k];
    root.style.setProperty("--ground", s.g); root.style.setProperty("--ink", s.ink);
    root.style.setProperty("--deep", s.ink === "#ffffff" ? (k === "honey" ? "#0b2a26" : "#131b4a") : s.ink);
    root.style.setProperty("--strand", k === "platinum" ? "#a89b86" : s.t);
    $("#crown").src = `img/crown-${k}.webp`;
    if (!hair) return;
    const h = hair.s; h.a = h.b; h.b = [s.r, s.t]; h.dye = calm ? 1 : 0; h.rim = s.g; h.cloth = s.c; dirty = 2;
  }
  function look() {
    const s = SHADES[st.shade], l = LEN[st.length], x = TEX[st.texture];
    return { n: st.only ? "Cut" : `Cut and ${s.n.toLowerCase()} colour`, d: `${{ jaw: "Jaw length", shoulder: "Shoulder length", long: "Long" }[st.length]}, ${{ straight: "straight", wave: "wavy", curl: "curly" }[st.texture]}`, m: l.m + x.m + (st.only ? 0 : s.m), p: l.p + x.p + (st.only ? 0 : s.p) };
  }
  function refresh() {
    const o = look();
    $("#sum").innerHTML = `<strong>$${o.p}</strong> ${o.n}, <span>${time(o.m)}</span>`;
    const l = LEN[st.length], x = TEX[st.texture];
    Object.assign(goal, { wave: x.w, curl: x.c, cut: l.cut, layer: x.c ? Math.max(0.5, l.layer) : l.layer });
    if (hair && calm) Object.assign(hair.s, { wave: x.w, curl: x.c, cut: l.cut, layer: goal.layer });
    dirty = 2; booking();
  }
  $("#try").addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "shade") { st.shade = t.value; dye(t.value); } else if (t.name) st[t.name] = t.value; else st.only = t.checked;
    st.look = true; st.picks.clear(); marks(); refresh();
  });
  $("#take").addEventListener("click", () => { st.look = true; st.picks.clear(); marks(); booking(); });

  /* comb with the pointer */
  let lp = null;
  addEventListener("pointermove", (e) => {
    if (!hair || !seen) return;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = 1 - (e.clientY - r.top) / r.height * 2;
    goal.yaw = Math.max(-1, Math.min(1, x)) * 0.16;
    if (lp && y > -1.1 && !calm) { const dx = x - lp[0], dy = y - lp[1]; if (Math.hypot(dx, dy) < 0.6) hair.brush(x, y, dx, dy, small() ? 0.26 : 0.19); }
    lp = [x, y];
  }, { passive: true });
  addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") lp = null; });
  new IntersectionObserver((a) => { seen = a[0].isIntersecting; }).observe(stage);
  addEventListener("resize", fit);

  let last = 0, slow = 0, frames = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    if (!hair || !seen || document.hidden) { last = 0; return; }
    const dt = last ? (t - last) / 1000 : 0.016; last = t;
    if (calm) { if (dirty > 0) { hair.draw(0); dirty--; } return; }
    const h = hair.s, k = 1 - Math.exp(-Math.min(dt, 0.05) * 3.6);
    for (const q in goal) h[q] += (goal[q] - h[q]) * k;
    h.dye = Math.min(1, h.dye + Math.min(dt, 0.05) * 0.62);
    hair.step(dt); hair.draw(t / 1000);
    if (++frames > 20 && dt < 0.4) { slow += dt > 0.024 ? 1 : -0.5; slow = Math.max(0, slow); if (slow > 25 && hair.live > 4500) { hair.live = Math.floor(hair.live * 0.78); slow = 0; } }
  }

  /* ---------- services, with single hairs as dividers you can pluck ---------- */
  $("#list").innerHTML = SERVICES.map((s) => `<li><button type="button" aria-pressed="false" data-id="${s.id}"><span><b>${s.n}</b><small>${s.d}</small></span><span class="t">${time(s.m)}</span><span class="p">$${s.p}</span><span class="k" aria-hidden="true"></span></button><svg class="strand" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path/></svg></li>`).join("");
  const marks = () => $$("#list button").forEach((b) => b.setAttribute("aria-pressed", st.picks.has(b.dataset.id)));
  $("#list").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const id = b.dataset.id;
    const extras = ["long", "curl"]; // both only make sense together with a cut
    if (st.picks.has(id)) st.picks = new Set([...st.picks].filter((q) => q !== id && !(id === "cut" && extras.includes(q))));
    else { st.picks.add(id); if (extras.includes(id)) st.picks.add("cut"); }
    st.look = st.picks.size === 0; marks(); booking();
  });
  const strings = $$(".strand").map((svg, i) => {
    const p = $("path", svg), s = { x: 500, y: 0, v: 0, on: false };
    const b = [(i * 37) % 9 - 4, (i * 53) % 11 - 5];
    const set = () => p.setAttribute("d", `M0 ${20 + b[0] * 0.5}C${s.x * 0.5} ${20 + b[1] + s.y * 0.6} ${s.x * 0.8} ${20 + s.y} ${s.x} ${20 + s.y}S${s.x + (1000 - s.x) * 0.6} ${20 - b[0] + s.y * 0.5} 1000 ${20 - b[1] * 0.4}`);
    set();
    const run = () => { s.v += -s.y * 0.34; s.v *= 0.93; s.y += s.v; set(); if (Math.abs(s.y) + Math.abs(s.v) > 0.05) requestAnimationFrame(run); else { s.y = 0; s.on = false; set(); } };
    return { svg, pluck(x, v) { s.x = Math.max(120, Math.min(880, x)); s.v += Math.max(-9, Math.min(9, v)); if (!s.on) { s.on = true; run(); } } };
  });
  let py = null;
  if (!calm) $("#list").addEventListener("pointermove", (e) => {
    for (const s of strings) { const r = s.svg.getBoundingClientRect(), y = r.top + 20; if (py !== null && (py - y) * (e.clientY - y) < 0) s.pluck((e.clientX - r.left) / r.width * 1000, (e.clientY - py) * 0.6); }
    py = e.clientY;
  });
  $("#list").addEventListener("pointerleave", () => (py = null));

  /* ---------- people ---------- */
  const DN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  $("#cards").innerHTML = PEOPLE.map((p) => `<li><div class="im" style="--bg:${p.g}"><img src="img/${p.id}.webp" width="700" height="700" loading="lazy" alt="${p.n}, seen from behind"></div><h3>${p.n}</h3><p>${p.d}</p><button type="button" data-who="${p.id}">Book ${p.n}</button></li>`).join("");
  $("#cards").addEventListener("click", (e) => {
    const b = e.target.closest("[data-who]"); if (!b) return;
    st.who = b.dataset.who; st.day = st.t = null; $(`#who [value=${st.who}]`).checked = true; booking();
    $("#book").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  });

  /* ---------- booking ---------- */
  $("#who").innerHTML = PEOPLE.map((p) => `<label style="--c:var(--ink)"><input type="radio" name="who" value="${p.id}"${p.id === st.who ? " checked" : ""}><span>${p.n}</span></label>`).join("");
  const person = () => PEOPLE.find((p) => p.id === st.who);
  const days = (() => { const o = [], d = new Date(); d.setHours(0, 0, 0, 0); while (o.length < 10) { d.setDate(d.getDate() + 1); if (d.getDay() > 1) o.push(new Date(d)); } return o; })();
  const OPEN = { 2: [10, 19], 3: [10, 19], 4: [12, 21], 5: [10, 19], 6: [9, 16] };
  const basket = () => st.look ? look() : SERVICES.filter((s) => st.picks.has(s.id)).reduce((a, s, i) => ({ n: a.n + (i ? ", " : "") + (i ? s.n.toLowerCase() : s.n), d: "", m: a.m + s.m, p: a.p + s.p }), { n: "", m: 0, p: 0 });
  /* Every start of the day. One is free when the whole visit fits before the next guest and before closing. */
  function starts(d, m) {
    const p = person(); if (!p.days.includes(d.getDay())) return [];
    const [a, b] = OPEN[d.getDay()].map((h) => h * 60), all = [];
    const dice = (k) => { const h = Math.sin(d.getDate() * 12.9 + p.s * 7.3 + k * 3.7) * 4375.5; return h - Math.floor(h); };
    for (let t = a; t + 45 <= b; t += 45) all.push(t);
    const full = dice(1) < 0.15, guests = [2, 3].map((k) => { const s = all[Math.floor(dice(k) * all.length)]; return [s, s + (dice(k + 9) < 0.5 ? 45 : 90)]; });
    return all.map((t) => ({ t, free: !full && t + m <= b && guests.every(([s, e]) => t + m <= s || t >= e) }));
  }
  const slots = (d, m) => starts(d, m).filter((s) => s.free).map((s) => s.t);
  function total() {
    const o = basket(), none = st.picks.size === 0;
    $("#total").dataset.empty = none;
    $("#totaltext").innerHTML = none ? "Add as much as you like. It adds up here." : `<strong>$${o.p}</strong> ${o.n}, <span>${time(o.m)}</span>`;
  }
  const clock = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  function booking() {
    const o = basket(), p = person(); total();
    $("#picked").innerHTML = `<span>${o.n}</span><small>${o.d ? o.d + ". " : ""}${time(o.m)}, $${o.p}. <a href="${st.look ? "#top" : "#services"}">Change</a></small>`;
    if (st.day === null || !slots(days[st.day], o.m).length) st.day = days.findIndex((d) => slots(d, o.m).length);
    $("#days").innerHTML = days.map((d, i) => { const n = slots(d, o.m).length; return `<label><input type="radio" name="day" value="${i}" ${n ? "" : "disabled"} ${i === st.day ? "checked" : ""} aria-label="${d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}${n ? "" : ", nothing free"}"><span${n ? "" : ' class="off"'}>${DN[d.getDay()]}<b>${d.getDate()}</b></span></label>`; }).join("");
    const sl = st.day >= 0 ? slots(days[st.day], o.m) : [];
    if (!sl.includes(st.t)) st.t = sl[0] ?? null;
    $("#times").innerHTML = sl.length ? starts(days[st.day], o.m).map(({ t, free }) => `<label${free ? "" : ' class="off"'}><input type="radio" name="time" value="${t}" ${free ? "" : `disabled aria-label="${clock(t)}, not free"`} ${t === st.t ? "checked" : ""}><span>${clock(t)}</span></label>`).join("") : `<p>${p.n} has no gap this long in the next two weeks. Try someone else or a shorter visit.</p>`;
    card();
  }
  function card() {
    const o = basket(), p = person();
    $("#cpic").src = `img/${p.id}.webp`; $(".card .pic").style.setProperty("--bg", p.g);
    $("#ctext").innerHTML = st.t === null ? `<b>No time picked yet</b>` : `<b>${days[st.day].toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}, ${clock(st.t)}</b>With ${p.n}, until about ${clock(st.t + o.m)}<br>${o.n}, $${o.p}`;
    $("#go").textContent = "Hold this chair"; $("#go").disabled = st.t === null;
  }
  $("#booking").addEventListener("change", (e) => {
    const t = e.target; if (t.name === "who") { st.who = t.value; st.day = st.t = null; booking(); $("#who input:checked").focus({ preventScroll: true }); }
    if (t.name === "day") { st.day = +t.value; st.t = null; booking(); $("#days input:checked").focus({ preventScroll: true }); }
    if (t.name === "time") { st.t = +t.value; card(); }
  });
  $("#booking").addEventListener("submit", (e) => {
    e.preventDefault(); const n = $("#name"), r = $("#reach"), bad = !n.value.trim() ? n : !r.value.trim() ? r : null;
    if (bad) { $("#err").textContent = bad === n ? "Tell us your name so we know who to expect." : "Add a phone number or email so we can reach you."; bad.focus(); return; }
    $("#err").textContent = "";
    $("#ctext").innerHTML = `<b>Thanks, ${n.value.trim().replace(/[<>&]/g, "")}. This is where your chair would be held.</b>This site is a concept, so nothing was sent and nothing is booked.`;
    $("#go").textContent = "Pick another time"; $("#go").disabled = false; $("#go").onclick = (ev) => { ev.preventDefault(); $("#go").onclick = null; card(); $("#days input:checked")?.focus(); };
  });

  const now = new Date().getDay(); $(`#hours [data-d="${now === 1 ? 0 : now}"]`)?.classList.add("now");

  if (!calm) { const c = $("#crown"), w = $(".whorl"); const par = () => { const r = w.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight && !small()) c.style.transform = `translate3d(0,${((r.top + r.height / 2 - innerHeight / 2) / innerHeight * -4).toFixed(2)}%,0)`; else c.style.transform = ""; }; addEventListener("scroll", par, { passive: true }); par(); }

  fit(); dye("copper"); if (hair) { hair.s.a = hair.s.b; hair.s.dye = 1; } refresh(); requestAnimationFrame(loop);
})();
