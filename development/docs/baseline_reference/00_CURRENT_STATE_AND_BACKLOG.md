# 945 Hull Studio — current state and handoff
As of December 31, 2026 (local project date). **Authoritative status addendum:** supersedes status claims in earlier release notes, not their historical test records or approved engineering requirements.

## Current release
v0.4.1 is an incremental evaluation build, not a completed corrective release or fabrication tool. v0.4 and its two alpha checkpoints remain recoverable; v0.3 and v0.2 are also retained. Standalone HTML/JS, no backend. GitHub Pages repository: `roberttnoble-create/945-hull-studio`; expected URL `https://roberttnoble-create.github.io/945-hull-studio/945HullStudio_v0.4.1.html`. Deployment of v0.4.1 not verified. User tested v0.4 on iPad Safari. No source changes made during this documentation update.

## Product intent and governing standards
Design realistic 1:12 RC wooden boats in actual model inches; X from stern forward, Y signed half-breadth, Z up from DWL. One authoritative mathematical hull model drives all views and construction references. Distinguish skeleton reference, raw stock, faired structure and finished skin. Prefer straight slightly inclined basswood keel, 1 × 1/2 inch stock, 3/4 inch top-open slots matching 1/8 inch plywood frame thickness, 1/2 inch flat centered frame landing, no reciprocal notch. These nominal dimensions are established defaults; actual joint datum, fairing and strength are not validated. Default 1-inch frame member width, recessed 1/2-inch stringers, 1/16-inch basswood skin, 4-inch stock width. Forward stem 1/8-inch shaped plywood with 1/4-inch balsa backing. Physical stations snap to quarter inches from stern; endpoints exact, free curve controls need not snap. Preserve maximum bay spacing (typically 4–8 inches), locks, independent transverse shapes, reference methods, and explicit migration consent. See original Engineering Standards and v0.4 specification for full requirements.

## Release history and actual status
- v0.2: baseline editor, retained unchanged.
- v0.3: spline longitudinal geometry, independent transverse profiles, pivot/support frames, stringer reference layout, bow/transom closure, JSON/CSV. Original 16 automated checks passed. User found Selected Station endpoint editing disabled despite editable fields.
- v0.4 alpha.1: station editor and quarter-inch grid; 9 checks passed. Alpha.2: keel, slots, frame landing and isolated views; 15 checks passed. Final v0.4: integrated 3D references, joint schedule/CSV; 19 checks passed. User observed generator generic rejection, unintended bow keel dip and misplaced-looking physical keel/missing frames.
- v0.4.1: bounded Hermite option for new hulls, existing projects retain interpolation; segment modes straight/automatic/up/down/free; improved beam validation and zero-percent peak support; collinear aft keel span detection, invalid/deferred frame references and theory visibility changes. Header still displays v0.4 in source although browser title is v0.4.1. Schema remains version 4. Existing v0.4 regression suite rerun for this handoff: 19 passed, 0 failed. No dedicated proof of new interpolation behavior or exact screenshot reproduction. Real browser/device testing outstanding.

## Evidence from user testing (v0.3/v0.4)
- IMG_0182.webp: T selected, editable station fields but disabled Apply; endpoint edit restriction. v0.4 implemented endpoint editing; user acceptance not confirmed.
- IMG_0183.png: 36-inch hull, sheer maximum 10 at 65%, transom sheer 8, chine maximum 8 at 50%, transom chine 9, spacing 4, chine end 98%. Invalid maximum < transom; generic error obscured cause. Some inputs obscured. Tumblehome is legitimate; do not reject merely because chine exceeds sheer.
- IMG_0184.webp: 36-inch hull, aft keel Z -1.75, transition X 24.70 Z -2.4083, stem X 35.28 Z 2, bow X 36 Z 4.27. Large unintended downward spline excursion near X 30. Exact project JSON unavailable; these rounded coordinates are a partial reproduction fixture, not the exact hull.
- IMG_0185.webp: theoretical hull unchecked, physical references checked; apparent keel misplacement and only two amber frame outlines. Later edited transition at 77.181% / Z -2.3102, outgoing straight. Cause not established: investigate absolute geometry, stock extent, invalid-joint filtering and projection separately. Do not infer correct keel location solely from a side-on screenshot.

## Prioritized backlog / acceptance gates
| ID | Priority | State | Requirement and next acceptance evidence |
|---|---|---|---|
| GEO-01 | P0 | Partial | Bounded automatic Hermite: analytical extrema/derivative tests including screenshot fixture, close knots, equal values and peak endpoints. |
| GEO-02 | P0 | Partial | Explicit concave/convex/free modes: current up/down uses per-segment slopes, not a global constraint solver. Verify curvature signs, locks, intentional extrema; reject incompatible constraints. |
| GEO-03 | P0 | Open | Straight/curve tangent continuity where feasible. Current independent slope clipping can break C1; no universal C1/C2 claim. Add explicit conflict handling, manual tangent UI, derivative checks. |
| GEO-04 | P0 | Open | Report unintended extrema, inflections, tangent discontinuities with curve/segment IDs; distinguish deliberate rocker/hook. |
| STR-01 | P0 | Partial | Keel absolute placement: current stock line connects theoretical keel samples at start/end plus offset; automatic end improved but vertical datum unchanged. Verify underside/top/floor at absolute XYZ, no unintended protrusion, correct orientation in all views. |
| STR-02 | P0 | Open | Define straight stock versus curved theoretical bottom, start/end/stem transition and manual overrides. Do not silently substitute 70% fallback as valid stock. |
| STR-03 | P0 | Partial | Frame landing equals slot floor, check front/back faces, thickness, fairing/contact, narrow sections, end breakout and overlap. Existing relative tests insufficient for spatial acceptance. |
| STR-04 | P0 | Partial | All physical frames visible even when joint deferred/invalid; verify no stock-null early return hides frames, endpoint treatment and view toggles. |
| VIS-01 | P0 | Open | Numerical and actual browser visual agreement across plan/profile/body/3D/isolated views. Test iPad touch and desktop. |
| GEN-01 | P0 | Partial | Specific field-level errors for generator, preserve draft, identify all conflicting inputs; verify zero-percent peak and intentional tumblehome. |
| UI-01 | P0 | Pending user acceptance | Station edits all five fields, T/B constraints, locks, persistence, undo/redo, selection changes, touch interaction. |
| SYS-01 | P0 | Partial | Preserve v0.4 construction and grid functionality, legacy projects unchanged until explicit conversion; add dedicated v0.4.1 migration tests. |
| SYS-02 | P1 | Open | Correct displayed release header, versioned release notes and test harness stale comments; ensure reproducible release hashes. |
| STR-05 | P1 | Open | Physical stem/transom joints, solid/open/U frame topology, member widths, recessed stringer notches, chine detail and backing. Deferred until P0 geometry accepted. |
| FAB-01 | Later | Deferred | Skin offsets, fairing/bevels, actual fit/strength, stock/kerf allowances, plank development and calibrated cutting templates; no fabrication-ready claims. |
| FUT-01 | Later | Deferred | CAD/PDF/DXF, material bank, superstructure, propulsion, hydrostatics, performance, stock layouts and construction guide per original standards. |

## Engineering risks and implementation decisions
Automatic interpolation clips slopes per segment; this bounds monotonic automatic segments but may introduce tangent discontinuities. Explicit up/down mode independently assigns endpoint slopes around the secant, so adjacent segments and locks may conflict. Free Hermite is not yet a fully user-controlled tangent system. Legacy spline still available and can overshoot. Do not claim all curvature constraints are enforced globally. Default v0.4 straight keel run 33.6 inches with seven eligible slots and two forward deferred joints; nominal 0.25 inch raw residual, estimated forward edge after fairing about 0.047 inch. Strength and actual planking support unknown. Physical references are not solid frame cut profiles. No actual iPad/desktop browser validation in development environment; Chromium unavailable in earlier sessions. Automated DOM harness is not a browser. User should save exact problematic JSON before modifying further.

## Recommended next-chat workflow
Start with independent source review of v0.4.1 and original standards; do not assume previous design decisions are correct. Reproduce both user defects using screenshot fixture and exact JSON if supplied. Establish analytical geometry and absolute-coordinate tests that fail before fixes. Decide whether a constrained Hermite solver or another shape-preserving approach best meets requirements. Implement small recoverable increments; validate actual browser interactions and coordinate consistency before expanding features. Do not overwrite live GitHub or previous releases without owner approval. Record pass/fail/not-run separately. No feature expansion until P0 acceptance.

## Package index
Current HTML, recovery v0.4/v0.3/v0.2, v0.4 alpha checkpoints, v0.4 specification and historical release notes, v0.4 and v0.4.1 test harness/results, example JSON, four user screenshots, current handoff and hash manifest. Original broader project standards remain in RC Boat Design Library; this handoff summarizes rather than replaces them.
