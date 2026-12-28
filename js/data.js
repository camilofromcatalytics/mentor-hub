/* Sample people, schools and sessions, plus the rules every screen shares.
   All names, districts and amounts are fictional. */
const d = (y, m, day) => new Date(y, m - 1, day);
const TODAY = d(2027, 10, 13);
const DUE_DAYS = 2; /* a report is late after this many days */
const MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const DOW = "Sun Mon Tue Wed Thu Fri Sat".split(" ");
const addDays = (dt, n) => d(dt.getFullYear(), dt.getMonth() + 1, dt.getDate() + n);
const dayDiff = (a, b) => Math.round((a - b) / 864e5);
const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
const fromIso = (s) => { const [y, m, x] = s.split("-").map(Number); return d(y, m, x); };
const fmt = (dt, st) => (st === "short" ? "" : DOW[dt.getDay()] + ", ") + `${MON[dt.getMonth()]} ${dt.getDate()}`;
const rel = (dt) => { const n = dayDiff(dt, TODAY); return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : fmt(dt); };

/* ---------- district requirements ---------- */
const REQS = {
  fp: { n: "Arizona fingerprint clearance card", how: ["Order the card online. The link is in this message.", "Book a fingerprint appointment. Most take about 15 minutes.", "Bring a photo ID.", "Send your manager a photo of the card when it arrives, usually in two to four weeks."] },
  tb: { n: "TB test", how: ["Any clinic or student health center can do this.", "Ask for a written result dated within the last 12 months.", "Show your manager the result. Don't upload medical records here."] },
  dbg: { n: "District background check", how: ["The district runs its own check, separate from HealthCorps'.", "Watch your email for a link from the district and finish it within seven days."] },
  notar: { n: "Notarized volunteer application", how: ["Print the district's volunteer application.", "Sign it in front of a notary. Many banks do this for free.", "Bring the original to your manager."] },
  age21: { n: "Age 21 or older", how: ["This district only accepts volunteers who are 21 or older. We check it against your profile."] },
};
const DISTRICTS = {
  "Camelback Unified": ["fp"], "Desert Ridge Schools": ["fp", "age21"], "Santa Rita Schools": ["fp", "tb"], "Copper Valley Schools": ["fp", "dbg", "notar"],
};

/* ---------- people ---------- */
const STAFF = [
  { id: "m1", name: "Dana Whitaker", role: "Program manager" },
  { id: "n1", name: "Priya Nair", role: "National mentor experience" },
  { id: "c1", name: "Elena Alvarez", role: "School contact" },
];
const mk = (id, name, base, dob, x) => ({ id, name, base, dob, transport: "Car", uni: null, days: [1, 2, 3, 4, 5], phone: "(602) 555-0" + (100 + +id.slice(1)), email: name.toLowerCase().replace(/[^a-z]+/g, ".") + "@example.org", lags: [0, 1, 0, 1], open: 0, items: {}, active: true, ...x });
const MENTORS = [
  mk("u1", "Maya Chen", "Phoenix", d(2004, 3, 9), { lags: [0, 1, 0, 4, 1, 0, 1, 2], open: 1, uni: "Valley State University", hours: [31, 60] }),
  mk("u2", "Marcus Bell", "Tempe", d(2003, 7, 21), { lags: [5, 4, 6, 5], open: 2 }),
  mk("u3", "Aaliyah Brooks", "Phoenix", d(2004, 11, 2), { lags: [0, 0, 1, 0] }),
  mk("u4", "Diego Ramos", "Mesa", d(2002, 5, 14), { lags: [1, 0, 1, 2] }),
  mk("u5", "Hannah Kim", "Scottsdale", d(2004, 1, 30), { lags: [0, 1, 1, 0] }),
  mk("u6", "Tyrell Jackson", "Glendale", d(2003, 9, 18), { lags: [2, 3, 1, 4], open: 3, transport: "Bus" }),
  mk("u7", "Sofia Herrera", "Phoenix", d(2004, 6, 6), { lags: [0, 0, 0, 1], uni: "Valley State University", hours: [44, 60] }),
  mk("u8", "Ben Okafor", "Chandler", d(2003, 2, 27), { lags: [1, 1, 0, 2] }),
  mk("u9", "Lily Tran", "Gilbert", d(2004, 8, 12), { lags: [0, 2, 0, 0] }),
  mk("u10", "Noah Fields", "Tempe", d(2002, 12, 3), { lags: [1, 3, 4, 1], open: 1 }),
  mk("u11", "Jordan Ellis", "Phoenix", d(2005, 4, 17), { active: false, days: [1, 2, 4], transport: "Light rail", start: d(2027, 9, 27),
    items: { offer: "done", profile: "done", bg: "wait", bill: "check", ms: "todo", orient: "done" }, mods: ["lm1", "lm2", "lm6"] }),
  mk("u12", "Camila Ortiz", "Mesa", d(2004, 10, 25), { active: false, days: [1, 3, 5], start: d(2027, 9, 20),
    items: { offer: "done", profile: "done", bg: "done", bill: "done", ms: "done", orient: "done", handbook: "done", inperson: "done", kit: "done", access: "done", fp: "wait" }, mods: MODULES.map((m) => m[0]) }),
  mk("u13", "Owen Park", "Phoenix", d(2007, 5, 8), { active: false, days: [2, 3, 4], start: d(2027, 9, 13),
    items: { offer: "done", profile: "done", bg: "done", bill: "todo", ms: "done", orient: "done", handbook: "todo" }, mods: ["lm1", "lm2"] }),
  mk("u14", "Grace Mbeki", "Tempe", d(2004, 2, 11), { active: false, days: [1, 2, 3, 4], start: d(2027, 10, 11), items: {}, mods: [] }),
];
const person = (id) => MENTORS.find((m) => m.id === id) || STAFF.find((s) => s.id === id);
const first = (id) => person(id).name.split(" ")[0];
const ageOf = (m) => { let a = TODAY.getFullYear() - m.dob.getFullYear(); if (TODAY < d(TODAY.getFullYear(), m.dob.getMonth() + 1, m.dob.getDate())) a--; return a; };

/* ---------- schools ---------- */
const sc = (id, name, city, dist, days, time, mentors, x) => ({ id, name, city, st: "AZ", dist, reqs: [...DISTRICTS[dist]], days, time, mentors, lead: mentors[0] || null, fallback: mentors[1] || null, need: 0, size: 18, mi: {}, budget: [600, 240], park: "Visitor spaces by the front office.", room: "Library", ...x });
const SCHOOLS = [
  sc("s1", "Lincoln Middle School", "Phoenix", "Camelback Unified", [1, 3], "3:30-4:45 PM", ["u1", "u3"], { room: "Cafeteria", park: "East lot, visitor row. Enter by the east doors.", size: 24, budget: [600, 412], contact: ["Elena Alvarez", "Site coordinator", "(602) 555-0142"] }),
  sc("s2", "Desert Vista High", "Tempe", "Camelback Unified", [4], "3:00-4:15 PM", ["u1"], { room: "Room 214", park: "South lot. Sign in at the attendance window.", contact: ["David Nkemelu", "Counselor", "(480) 555-0166"] }),
  sc("s3", "Ocotillo Middle School", "Mesa", "Santa Rita Schools", [2], "2:45-4:00 PM", ["u2"], { contact: ["Tanya Whitfield", "After-school lead", "(480) 555-0117"] }),
  sc("s4", "Palo Verde Academy", "Phoenix", "Camelback Unified", [2, 4], "3:15-4:30 PM", ["u3"], { contact: ["Rachel Ortega", "Site coordinator", "(602) 555-0193"], budget: [600, 555] }),
  sc("s5", "Red Mountain Prep", "Mesa", "Santa Rita Schools", [3], "3:15-4:30 PM", ["u4"], { contact: ["Luis Carrillo", "Assistant principal", "(480) 555-0121"] }),
  sc("s6", "Saguaro High", "Scottsdale", "Desert Ridge Schools", [1], "3:45-5:00 PM", ["u5"], { contact: ["Nora Hale", "Activities director", "(480) 555-0170"] }),
  sc("s7", "Westgate Middle School", "Glendale", "Camelback Unified", [2, 4], "3:30-4:45 PM", ["u6"], { contact: ["Paul Rivas", "Counselor", "(623) 555-0109"] }),
  sc("s8", "Encanto Middle School", "Phoenix", "Camelback Unified", [3, 5], "3:00-4:15 PM", ["u7"], { contact: ["Ivy Coleman", "Site coordinator", "(602) 555-0158"] }),
  sc("s9", "San Tan High", "Chandler", "Copper Valley Schools", [1], "3:30-4:45 PM", ["u8", "u9"], { contact: ["Greg Boone", "Assistant principal", "(480) 555-0133"] }),
  sc("s10", "Higley Ridge Middle School", "Gilbert", "Copper Valley Schools", [2], "3:00-4:15 PM", ["u9"], { contact: ["Amira Said", "Site coordinator", "(480) 555-0187"] }),
  sc("s11", "Papago Park High", "Tempe", "Desert Ridge Schools", [3], "4:00-5:15 PM", ["u10"], { contact: ["Joel Stern", "Counselor", "(480) 555-0114"] }),
  sc("s12", "Roosevelt Middle School", "Phoenix", "Camelback Unified", [2, 4], "3:30-4:45 PM", [], { need: 1, contact: ["Monique Dean", "Site coordinator", "(602) 555-0126"], mi: { u11: 3, u12: 17, u13: 5, u14: 9, u3: 4, u7: 6 } }),
  sc("s13", "Pinnacle Peak High", "Scottsdale", "Desert Ridge Schools", [1, 3], "3:45-5:00 PM", [], { need: 1, contact: ["Sam Whitlock", "Activities director", "(480) 555-0198"], mi: { u11: 19, u12: 14, u13: 18, u14: 11, u5: 5, u4: 16 } }),
];
const school = (id) => SCHOOLS.find((s) => s.id === id);
const schoolsOf = (mid) => SCHOOLS.filter((s) => s.mentors.includes(mid));
const CLOSURES = [{ id: "x1", from: d(2027, 10, 11), to: d(2027, 10, 11), scope: "Camelback Unified", why: "Fall break" }, { id: "x2", from: d(2027, 10, 22), to: d(2027, 10, 22), scope: "Santa Rita Schools", why: "Half day, clubs cancelled" }];
const closureFor = (s, dt) => CLOSURES.find((c) => dt >= c.from && dt <= c.to && (c.scope === s.dist || c.scope === s.id));

/* ---------- onboarding ----------
   st: todo (mentor's turn), wait (someone else's turn), check (manager to confirm), done */
const ITEMS = [
  { k: "offer", g: "Paperwork", n: "Sign your offer and mentor agreement", src: "docusign", act: "Sign in DocuSign", how: ["Read the mentorship letter, job description and agreement.", "Sign once in DocuSign. It checks itself off here."] },
  { k: "profile", g: "Paperwork", n: "Complete your mentor profile", src: "here", act: "Save my profile", how: ["Add your availability, how you get around, and an emergency contact.", "Your manager uses this to match you with a school."] },
  { k: "bill", g: "Paperwork", n: "Set up payment in Bill.com", src: "hand", v2: "auto", act: "I've set it up", how: ["Look for an email invitation from Bill.com.", "Add your bank details there. HealthCorps never asks for them by text or here."] },
  { k: "bg", g: "Clearances", n: "Background check", src: "hand", owner: "HR", act: "I've sent my part", how: ["HR starts this for you after you sign.", "Reply to the email from the background check company within three days."] },
  { k: "ms", g: "Accounts and training", n: "Activate your Microsoft account", src: "hand", v2: "auto", act: "I'm signed in", how: ["You'll get a text with your new address.", "Sign in and set up two-step verification."] },
  { k: "orient", g: "Accounts and training", n: "Attend orientation", src: "hand", act: "I attended", how: ["Orientation is a one-hour video call with other new mentors.", "The invitation is in your email."] },
  { k: "lms", g: "Accounts and training", n: "Finish the required online modules", src: "learnupon", act: "Open training", how: ["Six modules, about two and a half hours in total.", "Do them in any order. Each one checks itself off."] },
  { k: "inperson", g: "Accounts and training", n: "Attend in-person training", src: "hand", act: "I attended", how: ["A half day with your program manager and other mentors.", "You'll practice leading a session."] },
  { k: "handbook", g: "Accounts and training", n: "Sign the mentor handbook", src: "docusign", act: "Sign in DocuSign", how: ["Read the handbook, then sign in DocuSign."] },
  { k: "kit", g: "Accounts and training", n: "Pick up your mentor kit", src: "hand", act: "I have it", how: ["Shirt, lanyard, backpack and starter supplies.", "Usually handed out at in-person training."] },
  { k: "access", g: "Accounts and training", n: "Confirm you can reach your accounts", src: "here", act: "Everything opens", how: ["Open each one once: Bill.com, Microsoft, LearnUpon, Mentor HQ and the Curriculum Hub.", "If one doesn't work, message your manager from here."] },
  { k: "sponsor", g: "Before your first session", n: "Meet your school contact", src: "hand", place: true, act: "We've met", how: ["Your manager introduces you by email.", "Ask about parking, sign-in and where the club meets."] },
  { k: "first", g: "Before your first session", n: "Plan your first session with your manager", src: "hand", place: true, act: "It's planned", how: ["Pick the activity together and request supplies.", "Your manager comes with you to the first session."] },
];
const GROUPS = ["Paperwork", "Clearances", "Accounts and training", "Before your first session"];
const DOC = { docusign: "DocuSign", learnupon: "LearnUpon", here: "this platform" };
function reqsFor(mid) {
  const out = {};
  schoolsOf(mid).forEach((s) => s.reqs.forEach((r) => (out[r] = out[r] || []).push(s)));
  return out;
}
/* The one checklist the mentor and the manager both see */
function checklist(mid) {
  const m = person(mid), reqs = reqsFor(mid), placed = schoolsOf(mid).length > 0;
  const out = [];
  ITEMS.forEach((i) => {
    if (i.place && !placed) return;
    let st = m.active ? "done" : m.items[i.k] || "todo";
    if (i.k === "lms" && !m.active) st = MODULES.every((x) => (m.mods || []).includes(x[0])) ? "done" : "todo";
    out.push({ ...i, auto: ["docusign", "learnupon"].includes(i.src) || (i.v2 === "auto" && has("autosetup")), st });
    if (i.k === "bg") Object.keys(reqs).forEach((r) => {
      const age = r === "age21";
      out.push({ k: r, g: "Clearances", n: REQS[r].n, how: REQS[r].how, src: "hand", req: reqs[r], act: r === "fp" ? "I've booked it" : "I've done this", auto: age, st: m.active || (age && ageOf(m) >= 21) ? "done" : m.items[r] || "todo" });
    });
  });
  return out;
}
const pipelineMentors = () => MENTORS.filter((m) => !m.active);
const setItem = (mid, k, st) => { person(mid).items[k] = st; };
/* rough city-to-city miles, for the sample only */
const CITY = { Phoenix: [0, 0], Tempe: [9, -3], Mesa: [16, -3], Scottsdale: [9, 5], Glendale: [-8, 6], Chandler: [15, -11], Gilbert: [20, -8] };
const milesTo = (m, s) => { if (s.mi[m.id] != null) return s.mi[m.id]; const a = CITY[m.base], b = CITY[s.city]; return a && b ? Math.max(3, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.2)) : null; };
/* Facts for the manager's decision. Never picks for them. */
function placementCheck(mid, sid) {
  const m = person(mid), s = school(sid), have = m.active ? Object.keys(reqsFor(mid)) : Object.keys(m.items).filter((k) => m.items[k] === "done");
  const missingDays = s.days.filter((x) => !m.days.includes(x) || schoolsOf(mid).some((o) => o.days.includes(x)));
  const under = s.reqs.includes("age21") && ageOf(m) < 21;
  return { missingDays, mi: milesTo(m, s), todo: s.reqs.filter((r) => r !== "age21" && !have.includes(r)), sites: schoolsOf(mid).length, blocked: under ? `Under 21. ${s.dist} requires 21 or older.` : s.mentors.includes(mid) ? "Already at this school." : null };
}
function placeMentor(mid, sid) {
  const s = school(sid);
  if (placementCheck(mid, sid).blocked) return false;
  s.mentors.push(mid);
  if (!s.lead) s.lead = mid; else if (!s.fallback) s.fallback = mid;
  s.need = Math.max(0, s.need - 1);
  return true;
}

/* ---------- sessions ---------- */
const HIGHS = [
  '"I didn\'t know my stomach hurting was stress," one student said. Three others said theirs did too.',
  "Students asked to run the breathing relay twice, then used it before a math quiz.",
  'A quiet student led the closing question for the first time. "Can I do it next week?"',
  "Good session. Everyone took part.",
  'One student picked "phone in the kitchen" as their swap and reported back that it worked.',
];
const SESSIONS = [];
function makeSessions(s, from) {
  if (!s.lead) return;
  let n = 0;
  for (let dt = from; dt <= d(2027, 11, 5); dt = addDays(dt, 1)) {
    if (!s.days.includes(dt.getDay())) continue;
    const mo = MONTHS[dt.getMonth() - 8], wk = Math.min(3, Math.floor((dt.getDate() - 1) / 7));
    const plan = mo.sessions[mo.id === "sep" ? Math.max(0, wk - 1) : wk];
    SESSIONS.push({ id: `${s.id}-${iso(dt).slice(5)}`, school: s.id, lead: s.lead, date: dt, title: plan[0], acts: plan[1], att: s.size - 4 + ((n * 7 + s.size) % 6), n: n++, sent: null });
  }
}
(function build() {
  SCHOOLS.forEach((s) => makeSessions(s, d(2027, 9, 13)));
  MENTORS.forEach((m) => {
    const past = SESSIONS.filter((x) => x.lead === m.id && x.date < TODAY && !closureFor(school(x.school), x.date)).sort((a, b) => a.date - b.date);
    past.forEach((x, i) => {
      if (i >= past.length - m.open) return;
      const at = addDays(x.date, m.lags[i % m.lags.length]);
      if (at <= TODAY) Object.assign(x, { sent: at, photos: i % 3 === 2 ? 0 : 2 + (i % 2), high: HIGHS[(i + +m.id.slice(1)) % HIGHS.length] });
    });
  });
})();
function sessionOf(id) { return SESSIONS.find((s) => s.id === id); }
/* Where a session's report stands. Late stays late after it is sent. */
function reportState(x) {
  const c = closureFor(school(x.school), x.date);
  if (c) return { k: "closed", label: c.why, tone: "mute" };
  if (x.sent) {
    const late = dayDiff(x.sent, x.date) - DUE_DAYS;
    return late > 0 ? { k: "late", days: late, label: `Sent ${plural(late, "day")} late`, tone: "lateok" } : { k: "ontime", label: "On time", tone: "ok" };
  }
  const ago = dayDiff(TODAY, x.date);
  if (ago < 0) return { k: "upcoming", label: "Upcoming", tone: "info" };
  if (ago === 0) return { k: "today", label: "Today", tone: "info" };
  return ago <= DUE_DAYS ? { k: "due", label: "Report due", tone: "warn" } : { k: "overdue", days: ago - DUE_DAYS, label: `${plural(ago - DUE_DAYS, "day")} overdue`, tone: "crit" };
}
const ledBy = (mid) => SESSIONS.filter((x) => x.lead === mid).sort((a, b) => a.date - b.date);
const dueReports = (mid) => ledBy(mid).filter((x) => ["due", "overdue", "today"].includes(reportState(x).k));
const upcoming = (mid) => SESSIONS.filter((x) => x.date >= TODAY && !x.sent && school(x.school).mentors.includes(mid) && !closureFor(school(x.school), x.date)).sort((a, b) => a.date - b.date);

/* onboarding finished: the mentor's sessions start the following week */
function startMentor(mid) {
  const m = person(mid);
  m.active = true;
  m.lags = [];
  schoolsOf(mid).forEach((s) => { if (s.lead === mid && !SESSIONS.some((x) => x.school === s.id)) makeSessions(s, d(2027, 10, 18)); });
}

/* ---------- monthly work ---------- */
const MONTHLY = { guide: false, video: false, supplies: true, meet: false };
const SUPPLIES = [
  { id: "r1", school: "s1", by: "u1", act: "a6", items: [["Zip bags, box", 1, 6], ["Stress balls", 25, 28]], need: d(2027, 10, 18), status: "Ordered" },
  { id: "r2", school: "s4", by: "u3", act: "a6", items: [["Zip bags, box", 1, 6], ["Index cards", 25, 4], ["Stress balls", 25, 28]], need: d(2027, 10, 19), status: "Submitted" },
  { id: "r3", school: "s9", by: "u8", act: "a8", items: [["Strawberries, 2 lb", 6, 36], ["Tortilla chips", 6, 20], ["Plastic knives and bowls", 2, 24], ["Cutting boards", 8, 96]], need: d(2027, 11, 8), status: "Submitted" },
  { id: "r4", school: "s7", by: "u6", act: "a3", items: [["Poster paper, pad", 1, 14], ["Sticky notes, pack", 2, 5]], need: d(2027, 10, 5), status: "Delivered" },
];
const SUPPLY_STEPS = ["Submitted", "Approved", "Ordered", "Delivered"];
const reqTotal = (r) => r.items.reduce((n, i) => n + i[2], 0);
const LIMIT = 150;
const STORAGE = [["Markers, set of 12", 14, "Phoenix storage unit"], ["Sticky notes, pack", 22, "Phoenix storage unit"], ["Stress balls", 60, "Phoenix storage unit"], ["Index cards", 300, "Dana's office"], ["Poster paper, pad", 3, "Dana's office"], ["Timer", 5, "Phoenix storage unit"]];
const CHECKINS = [
  { id: "k1", kind: "One-on-one", with: ["u1"], at: d(2027, 10, 15), time: "10:00 AM", done: false, note: "" },
  { id: "k2", kind: "One-on-one", with: ["u1"], at: d(2027, 10, 1), time: "10:00 AM", done: true, note: "Lincoln group is quieter on Mondays. Try starting with the breathing relay. Maya will ask Elena about using the gym." },
  { id: "k3", kind: "One-on-one", with: ["u2"], at: d(2027, 10, 14), time: "1:00 PM", done: false, note: "" },
  { id: "k4", kind: "Group check-in", with: ["u4", "u5", "u8"], at: d(2027, 10, 8), time: "12:00 PM", done: true, note: "Shared what worked for the stress map. Ben's tip: do a sample sticky note first." },
  { id: "k5", kind: "All-mentor meeting", with: MENTORS.filter((m) => m.active).map((m) => m.id), at: d(2027, 10, 27), time: "5:30 PM", done: false, note: "" },
  { id: "k6", kind: "Semester celebration", with: MENTORS.filter((m) => m.active).map((m) => m.id), at: d(2027, 12, 10), time: "4:00 PM", done: false, note: "" },
];
const RATE = ["Ready and on time", "Students taking part", "Followed the guide", "Room felt safe"];
const VISITS = [
  { id: "w1", school: "s3", mentor: "u2", at: d(2027, 10, 5), done: true, rate: [2, 3, 3, 3], note: "Good energy once it started. Arrived ten minutes late, so the closing question was rushed.", share: true },
  { id: "w2", school: "s4", mentor: "u3", at: d(2027, 10, 7), done: true, rate: [3, 3, 3, 3], note: "Strong session. Aaliyah would be a good host for new mentors.", share: true },
  { id: "w3", school: "s7", mentor: "u6", at: d(2027, 10, 14), done: false },
  { id: "w4", school: "s1", mentor: "u1", at: d(2027, 9, 22), done: true, rate: [3, 2, 3, 3], note: "Small groups worked better than the full circle.", share: true },
];
const THREADS = [
  { id: "t1", who: "u1", unread: "mentor", msgs: [["u1", "Can we use the gym on Monday if it's free?", "Mon 4:52 PM"], ["m1", "Good idea. I'll ask Elena and let you know by Friday.", "Tue 9:10 AM"]] },
  { id: "t2", who: "u11", unread: "new", msgs: [["m1", "Welcome, Jordan! Your checklist has everything you need. Message me here if you get stuck.", "Sep 27"], ["u11", "Thanks! My Microsoft text never came, is that normal?", "Tue 6:15 PM"], ["m1", "I've asked IT to send it again today.", "Tue 6:40 PM"]] },
  { id: "t3", who: "u6", unread: "manager", msgs: [["u6", "Sorry about the reports. My laptop died. I'll catch up this weekend.", "Tue 8:05 PM"]] },
];
const inThread = (t) => state.role === "manager" || t.who === me().id;
const ANNOUNCE = [
  { id: "n1", by: "n1", to: "All mentors", t: "October is stress and coping month", b: "The guide and videos are in the library. Start with the six-minute overview.", at: d(2027, 10, 1), via: ["Text", "Email"] },
  { id: "n2", by: "m1", to: "Phoenix metro mentors", t: "All-mentor meeting moved to October 27", b: "Same time, 5:30 PM. Your calendar is already updated.", at: d(2027, 10, 11), via: ["Text"] },
];
const UPDATES = [
  { id: "p1", t: "New way to log hours for partner universities", kind: "How-to, 2 min video", to: "University partners", ppl: ["u1", "u7"], req: true, at: d(2027, 10, 8), read: ["u7"], b: "Your session reports now count your hours automatically. You only add hours for planning and meetings." },
  { id: "p2", t: "Refresher: what to do when a student discloses", kind: "Policy, 1 page", to: "All mentors", ppl: MENTORS.map((m) => m.id), req: true, at: d(2027, 10, 4), read: ["u1", "u3", "u4", "u5", "u7", "u8", "u9", "u12"], b: "Stay calm, thank them, don't promise secrecy. Tell the school contact before you leave, then call your manager the same day." },
];
const TICKETS = [
  { id: "q1", by: "u4", t: "LearnUpon won't load the refresher video", team: "IT", st: "In progress", at: d(2027, 10, 12), log: ["Asked Diego which browser. Waiting on a reply."] },
  { id: "q2", by: "u1", t: "Can I get a second mentor shirt?", team: "Mentor experience", st: "Answered", at: d(2027, 10, 5), log: ["Yes. Dana will bring one to the October meeting."] },
];
/* September stipends. The amount is a placeholder. */
const STIPEND = 400;
const stipendApproved = {};
const stipendRow = (m) => {
  const all = ledBy(m.id).filter((x) => x.date.getMonth() === 8 && !closureFor(school(x.school), x.date));
  return { m, all: all.length, inn: all.filter((x) => x.sent).length, ok: all.every((x) => x.sent) };
};
const ACT_TYPES = [
  { k: "workforce", n: "Workforce exposure", states: ["WV"], d: "Career talks, job shadowing or workplace visits" },
  { k: "family", n: "Family event", states: ["AZ", "CA", "WV"], d: "Parents or caregivers took part" },
  { k: "tasting", n: "Food tasting", states: ["AZ", "CA", "TX"], d: "Students prepared or tried food" },
];
const STATES = ["AZ", "CA", "WV", "TX"];
/* Program-wide sample figures: 5 regions, 12 states, 312 schools, 158 mentors */
const REGIONS = [
  { n: "Southwest", st: "AZ, NM, NV", mentors: 34, schools: 66, onb: 9, sess: 141, inn: 128, late: 12, visits: 38, students: 2410 },
  { n: "West", st: "CA, OR", mentors: 41, schools: 82, onb: 14, sess: 176, inn: 165, late: 9, visits: 61, students: 3020 },
  { n: "Texas and South", st: "TX, FL", mentors: 32, schools: 64, onb: 6, sess: 133, inn: 109, late: 22, visits: 22, students: 2190 },
  { n: "Appalachia", st: "WV, OH", mentors: 21, schools: 40, onb: 5, sess: 84, inn: 79, late: 4, visits: 31, students: 1330 },
  { n: "Northeast", st: "NY, NJ, CT", mentors: 30, schools: 60, onb: 8, sess: 122, inn: 103, late: 15, visits: 27, students: 2050 },
];
const POSTS = [
  { by: "Lily Tran", where: "Phoenix metro", on: "a3", t: "I drew the body outline before students came in and it saved ten minutes.", likes: 14 },
  { by: "Andre Wells", where: "West Virginia", on: "a4", t: "Did this in a hallway when the gym was taken. Loud, but they loved it.", likes: 9 },
];
const SUGGEST = [["Can activity pages say how many students they work best for?", "Under review"]];
const CLOSEOUT = { u3: [1, 1, 1, 0], u5: [1, 0, 0, 0] };

/* Everything a mentor owes, in one list */
function tasksFor(mid) {
  const out = dueReports(mid).filter((x) => reportState(x).k !== "today").map((x) => ({ t: `Session report: ${school(x.school).name}`, s: `${fmt(x.date)} · about a minute`, st: reportState(x), go: `go('report',{id:'${x.id}'})`, now: true }));
  if (has("updates")) UPDATES.filter((u) => u.req && u.ppl.includes(mid) && !u.read.includes(mid)).forEach((u) => out.push({ t: `Read: ${u.t}`, s: u.kind, st: { label: "Required", tone: "warn" }, go: "go('updates')", now: true }));
  if (has("selfavail") && !person(mid).availOk) out.push({ t: "Confirm your availability for winter", s: "Asked once a quarter", st: { label: "Due Oct 29", tone: "mute" }, go: "go('profile')" });
  return out;
}
