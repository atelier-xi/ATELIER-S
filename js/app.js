/* Atelier S app: screens for parents, coaches and admin. */
(function () {
  "use strict";
  const ST = window.ADS_STORE, CT = window.ADS_CONTENT, CFG = window.ADS_CONFIG || {};
  const LEVELS = CT.levels;
  const LV = Object.fromEntries(LEVELS.map(l => [l.code, l]));
  const ORDER = LEVELS.map(l => l.code);
  const DEFAULT_SETTINGS = {
    prices: { half: [150, 200, null], full: [250, 350, null] },
    coachRates: { half: 0, full: 0 },
    adminPhone: "+961 71 492 008", appUrl: CFG.appUrl || "",
    seasonStart: "2026-12-01", seasonEnd: "2027-04-30"
  };
  const STATUS = { requested: "Requested", confirmed: "Confirmed", done: "Done", weather: "Weather credit", cancelled: "Cancelled" };
  const METHODS = { cash: "Cash", whish: "Whish Money", omt: "OMT", refund: "Refund" };
  const EXPENSE_CATS = ["Lift passes", "Rental", "Transport", "Insurance", "Equipment", "Marketing", "Other"];
  const MEET = CT.meeting || [{ name: "Wardeh" }, { name: "Jonction" }];
  const POINTS = MEET.map(m => m.name);
  const HEROES = ["img/hero-day.jpg", "img/hero-dawn.jpg", "img/hero-grey.jpg"];
  const MAX_VIDEO_MB = 300;

  const S = { user: null, settings: DEFAULT_SETTINGS, coaches: [], coachPay: {}, families: [], skiers: [], lessons: [], payments: [], expenses: [], payouts: [], invites: [], media: [], training: null };

  /* ------------------------------------------------------------ helpers */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const appEl = () => document.getElementById("app");
  const fam = id => S.families.find(f => f.id === id);
  const coach = id => S.coaches.find(c => c.id === id);
  const skier = id => S.skiers.find(s => s.id === id);
  const money = n => (n == null || n === "" || isNaN(n)) ? "—" : (n < 0 ? "−$" : "$") + Math.abs(Number(n)).toLocaleString("en-US");
  function today() { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  function addDays(iso, n) { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  function fdate(s) { if (!s) return ""; const d = new Date(s + "T12:00:00"); return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }); }
  function dparts(s) { const d = new Date(s + "T12:00:00"); return { d: d.getDate(), m: d.toLocaleDateString("en-GB", { month: "short" }), w: d.toLocaleDateString("en-GB", { weekday: "short" }) }; }
  function fmonth(ym) { const d = new Date(ym + "-15T12:00:00"); return d.toLocaleDateString("en-GB", { month: "long", year: "numeric" }); }
  const age = by => by ? (new Date().getFullYear() - Number(by)) : "";
  const digits = p => String(p || "").replace(/\D/g, "");
  const wa = (phone, text) => "https://wa.me/" + digits(phone) + (text ? "?text=" + encodeURIComponent(text) : "");
  const waShare = text => "https://wa.me/?text=" + encodeURIComponent(text);
  function slotLabel(l) { if (l.slot === "full") return l.early ? "Full day · from 8:30" : "Full day"; return l.early ? "Half day · 8:30–12:00" : "Half day · 9:00–12:00"; }
  function priceFor(slot, n) { const p = (S.settings.prices || {})[slot] || []; const v = p[Math.min(Math.max(n, 1), 3) - 1]; return (v === null || v === undefined || v === "") ? null : Number(v); }
  const inSeason = d => d >= S.settings.seasonStart && d <= S.settings.seasonEnd;
  const sum = (arr, f) => arr.reduce((a, x) => a + (Number(f(x)) || 0), 0);
  const byDate = (a, b) => (a.date || "").localeCompare(b.date || "");
  const appUrl = () => S.settings.appUrl || CFG.appUrl || location.href.split("#")[0];
  const first = n => String(n || "").split(" ")[0];
  const callName = n => String(n || "").replace(/^Coach\s+/i, "").split(" ")[0];
  const role = () => S.user.role;
  const isStaff = () => role() === "admin" || role() === "coach";
  const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");
  function hashN(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
  function greeting() { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; }
  const fdur = s => s ? Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0") : "";
  const asset = u => (window.ADS_ASSETS && window.ADS_ASSETS[u]) || u;
  const absUrl = u => { u = asset(u); try { return /^(data|blob):/.test(u) ? u : new URL(u, location.href).href; } catch (e) { return u; } };
  const cssImg = u => `--img:url('${esc(absUrl(String(u || "")).replace(/'/g, "%27"))}')`;

  function bib(code, w) {
    w = w || 40;
    const L = LV[code]; const col = L ? L.color : "#9DB4CF"; const tc = L ? L.ink : "#fff"; const light = L && L.ink === "#0B2545";
    const h = Math.round(w * 70 / 60);
    return `<svg class="bib" width="${w}" height="${h}" viewBox="-2 -2 64 74" aria-hidden="true"><path d="M16 0 L24 0 Q30 9 36 0 L44 0 L60 13 L52 24 L48 20 L48 70 L12 70 L12 20 L8 24 L0 13 Z" fill="${col}" stroke="${light ? "#7FA3CC" : "#fff"}" stroke-width="2" stroke-linejoin="round"/><text x="30" y="50" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="24" fill="${tc}">${L ? L.n : "?"}</text></svg>`;
  }

  /* ------------------------------------------------------------ progress logic */
  const MARKS = ["NI", "P", "H", "I"];
  const MARK_LABEL = { NI: "Not introduced", P: "Practising", H: "With help", I: "Independently" };
  const PARENT_LABEL = { NI: "Coming up", P: "Practising", H: "With help", I: "On their own" };
  function skillState(sk, code) {
    const L = LV[code]; if (!L) return [];
    const prog = ((sk.progress || {})[code]) || {};
    return L.skills.map((t, i) => {
      let v = prog["s" + i];
      if (Array.isArray(v)) v = v.length ? { st: v.length >= 3 ? "I" : "P", d: v[v.length - 1].d } : null;
      const st = (v && MARK_LABEL[v.st]) ? v.st : "NI";
      return { i, t, st, d: v && v.d, solid: st === "I", solidOn: st === "I" ? v.d : null };
    });
  }
  function progressOf(sk) {
    const st = skillState(sk, sk.level); const solid = st.filter(x => x.solid).length;
    return { st, solid, total: st.length, pct: st.length ? Math.round(100 * solid / st.length) : 0, ready: st.length > 0 && solid === st.length };
  }
  const journeyDone = sk => sk.level === ORDER[ORDER.length - 1] && (sk.history || []).some(h => h.level === sk.level && h.result === "passed");
  const nextLevel = code => { const i = ORDER.indexOf(code); return (i >= 0 && i < ORDER.length - 1) ? ORDER[i + 1] : null; };
  function skierStats(sk) {
    const lessons = S.lessons.filter(l => l.status === "done" && (l.skierIds || []).includes(sk.id)).length;
    const passed = (sk.history || []).filter(h => h.result === "passed");
    const learned = sum(passed, h => (LV[h.level] || { skills: [] }).skills.length) + progressOf(sk).solid;
    return { lessons, learned, passed: passed.length };
  }
  function heroFor(sk) {
    const ph = S.media.filter(m => m.type === "photo" && (m.skierIds || []).includes(sk.id)).sort(byDate).pop();
    return ph ? (ph.thumb || ph.url) : HEROES[hashN(sk.id) % HEROES.length];
  }

  function familyAccount(fid) {
    const ls = S.lessons.filter(l => l.familyId === fid);
    const billed = sum(ls.filter(l => l.status === "done"), l => l.price);
    const paid = sum(S.payments.filter(p => p.familyId === fid), p => p.amount);
    return { billed, paid, balance: billed - paid, weather: ls.filter(l => l.status === "weather"), booked: ls.filter(l => l.status === "confirmed") };
  }
  function coachRate(cid, slot) { const cp = S.coachPay[cid] || {}; const def = S.settings.coachRates || {}; const v = cp[slot] != null && cp[slot] !== "" ? cp[slot] : def[slot]; return Number(v) || 0; }
  function coachAccount(cid) {
    const done = S.lessons.filter(l => l.coachId === cid && l.status === "done");
    const earned = sum(done, l => coachRate(cid, l.slot));
    const paid = sum(S.payouts.filter(p => p.coachId === cid), p => p.amount);
    return { done, earned, paid, owed: earned - paid };
  }

  /* ------------------------------------------------------------ UI pieces */
  function toast(msg, bad) {
    const t = document.createElement("div"); t.className = "toast" + (bad ? " bad" : ""); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.classList.add("in"), 10); setTimeout(() => { t.classList.remove("in"); setTimeout(() => t.remove(), 300); }, 2600);
  }
  window.ADS_TOAST = toast;
  function sheet(html, mount) {
    const wrap = document.createElement("div"); wrap.className = "sheet-wrap";
    wrap.innerHTML = `<div class="sheet" role="dialog"><span class="grab"></span><button class="x" data-close aria-label="Close">${icon("x", 18)}</button>${html}</div>`;
    document.body.appendChild(wrap); document.body.classList.add("lock");
    const close = () => { wrap.remove(); if (!document.querySelector(".sheet-wrap,.viewer")) document.body.classList.remove("lock"); };
    wrap.addEventListener("click", e => { if (e.target === wrap || e.target.closest("[data-close]")) close(); });
    if (mount) mount(wrap.querySelector(".sheet"), close);
    return close;
  }
  function confirmBox(msg, yes, label) {
    sheet(`<h3>${esc(msg)}</h3><div class="row end"><button class="btn ghost" data-close>Cancel</button><button class="btn danger" id="yes">${esc(label || "Yes")}</button></div>`,
      (el, close) => el.querySelector("#yes").onclick = async () => { close(); await yes(); });
  }
  const formData = form => Object.fromEntries(new FormData(form).entries());
  async function safe(fn, okMsg) {
    try { await fn(); if (okMsg) toast(okMsg); return true; }
    catch (e) { console.error(e); toast(e && e.code === "permission-denied" ? "Not allowed for this account" : ("Error: " + (e.message || e)), true); return false; }
  }
  const pbar = (pct, col) => `<div class="pbar"><span style="width:${pct}%;background:${col || "var(--blue)"}"></span></div>`;
  const empty = t => `<p class="empty">${esc(t)}</p>`;
  function opt(v, label, sel) { return `<option value="${esc(v)}"${String(v) === String(sel) ? " selected" : ""}>${esc(label)}</option>`; }

  const ICON = {
    home: '<path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10 H20 M9 3 V7 M15 3 V7"/>',
    money: '<rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="12" cy="12" r="2.6"/>',
    book: '<path d="M5 4 H18 V20 H7 A2 2 0 0 1 5 18 Z"/><path d="M5 18 A2 2 0 0 1 7 16 H18"/>',
    people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 19 C3 14 15 14 15 19 M14 15 C17 14 21 15 21 19"/>',
    skier: '<circle cx="14" cy="5" r="2"/><path d="M8 11 L13 9 L15 13 L12 16 M4 19 L20 15"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    route: '<circle cx="6" cy="19" r="2"/><path d="M8 19 H15 A3.5 3.5 0 0 0 15 12 H9 A3.5 3.5 0 0 1 9 5 H15"/><path d="M18 3 V9 M18 3 L21.5 4.5 L18 6"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M3 17 L9 12.5 L13 16 L16 13 L21 17"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21 C4 15 20 15 20 21"/>',
    plus: '<path d="M12 5 V19 M5 12 H19"/>',
    camera: '<path d="M4 8 H8 L10 5 H14 L16 8 H20 V19 H4 Z"/><circle cx="12" cy="13" r="3.5"/>',
    chat: '<path d="M4 20 L5.4 15.6 A8 8 0 1 1 8.6 18.6 Z"/><path d="M9 10 C9 13 11 15 14 15"/>',
    map: '<path d="M3 6 L9 4 L15 6 L21 4 V18 L15 20 L9 18 L3 20 Z M9 4 V18 M15 6 V20"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5 V5 M12 19 V21.5 M2.5 12 H5 M19 12 H21.5 M5.3 5.3 L7 7 M17 17 L18.7 18.7 M5.3 18.7 L7 17 M17 7 L18.7 5.3"/>',
    shield: '<path d="M12 3 L20 6 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V6 Z"/><path d="M9 12 L11 14 L15 10"/>',
    ruler: '<path d="M4 16 L16 4 L20 8 L8 20 Z M8 12 L10 14 M11 9 L13 11 M14 6 L16 8"/>',
    out: '<path d="M14 4 H19 V20 H14 M10 8 L6 12 L10 16 M6 12 H15"/>',
    arrow: '<path d="M7 17 L17 7 M9 7 H17 V15"/>',
    chev: '<path d="M9 6 L15 12 L9 18"/>',
    back: '<path d="M15 6 L9 12 L15 18"/>',
    trash: '<path d="M4 7 H20 M9 7 V4 H15 V7 M6 7 L7 20 H17 L18 7"/>',
    link: '<path d="M10 14 L14 10 M8.5 11.5 L6.5 13.5 A3.2 3.2 0 0 0 10.5 17.5 L12.5 15.5 M15.5 12.5 L17.5 10.5 A3.2 3.2 0 0 0 13.5 6.5 L11.5 8.5"/>',
    check: '<path d="M5 12.5 L10 17 L19 7"/>',
    flag: '<path d="M5 21 V4 M5 4 H17 L15 8 L17 12 H5"/>',
    upload: '<path d="M12 16 V4 M7 9 L12 4 L17 9 M4 20 H20"/>',
    receipt: '<path d="M6 3 H18 V21 L15 19 L12 21 L9 19 L6 21 Z M9 8 H15 M9 12 H15"/>',
    x: '<path d="M6 6 L18 18 M18 6 L6 18"/>',
    pin: '<path d="M12 21 C12 21 5 14 5 9.5 A7 7 0 0 1 19 9.5 C19 14 12 21 12 21 Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    whistle: '<circle cx="9" cy="14" r="5"/><path d="M12 10 L20 6 V9 L14 12"/>',
    cloud: '<path d="M7 18 A4 4 0 0 1 7 10 A5 5 0 0 1 17 9 A4.5 4.5 0 0 1 17 18 Z"/>'
  };
  const icon = (k, s) => `<svg viewBox="0 0 24 24" width="${s || 22}" height="${s || 22}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k] || ""}</svg>`;
  const PLAY = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5 L19 12 L8 19 Z" fill="currentColor"/></svg>`;

  const NAV = {
    parent: [["#/home", "Home", "home"], ["#/progress", "Progress", "route"], ["book", "Book", "plus"], ["#/gallery", "Gallery", "image"], ["#/account", "Account", "user"]],
    coach: [["#/today", "Today", "cal"], ["#/skiers", "Skiers", "skier"], ["upload", "Add photos", "camera"], ["#/pay", "My pay", "money"], ["#/training", "Training", "book"]],
    admin: [["#/dash", "Home", "home"], ["#/calendar", "Calendar", "cal"], ["quick", "Add", "plus"], ["#/finance", "Finance", "money"], ["#/more", "More", "grid"]]
  };
  const TAB = {
    parent: { home: "home", lesson: "home", map: "home", progress: "progress", skier: "progress", gallery: "gallery", account: "account", payments: "account", lessons: "account", school: "account", passport: "progress", docs: "account" },
    coach: { today: "today", lesson: "today", skiers: "skiers", skier: "skiers", gallery: "skiers", pay: "pay", training: "training", tlevel: "training", map: "training", school: "training", passport: "skiers", docs: "training" },
    admin: { dash: "dash", calendar: "calendar", lesson: "calendar", finance: "finance" }
  };
  const HOME = { parent: "#/home", coach: "#/today", admin: "#/dash" };

  function shell(name, body) {
    const r = role(); const tab = (TAB[r] || {})[name] || (r === "admin" ? "more" : "");
    const nav = (NAV[r] || []).map(([h, t, ic], i) => i === 2
      ? `<button class="nav-c" id="navc" aria-label="${t}">${icon(ic, 26)}</button>`
      : `<a href="${h}" class="${h === "#/" + tab ? "on" : ""}">${icon(ic)}<span>${t}</span></a>`).join("");
    const demo = ST.live ? "" : `<div class="demo-bar">Demo · sample data · <a href="#" id="demo-out">switch role</a></div>`;
    return `${demo}<header class="top"><a href="${HOME[r]}" class="brand">${CT.markBlue}<b>${CT.titleSmall || "ATELIER S"}</b></a>
      <button class="avatar" id="me" aria-label="Account">${esc((S.user.name || S.user.email || "?").slice(0, 1).toUpperCase())}</button></header>
      <main class="main">${body}</main><nav class="nav">${nav}</nav>`;
  }
  function head(title, o) {
    o = o || {};
    return `<div class="ph">${o.back ? `<button class="round" data-back aria-label="Back">${icon("back", 20)}</button>` : ""}<div class="ph-t">${o.kicker ? `<span>${esc(o.kicker)}</span>` : ""}<h1>${title}</h1></div>${o.right || ""}</div>`;
  }
  const sec = (t, link) => `<div class="sec"><h2>${t}</h2>${link ? `<a href="${link[0]}">${esc(link[1])}</a>` : ""}</div>`;
  const statsRow = items => `<div class="stats">${items.map(([l, v, cls]) => `<div class="${cls || ""}"><span>${esc(l)}</span><b>${v}</b></div>`).join("")}</div>`;
  const tile = (o) => `<${o.h ? "a" : "button type=\"button\""} class="tile ${o.dark ? "dark" : ""}" ${o.h ? `href="${o.h}"` : ""} ${o.id ? `id="${o.id}"` : ""} ${o.ext ? 'target="_blank" rel="noopener"' : ""}><i>${icon(o.ic)}</i><b>${o.t}</b><span>${o.s || ""}</span><em>${icon("arrow", 16)}</em></${o.h ? "a" : "button"}>`;
  const rows = items => `<div class="rows">${items.map(x => {
    const inner = `<i class="${x.cls || ""}">${x.bib ? x.bib : icon(x.ic)}</i><div><b>${x.t}</b>${x.s ? `<span>${x.s}</span>` : ""}</div>${x.right != null ? x.right : icon("chev", 18)}`;
    return x.h ? `<a class="rw" href="${x.h}" ${x.ext ? 'target="_blank" rel="noopener"' : ""}>${inner}</a>` : `<button type="button" class="rw" id="${x.id}">${inner}</button>`;
  }).join("")}</div>`;

  function lessonCard(l) {
    const names = (l.skierIds || []).map(id => first((skier(id) || {}).name || "Skier")).join(", ");
    const c = coach(l.coachId); const f = fam(l.familyId); const p = dparts(l.date);
    const sub = [l.meetingPoint, c ? c.name : (l.status === "requested" ? "Coach to assign" : ""), role() === "admin" && f ? f.name : ""].filter(Boolean).join(" · ");
    return `<a class="lc st-${l.status}" href="#/lesson/${l.id}"><div class="lc-d"><em>${p.w}</em><b>${p.d}</b><span>${p.m}</span></div>
      <div class="lc-m"><b>${esc(names)}</b><span>${slotLabel(l)}</span><span>${esc(sub)}</span></div><span class="chip ${l.status}">${STATUS[l.status] || l.status}</span></a>`;
  }

  /* ------------------------------------------------------------ media */
  let LISTS = {};
  function mediaTile(m, key, i) {
    const bg = m.thumb || (m.type === "photo" ? m.url : "");
    return `<button type="button" class="mt ${m.type}" data-mk="${key}" data-mi="${i}" ${bg ? `style="${cssImg(bg)}"` : ""}>
      ${m.type === "video" ? `<span class="play">${PLAY}</span>${m.dur ? `<em class="dur">${fdur(m.dur)}</em>` : ""}` : m.type === "link" ? `<span class="play">${icon("link", 18)}</span>` : ""}
      <div class="mt-c"><b>${esc(m.caption || (m.type === "video" ? "Video" : m.type === "link" ? "Video link" : "Photo"))}</b><span>${fdate(m.date)}</span></div></button>`;
  }
  function mediaGrid(list, key, cls) {
    LISTS[key] = list;
    return `<div class="${cls || "mgrid"}">${list.map((m, i) => mediaTile(m, key, i)).join("")}</div>`;
  }
  const sortMedia = list => list.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.createdAt || "").localeCompare(a.createdAt || ""));
  const mediaOf = id => sortMedia(S.media.filter(m => (m.skierIds || []).includes(id)));
  const namesOf = ids => (ids || []).map(id => first((skier(id) || {}).name || "")).filter(Boolean).join(", ");
  const canDelete = m => role() === "admin" || (role() === "coach" && m.uid === S.user.uid);

  function openViewer(list, idx) {
    const v = document.createElement("div"); v.className = "viewer"; document.body.appendChild(v); document.body.classList.add("lock");
    const close = () => { v.remove(); document.removeEventListener("keydown", key); if (!document.querySelector(".sheet-wrap")) document.body.classList.remove("lock"); };
    const go = d => { idx = (idx + d + list.length) % list.length; draw(); };
    function draw() {
      const m = list[idx];
      const media = m.type === "video" ? `<video src="${esc(asset(m.url))}" ${m.thumb ? `poster="${esc(asset(m.thumb))}"` : ""} controls playsinline preload="metadata"></video>`
        : m.type === "link" ? `<div class="vw-link">${icon("link", 40)}<p>This video is a link.</p><a class="btn" href="${esc(m.url)}" target="_blank" rel="noopener">Open the video</a></div>`
          : `<img src="${esc(asset(m.url))}" alt="${esc(m.caption || "Photo")}">`;
      v.innerHTML = `<div class="vw-top"><button class="round dark" data-x aria-label="Close">${icon("x", 20)}</button><span>${idx + 1} / ${list.length}</span>${canDelete(m) ? `<button class="round dark" data-del aria-label="Delete">${icon("trash", 20)}</button>` : "<i></i>"}</div>
        <div class="vw-media">${media}</div>
        <div class="vw-cap"><b>${esc(m.caption || "")}</b><span>${fdate(m.date)}${namesOf(m.skierIds) ? " · " + esc(namesOf(m.skierIds)) : ""}${m.by ? " · " + esc(m.by) : ""}</span>
        ${m.session ? `<em>Demo: uploaded videos last until you close the page.</em>` : ""}${m.type === "photo" && !/^(data|blob):/.test(asset(m.url)) ? `<a href="${esc(asset(m.url))}" target="_blank" rel="noopener">Open full size</a>` : ""}</div>
        ${list.length > 1 ? `<button class="vw-nav l" data-p aria-label="Previous">${icon("back", 22)}</button><button class="vw-nav r" data-n aria-label="Next">${icon("chev", 22)}</button>` : ""}`;
      v.querySelector("[data-x]").onclick = close;
      const p = v.querySelector("[data-p]"), n = v.querySelector("[data-n]");
      if (p) p.onclick = () => go(-1); if (n) n.onclick = () => go(1);
      const del = v.querySelector("[data-del]");
      if (del) del.onclick = () => confirmBox("Delete this " + (m.type === "photo" ? "photo" : "video") + "? Parents will no longer see it.", async () => {
        const ok = await safe(async () => { await ST.removeFile(m.path); await ST.remove("media", m.id); }, "Deleted");
        if (ok) { close(); await reload(); }
      }, "Delete");
    }
    function key(e) { if (e.key === "Escape") close(); if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); }
    document.addEventListener("keydown", key);
    let sx = null;
    v.addEventListener("touchstart", e => { if (!e.target.closest("video")) sx = e.touches[0].clientX; }, { passive: true });
    v.addEventListener("touchend", e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50 && list.length > 1) go(dx < 0 ? 1 : -1); });
    draw();
  }

  function loadImg(file) {
    return new Promise((res, rej) => { const u = URL.createObjectURL(file); const im = new Image(); im.onload = () => { res(im); URL.revokeObjectURL(u); }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error("Could not read " + file.name)); }; im.src = u; });
  }
  function canvasOf(src, w0, h0, max) {
    const k = Math.min(1, max / Math.max(w0, h0)); const c = document.createElement("canvas");
    c.width = Math.round(w0 * k); c.height = Math.round(h0 * k); c.getContext("2d").drawImage(src, 0, 0, c.width, c.height); return c;
  }
  const toBlob = (c, q) => new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error("Could not prepare the photo")), "image/jpeg", q));
  function videoMeta(file) {
    return new Promise(res => {
      const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "metadata";
      const u = URL.createObjectURL(file); let done = false;
      const fin = thumb => { if (done) return; done = true; res({ thumb: thumb || "", dur: isFinite(v.duration) ? Math.round(v.duration) : 0, w: v.videoWidth || 0, h: v.videoHeight || 0 }); URL.revokeObjectURL(u); };
      v.onloadedmetadata = () => { try { v.currentTime = Math.min(0.6, (v.duration || 1) / 2); } catch (e) { fin(""); } };
      v.onseeked = () => { try { fin(canvasOf(v, v.videoWidth, v.videoHeight, 480).toDataURL("image/jpeg", .72)); } catch (e) { fin(""); } };
      v.onerror = () => fin(""); setTimeout(() => fin(""), 8000); v.src = u;
    });
  }
  async function prepFile(file) {
    const ext = (file.name.split(".").pop() || "").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    if ((file.type || "").startsWith("image/") || /^(jpe?g|png|heic|heif|webp)$/.test(ext)) {
      try {
        const im = await loadImg(file); const big = ST.live ? 2000 : 1280;
        const full = canvasOf(im, im.naturalWidth, im.naturalHeight, big);
        return { type: "photo", blob: await toBlob(full, .85), ctype: "image/jpeg", ext: "jpg", thumb: canvasOf(im, im.naturalWidth, im.naturalHeight, 480).toDataURL("image/jpeg", .72), w: full.width, h: full.height };
      } catch (e) { return { type: "photo", blob: file, ctype: file.type || "image/jpeg", ext, thumb: "", w: 0, h: 0 }; }
    }
    if ((file.type || "").startsWith("video/") || /^(mp4|mov|m4v|webm|3gp)$/.test(ext)) {
      if (file.size > MAX_VIDEO_MB * 1048576) throw new Error(`${file.name} is over ${MAX_VIDEO_MB} MB: trim it, or film in 1080p`);
      const m = await videoMeta(file);
      return { type: "video", blob: file, ctype: file.type || "video/mp4", ext, thumb: m.thumb, dur: m.dur, w: m.w, h: m.h };
    }
    throw new Error(file.name + " is not a photo or a video");
  }

  function skierPicker(list, sel) {
    return list.map(s => {
      const cs = s.consent; const warn = cs && cs.photo === false ? "No photo consent" : !cs ? "No consent form yet" : "";
      return `<label class="pk ${cs && cs.photo === false ? "no" : ""}" data-name="${esc(s.name.toLowerCase())}">${bib(s.level, 20)}<input type="checkbox" name="pk" value="${s.id}" ${sel.includes(s.id) ? "checked" : ""}><span>${esc(s.name)}${warn ? `<em>${warn}</em>` : ""}</span></label>`;
    }).join("");
  }
  function openUpload(pre) {
    pre = pre || [];
    const list = S.skiers.slice().sort((a, b) => a.name.localeCompare(b.name));
    const can = ST.canUpload;
    sheet(`<h3>Add photos and videos</h3><p class="small">Parents see them in their gallery, only for their own children.</p>
      ${can ? `<label class="drop"><input type="file" id="uf" accept="image/*,video/*" multiple>${icon("upload", 26)}<b>Choose photos or videos</b><span>Photos are resized. Videos up to ${MAX_VIDEO_MB} MB.</span></label><div id="fl" class="flist"></div>`
        : `<div class="note-box">Photo and video uploads are not set up yet (README, step 5). You can still add a link to a video below.</div>`}
      <span class="lbl">Who is in them?</span>${list.length > 8 ? `<input class="search" id="pks" placeholder="Search a skier">` : ""}
      <div class="pick">${skierPicker(list, pre)}</div>
      <label>Caption<input id="ucap" maxlength="120" placeholder="First parallel turns on Lac"></label>
      <label>Date<input type="date" id="udate" value="${today()}"></label>
      ${can ? `<button class="btn" id="ugo">Upload</button>` : ""}
      <details class="more-opt"><summary>Add a link instead (YouTube, Google Drive)</summary><label>Video link<input id="ulink" type="url" placeholder="https://"></label><button class="btn ghost" id="ulinkgo">Add the link</button></details>`,
      (el, close) => {
        let files = [];
        const fl = el.querySelector("#fl"), uf = el.querySelector("#uf");
        if (uf) uf.onchange = () => { files = [...uf.files]; fl.innerHTML = files.map((f, i) => `<div class="fi" data-i="${i}"><span>${esc(f.name)}</span><em>${(f.size / 1048576).toFixed(1)} MB</em><div class="pbar"><span style="width:0%"></span></div></div>`).join(""); };
        const ps = el.querySelector("#pks");
        if (ps) ps.oninput = () => { const q = ps.value.trim().toLowerCase(); el.querySelectorAll(".pk").forEach(x => x.style.display = !q || x.dataset.name.includes(q) || x.querySelector("input").checked ? "" : "none"); };
        const chosen = () => [...el.querySelectorAll("[name=pk]:checked")].map(x => x.value);
        const meta = ids => {
          const sks = ids.map(skier).filter(Boolean);
          const coachIds = [...new Set(sks.map(s => s.coachId).concat(role() === "coach" ? [S.user.coachId] : []).filter(Boolean))];
          return { skierIds: ids, familyIds: [...new Set(sks.map(s => s.familyId).filter(Boolean))], coachIds, caption: el.querySelector("#ucap").value.trim(), date: el.querySelector("#udate").value || today(), uid: S.user.uid, by: S.user.name || "", createdAt: new Date().toISOString() };
        };
        const check = ids => {
          if (!ids.length) { toast("Choose who is in the photos", true); return false; }
          const no = ids.map(skier).filter(s => s && s.consent && s.consent.photo === false);
          if (no.length) { toast(no.map(s => first(s.name)).join(", ") + ": the parents did not agree to photos", true); return false; }
          return true;
        };
        const go = el.querySelector("#ugo");
        if (go) go.onclick = async () => {
          const ids = chosen(); if (!files.length) return toast("Choose at least one photo or video", true); if (!check(ids)) return;
          go.disabled = true; go.textContent = "Uploading…"; let ok = 0;
          for (let i = 0; i < files.length; i++) {
            const row = fl.querySelector(`[data-i="${i}"]`); const bar = row.querySelector(".pbar span");
            try {
              const it = await prepFile(files[i]);
              const id = ST.newId("media"); const path = `media/${id}/${it.type}.${it.ext}`;
              const r = await ST.upload(path, it.blob, it.ctype, p => bar.style.width = Math.round(p * 100) + "%");
              const data = Object.assign(meta(ids), { type: it.type, url: r.url, path: r.path || "", thumb: it.thumb || (it.type === "photo" ? r.url : ""), w: it.w || 0, h: it.h || 0 });
              if (it.dur) data.dur = it.dur; if (r.session) data.session = true;
              await ST.set("media", id, data); bar.style.width = "100%"; row.classList.add("ok"); ok++;
            } catch (e) { console.error(e); row.classList.add("bad"); row.querySelector("em").textContent = e.message || "Failed"; }
          }
          go.disabled = false; go.textContent = "Upload";
          if (ok) { toast(ok === files.length ? (ok === 1 ? "Uploaded" : ok + " files uploaded") : ok + " of " + files.length + " uploaded", ok < files.length); if (ok === files.length) close(); await reload(); }
        };
        el.querySelector("#ulinkgo").onclick = async () => {
          const ids = chosen(); const url = el.querySelector("#ulink").value.trim();
          if (!/^https?:\/\//.test(url)) return toast("Paste a link that starts with https://", true); if (!check(ids)) return;
          const id = ST.newId("media");
          const ok = await safe(() => ST.set("media", id, Object.assign(meta(ids), { type: "link", url, path: "", thumb: "" })), "Link added");
          if (ok) { close(); await reload(); }
        };
      });
  }

  /* ------------------------------------------------------------ the route (trail map) */
  const TRAIL = [[40, 222], [150, 210], [262, 190], [180, 158], [74, 130], [148, 96], [246, 70], [300, 30]];
  function trailSeg(i) {
    const p0 = TRAIL[i - 1] || TRAIL[i], p1 = TRAIL[i], p2 = TRAIL[i + 1], p3 = TRAIL[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    return `M${p1[0]} ${p1[1]} C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  function trailMap(sk) {
    const cur = Math.max(0, ORDER.indexOf(sk.level));
    const segs = TRAIL.slice(0, -1).map((_, i) => `<path d="${trailSeg(i)}" class="${i < cur || journeyDone(sk) ? "tr-done" : "tr-next"}"/>`).join("");
    const mk = ORDER.map((c, i) => {
      const [x, y] = TRAIL[i]; const L = LV[c]; const right = x < 170; const below = i < 3;
      const label = below ? `<text x="${Math.max(x, 34)}" y="${y + (i === cur ? 30 : 23)}" text-anchor="middle" class="mk-l ${i === cur ? "on" : ""}">${esc(L.name)}</text>`
        : `<text x="${x + (right ? 17 : -17)}" y="${y + 4}" text-anchor="${right ? "start" : "end"}" class="mk-l ${i === cur ? "on" : ""}">${esc(L.name)}</text>`;
      if (i < cur || (i === cur && journeyDone(sk))) return `<circle cx="${x}" cy="${y}" r="9" fill="${L.color}" stroke="#fff" stroke-width="2.5"/><path d="M${x - 4} ${y} l3 3 l5 -6" fill="none" stroke="${L.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${label}`;
      if (i === cur) return `<circle cx="${x}" cy="${y}" r="19" class="halo" fill="${L.color}"/><circle cx="${x}" cy="${y}" r="13" fill="${L.color}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 4}" text-anchor="middle" class="mk-c" fill="${L.ink}">${L.n}</text>${label}`;
      return `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#B5C3D4" stroke-width="2"/><text x="${x}" y="${y + 3.2}" text-anchor="middle" class="mk-s">${L.n}</text>${label}`;
    }).join("");
    const [cx, cy] = TRAIL[cur]; const nm = first(sk.name); const w = 22 + nm.length * 7;
    const pin = `<g transform="translate(${cx} ${cy - 34})"><rect x="${-w / 2}" y="-13" width="${w}" height="22" rx="11" fill="#0E1A2B"/><text x="0" y="2.5" text-anchor="middle" class="pin-t">${esc(nm)}</text><path d="M-5 9 L0 15 L5 9 Z" fill="#0E1A2B"/></g>`;
    const [fx, fy] = TRAIL[7];
    return `<svg class="trail" viewBox="0 0 340 262" role="img" aria-label="Route from Piou-Piou to 1ère Étoile">
      <defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D7E5F6"/><stop offset="1" stop-color="#F4F8FC"/></linearGradient></defs>
      <path d="M0 262 V150 L52 112 L84 128 L146 58 L184 92 L232 46 L300 6 L340 52 V262 Z" fill="url(#tg)"/>
      <path d="M146 58 L132 74 L146 70 L158 80 L168 76 Z M300 6 L282 24 L298 20 L312 30 L322 30 Z M232 46 L222 58 L236 54 L244 60 Z" fill="#fff"/>
      ${segs}${mk}
      <path d="M${fx} ${fy} V${fy - 24} L${fx + 16} ${fy - 19} L${fx} ${fy - 14}" fill="#D8473F" stroke="#0E1A2B" stroke-width="1.6" stroke-linejoin="round"/>
      <text x="${fx - 6}" y="${fy - 12}" text-anchor="end" class="mk-l">Journey complete</text>${pin}</svg>`;
  }

  function heroCard(sk, cls) {
    const L = LV[sk.level] || LEVELS[0]; const c = coach(sk.coachId);
    return `<div class="hero ${cls || ""}" style="${cssImg(heroFor(sk))}">
      <div class="hero-top"><span class="glass">${bib(sk.level, 20)} ${esc(L.name)}</span>${c ? `<span class="glass">${icon("whistle", 15)} ${esc(c.name)}</span>` : ""}</div>
      <div class="hero-b"><h1>${esc(sk.name)}</h1><p>${sk.birthYear ? age(sk.birthYear) + " years" : ""}${role() === "admin" && fam(sk.familyId) ? ` · <a href="#/family/${sk.familyId}">${esc(fam(sk.familyId).name)}</a>` : ""}</p></div></div>`;
  }

  /* ------------------------------------------------------------ data loading */
  async function load() {
    const u = S.user, r = u.role;
    const st = await ST.get("settings", "main").catch(() => null);
    S.settings = Object.assign({}, DEFAULT_SETTINGS, st || {});
    S.settings.prices = Object.assign({}, DEFAULT_SETTINGS.prices, (st && st.prices) || {});
    S.settings.coachRates = Object.assign({}, DEFAULT_SETTINGS.coachRates, (st && st.coachRates) || {});
    S.coaches = await ST.list("coaches");
    const safeList = p => p.catch(e => { console.warn(e); return []; });
    if (r === "admin") {
      const cols = ["families", "skiers", "lessons", "payments", "expenses", "payouts", "invites", "media"];
      const res = await Promise.all(cols.map(c => safeList(ST.list(c))));
      cols.forEach((c, i) => S[c] = res[i]);
      const cp = await ST.list("coachPay"); S.coachPay = Object.fromEntries(cp.map(x => [x.id, x]));
    } else if (r === "coach") {
      [S.skiers, S.lessons, S.payouts, S.families, S.media] = await Promise.all([ST.list("skiers", "coachId", u.coachId), ST.list("lessons", "coachId", u.coachId), ST.list("payouts", "coachId", u.coachId), ST.list("families"), safeList(ST.query("media", "coachIds", "array-contains", u.coachId))]);
      const cp = await ST.get("coachPay", u.coachId).catch(() => null); S.coachPay = cp ? { [u.coachId]: cp } : {};
      S.payments = []; S.expenses = []; S.invites = [];
    } else {
      const f = await ST.get("families", u.familyId).catch(() => null);
      S.families = f ? [f] : [];
      [S.skiers, S.lessons, S.payments, S.media] = await Promise.all([ST.list("skiers", "familyId", u.familyId), ST.list("lessons", "familyId", u.familyId), ST.list("payments", "familyId", u.familyId), safeList(ST.query("media", "familyIds", "array-contains", u.familyId))]);
      S.expenses = []; S.payouts = []; S.invites = [];
    }
    S.media = sortMedia(S.media);
    S.training = null;
    if (r !== "parent") {
      if (!ST.live && window.ADS_TRAINING) S.training = window.ADS_TRAINING;
      else { try { const t = await ST.get("private", "training"); if (t && t.json) S.training = JSON.parse(t.json); } catch (e) { console.warn(e); } }
    }
  }
  async function reload() { await load(); render(); }

  /* ------------------------------------------------------------ login */
  function vLogin() {
    const top = `<div class="login-top">${CT.markWhite}<h1>${CT.titleBig || "ATELIER S"}</h1><p>École de ski · Kfardebian</p></div>`;
    if (!ST.live) {
      return `${top}<div class="login-card"><h2>Try the app</h2><p>This copy has no Firebase settings yet, so it runs with sample families on this device.</p>
      <div class="col"><button class="btn" data-role="parent">${icon("user")} I'm a parent</button><button class="btn light" data-role="coach">${icon("whistle")} I'm a coach</button><button class="btn light" data-role="admin">${icon("grid")} I'm the admin</button></div>
      <p class="small">To go live, follow README.md and add your Firebase settings in js/config.js.</p></div>`;
    }
    const u = ST.user;
    if (u && !u.verified) {
      return `${top}<div class="login-card"><h2>Check your email</h2><p>We sent a verification link to <b>${esc(u.email)}</b>. Open it, then come back and tap the button below.</p>
        <div class="col"><button class="btn" id="verified">I've verified my email</button><button class="btn light" id="resend">Send the link again</button><button class="btn light" id="out">Use another email</button></div></div>`;
    }
    if (u && u.noInvite) {
      return `${top}<div class="login-card"><h2>No invitation yet</h2><p><b>${esc(u.email)}</b> has not been invited. Ask Atelier S to invite this email, then sign in again.</p>
        <div class="col"><a class="btn wa" href="${wa(DEFAULT_SETTINGS.adminPhone, "Hello, please invite " + u.email + " to the Atelier S app.")}" target="_blank" rel="noopener">Message us on WhatsApp</a><button class="btn light" id="retry">I've been invited, try again</button><button class="btn light" id="out">Sign out</button></div></div>`;
    }
    return `${top}<form class="login-card" id="auth"><div class="seg"><button type="button" class="on" data-mode="in">Sign in</button><button type="button" data-mode="up">Create account</button></div>
      <label>Email<input name="email" type="email" autocomplete="email" required></label>
      <label>Password<input name="pw" type="password" autocomplete="current-password" minlength="6" required></label>
      <button class="btn" type="submit" id="go">Sign in</button>
      <button class="link" type="button" id="forgot">Forgot password?</button>
      <p class="small" id="hint">Use the email Atelier S invited.</p></form>`;
  }
  function mountLogin(el) {
    el.querySelectorAll("[data-role]").forEach(b => b.onclick = async () => { S.user = await ST.signInDemo(b.dataset.role); await load(); location.hash = HOME[S.user.role]; render(); });
    const f = el.querySelector("#auth");
    if (f) {
      let mode = "in";
      f.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
        mode = b.dataset.mode; f.querySelectorAll("[data-mode]").forEach(x => x.classList.toggle("on", x === b));
        f.querySelector("#go").textContent = mode === "in" ? "Sign in" : "Create account";
        f.querySelector("#hint").textContent = mode === "in" ? "Use the email Atelier S invited." : "Use the exact email Atelier S invited. You will get a verification link.";
      });
      f.onsubmit = async e => {
        e.preventDefault(); const d = formData(f);
        await safe(async () => { if (mode === "in") await ST.signIn(d.email.trim(), d.pw); else await ST.signUp(d.email.trim(), d.pw); });
      };
      f.querySelector("#forgot").onclick = async () => { const em = f.querySelector("[name=email]").value.trim(); if (!em) return toast("Type your email first", true); await safe(() => ST.resetPassword(em), "Password reset email sent"); };
    }
    const on = (id, fn) => { const b = el.querySelector(id); if (b) b.onclick = fn; };
    on("#verified", async () => { await safe(() => ST.refresh()); await afterAuth(); });
    on("#resend", () => safe(() => ST.resendVerification(), "Link sent"));
    on("#retry", async () => { await safe(() => ST.refresh()); await afterAuth(); });
    on("#out", async () => { await ST.signOut(); render(); });
  }

  /* ------------------------------------------------------------ parent: home */
  function vParentHome() {
    const f = S.families[0]; const acc = f ? familyAccount(f.id) : null;
    const up = S.lessons.filter(l => l.date >= today() && ["confirmed", "requested"].includes(l.status)).sort(byDate);
    const kids = S.skiers.map(sk => {
      const P = progressOf(sk); const L = LV[sk.level]; const nx = up.find(l => (l.skierIds || []).includes(sk.id)); const nl = nextLevel(sk.level);
      return `<a class="hero kcard" href="#/progress/${sk.id}" style="${cssImg(heroFor(sk))}">
        <div class="hero-top"><span class="glass">${bib(sk.level, 20)} ${esc(L.name)}</span><span class="glass">Level ${L.n} · ${P.solid}/${P.total}</span></div>
        <div class="hero-b"><h2>${esc(first(sk.name))}</h2><p>${nx ? "Next lesson · " + fdate(nx.date) : "No lesson booked"}</p>
        <div class="kbar"><span style="width:${Math.max(P.pct, 4)}%"></span></div><em>${journeyDone(sk) ? "Beginner journey complete" : P.ready ? "Ready for the level check" : nl ? "On the way to " + esc(LV[nl].name) : "On the way to the end of the journey"}</em></div></a>`;
    }).join("");
    const bal = acc ? acc.balance : 0;
    return `<p class="hello">${greeting()}, ${esc(first(S.user.name))}</p><h1 class="big">Your skiers</h1>
      ${kids ? `<div class="hscroll">${kids}</div>` : empty("No skiers yet. Atelier S will add your children.")}
      <div class="tiles">${tile({ h: "#/book", t: "Book a lesson", s: "Half day from " + money(priceFor("half", 1)), ic: "plus", dark: true })}
        ${tile({ h: "#/payments", t: bal > 0 ? "To pay" : bal < 0 ? "Credit" : "Payments", s: bal ? money(Math.abs(bal)) : "All settled", ic: "money" })}
        ${tile({ h: "#/map", t: "Piste map", s: "Meeting points", ic: "map" })}
        ${tile({ h: wa(S.settings.adminPhone, "Hello Atelier S, "), ext: true, t: "WhatsApp", s: "Message the school", ic: "chat" })}</div>
      ${sec("Upcoming", ["#/lessons", "All lessons"])}${up.map(lessonCard).join("") || empty("Nothing booked yet.")}
      ${S.media.length ? sec("Latest from the slopes", ["#/gallery", "See all"]) + mediaGrid(S.media.slice(0, 6), "home", "mstrip") : ""}`;
  }

  function noteHtml(l) {
    return `<div class="note"><em>${fdate(l.date)}${l.theme ? " · " + esc(l.theme) : ""}</em>${l.coachNote ? `<p>${esc(l.coachNote)}</p>` : ""}${l.nextGoal ? `<p class="next"><b>Next lesson:</b> ${esc(l.nextGoal)}</p>` : ""}</div>`;
  }
  /* ------------------------------------------------------------ progress (parent view of a skier) */
  function vProgress(id) {
    const sk = skier(id) || S.skiers[0]; if (!sk) return head("Progress") + empty("No skiers yet.");
    const L = LV[sk.level] || LEVELS[0]; const P = progressOf(sk); const nl = nextLevel(sk.level); const cur = ORDER.indexOf(sk.level);
    const switcher = S.skiers.length > 1 ? `<div class="seg wide">${S.skiers.map(s => `<a href="#/progress/${s.id}" class="${s.id === sk.id ? "on" : ""}">${esc(first(s.name))}</a>`).join("")}</div>` : "";
    const ss = skierStats(sk);
    const skills = P.st.map(s => `<li class="${s.st === "I" ? "ok" : s.st !== "NI" ? "mid" : ""}"><i>${s.st === "I" ? icon("check", 16) : ""}</i><div><b>${esc(s.t)}</b><span>${PARENT_LABEL[s.st]}${s.d && s.st !== "NI" ? " · " + fdate(s.d) : ""}</span></div></li>`).join("");
    const nexts = ORDER.slice(cur + 1).map(c => `<div class="step">${bib(c, 30)}<div><b>${esc(LV[c].name)}</b><span>${esc(LV[c].verb)} · ${esc(LV[c].goal)}</span></div></div>`).join("");
    const passed = (sk.history || []).filter(h => h.result === "passed").slice().reverse().map(h => `<div class="step done">${bib(h.level, 30)}<div><b>${esc((LV[h.level] || {}).name || h.level)}</b><span>Validated · ${fdate(h.date)}</span></div>${icon("check", 18)}</div>`).join("");
    const notes = S.lessons.filter(l => l.status === "done" && (l.skierIds || []).includes(sk.id) && (l.coachNote || l.theme || l.nextGoal)).sort(byDate).reverse().slice(0, 3).map(noteHtml).join("");
    const media = mediaOf(sk.id);
    return `${switcher}${heroCard(sk, "tall")}
      ${statsRow([["Lessons", ss.lessons], ["Skills learned", ss.learned], ["Levels validated", ss.passed]])}
      <a class="card pp-entry" href="#/passport/${sk.id}">${icon("book", 22)}<div><b>Ski passport</b><span>Every level, every skill and the lesson log · print or save as PDF</span></div>${icon("chev", 18)}</a>
      ${sec("Route to 1ère Étoile")}<div class="card trail-card">${trailMap(sk)}</div>
      ${journeyDone(sk) ? `<div class="card done-card">${icon("flag", 22)}<div><b>Beginner journey complete</b><span>${esc(first(sk.name))} validated 1ère Étoile. The coach sets the next goal together with you.</span></div></div>` : ""}
      <div class="card now" style="--c:${L.color}"><div class="now-h">${bib(sk.level, 48)}<div><span>Level ${L.n} · ${esc(L.verb)}</span><h3>${esc(L.name)}</h3><p>${esc(L.goal)}</p></div></div>
        <div class="row between small-row"><b>${P.solid} of ${P.total} skills on their own</b><span>${P.pct}%</span></div>${pbar(P.pct, L.color)}
        <ul class="learn">${skills}</ul>
        <div class="test ${P.ready ? "ready" : ""}"><span>${icon("flag", 16)} Level check</span><b>${esc(L.check)}</b>
        <p>${journeyDone(sk) ? "Validated." : P.ready ? "Every skill is done on their own: the coach runs the check at the next lesson." : `When the skills are done on their own, the coach runs this check${nl ? ". Then " + esc(first(sk.name)) + " moves up to " + esc(LV[nl].name) : ""}.`}</p>
        <p class="ach">Achievement: ${esc(L.achievement)}</p></div></div>
      ${nexts ? sec("Next on the route") + `<div class="card steps">${nexts}</div>` : ""}
      ${passed ? sec("Levels validated") + `<div class="card steps">${passed}</div>` : ""}
      ${sec("From the coach", ["#/lessons", "All lessons"])}<div class="card">${notes || empty("Notes appear after each lesson.")}</div>
      ${media.length ? sec("Photos and videos", ["#/gallery/" + sk.id, "See all"]) + mediaGrid(media.slice(0, 6), "prog", "mstrip") : ""}
      ${sec("Details")}${rows([{ id: "gear", ic: "ruler", t: "Gear sizes", s: gearLine(sk) }, { id: "consent", ic: "shield", t: "Consent form", s: sk.consent ? "Signed · " + fdate(sk.consent.date) : "Not filled in yet", cls: sk.consent ? "" : "warn" }])}`;
  }
  function gearLine(sk) { const g = sk.gear || {}; return [g.heightCm && g.heightCm + " cm", g.bootEU && "boots " + g.bootEU, g.skiLengthCm && "skis " + g.skiLengthCm + " cm", g.helmet && "helmet " + g.helmet].filter(Boolean).join(" · ") || "Not filled in yet"; }
  function gearForm(sk) {
    const g = sk.gear || {};
    sheet(`<h3>Gear sizes · ${esc(first(sk.name))}</h3><form id="gf" class="grid2f">
      <label>Height (cm)<input name="heightCm" type="number" inputmode="numeric" value="${esc(g.heightCm || "")}"></label><label>Weight (kg)<input name="weightKg" type="number" inputmode="numeric" value="${esc(g.weightKg || "")}"></label>
      <label>Boots (EU)<input name="bootEU" type="number" step="0.5" inputmode="decimal" value="${esc(g.bootEU || "")}"></label><label>Ski length (cm)<input name="skiLengthCm" type="number" inputmode="numeric" value="${esc(g.skiLengthCm || "")}"></label>
      <label>Helmet<select name="helmet">${["", "XS", "S", "M", "L", "XL"].map(x => opt(x, x || "—", g.helmet)).join("")}</select></label><label>Notes<input name="notes" value="${esc(g.notes || "")}" placeholder="Own skis…"></label>
      <button class="btn full">Save</button></form>
      <a class="btn wa" target="_blank" rel="noopener" href="${waShare(`Rental sizes for ${sk.name}: height ${g.heightCm || "?"} cm, weight ${g.weightKg || "?"} kg, boots EU ${g.bootEU || "?"}, skis ${g.skiLengthCm || "?"} cm, helmet ${g.helmet || "?"}. Atelier S.`)}">${icon("chat", 20)} Send sizes to the rental shop</a>`,
      (s, close) => s.querySelector("#gf").onsubmit = async e => {
        e.preventDefault(); const d = formData(e.target); ["heightCm", "weightKg", "bootEU", "skiLengthCm"].forEach(k => d[k] = d[k] ? Number(d[k]) : "");
        close(); await safe(() => ST.update("skiers", sk.id, { gear: d, updatedAt: today() }), "Saved"); await reload();
      });
  }
  function consentForm(sk) {
    const c = sk.consent || {}; const edit = role() === "parent" || role() === "admin";
    if (!edit) return sheet(`<h3>Consent form · ${esc(first(sk.name))}</h3>${sk.consent ? `<p><b>Signed</b> by ${esc(c.signedBy)} on ${fdate(c.date)}.</p><p>Photos: <b>${c.photo ? "yes" : "no"}</b></p><p>Allergies: ${esc(c.allergies || "—")}<br>Medical: ${esc(c.medical || "—")}<br>Emergency: ${esc(c.emergencyName || "")} ${esc(c.emergencyPhone || "")}</p>` : `<p class="warn">Not filled in yet.</p>`}`);
    sheet(`<h3>Consent form · ${esc(first(sk.name))}</h3><form id="kf">
      <label>Allergies<input name="allergies" value="${esc(c.allergies || "")}" placeholder="None"></label>
      <label>Medical information the instructor should know<input name="medical" value="${esc(c.medical || "")}" placeholder="None"></label>
      <label>Emergency contact name<input name="emergencyName" required value="${esc(c.emergencyName || "")}"></label>
      <label>Emergency contact phone<input name="emergencyPhone" type="tel" required value="${esc(c.emergencyPhone || "")}"></label>
      <label class="check"><input type="checkbox" name="photo" ${c.photo || !sk.consent ? "checked" : ""}> Photos and videos of my child may be taken during lessons and shared with me in the app</label>
      <label class="check"><input type="checkbox" name="agree" required> I agree to the school's safety rules: helmet compulsory, sign-out only to a named adult</label>
      <label>Signed by<input name="signedBy" required value="${esc(c.signedBy || S.user.name || "")}"></label>
      <button class="btn">Sign and save</button></form>`, (s, close) => s.querySelector("#kf").onsubmit = async e => {
        e.preventDefault(); const d = formData(e.target); const data = { allergies: d.allergies, medical: d.medical, emergencyName: d.emergencyName, emergencyPhone: d.emergencyPhone, photo: !!d.photo, signedBy: d.signedBy, date: today() };
        close(); await safe(() => ST.update("skiers", sk.id, { consent: data, updatedAt: today() }), "Consent saved"); await reload();
      });
  }
  function mountProgress(el, id) {
    const sk = skier(id) || S.skiers[0]; if (!sk) return;
    const g = el.querySelector("#gear"); if (g) g.onclick = () => gearForm(sk);
    const c = el.querySelector("#consent"); if (c) c.onclick = () => consentForm(sk);
  }

  /* ------------------------------------------------------------ skier (staff view) */
  function vSkier(id) {
    const sk = skier(id); if (!sk) return head("Skier", { back: true }) + empty("Skier not found");
    const r = role(); const L = LV[sk.level] || LEVELS[0]; const P = progressOf(sk); const nl = nextLevel(sk.level); const ss = skierStats(sk);
    const skills = P.st.map(s => `<div class="skill mk-${s.st}"><div class="sk-t"><b>${esc(s.t)}</b><span>${MARK_LABEL[s.st]}${s.d ? " · " + fdate(s.d) : ""}</span></div>
      <div class="nphi" role="group" aria-label="${esc(s.t)}">${MARKS.map(k => `<button type="button" class="${s.st === k ? "on" : ""}" data-mark="${s.i}" data-st="${k}" title="${MARK_LABEL[k]}" aria-pressed="${s.st === k}">${k}</button>`).join("")}</div></div>`).join("");
    const pass = journeyDone(sk) ? `<div class="test ready"><span>${icon("flag", 16)} Beginner journey complete</span><b>1ère Étoile validated</b><p>Set the next goal with the family.</p></div>`
      : `<div class="test ${P.ready ? "ready" : ""}"><span>${icon("flag", 16)} Check before moving on${P.ready ? " · ready" : ""}</span><b>${esc(L.check)}</b>
      <p class="ach">Achievement: ${esc(L.achievement)}</p>
      ${P.ready ? `<button class="btn" id="passtest">Record the level check</button>` : `<p>Run it when the key skills are consistent and done independently.</p><button class="link" id="passtest">Record it anyway</button>`}</div>`;
    const hist = (sk.history || []).slice().reverse().map(h => `<div class="step ${h.result === "passed" ? "done" : ""}">${bib(h.level, 26)}<div><b>${esc((LV[h.level] || {}).name || h.level)}</b><span>${h.result === "passed" ? "Validated" : "Not yet"} · ${fdate(h.date)}</span></div></div>`).join("");
    const doneL = S.lessons.filter(l => l.status === "done" && (l.skierIds || []).includes(sk.id)).sort(byDate).reverse();
    const notes = doneL.filter(l => l.coachNote || l.theme || l.nextGoal).slice(0, 5).map(noteHtml).join("");
    const handover = doneL.find(l => l.nextGoal);
    const media = mediaOf(sk.id);
    const f = fam(sk.familyId);
    return `${head("Skier", { back: true })}${heroCard(sk, "")}
      ${statsRow([["Lessons", ss.lessons], ["Skills done", ss.learned], ["Levels validated", ss.passed]])}
      <div class="card trail-card">${trailMap(sk)}</div>
      ${handover ? `<div class="card handover">${icon("target", 22)}<div><span>Start here · goal set ${fdate(handover.date)}${coach(handover.coachId) ? " by " + esc(coach(handover.coachId).name) : ""}</span><b>${esc(handover.nextGoal)}</b></div></div>` : ""}
      <div class="card now" style="--c:${L.color}"><div class="now-h">${bib(sk.level, 44)}<div><span>Level ${L.n} · ${esc(L.verb)}</span><h3>${esc(L.name)}</h3><p>${P.solid} of ${P.total} skills done independently</p></div></div>${pbar(P.pct, L.color)}
        <p class="small mark-key">Tap to mark each skill: NI not introduced · P practising · H with help · I independently</p>
        <div class="skills">${skills}</div>${pass}
        ${S.training ? `<a class="btn light" href="#/tlevel/${sk.level}">${icon("book", 20)} Training for ${esc(L.name)}</a>` : ""}</div>
      ${sec("Photos and videos", media.length ? ["#/gallery/" + sk.id, "See all"] : null)}${media.length ? mediaGrid(media.slice(0, 6), "sk", "mstrip") : ""}
      <button class="btn ghost" data-upload="${sk.id}">${icon("camera", 20)} Add photos or videos</button>
      ${sec("Lesson log")}<div class="card">${notes || empty("Each lesson you close adds what was practised, the progress and the next goal.")}</div>
      ${hist ? sec("Level history") + `<div class="card steps">${hist}</div>` : ""}
      ${sec("Details")}${rows([{ h: "#/passport/" + sk.id, ic: "book", t: "Ski passport", s: "Profile, levels, lesson log · print or save as PDF" }, { id: "startass", ic: "book", t: "Starting assessment", s: esc([sk.experience, sk.startNote].filter(Boolean).join(" · ") || "Not recorded") }, { id: "gear", ic: "ruler", t: "Gear sizes", s: gearLine(sk) }, { id: "consent", ic: "shield", t: "Consent form", s: sk.consent ? (sk.consent.photo ? "Signed · photos allowed" : "Signed · no photos") : "Not filled in yet", cls: sk.consent && sk.consent.photo ? "" : "warn" }]
        .concat(f && f.phone ? [{ h: wa(f.phone), ext: true, ic: "chat", t: "WhatsApp " + esc(first(f.parentName || f.name)), s: esc(f.phone) }] : []))}
      ${r === "admin" ? `<div class="row"><button class="btn light" id="editskier">Edit skier</button><button class="btn light danger" id="delskier">Delete</button></div>` : ""}`;
  }
  function mountSkier(el, id) {
    const sk = skier(id); if (!sk) return;
    el.querySelectorAll("[data-mark]").forEach(b => b.onclick = async () => {
      const i = Number(b.dataset.mark), st = b.dataset.st;
      const prog = JSON.parse(JSON.stringify(sk.progress || {})); prog[sk.level] = prog[sk.level] || {};
      if (st === "NI") delete prog[sk.level]["s" + i]; else prog[sk.level]["s" + i] = { st, d: today(), by: S.user.coachId || "admin" };
      sk.progress = prog;
      await safe(() => ST.update("skiers", sk.id, { progress: prog, updatedAt: today() }), MARK_LABEL[st]); await reload();
    });
    const sa = el.querySelector("#startass");
    if (sa) sa.onclick = () => sheet(`<h3>Starting assessment · ${esc(first(sk.name))}</h3><p><b>Previous experience:</b> ${esc(sk.experience || "Not recorded")}</p><p><b>Initial observations:</b> ${esc(sk.startNote || "—")}</p>${role() === "admin" ? `<p class="small">Change it with Edit skier.</p>` : ""}`);
    const pt = el.querySelector("#passtest");
    if (pt) pt.onclick = () => {
      const nl = nextLevel(sk.level);
      sheet(`<h3>Level check · ${esc(LV[sk.level].name)}</h3><p>${esc(LV[sk.level].check)}</p><p class="small">Set up the task on suitable terrain, explain and demonstrate, and watch more than one attempt.</p><label>Date<input type="date" id="pd" value="${today()}"></label>
        <div class="col"><button class="btn" id="passed">${nl ? "Validate → " + esc(LV[nl].name) : "Validate · journey complete"}</button><button class="btn light" id="notyet">Not yet: practise and check again</button></div>`, (s, close) => {
        const rec = async result => {
          const h = (sk.history || []).concat([{ level: sk.level, result, date: s.querySelector("#pd").value, coachId: sk.coachId || S.user.coachId || "" }]);
          const patch = { history: h, updatedAt: today() }; if (result === "passed" && nl) patch.level = nl;
          close(); await safe(() => ST.update("skiers", sk.id, patch), result === "passed" ? (nl ? "Level validated" : "Journey complete") : "Recorded: not yet"); await reload();
        };
        s.querySelector("#passed").onclick = () => rec("passed"); s.querySelector("#notyet").onclick = () => rec("not yet");
      });
    };
    const g = el.querySelector("#gear"); if (g) g.onclick = () => gearForm(sk);
    const c = el.querySelector("#consent"); if (c) c.onclick = () => consentForm(sk);
    const es = el.querySelector("#editskier"); if (es) es.onclick = () => skierForm(sk);
    const ds = el.querySelector("#delskier");
    if (ds) ds.onclick = () => confirmBox("Delete " + sk.name + "?", async () => { await safe(() => ST.remove("skiers", sk.id), "Deleted"); await load(); location.hash = "#/skiers"; }, "Delete");
  }
  function skierForm(sk, familyId) {
    sk = sk || { familyId, level: ORDER[0] };
    sheet(`<h3>${sk.id ? "Edit skier" : "New skier"}</h3><form id="sf">
      <label>Name<input name="name" required value="${esc(sk.name || "")}"></label>
      <label>Birth year<input name="birthYear" type="number" min="1940" max="2030" value="${esc(sk.birthYear || "")}"></label>
      <label>Family<select name="familyId">${S.families.map(f => opt(f.id, f.name, sk.familyId)).join("")}</select></label>
      <label>Previous experience<select name="experience">${["", "Never skied", "Some lessons", "Skied before"].map(x => opt(x, x || "—", sk.experience)).join("")}</select></label>
      <label>Initial observations<input name="startNote" value="${esc(sk.startNote || "")}" placeholder="Stops in a snowplough already…"></label>
      <label>Start date<input name="startDate" type="date" value="${esc(sk.startDate || "")}"></label>
      <label>Recommended starting level<select name="startLevel">${opt("", "—", sk.startLevel)}${LEVELS.map(L => opt(L.code, L.n + " · " + L.name, sk.startLevel)).join("")}</select></label>
      <label>Level (the first one that matches)<select name="level">${LEVELS.map(L => opt(L.code, L.n + " · " + L.name, sk.level)).join("")}</select></label>
      <label>Coach<select name="coachId">${opt("", "—", sk.coachId)}${S.coaches.map(c => opt(c.id, c.name, sk.coachId)).join("")}</select></label>
      <button class="btn">Save</button></form>`, (s, close) => s.querySelector("#sf").onsubmit = async e => {
      e.preventDefault(); const d = formData(e.target); d.birthYear = d.birthYear ? Number(d.birthYear) : "";
      close();
      if (sk.id) await safe(() => ST.update("skiers", sk.id, d), "Saved");
      else await safe(() => ST.add("skiers", Object.assign(d, { progress: {}, history: [], gear: {}, consent: null, notes: "" })), "Skier added");
      await reload();
    });
  }


  /* ------------------------------------------------------------ ski passport (parents, coaches, admin) */
  function vPassport(id) {
    const r = role(); const sk = skier(id) || (r === "parent" ? S.skiers[0] : null);
    if (!sk) return head("Ski passport", { back: true }) + empty("Skier not found");
    const c = coach(sk.coachId); const L = LV[sk.level] || LEVELS[0]; const cur = ORDER.indexOf(sk.level);
    const done = S.lessons.filter(l => l.status === "done" && (l.skierIds || []).includes(sk.id)).sort(byDate);
    const start = sk.startDate || (done[0] && done[0].date) || "";
    const passed = {}; (sk.history || []).forEach(h => { if (h.result === "passed") passed[h.level] = h; });
    const who = h => { const x = coach(h && h.coachId); return x ? x.name : ""; };
    const dlong = d => d ? new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
    const f = (k, v) => `<div class="pp-f"><span>${k}</span><b>${v || "—"}</b></div>`;
    const age = sk.birthYear ? `${sk.birthYear} · ${new Date().getFullYear() - sk.birthYear} years` : "";
    const switcher = r === "parent" && S.skiers.length > 1 ? `<div class="seg wide">${S.skiers.map(s => `<a href="#/passport/${s.id}" class="${s.id === sk.id ? "on" : ""}">${esc(first(s.name))}</a>`).join("")}</div>` : "";
    const exp = ["Never skied", "Some lessons", "Skied before"].map(x => `<span class="${sk.experience === x ? "on" : ""}">${x}</span>`).join("");
    const journey = ORDER.map((code, i) => {
      const Lc = LV[code]; const h = passed[code];
      const st = h ? `<span class="ok">${icon("check", 14)} ${dlong(h.date)}</span>` : i === cur ? `<span class="cur">Current level</span>` : i < cur ? `<span class="ok">${icon("check", 14)} Validated</span>` : `<span class="no">—</span>`;
      return `<div class="pp-j">${bib(code, 26)}<em>0${i + 1}</em><div><b>${esc(Lc.name)}</b><small>${esc(Lc.verb)}</small></div>${st}</div>`;
    }).join("");
    const levels = ORDER.map((code, i) => {
      const Lc = LV[code]; const sts = skillState(sk, code); const h = passed[code];
      const tag = h ? `<span class="chip done">Validated</span>` : i === cur ? `<span class="chip confirmed">Current</span>` : i < cur ? `<span class="chip done">Validated</span>` : "";
      const sks = sts.map(x => `<div class="pp-sk"><div>${esc(x.t)}${x.d && x.st !== "NI" ? `<small>${dlong(x.d)}</small>` : ""}</div><div class="pp-m">${MARKS.map(k => `<i class="${x.st === k ? "on " + k : ""}" title="${MARK_LABEL[k]}">${k}</i>`).join("")}</div></div>`).join("");
      return `<details class="card pp-lv" ${code === sk.level ? "open" : ""}><summary>${bib(code, 30)}<div><span>Level ${Lc.n} · ${esc(Lc.verb)}</span><b>${esc(Lc.name)}</b></div>${tag}${icon("chev", 18)}</summary>
        <p class="pp-goal"><b>Goal.</b> ${esc(Lc.goal)}</p>${sks}
        <div class="pp-check"><span>${icon("flag", 14)} Check before moving on</span>${esc(Lc.check)}</div>
        <div class="pp-val"><b>Level validated:</b> ${h ? dlong(h.date) + (who(h) ? " · " + esc(who(h)) : "") : i < cur ? "Yes" : "Not yet"}<br><b>Achievement:</b> ${esc(Lc.achievement)}</div></details>`;
    }).join("");
    const log = done.slice().reverse().map(l => `<div class="pp-log"><b>${dlong(l.date)}${coach(l.coachId) ? " · " + esc(coach(l.coachId).name) : ""}</b>
      ${l.theme ? `<p><span>Practised</span>${esc(l.theme)}</p>` : ""}${l.coachNote ? `<p><span>Progress</span>${esc(l.coachNote)}</p>` : ""}${l.nextGoal ? `<p><span>Next lesson</span>${esc(l.nextGoal)}</p>` : ""}</div>`).join("");
    const P = progressOf(sk); const lastGoal = done.slice().reverse().find(l => l.nextGoal);
    return `${head("Ski passport", { back: true, right: `<button class="round" id="pp-print" aria-label="Print or save as PDF">${icon("upload", 20)}</button>` })}${switcher}
      <div class="pp">
      <div class="pp-band"><div class="k">${CT.markWhite}${CT.titleSmall || "ATELIER S"}</div><h2>Beginner ski passport</h2><p>${esc(sk.name)} · from first steps to confident turns</p></div>
      ${sec("Student profile")}<div class="card pp-grid">${f("Student", esc(sk.name))}${f("Birth year / age", age)}${f("Start date", dlong(start))}${f("Current level", L.n + " · " + esc(L.name))}${f("Instructor", c ? esc(c.name) : "")}${f("Previous experience", esc(sk.experience || ""))}</div>
      ${sec("Starting assessment")}<div class="card"><div class="pp-exp">${exp}</div><div class="pp-grid">${f("Initial observations", esc(sk.startNote || ""))}${f("Recommended starting level", sk.startLevel && LV[sk.startLevel] ? LV[sk.startLevel].n + " · " + esc(LV[sk.startLevel].name) : "")}${f("Date", dlong(start))}</div></div>
      ${sec("The beginner journey")}<div class="card">${journey}</div>
      ${sec("Skills by level")}<div class="pp-key">${CT.scale.map(x => `<span><b>${esc(x.k)}</b> ${esc(x.t)}</span>`).join("")}</div>${levels}
      ${sec("Lesson log")}<div class="card">${log || empty("Each lesson adds what was practised, the progress and the next goal.")}</div>
      ${sec("Current summary")}<div class="card pp-grid">${f("Level", L.n + " · " + esc(L.name))}${f("Skills on their own", P.solid + " of " + P.total)}${f("Lessons", done.length)}${f("Last lesson", done.length ? dlong(done[done.length - 1].date) : "")}${lastGoal ? `<div class="pp-f wide"><span>Next goal</span><b>${esc(lastGoal.nextGoal)}</b></div>` : ""}</div>
      <p class="small pp-foot">${esc(CT.esfNote)}</p></div>
      <button class="btn light" id="pp-print2">${icon("upload", 20)} Print or save as PDF</button>
      ${r !== "parent" ? `<a class="btn ghost" href="#/skier/${sk.id}">Open ${esc(first(sk.name))}'s page</a>` : ""}`;
  }
  function mountPassport(el) {
    const go = () => { const ds = [...el.querySelectorAll("details.pp-lv")]; const was = ds.map(d => d.open); ds.forEach(d => d.open = true); document.body.classList.add("printing"); setTimeout(() => { window.print(); document.body.classList.remove("printing"); ds.forEach((d, i) => d.open = was[i]); }, 60); };
    ["#pp-print", "#pp-print2"].forEach(s => { const b = el.querySelector(s); if (b) b.onclick = go; });
  }

  /* ------------------------------------------------------------ documents */
  function vDocs() {
    const r = role(); const D = CT.docs || {};
    const kids = r === "admin" ? S.skiers.slice().sort((a, b) => a.name.localeCompare(b.name)) : S.skiers;
    const pass = kids.map(sk => ({ h: "#/passport/" + sk.id, bib: bib(sk.level, 30), t: esc(sk.name), s: "Ski passport · " + esc((LV[sk.level] || {}).name || "") }));
    const files = [{ h: asset(D.brochure), ext: true, ic: "book", t: "School brochure", s: "PDF · levels, lessons, rates, safety" }];
    if (r !== "parent") files.push({ h: asset(D.passport), ext: true, ic: "receipt", t: "Blank ski passport", s: "PDF to print, four pages" });
    return `${head("Documents", { back: r !== "coach" })}
      ${sec(r === "parent" ? "Your ski passports" : "Ski passports")}${pass.length ? rows(pass) : `<div class="card">${empty("No skiers yet.")}</div>`}
      ${r !== "parent" ? sec("For coaches") + rows([{ h: "#/training", ic: "book", t: "Training programme", s: "Levels, drills, checks, the passport · not visible to parents" }]) : ""}
      ${sec("To download")}${rows(files)}
      ${sec("More")}${rows([{ h: "#/school", ic: "flag", t: "About the school", s: "Who we are, lessons, levels, rates, safety" }, { h: "#/map", ic: "map", t: "Piste map", s: "Mzaar runs and our meeting points" }])}`;
  }

  /* ------------------------------------------------------------ gallery */
  let galType = "all";
  function vGallery(arg) {
    const sk = arg ? skier(arg) : null;
    let list = S.media.filter(m => galType === "all" || (galType === "video" ? m.type !== "photo" : m.type === "photo"));
    if (sk) list = list.filter(m => (m.skierIds || []).includes(sk.id));
    const cover = S.media.find(m => m.type === "photo");
    const kids = role() === "parent" && S.skiers.length > 1 ? S.skiers : [];
    const types = [["all", "All"], ["photo", "Photos"], ["video", "Videos"]].map(([k, t]) => `<button class="${galType === k ? "on" : ""}" data-gt="${k}">${t}</button>`).join("");
    return `<div class="hero gal" style="${cssImg(cover ? (cover.thumb || cover.url) : HEROES[1])}"><div class="hero-top">${sk ? `<a class="round glass-btn" href="#/gallery" aria-label="All">${icon("back", 20)}</a>` : "<i></i>"}${isStaff() ? `<button class="round glass-btn" data-upload="${sk ? sk.id : ""}" aria-label="Add">${icon("plus", 20)}</button>` : ""}</div>
        <div class="hero-b"><h1>${sk ? esc(first(sk.name)) : "Gallery"}</h1><p>${role() === "parent" ? "Your children's moments on the snow" : "Photos and videos from the lessons"} · ${plural(S.media.filter(m => !sk || (m.skierIds || []).includes(sk.id)).length, "item")}</p></div></div>
      <div class="seg">${types}</div>
      ${kids.length ? `<div class="chips">${kids.map(k => `<a class="chip-link ${sk && sk.id === k.id ? "on" : ""}" href="#/gallery/${k.id}">${bib(k.level, 18)} ${esc(first(k.name))}</a>`).join("")}</div>` : ""}
      ${list.length ? mediaGrid(list, "gal") : empty(role() === "parent" ? "Photos and videos from the lessons appear here." : "Nothing yet. Tap + to add photos or videos.")}`;
  }
  function mountGallery(el) { el.querySelectorAll("[data-gt]").forEach(b => b.onclick = () => { galType = b.dataset.gt; render(); }); }

  /* ------------------------------------------------------------ book */
  function vBook() {
    const sks = S.skiers;
    const mine = S.lessons.filter(l => l.date >= today() && ["requested", "confirmed"].includes(l.status)).sort(byDate);
    return `${head("Book a lesson", { kicker: "Private lessons only" })}<form class="card" id="bf">
      <span class="lbl">Who is skiing? Up to three children of the same level</span><div class="pick big">${sks.map(s => `<label class="pk">${bib(s.level, 26)}<input type="checkbox" name="sk" value="${s.id}"><span>${esc(first(s.name))}<em>${esc(LV[s.level].name)}</em></span></label>`).join("")}</div>
      <span class="lbl">Lesson</span><div class="seg wide" id="slotseg"><button type="button" class="on" data-slot="half">Half day</button><button type="button" data-slot="full">Full day</button></div>
      <p class="small" id="slothint">Half day: 9:00 to 12:00.</p>
      <label class="toggle"><input type="checkbox" name="early"><span></span>We arrive by 8:00: start at 8:30</label>
      <label>Date<input type="date" name="date" min="${today()}" required></label>
      <span class="lbl">Meeting point</span><div class="seg wide" id="ptseg">${POINTS.map((p, i) => `<button type="button" class="${i ? "" : "on"}" data-pt="${esc(p)}">${esc(p)}</button>`).join("")}</div>
      <label>Note<input name="note" placeholder="Anything we should know"></label>
      <div class="price-box"><span>Price</span><b id="est">—</b><em id="est2"></em></div>
      <button class="btn">Send the request</button>
      <p class="small">We confirm on WhatsApp. Lift pass and rental are not included.</p></form>
      ${sec("Your requests and bookings")}${mine.map(lessonCard).join("") || empty("Nothing yet.")}`;
  }
  function mountBook(el) {
    const f = el.querySelector("#bf"); if (!f) return;
    let slot = "half", point = POINTS[0];
    const est = () => {
      const n = f.querySelectorAll("[name=sk]:checked").length; const p = priceFor(slot, n || 1);
      f.querySelector("#est").textContent = n > 3 ? "Max 3" : (p != null ? money(p) : "On request");
      f.querySelector("#est2").textContent = n > 3 ? "Three children at most" : `${n || 1} ${n > 1 ? "children" : "child"} · ${slot === "full" ? "full day" : "half day"}`;
    };
    f.querySelectorAll("[data-slot]").forEach(b => b.onclick = () => { slot = b.dataset.slot; f.querySelectorAll("[data-slot]").forEach(x => x.classList.toggle("on", x === b)); f.querySelector("#slothint").textContent = slot === "half" ? "Half day: 9:00 to 12:00." : "Full day: morning and afternoon."; est(); });
    f.querySelectorAll("[data-pt]").forEach(b => b.onclick = () => { point = b.dataset.pt; f.querySelectorAll("[data-pt]").forEach(x => x.classList.toggle("on", x === b)); });
    f.querySelectorAll("[name=sk]").forEach(x => x.onchange = est); est();
    f.onsubmit = async e => {
      e.preventDefault(); const d = formData(f); const ids = [...f.querySelectorAll("[name=sk]:checked")].map(x => x.value);
      if (!ids.length) return toast("Choose who is skiing", true);
      if (ids.length > 3) return toast("Three children at most per lesson", true);
      const mixed = new Set(ids.map(i => skier(i).level)).size > 1;
      const data = { familyId: S.user.familyId, skierIds: ids, date: d.date, slot, early: !!d.early, meetingPoint: point, note: d.note || "", status: "requested", createdAt: today() };
      const ok = await safe(() => ST.add("lessons", data));
      if (ok) {
        const names = ids.map(i => first(skier(i).name)).join(", ");
        sheet(`<div class="done-ic">${icon("check", 34)}</div><h3>Request sent</h3><p>We will confirm the coach and the meeting point. You can also tell us on WhatsApp.</p>${mixed ? `<p class="small">Your children are at different levels: we may suggest separate lessons.</p>` : ""}<a class="btn wa" target="_blank" rel="noopener" href="${wa(S.settings.adminPhone, `Hello Atelier S, I requested a ${slot === "full" ? "full day" : "half day"} on ${fdate(d.date)} for ${names}${d.early ? " (early start 8:30)" : ""}, meeting at ${point}.`)}">${icon("chat", 20)} Send on WhatsApp</a>`);
        await reload();
      }
    };
  }

  /* ------------------------------------------------------------ parent: account, payments, lessons, school */
  function vAccount() {
    const f = S.families[0]; const acc = f ? familyAccount(f.id) : { billed: 0, paid: 0, balance: 0 };
    return `${head("Account")}<div class="card profile-card"><div class="av">${esc((S.user.name || "?").slice(0, 1))}</div><div><h3>${esc(S.user.name || "")}</h3><p>${esc(f ? f.name : "")}${S.user.email ? " · " + esc(S.user.email) : ""}</p></div></div>
      ${statsRow([["Lessons", money(acc.billed)], ["Paid", money(acc.paid)], acc.balance > 0 ? ["To pay", money(acc.balance), "due"] : ["Credit", money(-acc.balance), "good"]])}
      ${rows([{ h: "#/payments", ic: "receipt", t: "Payments and credits", s: "Cash on the day, Whish Money or OMT" },
        { h: "#/lessons", ic: "cal", t: "Lessons and coach notes", s: plural(S.lessons.length, "lesson") },
        { h: "#/docs", ic: "receipt", t: "Passports and documents", s: "Ski passports, the school brochure" },
        { h: "#/school", ic: "book", t: "About the school", s: "Who we are, lessons, levels, rates, safety" },
        { h: "#/map", ic: "map", t: "Piste map", s: "Mzaar runs and our meeting points" },
        { h: wa(S.settings.adminPhone, "Hello Atelier S, "), ext: true, ic: "chat", t: "WhatsApp Atelier S", s: esc(S.settings.adminPhone) },
        { id: "signout", ic: "out", t: "Sign out", right: "" }])}`;
  }
  function vPayments() {
    const f = S.families[0]; if (!f) return head("Payments", { back: true }) + empty("No family account.");
    const acc = familyAccount(f.id);
    const billed = S.lessons.filter(l => l.status === "done").sort(byDate).reverse().map(l => `<div class="hrow"><span>${fdate(l.date)} · ${slotLabel(l)}</span><b>${money(l.price)}</b></div>`).join("");
    const pays = S.payments.slice().sort(byDate).reverse().map(p => `<div class="hrow"><span>${fdate(p.date)} · ${METHODS[p.method] || p.method}${p.note ? " · " + esc(p.note) : ""}</span><b class="good">${money(p.amount)}</b></div>`).join("");
    const weather = acc.weather.map(l => `<div class="hrow"><span>${fdate(l.date)} · ${slotLabel(l)}</span><b>not charged</b></div>`).join("");
    return `${head("Payments", { back: true })}${statsRow([["Lessons", money(acc.billed)], ["Paid", money(acc.paid)], acc.balance > 0 ? ["To pay", money(acc.balance), "due"] : ["Credit", money(-acc.balance), "good"]])}
      <div class="note-box">Pay in cash on the day, or by Whish Money or OMT. A lesson we cancel for weather is not charged; anything already paid stays as credit for the next lesson.</div>
      ${sec("Lessons")}<div class="card">${billed || empty("No lessons yet.")}</div>
      ${weather ? sec("Weather credits") + `<div class="card">${weather}</div>` : ""}
      ${sec("Payments received")}<div class="card">${pays || empty("No payments yet.")}</div>`;
  }
  function vLessons() {
    const t = today();
    const up = S.lessons.filter(l => l.date >= t && l.status !== "done").sort(byDate);
    const past = S.lessons.filter(l => l.date < t || l.status === "done").sort(byDate).reverse();
    return `${head("Lessons", { back: true })}${sec("Coming up")}${up.map(lessonCard).join("") || empty("Nothing booked.")}
      ${sec("Past lessons")}${past.map(l => lessonCard(l) + (l.coachNote || l.nextGoal ? noteHtml(l).replace('class="note"', 'class="note under"') : "")).join("") || empty("No lessons yet.")}`;
  }
  function vSchool() {
    const SC = CT.school || {}; const pr = S.settings.prices; const cell = v => v == null || v === "" ? "Ask us" : money(v);
    const lv = LEVELS.map(L => `<div class="step">${bib(L.code, 32)}<div><b>${L.n} · ${esc(L.name)}</b><span>${esc(L.verb)} · ${esc(L.goal)}</span><em>Level check: ${esc(L.check)}</em></div></div>`).join("");
    const et = CT.etiquette.map(e => `<div class="hrow col2"><b>${esc(e.level)}</b><span>${esc(e.rules)}</span></div>`).join("");
    return `${head("About the school", { back: true })}
      <div class="hero" style="${cssImg(HEROES[0])}"><div class="hero-top"><span class="glass">Mzaar · Kfardebian</span></div><div class="hero-b"><h1>${CT.titleHero || "Atelier S"}</h1><p>Private lessons only: one skier, or up to three children of the same level.</p></div></div>
      ${SC.intro ? `<div class="card"><p class="lead-p">${esc(SC.intro)}</p><div class="feat">${SC.features.map(x => `<div>${icon(x[0], 22)}<b>${esc(x[1])}</b><span>${esc(x[2])}</span></div>`).join("")}</div><p class="small">${esc(SC.languages)}</p></div>
      ${sec("Private lessons only")}<div class="card"><p>${esc(SC.private)}</p><div class="feat four">${SC.every.map(x => `<div><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join("")}</div></div>
      ${sec("How a lesson runs")}<div class="card"><p class="small">${esc(SC.methodLead)}</p>${SC.method.map((x, k) => `<div class="tl"><b>${k + 1}</b><div><strong>${esc(x[0])}</strong> ${esc(x[1])}</div></div>`).join("")}</div>
      <div class="grid3">${SC.principles.map(x => `<div class="mini"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join("")}</div>` : ""}
      ${sec("Seven levels, one journey")}<div class="card steps">${lv}</div>
      <div class="card"><h3>How progress works</h3><p class="small">Progress follows the skills your child can show, not a number of lessons. After each lesson the coach marks every skill of the level:</p>
        <div class="scale">${CT.scale.map(x => `<div><b>${esc(x.k)}</b><span>${esc(x.t)}</span></div>`).join("")}</div>
        <p class="small">When the skills are done independently, the coach runs the level check. ${esc(CT.esfNote)}</p></div>
      ${SC.moveUp ? `${sec("How to move up")}<div class="card">${SC.moveUp.map((x, k) => `<div class="tl"><b>${k + 1}</b><div><strong>${esc(x[0])}</strong> ${esc(x[1])}</div></div>`).join("")}</div>
      <div class="grid2"><div class="mini"><b>How long does a level take?</b><span>${esc(SC.howLong)}</span></div><div class="mini dark"><b>After 1ère Étoile</b><span>${esc(SC.after)}</span></div></div>` : ""}
      ${sec("Rates")}<div class="card"><table class="tbl"><tr><th></th><th>Half day</th><th>Full day</th></tr><tr><td>One child</td><td>${cell(pr.half[0])}</td><td>${cell(pr.full[0])}</td></tr><tr><td>Two children</td><td>${cell(pr.half[1])}</td><td>${cell(pr.full[1])}</td></tr><tr><td>Three children</td><td>${cell(pr.half[2])}</td><td>${cell(pr.full[2])}</td></tr></table>
        <p class="small">Half day 9:00–12:00, or from 8:30 when you arrive by 8:00. Lift pass and rental not included.</p></div>
      ${sec("Meeting points", ["#/map", "Piste map"])}${rows(MEET.map(m => ({ h: "#/map", ic: "pin", t: esc(m.name), s: esc(m.note || "") })))}
      ${sec("What to bring")}<div class="card"><ul class="ticks">${CT.bring.map(b => `<li>${esc(b)}</li>`).join("")}</ul></div>
      ${sec("Ski etiquette")}<div class="card">${et}</div>
      ${SC.safety ? `${sec("Our safety commitments")}<div class="card"><ul class="ticks">${SC.safety.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      ${sec("Our instructors")}<div class="card"><ul class="ticks">${SC.team.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
      ${CT.docs ? rows([{ h: asset(CT.docs.brochure), ext: true, ic: "book", t: "Download the brochure", s: "PDF · 13 pages" }]) : ""}
      ${role() === "parent" ? `<a class="btn wa" target="_blank" rel="noopener" href="${wa(S.settings.adminPhone, "Hello Atelier S, I would like to book a lesson.")}">${icon("chat", 20)} Book on WhatsApp</a>` : ""}`;
  }

  /* ------------------------------------------------------------ piste map */
  let mapZoom = 1;
  function vMap() {
    return `${head("Piste map", { back: true, kicker: "Mzaar Kfardebian" })}
      <div class="map-box"><div class="map-wrap" id="mapw"><div class="map-in" id="mapi" style="width:${mapZoom * 100}%"><img src="${esc(asset("img/piste-map.jpg"))}" alt="Mzaar Ski Resort piste map" draggable="false">
        ${MEET.filter(m => m.x != null).map(m => `<span class="mpin" style="left:${m.x}%;top:${m.y}%"><b>${esc(m.name)}</b><i></i></span>`).join("")}</div></div>
        <div class="map-ctl"><button class="round" id="zout" aria-label="Zoom out">−</button><button class="round" id="zin" aria-label="Zoom in">${icon("plus", 18)}</button></div></div>
      <p class="small">Zoom with + and −, then drag to move around. Map © Mzaar Ski Resort.</p>
      ${sec("Our meeting points")}${rows(MEET.map(m => ({ id: "pt-" + m.name, ic: "pin", t: esc(m.name), s: esc(m.note || ""), right: icon("chev", 18) })))}
      ${sec("Where each level skis")}<div class="card steps">${LEVELS.map(L => `<div class="step">${bib(L.code, 28)}<div><b>${esc(L.name)}</b><span>${esc(L.where)}</span></div></div>`).join("")}</div>`;
  }
  function mountMap(el) {
    const w = el.querySelector("#mapw"), inner = el.querySelector("#mapi");
    const setZ = (z, fx, fy) => {
      const cx = fx != null ? fx : (w.scrollLeft + w.clientWidth / 2) / w.scrollWidth, cy = fy != null ? fy : (w.scrollTop + w.clientHeight / 2) / w.scrollHeight;
      mapZoom = Math.min(4, Math.max(1, z)); inner.style.width = mapZoom * 100 + "%";
      requestAnimationFrame(() => { w.scrollLeft = cx * w.scrollWidth - w.clientWidth / 2; w.scrollTop = cy * w.scrollHeight - w.clientHeight / 2; });
    };
    el.querySelector("#zin").onclick = () => setZ(mapZoom + 0.75); el.querySelector("#zout").onclick = () => setZ(mapZoom - 0.75);
    MEET.forEach(m => { const b = el.querySelector(`[id="pt-${m.name}"]`); if (b && m.x != null) b.onclick = () => { setZ(Math.max(mapZoom, 2.5), m.x / 100, m.y / 100); w.scrollIntoView({ behavior: "smooth", block: "center" }); }; });
    let drag = null;
    w.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") { drag = { x: e.clientX, y: e.clientY, l: w.scrollLeft, t: w.scrollTop }; w.classList.add("drag"); } });
    window.addEventListener("pointermove", e => { if (drag) { w.scrollLeft = drag.l - (e.clientX - drag.x); w.scrollTop = drag.t - (e.clientY - drag.y); } });
    window.addEventListener("pointerup", () => { drag = null; w.classList.remove("drag"); });
    w.addEventListener("dblclick", e => { const r = inner.getBoundingClientRect(); setZ(mapZoom >= 3 ? 1 : mapZoom + 1, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
  }

  /* ------------------------------------------------------------ lesson detail */
  function vLesson(id) {
    if (id === "new") return head("New lesson", { back: true }) + lessonForm({ date: today(), slot: "half", early: false, status: "confirmed", meetingPoint: POINTS[0], skierIds: [] }, true);
    const l = S.lessons.find(x => x.id === id); if (!l) return head("Lesson", { back: true }) + empty("Lesson not found");
    const r = role();
    if (r === "admin") return head("Lesson", { back: true }) + lessonForm(l, false);
    const kids = (l.skierIds || []).map(sid => { const s = skier(sid); return s ? `<a class="chip-link" href="#/${r === "parent" ? "progress" : "skier"}/${s.id}">${bib(s.level, 20)} ${esc(first(s.name))}</a>` : ""; }).join("");
    const c = coach(l.coachId); const p = dparts(l.date);
    let actions = "";
    if (r === "coach" && l.status === "confirmed") actions = l.date <= today() ? `<button class="btn" id="done">Close the lesson</button>` : `<p class="small">You can close this lesson with a note for the parents on the day.</p>`;
    if (r === "parent" && l.status === "requested") actions = `<button class="btn light danger" id="cancelreq">Cancel this request</button>`;
    const media = sortMedia(S.media.filter(m => m.date === l.date && (m.skierIds || []).some(x => (l.skierIds || []).includes(x))));
    return `${head("Lesson", { back: true })}<div class="card lesson-d"><div class="ld-top"><div class="lc-d big"><em>${p.w}</em><b>${p.d}</b><span>${p.m}</span></div><div><span class="chip ${l.status}">${STATUS[l.status]}</span><h2>${slotLabel(l)}</h2><p>${icon("pin", 16)} ${esc(l.meetingPoint || "")} · <a href="#/map">map</a></p></div></div>
      <div class="chips">${kids}</div>${c ? `<p class="small">Coach: ${esc(c.name)}</p>` : ""}
      ${l.theme ? `<p><b>Practised:</b> ${esc(l.theme)}</p>` : ""}${l.coachNote ? `<div class="note"><em>Progress</em><p>${esc(l.coachNote)}</p></div>` : ""}${l.nextGoal ? `<div class="note"><em>Next lesson</em><p>${esc(l.nextGoal)}</p></div>` : ""}${l.note ? `<p class="small">Request note: ${esc(l.note)}</p>` : ""}
      ${r === "parent" && l.price != null && l.status !== "requested" ? `<p class="small">Price: ${money(l.status === "weather" ? 0 : l.price)}${l.status === "weather" ? " (cancelled for weather, nothing charged)" : ""}</p>` : ""}
      ${actions}</div>
      ${media.length ? sec("Photos and videos") + mediaGrid(media, "lesson") : ""}
      ${r === "coach" && l.status !== "requested" ? `<button class="btn ghost" data-upload="${(l.skierIds || []).join(",")}">${icon("camera", 20)} Add photos or videos</button>` : ""}`;
  }
  function mountLesson(el, id) {
    const l = S.lessons.find(x => x.id === id);
    if (role() === "admin") return mountLessonForm(el, l || null);
    const d = el.querySelector("#done");
    if (d) d.onclick = () => {
      const sks = (l.skierIds || []).map(skier).filter(Boolean);
      const opts = [...new Set(sks.flatMap(x => (LV[x.level] || { skills: [] }).skills))];
      sheet(`<h3>Close the lesson</h3><p class="small">This is the passport's lesson log: the parents see it, and the next instructor starts from it. Mark the skills on each skier's page.</p><form id="df">
        <span class="lbl">Level / skills practised</span><div class="pick">${opts.map(t => `<label class="pk"><input type="checkbox" name="pr" value="${esc(t)}"><span>${esc(t)}</span></label>`).join("")}</div>
        <label>Progress / needs practice<textarea name="coachNote" rows="3" placeholder="Controls speed; stopping is still being practised."></textarea></label>
        <label>Next lesson<input name="nextGoal" placeholder="Repeat stops, then first changes of direction."></label>
        <button class="btn">Mark as done</button></form>`,
        (s, close) => s.querySelector("#df").onsubmit = async e => {
          e.preventDefault(); const f = formData(e.target); const pr = [...s.querySelectorAll("[name=pr]:checked")].map(x => x.value).join(" · ");
          if (!f.nextGoal.trim()) return toast("Write one goal for the next lesson", true);
          close(); await safe(() => ST.update("lessons", l.id, { status: "done", theme: pr, coachNote: f.coachNote, nextGoal: f.nextGoal.trim(), doneAt: today() }), "Lesson closed"); await reload();
        });
    };
    const c = el.querySelector("#cancelreq");
    if (c) c.onclick = () => confirmBox("Cancel this request?", async () => { await safe(() => ST.remove("lessons", l.id), "Request cancelled"); await load(); location.hash = "#/home"; });
  }
  function lessonForm(l, isNew) {
    const fid = l.familyId || (S.families[0] || {}).id;
    const sks = S.skiers.filter(s => s.familyId === fid);
    return `<form class="card" id="lf">${!isNew ? `<span class="chip ${l.status}">${STATUS[l.status]}</span>` : ""}
      <div class="grid2f"><label>Date<input type="date" name="date" required value="${esc(l.date)}"></label>
      <label>Lesson<select name="slot">${opt("half", "Half day", l.slot)}${opt("full", "Full day", l.slot)}</select></label>
      <label class="toggle full"><input type="checkbox" name="early" ${l.early ? "checked" : ""}><span></span>Early start at 8:30</label>
      <label class="full">Family<select name="familyId" id="famsel">${S.families.map(f => opt(f.id, f.name, fid)).join("")}</select></label>
      <div class="full" id="skbox">${skierChecks(sks, l.skierIds || [])}</div>
      <label>Coach<select name="coachId">${opt("", "To assign", l.coachId)}${S.coaches.map(c => opt(c.id, c.name, l.coachId)).join("")}</select></label>
      <label>Meeting point<select name="meetingPoint">${POINTS.map(p => opt(p, p, l.meetingPoint)).join("")}</select></label>
      <label>Price ($)<input type="number" name="price" id="price" value="${esc(l.price != null ? l.price : "")}"></label>
      <label>Status<select name="status">${Object.keys(STATUS).map(k => opt(k, STATUS[k], l.status)).join("")}</select></label>
      <label class="full">Skills practised<input name="theme" value="${esc(l.theme || "")}"></label>
      <label class="full">Progress / needs practice<textarea name="coachNote" rows="2">${esc(l.coachNote || "")}</textarea></label>
      <label class="full">Next lesson<input name="nextGoal" value="${esc(l.nextGoal || "")}"></label>
      <label class="full">Request note<input name="note" value="${esc(l.note || "")}"></label></div>
      <p class="small" id="pricehint"></p>
      <button class="btn" type="submit">${isNew ? "Create lesson" : "Save"}</button>
      ${!isNew ? `<div class="row">${l.status !== "done" ? `<button class="btn light" type="button" id="mdone">Mark done</button>` : ""}${l.status !== "weather" ? `<button class="btn light" type="button" id="mweather">${icon("cloud", 18)} Weather</button>` : ""}<button class="btn light danger" type="button" id="mdel">Delete</button></div>` : ""}</form>`;
  }
  function skierChecks(sks, sel) {
    if (!sks.length) return `<p class="small">This family has no skiers yet.</p>`;
    return `<span class="lbl">Skiers (up to 3, same level)</span><div class="pick">${sks.map(s => `<label class="pk">${bib(s.level, 20)}<input type="checkbox" name="sk" value="${s.id}" ${sel.includes(s.id) ? "checked" : ""}><span>${esc(s.name)}</span></label>`).join("")}</div>`;
  }
  function mountLessonForm(el, l) {
    const f = el.querySelector("#lf"); if (!f) return;
    const isNew = !l;
    const upd = () => {
      const n = f.querySelectorAll("[name=sk]:checked").length; const p = priceFor(f.elements["slot"].value, n || 1);
      f.querySelector("#pricehint").textContent = n > 3 ? "Three children at most per lesson." : (p != null ? `Rate for ${n || 1} ${n > 1 ? "children" : "child"}: ${money(p)}` : "No set rate for three children: type the price.");
      if (isNew || !f.elements["price"].value) { if (p != null) f.elements["price"].value = p; }
    };
    const bindChecks = () => f.querySelectorAll("[name=sk]").forEach(x => x.onchange = upd);
    f.querySelector("#famsel").onchange = () => { f.querySelector("#skbox").innerHTML = skierChecks(S.skiers.filter(s => s.familyId === f.elements["familyId"].value), []); bindChecks(); upd(); };
    bindChecks(); f.elements["slot"].onchange = () => { if (!isNew) f.elements["price"].value = ""; upd(); }; upd();
    f.onsubmit = async e => {
      e.preventDefault(); const d = formData(f);
      const data = { date: d.date, slot: d.slot, early: !!d.early, familyId: d.familyId, skierIds: [...f.querySelectorAll("[name=sk]:checked")].map(x => x.value), coachId: d.coachId || "", meetingPoint: d.meetingPoint, price: d.price === "" ? null : Number(d.price), status: d.status, theme: d.theme, coachNote: d.coachNote, nextGoal: d.nextGoal || "", note: d.note };
      if (!data.skierIds.length) return toast("Choose at least one skier", true);
      if (data.skierIds.length > 3) return toast("Three children at most per lesson", true);
      if (data.status === "confirmed" && !data.coachId) return toast("Assign a coach to confirm", true);
      if (isNew) { await safe(() => ST.add("lessons", data), "Lesson created"); await load(); location.hash = "#/calendar"; }
      else { await safe(() => ST.update("lessons", l.id, data), "Saved"); await reload(); }
    };
    const b = (id, fn) => { const x = el.querySelector(id); if (x) x.onclick = fn; };
    b("#mdone", async () => { await safe(() => ST.update("lessons", l.id, { status: "done", doneAt: today() }), "Marked done"); await reload(); });
    b("#mweather", () => confirmBox("Cancel this lesson for weather? Nothing is charged; any payment stays as credit.", async () => { await safe(() => ST.update("lessons", l.id, { status: "weather" }), "Cancelled for weather"); await reload(); }));
    b("#mdel", () => confirmBox("Delete this lesson?", async () => { await safe(() => ST.remove("lessons", l.id), "Deleted"); await load(); location.hash = "#/calendar"; }, "Delete"));
  }

  /* ------------------------------------------------------------ coach screens */
  function vToday() {
    const t = today();
    const mine = S.lessons.slice().sort(byDate);
    const toClose = mine.filter(l => l.status === "confirmed" && l.date < t);
    const todays = mine.filter(l => l.date === t && ["confirmed", "done"].includes(l.status));
    const next = mine.filter(l => l.date > t && l.date <= addDays(t, 14) && l.status === "confirmed");
    const nx = mine.find(l => l.date >= t && l.status === "confirmed");
    const nxHero = nx ? `<a class="hero" href="#/lesson/${nx.id}" style="${cssImg(HEROES[1])}"><div class="hero-top"><span class="glass">${nx.date === t ? "Today" : fdate(nx.date)}</span><span class="glass">${icon("pin", 14)} ${esc(nx.meetingPoint || "")}</span></div>
      <div class="hero-b"><p class="kick">Next lesson</p><h2>${esc((nx.skierIds || []).map(i => first((skier(i) || {}).name || "")).join(" & "))}</h2><p>${slotLabel(nx)}</p><div class="bibs">${(nx.skierIds || []).map(i => skier(i) ? bib(skier(i).level, 22) : "").join("")}</div></div></a>` : "";
    return `<p class="hello">${greeting()}, ${esc(callName(S.user.name))}</p><h1 class="big">${fdate(t)}</h1>${nxHero}
      ${toClose.length ? `<div class="card warnbox"><h3>To close</h3><p class="small">Past lessons still open: close them with a note for the parents.</p>${toClose.map(lessonCard).join("")}</div>` : ""}
      ${sec("Today")}${todays.map(lessonCard).join("") || empty("No lesson today.")}
      ${sec("Next two weeks")}${next.map(lessonCard).join("") || empty("Nothing booked.")}`;
  }
  let skLevel = "all";
  function vSkierList() {
    const codes = ORDER.filter(c => S.skiers.some(s => s.level === c));
    const list = S.skiers.filter(s => skLevel === "all" || s.level === skLevel).sort((a, b) => ORDER.indexOf(a.level) - ORDER.indexOf(b.level) || a.name.localeCompare(b.name)).map(sk => {
      const P = progressOf(sk); const L = LV[sk.level]; const c = coach(sk.coachId);
      return `<a class="kid" href="#/skier/${sk.id}">${bib(sk.level, 40)}<div><b>${esc(sk.name)}</b><span>${esc(L.name)} · ${P.solid}/${P.total}${role() === "admin" && c ? " · " + esc(c.name) : ""}</span>${pbar(P.pct, L.color)}</div>${P.ready ? `<span class="chip ready">Test ready</span>` : icon("chev", 18)}</a>`;
    }).join("");
    return `${head(role() === "admin" ? "Skiers" : "My skiers", { back: role() === "admin", right: role() === "admin" ? `<button class="btn sm" id="newskier">${icon("plus", 18)} Skier</button>` : "" })}
      ${codes.length > 1 ? `<div class="seg scroll"><button class="${skLevel === "all" ? "on" : ""}" data-lv="all">All</button>${codes.map(c => `<button class="${skLevel === c ? "on" : ""}" data-lv="${c}">${esc(LV[c].name)}</button>`).join("")}</div>` : ""}
      ${list || empty("No skiers yet.")}`;
  }
  function vCoachPay(cid) {
    const acc = coachAccount(cid);
    const rowsH = acc.done.slice().sort(byDate).reverse().map(l => `<div class="hrow"><span>${fdate(l.date)} · ${slotLabel(l)} · ${esc(namesOf(l.skierIds))}</span><b>${money(coachRate(cid, l.slot))}</b></div>`).join("");
    const pays = S.payouts.filter(p => p.coachId === cid).sort(byDate).reverse().map(p => `<div class="hrow"><span>${fdate(p.date)}${p.note ? " · " + esc(p.note) : ""}</span><b class="good">${money(p.amount)}</b></div>`).join("");
    return `${statsRow([["Earned", money(acc.earned)], ["Paid", money(acc.paid)], ["Owed", money(acc.owed), acc.owed > 0 ? "due" : ""]])}
      <div class="note-box">Fixed amount per lesson: half day ${money(coachRate(cid, "half"))}, full day ${money(coachRate(cid, "full"))}. Lessons cancelled for weather are not paid.</div>
      ${sec("Lessons taught · " + acc.done.length)}<div class="card">${rowsH || empty("No lessons yet.")}</div>
      <div class="sec"><h2>Payouts</h2>${role() === "admin" ? `<button class="mini-btn" id="addpayout" data-coach="${cid}">+ Payout</button>` : ""}</div><div class="card">${pays || empty("No payouts yet.")}</div>`;
  }

  /* ------------------------------------------------------------ training (staff only) */
  function trainingMissing() {
    return `<div class="card"><h3>The training programme is not loaded yet</h3><p>Teach &amp; practise, drills and illustrations are kept out of the public app files, so parents never see them. ${role() === "admin" ? "Import <b>training.json</b> (in the folder you downloaded) once, and every coach will see it here." : "Ask the admin to import it in Settings."}</p>
      ${role() === "admin" ? `<label class="btn"><input type="file" accept=".json,application/json" data-import hidden>${icon("upload", 20)} Import training.json</label>` : ""}</div>`;
  }
  function vTraining() {
    const T = S.training;
    const top = `${head("Training", { kicker: "Coaches and admin only" })}`;
    if (!T) return top + trainingMissing() + rows([{ h: "#/map", ic: "map", t: "Piste map", s: "Runs and meeting points" }]);
    const lv = LEVELS.map(L => ({ h: "#/tlevel/" + L.code, bib: bib(L.code, 30), t: L.n + " · " + esc(L.name), s: esc(L.verb) + " · " + esc(L.goal) }));
    const numbered = list => `<div class="card">${list.map((x, k) => `<div class="tl"><b>${k + 1}</b><div><strong>${esc(x.t)}</strong> ${esc(x.d)}</div></div>`).join("")}</div>`;
    const ul = list => `<ul class="ticks">${list.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    return `${top}<div class="hero dark-hero" style="${cssImg("img/hero-night.jpg")}"><div class="hero-top"><span class="glass">${icon("shield", 14)} Not visible to parents</span></div><div class="hero-b"><h2>The beginner ski journey</h2><p>How we teach, check and record progress, from Piou-Piou to 1ère Étoile. Parents only see the skills their child has done.</p></div></div>
      ${sec("A shared route for every beginner")}${numbered(T.program || [])}<p class="small">Progress follows demonstrated skills, not a fixed number of lessons.</p>
      ${sec("Levels")}${rows(lv)}
      ${sec("Start with a simple assessment")}<div class="grid2"><div class="mini"><b>Ask</b>${ul(T.startAsk || [])}</div><div class="mini"><b>Observe</b>${ul(T.startObserve || [])}</div></div>
      <div class="note-box">Place the student at the first level that matches their current ability. Record the reason, and adjust after observing them.</div>
      ${sec("A fair check at every transition")}${numbered(T.assess || [])}
      ${sec("The student passport")}<div class="card"><div class="scale dark">${CT.scale.map(x => `<div><b>${esc(x.k)}</b><span>${esc(x.t)}</span></div>`).join("")}</div><h3 style="margin-top:12px">After each lesson</h3>${ul(T.afterLesson || [])}<p class="small">Validate when key skills are consistent and appropriately independent.</p>
        ${T.example ? `<h3 style="margin-top:12px">Example record</h3><div class="pp-ex">${T.example.map(x => `<div><span>${esc(x.k)}</span><b>${esc(x.v)}</b></div>`).join("")}</div>` : ""}
        <a class="btn light" href="#/docs">${icon("receipt", 20)} Every skier's passport</a></div>
      ${sec("Celebrate progress")}${numbered(T.achieve || [])}
      ${sec("Lesson routine")}<div class="grid3">${(T.routine || []).map(x => `<div class="mini"><b>${esc(x.t)}</b>${ul(x.items)}</div>`).join("")}</div>
      ${sec("Our rules")}<div class="grid2">${T.principles.map(p => `<div class="mini"><b>${esc(p.t)}</b><span>${esc(p.d)}</span></div>`).join("")}</div>
      ${sec("A half day")}<div class="card">${T.halfDay.map(x => `<div class="tl"><b>${esc(x.time)}</b><div><strong>${esc(x.t)}</strong> ${esc(x.d)}</div></div>`).join("")}</div>
      ${sec("The ready stance")}<div class="card ill">${T.stance}</div>
      ${sec("The six shapes on the snow")}<div class="grid3">${T.positions.map(p => `<figure class="pos">${p.svg}<figcaption><b>${esc(p.t)}</b>${esc(p.d)}</figcaption></figure>`).join("")}</div>
      <p class="small">${esc(CT.esfNote)}</p>
      ${sec("More")}${rows([{ h: "#/docs", ic: "receipt", t: "Passports and documents", s: "Every skier's passport, brochure, blank passport" }, { h: "#/map", ic: "map", t: "Piste map", s: "Runs and meeting points" }, { h: "#/school", ic: "book", t: "School page", s: "What parents see about the school" }])}`;
  }
  function vTLevel(code) {
    const L = LV[code]; const T = S.training && (S.training.levels || {})[code];
    if (!L) return head("Level", { back: true }) + empty("Level not found");
    if (!T) return head(esc(L.name), { back: true }) + trainingMissing();
    const i = ORDER.indexOf(code);
    return `${head(esc(L.name), { back: true, kicker: "Level " + L.n + " · " + L.verb })}
      <div class="card now" style="--c:${L.color}"><div class="now-h">${bib(code, 48)}<div><span>${esc(L.title)}</span><h3>${esc(L.goal)}</h3></div></div><p><b>Where.</b> ${esc(L.where)}</p><p><b>Achievement.</b> ${esc(L.achievement)}</p></div>
      ${sec("Teach &amp; practise")}<div class="card"><ul class="ticks">${T.teach.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
      <div class="ills">${T.illus.map(x => `<figure class="ill card">${x.svg}<figcaption>${esc(x.caption)}</figcaption></figure>`).join("")}</div>
      ${sec("Drills")}${T.drills.map((d, k) => `<div class="drill"><i>${k + 1}</i><div><b>${esc(d.t)}</b><em>${esc(d.a)}</em><p>${esc(d.d)}</p></div></div>`).join("")}
      ${sec("Common mistakes and fixes")}<div class="card">${T.mistakes.map(m => `<div class="mis"><span class="x">✕ ${esc(m.a)}</span><span class="ok">→ ${esc(m.b)}</span></div>`).join("")}</div>
      ${sec("Passport skills")}<div class="card"><ul class="ticks">${L.skills.map(c => `<li>${esc(c)}</li>`).join("")}</ul><p class="small">Mark each one NI, P, H or I on the skier's page after every lesson.</p></div>
      <div class="test ready"><span>${icon("flag", 16)} Check before moving on</span><b>${esc(L.check)}</b><p class="ach">Achievement: ${esc(L.achievement)}</p></div>
      ${sec("Etiquette at this level")}<div class="card"><ul class="ticks">${L.etiquette.map(e => `<li>${esc(e)}</li>`).join("")}</ul></div>
      <div class="row between">${i > 0 ? `<a class="btn light" href="#/tlevel/${ORDER[i - 1]}">‹ ${esc(LV[ORDER[i - 1]].name)}</a>` : "<span></span>"}${i < ORDER.length - 1 ? `<a class="btn light" href="#/tlevel/${ORDER[i + 1]}">${esc(LV[ORDER[i + 1]].name)} ›</a>` : ""}</div>`;
  }
  function bindImport(el) {
    el.querySelectorAll("[data-import]").forEach(inp => inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      try {
        const text = await f.text(); const obj = JSON.parse(text);
        if (!obj || !obj.levels || !obj.principles) throw new Error("This is not the training programme file");
        if (!obj.levels[ORDER[0]]) throw new Error("This training file is for the old levels: use the new training.json");
        const ok = await safe(() => ST.set("private", "training", { json: text, version: obj.version || 1, updatedAt: today() }), "Training programme imported");
        if (ok) await reload();
      } catch (e) { toast(e.message || "Could not read the file", true); }
    });
  }

  /* ------------------------------------------------------------ admin screens */
  function seasonFilter(arr) { return arr.filter(x => x.date && inSeason(x.date)); }
  function vDash() {
    const t = today();
    const received = sum(seasonFilter(S.payments), p => p.amount);
    const billed = sum(seasonFilter(S.lessons).filter(l => l.status === "done"), l => l.price);
    const outstanding = sum(S.families.map(f => familyAccount(f.id).balance).filter(b => b > 0), b => b);
    const coachEarned = sum(S.coaches.map(c => coachAccount(c.id).earned), x => x);
    const coachOwed = sum(S.coaches.map(c => coachAccount(c.id).owed), x => x);
    const exp = sum(seasonFilter(S.expenses), e => e.amount);
    const net = billed - coachEarned - exp;
    const req = S.lessons.filter(l => l.status === "requested").sort(byDate);
    const todays = S.lessons.filter(l => l.date === t && l.status !== "requested").sort(byDate);
    const due = S.families.map(f => ({ f, b: familyAccount(f.id).balance })).filter(x => x.b > 0).sort((a, b) => b.b - a.b).slice(0, 5);
    return `<p class="hello">${greeting()}, ${esc(first(S.user.name))}</p><h1 class="big">Season ${S.settings.seasonStart.slice(0, 4)}–${S.settings.seasonEnd.slice(2, 4)}</h1>
      <a class="hero dark-hero" href="#/finance" style="${cssImg("img/hero-night.jpg")}"><div class="hero-top"><span class="glass">Result so far</span><span class="glass">${icon("arrow", 14)}</span></div>
        <div class="hero-b"><h1 class="${net < 0 ? "neg" : ""}">${money(net)}</h1><p>Lessons billed − coach pay − expenses</p>
        <div class="glass-stats"><div><span>Billed</span><b>${money(billed)}</b></div><div><span>Received</span><b>${money(received)}</b></div><div><span>Unpaid</span><b>${money(outstanding)}</b></div></div></div></a>
      ${statsRow([["Coach pay owed", money(coachOwed), coachOwed > 0 ? "due" : ""], ["Expenses", money(exp)], ["Requests", req.length, req.length ? "due" : ""]])}
      <div class="tiles">${tile({ h: "#/families", t: "Families", s: plural(S.families.length, "family").replace("familys", "families"), ic: "people", dark: true })}${tile({ h: "#/skiers", t: "Skiers", s: plural(S.skiers.length, "skier"), ic: "skier" })}
        ${tile({ h: "#/coaches", t: "Coaches", s: plural(S.coaches.length, "coach").replace("coachs", "coaches"), ic: "whistle" })}${tile({ h: "#/gallery", t: "Gallery", s: plural(S.media.length, "item"), ic: "image" })}</div>
      ${sec("Requests · " + req.length, ["#/calendar", "Calendar"])}${req.map(lessonCard).join("") || empty("No pending requests.")}
      ${sec("Today")}${todays.map(lessonCard).join("") || empty("No lessons today.")}
      ${sec("To collect")}${due.length ? rows(due.map(x => ({ h: "#/family/" + x.f.id, ic: "receipt", t: esc(x.f.name), s: esc(x.f.parentName || ""), right: `<b class="warn">${money(x.b)}</b>` }))) : empty("Nothing to collect.")}`;
  }
  let calMonth = null, calFilter = "all";
  function vCalendar() {
    const t = today(); calMonth = calMonth || t.slice(0, 7);
    const ls = S.lessons.filter(l => (l.date || "").slice(0, 7) === calMonth && (calFilter === "all" || l.status === calFilter)).sort(byDate);
    const groups = {}; ls.forEach(l => (groups[l.date] = groups[l.date] || []).push(l));
    const body = Object.keys(groups).sort().map(d => `<div class="day ${d === t ? "today" : ""}"><h4>${d === t ? "Today · " : ""}${fdate(d)}</h4>${groups[d].map(lessonCard).join("")}</div>`).join("");
    const chips = ["all", "requested", "confirmed", "done", "weather", "cancelled"].map(k => `<button class="${calFilter === k ? "on" : ""}" data-f="${k}">${k === "all" ? "All" : STATUS[k]}</button>`).join("");
    return `<div class="ph"><button class="round" id="prev" aria-label="Previous month">${icon("back", 20)}</button><div class="ph-t center"><span>Calendar</span><h1>${fmonth(calMonth)}</h1></div><button class="round" id="next" aria-label="Next month">${icon("chev", 20)}</button></div>
      <div class="seg scroll">${chips}</div><a class="btn" href="#/lesson/new">${icon("plus", 20)} New lesson</a>${body || empty("No lessons this month.")}`;
  }
  function mountCalendar(el) {
    const shift = n => { const [y, m] = calMonth.split("-").map(Number); const d = new Date(y, m - 1 + n, 15); calMonth = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); render(); };
    el.querySelector("#prev").onclick = () => shift(-1); el.querySelector("#next").onclick = () => shift(1);
    el.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { calFilter = b.dataset.f; render(); });
  }
  function vFamilies() {
    const list = S.families.slice().sort((a, b) => a.name.localeCompare(b.name)).map(f => {
      const acc = familyAccount(f.id); const n = S.skiers.filter(s => s.familyId === f.id);
      return { h: "#/family/" + f.id, ic: "people", t: esc(f.name), s: `${esc(f.parentName || "")} · ${n.map(s => bib(s.level, 14)).join("")}`, right: `<b class="${acc.balance > 0 ? "warn" : acc.balance < 0 ? "good" : ""}">${acc.balance > 0 ? money(acc.balance) + " due" : acc.balance < 0 ? money(-acc.balance) + " credit" : "$0"}</b>` };
    });
    return `${head("Families", { back: true, right: `<button class="btn sm" id="newfam">${icon("plus", 18)} Family</button>` })}${list.length ? rows(list) : empty("No families yet.")}`;
  }
  function familyForm(f) {
    f = f || {};
    sheet(`<h3>${f.id ? "Edit family" : "New family"}</h3><form id="ff"><label>Family name<input name="name" required value="${esc(f.name || "")}" placeholder="Khoury family"></label>
      <label>Parent name<input name="parentName" required value="${esc(f.parentName || "")}"></label><label>Phone (WhatsApp)<input name="phone" type="tel" value="${esc(f.phone || "")}" placeholder="+961 …"></label>
      <label>Email (for the app invitation)<input name="email" type="email" value="${esc(f.email || "")}"></label><label>Notes<input name="notes" value="${esc(f.notes || "")}"></label><button class="btn">Save</button></form>`,
      (s, close) => s.querySelector("#ff").onsubmit = async e => {
        e.preventDefault(); const d = formData(e.target); d.email = (d.email || "").trim().toLowerCase(); close();
        if (f.id) { await safe(() => ST.update("families", f.id, d), "Saved"); await reload(); }
        else { let nid = null; await safe(async () => { nid = await ST.add("families", d); }, "Family added"); await load(); location.hash = nid ? "#/family/" + nid : "#/families"; }
      });
  }
  function vFamily(id) {
    const f = fam(id); if (!f) return head("Family", { back: true }) + empty("Family not found");
    const acc = familyAccount(id);
    const sks = S.skiers.filter(s => s.familyId === id).map(sk => { const P = progressOf(sk); const L = LV[sk.level]; return `<a class="kid" href="#/skier/${sk.id}">${bib(sk.level, 36)}<div><b>${esc(sk.name)}</b><span>${esc(L.name)} · ${P.solid}/${P.total}</span>${pbar(P.pct, L.color)}</div>${icon("chev", 18)}</a>`; }).join("");
    const ls = S.lessons.filter(l => l.familyId === id).sort(byDate).reverse().map(lessonCard).join("");
    const pays = S.payments.filter(p => p.familyId === id).sort(byDate).reverse().map(p => `<div class="hrow"><span>${fdate(p.date)} · ${METHODS[p.method] || p.method}${p.note ? " · " + esc(p.note) : ""}</span><b class="good">${money(p.amount)}</b><button class="mini-btn" data-delpay="${p.id}" aria-label="Delete">×</button></div>`).join("");
    const inv = f.email && S.invites.find(i => i.id === f.email);
    return `${head(esc(f.name), { back: true, right: `<button class="mini-btn" id="editfam">Edit</button>` })}
      <div class="card profile-card"><div class="av">${esc((f.parentName || f.name || "?").slice(0, 1))}</div><div><h3>${esc(f.parentName || "")}</h3><p>${esc(f.phone || "")}${f.email ? " · " + esc(f.email) : ""}</p></div></div>
      <div class="row">${f.phone ? `<a class="btn wa sm" target="_blank" rel="noopener" href="${wa(f.phone)}">${icon("chat", 18)} WhatsApp</a>` : ""}<button class="btn light sm" id="invite">${inv ? "Invitation sent · share again" : "Invite to the app"}</button></div>
      ${statsRow([["Lessons", money(acc.billed)], ["Paid", money(acc.paid)], acc.balance > 0 ? ["Due", money(acc.balance), "due"] : ["Credit", money(-acc.balance), "good"]])}
      <div class="sec"><h2>Skiers</h2><button class="mini-btn" id="addskier">+ Skier</button></div>${sks || empty("No skiers yet.")}
      <div class="sec"><h2>Payments</h2><button class="mini-btn" id="addpay">+ Payment</button></div><div class="card">${pays || empty("No payments yet.")}</div>
      <div class="sec"><h2>Lessons</h2><a class="mini-btn" href="#/lesson/new">+ Lesson</a></div>${ls || empty("No lessons yet.")}`;
  }
  function paymentForm(familyId) {
    sheet(`<h3>Record a payment</h3><form id="pf">${familyId ? "" : `<label>Family<select name="familyId">${S.families.map(f => opt(f.id, f.name)).join("")}</select></label>`}
      <label>Amount ($)<input name="amount" type="number" inputmode="decimal" required></label><label>Method<select name="method">${Object.keys(METHODS).map(k => opt(k, METHODS[k])).join("")}</select></label>
      <label>Date<input name="date" type="date" value="${today()}"></label><label>Note<input name="note" placeholder="Half day, 2 children"></label><p class="small">For a refund, choose Refund: it is saved as a negative amount.</p><button class="btn">Save</button></form>`,
      (s, close) => s.querySelector("#pf").onsubmit = async e => {
        e.preventDefault(); const d = formData(e.target); d.familyId = familyId || d.familyId; d.amount = Math.abs(Number(d.amount)) * (d.method === "refund" ? -1 : 1);
        close(); await safe(() => ST.add("payments", d), "Payment recorded"); await reload();
      });
  }
  function expenseForm() {
    sheet(`<h3>Add an expense</h3><form id="ef"><label>Category<select name="category">${EXPENSE_CATS.map(c => opt(c, c)).join("")}</select></label><label>Amount ($)<input name="amount" type="number" inputmode="decimal" required></label><label>Date<input name="date" type="date" value="${today()}"></label><label>Note<input name="note"></label><button class="btn">Save</button></form>`,
      (s, close) => s.querySelector("#ef").onsubmit = async e => { e.preventDefault(); const d = formData(e.target); d.amount = Number(d.amount); close(); await safe(() => ST.add("expenses", d), "Expense added"); await reload(); });
  }
  function inviteFlow(kind, target) {
    const email = (target.email || "").trim().toLowerCase();
    if (!email) return toast("Add an email first (Edit)", true);
    const name = kind === "parent" ? target.parentName : target.name;
    const data = kind === "parent" ? { role: "parent", familyId: target.id, name } : { role: "coach", coachId: target.id, name };
    const msg = `Hello ${name}, your Atelier S account is ready. Open ${appUrl()} and tap "Create account" with this email: ${email}. Then open the verification link we email you.`;
    safe(() => ST.set("invites", email, data)).then(ok => {
      if (!ok) return; load().then(render);
      sheet(`<h3>Invitation ready</h3><p>${esc(name)} can now create an account with <b>${esc(email)}</b>.</p><a class="btn wa" target="_blank" rel="noopener" href="${(target.phone ? wa(target.phone, msg) : waShare(msg))}">${icon("chat", 20)} Send on WhatsApp</a>${ST.live ? "" : `<p class="small">Demo mode: invitations are saved but no real accounts exist.</p>`}`);
    });
  }
  function vCoaches() {
    const list = S.coaches.map(c => { const a = coachAccount(c.id); const n = S.skiers.filter(s => s.coachId === c.id).length; return { h: "#/coach/" + c.id, ic: "whistle", t: esc(c.name), s: `${plural(n, "skier")} · ${plural(a.done.length, "lesson")}`, right: `<b class="${a.owed > 0 ? "warn" : ""}">${a.owed > 0 ? money(a.owed) + " owed" : "paid up"}</b>` }; });
    return `${head("Coaches", { back: true, right: `<button class="btn sm" id="newcoach">${icon("plus", 18)} Coach</button>` })}${list.length ? rows(list) : empty("No coaches yet.")}`;
  }
  function coachForm(c) {
    c = c || {}; const cp = c.id ? (S.coachPay[c.id] || {}) : {};
    sheet(`<h3>${c.id ? "Edit coach" : "New coach"}</h3><form id="cf2"><label>Name<input name="name" required value="${esc(c.name || "")}"></label><label>Phone<input name="phone" type="tel" value="${esc(c.phone || "")}"></label>
      <label>Email (for the app invitation)<input name="email" type="email" value="${esc(c.email || "")}"></label><label>Certification<input name="certification" value="${esc(c.certification || "Lebanese Ski Federation")}"></label>
      <div class="grid2f"><label>Pay per half day ($)<input name="half" type="number" value="${esc(cp.half != null ? cp.half : "")}" placeholder="${S.settings.coachRates.half}"></label><label>Pay per full day ($)<input name="full" type="number" value="${esc(cp.full != null ? cp.full : "")}" placeholder="${S.settings.coachRates.full}"></label></div>
      <p class="small">Leave the pay empty to use the default rates from Settings.</p><button class="btn">Save</button></form>`,
      (s, close) => s.querySelector("#cf2").onsubmit = async e => {
        e.preventDefault(); const d = formData(e.target); const info = { name: d.name, phone: d.phone, email: (d.email || "").trim().toLowerCase(), certification: d.certification, active: true };
        const pay = { half: d.half === "" ? null : Number(d.half), full: d.full === "" ? null : Number(d.full) };
        close();
        await safe(async () => { const id = c.id || await ST.add("coaches", info); if (c.id) await ST.update("coaches", c.id, info); await ST.set("coachPay", id, pay); }, "Saved");
        await reload();
      });
  }
  function vCoach(id) {
    const c = coach(id); if (!c) return head("Coach", { back: true }) + empty("Coach not found");
    const sks = S.skiers.filter(s => s.coachId === id).map(sk => `<a class="chip-link" href="#/skier/${sk.id}">${bib(sk.level, 20)} ${esc(sk.name)}</a>`).join("");
    const inv = c.email && S.invites.find(i => i.id === c.email);
    return `${head(esc(c.name), { back: true, right: `<button class="mini-btn" id="editcoach">Edit</button>` })}
      <div class="card profile-card"><div class="av">${esc(c.name.replace("Coach ", "").slice(0, 1))}</div><div><h3>${esc(c.name)}</h3><p>${esc(c.certification || "")}${c.phone ? " · " + esc(c.phone) : ""}</p></div></div>
      <div class="row">${c.phone ? `<a class="btn wa sm" target="_blank" rel="noopener" href="${wa(c.phone)}">${icon("chat", 18)} WhatsApp</a>` : ""}<button class="btn light sm" id="invitec">${inv ? "Invitation sent · share again" : "Invite to the app"}</button></div>
      <div class="chips">${sks || '<span class="small">No skiers assigned.</span>'}</div>${vCoachPay(id)}`;
  }
  function payoutForm(cid) {
    const owed = coachAccount(cid).owed;
    sheet(`<h3>Pay ${esc((coach(cid) || {}).name || "")}</h3><form id="of"><label>Amount ($)<input name="amount" type="number" required value="${owed > 0 ? owed : ""}"></label><label>Date<input name="date" type="date" value="${today()}"></label><label>Note<input name="note" placeholder="Week of…"></label><button class="btn">Save payout</button></form>`,
      (s, close) => s.querySelector("#of").onsubmit = async e => { e.preventDefault(); const d = formData(e.target); d.amount = Number(d.amount); d.coachId = cid; close(); await safe(() => ST.add("payouts", d), "Payout recorded"); await reload(); });
  }
  let finTab = "overview";
  function vFinance() {
    const tabs = [["overview", "Overview"], ["payments", "Payments"], ["expenses", "Expenses"], ["coaches", "Coach pay"]].map(([k, t]) => `<button class="${finTab === k ? "on" : ""}" data-tab="${k}">${t}</button>`).join("");
    let body = "";
    if (finTab === "overview") {
      const months = []; let d = S.settings.seasonStart.slice(0, 7); const end = S.settings.seasonEnd.slice(0, 7);
      while (d <= end && months.length < 12) { months.push(d); const [y, m] = d.split("-").map(Number); const n = new Date(y, m, 15); d = n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0"); }
      const row = ym => {
        const inM = x => (x.date || "").slice(0, 7) === ym;
        const billed = sum(S.lessons.filter(l => l.status === "done" && inM(l)), l => l.price);
        const rec = sum(S.payments.filter(inM), p => p.amount);
        const cpay = sum(S.lessons.filter(l => l.status === "done" && inM(l) && l.coachId), l => coachRate(l.coachId, l.slot));
        const ex = sum(S.expenses.filter(inM), e => e.amount);
        return { ym, billed, rec, cpay, ex, net: billed - cpay - ex };
      };
      const rs = months.map(row); const tot = rs.reduce((a, r) => ({ billed: a.billed + r.billed, rec: a.rec + r.rec, cpay: a.cpay + r.cpay, ex: a.ex + r.ex, net: a.net + r.net }), { billed: 0, rec: 0, cpay: 0, ex: 0, net: 0 });
      const max = Math.max(1, ...rs.map(r => Math.max(r.billed, r.rec)));
      body = `<div class="card bars">${rs.map(r => `<div class="bar-r"><span>${fmonth(r.ym).slice(0, 3)}</span><div><i style="width:${100 * r.billed / max}%"></i><i class="rec" style="width:${100 * r.rec / max}%"></i></div><b class="${r.net < 0 ? "warn" : ""}">${money(r.net)}</b></div>`).join("")}
        <p class="legend"><i></i> Billed <i class="rec"></i> Received · right: result</p></div>
        <div class="card scroll"><table class="tbl num"><tr><th>Month</th><th>Billed</th><th>Received</th><th>Coach pay</th><th>Expenses</th><th>Result</th></tr>
        ${rs.map(r => `<tr><td>${fmonth(r.ym).split(" ")[0]}</td><td>${money(r.billed)}</td><td>${money(r.rec)}</td><td>${money(r.cpay)}</td><td>${money(r.ex)}</td><td class="${r.net < 0 ? "warn" : ""}">${money(r.net)}</td></tr>`).join("")}
        <tr class="tot"><td>Season</td><td>${money(tot.billed)}</td><td>${money(tot.rec)}</td><td>${money(tot.cpay)}</td><td>${money(tot.ex)}</td><td>${money(tot.net)}</td></tr></table></div>
        <p class="small">Billed = lessons done. Result = billed − coach pay earned − expenses. Received is the money actually collected.</p>
        ${sec("By payment method")}<div class="card">${Object.keys(METHODS).map(k => `<div class="hrow"><span>${METHODS[k]}</span><b>${money(sum(seasonFilter(S.payments).filter(p => p.method === k), p => p.amount))}</b></div>`).join("")}</div>`;
    } else if (finTab === "payments") {
      body = `<button class="btn" id="addpay2">${icon("plus", 20)} Record a payment</button><div class="card">` + (S.payments.slice().sort(byDate).reverse().map(p => `<div class="hrow"><span>${fdate(p.date)} · ${esc((fam(p.familyId) || {}).name || "")} · ${METHODS[p.method] || p.method}</span><b class="good">${money(p.amount)}</b><button class="mini-btn" data-delpay="${p.id}" aria-label="Delete">×</button></div>`).join("") || empty("No payments yet.")) + "</div>";
    } else if (finTab === "expenses") {
      body = `<button class="btn" id="addexp">${icon("plus", 20)} Add an expense</button><div class="card">` + (S.expenses.slice().sort(byDate).reverse().map(e => `<div class="hrow"><span>${fdate(e.date)} · ${esc(e.category)}${e.note ? " · " + esc(e.note) : ""}</span><b class="warn">${money(e.amount)}</b><button class="mini-btn" data-delexp="${e.id}" aria-label="Delete">×</button></div>`).join("") || empty("No expenses yet.")) + "</div>";
    } else {
      body = S.coaches.length ? rows(S.coaches.map(c => { const a = coachAccount(c.id); return { h: "#/coach/" + c.id, ic: "whistle", t: esc(c.name), s: `${plural(a.done.length, "lesson")} · earned ${money(a.earned)} · paid ${money(a.paid)}`, right: `<span class="mini-btn" data-payout="${c.id}">Pay ${money(Math.max(a.owed, 0))}</span>` }; })) : empty("No coaches yet.");
    }
    return `${head("Finance")}<div class="seg scroll">${tabs}</div>${body}`;
  }
  function mountFinance(el) {
    el.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { finTab = b.dataset.tab; render(); });
    const b = el.querySelector("#addpay2"); if (b) b.onclick = () => paymentForm(null);
    const x = el.querySelector("#addexp"); if (x) x.onclick = expenseForm;
    el.querySelectorAll("[data-delexp]").forEach(b => b.onclick = () => confirmBox("Delete this expense?", async () => { await safe(() => ST.remove("expenses", b.dataset.delexp), "Deleted"); await reload(); }, "Delete"));
    el.querySelectorAll("[data-payout]").forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); payoutForm(b.dataset.payout); });
  }
  function vSettings() {
    const p = S.settings.prices, cr = S.settings.coachRates;
    const v = x => x == null ? "" : x;
    return `${head("Settings", { back: true })}<form class="card" id="setf">
      <h3>Lesson prices ($)</h3><p class="small">Leave a box empty for "price on request".</p>
      <table class="tbl"><tr><th></th><th>Half day</th><th>Full day</th></tr>${[0, 1, 2].map(i => `<tr><td>${i + 1} ${i ? "children" : "child"}</td><td><input name="h${i}" type="number" value="${v(p.half[i])}"></td><td><input name="f${i}" type="number" value="${v(p.full[i])}"></td></tr>`).join("")}</table>
      <h3>Default coach pay per lesson ($)</h3><div class="grid2f"><label>Half day<input name="ch" type="number" value="${v(cr.half)}"></label><label>Full day<input name="cf" type="number" value="${v(cr.full)}"></label></div>
      <h3>School</h3><label>Admin WhatsApp number<input name="adminPhone" type="tel" value="${esc(S.settings.adminPhone)}"></label>
      <label>App link (your GitHub Pages address)<input name="appUrl" value="${esc(S.settings.appUrl || "")}" placeholder="https://yourname.github.io/atelier-du-ski/"></label>
      <div class="grid2f"><label>Season start<input name="seasonStart" type="date" value="${esc(S.settings.seasonStart)}"></label><label>Season end<input name="seasonEnd" type="date" value="${esc(S.settings.seasonEnd)}"></label></div>
      <button class="btn">Save settings</button></form>
      <div class="card"><h3>Training programme</h3><p class="small">${S.training ? `Loaded: ${LEVELS.length} levels with techniques, drills and illustrations. Only coaches and admins can open it.` : "Not loaded. Import training.json from the folder you downloaded."}</p>
        <label class="btn light"><input type="file" accept=".json,application/json" data-import hidden>${icon("upload", 20)} ${S.training ? "Replace" : "Import"} training.json</label></div>
      <div class="card"><h3>Photos and videos</h3><p class="small">${ST.canUpload ? "Uploads are on. Each family only sees photos of its own children." : "Uploads are off: turn on Firebase Storage (README, step 5). Video links still work."}</p></div>
      <form class="card" id="adminf"><h3>Invite another admin</h3><p class="small">For your partner or the office: admins see and change everything, including finance.</p>
      <label>Name<input name="name" required></label><label>Email<input name="email" type="email" required></label><button class="btn light">Create admin invitation</button></form>
      ${ST.live ? "" : `<div class="card"><h3>Demo</h3><p class="small">Put the sample data back the way it started.</p><button class="btn light" id="resetdemo">Reset demo data</button></div>`}`;
  }
  function mountSettings(el) {
    const f = el.querySelector("#setf");
    f.onsubmit = async e => {
      e.preventDefault(); const d = formData(f); const n = x => x === "" ? null : Number(x);
      const data = { prices: { half: [n(d.h0), n(d.h1), n(d.h2)], full: [n(d.f0), n(d.f1), n(d.f2)] }, coachRates: { half: n(d.ch) || 0, full: n(d.cf) || 0 }, adminPhone: d.adminPhone, appUrl: d.appUrl, seasonStart: d.seasonStart, seasonEnd: d.seasonEnd };
      await safe(() => ST.set("settings", "main", data), "Settings saved"); await reload();
    };
    const af = el.querySelector("#adminf");
    af.onsubmit = async e => {
      e.preventDefault(); const d = formData(af); const email = d.email.trim().toLowerCase();
      const ok = await safe(() => ST.set("invites", email, { role: "admin", name: d.name }), "Admin invitation created");
      if (ok) sheet(`<h3>Admin invitation ready</h3><p>${esc(d.name)} can now create an account with <b>${esc(email)}</b>.</p><a class="btn wa" target="_blank" rel="noopener" href="${waShare(`Hello ${d.name}, you are now an admin of the Atelier S app. Open ${appUrl()} and tap "Create account" with this email: ${email}.`)}">${icon("chat", 20)} Send on WhatsApp</a>`);
    };
    const r = el.querySelector("#resetdemo"); if (r) r.onclick = () => confirmBox("Reset all demo data?", async () => { ST.reset(); await reload(); toast("Demo data reset"); });
  }
  function vMore() {
    return `${head("More")}${rows([
      { h: "#/families", ic: "people", t: "Families", s: "Parents, balances, invitations" },
      { h: "#/skiers", ic: "skier", t: "Skiers", s: "Levels and progress" },
      { h: "#/coaches", ic: "whistle", t: "Coaches", s: "Team, pay per lesson, payouts" },
      { h: "#/gallery", ic: "image", t: "Gallery", s: "Every photo and video" }])}
      ${rows([{ h: "#/docs", ic: "receipt", t: "Passports and documents", s: "Every skier's passport, brochure, blank passport" }, { h: "#/training", ic: "book", t: "Training", s: "Techniques, drills, illustrations · staff only" },
      { h: "#/map", ic: "map", t: "Piste map", s: "Runs and meeting points" },
      { h: "#/school", ic: "flag", t: "School page", s: "What parents see about the school" }])}
      ${rows([{ h: "#/settings", ic: "gear", t: "Settings", s: "Prices, coach pay, WhatsApp, training import" }, { id: "signout", ic: "out", t: "Sign out", right: "" }])}`;
  }
  function quickAdd() {
    sheet(`<h3>Add</h3><div class="tiles q">${tile({ id: "q-lesson", t: "Lesson", s: "Book a family", ic: "cal", dark: true })}${tile({ id: "q-pay", t: "Payment", s: "Cash, Whish, OMT", ic: "money" })}
      ${tile({ id: "q-media", t: "Photos", s: "Photos and videos", ic: "camera" })}${tile({ id: "q-exp", t: "Expense", s: "Lift passes, gear…", ic: "receipt" })}
      ${tile({ id: "q-fam", t: "Family", s: "New parents", ic: "people" })}${tile({ id: "q-sk", t: "Skier", s: "New child", ic: "skier" })}</div>`, (el, close) => {
      const on = (id, fn) => el.querySelector(id).onclick = () => { close(); fn(); };
      on("#q-lesson", () => location.hash = "#/lesson/new"); on("#q-pay", () => paymentForm(null)); on("#q-media", () => openUpload([]));
      on("#q-exp", expenseForm); on("#q-fam", () => familyForm(null)); on("#q-sk", () => skierForm(null, (S.families[0] || {}).id));
    });
  }

  /* ------------------------------------------------------------ router */
  const ROUTES = {
    parent: { home: vParentHome, progress: vProgress, skier: vProgress, book: vBook, gallery: vGallery, account: vAccount, payments: vPayments, lessons: vLessons, school: vSchool, lesson: vLesson, map: vMap, passport: vPassport, docs: vDocs },
    coach: { today: vToday, skiers: vSkierList, skier: vSkier, pay: () => head("My pay") + vCoachPay(S.user.coachId), training: vTraining, tlevel: vTLevel, lesson: vLesson, gallery: vGallery, map: vMap, school: vSchool, passport: vPassport, docs: vDocs },
    admin: { dash: vDash, calendar: vCalendar, families: vFamilies, family: vFamily, finance: vFinance, more: vMore, skiers: vSkierList, coaches: vCoaches, coach: vCoach, settings: vSettings, school: vSchool, skier: vSkier, lesson: vLesson, gallery: vGallery, training: vTraining, tlevel: vTLevel, map: vMap, passport: vPassport, docs: vDocs }
  };
  const MOUNT = { progress: mountProgress, skier: (el, a) => role() === "parent" ? mountProgress(el, a) : mountSkier(el, a), lesson: mountLesson, book: mountBook, calendar: mountCalendar, finance: mountFinance, settings: mountSettings, gallery: mountGallery, map: mountMap, passport: mountPassport };

  async function signOut() { await ST.signOut(); S.user = null; location.hash = ""; render(); }
  function render() {
    const el = appEl();
    if (!S.user || !S.user.role) { el.className = "login-bg"; el.innerHTML = vLogin(); mountLogin(el); return; }
    el.className = "app-bg";
    const r = role(); const parts = location.hash.replace(/^#\/?/, "").split("/"); const name = parts[0]; const arg = decodeURIComponent(parts[1] || "");
    const view = (ROUTES[r] || {})[name];
    if (!view) { location.hash = HOME[r]; return; }
    LISTS = {};
    el.innerHTML = shell(name, view(arg));
    window.scrollTo(0, 0);
    const out = el.querySelector("#demo-out"); if (out) out.onclick = e => { e.preventDefault(); signOut(); };
    el.querySelector("#me").onclick = () => r === "parent" ? (location.hash = "#/account") : sheet(`<div class="profile-card"><div class="av">${esc((S.user.name || "?").slice(0, 1))}</div><div><h3>${esc(S.user.name || "")}</h3><p>${esc(S.user.email || "")} · ${r}</p></div></div><button class="btn light" id="so">${icon("out", 20)} Sign out</button>`,
      (s, close) => s.querySelector("#so").onclick = () => { close(); signOut(); });
    el.querySelector("#navc").onclick = () => r === "parent" ? (location.hash = "#/book") : r === "coach" ? openUpload([]) : quickAdd();
    el.querySelectorAll("[data-back]").forEach(b => b.onclick = () => { if (history.length > 1) history.back(); else location.hash = HOME[r]; });
    el.querySelectorAll("[data-mk]").forEach(b => b.onclick = () => openViewer(LISTS[b.dataset.mk] || [], Number(b.dataset.mi)));
    el.querySelectorAll("[data-upload]").forEach(b => b.onclick = e => { e.preventDefault(); openUpload((b.dataset.upload || "").split(",").filter(Boolean)); });
    el.querySelectorAll("[data-lv]").forEach(b => b.onclick = () => { skLevel = b.dataset.lv; render(); });
    bindImport(el);
    if (MOUNT[name]) MOUNT[name](el, arg);
    const on = (sel, fn) => { const x = el.querySelector(sel); if (x) x.onclick = fn; };
    on("#signout", signOut);
    on("#newskier", () => skierForm(null, (S.families[0] || {}).id));
    on("#newfam", () => familyForm(null));
    on("#newcoach", () => coachForm(null));
    if (name === "family") {
      const f = fam(arg);
      on("#editfam", () => familyForm(f)); on("#addskier", () => skierForm(null, arg)); on("#addpay", () => paymentForm(arg)); on("#invite", () => inviteFlow("parent", f));
    }
    if (name === "coach") { const c = coach(arg); on("#editcoach", () => coachForm(c)); on("#invitec", () => inviteFlow("coach", c)); }
    el.querySelectorAll("#addpayout").forEach(b => b.onclick = () => payoutForm(b.dataset.coach));
    el.querySelectorAll("[data-delpay]").forEach(b => b.onclick = () => confirmBox("Delete this payment?", async () => { await safe(() => ST.remove("payments", b.dataset.delpay), "Deleted"); await reload(); }, "Delete"));
  }

  async function afterAuth() {
    S.user = ST.user && ST.user.role ? ST.user : null;
    if (S.user) { try { await load(); } catch (e) { console.error(e); toast("Could not load data: " + (e.message || e), true); } }
    render();
  }

  window.addEventListener("hashchange", () => {
    document.querySelectorAll(".sheet-wrap,.viewer").forEach(x => x.remove()); document.body.classList.remove("lock");
    if (S.user) render();
  });
  (async function start() {
    appEl().innerHTML = `<div class="loading">${CT.markBlue}</div>`;
    try { await ST.init(() => afterAuth()); } catch (e) { console.error(e); appEl().innerHTML = `<div class="login-card"><h2>Could not start</h2><p>${esc(e.message || e)}</p><p class="small">Check js/config.js.</p></div>`; return; }
    await afterAuth();
  })();
})();
