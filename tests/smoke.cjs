/* Runs the prototype's scripts without a browser: node tests/smoke.cjs */
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const root = path.join(__dirname, "..");
function load() {
  const els = {};
  const el = () => ({ style: {}, dataset: {}, value: "", textContent: "", innerHTML: "", classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, appendChild() {}, addEventListener() {}, setAttribute() {}, focus() {}, click() {}, remove() {}, querySelector: () => null, querySelectorAll: () => [] });
  const document = { ...el(), documentElement: el(), body: el(), getElementById: (id) => (els[id] = els[id] || el()), createElement: el, querySelectorAll: () => [] };
  const c = vm.createContext({ document, window: { innerWidth: 1200, addEventListener() {} }, location: { hash: "" }, history: { replaceState() {} }, setTimeout() {}, console });
  const files = [...fs.readFileSync(path.join(root, "mentor-hub.html"), "utf8").matchAll(/src="(js\/[^"]+)"/g)].map((m) => m[1]);
  files.forEach((f) => vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), c, { filename: f }));
  return { run: (s) => vm.runInContext(s, c), els };
}
let n = 0;
const test = (name, fn) => { fn(); n++; console.log("ok  " + name); };

test("every feature has an area, a version and a description", () => {
  const { run } = load();
  assert(run(`Object.values(FEATURES).every(f=>AREAS[f.a]&&[1,2,3].includes(f.v)&&f.n&&f.d)`));
});
test("every has() and newTag() names a real feature", () => {
  const { run } = load(), keys = new Set(run("Object.keys(FEATURES)"));
  fs.readdirSync(path.join(root, "js")).forEach((f) => { for (const m of fs.readFileSync(path.join(root, "js", f), "utf8").matchAll(/\b(?:has|newTag)\("(\w+)"\)/g)) assert(keys.has(m[1]), f + ": " + m[1]); });
});
test("every screen renders for every role in every version, with working buttons", () => {
  const { run, els } = load(); let count = 0;
  const check = (html, where) => {
    assert(!/undefined|NaN|\[object|Invalid Date/.test(html), where + ": " + (html.match(/.{60}(undefined|NaN|\[object|Invalid Date).{40}/s) || [""])[0]);
    for (const m of html.matchAll(/\son(?:click|change|input|keydown)="([^"]*)"/g)) {
      const js = m[1].replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
      run(`(function(){new Function("event",${JSON.stringify(js)})})()`);
      for (const f of js.matchAll(/(?<![.\w])([a-zA-Z_]\w*)\(/g)) if (!["if", "function"].includes(f[1])) assert(run(`typeof ${f[1]}`) === "function", where + " calls missing " + f[1]);
    }
    count++;
  };
  const ids = { session: "SESSIONS.map(x=>x.id)", report: "ledBy('u1').map(x=>x.id)", activity: "ACTIVITIES.map(x=>x.id)", guide: "['sep','oct','nov']", mentor: "MENTORS.map(x=>x.id)", school1: "SCHOOLS.map(x=>x.id)", place: "SCHOOLS.map(x=>x.id)", visit: "SCHOOLS.map(x=>x.id)" };
  for (const v of [1, 2, 3]) {
    run(`state.v=${v}`);
    for (const r of run("Object.keys(ROLES).filter(k=>!ROLES[k].f||has(ROLES[k].f))")) {
      run(`state.role='${r}'`);
      for (const s of run("[...navFor(state.role).map(n=>n[0]),...DETAIL[state.role]]")) for (const id of ids[s] ? run(ids[s]) : [""]) {
        const at = `v${v} ${r} ${s} ${id}`;
        run(`go('${s}',${id ? `{id:'${id}'}` : "{}"})`);
        assert.equal(run("state.route.s"), s, at);
        check(els.view.innerHTML + els.rail.innerHTML + els.protobar.innerHTML, at);
      }
    }
    for (const w of [0, 1, 2, 9]) { run(`state.role='manager';state.week=${w};go('review')`); check(els.view.innerHTML, "week " + w); }
    for (const call of ["versionModal(1)", "versionModal(2)", "versionModal(3)", "offerModal()", "schoolModal()", "announceModal()", "updateModal()", "closureModal()", "syncModal()", "checkinNew('u2')", "state.role='mentor';supplyModal('a8')", "cantModal('s1-10-13')", "playVideo('v1')", "visitModal('w1')", "checkinModal('k1')", "regionModal(0)", "regionModal(2)", "inviteModal()", "typeModal()", "addContentModal()", "moduleModal('lm3')", "registerModal()", "ticketModal()", "ticketView('q1')", "faqModal(0)", "readNews('n1')", "placeModal('u11','s12')", "schoolClose()", "suggestModal()"]) { run(call); check(els.modal.innerHTML, `v${v} ${call}`); }
    for (const m of run("MENTORS.map(m=>m.id)")) for (const k of run(`checklist('${m}').map(i=>i.k)`)) for (const r of ["new", "manager"]) { run(`state.role='${r}';itemModal('${m}','${k}')`); check(els.modal.innerHTML, "item " + k); }
  }
  console.log("    " + count + " screens and windows");
});
test("placing a mentor adds that district's requirements to their checklist", () => {
  const { run } = load();
  assert(!run("checklist('u11').some(i=>i.k==='fp')"));
  assert(run("placeMentor('u11','s12')"));
  assert(run("checklist('u11').some(i=>i.k==='fp'&&i.st==='todo')"));
  assert(run("checklist('u11').some(i=>i.k==='sponsor')"));
  assert.equal(run("school('s12').lead"), "u11");
});
test("an under-21 mentor can't be placed in a 21+ district", () => {
  const { run } = load();
  assert(run("ageOf(person('u13'))") < 21);
  assert(/21/.test(run("placementCheck('u13','s13').blocked")));
  assert.equal(run("placeMentor('u13','s13')"), false);
});
test("a late report stays marked late, and a closed school needs none", () => {
  const { run } = load();
  run("var x=dueReports('u1').find(x=>reportState(x).k==='overdue')");
  assert(run("!!x"));
  run("REP(x.id).att='17';applyReport(x.id)");
  assert.equal(run("reportState(x).k"), "late");
  assert.equal(run("reportState(sessionOf('s1-10-11')).k"), "closed");
});
test("student counts must be whole, positive and sensible", () => {
  const { run } = load();
  ["", "-3", "abc", "1.5", "900"].forEach((v) => assert(run(`attProblem(${JSON.stringify(v)})`), v));
  assert.equal(run("attProblem('18')"), null);
});
test("typed HTML is shown as text", () => {
  const { run, els } = load();
  run(`state.role='mentor';THREADS[0].msgs.push(['u1','<img src=x onerror=alert(1)>','now']);go('messages')`);
  assert(!els.view.innerHTML.includes("<img src=x"));
});
test("dropping to a version without the current screen goes home", () => {
  const { run } = load();
  run("state.v=3;state.role='mentor';go('assistant');setVersion(1)");
  assert.equal(run("state.route.s"), "home");
  run("setVersion(3);setRole('school');setVersion(2)");
  assert.equal(run("state.role"), "mentor");
});
test("delivering from storage takes stock off the shelf and only charges the rest", () => {
  const { run } = load();
  run("state.v=2;state.role='manager';supplyAct('r2','store')");
  assert.equal(run("STORAGE.find(s=>s[0]==='Stress balls')[1]"), 35);
  assert.equal(run("reqTotal(SUPPLIES.find(r=>r.id==='r2'))"), 6);
  assert.equal(run("school('s4').budget[1]"), 561);
});
test("a state-specific activity type shows only where it's turned on", () => {
  const { run } = load();
  assert(!run("typesFor(school('s1')).some(t=>t.k==='workforce')"));
  run("flipType(0,'AZ')");
  assert(run("typesFor(school('s1')).some(t=>t.k==='workforce')"));
});
console.log(n + " tests passed");
