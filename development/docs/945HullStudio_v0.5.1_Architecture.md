# v0.5.1 — as-built modular architecture
## Source boundaries
CommonJS is selected over ES module/TypeScript toolchains for this checkpoint: plain JS, explicitly imported dependency graph, directly executable headlessly in Node, no package install, no server and deterministic offline bundle. This differs from the preferred but non-mandatory ES-module approach in the specification. Functions are extracted from the frozen source; do not infer stronger engineering contracts merely from new files.

| File | Responsibility / contract | Dependencies (domain) |
|---|---|---|
| common.cjs | Legacy defaults, numeric helpers, EPS, ID allocator and cloning | none |
| references.cjs | resolve variable X references; sorted frames, names and pivot positions | common |
| curves.cjs | legacy Hermite, bounded Hermite, smooth spline, extrema, polynomial evaluation | common, references |
| layout.cjs | quarter-inch grid, protected/bound frames, legacy migration plan, explicit mutating distribution | common, references |
| hull.cjs | loaded-design longitudinal and transverse evaluators, diagnostics, members, profile samples | common, references, curves |
| construction.cjs | stock/slot/landing/reference frame geometry and diagnostics | common, references |
| model.cjs | synchronous evaluation: model3 then construction4, returns composed reference snapshot | hull, construction |
| project.cjs | starter creation, schema 2/3/4 import validation/migration, profile helpers | common, references, layout, construction, model |
| station-edits.cjs | station constraints and clone-validate-return transaction | common, references, layout, model |
| exports.cjs | reference CSV serialization; no browser/download concerns | common, references, layout |
| projection.cjs | world-space physical 3D wire/outline geometry | no dependencies |
| history.cjs | snapshot list limit and undo/redo helpers without DOM | common |
| dom.cjs | DOM lookup and editor markup utilities | browser only, lookup lazy |
| drawing.cjs | SVG path/line/text helpers and construction summary | common, dom |
| views.cjs | real draws of plan/profile/body, table, section, detail and 3D; injected live read context | common, references, layout, projection, dom, drawing |
| app.js | legacy editor/generator, browser event handling, selected objects, history ownership, view context, import/export download orchestration | explicit domain/presentation modules |
| shell.html | existing markup/CSS, title and visible version label | build insertion marker |

Flow: project intent → explicit reference resolution / physical layout → longitudinal functions → theoretical cross-sections and stringer reference paths → construction reference computation → composed model → presentation / CSV. Layout still depends on free control positions in the legacy graph. Drawing adapters receive the composed model and current view context; their only mutable output outside the DOM is the per-view coordinate map for pointer handling. They do not redistribute frames or change design intent. Model itself evaluates headlessly; comparisons verify no input-document change for the characterized fixtures. Layout/import deliberately mutate a caller-owned document (old API) while station-edits returns a validated clone. App calls refreshFrames in the legacy render controller, preserving observable behavior. This means ARC-01 is partly addressed, not fully closed: render orchestration remains capable of changing layout/IDs; editor commands are not yet uniform. No new persistent-ID allocation rules, typed diagnostics, revisions or caching.

## Build
`build.cjs` embeds CommonJS source modules in sorted filename order and a tiny, synchronous module cache in one strict classic script; app entry stays classic to support the archived VM harness. No external network resources or JS runtime dependencies. Node modules can also be required directly. No transpilation/minification. Version in title and header is 0.5.1, file schema remains 4, interpolation retains legacy/smooth/bounded. CSV and project filenames unchanged to preserve workflow; distinguish release by HTML filename and checksum. Historical harness comments are not modified (hash preservation).

## Seven-stage shell sketch — design only
```
Persistent project toolbar       [Setup | Envelope | Shaping | Frames | Structure | Review | Plans]
                                 ^ any stage may be selected (no gate)
+-------------------------------+--------------------------------+
| main coordinated canvas       | current stage / object panel   |
| selected appropriate view     | basic controls + local Advanced|
| optional secondary view       | apply / diagnostics            |
+-------------------------------+--------------------------------+
             Back / Continue (navigation only, no model edits)
```
Proposed adapter: stage registry has id, label, default view, available editor panels, status function reading current revision and whether capability exists. Navigation sets presentation-only activeStage, retains committed doc/drafts and local disclosure, does not call geometry/layout changes. The seven-stage map in 02_v0.5_Guided_Workspace.md remains controlling. Setup uses starter/open; Envelope longitudinal editors; Shaping selected station/profile; Frames physical layout; Structure keel/frame references; Review diagnostics and reference exports; Plans explicitly unavailable until genuine templates. No global advanced toggle, no forced completion. This is a routing sketch only, not runtime code or stage completion. Actual legacy tabs and editor interactions remain intact for 0.5.1.

## Subsequent increment boundary
0.5.2 (not started) can modify curves and transaction semantics behind characterized interfaces. A later schema and physical part/transform contract must be explicitly authorized, including migration previews and stable identities. No cut outline or finished hull claim. Existing engineering assumptions, unresolved O-01–O-06, and deferred templates remain per Engineering Contract and consolidated backlog.
