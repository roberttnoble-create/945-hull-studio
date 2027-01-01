# 945 Hull Studio — Release history
Record v1.0 | December 31, 2026

## v0.1 — Proof of concept (frozen evaluation baseline)
Published by owner through a manual GitHub upload; user reported it was a great start. This is the current observed version, not a construction-ready CAD tool.

- [Running application](https://roberttnoble-create.github.io/945-hull-studio/945HullPrototype.html)
- [Repository source](https://github.com/roberttnoble-create/945-hull-studio/blob/main/945HullPrototype.html)
- Branch: main. File: 945HullPrototype.html. Fetched December 31, 2026; exact Git blob SHA **01404f9feefbc00712e42fe1fd823d11586a32d0**. This identifies file contents, not a commit or release tag. The prior saved HTML prototype remains available in the project; no new commit/tag/website edit made during this documentation session.
- Repository is public. Do not publish private reference images, user designs, or private requirements without the owner's explicit approval.

### Implemented in source
- Global numerical controls for length, maximum sheer beam, transom sheer beam, aft keel rise, straight keel fraction, aft/bow sheer heights, aft/mid/forward deadrise, forward flare.
- Profile, plan and body views plus drag-rotated 3D wireframe, calculated from one sampled parametric section function. 13-row station table (read-only); longitudinal display uses 41 samples.
- Export/import JSON project with version field and parameter values. Not yet a persistent project/family library.
- Simple chine-above-sheer advisory check.

### Default design snapshot
| Parameter | Value |
|---|---:|
| Length | 48 in |
| Maximum sheer beam | 12 in |
| Transom sheer beam | 10 in |
| Transom keel rise | 0.75 in |
| Straight keel fraction | 0.72 |
| Aft sheer height | 5 in |
| Bow sheer height | 8 in |
| Aft / mid / forward deadrise | 10 / 16 / 40° |
| Forward flare input | 1.1 in |

### Known limitations
- Geometry formulas are provisional. Dense source-level sampling found a small chine-above-sheer violation in the last 0.3% of default hull length that the UI's 41-sample warning misses (GEO-B001).
- Station-specific editing, independent longitudinal controls, locks, robust fairness checking, constant-deadrise region and editable hull presets are not implemented. No explicit skeleton/skin separation, physical frames, chine flats, joints or planking.
- No scale-calibrated master drawings, cutting templates, PDF/DXF/CAD export, material bank, equipment, deck/cabin, hydrostatics or performance calculation.
- Wireframe only; no shaded/solid CAD geometry or component selection. No confirmed save/reopen test on iPad; no installable/offline PWA or automatic backups.
- Browser/device behavior not independently certified. Owner has opened the hosted app and given positive initial feedback. No physical construction or engineering validation.
- Automated write attempts previously returned 403. No assumption that permissions have changed. Until a reliable write workflow is confirmed, publication can use manual owner upload. Do not edit the live application during evaluation.

## Next release — not approved

Scope intentionally empty. Await owner's evaluation notes, issue review, and explicit agreement on included/excluded work. Preserve v0.1 as a recoverable baseline and record the exact revision/commit when release tagging becomes available.

## Release entry template

- App version and release date:
- Purpose:
- Approved issue and requirement IDs:
- Exact repository commit/release tag, file paths and published URL:
- Added / changed / fixed / intentionally removed:
- Project JSON schema and backwards compatibility:
- Geometry behavior changes and migration:
- Tests and evidence (validation IDs):
- Unresolved limitations:
- Owner acceptance / publication approval:
- Recovery / rollback instructions:

Version numbers for application releases are separate from document revisions. Keep a prior-release link or Git commit reference; review behavior changes against saved baseline designs before publishing. Never announce a build as live or validated without evidence.
