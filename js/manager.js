/* ================= Weekly review ================= */
const weekStart = (back) => addDays(d(2027, 10, 11), -7 * back);
const inWeek = (x, w) => x.date >= weekStart(w) && x.date < addDays(weekStart(w), 7);
const activeMentors = () => MENTORS.filter((m) => m.active);
/* one square per week of history; keeps "late" visible after it is resolved */
function weekMark(mid, w) {
  const xs = ledBy(mid).filter((x) => inWeek(x, w)).map(reportState).filter((r) => !["closed", "upcoming", "today"].includes(r.k));
  if (!xs.length) return ["none", "–", "No reports due"];
  const n = (k) => xs.filter((r) => r.k === k).length;
  if (n("overdue")) return ["crit", "!", `${plural(n("overdue"), "report")} missing`];
  if (n("due")) return ["warn", "•", "Report due"];
  if (n("late")) return ["late", "L", `${plural(n("late"), "report")} sent late`];
  return ["ok", "✓", "On time"];
}
const mark = (m, label) => `<span class="mk ${m[0]}" title="${label ? label + ": " : ""}${m[2]}" aria-label="${label ? label + ": " : ""}${m[2]}">${m[1]}</span>`;
const checkedIn = (mid, w) => CHECKINS.some((c) => c.done && c.with.includes(mid) && c.at >= weekStart(w) && c.at < addDays(weekStart(w), 7));
function mentorStats(mid) {
  const r = ledBy(mid).map(reportState).filter((x) => ["ontime", "late", "due", "overdue"].includes(x.k)), late = r.filter((x) => x.k === "late");
  return { all: r.length, on: r.filter((x) => x.k === "ontime").length, late: late.length, miss: r.filter((x) => x.k === "overdue").length, avg: late.length ? Math.round(late.reduce((n, x) => n + x.days, 0) / late.length * 10) / 10 : 0 };
}
SCREENS.review = () => {
  const w = state.week, ms = activeMentors(), flt = state.revFlt || "all";
  let missing = 0, due = 0, sess = 0;
  const data = ms.map((m) => {
    const xs = ledBy(m.id).filter((x) => (w < 9 ? inWeek(x, w) : x.date < TODAY)), rs = xs.map((x) => ({ x, r: reportState(x) }));
    const over = rs.filter((o) => o.r.k === "overdue").length, du = rs.filter((o) => o.r.k === "due").length;
    missing += over; due += du; sess += rs.filter((o) => o.r.k !== "closed").length;
    return { m, rs, over, du };
  });
  const shown = data.filter((o) => flt === "all" || o.over || o.du || mentorStats(o.m.id).late >= 3);
  const ck = pipelineMentors().filter((m) => checklist(m.id).some((i) => i.st === "check")).length;
  const vd = visitsDue().length, sup = SUPPLIES.filter((r) => r.status === "Submitted" && !r.declined).length;
  const title = w === 9 ? "This semester" : `Week of ${fmt(weekStart(w), "short")}`;
  const rowW = ({ m, rs, over, du }) => {
    const done = rs.filter((o) => o.r.k !== "closed");
    const photos = done.filter((o) => o.x.photos).length;
    return `<tr class="clickable" tabindex="0" onclick="go('mentor',{id:'${m.id}'})"><td><div class="t1">${esc(m.name)}</div><div class="t2">${schoolsOf(m.id).filter((s) => s.lead === m.id).map((s) => esc(s.name)).join(", ")}</div></td>
      <td><div class="cells">${rs.map((o) => `<span class="cell ${o.r.tone}"><b>${DOW[o.x.date.getDay()]}</b>${esc(o.r.label)}</span>`).join("") || `<span class="muted small">No sessions</span>`}</div></td>
      <td>${done.some((o) => o.x.sent) ? (photos ? `${photos} of ${done.filter((o) => o.x.sent).length}` : `<span class="muted">None</span>`) : `<span class="muted">–</span>`}</td>
      <td>${checkedIn(m.id, w) ? chip("Done", "ok") : `<span class="muted">–</span>`}</td>
      <td><div class="hist">${[4, 3, 2, 1, 0].map((n) => mark(weekMark(m.id, n), "Week of " + fmt(weekStart(n), "short"))).join("")}</div></td>
      <td class="act">${over || du ? `<button class="btn sm" onclick="event.stopPropagation();toast('Texted ${first(m.id)} the link to the report')">Remind</button>` : ""}</td></tr>`;
  };
  const rowS = ({ m }) => { const s = mentorStats(m.id); return `<tr class="clickable" tabindex="0" onclick="go('mentor',{id:'${m.id}'})"><td class="t1">${esc(m.name)}</td><td class="n">${s.all}</td><td class="n">${pct(s.on, s.all)}%</td><td class="n">${s.late || "0"}</td><td class="n">${s.late ? plural(s.avg, "day") : "–"}</td><td class="n">${s.miss ? chip(s.miss + " missing", "crit") : "0"}</td><td><div class="hist">${[4, 3, 2, 1, 0].map((n) => mark(weekMark(m.id, n), "Week of " + fmt(weekStart(n), "short"))).join("")}</div></td></tr>`; };
  return head({ title: "Weekly review", sub: `${title} · ${plural(ms.length, "mentor")}, ${plural(sess, "session")}`, tools: `<button class="btn" onclick="exportReview()">${ic("down")} Export</button>` }) +
    `<div class="stats">${stat(missing, "reports overdue", missing ? "crit" : "ok", "state.revFlt='issues';render()")}${stat(due, "reports due now", due ? "warn" : "ok", "state.revFlt='issues';render()")}${stat(ck, "onboarding check-offs waiting", ck ? "warn" : "ok", "go('pipeline')")}${stat(sup, "supply requests waiting", sup ? "warn" : "ok", "go('supplies')")}${stat(vd, "site visits left this month", vd ? "warn" : "ok", "go('visits')")}</div>
    <div class="row toolbar">${segs([[0, "This week"], [1, "Last week"], [2, "Two weeks ago"], [9, "Semester"]], w, "setWeek")}<span class="grow"></span>${segs([["all", "Everyone"], ["issues", "Needs attention"]], flt, "setRevFlt")}</div>
    ${card("", table(w === 9 ? ["Mentor", "Reports", "On time", "Late", "Average delay", "Missing", "Last 5 weeks"] : ["Mentor", "Sessions and reports", "Photos", "Check-in", "Last 5 weeks", ""], shown.map(w === 9 ? rowS : rowW), "Nobody needs attention"), { raw: true })}
    <div class="row legendrow small muted">${mark(["ok", "✓", "On time"])} On time ${mark(["late", "L", "Sent late"])} Sent late ${mark(["warn", "•", "Due"])} Due ${mark(["crit", "!", "Missing"])} Missing</div>`;
};
const setWeek = (w) => { state.week = w; render(); };
const setRevFlt = (f) => { state.revFlt = f; render(); };
const exportReview = () => downloadCSV("session-reports", [["Date", "School", "Mentor", "Activity", "Students", "Status", "Sent"], ...SESSIONS.filter((x) => x.date <= TODAY).sort((a, b) => a.date - b.date).map((x) => [iso(x.date), school(x.school).name, person(x.lead).name, x.title, x.sent ? x.att : "", reportState(x).label, x.sent ? iso(x.sent) : ""])]);

/* ================= Onboarding pipeline ================= */
SCREENS.pipeline = () => {
  const ms = pipelineMentors(), cols = ITEMS.filter((i) => !i.place);
  const short = { offer: "Agreement", profile: "Profile", bill: "Bill.com", bg: "Background", ms: "Microsoft", orient: "Orientation", lms: "Modules", inperson: "In person", handbook: "Handbook", kit: "Kit", access: "Access" };
  const cell = (m, i) => { const st = i.st, lab = `${i.n}: ${ST[st][0]}`; const g = i.k === "lms" && st !== "done" ? `${(m.mods || []).length}/6` : { done: "✓", check: "?", wait: "…", todo: "" }[st]; return `<td class="pc"><button class="mk ${{ done: "ok", check: "warn", wait: "late", todo: "none" }[st]}" title="${esc(lab)}" aria-label="${esc(lab)}" onclick="itemModal('${m.id}','${i.k}')">${g}</button></td>`; };
  return head({ title: "Onboarding", sub: `${plural(ms.length, "mentor")} on the way in`, tools: `<button class="btn" onclick="go('offer')">See what they receive</button><button class="btn pri" onclick="offerModal()">Send an offer</button>` }) +
    `<div class="stack">${card("", `<div class="tw"><table class="t pipe"><thead><tr><th>Mentor</th><th>School</th>${cols.map((c) => `<th class="pc">${short[c.k]}</th>`).join("")}<th>District steps</th><th></th></tr></thead><tbody>${ms.map((m) => {
      const l = checklist(m.id), done = l.filter((i) => i.st === "done").length, req = l.filter((i) => i.req), sch = schoolsOf(m.id)[0];
      return `<tr><td><div class="t1">${esc(m.name)}</div><div class="t2">${done} of ${l.length} done · ${m.start && m.start > addDays(TODAY, -3) ? "new" : `day ${dayDiff(TODAY, m.start)}`}</div></td><td>${sch ? `<button class="linkrow" onclick="go('school1',{id:'${sch.id}'})">${esc(sch.name)}</button>` : `<button class="btn sm" onclick="go('schools')">Find a school</button>`}</td>${cols.map((c) => cell(m, l.find((i) => i.k === c.k))).join("")}
        <td>${req.length ? `<div class="cells">${req.map((i) => `<button class="cell ${{ done: "ok", check: "warn", wait: "info", todo: "mute" }[i.st]}" onclick="itemModal('${m.id}','${i.k}')">${esc(i.n.replace("Arizona fingerprint clearance card", "Fingerprinting"))}: ${ST[i.st][0].replace("Waiting for manager", "Check it")}</button>`).join("")}</div>` : `<span class="muted small">Set by school</span>`}</td><td class="act">${done === l.length && sch ? `<button class="btn sm pri" onclick="readyMentor('${m.id}')">Ready to start</button>` : `<button class="btn sm" onclick="nudge('${m.id}','You have ${plural(l.length - done, "step")} left before you can start.')">Remind</button>`}</td></tr>`;
    }).join("")}</tbody></table></div>`, { raw: true })}
    <div class="row legendrow small muted">${mark(["ok", "✓", "Done"])} Done ${mark(["warn", "?", "Needs your check"])} Needs your check ${mark(["late", "…", "In progress"])} In progress ${mark(["none", "", "Not started"])} Not started</div>
    <div class="cols cols-2">${card("Check in with", ms.filter((m) => m.mods.length < 6 && m.start < addDays(TODAY, -7)).map((m) => listRow({ t: m.name, s: `${6 - m.mods.length} modules left. Training window closes October 22.`, end: `<button class="btn sm" onclick="event.stopPropagation();checkinNew('${m.id}')">Schedule</button>` })).join("") || emptyState("tick", "Everyone is on track", ""), { raw: true })}
    ${has("inperson") ? card("In-person training", `<p class="small">Phoenix College, Room 110. Date poll open.</p>${POLL.map(([t, n]) => `<div class="spread small mt-s"><span>${t}</span><b>${n} can come</b></div>`).join("")}<p class="small muted mt">Kits packed: 3 of 4 (shirt, lanyard, backpack, supplies)</p><button class="btn" onclick="toast('October 26 set. Four mentors invited.')">Pick October 26</button>`, { tag: newTag("inperson") }) : card("In-person training", `<p class="small">Saturday, October 23, 9:00 AM. Phoenix College, Room 110.</p><p class="small muted">Check off attendance and kits on each mentor's list.</p>`)}</div></div>`;
};
function readyMentor(mid) { startMentor(mid); render(); toast(`${first(mid)} can start. Sessions begin the week of October 18.`); }
function offerModal() {
  sheet("Send an offer", (has("hiring") ? `<div class="alert ok"><div class="txt"><b>From Handshake:</b> Riley Moreno accepted on October 12. Details are filled in.${newTag("hiring")}</div></div>` : "") + field("Name", `<input class="inp" id="of-n" value="${has("hiring") ? "Riley Moreno" : ""}"/>`, "", "of-n") + field("Email", `<input class="inp" id="of-e" type="email" value="${has("hiring") ? "riley.moreno@example.org" : ""}"/>`, "", "of-e") + field("Date of birth", `<input class="inp" id="of-b" type="date" value="2005-02-01"/>`, "Some districts only accept volunteers 21 or older.", "of-b") + field("Job description", `<select class="inp">${options(["Phoenix, Arizona", "Los Angeles, California", "Charleston, West Virginia"].map((x) => [x, x]))}</select>`), `<button class="btn pri" onclick="sendOffer()">Send offer and registration link</button>`);
}
function sendOffer() {
  const n = val("of-n"), e = val("of-e");
  if (!n) return fail("of-n", "Enter a name.");
  if (!/^\S+@\S+\.\S+$/.test(e)) return fail("of-e", "Enter a valid email.");
  if (!val("of-b")) return fail("of-b", "Enter a date of birth.");
  MENTORS.push(mk("u" + (MENTORS.length + 1), n, "Phoenix", fromIso(val("of-b")), { active: false, email: e, start: TODAY, mods: [] }));
  closeModal(); render(); toast(`Offer sent to ${n}`);
}

/* ================= Mentors ================= */
SCREENS.mentors = () => head({ title: "Mentors", sub: `${activeMentors().length} active, ${pipelineMentors().length} onboarding` }) +
  card("", table(["Mentor", "Schools", "Available", "Gets around by", "Reports on time", "Status"], MENTORS.map((m) => {
    const s = mentorStats(m.id), sch = schoolsOf(m.id);
    return `<tr class="clickable" tabindex="0" onclick="go('mentor',{id:'${m.id}'})"><td><div class="t1">${esc(m.name)}</div><div class="t2">${esc(m.base)}${m.uni ? ` · ${esc(m.uni)}` : ""}</div></td><td>${sch.map((x) => esc(x.name)).join(", ") || `<span class="muted">Not placed</span>`}</td><td>${m.days.map((x) => DOW[x]).join(" ")}</td><td>${m.transport}</td><td class="n">${s.all ? pct(s.on, s.all) + "%" : "–"}</td><td>${!m.active ? chip("Onboarding", "info") : s.miss ? chip(`${s.miss} missing`, "crit") : s.late >= 3 ? chip("Often late", "warn") : chip("On track", "ok")}</td></tr>`;
  })), { raw: true });
SCREENS.mentor = ({ id }) => {
  const m = MENTORS.find((x) => x.id === id);
  if (!m) return head({ title: "Mentor not found", back: ["mentors", "Mentors"] });
  const s = mentorStats(id), l = checklist(id), sch = schoolsOf(id), past = ledBy(id).filter((x) => x.date < TODAY).reverse(), notes = CHECKINS.filter((c) => c.done && c.with.includes(id));
  return head({ title: m.name, back: ["mentors", "Mentors"], sub: `${m.base} · ${m.phone} · ${m.email}`, tools: `<button class="btn" onclick="checkinNew('${id}')">Schedule a check-in</button>` }) +
    (m.active && s.all ? `<div class="stats">${stat(pct(s.on, s.all) + "%", "reports on time")}${stat(s.late, "sent late", s.late >= 3 ? "warn" : "")}${stat(s.late ? s.avg : 0, "days late on average")}${stat(s.miss, "missing", s.miss ? "crit" : "")}</div>` : "") +
    `<div class="cols cols-65"><div class="stack">
    ${m.active ? card("Report history", past.map((x) => { const r = reportState(x); return listRow({ t: school(x.school).name, s: `${fmt(x.date)} · ${x.title}${x.sent ? ` · sent ${fmt(x.sent, "short")}` : ""}`, end: chip(r.label, r.tone), go: `go('session',{id:'${x.id}'})` }); }).join("") || emptyState("file", "No reports yet", "Sessions start the week of October 18."), { raw: true }) : card("Onboarding", l.map((i) => listRow({ t: i.n, pre: itemIcon(i.st), end: chip(...(i.st === "check" ? ["Needs your check", "warn"] : ST[i.st])), go: `itemModal('${id}','${i.k}')` })).join(""), { raw: true, tools: `<span class="tiny muted">${l.filter((i) => i.st === "done").length} of ${l.length}</span>` })}
    </div><div class="stack">
    ${card("Schools", sch.map((x) => listRow({ t: x.name, s: `${x.days.map((y) => DOW[y]).join(" and ")}, ${x.time}`, end: chip(x.lead === id ? "Lead" : x.fallback === id ? "Fallback" : "Mentor"), go: `go('school1',{id:'${x.id}'})` })).join("") || `<div class="card-b small muted">Not placed yet.</div>`, { raw: true })}
    ${card("Availability", dayPicks(m, !has("selfavail")) + `<p class="small muted mt">${has("selfavail") ? "The mentor keeps this current each quarter." : "Tap a day to change it."} Gets around by ${m.transport.toLowerCase()}.</p>`)}
    ${m.uni ? card(m.uni, `<div class="spread small"><span>Hours this semester</span><b>${m.hours[0]} of ${m.hours[1]}</b></div>${progress(...m.hours)}`) : ""}
    ${card("Check-in notes", notes.map((c) => `<div class="note"><b>${fmt(c.at, "short")}, ${esc(c.kind.toLowerCase())}</b><p>${esc(c.note)}</p></div>`).join("") || `<p class="small muted">No notes yet.</p>`)}</div></div>`;
};

/* ================= Schools and placement ================= */
SCREENS.schools = () => {
  const need = SCHOOLS.filter((s) => s.need);
  return head({ title: "Schools", sub: `${SCHOOLS.length} schools${need.length ? `, ${need.length} without a mentor` : ""}`, tools: `<button class="btn pri" onclick="schoolModal()">Add a school</button>` }) +
    `<div class="stack">${need.length ? card("Need a mentor", need.map((s) => listRow({ t: s.name, s: `${s.city} · ${s.days.map((x) => DOW[x]).join(" and ")}, ${s.time}`, end: `<button class="btn sm pri" onclick="event.stopPropagation();go('place',{id:'${s.id}'})">Compare mentors</button>`, go: `go('school1',{id:'${s.id}'})` })).join(""), { raw: true }) : ""}
    ${card("", table(["School", "Sessions", "Mentors", "District requirements", "School contact"], SCHOOLS.map((s) => `<tr class="clickable" tabindex="0" onclick="go('school1',{id:'${s.id}'})"><td><div class="t1">${esc(s.name)}</div><div class="t2">${esc(s.city)} · ${esc(s.dist)}</div></td><td>${s.days.map((x) => DOW[x]).join(", ")}<div class="t2">${s.time}</div></td><td>${s.mentors.map((m) => esc(person(m).name) + (s.lead === m && s.mentors.length > 1 ? " (lead)" : "")).join("<br>") || chip("None", "crit")}</td><td>${s.reqs.map((r) => chip(REQ_SHORT[r])).join(" ")}</td><td>${esc(s.contact[0])}<div class="t2">${esc(s.contact[1])}</div></td></tr>`)), { raw: true })}</div>`;
};
const REQ_SHORT = { fp: "Fingerprinting", tb: "TB test", dbg: "District check", notar: "Notarized form", age21: "21+" };
SCREENS.school1 = ({ id }) => {
  const s = school(id);
  if (!s) return head({ title: "School not found", back: ["schools", "Schools"] });
  const v = VISITS.filter((x) => x.school === id && x.done), xs = SESSIONS.filter((x) => x.school === id && x.date <= TODAY).reverse().slice(0, 5);
  return head({ title: s.name, back: ["schools", "Schools"], sub: `${s.city}, ${s.st} · ${s.dist}`, tools: `<button class="btn" onclick="go('place',{id:'${id}'})">${s.need ? "Find a mentor" : "Add a mentor"}</button><button class="btn pri" onclick="go('visit',{id:'${id}'})">Log a visit</button>` }) +
    `<div class="cols cols-65"><div class="stack">
    ${card("Club", s.mentors.map((m) => listRow({ t: person(m).name, pre: `<span class="av">${initials(person(m).name)}</span>`, s: person(m).active ? "" : "Still onboarding", end: `<select class="inp slim" aria-label="Role for ${esc(person(m).name)}" onclick="event.stopPropagation()" onchange="setClubRole('${id}','${m}',this.value)">${options([["lead", "Lead"], ["fallback", "Fallback"], ["mentor", "Mentor"]], s.lead === m ? "lead" : s.fallback === m ? "fallback" : "mentor")}</select>` })).join("") || emptyState("users", "No mentor yet", ""), { raw: true })}
    ${card("What this district requires", `<p class="small muted">Turn one on and it's added to the checklist of every mentor placed here.</p>${Object.keys(REQS).map((r) => `<div class="spread swrow"><span>${esc(REQS[r].n)}</span><label class="sw"><input type="checkbox" aria-label="${esc(REQS[r].n)}" ${s.reqs.includes(r) ? "checked" : ""} onchange="flipReq('${id}','${r}')"/><i></i></label></div>`).join("")}`)}
    ${xs.length ? card("Recent sessions", xs.map((x) => { const r = reportState(x); return listRow({ t: `${fmt(x.date)}: ${x.title}`, s: x.sent ? `${x.att} students` : "", end: chip(r.label, r.tone), go: `go('session',{id:'${x.id}'})` }); }).join(""), { raw: true }) : ""}
    </div><div class="stack">${card("Details", `<div class="stack-s">${kv("Sessions", `${s.days.map((x) => DOW[x]).join(" and ")}, ${s.time}`)}${kv("School contact", `${esc(s.contact[0])}, ${esc(s.contact[1])}<div class="small muted">${esc(s.contact[2])}</div>`)}${kv("Room", esc(s.room))}${kv("Parking and entry", esc(s.park))}</div>`)}
    ${has("budget") ? card("Supply budget", `<div class="spread small"><span>This semester</span><b>$${s.budget[1]} of $${s.budget[0]}</b></div>${progress(...[s.budget[1], s.budget[0]])}`, { tag: newTag("budget") }) : ""}
    ${card("Site visits", v.map((x) => `<div class="note"><b>${fmt(x.at, "short")}</b><p>${esc(x.note)}</p></div>`).join("") || `<p class="small muted">None logged yet.</p>`)}</div></div>`;
};
function setClubRole(sid, mid, r) {
  const s = school(sid), old = s.lead;
  if (r === "lead") { s.lead = mid; if (s.fallback === mid) s.fallback = old !== mid ? old : null; SESSIONS.filter((x) => x.school === sid && x.date >= TODAY && !x.sent).forEach((x) => (x.lead = mid)); }
  else if (s.lead === mid) { toast("Every club needs a lead. Make someone else the lead first."); return render(); }
  else if (r === "fallback") s.fallback = mid; else if (s.fallback === mid) s.fallback = null;
  render(); toast("Club updated");
}
function flipReq(sid, r) {
  const s = school(sid), on = !s.reqs.includes(r);
  s.reqs = on ? [...s.reqs, r] : s.reqs.filter((x) => x !== r);
  const hit = s.mentors.filter((m) => !person(m).active);
  render();
  toast(`${REQS[r].n} ${on ? "added" : "removed"}${hit.length ? `. ${hit.map(first).join(" and ")}'s checklist updated.` : ""}`);
}
function schoolModal() {
  sheet("Add a school", field("School name", `<input class="inp" id="sn-n"/>`, "", "sn-n") + field("District", `<select class="inp" id="sn-d" onchange="document.getElementById('sn-r').textContent=distText(this.value)">${options(Object.keys(DISTRICTS).map((x) => [x, x]))}</select>`) + `<p class="small muted" id="sn-r">${distText(Object.keys(DISTRICTS)[0])}</p>` + field("City", `<input class="inp" id="sn-c" value="Phoenix"/>`) + field("School contact", `<input class="inp" id="sn-k"/>`, "", "sn-k") + `<div class="field"><label>Session days</label><div class="choice days" id="sn-days">${[1, 2, 3, 4, 5].map((x) => `<button data-d="${x}" onclick="this.classList.toggle('on')">${DOW[x]}</button>`).join("")}</div><div class="field-err" id="sn-days-err"></div></div>`, `<button class="btn pri" onclick="saveSchool()">Add school</button>`);
}
const distText = (x) => `Requires: ${DISTRICTS[x].map((r) => REQS[r].n).join(", ")}. You can change this on the school's page.`;
function saveSchool() {
  const days = [...document.querySelectorAll("#sn-days .on")].map((b) => +b.dataset.d);
  if (!val("sn-n")) return fail("sn-n", "Enter the school's name.");
  if (!val("sn-k")) return fail("sn-k", "Enter a contact at the school.");
  if (!days.length) return fail("sn-days", "Pick at least one day.");
  const id = "s" + (SCHOOLS.length + 1);
  SCHOOLS.push(sc(id, val("sn-n"), val("sn-c") || "Phoenix", val("sn-d"), days, "3:30-4:45 PM", [], { need: 1, contact: [val("sn-k"), "School contact", ""], budget: [600, 0] }));
  closeModal(); go("school1", { id }); toast("School added");
}
SCREENS.place = ({ id }) => {
  const s = school(id);
  if (!s) return head({ title: "School not found", back: ["schools", "Schools"] });
  const list = MENTORS.map((m) => ({ m, c: placementCheck(m.id, id) })).filter((o) => !s.mentors.includes(o.m.id)).sort((a, b) => !!a.c.blocked - !!b.c.blocked || a.c.missingDays.length - b.c.missingDays.length || (a.c.mi == null ? 99 : a.c.mi) - (b.c.mi == null ? 99 : b.c.mi));
  const best = list.find((o) => !o.c.blocked && !o.c.missingDays.length);
  return head({ title: "Compare mentors", back: ["schools", "Schools"], crumb: s.name, sub: `${s.name} · ${s.days.map((x) => DOW[x]).join(" and ")}, ${s.time} · ${s.city}` }) +
    `<div class="stack">${has("aiplace") && best ? `<div class="alert ok ai"><div class="txt"><b>Suggested: ${esc(best.m.name)}</b>${newTag("aiplace")}<br>Free on ${s.days.map((x) => DOW[x]).join(" and ")}${best.c.mi != null ? `, ${best.c.mi} miles away` : ""}, ${best.c.todo.length ? `needs ${best.c.todo.map((r) => REQ_SHORT[r].toLowerCase()).join(" and ")}` : "already cleared for this district"}. This is a suggestion. You decide.</div></div>` : ""}
    ${card("", table(["Mentor", "Free on session days", "Distance", "Gets around by", "Still needs for this district", "Other schools", ""], list.map(({ m, c }) => `<tr class="${c.blocked ? "off" : ""}"><td><div class="t1">${esc(m.name)}</div><div class="t2">${m.active ? "Active" : "Onboarding"} · ${esc(m.base)}</div></td><td>${c.missingDays.length ? chip(`Not ${c.missingDays.map((x) => DOW[x]).join(" or ")}`, "warn") : chip("Yes", "ok")}</td><td class="n">${c.mi == null ? `<span class="muted">Not known</span>` : c.mi + " mi"}</td><td>${m.transport}</td><td>${c.blocked ? `<span class="small critt">${esc(c.blocked)}</span>` : c.todo.map((r) => chip(REQ_SHORT[r])).join(" ") || chip("Nothing", "ok")}</td><td class="n">${c.sites}</td><td class="act"><button class="btn sm" ${c.blocked ? "disabled" : ""} onclick="placeModal('${m.id}','${id}')">Place here</button></td></tr>`)), { raw: true })}<p class="tiny muted">Sorted by availability, then distance. The platform shows the facts and you make the match.</p></div>`;
};
function placeModal(mid, sid) {
  const s = school(sid), c = placementCheck(mid, sid), m = person(mid);
  sheet(`Place ${first(mid)} at ${s.name}?`, `${c.missingDays.length ? `<div class="alert"><div class="txt">${first(mid)} isn't free on ${c.missingDays.map((x) => DOW[x]).join(" or ")}. Talk to them first.</div></div>` : ""}<p>${c.todo.length ? `These are added to ${first(mid)}'s checklist, and the instructions go out by text and email:` : "They already meet everything this district requires."}</p>${c.todo.length ? `<ul class="plain">${c.todo.map((r) => `<li>${esc(REQS[r].n)}</li>`).join("")}</ul>` : ""}<p class="small muted">${esc(s.contact[0])} gets an introduction email.${m.active ? "" : ` ${first(mid)} can start once every step is done.`}</p>`, `<button class="btn pri" onclick="doPlace('${mid}','${sid}')">Place ${first(mid)}</button>`);
}
function doPlace(mid, sid) {
  if (!placeMentor(mid, sid)) return closeModal();
  if (person(mid).active) startMentor(mid);
  const reqs = checklist(mid).filter((i) => i.req && i.st !== "done");
  go("school1", { id: sid });
  sheet(`${first(mid)} is placed`, `<p>${reqs.length ? `Added to the checklist: ${reqs.map((r) => esc(r.n)).join(", ")}.` : "No extra steps for this district."}</p>`, mid === "u11" ? `<button class="btn pri" onclick="viewAs('new')">See Jordan's checklist</button>` : "");
}

/* ================= Site visits ================= */
const visitsDue = () => SCHOOLS.filter((s) => s.lead && person(s.lead).active && !VISITS.some((v) => v.school === s.id && v.done && v.at.getMonth() === TODAY.getMonth()));
SCREENS.visits = () => {
  const due = visitsDue(), staffed = SCHOOLS.filter((s) => s.lead && person(s.lead).active).length, done = VISITS.filter((v) => v.done).sort((a, b) => b.at - a.at);
  return head({ title: "Site visits", sub: `${staffed - due.length} of ${staffed} schools visited in October` }) + `<div class="cols cols-65"><div class="stack">
    ${card("Still to visit this month", due.map((s) => { const p = VISITS.find((v) => v.school === s.id && !v.done), last = done.find((v) => v.school === s.id), nx = SESSIONS.find((x) => x.school === s.id && x.date > TODAY && !closureFor(s, x.date)); return listRow({ t: s.name, s: p ? `Scheduled for ${fmt(p.at)}` : `${last ? `Last visit ${fmt(last.at, "short")}` : "No visit this semester"}${nx ? ` · next session ${fmt(nx.date)}` : ""}`, end: `<span class="row nw">${p || !nx ? "" : `<button class="btn sm" onclick="event.stopPropagation();planVisit('${s.id}','${nx.id}')">Schedule</button>`}<button class="btn sm pri" onclick="event.stopPropagation();go('visit',{id:'${s.id}'})">Log visit</button></span>` }); }).join("") || emptyState("tick", "Every school visited", ""), { raw: true })}</div>
    <div class="stack">${card("Logged", done.map((v) => listRow({ t: school(v.school).name, s: `${fmt(v.at, "short")} · ${person(v.mentor).name}`, go: `visitModal('${v.id}')` })).join(""), { raw: true, tools: `<button class="btn sm" onclick="exportVisits()">Export</button>` })}</div></div>`;
};
const exportVisits = () => downloadCSV("site-visits", [["Date", "School", "Mentor", ...RATE, "Notes"], ...VISITS.filter((v) => v.done).map((v) => [iso(v.at), school(v.school).name, person(v.mentor).name, ...v.rate, v.note])]);
function planVisit(sid, xid) {
  const x = sessionOf(xid);
  VISITS.push({ id: "w" + (VISITS.length + 1), school: sid, mentor: x.lead, at: x.date, done: false });
  render(); toast(`Visit set for ${fmt(x.date)}. ${first(x.lead)} and the school were invited.`);
}
const RL = ["Not yet", "Partly", "Yes"];
function visitModal(id) { const v = VISITS.find((x) => x.id === id); sheet(school(v.school).name, `<p class="small muted">${fmt(v.at)} · ${esc(person(v.mentor).name)}</p>${RATE.map((r, i) => `<div class="spread small"><span>${r}</span>${chip(RL[v.rate[i] - 1], ["crit", "warn", "ok"][v.rate[i] - 1])}</div>`).join("")}<p>${esc(v.note) || "No notes."}</p><p class="tiny muted">${v.share ? "Shared with the mentor." : "Only you can see this."}</p>`); }
SCREENS.visit = ({ id }) => {
  const s = school(id) || SCHOOLS[0], f = (state.visit = state.visit && state.visit.sid === s.id ? state.visit : { sid: s.id, rate: [0, 0, 0, 0], photo: false, note: "", share: true, at: iso(TODAY) });
  if (!s.lead) return head({ title: "Log a visit", back: ["visits", "Site visits"] }) + card("", `<p>${esc(s.name)} doesn't have a mentor yet.</p>`);
  return head({ title: "Log a visit", back: ["visits", "Site visits"], sub: `${s.name} · ${person(s.lead).name}` }) + `<div class="repform stack">
    ${card("When?", `<input class="inp" type="date" id="vs-d" aria-label="Visit date" max="${iso(TODAY)}" value="${f.at}" onchange="state.visit.at=this.value"/><div class="field-err" id="vs-d-err"></div>`)}
    ${card("What did you see?", RATE.map((r, i) => `<div class="raterow"><span>${r}</span><div class="choice">${RL.map((l, n) => `<button class="${f.rate[i] === n + 1 ? "on" : ""}" aria-pressed="${f.rate[i] === n + 1}" onclick="state.visit.rate[${i}]=${n + 1};render()">${l}</button>`).join("")}</div></div>`).join("") + `<div class="field-err" id="vs-r-err"></div>`)}
    ${card("Notes", `<textarea class="inp" aria-label="Notes" placeholder="One thing that worked, one thing to try" oninput="state.visit.note=this.value">${esc(f.note)}</textarea><button class="drop slim mt" onclick="state.visit.photo=!state.visit.photo;render()">${ic(f.photo ? "tick" : "camera")} ${f.photo ? "Photo of your notes added" : "Or add a photo of your handwritten notes"}</button><label class="check mt"><input type="checkbox" ${f.share ? "checked" : ""} onchange="state.visit.share=this.checked"/><span>Share with ${first(s.lead)}</span></label>`)}
    <button class="btn pri lg wide" onclick="saveVisit()">Save visit</button></div>`;
};
function saveVisit() {
  const f = state.visit;
  if (!f.at || fromIso(f.at) > TODAY) return fail("vs-d", "Pick today or an earlier date.");
  if (f.rate.some((r) => !r)) return fail("vs-r", "Answer all four. It takes a few seconds.");
  const plan = VISITS.find((v) => v.school === f.sid && !v.done), rec = { school: f.sid, mentor: school(f.sid).lead, at: fromIso(f.at), done: true, rate: f.rate, note: f.note || (f.photo ? "Handwritten notes attached." : ""), share: f.share };
  if (plan) Object.assign(plan, rec); else VISITS.push({ id: "w" + (VISITS.length + 1), ...rec });
  state.visit = null;
  go("visits"); toast("Visit logged");
}

/* ================= Check-ins ================= */
SCREENS.checkins = () => {
  const up = CHECKINS.filter((c) => !c.done).sort((a, b) => a.at - b.at), past = CHECKINS.filter((c) => c.done).sort((a, b) => b.at - a.at), names = (c) => (c.with.length > 4 ? "Everyone" : c.with.map((m) => person(m).name).join(", "));
  const seen = new Set(CHECKINS.filter((c) => c.with.length < 5 && c.at >= weekStart(1)).flatMap((c) => c.with)), none = activeMentors().filter((m) => !seen.has(m.id));
  return head({ title: "Check-ins", sub: "One-on-ones, groups and all-mentor meetings.", tools: `<button class="btn pri" onclick="checkinNew()">Schedule</button>` }) + `<div class="cols cols-65"><div class="stack">
    ${card("Coming up", up.map((c) => listRow({ t: `${c.kind}: ${names(c)}`, s: `${rel(c.at)}, ${c.time}`, go: `checkinModal('${c.id}')` })).join(""), { raw: true })}${card("Notes", past.map((c) => listRow({ t: `${c.kind}: ${names(c)}`, s: `${fmt(c.at, "short")} · ${c.note}`, go: `checkinModal('${c.id}')` })).join(""), { raw: true })}</div>
    ${card("No check-in lately", none.map((m) => listRow({ t: m.name, s: "Nothing since October 4", end: `<button class="btn sm" onclick="event.stopPropagation();checkinNew('${m.id}')">Schedule</button>` })).join("") || emptyState("tick", "Everyone has one", ""), { raw: true })}</div>`;
};
function checkinModal(id) {
  const c = CHECKINS.find((x) => x.id === id), mgr = state.role === "manager", last = CHECKINS.filter((x) => x.done && x.with.some((m) => c.with.includes(m)) && x.with.length < 5 && x.id !== id && (mgr || x.with.includes(me().id))).sort((a, b) => b.at - a.at)[0];
  sheet(c.kind, `<p class="small muted">${fmt(c.at)}, ${c.time}</p>${last ? `<div class="note"><b>Last time, ${fmt(last.at, "short")}</b><p>${esc(last.note)}</p></div>` : ""}${mgr ? `<textarea class="inp" id="ci-n" aria-label="Notes" placeholder="Notes the mentor can see">${esc(c.note)}</textarea>` : c.note ? `<p>${esc(c.note)}</p>` : ""}`, mgr ? `<button class="btn pri" onclick="saveCheckin('${id}')">Save notes</button>` : "");
}
function saveCheckin(id) {
  const c = CHECKINS.find((x) => x.id === id);
  c.note = val("ci-n"); c.done = true; if (c.at > TODAY) c.at = TODAY;
  if (c.with.includes("u1") && c.with.length === 1) MONTHLY.meet = true;
  closeModal(); render(); toast("Saved. The mentor can see these notes.");
}
function checkinNew(mid) {
  sheet("Schedule a check-in", field("Type", `<select class="inp" id="ck-k">${options(["One-on-one", "Group check-in", "All-mentor meeting", "Semester celebration"].map((x) => [x, x]))}</select>`) + field("Mentor", `<select class="inp" id="ck-m">${options(MENTORS.map((m) => [m.id, m.name]), mid)}</select>`, "Group types invite all active mentors in this prototype.") + field("Date", `<input class="inp" type="date" id="ck-d" value="2027-10-20"/>`, "", "ck-d") + field("Time", `<select class="inp" id="ck-t">${options(["10:00 AM", "12:00 PM", "1:00 PM", "5:30 PM"].map((x) => [x, x]))}</select>`), `<button class="btn pri" onclick="addCheckin()">Send invitation</button>`);
}
function addCheckin() {
  if (!val("ck-d")) return fail("ck-d", "Pick a date.");
  const kind = val("ck-k");
  CHECKINS.push({ id: "k" + (CHECKINS.length + 1), kind, with: kind === "One-on-one" ? [val("ck-m")] : activeMentors().map((m) => m.id), at: fromIso(val("ck-d")), time: val("ck-t"), done: false, note: "" });
  closeModal(); render(); toast("Invitation sent by email and text");
}

/* ================= Stipends, closeout, announcements, updates, support ================= */
SCREENS.stipends = () => {
  const nat = state.role === "national", rows = activeMentors().map(stipendRow).filter((r) => r.all), ok = rows.filter((r) => r.ok), appr = rows.filter((r) => stipendApproved[r.m.id]);
  return head({ title: "September stipends", sub: `${ok.length} of ${rows.length} mentors have every report in${nat ? " · Phoenix metro shown" : ""}`, tools: (has("billpay") ? `<button class="btn pri" ${appr.length ? "" : "disabled"} onclick="toast('${plural(appr.length, "stipend")} sent to Bill.com')">Send ${appr.length} to Bill.com</button>${newTag("billpay")}` : `<button class="btn" ${appr.length ? "" : "disabled"} onclick="exportStipends()">${ic("down")} Export ${appr.length} for Bill.com</button>`) + (nat ? "" : `<button class="btn ${has("billpay") ? "" : "pri"}" onclick="activeMentors().map(stipendRow).filter(r=>r.all&&r.ok).forEach(r=>stipendApproved[r.m.id]=true);render();toast('All complete mentors approved')">Approve all complete</button>`) }) +
    card("", table(["Mentor", "September reports", "Stipend", "Status"], rows.map((r) => `<tr><td class="t1">${esc(r.m.name)}</td><td>${r.inn} of ${r.all}</td><td class="n">$${STIPEND}</td><td>${stipendApproved[r.m.id] ? chip("Approved", "ok") : r.ok ? (nat ? chip("Waiting for manager") : `<button class="btn sm" onclick="stipendApproved['${r.m.id}']=true;render()">Approve</button>`) : `<span class="row">${chip(`${plural(r.all - r.inn, "report")} missing`, "crit")}${nat ? "" : `<button class="btn sm" onclick="stipendApproved['${r.m.id}']=true;render();toast('Approved with a missing report. This is noted in the record.')">Approve anyway</button>`}</span>`}</td></tr>`)), { raw: true }) + `<p class="tiny muted mt">The $${STIPEND} amount is a placeholder.</p>`;
};
const exportStipends = () => downloadCSV("stipends-september", [["Mentor", "Email", "Amount"], ...activeMentors().filter((m) => stipendApproved[m.id]).map((m) => [m.name, m.email, STIPEND])]);
SCREENS.closeout = () => {
  const steps = ["Final course", "Feedback form", "Supplies returned", "Accounts closed"];
  return head({ title: "End-of-year closeout", tag: newTag("closeout"), sub: "Opens in May 2028. Shown now with sample progress." }) + card("", table(["Mentor", ...steps, ""], activeMentors().map((m) => { const c = (CLOSEOUT[m.id] = CLOSEOUT[m.id] || [0, 0, 0, 0]); return `<tr><td class="t1">${esc(m.name)}</td>${steps.map((s, i) => `<td><button class="mk ${c[i] ? "ok" : "none"}" aria-label="${s}: ${c[i] ? "done" : "not done"}" onclick="closeStep('${m.id}',${i})">${c[i] ? "✓" : ""}</button></td>`).join("")}<td class="act">${c.every(Boolean) ? chip("Closed out", "ok") : ""}</td></tr>`; })), { raw: true });
};
function closeStep(mid, i) { const c = CLOSEOUT[mid]; if (i === 3 && !c[3] && !c.slice(0, 3).every(Boolean)) return toast("Finish the first three steps before closing accounts"); c[i] = c[i] ? 0 : 1; render(); }
function announceModal() {
  const nat = state.role === "national";
  sheet("Send an announcement", field("To", `<select class="inp" id="an-to">${options((nat ? ["All mentors", "All program managers", ...REGIONS.map((r) => r.n + " mentors")] : ["Phoenix metro mentors", "University partner mentors"]).map((x) => [x, x]))}</select>`) + field("Title", `<input class="inp" id="an-t"/>`, "", "an-t") + field("Message", `<textarea class="inp" id="an-b"></textarea>`, "", "an-b") + `<div class="row"><label class="check"><input type="checkbox" id="an-x" checked/><span>Text</span></label><label class="check"><input type="checkbox" id="an-e" checked/><span>Email</span></label>${has("apps") ? `<label class="check"><input type="checkbox" checked/><span>Push</span></label>` : ""}</div><p class="tiny muted">It also shows in the platform.</p>`, `<button class="btn pri" onclick="sendAnnounce()">Send</button>`);
}
function sendAnnounce() {
  if (!val("an-t")) return fail("an-t", "Add a title.");
  if (!val("an-b")) return fail("an-b", "Write a message.");
  const via = [$("an-x").checked && "Text", $("an-e").checked && "Email"].filter(Boolean);
  ANNOUNCE.unshift({ id: "n" + (ANNOUNCE.length + 1), by: me().id, to: val("an-to"), t: val("an-t"), b: val("an-b"), at: TODAY, via: via.length ? via : ["Platform only"] });
  closeModal(); render(); toast(`Sent to ${val("an-to") || "mentors"}`);
}
SCREENS.updates = () => {
  if (isMentorView()) {
    const l = UPDATES.filter((u) => u.ppl.includes(me().id));
    return head({ title: "Updates", tag: newTag("updates"), sub: "New policies, refreshers and changes. They stay here after you read them." }) + `<div class="stack">${l.map((u) => card(u.t, `<p>${esc(u.b)}</p><div class="spread"><span class="small muted">${esc(u.kind)} · ${fmt(u.at, "short")}</span>${u.read.includes(me().id) ? chip("Read", "ok") : `<button class="btn pri" onclick="UPDATES.find(x=>x.id==='${u.id}').read.push('${me().id}');render();toast('Marked as read')">I've read this</button>`}</div>`)).join("") || card("", emptyState("bell", "No updates", ""), { raw: true })}</div>`;
  }
  return head({ title: "Required updates", tag: newTag("updates"), sub: "Who has read what.", tools: `<button class="btn pri" onclick="updateModal()">Push an update</button>` }) + `<div class="stack">${UPDATES.map((u) => { const rd = u.ppl.filter((m) => u.read.includes(m)), no = u.ppl.filter((m) => !u.read.includes(m)); return card(u.t, `<div class="spread small"><span class="muted">${esc(u.kind)} · ${esc(u.to)} · ${fmt(u.at, "short")}</span><b>${rd.length} of ${u.ppl.length} read</b></div>${progress(rd.length, u.ppl.length)}${no.length ? `<div class="spread mt"><span class="small">Not yet: ${no.map((m) => esc(person(m).name)).join(", ")}</span><button class="btn sm" onclick="toast('Reminder sent to ${plural(no.length, "mentor")}')">Remind them</button></div>` : ""}`); }).join("")}${state.role === "national" ? `<p class="tiny muted">Names shown are the Phoenix metro sample.</p>` : ""}</div>`;
};
function updateModal() {
  sheet("Push an update", field("Title", `<input class="inp" id="up-t"/>`, "", "up-t") + field("Type", `<select class="inp" id="up-k">${options(["Policy, 1 page", "How-to, 2 min video", "Refresher training", "Reminder"].map((x) => [x, x]))}</select>`) + field("Send to", `<select class="inp" id="up-g">${options(["All mentors", "University partners", "New mentors"].map((x) => [x, x]))}</select>`) + field("What changed?", `<textarea class="inp" id="up-b"></textarea>`, "", "up-b") + `<label class="check"><input type="checkbox" id="up-r" checked/><span>Required, so track who has read it</span></label>`, `<button class="btn pri" onclick="sendUpdate()">Send and add to library</button>`);
}
function sendUpdate() {
  if (!val("up-t")) return fail("up-t", "Add a title.");
  if (!val("up-b")) return fail("up-b", "Say what changed.");
  const g = val("up-g"), ppl = MENTORS.filter((m) => (g === "University partners" ? m.uni : g === "New mentors" ? !m.active : true)).map((m) => m.id);
  UPDATES.unshift({ id: "p" + (UPDATES.length + 1), t: val("up-t"), kind: val("up-k"), to: g, ppl, req: $("up-r").checked, at: TODAY, read: [], b: val("up-b") });
  closeModal(); render(); toast(`Sent to ${plural(ppl.length, "mentor")}`);
}
SCREENS.support = () => {
  const m = isMentorView(), l = TICKETS.filter((t) => !m || t.by === me().id);
  return head({ title: "Support", tag: newTag("support"), sub: m ? "Ask staff a question and see where it stands." : "Questions from mentors.", tools: m ? `<button class="btn pri" onclick="ticketModal()">Ask a question</button>` : "" }) + card("", l.map((t) => listRow({ t: t.t, s: `${m ? "" : person(t.by).name + " · "}${t.team} · ${fmt(t.at, "short")}`, end: chip(t.st, t.st === "Answered" ? "ok" : t.st === "New" ? "warn" : "info"), go: `ticketView('${t.id}')` })).join("") || emptyState("inbox", "No questions yet", ""), { raw: true });
};
function ticketModal() { sheet("Ask a question", field("Your question", `<textarea class="inp" id="tk-t"></textarea>`, "", "tk-t") + field("About", `<select class="inp" id="tk-g">${options(["IT", "Mentor experience", "Payment", "Curriculum"].map((x) => [x, x]))}</select>`), `<button class="btn pri" onclick="if(!val('tk-t'))return fail('tk-t','Write your question.');TICKETS.unshift({id:'q'+(TICKETS.length+1),by:me().id,t:val('tk-t'),team:val('tk-g'),st:'New',at:TODAY,log:[]});closeModal();render();toast('Sent')">Send</button>`); }
function ticketView(id) { const t = TICKETS.find((x) => x.id === id), m = isMentorView(); sheet(t.t, `${t.log.map((x) => `<div class="note"><p>${esc(x)}</p></div>`).join("") || `<p class="small muted">No answer yet.</p>`}${m ? "" : field("Answer", `<textarea class="inp" id="tk-a"></textarea>`, "", "tk-a")}`, m ? "" : `<button class="btn pri" onclick="const a=val('tk-a');if(!a)return fail('tk-a','Write an answer.');const t=TICKETS.find(x=>x.id==='${id}');t.log.push(a);t.st='Answered';closeModal();render();toast('Answer sent')">Send answer</button>`); }
