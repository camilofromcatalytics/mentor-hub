/* ================= Onboarding (mentor and manager share the items) ================= */
const ST = { todo: ["To do", "warn"], wait: ["In progress", "info"], check: ["Waiting for manager", "info"], done: ["Done", "ok"] };
const itemIcon = (st) => `<span class="ci ${st}">${st === "done" ? ic("tick") : st === "todo" ? "" : ic("clock")}</span>`;
SCREENS.checklist = () => {
  const mid = me().id, m = me(), list = checklist(mid), done = list.filter((i) => i.st === "done").length, sch = schoolsOf(mid);
  const next = list.find((i) => i.st === "todo");
  const s = sch[0];
  return head({ title: done === list.length ? "You're ready" : `Welcome, ${first(mid)}`, sub: done === list.length ? "Every step is done. Your manager will confirm your start date." : `${done} of ${list.length} steps done before you start at a school.`, tools: `<button class="btn" onclick="go('offer')">Your offer package</button>` }) +
    `<div class="cols cols-65"><div class="stack">
      <div class="card nextup"><div class="card-b">${progress(done, list.length)}${next ? `<div class="spread wrap"><div><span class="eyebrow">Do this next</span><h2>${esc(next.n)}</h2></div><button class="btn pri lg" onclick="itemModal('${mid}','${next.k}')">Show me how</button></div>` : `<h2>Nothing left for you to do</h2>`}</div></div>
      ${GROUPS.map((g) => {
        const items = list.filter((i) => i.g === g);
        if (!items.length) return card(g, `<p class="muted small">These steps appear once your manager places you at a school.</p>`);
        return card(g, items.map((i) => listRow({ t: i.n, s: i.req ? `Required by ${i.req.map((x) => x.name).join(" and ")}` : i.owner && i.st !== "done" ? `${i.owner} is working on this` : i.auto ? `Updates from ${DOC[i.src] || "Bill.com or Microsoft"}` : "", pre: itemIcon(i.st), end: i.st === "done" ? "" : chip(...ST[i.st]), go: `itemModal('${mid}','${i.k}')` })).join(""), { raw: true, tools: `<span class="tiny muted">${items.filter((i) => i.st === "done").length} of ${items.length}</span>` });
      }).join("")}
    </div><div class="stack">
      ${s ? card("Your school", `<div class="stack-s"><div><div class="lr-t">${esc(s.name)}</div><div class="small muted">${esc(s.city)} · ${s.days.map((x) => DOW[x]).join(" and ")}, ${s.time}</div></div>${kv("School contact", `${esc(s.contact[0])}, ${esc(s.contact[1])}`)}${kv("Parking and entry", esc(s.park))}${kv("What this district requires", s.reqs.map((r) => chip(REQS[r].n)).join(" "))}</div>`)
        : card("Your school", `<p class="small muted">Not matched yet. Dana will match you using your availability, distance and how you get around. If the district has extra requirements, they'll show up in your list.</p>`)}
      ${card("Your dates", `<div class="stack-s">${kv("Finish online modules by", fmt(d(2027, 10, 22)))}${kv("In-person training", has("inperson") ? "" : `${fmt(d(2027, 10, 23))}, 9:00 AM`)}${has("inperson") ? pollCard(mid) : ""}</div>`)}
      ${has("firstmonth") ? card("Your first 30 days", `<div class="timeline">${[["Week 1", "Dana leads with you"], ["Week 2", "You lead, Dana watches"], ["Week 3", "First session on your own, call after"], ["Week 4", "Review together"]].map(([a, b]) => `<div class="tl pend"><span class="pt"></span><div><b>${a}</b><div class="small muted">${b}</div></div></div>`).join("")}</div>`, { tag: newTag("firstmonth") }) : ""}
      ${card("Stuck on something?", `<p class="small muted">Dana Whitaker is your program manager.</p><button class="btn" onclick="go('messages')">Message Dana</button>`)}
    </div></div>`;
};
const POLL = [["Sat, Oct 23, 9:00 AM", 5], ["Sat, Oct 30, 9:00 AM", 3], ["Tue, Oct 26, 5:30 PM", 6]];
const pollCard = (mid) => `<div class="small"><b>Which dates work?</b>${newTag("inperson")}${POLL.map(([t, n], i) => `<label class="check"><input type="checkbox" ${(state.poll || {})[i] ? "checked" : ""} onchange="(state.poll=state.poll||{})[${i}]=this.checked;render()"/><span>${t} <span class="muted">· ${n + ((state.poll || {})[i] ? 1 : 0)} can make it</span></span></label>`).join("")}<div class="muted tiny">Phoenix College, Room 110. Kits are handed out here.</div></div>`;

function itemModal(mid, k) {
  const i = checklist(mid).find((x) => x.k === k), mgr = state.role === "manager", m = person(mid);
  let foot = "";
  if (mgr) {
    if (i.st === "done") foot = i.auto || m.active ? "" : `<button class="btn" onclick="doItem('${mid}','${k}','todo')">Reopen</button>`;
    else if (k === "lms") foot = `<button class="btn pri" onclick="nudge('${mid}','Reminder: finish your online modules by October 22.')">Send a reminder</button>`;
    else if (!(i.k === "age21")) foot = `<button class="btn" onclick="nudge('${mid}','Reminder: ${esc(i.n).replace(/'/g, "")}')">Send a reminder</button><button class="btn pri" onclick="doItem('${mid}','${k}','done')">Check it off</button>`;
  } else if (i.st === "todo") {
    foot = k === "lms" ? `<button class="btn pri" onclick="closeModal();go('training')">Open training</button>`
      : k === "access" ? `<button class="btn pri" onclick="confirmAccess('${mid}')">Everything opens</button>`
      : i.k === "age21" ? "" : `<button class="btn pri" onclick="doItem('${mid}','${k}','${i.src === "docusign" || i.src === "here" ? "done" : i.req && k === "fp" ? "wait" : "check"}')">${esc(i.act)}</button>`;
  } else if (i.st === "wait" && i.req) foot = `<button class="btn pri" onclick="doItem('${mid}','${k}','check')">I have it</button>`;
  const who = i.auto ? `Checks itself off from ${DOC[i.src] || (k === "age21" ? "the mentor's profile" : k === "bill" ? "Bill.com" : "Microsoft")}.` : i.src === "here" ? "Finished in this platform." : "Your manager checks this off.";
  const extra = k === "access" && !mgr && i.st === "todo" ? `<div class="stack-xs">${["Bill.com", "Microsoft", "LearnUpon", "Mentor HQ", "Curriculum Hub"].map((n) => `<label class="check"><input type="checkbox" class="acc"/><span>${n} opens</span></label>`).join("")}<div class="field-err" id="acc-err"></div></div>` : "";
  sheet(i.n, `<div class="row">${chip(...(mgr && i.st === "check" ? ["Needs your check", "warn"] : ST[i.st]))}${i.req ? chip(`Required by ${i.req[0].dist}`) : ""}</div><ol class="how">${i.how.map((h) => `<li>${esc(h)}</li>`).join("")}</ol>${extra}<p class="tiny muted">${mgr && !i.auto && i.src !== "here" ? "You check this off by hand." : who}</p>`, foot);
}
function confirmAccess(mid) {
  if (![...document.querySelectorAll(".acc")].every((x) => x.checked)) { $("acc-err").textContent = "Check all five first. If one doesn't open, message your manager."; return; }
  doItem(mid, "access", "done");
}
function doItem(mid, k, st) {
  setItem(mid, k, st);
  closeModal();
  render();
  toast(st === "done" ? "Checked off" : st === "check" ? "Sent to Dana to confirm" : st === "wait" ? "Marked as in progress" : "Reopened");
}
const nudge = (mid, msg) => { closeModal(); toast(`Texted ${first(mid)}: ${msg}`); };

SCREENS.offer = () => {
  const mgr = state.role === "manager";
  return head({ title: "Offer package", back: mgr ? ["pipeline", "Onboarding"] : ["checklist", "Get started"], sub: mgr ? "What a mentor receives when you send an offer." : "Everything you signed, in one place." }) +
    `<div class="cols cols-65"><div class="stack">
    ${card("Your offer from HealthCorps", `<p>Hi Jordan,</p><p>We'd love you to join HealthCorps as a mentor in the Phoenix area for the 2027-28 school year. Read the three documents below, then register to get started.</p><button class="btn pri lg" onclick="registerModal()">Register</button>`)}
    ${card("Documents", [["Mentorship letter", "Your role, dates and stipend"], ["Job description: Phoenix, Arizona", "Specific to this region"], ["Mentor agreement", "Prepared for Jordan Ellis, signed in DocuSign"]].map(([t, s]) => listRow({ t, s, pre: ic("file"), go: `sheet('${t}','<p>The full document opens here. Sample text is left out of the prototype.</p>')` })).join(""), { raw: true })}
    </div><div class="stack">${card("What happens next", `<ol class="how"><li>Registering creates your account.</li><li>Your checklist opens, with instructions for every step.</li><li>Your manager matches you with a school.</li><li>Anything that school's district requires is added to your list.</li></ol>`)}</div></div>`;
};
function registerModal() {
  sheet("Register", field("Full name", `<input class="inp" id="rg-n" value="Jordan Ellis"/>`, "", "rg-n") + field("Mobile number", `<input class="inp" id="rg-p" value="(602) 555-0111"/>`, "Reminders come by text.", "rg-p") + `<label class="check"><input type="checkbox" checked/><span>Send me reminders by text</span></label>`, `<button class="btn pri" onclick="if(!val('rg-n'))return fail('rg-n','Enter your name.');closeModal();toast('Account created. Your checklist is ready.');${state.role === "manager" ? "" : "go('checklist')"}">Create my account</button>`);
}

/* ================= Mentor home ================= */
SCREENS.home = () => {
  const mid = me().id, tasks = tasksFor(mid), now = tasks.filter((t) => t.now), up = upcoming(mid), next = up[0], s = next && school(next.school), a = next && activity(next.acts[0]);
  const monthly = [["guide", "Review October's guide", "go('guide',{id:'oct'})"], ["video", "Watch October's overview video", "playVideo('v1')"], ["supplies", "Request supplies", "go('supplies')"], ["meet", "Meet with Dana (Friday, 10:00 AM)", "checkinModal('k1')"]];
  const news = has("updates") ? UPDATES.map((u) => ({ t: u.t, at: u.at })) : [];
  return head({ title: now.length ? `${plural(now.length, "thing")} due, Maya` : "All caught up, Maya", sub: `${fmt(TODAY)} · ${next && rel(next.date) === "Today" ? "you have a session today" : "no session today"}` }) +
    (now.length ? `<div class="stack-s due">${now.map((t) => `<button class="duerow ${t.st.tone}" onclick="${t.go}"><div class="grow"><b>${esc(t.t)}</b><span>${esc(t.s)}</span></div>${chip(t.st.label, t.st.tone)}${ic("chev", "chev")}</button>`).join("")}</div>` : "") +
    `<div class="cols cols-65"><div class="stack">
    ${next ? `<div class="hero"><div class="hero-b"><div><div class="hero-when"><span class="rel">${rel(next.date)}</span><span class="abs">${s.time}</span></div><h2>${esc(s.name)}</h2><div class="loc">${ic("pin", "ext")} ${esc(s.room)}</div><div class="lesson"><span class="eyebrow">${esc(next.title)}</span>${next.acts.map((id) => `<button class="linkrow" onclick="go('activity',{id:'${id}'})">${esc(activity(id).t)} <span class="muted">· ${activity(id).mins} min</span>${ic("chev", "chev")}</button>`).join("")}</div></div>
      <div class="hero-side">${kv("Parking and entry", esc(s.park))}${kv("School contact", `${esc(s.contact[0])}<div class="small muted">${s.contact[2]}</div>`)}${kv("Bring", next.acts.flatMap((id) => activity(id).sup).map((x) => esc(x[0])).join(", ") || "Nothing needed")}</div></div>
      <div class="hero-foot"><span class="small muted">We'll text you the report link when it ends.</span><span class="grow"></span><button class="btn" onclick="go('session',{id:'${next.id}'})">Session details</button><button class="btn pri" onclick="go('report',{id:'${next.id}'})">Report this session</button></div></div>` : ""}
    ${card("Coming up", up.slice(1, 5).map((x) => listRow({ t: school(x.school).name, s: `${rel(x.date)}, ${school(x.school).time} · ${x.title}`, go: `go('session',{id:'${x.id}'})` })).join(""), { raw: true, tools: `<button class="btn sm" onclick="go('calendar')">Calendar</button>` })}
    </div><div class="stack">
    ${card("This month", `${progress(monthly.filter((x) => MONTHLY[x[0]]).length, 4)}<div class="stack-xs mt">${monthly.map(([k, t, g]) => `<div class="taskrow"><label class="check"><input type="checkbox" aria-label="${t}" ${MONTHLY[k] ? "checked" : ""} onchange="MONTHLY['${k}']=this.checked;render()"/></label><button class="linkrow ${MONTHLY[k] ? "struck" : ""}" onclick="${g}">${t}</button></div>`).join("")}</div>`)}
    ${tasks.some((t) => !t.now) ? card("Not urgent", tasks.filter((t) => !t.now).map((t) => listRow({ t: t.t, s: t.s, end: chip(t.st.label), go: t.go })).join(""), { raw: true, tag: newTag("selfavail") }) : ""}
    ${card("From HealthCorps", ANNOUNCE.map((n) => listRow({ t: n.t, s: `${person(n.by).name} · ${fmt(n.at, "short")}`, go: `readNews('${n.id}')` })).join(""), { raw: true })}
    ${has("community") ? card("From other mentors", POSTS.slice(0, 1).map((p) => `<p class="small">"${esc(p.t)}"</p><p class="tiny muted">${esc(p.by)}, ${esc(p.where)}</p>`).join("") + `<button class="btn sm" onclick="go('community')">See more</button>`, { tag: newTag("community") }) : ""}
    </div></div>`;
};
function readNews(id) { const n = ANNOUNCE.find((x) => x.id === id); sheet(n.t, `<p>${esc(n.b)}</p><p class="tiny muted">From ${esc(person(n.by).name)} to ${esc(n.to)}, ${fmt(n.at, "short")}. Also sent by ${n.via.join(" and ").toLowerCase()}.</p>`); }

/* ================= Calendar ================= */
SCREENS.calendar = () => {
  const mgr = state.role === "manager", mo = state.calMonth || 9, mode = state.calMode || (window.innerWidth < 760 ? "list" : "month");
  const mine = SESSIONS.filter((x) => (mgr ? true : school(x.school).mentors.includes(me().id)) && x.date.getMonth() === mo).sort((a, b) => a.date - b.date);
  const live = mine.filter((x) => reportState(x).k !== "closed");
  const go1 = (x) => `go('session',{id:'${x.id}'})`;
  const start = addDays(d(2027, mo + 1, 1), -d(2027, mo + 1, 1).getDay());
  const visitsOn = (dt) => (mgr ? VISITS.filter((v) => +v.at === +dt) : []);
  const grid = `<div class="tw"><div class="cal">${DOW.map((x) => `<div class="dow">${x}</div>`).join("")}${Array.from({ length: 42 }, (_, i) => addDays(start, i)).filter((dt, i) => addDays(start, i - (i % 7)) <= d(2027, mo + 1, 30)).map((dt) => {
    const ev = mine.filter((x) => +x.date === +dt), cap = mgr ? 3 : 4;
    return `<div class="day ${dt.getMonth() === mo ? "" : "out"} ${+dt === +TODAY ? "today" : ""}"><div class="dn">${dt.getDate()}</div>${visitsOn(dt).map((v) => `<button class="evt visit" onclick="go('visits')">Visit: ${esc(school(v.school).name)}</button>`).join("")}${ev.slice(0, cap).map((x) => { const r = reportState(x); return `<button class="evt ${{ ok: "ok", lateok: "ok", warn: "warn", crit: "crit", mute: "off" }[r.tone] || ""}" onclick="${go1(x)}">${r.k === "closed" ? "Closed: " : ""}${esc(school(x.school).name)}</button>`; }).join("")}${ev.length > cap ? `<span class="tiny muted">${ev.length - cap} more</span>` : ""}</div>`;
  }).join("")}</div></div>`;
  const list = card("", mine.map((x) => { const r = reportState(x); return listRow({ t: school(x.school).name, s: `${rel(x.date)}, ${school(x.school).time} · ${x.title}${mgr ? ` · ${person(x.lead).name}` : ""}`, end: chip(r.label, r.tone), go: go1(x) }); }).join("") || emptyState("cal", "No sessions this month", ""), { raw: true });
  return head({ title: "Calendar", sub: `${plural(live.length, "session")} in ${MON[mo]}${mgr ? " across your schools" : ""}${mine.length - live.length ? `, ${mine.length - live.length} cancelled by closures` : ""}`, tools: `${mgr ? `<button class="btn" onclick="closureModal()">Add a closure</button>` : ""}<button class="btn" onclick="syncModal()">Add to my calendar</button>` }) +
    `<div class="row toolbar">${segs([[8, "Sep"], [9, "Oct"], [10, "Nov"]], mo, "setCalMonth")}<span class="grow"></span>${segs([["month", "Month"], ["list", "List"]], mode, "setCalMode")}</div>${mode === "month" ? grid : list}`;
};
const setCalMonth = (m) => { state.calMonth = m; render(); };
const setCalMode = (m) => { state.calMode = m; render(); };
function syncModal() {
  sheet("Add to my calendar", `<p>Your sessions show up next to your classes and work.</p>${["Google Calendar", "Outlook"].map((n) => listRow({ t: n, s: has("twoway") ? "Changes sync both ways" : "Updates on its own when your schedule changes", go: `closeModal();toast('${n} connected')` })).join("")}<p class="tiny muted">${has("twoway") ? "Reschedule in either place and both update." : "This is one-way: changes made in your own calendar don't come back here."}</p>`);
}
function closureModal() {
  sheet("Add a closure or half day", field("School or district", `<select class="inp" id="cl-s">${options([...Object.keys(DISTRICTS).map((x) => [x, "All of " + x]), ...SCHOOLS.map((s) => [s.id, s.name])])}</select>`) + field("Date", `<input class="inp" type="date" id="cl-d" value="2027-10-20"/>`, "", "cl-d") + field("Reason", `<input class="inp" id="cl-r" value="Half day"/>`, "", "cl-r"), `<button class="btn pri" onclick="saveClosure()">Cancel sessions and tell mentors</button>`);
}
function saveClosure() {
  if (!val("cl-d")) return fail("cl-d", "Pick a date.");
  const dt = fromIso(val("cl-d")), c = { id: "x" + (CLOSURES.length + 1), from: dt, to: dt, scope: val("cl-s"), why: val("cl-r") || "Closed" };
  CLOSURES.push(c);
  const hit = SESSIONS.filter((x) => +x.date === +dt && closureFor(school(x.school), dt) === c);
  closeModal(); render();
  toast(hit.length ? `${plural(hit.length, "session")} cancelled. Mentors and school contacts were told.` : "Closure saved. No sessions that day.");
}

SCREENS.session = ({ id }) => {
  const x = sessionOf(id);
  if (!x) return head({ title: "Session not found", back: ["calendar", "Calendar"] });
  const s = school(x.school), r = reportState(x), mgr = state.role === "manager", sup = x.acts.flatMap((a) => activity(a).sup);
  const isMine = s.mentors.includes(me().id), future = x.date >= TODAY && r.k !== "closed";
  return head({ title: s.name, back: ["calendar", "Calendar"], sub: `${rel(x.date)}, ${s.time}`, tools: (isMine && x.lead === me().id && !["upcoming", "closed"].includes(r.k) && !x.sent ? `<button class="btn pri" onclick="go('report',{id:'${id}'})">Report this session</button>` : "") + (isMine && future ? `<button class="btn" onclick="cantModal('${id}')">I can't make it</button>` : "") }) +
    `<div class="cols cols-65"><div class="stack">
    ${r.k === "closed" ? `<div class="alert"><div class="txt"><b>School closed: ${esc(r.label)}.</b> This session is cancelled and needs no report.</div></div>` : ""}
    ${card(x.title, x.acts.map((a) => listRow({ t: activity(a).t, s: `${activity(a).mins} min · ${activity(a).line}`, go: `go('activity',{id:'${a}'})` })).join(""), { raw: true })}
    ${card("Materials", sup.length ? `<ul class="plain">${sup.map((i) => `<li>${i[1]} × ${esc(i[0])}</li>`).join("")}</ul>` : `<p class="muted small">Nothing to bring for this one.</p>`, { tools: sup.length && !mgr ? `<button class="btn sm" onclick="supplyModal('${x.acts.find((a) => activity(a).sup.length)}','${s.id}')">Request supplies</button>` : "" })}
    ${x.sent ? card("Report", `<div class="stack-s"><div class="row">${chip(r.label, r.tone)}<span class="small muted">Sent ${fmt(x.sent)}</span></div>${kv("Students", x.att)}${kv("Highlight", esc(x.high || "None"))}${kv("Photos", x.photos || "None")}${x.types && x.types.length ? kv("Also included", x.types.map((k) => esc(ACT_TYPES.find((t) => t.k === k).n)).join(", ")) : ""}</div>`) : ""}
    </div><div class="stack">${card("Getting there", `<div class="stack-s">${kv("Room", esc(s.room))}${kv("Parking and entry", esc(s.park))}${kv("School contact", `${esc(s.contact[0])}, ${esc(s.contact[1])}<div class="small muted">${s.contact[2]}</div>`)}</div>`)}
    ${card("Who's coming", s.mentors.map((m) => listRow({ t: person(m).name, pre: `<span class="av">${initials(person(m).name)}</span>`, s: s.lead === m ? "Lead" : s.fallback === m ? "Fallback" : "Mentor" })).join(""), { raw: true })}
    ${future ? card("Invitations sent", `<p class="small muted">${s.mentors.map((m) => esc(person(m).name)).join(", ")}, ${esc(s.contact[0])} and Dana Whitaker.</p>`) : ""}</div></div>`;
};
function cantModal(id) {
  const x = sessionOf(id), s = school(x.school), co = s.mentors.filter((m) => m !== me().id);
  const free = MENTORS.filter((m) => m.active && !s.mentors.includes(m.id) && !placementCheck(m.id, s.id).missingDays.length && !placementCheck(m.id, s.id).todo.length && !placementCheck(m.id, s.id).blocked);
  sheet("I can't make it", field("What happened?", `<textarea class="inp" id="cm-r" placeholder="Optional. Only Dana sees this."></textarea>`) + `<p class="small muted">${co.length ? `${co.map((m) => esc(person(m).name)).join(" and ")} is also at this club and will be told.` : "You're the only mentor here, so Dana will need to find cover."}</p>` + (has("subs") ? `<div><h3>Free and cleared for this school${newTag("subs")}</h3>${free.slice(0, 4).map((m) => `<label class="check mt"><input type="radio" name="sub"/><span>${esc(m.name)}, ${esc(m.base)}</span></label>`).join("") || `<p class="small muted">Nobody is free that day.</p>`}</div>` : ""), `<button class="btn pri" onclick="closeModal();toast('Dana and the school have been told')">Tell Dana</button>`);
}

/* ================= Session reports ================= */
SCREENS.reports = () => {
  const mid = me().id, due = dueReports(mid).filter((x) => reportState(x).k !== "today"), today = dueReports(mid).filter((x) => reportState(x).k === "today");
  const sent = ledBy(mid).filter((x) => x.sent).reverse(), on = sent.filter((x) => reportState(x).k === "ontime").length;
  const all = [...due, ...today];
  return head({ title: "Session reports", sub: due.length ? `${plural(due.length, "report")} due` : "Nothing due", tools: all.length > 1 ? `<button class="btn" onclick="go('batch')">Do ${all.length} at once</button>` : "" }) +
    `<div class="stack">${all.length ? card("To send", all.map((x) => { const r = reportState(x); return listRow({ t: school(x.school).name, s: `${fmt(x.date)} · ${x.title}`, end: chip(r.k === "today" ? "After today's session" : r.label, r.tone), go: `go('report',{id:'${x.id}'})` }); }).join(""), { raw: true }) : ""}
    ${card("Sent", sent.map((x) => { const r = reportState(x); return listRow({ t: school(x.school).name, s: `${fmt(x.date)} · ${x.att} students`, end: chip(r.label, r.tone), go: `go('session',{id:'${x.id}'})` }); }).join(""), { raw: true, tools: `<span class="tiny muted">${on} of ${sent.length} on time</span>` })}</div>`;
};
const REP = (id) => (state.rep[id] = state.rep[id] || { att: "", did: "yes", acts: null, high: "", note: "", photos: 0, sheet: false, rel: false, types: [] });
/* What makes a highlight usable by the development team */
function qualityCheck(t) {
  const words = t.trim().split(/\s+/).filter(Boolean).length;
  return [["Includes a quote", /["\u201C\u201D].{3,}["\u201C\u201D]/.test(t)], ["Makes a clear point (12 words or more)", words >= 12]];
}
const qualityHtml = (t) => qualityCheck(t).map(([n, ok]) => `<span class="q ${ok ? "ok" : ""}">${ic(ok ? "tick" : "circle")}${n}</span>`).join("");
const typesFor = (s) => ACT_TYPES.filter((t) => t.states.includes(s.st));
SCREENS.report = ({ id }) => {
  const x = sessionOf(id);
  if (!x || x.lead !== me().id) return head({ title: "Report not found", back: ["reports", "Session reports"] });
  if (x.sent) return head({ title: "Report sent", back: ["reports", "Session reports"] }) + card("", `<p>Thanks. Dana can see it now.</p><button class="btn" onclick="go('session',{id:'${id}'})">See what you sent</button>`);
  const s = school(x.school), f = REP(id), set = (k) => `REP('${id}').${k}=this.value`;
  const types = typesFor(s);
  return head({ title: "Session report", back: ["reports", "Session reports"], sub: `${s.name} · ${fmt(x.date)}` }) + `<div class="repform stack">
    ${card("How many students came?", `<div class="countrow"><button class="btn lg" aria-label="One fewer" onclick="bumpAtt('${id}',-1)">−</button><input class="inp" id="rp-att" inputmode="numeric" aria-label="Students" value="${esc(f.att)}" placeholder="0" oninput="${set("att")};clearFail('rp-att')"/><button class="btn lg" aria-label="One more" onclick="bumpAtt('${id}',1)">+</button></div><div class="field-err" id="rp-att-err"></div>
      <button class="drop slim" onclick="REP('${id}').sheet=!REP('${id}').sheet;keepReport('${id}');render()">${ic(f.sheet ? "tick" : "camera")} ${f.sheet ? "Sign-in sheet added" : "Add a photo of the sign-in sheet"}</button>`)}
    ${card("Did you run the plan?", `<p class="small muted">${x.acts.map((a) => esc(activity(a).t)).join(" and ")}</p><div class="choice">${[["yes", "Yes"], ["changed", "Changed it"], ["no", "Something else"]].map(([k, l]) => `<button class="${f.did === k ? "on" : ""}" aria-pressed="${f.did === k}" onclick="REP('${id}').did='${k}';keepReport('${id}');render()">${l}</button>`).join("")}</div>
      ${types.length ? `<div class="mt"><span class="small muted">Anything else included?</span>${types.map((t) => `<label class="check mt-s"><input type="checkbox" ${f.types.includes(t.k) ? "checked" : ""} onchange="toggleType('${id}','${t.k}',this.checked)"/><span>${esc(t.n)} <span class="muted">· ${esc(t.d)}</span></span></label>`).join("")}</div>` : ""}`)}
    ${card("One moment worth sharing", `<textarea class="inp" id="rp-high" aria-label="Highlight" placeholder="What did a student say or do? What did it show you?" oninput="${set("high")};document.getElementById('rp-q').innerHTML=qualityHtml(this.value)">${esc(f.high)}</textarea><div class="qrow" id="rp-q">${qualityHtml(f.high)}</div><p class="tiny muted">Funders read these. Leave out students' names.</p>`)}
    ${card("Photos", `<button class="drop slim" onclick="REP('${id}').photos=Math.min(6,REP('${id}').photos+1);keepReport('${id}');render()">${ic("camera")} ${f.photos ? `${plural(f.photos, "photo")} added. Add another` : "Add photos"}</button>${f.photos ? `<label class="check mt"><input type="checkbox" id="rp-rel" ${f.rel ? "checked" : ""} onchange="REP('${id}').rel=this.checked;clearFail('rp-rel')"/><span>Everyone shown has a signed media release</span></label><div class="field-err" id="rp-rel-err"></div>` : ""}`)}
    ${has("surveys") ? card("Student survey", `<p class="small muted">Show this code at the end. Students answer three questions without giving a name.</p><div class="qr">${ic("grid")}<b>LMS-1013</b></div>`, { tag: newTag("surveys") }) : ""}
    ${card("Anything Dana should know?", `<textarea class="inp" aria-label="Note for your manager" placeholder="Optional. Only your manager sees this." oninput="${set("note")}">${esc(f.note)}</textarea>`)}
    <button class="btn pri lg wide" onclick="sendReport('${id}')">Send report</button><p class="tiny muted center">If a student told you something that worries you, call Dana now. Don't put it in this form.</p></div>`;
};
/* inputs write straight to state, so a re-render keeps what was typed */
const keepReport = (id) => { REP(id).att = val("rp-att"); };
function bumpAtt(id, n) { const f = REP(id); f.att = String(Math.max(0, (parseInt(f.att) || 0) + n)); $("rp-att").value = f.att; clearFail("rp-att"); }
function toggleType(id, k, on) { const f = REP(id); f.types = f.types.filter((x) => x !== k).concat(on ? k : []); }
const attProblem = (v) => (!/^\d+$/.test(String(v).trim()) ? "Enter how many students came, as a number." : +v > 200 ? "That looks too high. Check the number." : null);
function applyReport(id) {
  const x = sessionOf(id), f = REP(id);
  Object.assign(x, { sent: TODAY, att: +f.att, high: f.high, photos: f.photos, types: f.types, did: f.did, note: f.note });
  delete state.rep[id];
}
function sendReport(id, sure) {
  const f = REP(id), bad = attProblem(f.att);
  if (bad) return fail("rp-att", bad);
  if (f.photos && !f.rel) return fail("rp-rel", "Confirm the releases, or leave the photos out.");
  if (!sure && !qualityCheck(f.high).every((q) => q[1]))
    return sheet("Make it stronger?", `<p>${f.high.trim() ? "Your moment is missing something funders look for:" : "You haven't added a moment from the session."}</p><div class="qrow">${qualityHtml(f.high)}</div><p class="small muted">Example: "I didn't know my stomach hurting was stress," one student said. Three others said theirs did too.</p>`, `<button class="btn" onclick="closeModal();sendReport('${id}',true)">Send as is</button><button class="btn pri" onclick="closeModal();document.getElementById('rp-high').focus()">Add to it</button>`);
  applyReport(id);
  const r = reportState(sessionOf(id));
  go("reports");
  toast(r.k === "late" ? `Report sent, ${plural(r.days, "day")} late` : "Report sent. Thank you!");
}
SCREENS.batch = () => {
  const list = dueReports(me().id);
  if (!list.length) return head({ title: "Report several sessions", back: ["reports", "Session reports"] }) + card("", emptyState("tick", "Nothing due", ""), { raw: true });
  return head({ title: "Report several sessions", back: ["reports", "Session reports"], sub: "For catching up on a laptop. Rows left blank stay due.", tools: `<button class="btn pri" onclick="sendBatch()">Send filled rows</button>` }) +
    card("", `<div class="tw"><table class="t batch"><thead><tr><th>Session</th><th>Students</th><th>Ran the plan</th><th>One moment worth sharing</th></tr></thead><tbody>${list.map((x) => { const f = REP(x.id); return `<tr><td><div class="t1">${esc(school(x.school).name)}</div><div class="t2">${fmt(x.date)} · ${esc(x.title)}</div></td><td><input class="inp" id="b-${x.id}" style="width:76px" inputmode="numeric" aria-label="Students" value="${esc(f.att)}" oninput="REP('${x.id}').att=this.value;clearFail('b-${x.id}')"/><div class="field-err" id="b-${x.id}-err"></div></td><td><select class="inp" aria-label="Ran the plan" onchange="REP('${x.id}').did=this.value">${options([["yes", "Yes"], ["changed", "Changed it"], ["no", "Something else"]], f.did)}</select></td><td><textarea class="inp" aria-label="Highlight" style="min-height:52px;min-width:260px" oninput="REP('${x.id}').high=this.value">${esc(f.high)}</textarea></td></tr>`; }).join("")}</tbody></table></div>`, { raw: true });
};
function sendBatch() {
  const rows = dueReports(me().id).filter((x) => String(REP(x.id).att).trim() !== "");
  if (!rows.length) return toast("Fill in the number of students for at least one session");
  for (const x of rows) { const bad = attProblem(REP(x.id).att); if (bad) return fail("b-" + x.id, bad); }
  rows.forEach((x) => applyReport(x.id));
  go("reports");
  toast(`${plural(rows.length, "report")} sent`);
}

/* ================= Library ================= */
function searchLibrary(q) {
  const hit = (...t) => q.toLowerCase().split(/\s+/).every((w) => t.join(" ").toLowerCase().includes(w));
  const out = [];
  ACTIVITIES.forEach((a) => hit(a.t, a.line, a.steps.join(" "), a.alt, a.tags.join(" ")) && out.push({ kind: "Activity", t: a.t, s: a.line, go: `go('activity',{id:'${a.id}'})` }));
  MONTHS.forEach((m) => m.sessions.forEach((x) => hit(m.name, m.theme, x[0]) && out.push({ kind: "Guide", t: x[0], s: `${m.name}: ${m.theme}`, go: `go('guide',{id:'${m.id}'})` })));
  FAQS.forEach((f, i) => hit(f[0], f[1]) && out.push({ kind: "FAQ", t: f[0], s: f[1], go: `faqModal(${i})` }));
  VIDEOS.forEach((v) => {
    const line = has("transcripts") && v.lines.find((l) => hit(l[1]));
    if (line) out.push({ kind: "Video", t: v.t, s: `At ${line[0]}: "${line[1]}"`, go: `playVideo('${v.id}')` });
    else if (hit(v.t)) out.push({ kind: "Video", t: v.t, s: v.len, go: `playVideo('${v.id}')` });
  });
  if (has("updates")) UPDATES.forEach((u) => hit(u.t, u.b) && out.push({ kind: "Update", t: u.t, s: u.kind, go: "go('updates')" }));
  return out;
}
const TAGS = ["Indoors", "No supplies", "High energy", "Under 20 minutes"];
const libResults = () => {
  const q = (state.lib.q || "").trim(), tag = state.lib.tag;
  if (tag) { const l = ACTIVITIES.filter((a) => (tag === "Under 20 minutes" ? a.mins <= 20 : a.tags.includes(tag))); return card(`${tag}: ${plural(l.length, "activity", "activities")}`, l.map((a) => listRow({ t: a.t, s: `${a.mins} min · ${a.line}`, go: `go('activity',{id:'${a.id}'})` })).join(""), { raw: true }); }
  if (q) { const r = searchLibrary(q); return card(plural(r.length, "result"), r.map((x) => listRow({ t: x.t, s: x.s, pre: chip(x.kind), go: x.go })).join("") || emptyState("search", "Nothing found", "Try one word, or ask your manager."), { raw: true }); }
  return `<div class="cols cols-65"><div class="stack">${MONTHS.map((m) => card(`${m.name}: ${m.theme}`, m.ready ? m.sessions.map((x, i) => listRow({ t: `Session ${i + 1}: ${x[0]}`, s: x[1].map((a) => activity(a).t).join(", "), go: `go('guide',{id:'${m.id}'})` })).join("") : `<div class="card-b small muted">Published November 15.</div>`, { raw: true, tools: m.id === "oct" ? chip("This month", "info") : "" })).join("")}</div>
    <div class="stack">${card("Videos", VIDEOS.map((v) => listRow({ t: v.t, s: `${v.len}${has("transcripts") ? " · transcript" : ""}`, pre: ic("play"), go: `playVideo('${v.id}')` })).join(""), { raw: true, tag: newTag("transcripts") })}${card("Common questions", FAQS.map((f, i) => listRow({ t: f[0], go: `faqModal(${i})` })).join(""), { raw: true })}</div></div>`;
};
SCREENS.library = () => head({ title: "Library", sub: "Guides, activities, videos and answers.", tools: `${has("offline") && isMentorView() ? `<button class="btn" onclick="state.off=!state.off;render();toast(state.off?'October saved to this phone':'Removed from this phone')">${ic(state.off ? "tick" : "down")} ${state.off ? "October saved offline" : "Save October offline"}</button>${newTag("offline")}` : ""}${state.role === "national" ? `<button class="btn pri" onclick="addContentModal()">Add content</button>` : ""}` }) +
  `<div class="searchbar">${ic("search")}<input class="inp" type="search" aria-label="Search the library" placeholder="Search guides, activities and questions" value="${esc(state.lib.q || "")}" oninput="state.lib={q:this.value};document.getElementById('lib').innerHTML=libResults();document.querySelectorAll('.tagb').forEach(b=>b.classList.remove('on'))"/></div>
  <div class="row tagrow"><span class="small muted">Need something fast?</span>${TAGS.map((t) => `<button class="tagb ${state.lib.tag === t ? "on" : ""}" onclick="state.lib=state.lib.tag==='${t}'?{}:{tag:'${t}'};render()">${t}</button>`).join("")}</div><div id="lib">${libResults()}</div>`;
SCREENS.guide = ({ id }) => {
  const m = month(id) || month("oct"), vids = VIDEOS.filter((v) => v.m === m.id), all = [...new Set(m.sessions.flatMap((s) => s[1]))];
  return head({ title: `${m.name}: ${m.theme}`, back: ["library", "Library"], sub: `Facilitator guide · ${plural(m.sessions.length, "session")}`, tools: state.role === "mentor" && m.id === "oct" ? `<button class="btn ${MONTHLY.guide ? "" : "pri"}" onclick="MONTHLY.guide=!MONTHLY.guide;render()">${MONTHLY.guide ? "Reviewed" : "Mark as reviewed"}</button>` : "" }) +
    `<div class="cols cols-65"><div class="stack">${m.sessions.map((x, i) => card(`Session ${i + 1}: ${x[0]}`, x[1].map((a) => listRow({ t: activity(a).t, s: `${activity(a).mins} min · ${activity(a).line}`, go: `go('activity',{id:'${a}'})` })).join(""), { raw: true })).join("")}</div>
    <div class="stack">${card("Videos", vids.map((v) => listRow({ t: v.t, s: v.len, pre: ic("play"), go: `playVideo('${v.id}')` })).join(""), { raw: true })}${card("Supplies this month", `<ul class="plain">${all.flatMap((a) => activity(a).sup).map((s) => `<li>${s[1]} × ${esc(s[0])}</li>`).join("")}</ul>`)}</div></div>`;
};
SCREENS.activity = ({ id }) => {
  const a = activity(id);
  if (!a) return head({ title: "Activity not found", back: ["library", "Library"] });
  const posts = has("community") ? POSTS.filter((p) => p.on === id) : [];
  return head({ title: a.t, back: ["library", "Library"], sub: `${a.mins} minutes · ${a.tags.join(" · ")}`, tools: a.sup.length && state.role === "mentor" ? `<button class="btn" onclick="supplyModal('${id}')">Request supplies</button>` : "" }) +
    `<div class="onepager"><p class="lead">${esc(a.line)}</p><div class="cols cols-65"><div>${card("What to do", `<ol class="steps">${a.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`)}</div><div class="stack">${card("Bring", a.sup.length ? `<ul class="plain">${a.sup.map((s) => `<li>${s[1]} × ${esc(s[0])}</li>`).join("")}</ul>` : `<p class="small muted">Nothing.</p>`)}${card("Rainy day or small room", `<p>${esc(a.alt)}</p>`)}${posts.length ? card("From other mentors", posts.map((p) => `<p class="small">"${esc(p.t)}"</p><p class="tiny muted">${esc(p.by)}, ${esc(p.where)}</p>`).join(""), { tag: newTag("community") }) : ""}</div></div></div>`;
};
const faqModal = (i) => sheet(FAQS[i][0], `<p>${esc(FAQS[i][1])}</p>`);
function playVideo(id) {
  const v = VIDEOS.find((x) => x.id === id);
  if (id === "v1" && state.role === "mentor") MONTHLY.video = true;
  sheet(v.t, `<div class="vid">${ic("play")}<span>${v.len}</span></div>${has("transcripts") ? `<div><h3>Transcript${newTag("transcripts")}</h3>${v.lines.map((l) => `<p class="small"><b class="num">${l[0]}</b> ${esc(l[1])}</p>`).join("")}</div>` : `<p class="tiny muted">Plays from where the video is hosted today.</p>`}`);
  if (state.route.s === "home") render();
}

/* ================= Supplies (mentor and manager) ================= */
const stepper = (r) => `<div class="ssteps">${SUPPLY_STEPS.map((s, i) => `<span class="${SUPPLY_STEPS.indexOf(r.status) >= i ? "on" : ""}">${s}</span>`).join("")}</div>`;
const inStock = (r) => r.items.filter((i) => STORAGE.some((s) => s[0] === i[0] && s[1] >= i[1]));
const reqCard = (r, mgr) => {
  const s = school(r.school), tot = reqTotal(r), stock = inStock(r), big = tot > LIMIT;
  return card(`${s.name}: ${activity(r.act) ? activity(r.act).t : "Other supplies"}`, `<div class="stack-s">${r.declined ? chip("Declined", "crit") : stepper(r)}<ul class="plain">${r.items.map((i) => `<li>${i[1]} × ${esc(i[0])} <span class="muted">· $${i[2]}</span>${has("inventory") && mgr && stock.includes(i) ? ` ${chip("In storage", "ok")}` : ""}</li>`).join("")}</ul>
    <div class="small muted">${esc(person(r.by).name)} · needed ${fmt(r.need)} · $${tot} total${s.mentors.length > 1 ? " · shared with co-mentors" : ""}</div>
    ${has("budget") && mgr ? `<div><div class="spread small"><span>Club budget</span><span>$${s.budget[1]} of $${s.budget[0]} used</span></div>${progress(s.budget[1], s.budget[0])}${s.budget[1] + tot > s.budget[0] ? `<p class="small critt">This request goes $${s.budget[1] + tot - s.budget[0]} over.</p>` : ""}</div>` : ""}
    ${mgr && r.status === "Submitted" && !r.declined ? `<div class="row">${has("budget") && big ? (r.routed ? chip("With the regional director", "info") : `<button class="btn pri" onclick="supplyAct('${r.id}','route')">Send to regional director</button><span class="tiny muted">Over the $${LIMIT} limit</span>`) : `<button class="btn pri" onclick="supplyAct('${r.id}','Approved')">Approve</button>`}${has("inventory") && stock.length ? `<button class="btn" onclick="supplyAct('${r.id}','store')">Deliver from storage</button>` : ""}<button class="btn" onclick="supplyAct('${r.id}','decline')">Decline</button></div>` : ""}
    ${mgr && r.status === "Approved" ? `<button class="btn" onclick="supplyAct('${r.id}','Ordered')">Mark as ordered</button>` : ""}${mgr && r.status === "Ordered" ? `<button class="btn" onclick="supplyAct('${r.id}','Delivered')">Mark as delivered</button>` : ""}</div>`);
};
SCREENS.supplies = () => {
  const mgr = state.role === "manager", list = SUPPLIES.filter((r) => mgr || school(r.school).mentors.includes(me().id)).sort((a, b) => SUPPLY_STEPS.indexOf(a.status) - SUPPLY_STEPS.indexOf(b.status));
  const wait = list.filter((r) => r.status === "Submitted" && !r.declined).length;
  return head({ title: "Supplies", sub: mgr ? `${plural(wait, "request")} waiting for you` : "Your requests, shared with co-mentors and Dana.", tools: mgr ? "" : `<button class="btn pri" onclick="supplyModal()">Request supplies</button>` }) +
    `<div class="cols ${mgr && has("inventory") ? "cols-65" : "cols-2"}">${mgr && has("inventory") ? `<div class="stack">${list.map((r) => reqCard(r, true)).join("")}</div>${card("In storage", STORAGE.map((s) => listRow({ t: s[0], s: s[2], end: `<b class="num">${s[1]}</b>` })).join(""), { raw: true, tag: newTag("inventory") })}` : list.map((r) => reqCard(r, mgr)).join("")}</div>`;
};
function supplyAct(id, what) {
  const r = SUPPLIES.find((x) => x.id === id), s = school(r.school), who = first(r.by);
  if (what === "route") { r.routed = true; render(); return toast("Sent to the regional director"); }
  if (what === "decline") { r.declined = true; render(); return toast(`Declined. ${who} was told.`); }
  if (what === "store") {
    /* what's in storage leaves the shelf; only the rest is ordered */
    const have = inStock(r);
    have.forEach((i) => (STORAGE.find((x) => x[0] === i[0])[1] -= i[1]));
    r.items = r.items.map((i) => (have.includes(i) ? [i[0] + " (from storage)", i[1], 0] : i));
    what = reqTotal(r) ? "Approved" : "Ordered";
  }
  if (["Approved", "Ordered"].includes(what) && r.status === "Submitted") s.budget[1] += reqTotal(r);
  r.status = what;
  render(); toast(`${what}. ${who} was told.`);
}
function supplyModal(act, sid) {
  const mine = schoolsOf(me().id), a = activity(act) || activity("a6");
  state.sup = { act: a.id, school: sid || mine[0].id };
  sheet("Request supplies", field("School", `<select class="inp" id="su-s">${options(mine.map((s) => [s.id, s.name]), state.sup.school)}</select>`) + field("Activity", `<select class="inp" id="su-a" onchange="document.getElementById('su-items').innerHTML=supplyItems(this.value)">${options(ACTIVITIES.filter((x) => x.sup.length).map((x) => [x.id, x.t]), a.id)}</select>`) + `<div class="field"><label>Suggested for this activity</label><div id="su-items">${supplyItems(a.id)}</div><div class="field-err" id="su-items-err"></div></div>` + field("Anything else?", `<input class="inp" id="su-x" placeholder="Optional"/>`) + field("Needed by", `<input class="inp" type="date" id="su-d" value="2027-10-25"/>`, "", "su-d"), `<button class="btn pri" onclick="sendSupply()">Send to Dana</button>`);
}
const supplyItems = (id) => activity(id).sup.map((s, i) => `<label class="check mt-s"><input type="checkbox" class="su-i" value="${i}" checked/><span>${s[1]} × ${esc(s[0])} <span class="muted">· about $${s[2]}</span></span></label>`).join("");
function sendSupply() {
  const a = activity(val("su-a")), items = [...document.querySelectorAll(".su-i")].filter((x) => x.checked).map((x) => a.sup[x.value]);
  if (val("su-x")) items.push([val("su-x"), 1, 0]);
  if (!items.length) return fail("su-items", "Pick at least one item.");
  if (!val("su-d")) return fail("su-d", "Pick a date.");
  SUPPLIES.unshift({ id: "r" + (SUPPLIES.length + 1), school: val("su-s"), by: me().id, act: a.id, items, need: fromIso(val("su-d")), status: "Submitted" });
  MONTHLY.supplies = true;
  closeModal(); go("supplies"); toast("Sent. Dana gets a text.");
}

/* ================= Training, messages, profile ================= */
SCREENS.training = () => {
  const m = me(), done = m.active ? MODULES.map((x) => x[0]) : m.mods, left = MODULES.filter((x) => !done.includes(x[0])), nat = has("nativelms");
  return head({ title: "Training", tag: newTag("nativelms"), sub: left.length ? `${left.length} left, about ${left.reduce((n, x) => n + x[2], 0)} minutes. Due October 22.` : "All required modules are done." }) +
    `<div class="cols cols-65">${card("Required modules", MODULES.map((x) => listRow({ t: x[1], s: nat ? `${Math.ceil(x[2] / 5)} short parts · audio and transcript` : `${x[2]} min`, pre: itemIcon(done.includes(x[0]) ? "done" : "todo"), end: done.includes(x[0]) ? "" : `<button class="btn sm pri" onclick="event.stopPropagation();moduleModal('${x[0]}')">${nat ? "Start" : "Open in LearnUpon"}</button>` })).join(""), { raw: true })}
    ${card(nat ? "Works anywhere" : "How it works", `<p class="small muted">${nat ? "Modules play here. Stop anywhere and pick up on another device." : "Modules open in LearnUpon. When you finish one, it checks itself off here."}</p>`)}</div>`;
};
function moduleModal(id) {
  const x = MODULES.find((m) => m[0] === id), nat = has("nativelms");
  sheet(x[1], `<div class="vid">${ic("play")}<span>${nat ? "Part 1 of " + Math.ceil(x[2] / 5) : "LearnUpon"}</span></div><p class="small muted">${nat ? "Transcript: Welcome. In this part you'll learn the three things every session needs." : "In the real platform this opens LearnUpon. Finish the module to see it update here."}</p>`, `<button class="btn pri" onclick="finishModule('${id}')">Finish the module</button>`);
}
function finishModule(id) {
  const m = me();
  if (m.mods && !m.mods.includes(id)) m.mods.push(id);
  closeModal(); render(); toast(has("nativelms") ? "Module finished" : "Completion received from LearnUpon");
}
SCREENS.messages = () => {
  const mgr = state.role === "manager", list = THREADS.filter(inThread), t = list.find((x) => x.id === state.thread) || list[0];
  if (t.unread === state.role) { t.unread = null; setTimeout(renderChrome, 0); }
  const other = mgr ? person(t.who) : person("m1"), mine = mgr ? "m1" : t.who;
  return head({ title: "Messages", sub: mgr ? "Your mentors" : "You and Dana Whitaker, your program manager.", tools: mgr ? `<button class="btn pri" onclick="announceModal()">Send an announcement</button>` : "" }) +
    `<div class="${mgr ? "cols msgcols" : ""}">${mgr ? card("", list.map((x) => listRow({ t: person(x.who).name, s: x.msgs[x.msgs.length - 1][1], pre: `<span class="av">${initials(person(x.who).name)}</span>`, end: x.unread === "manager" ? chip("New", "info") : "", go: `state.thread='${x.id}';render()` })).join(""), { raw: true }) : ""}
    <div class="card chat"><div class="card-h"><h3>${esc(other.name)}</h3></div><div class="bubbles">${t.msgs.map((m) => `<div class="bub ${m[0] === mine ? "me" : ""}"><p>${esc(m[1])}</p><span>${esc(m[2])}</span></div>`).join("")}</div><div class="sendrow"><input class="inp" id="ms-t" aria-label="Message" placeholder="Write a message" onkeydown="if(event.key==='Enter')sendMsg('${t.id}')"/><button class="btn pri" onclick="sendMsg('${t.id}')">Send</button></div></div></div><p class="tiny muted mt">Messages are kept on record. Messaging needs legal and child safety review before launch.</p>`;
};
function sendMsg(id) {
  const t = THREADS.find((x) => x.id === id), txt = val("ms-t");
  if (!txt) return $("ms-t").focus();
  t.msgs.push([me().id, txt, "Just now"]);
  t.unread = state.role === "manager" ? (t.who === "u11" ? "new" : "mentor") : "manager";
  render(); $("ms-t").focus();
}
const dayPicks = (m, edit) => `<div class="choice days">${[1, 2, 3, 4, 5].map((x) => `<button class="${m.days.includes(x) ? "on" : ""}" aria-pressed="${m.days.includes(x)}" ${edit ? `onclick="flipDay('${m.id}',${x})"` : "disabled"}>${DOW[x]}</button>`).join("")}</div>`;
function flipDay(mid, x) { const m = person(mid); m.days = m.days.includes(x) ? m.days.filter((y) => y !== x) : [...m.days, x].sort(); render(); }
SCREENS.profile = () => {
  const m = me(), own = has("selfavail");
  return head({ title: "My profile", sub: m.email }) + `<div class="cols cols-2">
    ${card("After-school availability", `${dayPicks(m, own)}<p class="small muted mt">${own ? "Tap a day to change it. Dana sees the change." : "Need to change this? Message Dana."}</p>${own && !m.availOk ? `<button class="btn pri" onclick="me().availOk=true;render();toast('Confirmed for winter')">Confirm for winter</button>` : ""}`, { tag: newTag("selfavail") })}
    ${card("My schools", schoolsOf(m.id).map((s) => listRow({ t: s.name, s: `${s.days.map((x) => DOW[x]).join(" and ")}, ${s.time}`, end: chip(s.lead === m.id ? "Lead" : "Mentor") })).join(""), { raw: true })}
    ${m.uni ? card(m.uni, `<div class="spread small"><span>Hours this semester</span><b>${m.hours[0]} of ${m.hours[1]}</b></div>${progress(...m.hours)}<p class="tiny muted mt">Counted from your session reports.</p>`) : ""}
    ${card("Reminders", [["Text", true], ["Email", true]].concat(has("apps") ? [["Push from the app", true]] : []).map(([n, on]) => `<div class="spread swrow"><span>${n}</span><label class="sw"><input type="checkbox" aria-label="${n}" ${on ? "checked" : ""}/><i></i></label></div>`).join(""), { tag: newTag("apps") })}</div>`;
};
