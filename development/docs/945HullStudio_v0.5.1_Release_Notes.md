# v0.5.1 release notes — engineering foundation extraction
**December 31, 2026 | Evaluation checkpoint, owner approval of implementation scope received. Owner review/acceptance pending.**

## What changed
- Frozen v0.4.1 and every archived release listed in its manifest. All nine hashes match. Earlier recoveries included byte-for-byte. The original handoff files, Library releases and live deployment have not been edited.
- Extracted explicit modules for domain evaluation, physical reference geometry, layout, project import, station transaction, projection and CSV. Moved view drawing into its own adapter and separated snapshot history utilities. Browser controller and UI markup remain recognizably v0.4.1.
- Dependency-free deterministic build regenerates standalone local HTML. New title and header indicate v0.5.1, saved schema and interpolation behavior unchanged. Existing JSON/CSV default filenames remain v04 intentionally.
- Added direct, independent original-evaluator characterization, archived-version migration tests, optional real Chromium test, and release/backlog evidence. Included frozen v0.5 specification and underlying engineering standards.
- Seven-stage guide and routing described as architecture sketch, not implemented. No solver, layout policy, construction default, geometry or feature correction; no v0.5.2 activity.

## Gate results
Baseline and candidate 19/19 historical cases pass separately; 15 original-vs-extracted fixtures compare 5,184,374 finite values with zero absolute delta, plus two matching nonfinite legacy values; actual archived-version longitudinal checks compare 20,020 values with maximum absolute delta 3.774758283725532e-15 model inches. Original and candidate agree, including known bugs. See Validation for coverage and detailed limitations. Desktop browser launch blocked (missing executable); actual iPad and physical verification not run. Gate is a numerical/architectural checkpoint, not full owner/device acceptance. Do not publish before explicit user authorization.

## Carry-forward
Existing defects are retained intentionally, not newly accepted engineering behavior. The default faired edge residual near 33.5″ is only ~0.016″; construction feasibility unproven. The no-stock fallback drops physical paths, pinch remains accepted, adjacent frame changes from free knots and locked-segment endpoint edits are reproduced. Legacy render/controller mutability remains. Stage UI, stable identifiers, transactional edits, stronger solver, frame faces and physical template architecture remain future increments. All previous requirements retained.

## Recovery
Releases in recovery/ have archived hashes and are runnable independently; use a separate project copy. 0.5.1 has no new schema conversion; older v0.4 may reject bounded interpolation despite schema 4. Migration from older grid-free releases is the original v0.4.1 approval flow, not newly improved conversion. No live deployment changes.
