# 945 Hull Studio — Engineering standards
v1.0 | December 31, 2026 | Applies to intended product, not proof of implementation

## Status and precedence
Confirmed construction conventions and editable defaults are separated from proposed implementation details. The detailed RC_Boat_Design_Requirements_v0.2.md and the product specification govern. Tolerances, joint shape and material performance assumptions are to be verified. All final drawings must agree with a common mathematical model; no independent illustrative curves are acceptable as engineering outputs.

## 1. Geometry and coordinate conventions (GEO-001–005)
- Physical model inches are the design and print units. 1:12 means one model inch represents one full-size foot. Equipment may be entered in millimeters and converted. Keep physical dimension values separate from view pixels and model scale.
- Proposed explicit coordinates consistent with v0.1: X from transom toward bow (aft end X=0), Y signed transverse distance from centerline, Z vertically upward from a chosen baseline. Document origin and sign in project and export. The design waterline and construction/inclined-keel baseline are separate.
- Separate primary skeleton-reference surface, raw stock/cutting geometry, faired structural surface, finished planked/glassed exterior. The skeleton drives design; if skin thickness changes, skeleton reference stays fixed by default and finished dimensions, seams/joints and analysis update. Do not apply a second skin offset inward.
- A design station defines hull geometry; a physical frame is sampled at a construction location and has material thickness, notches and face/bevel allowances. Frame spacing must not alter hull geometry.
- At every appropriate station, distinguish theoretical keel V point, physical flat seating interface and finished centerline; chine inboard bottom intersection, exposed flat and outboard edge; sheer. Compute local cross-sectional geometry from these definitions before drawing any view.
- For a straight V before chine flat and keel landing corrections: deadrise = atan((chine Z − theoretical keel Z)/half chine beam). Specify the controlling geometry and derived variables; redundant locked dimensions may conflict. Report conflicts and do not silently violate a lock.
- Straight inclined keel preferred: transom rise r (inches) over horizontal straight run L gives inclination atan(r/L); stem profile can be shaped separately. Optional aft constant-deadrise region with adjustable extent and bow transition. Do not unintentionally introduce hook, rocker, inflections or chine/shear inversion. No fixed universal angle.
- Curve editing and transverse editing stay bidirectionally synchronized. Default parametric sections, optional control-point overrides; fair neighboring sections with adjustable influence, lock stations/curves, preserve hard edges. Automatic fairing must not erase intentionally locked features. Station shape can vary from straight flare to concave flared topsides to tumblehome. Exteriors mirror by default; internals can differ on each side.
- Automatic bow entry and transom geometry are provisional until verified. Geometry should be continuous where intended, with properly closed stem/transom and no self-intersections, inverted sections, unexpected discontinuities or degenerate panels outside intentional endpoints.
- Optional simple tunnels derive from drive position and input width/depth/length/transition; edit affected skeleton, planking and finished exterior consistently. Optional swim platform, bow pulpit, spray rails and skegs are individually adjustable parametric components with mounting details, mass and templates.

## 2. Structure and joinery (STR-001–005)
Frames primarily establish shape and provide gluing support; planked, fiberglassed shell carries integrated loads. Reinforce concentrated drivetrain/mounting loads. Hand-cut construction, final fitting and fairing by sanding are expected. Plans should give accurate target shapes and, where applicable, rough-cut/trim allowances. Do not overcomplicate with precision-machined joinery.

| Default | Nominal value / construction |
|---|---|
| Frame stock | 1/8-inch plywood; typically 12 × 12-inch stock sheets; single pieces where possible. |
| Frame member width | 1 inch with nominal fully recessed 1/2-inch stringer; adjust with size and material; measure actual remaining ligament. |
| Keel | 1 inch high × 1/2 inch wide basswood; straight, slightly inclined if desired. |
| Keel transverse frame slots | 3/4 inch depth through top, longitudinal width matching frame thickness (normally 1/8 inch); nominal 1/4-inch remaining keel before fairing. Frame slides in without reciprocal notch. |
| Frame landing | Flat nominal 1/2-inch horizontal width at centerline, matching keel width; exact interpretation and seating/fairing geometry still need a physical check. |
| Bow stem | 1/8-inch shaped plywood in forward keel notch, 1/4-inch shaped balsa backing to support planking. |
| Stringers | Nominal 1/2-inch basswood or balsa, fully recessed; individual cross-sections adjustable. |
| Planking | 1/16-inch basswood for most panels; 4-inch nominal stock width. |
| Chine | Single member, recessed into frame; nominal 1/16-inch recess for bottom skin, topside laps over outboard face, underside exposed as chine flat. Blend flat toward bow. |
| Adhesive | Medium CA preferred; provide usable mating and clamping surfaces. |
| Coaming | Nominal 1/2-inch raised splash-resistant perimeter beneath removable superstructure. |

- Frame topology options: solid enclosed bulkhead, closed perimeter with open interior, U-shaped/open-top frame; default closed perimeter/open interior. Member width and opening editable; solid alone does not guarantee watertightness. Split oversize components to stock using credible joints, backing and alignment references.
- Establish slot positions/orientation relative to inclined keel and actual frame faces. Raw rectangular keel remaining material is faired to local bottom (point/V where suitable) and bottom planks lap across it. The frame seat must not erroneously become the final external V point. Verify residual stock and contact length.
- Hull bottom starting arrangement: keel, one intermediate stringer per side, chine. Topside starting arrangement: chine and upper stringer/cap rail; add intermediate support when developed width exceeds stock width. Panel support, curvature and clamping practicality matter more than conventional full-size structural spacing. Exact automatic curvature policy still unresolved.
- Chine detail: bottom planking ends at the inboard member/recess; topside covers outboard face; underside of member remains part of finished surface. Recess follows planking thickness; account for exposed flat in hull volume. Preserve crisp edge and fade smoothly forward; do not treat flat as an additional full hard chine by default. Exact cross-section verified with builder before detailed templates.
- For strong forward flare, conventional straight-stock stringer may stop around 3/4 of length; use shaped plywood members or laminated thinner flexible strips forward. Transition length adjustable; design mating/joining geometry and adequate backing.
- Auto-generate backing at predetermined locations. Initial proposed locations: stem/keel transition, transom perimeter and selected panel seams. Builder may change parts. Different materials must be independently assignable and notches/dependent shapes recomputed.
- Solid plywood transom default; framed/planked curved alternative. Reinforcement and equipment penetrations editable.
- Design defaults → group overrides → individual overrides. Preserve the most specific override and allow reset; changing stock must preserve intended reference shape where feasible, regenerate affected joints and flag conflicts. Individual component addition/removal/relocation/reshape is supported. Keep stable part IDs where feasible.

## 3. Planking and materials (PLK-001/002, MAT-001/002)
- Use developed surface width and stock, not projected width alone, to lay out seams and longitudinal supports. Automatic layout is editable; changes regenerate affected structural support. Use curvature-aware segmentation or narrower planks if a single panel cannot fit.
- Full-size panel development must derive from 3D surface. Perfect flattening of generally double-curved surfaces is impossible without stretching, cutting or distortion; report a suitable error metric and identify approximate panels, seams and fit allowance. Do not mark unverified flat patterns exact. Threshold and algorithms TBD.
- Local bend strain estimate for a simple bend: e ≈ t/(2R), t being thickness in bending direction and R centerline radius. Curvature, grain, density, moisture and defects change behavior. Use generic material advisory properties initially; no guaranteed bend/failure thresholds. For difficult bends, use thinner strips, lamination or shaped wood.
- Material bank fields: material, dimensions and density, quantity, grain orientation, usable size, offcuts; map part IDs to net quantities and cutting layouts. Prioritize grain and integrity, track cutting clearance and shortage, permit manual rearrangement. Suggested buffer by material/method, clearly identified; percentage defaults TBD. Optimized cutting layout separate from unique part templates.
- Stock and purchased component physical dimensions do not scale automatically when a hull derivative changes. Refit custom geometry, preserve override intent, flag exceptions.

## 4. Superstructure and propulsion (SUP-001/002, PRP-001/002)
- Deck transversely flat following sheer by default; optional camber, recessed cockpit, raised foredeck and stepped levels. Adapt support frames. Parametric cabin with customizable panels.
- Design removable cabin and matching deck opening/coaming together. Access to batteries, motors, shafts, ESC, rudder/servo and hardware; model removal clearances where feasible. Coaming splash resistance, not certified waterproofness. Optional gasket, overlap and retention specifics remain proposed.
- Shaft-first conventional drive: derive motor alignment from propeller position, shaft length, angle and coupling allowance; define endpoints and shaft datum before computing. Optional bidirectional motor-first solution with locks. Provide twin spacing and swept propeller circles, hull penetration, clearance to hull/frames/stock/equipment. Other drive modules as supported.
- Automatically generated editable simple wooden motor beds, battery trays, servo mounts and local reinforcement transfer actual loads into hull. User-entered dimensions/mass; no catalog required. Battery count, independent XYZ/weight/dimensions and allowable travel.

## 5. Hydrostatics and performance (HYD-001/002)
- Integrate submerged volume of finished exterior, including chine flats and tunnels as appropriate; use stated water density. At specified design waterline compute displacement and buoyancy center. For total mass and CG solve equilibrium draft/trim/heel when feasible; display predicted vs intended waterline.
- Compute mass moments from part geometry and material density and equipment positions; separate calculated, estimated and measured weights. Add glue, fiberglass, epoxy, paint, hardware/finish; user overrides measured weights. Recalculate for repositioned batteries and equipment.
- Froude equivalent model speed = full-scale speed/sqrt(12); preferred 30 scale knots ≈ 8.66 model knots ≈ 9.97 mph. No guarantee of scale wake, dynamic trim or stability.
- Basic estimates: pitch speed from propeller pitch/RPM; loaded RPM and slip assumptions for possible speed ranges, power-to-weight and battery runtime. Additional static stability and approximate planing/power/trim methods only if applicable and labeled as theoretical; no validated dynamic performance model. Show input assumptions, units and error/uncertainty. Benchmark boat later.

## 6. Drafting and exports (DRW-001–003, SYS-005)
- Full model size = 1:1 in actual inches. Master plan and separate cutting templates, large-format plotter widths to be confirmed; no tiled home output initially. Verify mathematical dimensions, print-at-100%, calibration bars (1 inch and 100 mm per existing drafting standard), physical plot test.
- Black vector geometry on white, clear lineweight hierarchy: visible heavy, internal medium, dimension/leader fine, dashed hidden, dash-dot centerline. Readable lettering and whitespace. Align plan/profile/stations; label part IDs, quantity, material, thickness, grain, orientation, bevel/trim allowances and mirrored duplicates.
- Proposed sheet purposes: general arrangement; hull lines/body plan; structure and building board (level baseline, centerline, stations, keel height/alignment); full-size keel/frames/transom/other cut patterns; planking; propulsion; stock schedule; illustrated guide. Exact requested views/sheet layout to be reviewed with owner. No automatic jig initially. Plan guide includes construction sequence and actual mating details. DeBolt references inform clarity, not copy-specific geometry.
- PDF vector/text, DXF with units/appropriate layers and stated kerf; FreeCAD-compatible 3D format to be decided. Record design revision and scale on every output. All derived from same model. Report invalid or uncomputable geometry instead of emitting fabricated shapes; advisory warnings may be overridden, no silent corrections.

## 7. Open engineering parameters
No unvalidated values become a mandatory standard. Resolve via user review or tests: hull lofting/interpolation, curve/lock priority, dimensional/flattening tolerances, crease transitions, precise landing/notch/chine shape, wood stock lengths/densities, backing defaults, joint allowances, buffer, coaming details, sheet views/widths and CAD exchange format. Source: requirements v0.2 and drafting standard; user-specific drawings remain references rather than exact extracted geometry.
