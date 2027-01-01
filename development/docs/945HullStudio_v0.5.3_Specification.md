# 945 Hull Studio v0.5.3 — Construction Drawing Workspace

**Specification 1.0 | 2027-01-01 | Owner-authorized implementation scope**

## 1. Purpose and controlling baseline
Transform v0.5.2 Guided Workspace into a landscape-first, drawing-led construction workspace inspired by Hal deBolt model construction plans. This is a presentation/workflow release, not an engineering correction or manufacturing-ready release. The v0.5 engineering foundation contract, historical requirements, validation records and backlog remain controlling except for explicitly revised UI workflow and milestone sequencing below.

Before coding, retrieve the complete v0.5.2 modular source archive, standalone HTML, checksum manifests, regression fixtures, engineering specifications and backlog. Verify checksums, execution/testing capability and artifact delivery. Preserve the exact baseline. Stop if the complete baseline or specification is unavailable; never substitute a simplified prototype. No live deployment authorized.

## 2. Requirements and priorities
P0 mandatory: six stages, landscape-first screen-sized sheets, synchronized orthographic views, default all-frame overlay, independent chine/sheer overlays, compact diagnostics, existing editing functionality and saved-design compatibility. P1 expected: collapsible editing panel, individual drawing enlargement, sheet identification. Any P1 deferral must be documented and justified. No new engineering algorithms or printable construction templates.

## 3. Six-stage workflow
Navigation unrestricted; no mandatory completion order. Preserve all existing controls, including advanced and reference/export functions, with contextual access.

| Stage | Scope | Default sheet |
|---|---|---|
| 01 Bounding dimensions | Basic proportions: length, beam, transom, initial height/draft and generator; project name retained | Aligned overall profile and plan |
| 02 Hull skeleton | Longitudinal curves, transverse profiles, frame spacing/count/insertion/movement/removal, keel, stringers, structural stock and joints | Structural profile, plan, overlaid body plan, selected frame |
| 03 Hull planking plan | Future lower hull and side skin, seams, stock | Existing hull profile and plan references |
| 04 Cabin and internal components | Future cabin, cockpit, equipment, access and internal structure | Existing general arrangement references |
| 05 Topside planking | Future deck and superstructure skin, roof, hatches | Existing deck/hull outline references |
| 06 Running gear | Future motors, shafts, propellers, rudders and installation | Existing hull profile and plan references |

Stages 03–06 are explicitly deferred workspaces, not new engineering functionality. Do not present fictitious editing controls. Preliminary running gear geometry may inform earlier stages in future releases. Stage 02 retains station table, 3D wireframe, joint details, local profile overrides, curve reference binding, insertion and all existing advanced controls. Retain existing generator replacement confirmation, reference CSV exports and draft lifecycle.

## 4. Drawing workspace
- Persistent compact toolbar: project name, new/open/save, undo/redo, definitions and diagnostic indicator; six-stage navigation with narrow-screen fallback.
- Landscape drawing area approximately 75–80% of available width with editor open; contextual collapsible right panel approximately 260–320 CSS px, independently scrollable. Target 44 CSS px touch controls. Use remaining viewport height; avoid routine page scrolling in landscape. Portrait stacks regions with accessible controls.
- Screen-sized stage sheets, clear sheet/view labels, compact layer controls, model-inch units. Enlarge any individual drawing into available workspace and restore prior composition. Preserve access to legacy detail views.
- Reuse existing SVG renderers where practical; separate drawing renderer, sheet composition, viewport transform, layer state, selection and drafting theme. No change to engineering coordinates: X from transom, Y half-breadth, Z=0 design waterline.
- Profile and plan use common longitudinal scale and aligned station X positions, including on resize. Body sections share common transverse scale, centerline and vertical datum. Do not individually fit each overlaid frame. Selected components synchronized across views; enlargement and resizing do not mutate geometry.
- Proposed drafting defaults: bow right, off-white background, charcoal primary geometry, thin gray secondary geometry, muted amber/brown structure, blue selection, distinct restrained chine/sheer colors, dashed DWL, dash-dot centerline, compact dimensions. Preserve meaningful existing reference distinctions.

## 5. Frame inspection and layers
Default body plan: all physical frame outlines visible; selected frame emphasized; centerline and DWL visible; selected-frame dimensions only. Independent chine and sheer overlay toggles default OFF in body plan. Profile and plan retain normal chine/sheer lines. Provide isolated-frame inspection and restore all-frame mode. Stringers optional where supported. Keel visible where relevant. All views derive from the same existing calculated model; overlay curves are actual projections, not separately invented approximations. Frame intersections must correspond to engine output. Body-plane projection is not a longitudinal fairing test; virtual fairing batten and numerical curvature diagnostics deferred. Layer/inspection changes must not mutate design or consume undo history.

## 6. Compact engineering diagnostics
Replace persistent warning banners with a global upper-right toolbar indicator across all stages. Neutral check when no detected conflicts, amber warning with count for warnings, red error with count for errors; highest active severity controls appearance. Count outstanding issues; preserve existing classification and messages without inventing severity or new diagnoses. Desktop hover/click and iPad tap open a dismissible, independently scrollable popover. Include severity, existing issue description, affected component if identifiable, corrective guidance if known, and selection/highlight link where supported. Separate general engineering limitations from active issues. No automatic expansion or persistent banners consuming drawing space. Keep existing operation-blocking/contextual feedback and validation behavior intact. Update diagnostics as design changes. Warning-free does not imply physical validation. Provide keyboard-accessible activation/dismissal as practical.

## 7. State and compatibility
Keep schema 4; no planned schema increment. Preserve existing geometry, structural settings, project name, legacy saved properties, import/migration and save/open behavior. New stage, panel, enlargement, overlay and popover state are session-only; no serialization or undo entries. Preserve existing legacy saved visibility semantics rather than silently changing them. Retain explicit numerical applies, immediate controls, precision safeguards, unapplied drafts, stale draft restore/discard, replacement confirmation and undo/redo. New presentation navigation must not trigger legacy geometry mutation or allocate revisions. Never overwrite original legacy design files during migration testing.

## 8. Controlled increments
Each checkpoint must be recoverable, with test evidence. Stop on failed mandatory gates; fix or report before proceeding.

### A — Workflow restructuring (v0.5.3-a)
A01 retrieve/verify baseline; A02 archive recovery; A03 record engine checksums; A04 replace seven-stage navigation; A05 redistribute all existing controls into stages 01/02 with reference access; A06 future workspace definitions; A07 unrestricted navigation; A08 preserve draft/edit transactions; A09 historical regression suite.
**Gate:** all existing functionality accessible; identical engineering results.

### B — Drawing workspace (v0.5.3-b)
B01 viewport landscape layout; B02 stage compositions; B03 shared profile/plan scale; B04 collapsible editor; B05 individual enlargement; B06 drafting theme; B07 sheet identifiers; B08 compact diagnostic indicator; B09 hover/click/tap popover; B10 responsive overflow checks.
**Gate:** coherent screen-sized workspace, no lost controls or diagnostic information.

### C — Frame inspection (v0.5.3-c)
C01 common transverse transform; C02 default all physical frames; C03 selected emphasis; C04 chine toggle; C05 sheer toggle; C06 isolated mode; C07 synchronized selection; C08 presentation state separate from transactions; C09 verify rendered coordinates against engine output.
**Gate:** faithful existing geometry representation; inspection does not alter design.

### D — Integration and release (v0.5.3)
D01 historical regressions; D02 new workspace regressions; D03 archived saved designs; D04 save/open round trips; D05 engine byte identity; D06 desktop browser; D07 landscape/portrait; D08 roadmap/backlog; D09 standalone/modular build; D10 recovery archive/checksum manifest; D11 limitations and owner acceptance checklist.
**Gate:** recoverable release candidate, documented evidence, no undisclosed engineering changes.

## 9. Acceptance tests
| ID | Test / expected result |
|---|---|
| WF-01 | All six stages accessible in any order |
| WF-02 | All legacy editing and reference functions accessible |
| WF-03 | Stage switching leaves design/history unchanged |
| WF-04 | Draft behavior preserved |
| DW-01 | Corresponding profile/plan stations align on screen |
| DW-02 | Common transverse transformation for all frames |
| DW-03 | Enlargement does not mutate geometry |
| DW-04 | Panel collapse expands workspace |
| DW-05 | Landscape avoids routine page scrolling |
| DW-06 | Portrait controls accessible |
| OV-01 | All physical frames visible by default |
| OV-02 | Independent accurate chine overlay |
| OV-03 | Independent accurate sheer overlay |
| OV-04 | Consistent frame selection/highlight |
| OV-05 | Layer changes do not mutate design/history |
| DG-01 | Indicator count and severity match existing diagnostics |
| DG-02 | All existing diagnostic messages accessible |
| DG-03 | Hover/click/tap activation and dismissal |
| DG-04 | Existing validation restrictions preserved |
| PS-01 | Previously supported archived designs readable |
| PS-02 | Committed design preserved by save/open round trip |
| PS-03 | Engine byte identity and numerical equivalence |
| PS-04 | Baseline and intermediate checkpoints recoverable |

Run existing historical regression, direct engine equivalence, migration and guided workspace tests, adapting only UI expectations intentionally superseded by this specification. Preserve original tests/evidence. Add new workspace tests. Record commands, environment, fixtures, expected/actual results, pass/fail/not-run and reasons. Distinguish simulated DOM/viewport tests from real browser rendering, actual iPad Safari and owner acceptance. Never claim unrun tests passed. Existing engineering defects and physical validation remain open. Missing real device testing must be disclosed; candidate status is not owner acceptance or manufacturing certification.

## 10. Deliverables
- `945HullStudio_v0.5.3.html` standalone offline application
- `945HullStudio_v0.5.3_Source.zip` complete modular source, deterministic build, tests/results, exact baseline and recoverable intermediate checkpoints, checksum manifest, README
- `945HullStudio_v0.5.3_Specification.md` this controlling specification
- `945HullStudio_v0.5.3_Release_Notes.md`
- `945HullStudio_v0.5.3_Validation.md`
- `945HullStudio_v0.5.3_Roadmap.md`
- `945HullStudio_Backlog.md` consolidated with original IDs and evidence retained

## 11. Roadmap and exclusions
v0.5.1 modular extraction and v0.5.2 guided workspace preserved; insert v0.5.3 construction drawing workspace. Shift former v0.5.3 longitudinal corrections to v0.5.4; transverse/independent physical layout to v0.5.5; physical reference correctness to v0.5.6; integration and owner/device acceptance to v0.5.7. Preserve all original engineering gates and backlog IDs. Later provisional milestones: v0.6 hull planking, v0.7 cabin/internal arrangement, v0.8 topside construction, v0.9 running gear, v1.0 validated construction plans. No commitment to dates or detailed later scope.

Excluded: new hull algorithms, joint corrections, plank development, cabin/equipment modeling, propulsion calculations, full-size cutting templates, cloud storage, design management system, live deployment and subsequent engineering releases.

## 12. Decision provenance and limitations
Owner explicitly requested six stages, basic proportions first, landscape orientation, traditional construction-plan style, screen-sized multi-view sheets, default all-frame overlays, independent chine/sheer toggles and compact warning icon with detailed hoverover. Owner authorized implementation of the detailed plan. Right panel, bow-right orientation, drafting colors, session-only new preferences, deferred stage presentation, severity conventions, touch behavior, SVG reuse and version sequencing are implementation defaults proposed by assistant in that plan, not separately confirmed design choices. Existing geometry defects remain; actual iPad testing may require owner participation. Source inspection may reveal renderer refactoring needs; do not change engineering algorithms to accommodate presentation. No implementation or validation is claimed by this specification.

## 13. Standing development process
Separate design/specification, implementation and evaluation conversations. Save approved specification in Library before coding. Verify complete baseline and execution/testing/artifact capabilities. Preserve checkpoints, disclose blockers, do not substitute prototypes or advance past failed mandatory gates. Obtain separate authorization before deployment.
