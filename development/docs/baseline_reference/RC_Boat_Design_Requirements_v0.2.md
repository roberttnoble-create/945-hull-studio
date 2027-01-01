# RC Boat Design — Engineering and Application Requirements
**Noble Scale Marine / 945Hobbies** · Requirements baseline v0.2 · December 31, 2026

Status: confirmed user requirements consolidated from the design interview, with proposed technical acceptance criteria and unresolved decisions separately identified. This is a development brief, not an implementation or a validated boat design.

## 1. Mission

Develop a specialized, parametric design application for realistic, wooden, radio-controlled pleasure boats at 1:12 scale. The designer should be able to create an original yacht, refine the hull and construction geometry, integrate the running gear, and produce dimensionally accurate construction plans that can be printed at full model size and used directly at the workbench.

**The principal product is the full-size construction plan package, not the software interface or a photorealistic rendering.** An illustrated, followable kit-style construction manual supports the plans. The application's value is measured by the quality of the plans and the ease and repeatability of building from them.

### Design intent
- Recreate the experience of plausible full-size yachts and pleasure boats seen in a marina, without unnecessary minute scale details (the original Noble Scale Marine brief describes this as approximately 70% of reality).
- Enable an individual designer to manage a coherent range of original yachts in multiple sizes and families, as if designing a manufacturer's product line.
- Preserve hands-on craftsmanship; automate lofting, drafting, fitting calculations and document preparation rather than replacing woodworking.
- Prefer simple, editable construction geometry and stock-friendly decisions over gratuitous engineering complexity.

## 2. Scope and priorities

| Area | Confirmed scope |
|---|---|
| Model scale and range | 1:12; optimize for 30–72 inch hull lengths (30–72 ft full-size). Other sizes are not an initial support commitment. |
| Design interaction | Hybrid parameter-driven and direct graphical editing. Automatically generate a starting hull, then allow individual station control. |
| Design organization | Guided stages with free navigation, saved projects, revisions and derivative designs organized into families. |
| Hull geometry | Refined single hard-chine planing hulls initially: variable deadrise, curved topsides, Carolina flare, tumblehome and curved transom. |
| Construction | Keel, regularly spaced plywood frames, stringers/chines, planking patterns, deck and modular superstructure. |
| Propulsion | Modular drive types; prioritize motor position relative to shafts, shaft angles and lengths. |
| Analysis | Static flotation, displacement, weight distribution, center of gravity, center of buoyancy, trim and basic theoretical performance estimates. |
| Outputs | Large-format full-size PDF master plans and individual templates, illustrated manual, DXF and importable/editable 3D CAD geometry for FreeCAD. |
| Application | Dedicated simplified workspace with CAD export; conventional geometry calculations rather than AI-dependent operation. |
| Initial validation | Recreate a previously built boat for comparison. Selection of that boat is deferred at the user's request. |

The application is engineering-focused. Marketing, sales, customer management, inventory/business operations and brochures are outside scope. Basic theoretical performance estimates are in scope; advanced dynamic simulation and empirical calibration are deferred. Home-printer tiling is also not an initial requirement.

## 3. Functional requirements

### R01 — Product families and project lifecycle

- Provide a collection of hull-family starting points: Downeast, Sportfisher, Express cruiser and Offshore, plus a blank canvas.
- Support the user's recognizable styling preferences: taper aft, rising bow sheer, substantial Carolina flare and generally twin-engine arrangements.
- Draw inspiration from Sabre, Hunt, Tiara and Magnum without copying individual yacht designs.
- Allow the user to furnish grouped reference photographs later to define each family's design language. Family defaults and visual characteristics must be editable.
- Save, reopen, revise, duplicate and derive new models within a family. Retain revision history and independently editable model dimensions and geometry.
- Treat a family as shared design characteristics rather than requiring every member to be a proportionally scaled copy. Exact inheritance rules remain to be defined (the interview moved on before this choice was confirmed).

Historical concepts in the September 2025 Noble Scale Marine plan include fishing, picnic, speed and cruise categories. Those are context for family development rather than a finalized product catalog. The earlier 18-inch center console concept does not override the current 30–72-inch supported range.

**v0.2 design philosophy and lifecycle**
- Clean, relatively straight rising sheer, high bow, long foredeck, aft-half cabin/cockpit, modest raised cabin, tapered stern and adjustable moderate-to-extreme Carolina flare. These are editable preferences, not mandatory geometry.
- Target strong, light, easy-to-build boats that look and run like real marina yachts. Nominal scale speed 30 knots (about 10 mph at 1:12 by Froude scaling), not maximum speed.
- Duplicate a design to explore alternatives; no in-project configuration manager required. Reuse hulls with different decks and cabins through derived designs. Independent length and beam changes preserve customizations where feasible; fixed stock and physical equipment dimensions do not scale. Allow selective regeneration and flag conflicts.
- Model-scale inches throughout; metric equipment inputs may be converted. 1:12 is the scale-performance reference, not a second design coordinate system.

### R02 — Parametric hull design and fairing

- Generate a plausible starting hull from family and overall dimensions; allow numerical and graphical modification of the shape.
- Permit station-specific control of beam, chine location, deadrise, flare, keel elevation and sheer height. Support appropriate longitudinal controls for stern taper, bow rise, stem shape and transom geometry.
- Maintain a common coordinate system, centerline, baseline, design waterline and station identifiers across every view.
- Provide synchronized side elevation, plan view, body plan and 3D geometry; changes to a station should transition smoothly into adjacent sections unless an intentional discontinuity is specified.
- Support a single hard chine, longitudinally varying V, curved topsides (including flare and tumblehome), and curved transom in the initial refined-hull engine.
- Distinguish hull length from total length including pulpit, platform or other appendages; distinguish maximum beam from beam at waterline or chine.
- Provide visual checks for fair curves, continuity, symmetry where intended, inconsistent stations and geometry that cannot be constructed. Keep the exterior surface, structural frame surface and cut geometry distinct.
- Optional simple propeller tunnels and predefined appendages are in scope, after core validation. Multiple chines, stepped hulls and additional hull types are deferred.

**Geometry controls and constraints (v0.2)**
- Primary editing in synchronized 2D side, plan, combined half-body/full-body and individual section views, with editable station table. Interactive 3D for inspection, component selection and property editing, not general-purpose freeform CAD. Distinguish design stations from physical frames.
- Default parameter-driven sections with advanced control-point editing; separate bottom and topside shape. Bidirectional station/longitudinal curve editing, automatic fairing with adjustable influence and locks. Preserve hard edges and intentional running surfaces. Symmetric exterior, independently configurable internal structures.
- Control beam distribution, transom width, sheer, stem rake, keel/chine elevation and curvature, deadrise, flare/tumblehome and transom rake/curvature. Automatic bow entry with independent entry angle, forward bottom and chine convergence adjustment.
- Straight inclined keel preferred: input vertical rise at transom in inches relative to forward end of straight run; calculate angle. Building baseline, waterline and keel are independent. Optional constant-deadrise aft region with adjustable length and transition; flag overconstraints. For ideal straight V sections, tan(deadrise) = (chine elevation − theoretical keel elevation)/half chine beam; physical landing and chine flat require separate treatment. Avoid unintended hook/rocker; no universal keel inclination.
- Optional simple prop tunnels, off by default: width, depth, length, forward transition, shaft and propeller clearance; update affected structure, skin and hydrostatics. Optional predefined swim platforms, pulpits, spray rails and skegs with editable dimensions, materials, positions, mounting details, mass and templates.

### R03 — Structural skeleton

The primary design philosophy is that the keel, frames and stringers define the hull's shape and create gluing surfaces. The completed planked, faired and fiberglassed shell supplies much of the integrated structure. Local loads from propulsion, lifting and fasteners still require appropriate reinforcement; the application is not a substitute for structural verification.

**Frame requirements**
- Default to evenly spaced transverse formers, with either target spacing or frame count as input. Calculate the corresponding actual spacing or count and permit supplemental frames and manual edits.
- Default to single-piece open frames, cut from 1/8-inch plywood using a jigsaw.
- Default stock sheet size is 12 × 12 inches; both sheet dimensions must be user-editable. Oversized frames must be divided into feasible sections, with labeled joining and alignment details. Do not merely split the drawing without defining assembly.
- A nominal 1-inch-wide frame member accommodates a fully recessed 1/2-inch stringer, nominally leaving 1/2 inch of material at the notch; check actual geometry rather than assuming this ligament at angled intersections. Member width is adjustable based on hull size and stock.
- Generate individual frame cutting profiles and a combined body plan, accounting for skeleton-first geometry and the true intersection of each longitudinal member.
- Include keel connection, stringer and chine notches, interior opening, placement/orientation marks and any necessary bevel or fairing allowance.
- Allow members and frame positions to be added, moved, removed or resized. Recompute impacted notches, templates and panel edges.

**Keel and longitudinal members**
- Default keel: straight 1-inch high × 1/2-inch wide basswood, optionally inclined; alternative shaped plywood, laminated and segmented keels supported.
- Default stringer stock: 1/2-inch nominal basswood or balsa, fully recessed in the frames. Exact cross-section dimensions and grain directions must be editable.
- Hull bottom: keel, an intermediate stringer and chine on each side as the starting arrangement.
- Topsides: chine and upper stringer/cap-rail attachment as the starting arrangement. Add intermediate longitudinal gluing support where chine-to-upper-rail developed panel width exceeds the available planking width (default 4 inches); consider curvature, edge fitting and actual stock.
- Placement is driven by shape and usable gluing interfaces relative to the material bank, not arbitrary structural spacing. Allow manual paths and member dimensions.
- Warn when stock cannot span the intended path, notches collide, remaining frame material is insufficient, or joints and equipment conflict.

**Construction details (v0.2)**
- Individual frame topology: solid bulkhead, closed perimeter/open interior, or open-top U shape. Default uniform member width, editable simplified/custom openings. Solid does not imply watertight. Hand-cut nominal dimensions; sand and fit in place. Guided bevel/removal lines preferred, simple target outline acceptable initially. No precision machining tolerance system required.
- Default solid keel transverse slots 3/4 inch deep, width matching frame thickness; unnotched frame slides in, with 1/2-inch-wide flat landing matching keel width (interpretation of user description). Remaining 1/4 inch before fairing. Model raw stock, seating geometry and final bevel separately; bottom planking laps over faired keel. Validate remaining wood and contact after fairing. Inclined keel requires correct slot orientation and station elevations; exact joint geometry must be verified.
- Hybrid bow: notch forward end of solid keel for 1/8-inch shaped plywood stem; 1/4-inch balsa backing pieces shaped for planking contact. Generate templates for stem and backing. Allow curved or angled stem.
- Chine: single recessed longitudinal member; nominal 1/16-inch bottom-planking recess, bottom skin terminates at inboard face, topside skin overlaps outboard face, exposed underside forms hard chine flat. Progressively blend exposed flat into forward hull while maintaining support. Recess follows skin thickness; exact cross-section and blend remain adjustable and require validation.
- Automatically generate backing at predetermined locations; proposed initial locations are stem, keel/stem joint, transom perimeter and selected panel joints. Editable under general component rules. Ensure usable glue and clamp surfaces, not just mathematical intersections.
- Support solid plywood transom (default) or framed/planked curved transom, adjustable thickness, rake, reinforcement and penetrations.
- Allow solid stringers to terminate around three quarters of hull length and transition to shaped plywood or laminated thinner strips for difficult forward flare. Transition location adjustable. Intermediate stringer placement stock-driven; curvature-based placement recommended but final automatic policy not explicitly confirmed.
- Individual component material, section, path, position and construction method editable. Inheritance: design defaults → group overrides → individual overrides; preserve overrides, allow reset. Add/remove/reshape members and regenerate connected notches, joints, panel edges, mass, stock and drawings. Advisory conflicts, not silent corrections.

### R04 — Planking surface and cutting patterns

- Default to 1/16-inch basswood planking for most surfaces, with user-editable thickness, material and stock width (nominal 4 inches).
- Skeleton-first reference: derive the finished exterior by adding planking and fiberglass outward from the underlying shape, accounting for exposed chine flats and faired keel. Changing skin thickness preserves the skeleton by default and changes the finished dimensions. Report both sets of dimensions.
- Define planking-panel boundaries from the keel, chines, stringers and other appropriate attachment edges. Account for stock dimensions and the user's choice of planking method.
- Produce flat, full-size cutting outlines for curved bottom and topside panels, accounting for surface development rather than projecting a three-dimensional shape onto a plane.
- Identify compound curvature and quantify or report flattening limitations. Where a panel cannot be developed without significant distortion, propose segmentation, narrower strips or hand fitting; clearly mark approximate patterns and trim allowances. Do not promise exact flat patterns for non-developable surfaces.
- Make panel geometry consistent with the structural gluing surfaces, provide orientation and part identification, and indicate grain direction and fitting allowances where relevant.

- Automatically propose panel layout from stock width, curvature and support; allow manual seam edits with supporting structure updated. Optional trim excess for hand fitting. Clearly distinguish exact developed patterns from approximate ones.

### R05 — Deck and superstructure

- Treat hull, deck and superstructure as linked but independently editable modules.
- Support the development of variant deck and cabin layouts on a shared hull, with automatically updated interfaces when underlying geometry changes.
- Include major buildable features in the construction model: deck supports, cockpit, openings/access, cabin, roof, windscreen and platforms as appropriate to the yacht.
- Generate templates and assembly details for supported major wooden components; avoid dependence on highly detailed modeling or 3D-printed fittings.
- The exact superstructure editing primitives, joint conventions and initial module library are still to be defined.

- Default deck transversely flat following sheer; allow station camber, recessed cockpits, raised foredecks and stepped deck levels with corresponding structure.
- Parametric cabin templates with individual panel customization. Removable cabin, coordinated opening and raised splash-resistant coaming (nominal 1/2 inch), service access to all equipment. Optional gasket/overlap/retention details proposed, not finalized; no waterproof guarantee.

### R06 — Propulsion and equipment

- Use modular arrangements for conventional submerged shafts, surface drives, jet drives and outboards. Support twin-engine layouts by default when appropriate to the design.
- Prioritize a shaft-based solution: user-entered shaft length and angle, propeller location, spacing, motor dimensions and coupling allowance determine motor position and orientation. Define the shaft length datum and account for the exposed shaft, coupling and propeller as applicable.
- Display propulsion geometry in hull views and sections, including clearances to hull, frames, stringers, batteries, servos and other equipment. Flag impossible placements or intersections.
- Where the configuration supports it, generate motor mounts, shaft openings, battery trays and localized reinforcement/templates. Allow adjustment and unknown equipment dimensions rather than silently inventing them.
- Version one: user enters equipment geometry and mass. No required manufacturer database or automatic product lookup. A reusable personal component library is a later enhancement.

- Shaft-first standard; optional bidirectional adjustment with locks. Display full propeller swept circles and twin-prop spacing. Automatically generate editable wooden motor beds, battery trays and servo mounts, load-transfer reinforcement and penetrations. Equipment dimensions remain fixed on hull resize.
- Multiple batteries with independent mass, dimensions, XYZ placement and movement range; compare by duplicating designs.

### R07 — Materials and assembly

- Maintain editable material and stock parameters, including species/type, thickness, cross-section, sheet length and width, and density where known.
- Use those parameters consistently in part geometry, stock-fit checks, quantities and estimated weights.
- Default construction sequence: draft → cut keel and frames → assemble skeleton → install stringers → plank → fair → fiberglass → finish/paint → install or finalize components → test. Modify the sequence for access and propulsion installation where needed.
- Produce practical alignment references, assembly station positions, gluing interfaces, local joint drawings and reinforcement details.
- Optimize for hand tools and wood stock already in the user's material bank; DXF enables future laser or CNC workflows without making them mandatory.

- Material bank: available quantities and dimensions, grain, cutting losses, offcuts, optimized editable cutting layouts and shortages; net requirement and recommended purchase buffer. Grain and integrity take priority over savings. Buffer policy configurable; exact default unresolved.
- Medium CA glue preferred; provide adequate mating and clamping surfaces. Estimate bend strain using thickness in bending direction and local radius (approximately t/(2R)); generic balsa/basswood/plywood properties only. Advisory warnings, not universal fracture thresholds; density, grain and moisture vary. No mandatory material testing.

### R08 — Hydrostatics, weight balance and basic performance

- Calculate displaced volume and displacement at a specified waterline using consistent units and water density.
- Calculate flotation/draft and static trim for entered total mass and longitudinal mass distribution, where solvable; report center of buoyancy and center of gravity.
- Estimate structural/material mass using the modeled parts and stock density. Include user-entered equipment, fiberglass, finish and other masses; distinguish estimated and measured values.
- Allow the user to reposition masses and update equilibrium calculations. Display reference axes and assumptions; flag missing data or no feasible flotation solution.
- No validated dynamic speed, power or planing simulation is promised. Static calculations must not be labeled as proof of seaworthiness or structural safety.

- Distinguish design waterline from predicted resting waterline; recalculate draft, trim and heel with battery and equipment changes. Allow measured component masses to override estimates. Include glue, glass, epoxy, paint and hardware.
- Basic theoretical performance assessment: scale-equivalent speed, power-to-weight, propeller pitch speed, loaded RPM/slip speed estimates and runtime; investigate approximate planing threshold, power demand, running trim and static stability where assumptions permit. Show ranges and assumptions; no validated dynamic predictions or empirical calibration initially. Simplified planing methods may not transfer reliably to RC scale.

### R09 — Workspace, dependencies and persistence

- Provide a dedicated design interface with a recommended workflow: hull → skeleton → planking → deck/superstructure → propulsion → mass/floatation → plans. The user can move backward or forward without losing work.
- Update dependent geometry from a single authoritative model, not independently redrawn views. Warn of conflicts or invalid results after changes.
- Provide direct manipulation where practical, numerical entry for precision, and control over each user's overrides. Make dependent recalculation predictable.
- Preserve project data, settings, design family, custom material choices, parameters and revision information so a design can be reopened reproducibly.
- Provide exports for further work in FreeCAD; the user should not need to open FreeCAD for routine drafting and construction.
- Prefer deterministic local calculations and a locally runnable or otherwise non-AI-dependent application. A browser-based interface is the proposed delivery approach; exact packaging and persistence technology are not finalized. Routine editing, calculations and exports should not invoke an AI model or consume tokens. AI-assisted development or optional critique can use tokens separately.

- Validation is advisory; allow export with clearly identified warnings. If a mathematically invalid template cannot be generated, report failure rather than inventing a cut shape. Preserve user overrides through dependency updates.
- Building-board plan only initially, with centerline, stations and keel elevation/alignment references. Dedicated generated jigs deferred. Exact drawing views and sheet arrangement to be reviewed with user.

## 4. Plan package and drafting requirements

The following is the proposed minimum content of a complete plan issue. Use a comprehensive large-format master plan alongside separate full-size cutting templates and details; arrange sheets logically rather than forcing a fixed sheet count.

| Output | Required content |
|---|---|
| General arrangement and master assembly | Side, plan and stern views; centerline, baseline, design waterline, dimensions, stations, structural layout, deck and component layout. Use 1:1 for construction-reference geometry where practical; clearly identify reduced views. |
| Hull lines and body plan | Aligned longitudinal views and combined transverse sections derived from the same hull geometry. |
| Skeleton and building board | Full-size keel/frame locations, alignment and assembly references; stringer/chine placements, joints, notches, bevels and staged assembly details. |
| Full-size part templates | Keel, individual frames (and split pieces), transom, supported deck/cabin parts and equipment mounts. Provide actual cutting outlines, not merely exterior hull contours. |
| Planking patterns | Developed panel outlines at 1:1 where reliable, stock-fit data, segment IDs, orientation, seam locations, and any trim allowance or geometric limitation. |
| Equipment installation | Motor/shaft geometry, prop clearance, equipment locations, access and appropriate mounting details. |
| Stock and material schedule | Part IDs, quantities, stock sizes, thicknesses, material, grain orientation where relevant, and stock-fit checks. |
| Illustrated construction manual | Complete kit-style steps, parts referenced to drawings, preparation, alignment, joints, assembly, planking, sanding/fairing, fiberglassing, paint/finish, equipment installation and testing. Include necessary checks and warnings. |

### R10 — Print fidelity and drafting appearance

- Primary medium: large-format, continuous plotter/print-shop sheets. Selectable 24-, 36- and 42-inch roll widths. Home-print tiling is deferred.
- Full-size means 1:1 to the physical model (not 1:1 to the 1:12 full-size yacht). Maintain physical inches regardless of page orientation. Include calibration bars and print-at-100% instructions; distinguish scaled overview or detail drawings.
- Black vector linework on white, deliberate whitespace, concise modern technical lettering, no unnecessary graphics. Preserve the useful density of traditional kit plans without clutter.
- Consistent visible, internal, hidden, centerline and dimension line styles; align views and keep labels adjacent to corresponding parts. Put dimensions outside geometry when practical.
- Give each unique part a consistent ID, material, thickness, quantity and orientation. Identify mirrored parts, grain direction, finish/rough cut and bevel/trim allowance as applicable. Use separate enlarged details for complicated joints.
- Title block: boat/model name, revision, sheet number, scale, key dimensions and issue date.
- PDF should retain vector geometry and selectable annotation text. DXF should contain dimensionally accurate component outlines with stated units, layers and kerf handling; 3D CAD format must support meaningful use in FreeCAD. Exact exchange format and degree of parametric editability remain open.
- Follow the existing house standard, *945Hobbies_Plan_Drafting_Standard.md* v0.1, except where this interview supersedes it (notably print tiling is deferred). DeBolt/DMECO examples are drafting and instructional references, not geometry to reproduce.

## 5. Proposed acceptance criteria

These are proposed development tests, not completed validations or user-approved numerical tolerances. Final dimensional, flattening and hydrostatic accuracy thresholds need agreement.

1. **Hull consistency:** Starting from a family preset, change key hull dimensions and individual stations; all plan/profile/body views and 3D surfaces remain consistent and fair.
2. **Frame geometry:** Changing planking thickness preserves the skeleton reference, updates finished exterior and affected joints and panel boundaries. Verify notch sizes and bottoms against actual stringer geometry; check frame stock fit and sectional assemblies.
3. **Stock-driven planking:** Given 4-inch planking and a widening topside, add appropriate gluing support or flag an infeasible span. Test developed patterns against a physically or mathematically verifiable surface and reject excessive distortion.
4. **Drivetrain placement:** For known shaft length, angle and motor/coupling dimensions, independently calculate the motor location; confirm model and template agreement, including clearances and shaft openings.
5. **Hydrostatics:** Check volume, buoyancy center, mass center and equilibrium against independently computed reference shapes; test response to equipment mass and placement changes.
6. **Print accuracy:** Export a real plan and verify calibration and key dimensions both in digital page coordinates and on an actual full-size plot. Inspect pages for clipping, overlap, crowded annotations, incorrect scales and missing IDs.
7. **Construction usability:** A full-size package supports alignment, identification, cutting and fitting without requiring geometry to be redrawn manually. Compare coordinated templates, master plan and sequence instructions.
8. **Revision and export:** Save/reopen a project, duplicate into a derivative, revert a revision, and verify that PDF/DXF/3D exports match the corresponding model revision.

## 6. Proposed development sequence

| Phase | Deliverable and gate |
|---|---|
| 1 | Parametric hull and synchronized 2D views; verify station and longitudinal geometry. |
| 2 | Keel, frames, chines, stringers, notches and backing; verify physical joints and dependency updates. |
| 3 | Interactive 3D inspection and component property editing. |
| 4 | Full-size vector PDF construction plans and DXF; verify physical print scale. |
| 5 | Planking development and stock layouts; test flattening distortion and physical fit. |
| 6 | Propulsion, equipment and mounting structures; verify shaft and swept-prop clearances. |
| 7 | Hydrostatics, mass balance and basic performance; compare independent reference calculations. |
| 8 | Decks, superstructures, tunnels and appendages; verify interfaces and access. |
| 9 | Families, duplication and revision management; verify reproducibility and FreeCAD exchange. |

Proposed staging, not a finalized implementation schedule. Basic persistence and geometry validation should begin in phase 1. Benchmark against an existing boat when selected; do not delay independent geometric tests. A visual prototype alone does not meet the requirements.

## 7. Remaining decisions and engineering risks

- Exact geometry kernel, interpolation/fairing method, constraint solver and conflict priority; validate straight inclined keel, frame seating, chine flat and bow blend together.
- Exact stock cross-sections, frame landing interpretation, backing locations, intermediate stringer placement policy, joint details, trim allowances and material buffer defaults.
- Quantitative accuracy and panel distortion limits; compound curvature cannot always be flattened exactly. Validate physical patterns and warn of approximate development.
- Specific deck/cabin primitives, drive implementation order, coaming sealing and retention details, family reference groups and inheritance rules.
- Exact plan views, sheet arrangement, CAD exchange format/editability, platform/device support, storage, versioning and installation approach.
- Benchmark boat selection explicitly deferred. Basic performance estimates remain theoretical; structural strength and hydrodynamic behavior require physical verification.

## 7A. Additional proposed acceptance tests

- Change keel rise and aft deadrise; verify station heights, notch seating, straight stock and finished running surface. Detect conflicting locks.
- Change frame topology and stringer section; verify notches, backing, clearances, part IDs and mass update without losing unrelated overrides.
- Verify chine recess, exposed flat, forward blend and planking contact on physical test sections. Check remaining keel material after fairing.
- Toggle tunnels and appendages; verify geometry, displaced volume, cut patterns and mass. Check cabin removal and equipment service access.
- Duplicate and resize a model independently in length and beam; verify fixed equipment/stock dimensions, preserved customizations and advisory conflicts.
- Move batteries and override measured mass; independently verify equilibrium and mass moments. Check performance estimates against stated assumptions.

## 8. Governing references

- Requirements interview in the RC Boat Design project, December 30–31, 2026: current decisions and preferences supersede preliminary ideas.
- *945Hobbies_Plan_Drafting_Standard.md*, v0.1: house drawing conventions and five Hal DeBolt/DMECO Outerzone plan precedents (Continental, Custom Live Wire, Live Wire Rebel, Super Cub, Cosmic Wind).
- *NSM_Scrap.pdf.pdf*, September 2025 Noble Scale Marine concept plan: original motivation, realistic wooden yacht product concept, and preliminary design families (especially pp. 2–7 and 18–25).
- User-described construction workflow and material preferences: shape-defining formers, stock-aware stringers, hand-cut plywood frames, wooden planking, fairing, fiberglass, finishing and installation.

**Success statement:** The user can design an original 30–72-inch realistic RC yacht, customize its geometry and construction, and print coherent full-size templates and followable instructions that materially reduce hand drafting while preserving the woodworking experience.
