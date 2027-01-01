# v0.5 Consolidated development backlog
**Issue 1.0 | December 31, 2026 | planning register; not implementation approval**

Current app v0.4.1 is an evaluation build, release/deployment not verified. Original requirement IDs, original backlog “-B” IDs and handoff IDs are retained. This file adds v0.5 candidates and cross-references rather than changing historical records. Status **Partial** = implementation exists but lacks acceptance, **Open** = missing/known defect, **Decision** = needs owner/engineering decision, **Deferred** = legitimate later requirement, **Pending** = owner/device/physical acceptance not obtained. All work below is proposed for the indicated increment; individual scope approval pending.

## 1. v0.4.1 handoff items — all retained
| ID | State | Priority | v0.5 action and acceptance | Target / tests |
|---|---|---|---|---|
| GEO-01 | Partial | P0 | Bounded auto interpolation; analytical extrema derivatives close/equal knots and DIP36; preserve legacy mode. | 0.5.2 G-01/02/03/11 |
| GEO-02 | Partial | P0 | Shared slope concave/convex/manual modes, explicit tangent and peak conflicts. | 0.5.2 G-04/05/06 |
| GEO-03 | Open | P0 | Intentional corners explicit, continuous tangents where feasible, reject incompatible locks/monotonicity. | 0.5.2 G-03/06 |
| GEO-04 | Open | P0 | Diagnostics for unintended extrema, inflections, tangency and locality; curve/segment IDs, preserve designed rocker/hook. | 0.5.2 G-02–05/08 |
| STR-01 | Partial | P0 | Absolute stock world XYZ, explicit raw/seat/fair references and actual orientation; resolve O-02. | 0.5.4 K-01/02/04/VIS |
| STR-02 | Open | P0 | Explicit straight stock/run vs curved theory; no 70% fallback; manual conflicts and forward deferred joint. | 0.5.4 K-05 |
| STR-03 | Partial | P0 | Frame landing floor/width, actual face targets, fairing/residual, web, breakouts and contact. Physical verification separate. | 0.5.4 K-02–07/PHY-01/02 |
| STR-04 | Partial | P0 | Invalid/unavailable/deferred keel joints cannot hide frames; distinguish reference/invalid/unknown. | 0.5.4 K-08/VIS-02 |
| VIS-01 | Open | P0 | Numerical absolute projection agreement and actual iPad/desktop (view toggles, scale, touch). | 0.5.4–5 VIS-01–03/UX-08 |
| GEN-01 | Partial | P0 | Field-level errors, invalid draft preservation, zero-peak and valid tumblehome. | 0.5.2 G-07/UX-05 |
| UI-01 | Pending | P0 | Five dimension editor incl permissible T/B, locks, bidirectional sync, persistence/undo/selection/touch. | 0.5.3/5 F-05/UX-04–09 |
| SYS-01 | Partial | P0 | Preserve grid, construction references, old projects unchanged until explicit conversion, independent mode migration tests. | 0.5.1/5 SYS-01–05 |
| SYS-02 | Open | P1 | Correct header/version/schema distinctions and harness comments; reproducible hashes/release notes. | 0.5.1/5 SYS-01/05 |
| STR-05 | Deferred | P1 | Actual stem/transom, solid/open/U topology, member widths, notches, chine/backing, splits. | After v0.5, prior V-013–016 |
| FAB-01 | Deferred | Later | Skin offsets, true fairing/bevel cut part geometry, actual fit/strength/kerf, patterns and print validation. Reference face/fairing diagnostics in v0.5 only. | After v0.5, PHY-01–03/V-017/024 |
| FUT-01 | Deferred | Later | CAD/PDF/DXF, material bank, deck/cabin, equipment, hydrostatics/performance, layout/build guide. | Original R01–R10; V-014–028 |

## 2. Independent review findings and new v0.5 work
| New ID | Priority/state | Evidence or requirement | Action / target |
|---|---|---|---|
| ARC-01 | P0 Open | Monolithic geometry/construction/DOM/state coupling; render refreshes frames. | Extract headless modules, snapshot contracts; no model mutation in render. 0.5.1 G-00/SYS-01. |
| ARC-02 | P0 Open | Inconsistent edit validation (some curve/drag changes do not use station transaction); geometry invalid drafts vs committed unclear. | One typed command/draft/transaction/history engine; no silent overwrite. 0.5.1–5 UX-05/06, SYS-03. |
| GEO-05 | P0 Open | PINCH: X12, both half-beams zero with positive heights; validator reports no errors. | Reject interior zero-area/degenerate sections; 0.5.3 G-09/10/12. |
| GEO-06 | P0 Open | Current transverse checks sample X, even though exact transverse extrema checked at sampled X; local invalid interval may evade. Risk not a reproduced exact missed narrow case. | Adaptive/analytic bounds, convergence and unknown states; 0.5.3 G-12. |
| GEO-07 | P0 Open | Actual plan fill follows sheer only; TUMBLE mid-breadth 6.4678 > sheer 5.9357 and chine 5.0. | Distinguish reference lines and actual maximum projected envelope; 0.5.3 G-13/VIS-03. |
| GEO-08 | P0 Open | Current explicit up/down can override designated peak's slope; independent segment clip breaks C1. Default K join at X33.6 jump ~0.02232 in/in. DIP36 cubic minimum -4.1508 vs bounded -2.4083. | Explicit constraint/intent contract, no silently satisfied conflicting set; 0.5.2 GEO-01–04/G-03–06. |
| GEO-09 | P0 Open | Confirmed lock defect: locked straight first span slope changed from -0.02238806 to -0.02089552 in station endpoint edit. | Separate straight, point lock and absolute segment lock; test related endpoints, tangent, frame, resize. 0.5.2 G-06. |
| FRM-01 | P0 Open | Free knots at 15.11 and 15.14 created nearby frames at 15.0 and 15.25; design decision D-05 supersedes. | Separate layout from free controls; explicit binding; 0.5.3 F-01–06. |
| FRM-02 | P0 Open | Automatic station IDs often regenerate; independent profile anchors need separation from passive frames. | Deterministic persistent IDs, overrides/detachment/resize rules; 0.5.3 F-03/04/SYS-04. |
| STR-06 | P0 Decision/Open | Current default near X33.5 estimated min faired edge residual .015955″ (not .047″ historical v0.4 value); raw .248605″; frame blend gap max ≈.19435″. No proof of actual fit. | Model H/R/F separately, show independent residual and unsupported contact; settle O-02 and physical O-01/03 later. 0.5.4 K-04/07/PHY. |
| STR-07 | P0 Open | Duplicated center outline at frame faces; measured forward sheer Y discrepancy .016703″ at X33.5, relative to actual face target. Raw extrusion can be legitimate, not a fair-fit target. | Independent front/back target profiles, trim allowance/shortage; 0.5.4 K-07. |
| STR-08 | P0 Open | Stock-null early return drops all frames (9 physical stations, zero physical paths in NO-STOCK); v0.4 omitted invalid/deferred rows. Exact screenshot project unknown. | Frame entity independence, visibility status; 0.5.4 K-08/VIS-02. |
| STR-09 | P0 Open | Fallback 70% with warning can still produce “valid” reference, observed in fixture with free exact collinear span. | Explicit auto extent rule and invalid/unresolved result; 0.5.4 K-05. |
| UX-04 | P0 Open | D-08 owner-approved guided UI and simple defaults, local complexity, free navigation. | Seven stages progressively functional, one canvas and context, no inert advanced fields; 0.5.1/2–5 UX-01–09. |
| UX-05 | P0 Open | Editing a point can parse rounded display values even if untouched; drafts/locks inconsistent; model recalculated on view change. | Full precision, changed-field-only commit, reversible local overrides, display vs model separation; UX-03–07/SYS-03. |
| MIG-01 | P0 Open | v0.4 and v0.4.1 share schema version 4 but older code rejects newer interpolation value; previous migration tests compare new evaluator to itself for portions of workflow. | Explicit schema/algorithm version, original-vs-new oracle, consent and layout migration preview; 0.5.1/5 SYS-02/04. |
| VAL-01 | P0 Open | 19/19 prior regression suite passes despite confirmed defects. Actual iPad, physical fit and exact screenshot JSON not available. | Independent reference geometry, regression, adaptive tests, real browser/owner review; all v0.5 tests NOT RUN. |

Historical user screenshots: IMG_0182 endpoint Apply disabled in v0.3; v0.4 handler fixed in simulated tests, actual owner acceptance outstanding. IMG_0183 invalid max chine/transom values caused generic message; improved v0.4.1 partially. IMG_0184 localized dip reproduced using rounded fixture only. IMG_0185 missing frames/keel concern has credible source explanations but exact project JSON unavailable; request saved source if user can retrieve it, not required to begin independent simple tests. These are not proof of exact screen reproduction.

## 3. Original backlog IDs — full crosswalk
Retain all original IDs; earlier milestone labels are historical, not promises. Rows marked partial have no final acceptance.
| Legacy ID | Requirement | Consolidated disposition / milestone |
|---|---|---|
| GEO-B001 | GEO-003/004 | P0 partial; old bow chine inversion; GEO-01/04/05/06, G-08–12; 0.5.2/3. |
| UX-B001 | UX-001/003 | P0 partial; VIS-01, UX-04/05; calibrated views/touch 0.5.5. |
| GEO-B002 | GEO-002/004 | P0 partial; curves/straight run/deadrise 0.5.2/3; full aft constant-deadrise constraint remains open if not in core. |
| GEO-B003 | GEO-003/UX-001 | P0 partial; UI-01/F-05/UX-04, 0.5.3/5. |
| GEO-B004 | GEO-003 | P0 partial; GEO-02/03/04/09, independent shape locality, 0.5.2/3. |
| GEO-B005 | GEO-005 | P0 partial for core curved sides/closure; actual curved/raked transom and chine flat later. |
| UX-B002 | UX-002 | P1 partial; existing rotatable wireframe/visibility, physical inspector in v0.5; true shaded surface and complete part editing later if not needed. |
| SYS-B001 | SYS-002 | P0 partial; SYS-01/MIG-01; versioned save/open/duplication and provenance 0.5.5. |
| SYS-B002 | SYS-003/004 | P1 open; IDs/overrides architecture now, family library and independent derivative length/beam workflows later (core length/beam edit supported). |
| SYS-B003 | SYS-001 | P2 deferred; installable PWA/offline storage strategy; standalone local HTML remains requirement now. |
| STR-B001 | STR-001/002 | P0 partial for frames/keel reference, STR-01–04/FRM-01/02; frame topology and actual cuts later. |
| STR-B002 | STR-003/004 | P1 deferred; preserve reference stringer layout, real paths/notches/chine relief/backing/forward hybrid members and connected editing later. |
| STR-B003 | STR-005 | P1 deferred; transom structure and penetrations. |
| DRW-B001 | DRW-001/002 | P1 deferred (was candidate v0.5); actual full-size master/building-board/part drawings and vector PDF with calibration after foundation. |
| DRW-B002 | DRW-002/003,SYS-005 | P1 deferred; kit manual, ID/material schedule, revision PDF/DXF/CAD later. |
| PLK-B001 | PLK-001/002 | P1 deferred; stock/curvature aware layout, development metric, segmentation/trim. |
| MAT-B001 | MAT-001/002 | P1 deferred; stock bank, material/weight/grain/clearance and bend advisory. |
| PRP-B001 | PRP-001/002 | P1 deferred; shaft-first geometry, modular drives, mounts and clearance. |
| HYD-B001 | HYD-001/002 | P1 deferred; finished-shape displacement/CB/CG, equilibrium, performance estimates. |
| GEO-B006 | GEO-005 | P2 deferred; optional tunnels/appendages, integrated outputs. |
| SUP-B001 | SUP-001/002 | P1 deferred; deck/cabin/cockpit/coaming/serviceability. |
| SYS-B004 | SYS-002/DRW-003 | P1 open; repeatable build, hash, publication approval and rollback, 0.5.1/5; GitHub write workflow separate. |
| DRW-B003 | DRW-001–003 | P1 deferred benchmark selection/physical plots and fit; PHY-03. |

## 4. Original product requirement IDs — no scope removed
| ID | v0.5 foundation coverage / future obligation |
|---|---|
| SYS-001 | iPad-first deterministic standalone local browser; desktop support. PWA/installability deferred. |
| SYS-002 | Persistence, recovery, duplicate, version and migration. Later full revision UX as appropriate. |
| SYS-003 | Starting defaults and design intent; full family presets, independent derivative workflows and inheritance retained later. |
| SYS-004 | Common engine/IDs/local override hierarchy, dependency propagation; future full individual construction editing. |
| SYS-005 | Existing reference CSV only; DXF and FreeCAD-compatible 3D format/editability deferred. |
| GEO-001 | 30–72 inches, skeleton model inches, hull length/beam distinctions and symmetric exterior. Appendages/detailed beams at waterline and independent internals as supported/ later. |
| GEO-002 | Five independent longitudinal functions, station edits and explicit deadrise/flare/bow controls; complete constant-deadrise and advanced entry controls retained. |
| GEO-003 | Fairing and profiles, locks, hard chines, separate controls/frames. |
| GEO-004 | Skeleton-first, straight inclined keel, skin-out concept and separate finished dimensions; complete skin offset, constant aft deadrise capability deferred. |
| GEO-005 | Core single-chine variable V/curved topsides; curved/raked transom, exposed chine flat, tunnels and appendages deferred. |
| UX-001 | Synchronized profile, plan, body, section and station table. |
| UX-002 | Rotatable reference 3D, visibility, component inspection; full assembly/solid representation later. |
| UX-003 | Guided but revisitable, numerical and touch control, explicit diagnostics. |
| STR-001 | Physical layout, manual stations and references; actual topology and stock-split templates later. |
| STR-002 | Keystone raw/seat/fair reference; shaped/laminated alternate, forward stem/backing and physical strength acceptance later. |
| STR-003 | Existing theoretical support references; solid stringers/chine notch, shape/lamination and backing later. |
| STR-004 | Group/individual override architecture and dependent reference updates; actual part notches/fit/material/mass/drawing propagation later. |
| STR-005 | Solid or curved framed/planked transom and reinforcement/penetrations/appendage support deferred. |
| PLK-001 | Keep defaults 1/16-inch basswood, 4-inch stock; stock-driven seam/support layout and skin interfaces later. |
| PLK-002 | Develop panels, quantify distortion, segment or fit. Deferred. |
| MAT-001 | Material bank, grain, density, shortage, purchase buffer/stock layouts deferred. |
| MAT-002 | Bend strain advisories, materials variability, individual stock customizations; deferred except nominal keel/frame inputs. |
| SUP-001 | Flat-on-sheer deck, camber, stepped/recessed deck and editable cabin deferred. |
| SUP-002 | Removable cabin, openings/coaming and service/splash protection deferred. |
| PRP-001 | Modular drives with shaft-first arrangement, swept circle and clearances deferred. |
| PRP-002 | Equipment XYZ and masses, mounts/penetrations/reinforcement, fixed stock on resize; deferred. |
| HYD-001 | Finished exterior displacement, resting DWL, CB/CG, draft, trim and heel; deferred. |
| HYD-002 | Measured/estimated/calculated masses and basic theoretical performance; no dynamic guarantee; deferred. |
| DRW-001 | 1:1 large-format hull lines/assembly/building board/part prints (24/36/42-in roll and calibration); deferred. |
| DRW-002 | Vector drafting hierarchy, material schedule, part IDs, illustrated manual; deferred. |
| DRW-003 | Revision-matched valid exports, warning/approximation visibility; reference CSV only now, production outputs deferred. |

## 5. Current gate and open decisions
O-01–O-09 in Engineering Contract are tracked, not closed. O-02/O-05 are necessary before their associated implementation gates; physical and fabrication uncertainties remain explicitly unresolved. Do not conflate “owner agreed direction” with approved technical solver, build fit, numerical tolerances or publication. 
Next recommended increment 0.5.1 extraction (ARC-01/02, SYS-01/02 baseline); approval pending. New source not started. 

## v0.5.3 addendum
All original IDs remain open unless previously closed. Shift longitudinal to 0.5.4, transverse to 0.5.5, physical references to 0.5.6, integration to 0.5.7. New workspace candidate: actual iPad, full coordinate oracle, file-dialog round trips, all viewport sizes, and diagnostic contextual links remain unverified or incomplete. No engineering defect retired.


## Deferred — published hull benchmarks

The reference-boat picker is deferred until the guided manual setup is accepted. Preserve the source-linked benchmark research for a later comparison workflow. See the [project plan](../PROJECT_PLAN.md).
