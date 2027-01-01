# 945 Hull Studio v0.5.2 — Validation record
**December 31, 2026 | numerical and simulated UI checkpoint**

| Gate | Result | Evidence |
|---|---|---|
| SYS-01 recovery | PASS | Original v0.5.1 complete release checksum manifest verified in untouched baseline; its HTML & ZIP copied exactly. Nine historical v0.4.1 manifest files match. |
| Engine byte identity | PASS | results/engine-byte-equivalence.txt: every pre-existing CommonJS source module same bytes as v0.5.1. Presentation-only app.js/shell, workspace module and build version changed. |
| Original regression | PASS | results/legacy-regression.txt: 19/19 exact historical cases against built standalone. |
| Guided VM regression | PASS | results/guided-workspace.txt: 14/14 cases (includes syntax/archive gate). Navigation all seven stages, no doc/history mutation, drawing selector and stage preferences, advanced disclosure/drafts, curve edit and SVG update, station invalid draft, stale draft explicit restore, undo/redo, diagnostic/plan access, name metadata, basic generator (all existing advanced fields), exact hidden curve X on value-only edit. |
| G-00 engine equivalence | PASS | results/equivalence.txt: direct Node model vs exact v0.4.1 archived original evaluator. 15 fixtures, 5,184,374 finite scalar comparisons, max delta zero, 2 matching nonfinite legacy values. Not mathematical acceptance. |
| SYS-02 migration | PARTIAL | results/migration.txt: 20,020 actual archived longitudinal values v0.2–0.4.1 vs current, maximum delta 3.774758283725532e-15″; legacy migration approval/schema cases pass. Physical migration changes may persist. |
| SYS-03/06 persistence / transactions | PARTIAL | Existing JSON and undo/redo regression plus UI stage/draft/name metadata tests. No universal draft schema or revision provenance. New open/replace confirmation and duplicate/download included; actual download not run due browser availability. |
| SYS-05 build/references | PASS for scope | results/build.txt: repeat build same SHA-256, manifest. Standalone inline source, same export calculations and gates. Actual browser download not tested. |
| UX-01–07 guided workflow | PARTIAL | VM tests above exercise actual handler code but no owner or browser rendering/device acceptance. Unimplemented solver-dependent settings not claimed. |
| UX-08 real desktop/iPad | NOT RUN | results/browser-smoke.txt: Playwright launch blocked, Chromium executable absent. tests/browser-smoke.cjs includes actual-browser SVG equality, navigation, draft/edit/history, downloads, visibility and responsive viewport checks for future run. A simulated viewport is not iPad Safari. |
| UX-09 owner flow | NOT RUN | Owner review requested; no acceptance presumed. |
| G-01–13 corrective except G-00, F/K/VIS, PHY | NOT RUN as corrective gates | No engineering correction or physical test performed. Known defects intentionally preserved. |

## Run locally
See README. Use Node v24.24.0; no dependency install for core build/regressions. Optional Playwright with a working local Chromium. No live deployment.

## Manual owner/browser checklist
- Open standalone HTML offline, check all seven stages on iPad landscape/portrait and desktop. Use Setup to start without advanced controls.
- Choose Structural Design before Hull Envelope, then Plans; verify no model change or forced process. Change drawings and return to prior stage.
- Select a curve in drawing and list; edit its value and exact reference, lock/unlock where supported; drag and cancel. Check station numeric edit and synchronized body/section/plan/3D.
- Open local advanced keel controls, type a draft, visit another stage and return; verify draft remains, then apply. Repeat with an actual intervening geometry edit and confirm stale draft requires explicit restore/discard.
- Change frame spacing and manually add/move frame using existing grid policy; inspect joint placement/diagnostics; do not treat visible geometry as cut-ready.
- Verify UI warnings remain visible and review routes to the relevant editor; construction plans indicate deferred.
- Undo/redo, save JSON, save separate copy and reopen. Export reference CSV only when permitted by existing gates. Try generator cancel/replace confirmation.
- Confirm controls accessible via touch/keyboard and no screen clipping or unintended scroll/zoom. Measure latency on actual devices; report failures, do not advance blindly.

## Known test constraints
Original and new VM tests use a lightweight DOM stub. They do not validate browser layout, actual nested details, SVG pointer event geometry, native dialogs, file download/selection, or assistive technology. The independent numeric test includes known-invalid PINCH construction nonfinite values, matching both versions—never valid measured residuals. No actual user projects beyond supplied fixture/characterizations. Full engineering test IDs and prior backlog preserved in original Foundation documents and updated Roadmap.
