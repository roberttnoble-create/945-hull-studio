# 945 Hull Studio v0.4 — Construction Geometry

Status: proposed release specification; implementation and acceptance pending.
Baseline: v0.3. Preserve the original HTML and project schema migration path.

## Purpose
Convert the theoretical hull into a configurable keel-and-frame skeleton while repairing station editing. Prioritize construction feasibility and geometry consistency over presentation.

## R1 — Selected Station editor
All five dimensional inputs (keel Z, chine Z, sheer Z, full chine beam, full sheer beam) must apply to the selected station, including transom and bow where geometrically permitted. Explicitly indicate locked or constrained inputs; do not silently ignore edits. Derived deadrise remains read-only. Apply edits atomically, update longitudinal curves and all views, preserve independent transverse profiles, and support undo/redo and save/reopen. Endpoint edits update endpoint controls rather than inserting duplicate pivots. Reject invalid geometry with a specific explanation.

## R2 — Station grid
X is measured forward from the transom in model inches. Physical interior stations lie on X = n/4 inches. Manual insertion and movement snap to nearest grid point; automatic distribution uses grid positions while respecting maximum bay spacing. Preserve exact transom and bow endpoints, including non-grid hull lengths. Avoid duplicate stations; flag short bays. Free longitudinal controls need not snap unless promoted to physical frame pivots. Existing off-grid mandatory pivots require explicit migration preview and approval before geometry changes. Report infeasible spacing rather than violating constraints.

## R3 — Keel definition
Provisional defaults carried forward from discussion: basswood, 0.5 in transverse width, 1.0 in vertical stock height, 0.75 in slot depth, 0.125 in frame thickness, nominal 0.25 in residual stock before fairing. All are configurable. Keel follows a defined longitudinal construction reference, independent of the theoretical hull surface. Show side elevation and transverse section. Generate one top-open slot per eligible physical frame, centered at its station; slot width = frame thickness + configurable fit allowance (default zero). Flag overlapping slots, insufficient residual stock, and end breakout. Transom and bow joints require explicit treatment; do not assume an interior slot is feasible at an endpoint.

## R4 — Frame landing
Generate a centered horizontal landing of width equal to keel width (default 0.5 in) on each eligible frame. Frame enters the keel slot from above, without a reciprocal notch. Landing elevation equals slot floor. Keep theoretical V bottom unchanged. Connect landing ends to the construction frame contour without self-intersection or negative thickness. Flag sections narrower than keel or incompatible with the joint; do not silently distort hull geometry. Show frame and keel together in a dimensioned section. Frame outline is a construction reference until skin offset and fairing are resolved.

## R5 — Geometry architecture
Separate theoretical hull, structural geometry, and cutting geometry. Use one authoritative station/parameter model and derived structural geometry. Preserve v0.3 curve interpolation, transverse profiles, locks, bow termination and existing exports. Store new settings in versioned JSON; load v0.3 without silent shape changes. Construction views: isolated keel side elevation, selected frame section, and 3D skeleton with visibility toggles. Distinguish theoretical and physical contours visually.

## Engineering decision gate
The vertical datum for the keel stock, slot floor, frame landing, and finished outer skin must be explicitly defined before cut-ready output. Suggested provisional convention: choose a configurable construction keel underside relative to theoretical keel Z; derive stock top and slot floor from it. Validate that frame landing joins and keel fairing do not protrude outside the intended construction envelope. Do not claim fabrication readiness until planking thickness, bevels, tolerances and residual strength are addressed. The stock dimensions above are provisional pending confirmation against the original engineering standards.

## Acceptance tests
| ID | Test | Pass condition |
|---|---|---|
| A01 | Edit each station field at interior and endpoints | Valid edits change intended geometry; invalid/locked edits explain why |
| A02 | Select away/back; undo/redo; JSON reload | Values and geometry persist or restore exactly within numerical tolerance |
| A03 | Manual and automatic station placement | All eligible X positions are multiples of 0.25 in; no duplicates |
| A04 | Maximum bay spacing and non-grid bow | No bay exceeds configured maximum; exact bow retained or infeasibility reported |
| A05 | Default keel joint | Width 0.5, height 1, slot depth 0.75, nominal residual 0.25 in |
| A06 | Move/add/delete frame | Corresponding slot and frame geometry update consistently |
| A07 | Change frame thickness and keel width | Slot width and landing width update; invalid joints flagged |
| A08 | Landing geometry | Centered, horizontal, aligned to slot floor; no theoretical hull change |
| A09 | Narrow bow, close frames, steep keel | Invalid joints flagged, not exported as valid cutting geometry |
| A10 | v0.3 regression | Existing geometry and save/load tests pass; migration preserves hull unless explicitly approved |
| A11 | Browser interaction | Actual Safari/iPad and desktop browser editing verified; record browser/version and outcomes |
| A12 | Construction views | Keel, frame and skeleton agree numerically and visually |

## Release deliverables
Standalone v0.4 HTML, recoverable v0.3 HTML, versioned example JSON, validation harness and results, release notes, migration notes, known limitations. Record actual pass/fail/not-run results; automated geometry tests do not substitute for browser interaction tests.

## Out of scope
Production-ready cut templates, stringer notch fabrication, plank development, skin offsets, bevels, strength certification, hydrostatics and CAD export unless separately approved. Existing stringer reference geometry remains available.

## Release gate
Do not label the release fabrication-ready. If browser testing or joint datum validation remains outstanding, label it an evaluation release and list the unverified workflows. Preserve the v0.3 baseline and do not overwrite the live release without owner approval.
