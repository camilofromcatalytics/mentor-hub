# Mentor Platform Rebuild Implementation Plan

> **For agentic workers:** executed natively in one session (superpowers:executing-plans).

**Goal:** Replace the Mentor Hub prototype with one built from the December 2026 brief, switchable between v1, v2 and v3.

**Architecture:** `mentor-hub.html` is a shell that loads `assets/app.css` and classic scripts from `js/`. Screens are functions returning HTML strings. `js/versions.js` holds the only feature list; `has(key)` gates screens and the modal renders from the same list.

**Tech Stack:** HTML, CSS, vanilla JS, Node (tests only, no packages).

**Spec:** `docs/superpowers/specs/2026-12-28-mentor-platform-rebuild-design.md`

## Global Constraints
- No build step or packages; opens from disk and on Vercel at `/`.
- No prices for the build anywhere. Sample data is labeled as sample.
- User-typed text goes through `esc()`.

## Review Focus
- Switching to a lower version while on a screen it lacks: go to that role's home.
- Placing an under-21 mentor in a 21+ district: blocked, with the reason.
- Submitting an empty or negative attendance count: inline error, not saved.
- HTML typed into a report or message: shown as text.
- A phone-width screen: no sideways page scroll.

## Tasks
- [x] **1. Shell, styles, version list.** `js/versions.js` (`FEATURES`, `VERSIONS`, `has(key)`, `versionModal(v)`), `js/core.js` (`go`, `setRole`, `setVersion`, `render`). Test: every feature has an area, a version 1-3 and a description.
- [x] **2. Data and rules.** `js/data.js`: `checklist(mentorId)`, `reportState(session)`, `placementCheck(mentorId, schoolId)`. Tests: placement adds the district's requirements; a late submission stays late; under 21 is blocked.
- [x] **3. Mentor screens.** `js/mentor.js`: checklist, home, calendar, session, report, batch reports, library, supplies, messages, training.
- [x] **4. Manager screens.** `js/manager.js`: weekly review, pipeline, mentors, schools, placement, supplies, site visits, check-ins, stipends.
- [x] **5. National and v3 screens.** `js/national.js`, `js/later.js`.
- [x] **6. Smoke test and browser check.** `node tests/smoke.cjs` renders every screen for every role in every version: no exceptions, no `undefined` or `NaN`, every click handler exists. Then a real browser at laptop and phone width.
- [x] **7. README, commit, publish.**
