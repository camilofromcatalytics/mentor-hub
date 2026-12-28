# HealthCorps Mentor Hub: prototype

Clickable prototype of HealthCorps' mentor platform, rebuilt in December 2026 from their full brief and the December 21 call. It replaces the earlier prototype, which came from a one-email brief and is still in git history.

- Open locally: `open mentor-hub.html`. No build step.
- Deployed on Vercel; `/` serves `mentor-hub.html`.
- Nothing you enter is saved. Reload to reset.
- Tests: `node tests/smoke.cjs`

## Using it
- **v1 / v2 / v3** at the top changes what the prototype shows. **What's in v1** opens the full list of what that version includes and leaves out.
- **View as** switches between new mentor, mentor, program manager and national staff. School contact appears in v3.
- Links remember the version, view and screen, for example `#v2/manager/supplies`.

## A good walkthrough
1. Program manager, Schools, Roosevelt Middle School, Compare mentors, place Jordan.
2. Open Jordan's checklist: fingerprinting and the school steps have appeared.
3. Mentor, open the overdue report, send it.
4. Program manager, Weekly review: the report is in, and still marked late.
5. National staff, Program setup: turn on Workforce exposure for AZ, and it shows on Maya's next report.

## Where things live
| File | What it holds |
|---|---|
| `js/versions.js` | The only feature list. Move a feature by changing its `v`; the screens and the window both follow. |
| `js/data.js` | Sample people and schools, and the rules for checklists, late reports and placement |
| `js/content.js` | Sample curriculum, videos and FAQs |
| `js/mentor.js`, `js/manager.js`, `js/national.js`, `js/later.js` | Screens |

## To confirm with HealthCorps
- The v1 / v2 / v3 split is Catalytics' proposal.
- Brand colors and fonts were read off healthcorps.org.
- Reports count as late after two days, the supply approval limit is $150 and the stipend is $400. All three are placeholders.
- Attendance is a headcount with an optional photo of the sign-in sheet, which can show students' names. Needs legal review.
- Mentor and school counts (158 and 312) are sample figures near the brief's 150+ and 300+.
