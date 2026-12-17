# Phase 0.6 evidence index

Start with [final report](FINAL_REPORT.md), [twenty gates](ACCEPTANCE_CHECKLIST.md), [actual visual observations](VISUAL_REVIEW.md) and [full screenshot matrix](SCREENSHOT_INDEX.md). These distinguish exported files, executed checks, authored judgment and owner approval.

| Evidence | Actual artifact |
| --- | --- |
| Audit and direction | docs/design/phase-0.6/VISUAL_AUDIT.md; ART_DIRECTION.md; ART_BIBLE.md |
| Character and UI contract | MASCOT_GUIDELINES.md; DESIGN_SYSTEM.md; MOTION_GUIDELINES.md; SCREEN_SPECIFICATIONS.md; ASSET_CATALOG.md in the same design folder |
| Three actual direction treatments | [art-directions](contact-sheets/art-directions.png); six full PNGs in concepts/ |
| Six concepts / two finalists | [concepts](contact-sheets/mascot-concepts.png), [finalists](contact-sheets/mascot-finalists.png) |
| Selected Nomi acting | [twelve expressions](contact-sheets/mascot-expressions.png); assets/mascot/nomi-v2-model-sheet.webp |
| Secondary production art | [avatars](contact-sheets/avatars.png), [categories](contact-sheets/categories.png), [feedback](contact-sheets/feedback.png), [rewards](contact-sheets/rewards.png), [states](contact-sheets/states.png), [backgrounds](contact-sheets/backgrounds.png), [brand](contact-sheets/brand.png) |
| Ten-screen overview | [screens](contact-sheets/screens.png); first viewport thumbnails only, full pages separately indexed |
| Matched before/after | [comparison](contact-sheets/before-after.png); sixteen PNGs under before-after/ |
| Actual browser execution | validation/browser.json: 82 captures, interaction assertions, actual browser version and source hashes |
| Manual observations | validation/visual-review.json and VISUAL_REVIEW.md; implementation author, not independent approval |
| File inventory and preservation | validation/inventory.json; legacy-preservation.json; assets/manifest.json |
| Git checkout portability | validation/committed-artifacts.json checks all 290 actual Git blobs; lf-capture-comparison.json records 70 rerendered core PNG comparisons and authored follow-up of changed captures |
| Provenance | assets/source/phase-0.6/prompts.json; catalog.json; original PNGs; rejected/alternate concepts under design/explorations/phase-0.6 |
| Asset checks | validation/asset-validation.json; asset-validation-visual.json; reproducibility.json and reproducibility-output.txt; optimization.json |
| Contrast and payload | validation/contrast.json; design-validation.json; payload.json; original contrast-attempt-01.json |
| Applicable local commands | validation/local-checks.json with individual text outputs under validation/commands/ |
| Phase 0.5 compatibility | validation/legacy-gallery/gallery-test.json and fifteen preserved-composition captures; historic Phase 0.5 evidence is not overwritten |
| Dependency compatibility/security/license | [toolchain review](TOOLCHAIN_REVIEW.md); exact observed versions in inventory and local checks |
| Git/PR/remote CI | validation/publication.json, created after actual remote submission |

Local preview while the repository server runs on ASSET_PORT=4176: [ten experiences](http://127.0.0.1:4176/tools/asset-gallery/experience/index.html), [selected artwork](http://127.0.0.1:4176/tools/asset-gallery/experience/assets.html). These are local prototypes with fictional content; no public deployment exists.
