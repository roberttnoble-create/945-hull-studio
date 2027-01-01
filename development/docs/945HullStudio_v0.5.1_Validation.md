# v0.5.1 validation and acceptance record
**Executed December 31, 2026. Node v24.24.0 on Linux.** Tests target the exact bundled HTML or actual headless modules as indicated. Check manifest for source, fixture, result and artifact hashes. Diagnostic comparison tolerance 1e-7 in applicable units, not machining tolerance.

| Gate | Result | Evidence |
|---|---|---|
| SYS-01 baseline hash | PASS | results/baseline-hashes.txt: all nine original files match |
| Original historical suite | PASS | results/baseline-regression.txt: 19/19, exact historical harness |
| Candidate historical suite | PASS | results/legacy-regression.txt: 19/19, exact historical harness against built HTML, simulated DOM (not actual browser) |
| G-00 original/extracted evaluator | PASS | tests/equivalence.cjs, results/equivalence.txt, fixtures/equivalence-fixtures.json. Independent original source executed in VM; direct Node module imports. 15 frozen fixtures, 1001 evenly spaced X plus knots, physical station centers and extrema, 9 transverse samples per X, half/full, caps, analytic coefficients, extrema, member coordinates, stock, joints, world geometry, diagnostics, exact CSV strings/error guards. 5,184,374 finite scalar comparisons, max delta 0; 2 matching nonfinite values in invalid PINCH construction. DIP36 direct spline/bounded evaluation and original-vs-new station edit. Model input unchanged in these fixtures. |
| SYS-02 historical default compatibility | PARTIAL | results/migration.txt: exact archived 0.2, 0.3, 0.4, 0.4.1 source-generated defaults; 20,020 longitudinal values, max 3.775e-15 inches. Old grid-free physical stations may change under original approved migration; no new old-shape evaluator beyond legacy interpolation; complete old transverse/topology compatibility not established. |
| SYS-03 schema and history | PARTIAL | Existing station apply/undo/redo/roundtrip tests; direct import rejects unsupported version, duplicate frame, dangling ref, off-grid v4; no new revision/override/invalid-draft mechanism. |
| SYS-04 migration approvals | PARTIAL | Attached off-grid profile rejected without approval and snapped with approval on clone; old document retained. Full new schema/algorithm conversion previews deferred. |
| SYS-05 packaging / reference export | PASS for extraction scope | deterministic offline HTML build, syntax and title/header check, exact CSV semantics, historical guard tests; new export revision metadata deferred. |
| VIS-01 / UX-08 desktop | NOT RUN | results/browser-smoke.txt records actual attempted launch blocked: no Chromium binary. Playwright test supplied, not asserted correct until run. No real-browser layout or pointer behavior results. |
| UX-08 iPad | NOT RUN | No iPad/Safari/Pencil available. |
| UX-01–03, UX-07/09 guided workflow | NOT RUN | Routing design sketch only, candidate keeps legacy interface. |
| Remaining new geometry / frame / joint gates G-01–13 except G-00; F/K/VIS/UX | NOT RUN as corrective acceptance | Prior harness exercises subsets, but no new corrective implementation or mathematical approval. |
| PHY-01/02/03 | NOT RUN | Physical samples, fit, strength and calibrated templates not verified. |

## Recorded legacy defects (preserved)
- DIP36 smooth Z minimum −4.1508043 at X30.3373157; bounded −2.4083 at X24.7 (does not solve derivative conflict).
- PINCH X12 both half-beams zero, positive vertical heights; legacy geometry errors empty. Two matching nonfinite construction estimates are not valid measurements.
- TUMBLE actual half breadth 6.4678223 > sheer 5.9356534 and chine 4.9999912. Existing plan fill still follows sheer; no corrected silhouette.
- Free geometry knots at X15.11/15.14 create frames at X15/15.25. This contradicts the later independent layout decision.
- LOCK: first keel straight run bound at 33.5, outgoing start locked, adjacent station edit changes slope −0.02238806 to −0.02089552. Not fixed.
- NO-STOCK: stock null and zero physical 3D paths. FALLBACK: provisional 70% extent warning. Default at slot X33.5 estimated faired residual .0159549248″. Default raw extrusion/landing blend is only a construction reference.
- The exact screenshot projects were not provided; DIP36 is rounded reconstruction, other fixtures characterization. No continuous-domain guarantee: densely sampled comparisons verify equivalence, not fair surfaces, structural adequacy or manufacturing correctness.

## Evidence reproducibility
Core regression and build commands in README. Baseline files in recovery are never regenerated. Fixtures include exact IDs used by equivalence test. Migration test generates actual archived defaults with deterministic seeded random; stores them in fixtures/archived-defaults.json. Browser harness attempts file open, SVG comparison, station editing, history, visibility, downloads. If executable becomes available rerun; log actual browser/OS and inspect. Actual iPad acceptance must be performed with owner independently.
