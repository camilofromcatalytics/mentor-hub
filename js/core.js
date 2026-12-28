/* State, navigation and shared pieces. Nothing is saved: a reload resets it. */
const state = { v: 1, role: "mentor", route: { s: "home", p: {} }, week: 1, lib: {}, rep: {}, sup: {}, plc: {} };
const SCREENS = {};
const ROLES = {
  new: { label: "New mentor", who: "u11", scope: "Onboarding", tone: "mentor", home: "checklist", nav: [
    ["checklist", "Get started", "tick"], ["training", "Training", "grad"], ["library", "Library", "book"], ["messages", "Messages", "chat"], ["updates", "Updates", "bell", "updates"], ["assistant", "Ask", "spark", "assistant"]] },
  mentor: { label: "Mentor", who: "u1", scope: "Phoenix metro", tone: "mentor", home: "home", nav: [
    ["home", "Today", "home"], ["calendar", "Calendar", "cal"], ["reports", "Session reports", "file"], ["library", "Library", "book"],
    ["supplies", "Supplies", "box"], ["training", "Training", "grad"], ["messages", "Messages", "chat"], ["updates", "Updates", "bell", "updates"],
    ["support", "Support", "inbox", "support"], ["community", "Community", "globe", "community"], ["assistant", "Ask", "spark", "assistant"], ["profile", "My profile", "user"]] },
  manager: { label: "Program manager", who: "m1", scope: "Phoenix metro", tone: "staff", home: "review", nav: [
    ["review", "Weekly review", "grid"], ["pipeline", "Onboarding", "tick"], ["mentors", "Mentors", "users"], ["schools", "Schools", "bank"],
    ["calendar", "Calendar", "cal"], ["visits", "Site visits", "pin"], ["checkins", "Check-ins", "clock"], ["supplies", "Supplies", "box"],
    ["library", "Library", "book"], ["messages", "Messages", "chat"], ["updates", "Updates", "bell", "updates"], ["support", "Support", "inbox", "support"], ["stipends", "Stipends", "wallet"],
    ["closeout", "Closeout", "flag", "closeout"]] },
  national: { label: "National staff", who: "n1", scope: "All regions", tone: "staff", home: "overview", nav: [
    ["overview", "Overview", "grid"], ["metrics", "Program metrics", "chart", "metrics"], ["announce", "Announcements", "bell"], ["updates", "Updates", "file", "updates"], ["library", "Library", "book"],
    ["stories", "Story bank", "image", "stories"], ["support", "Support", "inbox", "support"], ["community", "Community", "globe", "community"], ["stipends", "Stipends", "wallet"], ["setup", "Program setup", "cog"], ["access", "Access and data", "lock"]] },
  school: { label: "School contact", who: "c1", scope: "Lincoln Middle School", tone: "staff", home: "school", f: "portal", nav: [["school", "Upcoming sessions", "cal"]] },
};
/* detail screens: which menu item stays highlighted, by role */
const PARENT = { session: "calendar", report: "reports", batch: "reports", activity: "library", guide: "library", mentor: "mentors", school1: "schools", place: "schools", visit: "visits", offer: { new: "checklist", manager: "pipeline" } };
/* detail screens each role may open; menu screens are always allowed */
const DETAIL = {
  new: ["activity", "guide", "offer"], mentor: ["session", "report", "batch", "activity", "guide"],
  manager: ["session", "activity", "guide", "mentor", "school1", "place", "visit", "offer"], national: ["activity", "guide"], school: [],
};
const I = {
  home: "M3 10.5 12 3l9 7.5M5 9.5V20h14V9.5", cal: "M3 8h18M7 3v3m10-3v3M4 6h16a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z",
  file: "M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7l-4-4Zm0 0v4h4M9 13h6M9 17h4", grad: "M12 4 2 9l10 5 10-5-10-5ZM6 11.5V17c0 1.1 2.7 2.5 6 2.5s6-1.4 6-2.5v-5.5",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Zm2 14h13", chat: "M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z", grid: "M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z",
  users: "M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20M9 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM22 20v-1.5a4 4 0 0 0-3-3.87M16 3.6a4 4 0 0 1 0 7.75", bank: "M3 21h18M4 21V10m4 11V10m8 11V10m4 11V10M2 10 12 4l10 6M2 10h20",
  inbox: "M3 13h5l1.5 3h5L16 13h5M3 13 5.5 5.5A2 2 0 0 1 7.4 4h9.2a2 2 0 0 1 1.9 1.5L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Z", chart: "M4 20V10m5 10V4m5 16v-7m5 7V8",
  cog: "M4 7h10m4 0h2M4 17h2m4 0h10M14 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM6 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z", user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  chev: "m9 6 6 6-6 6", warn: "M12 9v4m0 3.5v.1M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z", tick: "m5 13 4 4L19 7", minus: "M6 12h12", circle: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
  pin: "M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z", plus: "M12 5v14M5 12h14", search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5.5-1.5L21 21",
  down: "M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M4 20h16", bell: "M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6M10.3 20a2 2 0 0 0 3.4 0", clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13.5V12l3 2",
  spark: "M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1M7.7 16.3l-2.1 2.1", globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-9-9h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z",
  image: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm-1 11 5-5 4 4 2-2 6 6M15.5 9.5h.01", lock: "M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Zm2 0V8a4 4 0 1 1 8 0v3",
  camera: "M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Zm8 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", box: "M3 8l9-5 9 5v8l-9 5-9-5V8Zm0 0 9 5 9-5M12 13v8",
  wallet: "M4 6h15a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm11 7h5M3 9h17", flag: "M5 21V4m0 0h13l-2.5 4L18 12H5", play: "M8 5v14l11-7L8 5Z", info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-10v5m0-8.5v.1",
};
const ic = (n, cls) => `<svg class="${cls || "i"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const $ = (id) => document.getElementById(id);
const val = (id) => (($(id) || {}).value || "").trim();
const plural = (n, w, ws) => `${n} ${n === 1 ? w : ws || w + "s"}`;
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const initials = (n) => n.split(" ").map((x) => x[0]).slice(0, 2).join("");
const isMentorView = () => ROLES[state.role].tone === "mentor";
const me = () => person(ROLES[state.role].who);

/* ---------- navigation ---------- */
const navFor = (r) => ROLES[r].nav.filter((n) => !n[3] || has(n[3]));
const allowed = (r, s) => navFor(r).some((n) => n[0] === s) || DETAIL[r].includes(s);
function toggleNav(open) { document.body.classList.toggle("navopen", !!open); }
function go(s, p, back) {
  toggleNav(false);
  if (!allowed(state.role, s)) { s = ROLES[state.role].home; p = {}; }
  state.route = { s, p: p || {} };
  render(back);
  $("main").scrollTop = 0;
}
function setRole(r) {
  if (!ROLES[r] || (ROLES[r].f && !has(ROLES[r].f))) r = "mentor";
  state.role = r;
  go(ROLES[r].home);
}
function setVersion(v) {
  state.v = v;
  const r = ROLES[state.role];
  if (r.f && !has(r.f)) return setRole("mentor");
  if (!allowed(state.role, state.route.s)) return go(r.home);
  render();
}
/* open a screen as someone else, for "see it from their side" links */
function viewAs(r, s, p) { closeModal(); state.role = r; go(s || ROLES[r].home, p); }

function badgeFor(s) {
  if (state.role === "mentor") {
    if (s === "home") return tasksFor("u1").filter((t) => t.now).length;
    if (s === "reports") return dueReports("u1").length;
  }
  if (state.role === "new" && s === "checklist") return checklist("u11").filter((i) => i.st !== "done").length;
  if (state.role === "manager") {
    if (s === "pipeline") return pipelineMentors().filter((m) => checklist(m.id).some((i) => i.st === "check")).length;
    if (s === "supplies") return SUPPLIES.filter((x) => x.status === "Submitted").length;
  }
  if (s === "messages") return THREADS.filter((t) => t.unread === state.role && inThread(t)).length;
  if (s === "updates" && isMentorView()) return UPDATES.filter((u) => u.req && !u.read.includes(me().id)).length;
  return 0;
}
function renderChrome() {
  const R = ROLES[state.role], p = me();
  document.documentElement.setAttribute("data-role", R.tone);
  $("protobar").innerHTML = `<span class="bar-grad" aria-hidden="true"></span><b class="pb-name">Prototype</b>
    <div class="pb-v" role="group" aria-label="Version">${[1, 2, 3].map((v) => `<button class="${state.v === v ? "on" : ""}" aria-pressed="${state.v === v}" onclick="setVersion(${v})">v${v}</button>`).join("")}</div>
    <button class="pb-info" onclick="versionModal()">${ic("info")}<span>What's in v${state.v}</span></button>
    <span class="sp"></span>
    <label class="pb-role"><span>View as</span><select onchange="setRole(this.value)">${Object.entries(ROLES).filter(([, r]) => !r.f || has(r.f)).map(([k, r]) => `<option value="${k}" ${k === state.role ? "selected" : ""}>${r.label}</option>`).join("")}</select></label>`;
  $("mtop").innerHTML = `<button class="mt-btn" aria-label="Open menu" onclick="toggleNav(true)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><img src="${HC_LOGO}" alt="HealthCorps"/><span class="grow"></span>`;
  const par = PARENT[state.route.s];
  const active = (par && typeof par === "object" ? par[state.role] : par) || state.route.s;
  $("rail").innerHTML = `<div class="rail-brand"><img class="rail-logo" src="${HC_LOGO}" alt="HealthCorps" width="150" height="27"/><div class="rail-name">Mentor Hub</div></div>
    <div class="rail-nav">${navFor(state.role).map(([s, label, icon, f]) => {
      const b = badgeFor(s);
      return `<button class="nav-item ${active === s ? "active" : ""}" ${active === s ? 'aria-current="page"' : ""} onclick="go('${s}')">${ic(icon)}<span>${label}</span>${b ? `<span class="badge">${b}</span>` : f && newTag(f) ? `<span class="vtag">New</span>` : ""}</button>`;
    }).join("")}</div>
    <div class="rail-user"><div class="ru-row"><div class="ru-av">${initials(p.name)}</div><div class="ru-meta"><div class="ru-name">${esc(p.name)}</div><div class="ru-role">${R.label} · ${esc(R.scope)}</div></div></div></div>`;
}
function render(back) {
  renderChrome();
  const v = $("view"), key = state.role + state.route.s + (state.route.p.id || "");
  const moved = state._last !== key;
  state._last = key;
  v.className = "page" + (back ? " pop" : "");
  v.innerHTML = SCREENS[state.route.s](state.route.p);
  v.style.animation = "none";
  if (moved) { void v.offsetHeight; v.style.animation = ""; }
  positionThumbs();
  try { history.replaceState(null, "", `#v${state.v}/${state.role}/${state.route.s}${state.route.p.id ? "/" + state.route.p.id : ""}`); } catch (e) {}
}
function positionThumbs() {
  document.querySelectorAll(".segbtns").forEach((g) => {
    let th = g.querySelector(":scope > .thumb");
    if (!th) { th = document.createElement("span"); th.className = "thumb"; th.style.transition = "none"; g.insertBefore(th, g.firstChild); }
    const on = g.querySelector("button.on");
    if (!on) { th.style.opacity = "0"; return; }
    th.style.cssText += `;opacity:1;width:${on.offsetWidth}px;height:${on.offsetHeight}px;transform:translateX(${on.offsetLeft - 2}px)`;
  });
}

/* ---------- shared pieces ---------- */
const head = (o) => `<div class="phead">${o.back ? `<div class="crumb"><button onclick="go('${o.back[0]}',{},true)">${esc(o.back[1])}</button>${ic("chev", "chev")}<span>${esc(o.crumb || o.title)}</span></div>` : ""}
  <div class="phead-row"><div class="grow"><h1>${esc(o.title)}${o.tag || ""}</h1>${o.sub ? `<div class="sub">${esc(o.sub)}</div>` : ""}</div>${o.tools ? `<div class="phead-tools">${o.tools}</div>` : ""}</div></div>`;
const chip = (t, tone) => `<span class="chip ${tone || "mute"}">${esc(t)}</span>`;
const card = (title, body, o = {}) => `<div class="card">${title ? `<div class="card-h"><h3 class="grow">${esc(title)}${o.tag || ""}</h3>${o.tools || ""}</div>` : ""}${o.raw ? body : `<div class="card-b">${body}</div>`}</div>`;
const table = (cols, rows, empty) => rows.length ? `<div class="tw"><table class="t"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>` : emptyState("tick", empty || "Nothing here", "");
const emptyState = (icon, t, b) => `<div class="empty">${ic(icon, "ic")}<h3>${esc(t)}</h3>${b ? `<p class="small muted">${esc(b)}</p>` : ""}</div>`;
const listRow = (o) => `<div class="list-row ${o.go ? "clickable" : ""}" ${o.go ? `onclick="${o.go}" role="button" tabindex="0"` : ""}>${o.pre || ""}<div class="grow"><div class="lr-t">${esc(o.t)}</div>${o.s ? `<div class="tiny muted">${esc(o.s)}</div>` : ""}</div>${o.end || ""}${o.go ? ic("chev", "chev") : ""}</div>`;
const field = (label, input, hint, id) => `<div class="field"><label ${id ? `for="${id}"` : ""}>${esc(label)}</label>${input}${hint ? `<div class="hint">${esc(hint)}</div>` : ""}<div class="field-err" ${id ? `id="${id}-err"` : ""}></div></div>`;
const kv = (k, v) => `<div class="kv"><span class="k">${esc(k)}</span>${v}</div>`;
const progress = (a, b) => `<div class="prog ${a === b ? "ok" : ""}"><i style="width:${pct(a, b)}%"></i></div>`;
const stat = (n, label, tone, act) => `<${act ? "button" : "div"} class="stat ${tone || ""}" ${act ? `onclick="${act}"` : ""}><b>${n}</b><span>${esc(label)}</span></${act ? "button" : "div"}>`;
const segs = (opts, cur, fn) => `<div class="segbtns">${opts.map(([k, l]) => `<button class="${k === cur ? "on" : ""}" onclick="${fn}(${typeof k === "number" ? k : `'${k}'`})">${esc(l)}</button>`).join("")}</div>`;
const options = (list, sel) => list.map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? "selected" : ""}>${esc(l)}</option>`).join("");
function toast(msg) {
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = `${ic("tick", "ic")}<span>${esc(msg)}</span>`;
  $("toasts").appendChild(el);
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 320); }, 4200);
}
let lastFocus = null;
function openModal(html, size) {
  const m = $("modal"), was = $("scrim").classList.contains("open");
  if (!was) lastFocus = document.activeElement;
  m.className = "modal " + (size || "");
  m.innerHTML = html;
  m.scrollTop = 0;
  $("scrim").classList.add("open");
  m.focus();
}
function closeModal() {
  $("scrim").classList.remove("open");
  if (lastFocus && lastFocus.isConnected) lastFocus.focus();
}
const sheet = (title, body, foot, size) => openModal(`<div class="modal-h"><h2>${esc(title)}</h2></div><div class="modal-b">${body}</div><div class="modal-f"><button class="btn" onclick="closeModal()">${foot ? "Cancel" : "Close"}</button>${foot || ""}</div>`, size);
function fail(id, msg) {
  const e = $(id + "-err");
  if (e) e.textContent = msg;
  const i = $(id);
  if (i) { i.classList.add("err"); i.focus(); }
  return false;
}
function clearFail(id) { const e = $(id + "-err"); if (e) e.textContent = ""; const i = $(id); if (i) i.classList.remove("err"); }
function downloadCSV(name, rows) {
  /* a leading = + - @ would run as a formula in Excel */
  const cell = (c) => { c = String(c == null ? "" : c); if (/^[=+\-@]/.test(c) && isNaN(c)) c = "'" + c; return `"${c.replace(/"/g, '""')}"`; };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(`${name}.csv downloaded`);
}
function boot() {
  const [, v, role, s, id] = location.hash.match(/^#v([123])\/(\w+)(?:\/(\w+))?(?:\/([\w-]+))?/) || [];
  if (v) {
    state.v = +v;
    if (ROLES[role] && (!ROLES[role].f || has(ROLES[role].f))) state.role = role;
    if (s && allowed(state.role, s)) state.route = { s, p: id ? { id } : {} };
    else state.route = { s: ROLES[state.role].home, p: {} };
  }
  $("scrim").addEventListener("click", (e) => { if (e.target.id === "scrim") closeModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeModal(); toggleNav(false); }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".list-row.clickable, tr.clickable")) { e.preventDefault(); e.target.click(); }
  });
  $("main").addEventListener("scroll", () => document.body.classList.toggle("scrolled", $("main").scrollTop > 4), { passive: true });
  window.addEventListener("resize", positionThumbs);
  try { render(); } catch (e) { setRole("mentor"); }
}
