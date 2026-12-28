/* The only feature list. The switch at the top, every screen and the
   "What's included" window all read from it, so they can't disagree.
   v: the version a feature first appears in. */
const AREAS = [
  "Platform foundations", "Registration and onboarding", "School and mentor records", "Training",
  "Content library", "Monthly workflow", "Scheduling and logistics", "Post-session reporting",
  "Tasks and reminders", "Staff dashboard and administration", "Communication and support", "Reach and AI",
];
const FEATURES = {
  roles: { a: 0, v: 1, n: "Role-based access", d: "Mentors, program managers and national staff each see only what they need." },
  web: { a: 0, v: 1, n: "Phone and laptop, in the browser", d: "Nothing to install. Every mentor screen works at phone width." },
  notify: { a: 0, v: 1, n: "Text and email reminders", d: "Sent from the platform, tied to sessions and open tasks." },
  exports: { a: 0, v: 1, n: "Raw data export and Power BI", d: "Power BI reads the platform's database directly. Every table also exports to a spreadsheet." },
  offline: { a: 0, v: 2, n: "Offline guides", d: "Save a month's guides and activity pages to the phone before going to a school with blocked wifi." },
  apps: { a: 0, v: 3, n: "iPhone and Android apps", d: "Installed apps with push notifications, alongside the browser version." },

  register: { a: 1, v: 1, n: "Offer package and registration link", d: "Mentorship letter, region-specific job description and tailored agreement. Registering creates the account and starts onboarding." },
  checklist: { a: 1, v: 1, n: "Onboarding checklist", d: "The mentor and the manager see the same list, with instructions for every step." },
  autocheck: { a: 1, v: 1, n: "DocuSign and LearnUpon update the checklist", d: "Signed agreements, the signed handbook and finished modules check themselves off. Everything else is checked off by hand." },
  pipeline: { a: 1, v: 1, n: "Manager pipeline", d: "Every incoming mentor and what each one still owes, replacing the master tracking document." },
  districtreq: { a: 1, v: 1, n: "District requirements by school", d: "Fingerprinting, TB test, 21+, district background check and notarized application switch on by district and reach the mentor when they are placed." },
  access: { a: 1, v: 1, n: "Account access confirmation", d: "The mentor confirms they can reach Bill.com, Microsoft, LearnUpon, Mentor HQ and the Curriculum Hub." },
  window: { a: 1, v: 1, n: "Orientation and training window", d: "An orientation date, a deadline for the required courses, and prompts for the manager to check in along the way." },
  prelaunch: { a: 1, v: 1, n: "Pre-launch steps", d: "Meeting the school sponsor and planning the first session." },
  autosetup: { a: 1, v: 2, n: "Bill.com and Microsoft status update on their own", d: "Two more manual check-offs removed, if both systems and the IT provider allow it." },
  firstmonth: { a: 1, v: 2, n: "First 30 days plan", d: "Extra support steps for a mentor's first month at a school. HealthCorps is still deciding where onboarding ends." },
  hiring: { a: 1, v: 3, n: "Hiring handoff", d: "An accepted candidate in Paylocity or Handshake starts the offer package without retyping." },

  schools: { a: 2, v: 1, n: "School profiles", d: "Contacts, session days, parking, access notes and district requirements in one record." },
  mentors: { a: 2, v: 1, n: "Mentor profiles", d: "Placements, availability, transport, partner-university hours, clearances and reporting history. Managers keep availability up to date." },
  placement: { a: 2, v: 1, n: "Placement support", d: "Compares availability, distance, transport and clearances. The manager makes the match." },
  clubs: { a: 2, v: 1, n: "Clubs with a lead and a fallback", d: "Several mentors at one school, with a named lead and a backup." },
  selfavail: { a: 2, v: 2, n: "Mentors update their own availability", d: "Asked once a quarter. Managers see what changed." },
  aiplace: { a: 2, v: 3, n: "AI placement suggestions", d: "Suggests a match and explains why. The manager still decides." },

  lms: { a: 3, v: 1, n: "LearnUpon training, tracked here", d: "Modules stay in LearnUpon. Assignments, deadlines and completion show in the platform." },
  inperson: { a: 3, v: 2, n: "In-person training logistics", d: "Date poll, location, materials and the mentor kit handoff. In v1 these are single checklist steps." },
  nativelms: { a: 3, v: 3, n: "Built-in training", d: "Short, searchable modules with transcripts and audio, replacing LearnUpon if HealthCorps chooses to." },

  guides: { a: 4, v: 1, n: "Facilitator guides by month and session", d: "The full year's lesson plans, organized the way mentors deliver them." },
  onepager: { a: 4, v: 1, n: "One-page activities", d: "Instructions and supplies on one phone screen, with a rainy-day or small-room version." },
  search: { a: 4, v: 1, n: "Search across guides, activities and FAQs", d: "Includes quick filters such as indoors, no supplies and high energy." },
  videos: { a: 4, v: 1, n: "Monthly videos", d: "Linked to the month they belong to, playing from where they are hosted today." },
  faq: { a: 4, v: 1, n: "FAQ library", d: "Searchable answers to routine questions." },
  updates: { a: 4, v: 2, n: "Required updates with read tracking", d: "Push a policy, refresher or how-to to everyone or a group, see who has read it, and keep it in the library." },
  transcripts: { a: 4, v: 2, n: "Search inside videos", d: "Transcripts for every video, included in search." },

  monthly: { a: 5, v: 1, n: "Monthly tasks", d: "Review the guide and videos, request supplies, meet with the manager." },
  supplies: { a: 5, v: 1, n: "Supply requests", d: "Suggested from each activity, shared with co-mentors, approved by the manager, with order status." },
  checkins: { a: 5, v: 1, n: "Check-ins and notes", d: "One-on-ones, group check-ins, the monthly all-mentor meeting and the semester celebration. Shared notes are visible to the mentor." },
  budget: { a: 5, v: 2, n: "Budgets and approval limits", d: "What each club has left, and automatic routing of larger requests." },
  inventory: { a: 5, v: 2, n: "Storage inventory", d: "Shows what is already in storage, so staff deliver it instead of ordering." },

  calendar: { a: 6, v: 1, n: "Mentor calendar", d: "Location, parking, contact, timing and materials for each session, with a calendar link for Google and Outlook." },
  closures: { a: 6, v: 1, n: "Closures and half days", d: "Marking a school closed cancels its sessions, so nobody is asked for a report." },
  visits: { a: 6, v: 1, n: "Site visits", d: "See which schools are due, schedule the visit and log it in about a minute." },
  invites: { a: 6, v: 1, n: "Email invitations", d: "Session invitations to mentors, school sponsors and coordinators." },
  subs: { a: 6, v: 2, n: "Substitutes", d: "When a mentor can't make it, see who is free and cleared for that school." },
  twoway: { a: 6, v: 2, n: "Two-way calendar sync", d: "Changes in Google or Outlook come back into the platform." },

  report: { a: 7, v: 1, n: "One-minute session report", d: "Attendance, activity, one highlight and photos, on a phone or a laptop." },
  batch: { a: 7, v: 1, n: "Batch reporting", d: "Several sessions on one laptop screen, for states that restrict phones in classrooms." },
  quality: { a: 7, v: 1, n: "Quality prompt", d: "Asks for a quote and a clear point before sending, because funders read these." },
  stateact: { a: 7, v: 1, n: "State-specific activity types", d: "Shows an activity type only where a grant needs it, such as workforce exposure in West Virginia." },
  surveys: { a: 7, v: 2, n: "Student surveys", d: "Survey results tied to the session and school, reported as group totals." },
  stories: { a: 7, v: 2, n: "Story bank", d: "The best quotes and released photos, searchable for funder reports." },

  tasks: { a: 8, v: 1, n: "Mentor dashboard", d: "One list and one count of what is due." },
  dayof: { a: 8, v: 1, n: "Day-of reminder", d: "A text on the day of the session with the link to the report." },
  weekly: { a: 8, v: 1, n: "Weekly review", d: "The red, yellow and green tracker managers fill in by hand today, filled in automatically." },
  history: { a: 8, v: 1, n: "Late history", d: "A late report turns green but stays marked late, so patterns are visible." },

  status: { a: 9, v: 1, n: "Status by mentor, school and region", d: "Color status with drill-down." },
  complete: { a: 9, v: 1, n: "Data completeness", d: "Which reports are missing, by region." },
  stipends: { a: 9, v: 1, n: "Stipend review and export", d: "Monthly stipends checked against completed reports, then exported for Bill.com." },
  metrics: { a: 9, v: 2, n: "Program metrics", d: "Sessions, students and trends inside the platform. In v1 these stay in Power BI." },
  billpay: { a: 9, v: 2, n: "Send stipends to Bill.com", d: "Approved stipends go straight to Bill.com instead of through a file." },
  closeout: { a: 9, v: 2, n: "End-of-year closeout", d: "Final course, feedback form, supply return and account deactivation. First needed in May 2028." },

  announce: { a: 10, v: 1, n: "Announcements", d: "From a manager or national staff, delivered by text and email as well as in the platform." },
  dm: { a: 10, v: 1, n: "Mentor and manager messages", d: "Direct messages, kept on record. Needs legal and child safety review." },
  support: { a: 10, v: 2, n: "Support requests to staff", d: "Questions that go to the right team and get an answer with a status." },
  community: { a: 10, v: 3, n: "Peer community", d: "Mentor profiles and discussion, shown beside the guides mentors already open. A test, because feedback on chat was mixed." },
  suggest: { a: 10, v: 3, n: "Anonymous suggestion box", d: "A way to raise something without a name attached." },

  assistant: { a: 11, v: 3, n: "AI assistant for mentors", d: "Answers only from HealthCorps' curriculum, policies and procedures, and shows its source." },
  portal: { a: 11, v: 3, n: "School contact view", d: "Upcoming sessions, who is coming, and a way to report a closure." },
};
const VERSIONS = {
  1: {
    name: "Launch", when: "Proposed for the August 2027 school year",
    line: "The whole mentor year in one place, from signed offer to monthly stipend.",
    why: "Replaces the spreadsheets, forms and email chains that managers and mentors named in the listening sessions. Where a system can't connect yet, someone checks the item off by hand.",
    who: ["Mentors", "Program managers and coordinators", "National staff"],
    needs: [
      "Legal and child safety review of messaging, photos and sign-in sheets",
      "LearnUpon and DocuSign accounts that allow a connection",
      "The list of requirements for each district",
      "This year's guides and activities from SharePoint",
      "A decision on whether attendance is a headcount or includes student names",
    ],
  },
  2: {
    name: "Less manual work", when: "Proposed for the 2027-28 school year",
    line: "Everything in v1, with the remaining hand-offs automated and budgets, surveys and closeout added.",
    why: "These save time or improve the data, but the program can launch without them. Closeout is here because the first one happens in May 2028.",
    who: ["Mentors", "Program managers and coordinators", "National staff"],
    needs: [
      "Bill.com access, and the IT provider's agreement on Microsoft account status",
      "Supply budgets by club and the approval limits",
      "A storage count for each region",
      "The student survey tool and its consent rules",
      "A decision on whether mentors may see each other's availability",
    ],
  },
  3: {
    name: "Reach", when: "Proposed after the first full year",
    line: "Everything in v2, with installed apps, AI help, built-in training and a view for schools.",
    why: "Supports opening clubs in places without local staff. Each item is large enough to be decided on its own.",
    who: ["Mentors", "Program managers and coordinators", "National staff", "School contacts"],
    needs: [
      "A year of real usage to show what is worth building",
      "A decision to keep or replace LearnUpon",
      "Curriculum and policies cleaned up enough for an assistant to rely on",
      "Legal review of school access and peer discussion",
      "Apple and Google developer accounts",
    ],
  },
};
/* How each outside system is handled, by version */
const SYSTEMS = [
  ["LearnUpon", "Completion comes in automatically", "Same as v1", "Can be replaced by built-in training"],
  ["DocuSign", "Signatures check off automatically", "Same as v1", "Same as v1"],
  ["Bill.com", "Setup checked by hand, stipends by file", "Setup status and stipends connected", "Same as v2"],
  ["Microsoft accounts", "Checked off by hand", "Status updates automatically", "Same as v2"],
  ["Background checks and fingerprinting", "Checked off by hand", "Checked off by hand", "Checked off by hand"],
  ["Google and Outlook calendars", "Calendar link and email invitations", "Two-way sync", "Same as v2"],
  ["Power BI", "Reads the platform's data directly", "Same as v1", "Same as v1"],
  ["SharePoint", "Guides move into the library", "Same as v1", "Same as v1"],
  ["Paylocity and Handshake", "Manager enters the offer", "Same as v1", "Accepted candidates come in automatically"],
];
const NEVER = [
  ["Student portal", "Minors would be signing in, so it needs its own legal review and its own project."],
  ["Candidate tracking before the offer", "Recruiting stays in Paylocity and Handshake."],
  ["Grants module", "Raised on the December 21 call as a later priority. The data it would need is collected from v1."],
  ["Replacing HR, payroll or payments", "Paylocity and Bill.com stay in place."],
];

const has = (key) => {
  if (!FEATURES[key]) throw new Error("Unknown feature " + key);
  return state.v >= FEATURES[key].v;
};
/* small tag on anything that first appears in the version being viewed */
const newTag = (key) =>
  state.v > 1 && FEATURES[key].v === state.v ? `<span class="vtag">New in v${state.v}</span>` : "";

function versionModal(v) {
  v = v || state.v;
  const V = VERSIONS[v];
  const list = Object.values(FEATURES);
  const inc = list.filter((f) => f.v <= v), fresh = list.filter((f) => f.v === v);
  const row = (f, on, tag) =>
    `<li class="${on ? "in" : "out"}">${ic(on ? "tick" : "minus")}<div><b>${esc(f.n)}</b>${tag || ""}<span>${esc(f.d)}</span></div></li>`;
  const byArea = (items, on, tagger) =>
    AREAS.map((a, i) => {
      const x = items.filter((f) => f.a === i);
      return x.length ? `<section><h4>${esc(a)}</h4><ul class="vlist">${x.map((f) => row(f, on, tagger(f))).join("")}</ul></section>` : "";
    }).join("");
  const later = list.filter((f) => f.v > v);
  openModal(
    `<div class="modal-h vm-h">
      <div class="spread"><div class="segbtns" role="group" aria-label="Version">${[1, 2, 3]
        .map((n) => `<button class="${n === v ? "on" : ""}" onclick="versionModal(${n})">v${n}<span class="vn"> · ${VERSIONS[n].name}</span></button>`)
        .join("")}</div><button class="btn sm" onclick="closeModal()">Close</button></div>
      <h2>v${v}: ${esc(V.name)}</h2>
      <p>${esc(V.line)}</p>
    </div>
    <div class="modal-b vm-b">
      <div class="vm-facts">
        <div><span class="eyebrow">Timing</span>${esc(V.when)}</div>
        <div><span class="eyebrow">Who uses it</span>${V.who.map(esc).join(", ")}</div>
        <div><span class="eyebrow">Features</span>${inc.length} included${v > 1 ? `, ${fresh.length} of them new` : ""}</div>
      </div>
      <p class="muted">${esc(V.why)}</p>
      ${v > 1 ? `<div><h3 class="vm-t">New in v${v}</h3><div class="vm-cols">${byArea(fresh, true, () => "")}</div></div>
      <details><summary>Also included from earlier versions (${inc.length - fresh.length})</summary><div class="vm-cols">${byArea(inc.filter((f) => f.v < v), true, (f) => (v === 3 ? `<i>v${f.v}</i>` : ""))}</div></details>`
        : `<div><h3 class="vm-t">What v1 includes</h3><div class="vm-cols">${byArea(inc, true, () => "")}</div></div>`}
      <div><h3 class="vm-t">What v${v} doesn't include</h3>
        ${later.length ? `<div class="vm-cols">${byArea(later, false, (f) => `<i>Comes in v${f.v}</i>`)}</div>` : ""}
        <section class="vm-never"><h4>Not in any version</h4><ul class="vlist">${NEVER.map(([n, d]) => row({ n, d }, false)).join("")}</ul></section></div>
      <div><h3 class="vm-t">How other systems connect in v${v}</h3>
        <div class="tw"><table class="t"><thead><tr><th>System</th><th>In v${v}</th></tr></thead><tbody>${SYSTEMS.map((s) => {
          const said = s[v].startsWith("Same as v") ? s[+s[v].slice(-1)] : s[v];
          return `<tr><td class="t1">${esc(s[0])}</td><td>${esc(said)}</td></tr>`;
        }).join("")}</tbody></table></div></div>
      <div><h3 class="vm-t">What v${v} needs from HealthCorps</h3><ul class="vm-needs">${V.needs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <p class="tiny muted">This split is Catalytics' proposal, for discussion. HealthCorps hasn't agreed to it yet.</p>
    </div>
    <div class="modal-f"><button class="btn" onclick="closeModal()">Close</button>${v === state.v ? "" : `<button class="btn pri" onclick="closeModal();setVersion(${v})">Show v${v} in the prototype</button>`}</div>`,
    "xl",
  );
  positionThumbs();
}
