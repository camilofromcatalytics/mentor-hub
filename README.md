# HealthCorps Mentor Hub: prototype

Clickable prototype of HealthCorps' mentor program platform, in HealthCorps'
brand. Phase 1 covers HealthCorps staff and mentors. School staff and students
come in later phases.

Single self-contained file: `mentor-hub.html`. No build step, no dependencies
beyond Google Fonts.

- Open locally: `open mentor-hub.html`
- Deployed via Vercel; `vercel.json` rewrites `/` to `/mentor-hub.html`.
- Switch between the mentor and staff views with **View as** at the bottom of
  the sidebar. Nothing you enter is saved; reload to reset.
- The mentor workspace works in a phone browser (under 760px wide), because
  mentors use their phones and nothing needs installing.

## Updated after the Dec 7, 2026 call

Changes driven by the call with Sarah Martin, Amy Braun and Bryce Baker:

| They raised | Where it is in the prototype |
|---|---|
| Mentors should feel part of one national movement, not a single school | **Community** feed (mentor and staff), with "From the Corps" on the mentor's Today page |
| Field photos, shared social-media style, land with marketing and development | Photos from reports and posts go to the staff **Media library**, tagged by school, pillar and mentor |
| Under-18 media releases | A photo can't be posted or submitted without the release confirmation, and can't be approved for outside use until staff confirm the release |
| Know which sessions should have happened, without counting forms | **Expected vs. received** on the staff dashboard: two school weeks of sessions, reports in, reports due and reports missing |
| Real-time impact numbers for grants | **Reports → Impact summary for grants**, including a ready-to-paste paragraph |
| Student surveys (Qualtrics, SurveyMonkey) in the same database | **Reports → Student survey results**, with a CSV import that drops student names |
| Leadership visibility into all communication (HR) | Messages and posts are marked as on the record; Hide keeps the post in the record; everything is in the audit log |
| Minors' data, MFA, encryption, school firewalls | **Settings → Security & privacy** |
| Keep LearnUpon, don't rebuild the LMS | Training completion syncs from LearnUpon (Settings → Integrations) |
| Schools start in waves, August to October | Launch wave column on **Schools** |
| TB tests in California | TB test row in mentor clearances (required only at California sites) |
| Mentors use their phones; web app vs. native undecided | Mentor screens run in the phone browser |

Later-phase items from the call are only signposted: stipends through bill.com,
auto-tagging of photos, and drafted donor updates.

## Assumptions to confirm with HealthCorps

- Brand colors and fonts were read off healthcorps.org; HealthCorps hasn't
  confirmed them. The site's display face is a custom Wix font, so Barlow
  Semi Condensed stands in for it.
- The magenta and blue are slightly darkened for buttons, so white text on them
  meets WCAG AA contrast.
- Program scale (about 300 mentors, 300 schools, 12 states) is as stated on the
  call. The seed data covers only a slice of it, and the survey results and
  feed posts are illustrative.
- The launch-wave dates (Aug 3, Sep 14, Oct 5) are placeholders.
