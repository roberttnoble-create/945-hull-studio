# 945 Hull Studio — Product specification
Baseline 1.0 | December 31, 2026 | Product owner: Robert | Evaluation release: app v0.1

## 1. Product purpose

Create an iPad-first engineering and drafting application for original, realistic 1:12 wooden RC yachts and pleasure boats. The primary output is a dimensionally accurate, full-model-size construction plan package, with clear illustrated build instructions in the spirit of the Hal DeBolt/DMECO plans. The application should make designing and building easier, not replace the pleasure of woodworking.

Build strong, light, practical boats that look at home in a marina and run convincingly at approximately 30 scale knots (about 10 mph under Froude scaling). Support a coherent brand range, rather than a collection of unrelated designs. Inspiration: Sabre, Hunt, Tiara, Magnum; original geometry, not replicas. Favor straight rising sheer, high flared bow, long foredeck, aft-half raised cabin/cockpit, tapered aft hull and twin power. These are editable preferences, not hard constraints.

## 2. Governing documents and precedence

This file is the short, indexed product baseline. It consolidates the confirmed scope in **RC_Boat_Design_Requirements_v0.2.md** (December 31, 2026), which remains the detailed underlying requirements record, and the later decisions that iPad is the primary device and the browser application is the delivery mechanism. Use **945Hobbies_Plan_Drafting_Standard.md** for original drafting conventions, subject to the current product requirements (large-format primary; home tiling deferred). Engineering details are in 02_Engineering_Standards.md. See 03_Development_Backlog.md for pending work, 04_Release_History.md for what is shipped, and 05_Validation_Register.md for evidence.

Source references, maintained privately in the RC Boat Design project:
- [Requirements v0.2](https://chatgpt.com/library?file_id=libfile_374d307d9394819199e68010241b7aab&account_id=personal)
- [Plan drafting standard](https://chatgpt.com/library?file_id=libfile_c926cf72e08881919f9bea12fbbd5be8&account_id=personal)
- [Noble Scale Marine original concept](https://chatgpt.com/library?file_id=libfile_2c5320202b7881918af67a8b203481a0&account_id=personal)

The earlier requirements remain in effect unless explicitly superseded. If the short index or engineering interpretation conflicts with a confirmed user decision in the detailed baseline, stop and resolve the discrepancy; do not silently change the requirement. Proposed technical methods and numerical thresholds are not user-approved engineering standards merely because they are documented. This index has been established to support iteration; app v0.1 is not accepted as a final implementation.

## 3. Core requirements index

IDs are permanent. All listed requirements describe intended product scope unless labeled deferred or proposed. A requirement can be in scope without being scheduled for the next release. The prior specification section is shown for traceability; the engineering standard expands construction rules.

| ID | Requirement | v0.2 source |
|---|---|---|
| SYS-001 | iPad-first, landscape-friendly browser workspace; desktop compatible; touch/Pencil and numerical input, no required right-click. Local deterministic computation; no ordinary AI tokens or paid API. Installable/offline PWA is a later delivery goal, not existing functionality. | R09 + subsequent decision |
| SYS-002 | Save, reopen, duplicate and revise projects; protect backups and preserve schema compatibility. Separate designs for different configurations. | R01/R09 |
| SYS-003 | Family presets (Downeast, Sportfisher, Express, Offshore, blank); derive new sizes from shared design language. Preserve fixed stock and equipment dimensions, and intentional overrides; allow selective regeneration. | R01 |
| SYS-004 | Common authoritative geometry, persistent component IDs, design/group/individual property inheritance; predictable regeneration of all affected objects and drawings. | R03/R09 |
| SYS-005 | Export DXF and FreeCAD-compatible 3D geometry with units and stated limitations; exact 3D format/editability to be decided. | R09/R10 |
| GEO-001 | Automatic initial hull within 30–72-inch model range; inches throughout; distinguish hull length, appendages, beam at sheer/chine/waterline. Symmetric exterior, independently configurable internals. | R01/R02 |
| GEO-002 | Independently editable longitudinal keel, chine, sheer and beam distributions; station-specific beam, heights, deadrise, flare/tumblehome; automatic bow entry plus overrides. Bidirectional curve/station controls. | R02 |
| GEO-003 | Parameter-driven transverse sections by default; optional control-point editing; automatic fairing with adjustable influence and locks; preserve hard chines and deliberate running surfaces. Distinguish design stations from frames. | R02 |
| GEO-004 | Skeleton-first geometry; model skin-out finished geometry and report both sets of dimensions. Straight inclined keel preferred, transom rise in inches; optional constant-deadrise aft region, adjustable length and transition. | R02/R04 |
| GEO-005 | Refined single-chine planing hull with curved topsides, variable deadrise, rake/curvature of transom; chine flat blending forward; optional simple prop tunnels and parametric appendages. | R02/R03 |
| UX-001 | Synchronized profile, plan, half/full body, individual section and editable station table; 2D primary precise design environment. | R02/R09 |
| UX-002 | Rotatable 3D inspection, visibility controls, component selection and property editing; no general-purpose 3D CAD. | R02/R09 |
| UX-003 | Guided but revisitable workflow; numerical entry and direct touch manipulation, advisory warnings, clearly distinguish incomplete or invalid geometry. | R09 |
| STR-001 | Automatically generated evenly spaced formers; choose spacing or count, add/move/remove/reshape; solid, closed/open-interior and open-top U frames; oversize frames split for available stock. | R03 |
| STR-002 | Default straight basswood keel, slots and flat frame landings; shaped plywood/laminated alternatives, stem insert, backing and faired/planked keel. | R03 |
| STR-003 | Fully recessed configurable longitudinal stringers; stock-driven planking support, chine recess/overlap/flat; automatic backing at predetermined locations; shaped or laminated forward members. | R03 |
| STR-004 | Individually edit parts and groups; dependent notches, joints, clearances, material counts, mass and drawings update. Hand fitting/fairing and generous glue/clamp surfaces. | R03/R07 |
| STR-005 | Single-piece plywood or framed/planked transom; adjustable geometry, reinforcement and penetrations; optional appendages. | R02/R03 |
| PLK-001 | Automatically propose panel boundaries by stock, curvature and support; editable seams and corresponding supports. Default 1/16-inch basswood; nominal 4-inch stock width. | R04 |
| PLK-002 | Developed full-size patterns with quantified/identified distortion, fitting allowance and segmentation/hand fitting when necessary. No false exactness for compound curvature. | R04 |
| MAT-001 | Editable material bank with stock dimensions, quantities, density and grain; net usage, shortages, purchase buffer, optimized and editable stock layouts. | R07 |
| MAT-002 | Advisory bend demand and generic material properties; suggest practical alternatives and support manual component material/dimension changes. No universal failure radius. | R07 |
| SUP-001 | Flat-on-sheer default deck, optional camber, stepped and recessed deck sections; independently editable parametric cabin with custom panels. | R05 |
| SUP-002 | Removable superstructure, coordinated deck opening, coaming, service access and splash protection. | R05 |
| PRP-001 | Modular drive layouts (submerged shafts, surface drives, jets, outboards); shaft-first motor position from lengths/angles, prop positions and coupling; optional bidirectional adjustment. Swept prop circles and clearance. | R06 |
| PRP-002 | User-entered equipment dimensions and weights; editable automatic motor beds, battery trays, servo mounts, openings and reinforcement; retain physical component dimensions during resizing. | R06 |
| HYD-001 | Design and predicted resting waterlines, displacement, buoyancy center, CG, draft, static trim and heel from finished exterior, material and equipment weights, including moveable batteries. | R08 |
| HYD-002 | Calculated/estimated/measured weights; estimate finishing mass and basic theoretical performance, ranges and assumptions. No claim of validated dynamic behavior. | R08 |
| DRW-001 | Full-size master assembly, hull lines and building-board plans, full-size individually labeled cutting patterns; exact view arrangement to be reviewed. Large format selectable roll width; calibration marks. | R10 |
| DRW-002 | Clean black vector linework, dimensions and part IDs, clear detail views, material schedule and fully illustrated kit-style construction instructions. | R10 |
| DRW-003 | Export revision-matched valid PDF/DXF/3D outputs; identify approximate patterns, warnings and any uncomputable component instead of inventing geometry. | R09/R10 |

## 4. Scope boundaries

- The target is specialist plan generation, not general CAD, business management, marketing, sales, realistic renderings, a manufacturer component catalog, or a structural certification service.
- Initial geometry: single hard-chine planing hull. Multiple chines, stepped hulls, round-bilge/displacement families and highly custom appendage surfaces are later candidates. Simple optional prop tunnels are in scope after core geometry.
- Home-printer tiling, automated assembly jigs, in-project configuration management, personal equipment library, sophisticated machining tolerances, empirical performance calibration, and advanced dynamic simulation are deferred.
- Initial printable plan medium is continuous large format (24-, 36-, 42-inch widths are proposed supported sizes in the detailed baseline); exact sheet views and layout to be confirmed by the builder.
- User-entered equipment information; no automatic manufacturer lookup needed.
- No required desktop CAD software for normal design; FreeCAD interoperability for advanced work. Offline/PWA installation and specific browser storage/hosting design remain implementation decisions.

## 5. Working agreement

**Evaluation freeze:** App v0.1 remains available as the current testing baseline. No live changes until the product owner approves a release scope. Brainstorming, notes, sketches and bug reports are feedback, not permission to deploy.

1. Release a numbered build with a defined scope, known limitations and recovery instructions.
2. Product owner experiments freely, without a timetable, and keeps whatever notes are useful.
3. Assistant captures observations in the backlog with stable IDs, separates bugs/features/open decisions, links relevant requirements, identifies dependencies and drafts acceptance criteria.
4. Review interpretation with the owner. Only confirmed requirement changes modify this specification; only explicitly approved backlog items enter a release scope.
5. Agree on a small next-release goal, included/excluded items and acceptance tests. Preserve existing behavior unless a change is specifically agreed and document migration/version implications.
6. Develop and test against saved baseline designs and independent mathematical checks. Record evidence, warnings and regressions.
7. Publish only after review/authorization; retain the previous release and tag/commit reference when available. Ask owner to evaluate the next release.

Roles: product owner provides design judgment, feedback, priorities and physical build acceptance. Assistant translates and maintains requirements, implements agreed changes, records tests and limitations. The owner does not need to maintain formal tickets. No deadlines or automatic releases.

## 6. Success criteria

The owner can design a realistic yacht, modify its geometry and parts, print a coherent full-size build package, cut and assemble it without having to redraw necessary geometry by hand, and independently inspect measurements and assumptions. The design should be fair, stock-aware, accessible, light and straightforward to construct. CAD consistency, print scale, actual fit and flotation require validation; visual resemblance alone does not establish success. An existing boat will be chosen as a benchmark later; no benchmark has been selected.

Revision control: preserve old records; append change date, requirement ID, actual decision, rationale, associated backlog ID and release when a requirement is changed. Do not silently revise user defaults.
