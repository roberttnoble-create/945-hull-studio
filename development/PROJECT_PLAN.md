# 945 Hull Studio project plan

## End goal

Design hand-built wooden scale RC boats in a controlled workspace and produce a complete set of plans at 1:1 model size. The printed plans must give the builder enough information to mark, cut, fit, fair, and assemble the parts using measured stock, verified print scale, and tolerances tested with hand tools.

A complete plan set should include the hull lines and station layout, building-board datums, templates for the keel, frames, stem and transom, joint and bevel details, planking and stringer layout, material schedule, RC installation clearances, and a build sequence.

## Current work

| Work | Scope | Acceptance |
| --- | --- | --- |
| Guided hull setup | Ask for model length, maximum full sheer and chine widths, and bottom shape. Offer moderate V, deep V, and flatter aft with sharper forward sections as editable starters. Keep transom widths and curve settings available under Advanced. | Start a hull without editing control points. Verify the entered dimensions and angles in the drawings. Cancel leaves the current design intact. |
| Drafting workspace | Keep project utilities at the top, entries on the left, and drawings on the right in landscape. Stack entries above drawings on narrow screens. Preserve enlargement of profile, plan, body plan, and selected section. | Complete the same setup, enlarge and restore a drawing, then save and reopen a hull in desktop Edge and iPad Safari. Owner review on iPad is pending. |

The public GitHub Pages release stays on the existing v0.5.3 build. Review candidates from the development branch before publishing.

## Next milestone — one calibrated construction sheet

1. Select one representative wooden hull. Verify its longitudinal curves, stations, and frame faces before producing cut geometry. Address known geometry errors that affect this hull.
2. Generate one 1:1 sheet covering a keel and two representative frames. Include the building datum, centerline, station marks, joint shoulders, part IDs and stock sizes. Identify raw cut and fairing lines.
3. Export a vector PDF with physical dimensions, horizontal and vertical calibration marks, a long check dimension, and actual-size print instructions.
4. Measure the stock and cut a joint coupon with the intended tools. Record print error, layout error, and fit clearance separately. Dry-fit the two frames square to the keel at their marked stations. Use that result to choose tolerances for that stock and process.

## Future development

- **Reference-boat database.** The 24 sourced records remain research material. The picker has been removed from the workspace. Revisit only after the manual setup has been tested. Require clear separation of hull length from overall length, keep published beam distinct from chine and sheer widths, and keep source dimensions available for comparison without imposing them on the design.
- **Complete structure and print package.** Extend the verified construction sheet to every frame, stem, transom, stringers, bevels, planking, and assembly details. Resolve unsupported geometry before exposing a part as a cut template.
- **RC installation and finishing.** Add drive and steering geometry, equipment placement, service access and interference checks. Include material and build instructions in the final print package.
- **Acceptance.** Verify a physical print and representative dry fit, then complete a build from the plans and test the workflow on desktop and iPad. Record the hull revision, stock, tools, and measurements with each result.

## Development cycle

Pick one acceptance outcome. Build and run the regressions in Codex. Check a candidate on desktop and iPad using a copy of a saved hull. Record the result, any geometry or print discrepancies, and the decision to revise or release.
