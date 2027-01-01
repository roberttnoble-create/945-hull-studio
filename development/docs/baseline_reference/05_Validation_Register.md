# 945 Hull Studio — Validation register
Baseline v1.0 | December 31, 2026

## Validation philosophy
A useful-looking design is not proof of correct geometry, buildability or hydrodynamic performance. Record evidence, test method, input model, observed result, version and limitations. Use independent calculations and physical checks when appropriate. Numerical tolerances are not yet approved; temporary numerical comparisons below are diagnostic, not manufacturing tolerances. Test in development before each release, and preserve known-good designs and prior results.

Status: PASS = passed stated limited test; FAIL = failed; PARTIAL = evidence limited; NOT RUN = planned; N/A = functionality not yet present. No product acceptance is implied by diagnostic PASS.

## v0.1 baseline evidence
Source fetched from GitHub main, 945HullPrototype.html, Git blob SHA 01404f9feefbc00712e42fe1fd823d11586a32d0. Read-only source inspection and targeted Node.js execution of the actual default section-generation functions; not a browser UI test. All geometry tests use the default parameters in the release history unless noted.

| Test | Requirement / backlog | Method and observed result | Status |
|---|---|---|---|
| V-001 | SYS-001/UX-001 | Owner uploaded/used GitHub Pages app and reported a great start. This confirms user-reported basic access, not all iPad functions. | PARTIAL |
| V-002 | GEO-001/004 | Source function sampled at 1,001 longitudinal values, t=0 through 1. All returned finite values; transom and maximum sheer beams are 10 and 12 in. Aft keel Z=0.75 in and straight-run endpoint Z=0. Maximum straight-run residual ≈ 1.67e-16 in. | PASS (limited) |
| V-003 | GEO-002 | At nonzero chine half-beam points, recompute local V angle from atan((chine Z−keel Z)/half-beam). Maximum difference vs returned deadrise ≈ 1.42e-13 degrees (floating-point diagnostic). Endpoints converge to zero beam at forward tip. | PASS (limited) |
| V-004 | GEO-003/004, GEO-B001 | At t=0.997, 0.998, 0.999 (X=47.856, 47.904, 47.952 in), chine exceeds sheer by 0.01446, 0.03587, 0.04765 in. Actual default 41-sample warning returns false. Validity violation and missed warning. | FAIL |
| V-005 | UX-003 | Deliberately extreme inputs: length 48, beam/transom 20, aft/bow sheer 2/3, aft/mid/bow deadrise 35/45/65, other defaults. The 41-sample check detects chine above sheer. This does not address missed narrow defects. | PASS (limited) |
| V-006 | UX-001/002 | Source inspection confirms views use the same section/point functions; no independent browser interaction or visual verification of view scale, clipping or rotation. | PARTIAL |
| V-007 | SYS-002 | Source includes JSON save and load with parameter ranges, but actual iPad round-trip and backward compatibility not tested. | NOT RUN |
| V-008 | GEO-003/005 | Independent fairness, slope/curvature continuity, intersection/closure and manufacturing validity tests. No proof yet. | NOT RUN |
| V-009 | DRW-001 | Full-size plans do not exist in app v0.1. No plot calibration or cutting validation. | N/A |

Notes: V-002/V-003 do not validate physical chine flats, keel landing geometry or finished exterior; those are not modeled. The source-level deadrise calculation is a self-consistency check, not a hydrodynamic prediction. The baseline includes a failure; do not use it as a build-ready hull. No fix or website change was made.

## Proposed engineering acceptance tests for subsequent releases
Actual implementation availability and release scope set when owner approves; do not treat every test as required for v0.2.

| Test | Target | Test method and acceptance evidence | Initial result |
|---|---|---|---|
| V-010 | GEO-002/003 | Compare longitudinal curves vs selected sections and independent dimension calculations. Edit a station numerically and graphically; verify same results, locked values unchanged, intended fair transition and warnings on inconsistent locks. | NOT RUN |
| V-011 | GEO-004 | Vary keel rise and straight-run length; verify slope independently, calculated station heights/slot placement, optional aft deadrise region and fore transition. Ensure no unintentional hook/rocker or inverted sections. | NOT RUN |
| V-012 | GEO-003/005 | Dense and/or analytical checks at stem/transom, curvature/section transitions; compare symmetric sections and inspect 3D mesh closure/hard edges. Include GEO-B001 reproduction. | NOT RUN |
| V-013 | STR-001/002 | Compare cut frame and actual keel slot shapes at several stations; fit 1/8-inch plywood into 3/4-inch deep slots in 1×1/2-inch stock; verify level landing and remaining keel after fairing. Physical samples before accepting joint standard. | NOT RUN |
| V-014 | STR-003/004 | Change one stringer from 1/4 to 1/2 in; verify intersection/slot widths, ligament, geometry reference, panel boundaries, clearances, material/weight and output updates. Change group defaults without losing individual overrides. | NOT RUN |
| V-015 | STR-003/PLK-001 | Physical chine sample: bottom recess/termination, exposed flat, overlapping topsides and fore blend; compare geometry and plan. Verify glue/clamp access and shaped/laminated forward member transitions. | NOT RUN |
| V-016 | STR-001/MAT-001 | Oversize frame using 12×12 plywood; verify stock-fit, alignment/join/backing and cut orientation. Assess actual hand-cut and fairing operation. | NOT RUN |
| V-017 | PLK-001/002 | Flatten cylinder/cone or other independently known developable surface and compound-curved test shape. Quantify length/area distortion, flag unsuitable patterns, validate developed physical panel fit. | NOT RUN |
| V-018 | MAT-001/002 | Validate parts quantity, grain, material shortages, offcuts, buffer and actual layouts; verify bend radius/strain calculations on simple curves, avoid implying breaking limits. | NOT RUN |
| V-019 | PRP-001/002 | Compare shaft-first motor position and orientation to independent trig; verify propeller swept circle/shaft/motor clearances, penetrations and stock mount fit, and fixed dimensions on resize. | NOT RUN |
| V-020 | SUP-001/002 | Remove cabin, check battery/motor/shaft access, coaming overlap and splash protection with physical prototype. Verify templates and deck supports. | NOT RUN |
| V-021 | HYD-001/002 | Use reference prism/simple V hull with known displaced volume and centroid. Compare draft/trim/heel equilibrium and mass moment changes with independent calculation; move battery and test predicted waterline. | NOT RUN |
| V-022 | HYD-002 | Check Froude, prop pitch speed, slip/power/endurance arithmetic and assumptions; test clearly labeled theoretical estimates, not actual performance guarantee. | NOT RUN |
| V-023 | GEO-005 | Enable tunnels and appendages: verify changed frame/skin, cleared props, material and volume/mass integration where appropriate. Disable and confirm recoverability. | NOT RUN |
| V-024 | DRW-001/002 | Check digital PDF dimensions and actual plotted 1-in and 100-mm bars; compare keel, frames and component widths at physical print size, inspect labels, overlap, lineweight and annotations. | NOT RUN |
| V-025 | SYS-002/003/004 | Save/reopen, duplicate/resize independently in length and beam, preserve stock/equipment and customizations, restore older revision, export revision-matched results. Test corrupted/incompatible project warning. | NOT RUN |
| V-026 | SYS-001/UX-001/002 | iPad Safari touch/Pencil and desktop browser; inspect layout orientation, view controls, edit, save/download/reopen, no right-click required. If offline/PWA added, verify installation/storage recovery. | NOT RUN |
| V-027 | DRW-003/SYS-005 | Open PDF/DXF and chosen 3D export in external tools; independently check physical units, geometry, scale, editability caveats and revision. | NOT RUN |
| V-028 | DRW-001–003 | Recreate selected previously built boat with measured dimensions. Compare body plan, cut templates, skeleton fit, weight and waterline if measured. Benchmark selection and tolerances deferred. | NOT RUN |

## Regression and sign-off
For each release: record exact code revision, test environment/browser, test design JSON/revision, test result with reproducible measurements/screenshots, known failures, warning overrides, and owner feedback. Change requirements only by explicit approval. The owner may decide a warning is acceptable for exploration, but do not call missing or invalid cutting geometry build-ready. No physical fit, plot or flotation tests have been performed by the assistant.

### Individual test record template
Test ID:
Requirement/backlog IDs:
Application version + commit/blob:
Test date, device/browser:
Input design file / parameter values:
Expected behavior and tolerance:
Observed behavior and evidence:
Pass/fail/partial/not run:
Follow-up issue or limitation:
Owner review (if physical acceptance needed):
