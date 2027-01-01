# 945 Hull Studio — Development backlog and feedback
Baseline v1.0 | December 31, 2026 | Current app: v0.1, frozen for owner evaluation

## How to use this record

Do not edit the app just because an observation arrives. Capture the raw feedback, then interpret it with the owner. Each item gets a unique issue ID (category prefix plus B-number, e.g. GEO-B004). Core requirement IDs stay distinct from backlog IDs.

Status: **Inbox** = raw note; **Needs decision** = ambiguity/dependency; **Ready** = understood with acceptance criteria; **Approved** = specifically included in a release; **In development**; **In validation**; **Released**; **Deferred**; **Closed**. Priority: P0 = blocks valid geometry/critical regression; P1 = core workflow; P2 = useful later enhancement; P3 = optional. Priority and candidate release may change during review. No active coding or release is authorized by this register alone.

## Feedback from the owner

Submit as many or as few notes as you want, typed or dictated here, with sketches or screenshots if useful. You do not have to format or classify anything. If possible, save the design JSON before changing it so we can reproduce geometry issues. The current application has Save design / Open design but no autosave; keep backups.

**Optional quick note template (copy into Notes, email draft or chat):**

- What I was trying to do:
- What I noticed or wanted:
- What I expected instead:
- Optional: how important it is (must-have, useful, someday), relevant view, screenshot/sketch or saved JSON.

Example (illustrative only): "Trying to reduce aft deadrise. I want the chine held fixed while the keel moves — the current control changes something I intended to leave alone. Must-have." Assistant would turn that into a requirement-linked issue and ask owner to confirm behavior. No need to fill every field or write acceptance criteria yourself.

When you return, say **“Capture feedback only”** for brainstorming or **“Review the backlog”** to organize what to implement. Say **“Approve the next release scope”** only when ready. There is no deadline or required volume of feedback. Multiple notes in one message are welcome.

## Initial evaluation checklist (optional, not homework)

1. Create one hull you recognize: explore length, beam, transom beam, bow height and keel rise.
2. Examine profile, plan, body plan and 3D wireframe. Notice what feels visually wrong, what you cannot control, and whether navigation is natural on iPad.
3. Try changing individual parameters you already use in paper drawings: what should remain fixed, what should move? Save a before/after design.
4. Look at station values and compare one or two to your expectations. Note missing units/labels or difficult touch controls.
5. Try saving and reopening a JSON. Note whether you're comfortable retrieving it.
6. Sketch the ideal screen and/or outline the actual full-size views you use in your shop whenever ready.

Do not use v0.1 as a cutting template; it does not generate construction plans.

## Backlog register

All entries below are proposed starting inventory derived from the requirements, **not** an approved next-release scope. Only GEO-B001 is a confirmed observed software defect from source-level baseline checks. Other shortcomings are known implementation gaps or candidate enhancements, not new user complaints.

| ID | Requirement | Work / need | Priority | Status | Proposed milestone |
|---|---|---|---|---|---|
| GEO-B001 | GEO-003/004 | Fix bow chine crossing above sheer; improve warning sampling and endpoint checks. | P0 | Ready for review | v0.2/0.3 |
| UX-B001 | UX-001/003 | Readable calibrated views, shared scale/axes/units, waterline and station labels; iPad touch layout. | P1 | Proposed / needs decision | v0.2 |
| GEO-B002 | GEO-002/004 | Independent keel, chine, sheer and beam controls; inclined straight run and optional constant-aft-deadrise constraints. | P1 | Proposed / needs decision | v0.2–0.3 |
| GEO-B003 | GEO-003/UX-001 | Editable station table, selection and body plan, parameter-driven sections and synchronized drawing editing. | P1 | Proposed / needs decision | v0.2–0.3 |
| GEO-B004 | GEO-003 | Fairing/local influence, locks, derived geometry/conflict handling, advanced cross-section controls. | P1 | Proposed / needs decision | v0.3 |
| GEO-B005 | GEO-005 | Curved topsides, flare/tumblehome, stem and transom controls; validate continuity and symmetry. | P1 | Proposed / needs decision | v0.3 |
| UX-B002 | UX-002 | Rotatable shaded surface/wireframe, component inspection and property selection as structure arrives. | P1 | Proposed / needs decision | v0.3–0.4 |
| SYS-B001 | SYS-002 | Schema, backups, provenance, save/reopen regression tests. | P1 | Proposed / needs decision | v0.2 onward |
| SYS-B002 | SYS-003/004 | Family templates, project duplication, independent length/beam derivative; inheritance and component IDs. | P1 | Proposed / needs decision | v0.2 onward |
| SYS-B003 | SYS-001 | Add installable/iPad-friendly deployment, assess offline storage/backup behavior. | P2 | Proposed / needs decision | later |
| STR-B001 | STR-001/002 | Generate frames/keel from hull reference; spacing/count, three frame types, actual transverse slots and flat landing. | P1 | Proposed / needs decision | v0.4 |
| STR-B002 | STR-003/004 | Chine and stringer paths, recessed notches, forward hybrid members, auto backing and connected property editing. | P1 | Proposed / needs decision | v0.4 |
| STR-B003 | STR-005 | Transom construction and supported reinforcement interfaces. | P1 | Proposed / needs decision | v0.4 |
| DRW-B001 | DRW-001/002 | Full-size master/building-board/part views; confirm exact views with owner; vector PDF plus print calibration. | P1 | Proposed / needs decision | v0.5 |
| DRW-B002 | DRW-002/003, SYS-005 | Illustrated instructions, part/material IDs, revision output, DXF and eventually FreeCAD-compatible export. | P1 | Proposed / needs decision | v0.5–0.8 |
| PLK-B001 | PLK-001/002 | Stock-aware seam layout, development error metrics, full-size panel patterns, segmentation/trim. | P1 | Proposed / needs decision | v0.6 |
| MAT-B001 | MAT-001/002 | Material bank, editable cutting layouts and purchase quantities, bend advisories. | P1 | Proposed / needs decision | v0.6 |
| PRP-B001 | PRP-001/002 | Shaft-first propulsion geometry, swept clearance, mounts, equipment positions and batteries. | P1 | Proposed / needs decision | v0.7 |
| HYD-B001 | HYD-001/002 | Static flotation, mass estimates, CG, predicted waterline and theoretical performance estimates. | P1 | Proposed / needs decision | v0.7 |
| GEO-B006 | GEO-005 | Optional simple tunnels and predefined appendages, outputs and weight. | P2 | Proposed / needs decision | v0.8 |
| SUP-B001 | SUP-001/002 | Deck/cabin modules, openings/coaming and serviceability. | P1 | Proposed / needs decision | v0.8 |
| SYS-B004 | SYS-002/DRW-003 | Repeatable publication/rollback and test evidence, solve GitHub write workflow before automatic publishing. | P1 | Needs decision | before next release |
| DRW-B003 | DRW-001–003 | Benchmark existing boat and physical fit/plot checks; select boat later. | P1 | Deferred selection | v0.9 |

### GEO-B001 — Confirmed geometry defect
- Source: actual v0.1 repository file; blob SHA 01404f9feefbc00712e42fe1fd823d11586a32d0. See validation V-004.
- Reproduction: reset defaults (48-inch length, 12-inch beam, 10-inch transom, 0.75-inch rise, 0.72 straight-run fraction, 5-inch aft sheer, 8-inch bow sheer, 10/16/40-degree deadrise, 1.1-inch flare). Dense sampling of section(t) at 0.001 intervals found chine Z > sheer Z near X=47.856, 47.904 and 47.952 inches. The 41-sample on-screen check returns false.
- Expected: appropriate forward transition with no inverted topside section, and reliable advisory detection for invalid geometry. If a requested constraint is impossible, preserve the requested values and report it. Do not silently reshape existing saved designs.
- Proposed acceptance: documented test against default inputs, finer sampling/analytical checks around endpoints, edge-case warnings, and view/section consistency. Existing default design migration needs explanation if behavior changes. Not fixed; app frozen.

## Release scope template (for joint approval)

Release:
Goal:
Included backlog IDs:
Explicitly excluded:
Required decisions:
Acceptance/validation IDs:
Compatibility and migration:
Known limitations:
Approver/date: pending
Publication authorization: pending

## Candidate roadmap, subject to testing

v0.1 proof of concept (current); v0.2 hull design workspace; v0.3 geometry refinement; v0.4 construction skeleton; v0.5 printable plans; v0.6 planking/materials; v0.7 marine engineering; v0.8 complete yacht; v0.9 construction validation; v1.0 first validated usable release. This is directional, not a schedule or fixed set of commitments. Dependencies and evidence may reorder work.

### Feedback inbox — empty
The user has reported that the prototype is a great start. No specific usability change has yet been requested since the freeze. Record future notes here verbatim with source date/version and attachment references, then translate and confirm before implementation.
