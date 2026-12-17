# Phase 0.6 — review delivery

Date: 2026-12-17. Status: **20/20 scoped delivery gates PASS; ready for owner visual review**. Art preference and production approval are not inferred from passing checks. No Phase 1 work or merge is authorized by this report.

## Baseline and submission

- Reviewed Phase 0.5 baseline: `07dd389c02697c865f795a39fd31807384de6897`; Phase 0 reviewed ancestor: `3dfff4c3c63c963e5d36f80c06df3f38920c8f64`.
- Branch: `phase-0.6/art-direction-refinement`. Parent remains `phase-0.5/visual-assets` while PR #2 is open/unmerged. Rechecked through GitHub before submission.
- Draft review PR: [#3](https://github.com/17thedevv/LunarQuiz/pull/3), open and unmerged. Immutable remote-validated submission HEAD: `e7132d93c7dc053420851ff778712d80669024a7`. Subsequent handoff changes record CI evidence and review status only.
- PR URL and immutable tested submission SHA: see [publication record](validation/publication.json). Final branch HEAD is also reported in the handoff message and on the live PR; documentation-only evidence commits may follow the tested source commit. This file does not pretend to contain its own future commit hash.

## Proposal and actual outputs

**Cozy Cosmic Arcade** is provisionally selected at 8.15/10 against Lunar Pop 7.90 and Celestial Club 7.50. These are authored design judgments from actual logos, characters and browser compositions, not independent research. The crescent silhouette connects the lunar identity with an expressive companion; warm cream/lilac/mint tickets and visible quiz artwork establish a social game. [Decision and weighted criteria](../../design/phase-0.6/ART_DIRECTION.md), [three-direction sheet](contact-sheets/art-directions.png).

The documented twelve-criterion audit and initial art contract were committed before replacement artwork. Six original character concepts led to two refined finalists and the selected crescent Nomi. The selected reference includes front, side, back, three-quarter, palette and proportions; twelve referenced acting poses retain crescent, scarf, gold clasp, body marks and padded limbs. One waiting output missing the clasp was rejected, preserved and repaired. [Mascot expressions](contact-sheets/mascot-expressions.png), [guidelines](../../design/phase-0.6/MASCOT_GUIDELINES.md).

| Selected family | Actual files |
| --- | ---: |
| Brand, including favicon sizes and social PNG | 11 |
| Nomi poses plus model sheet | 13 |
| Player avatars | 16 |
| Required quiz categories | 12 |
| Feedback illustrations | 10 |
| Rewards | 6 |
| Interface states | 8 |
| Four background roles × light/dark | 8 |
| **Total selected** | **84** |

Selected exports: **67 SVG, 13 WebP, 4 PNG; 651,800 bytes**. Overall production manifest: **290 files, 2,044,018 bytes**. All 206 Phase 0.5 exported file hashes match the reviewed baseline. Counts exclude source PNGs, concepts, fonts, evidence and render cache. Avatars explicitly reuse the project's original Phase 0.5 geometry with new palette/composition; they are not claimed as sixteen new AI characters. Level-up and elimination art is labelled deferred research and does not introduce either mode. [Exact inventory](validation/inventory.json), [preservation](validation/legacy-preservation.json).

Actual tools: **18 built-in image-generation jobs** for concepts, finalists, model reference and poses; original Python SVG generators for logos/secondary art; fontTools for outlined local lettering; Pillow for alpha-normalized WebP and compact review sheets; resvg for SVG raster compatibility exports; local Chrome/Playwright for browser evidence. Source PNGs, exact prompts, SHA256, selection/rejection and licenses are recorded. No external SVG scripts/resources or font-dependent SVG text. The patched CI decoder and generation-version distinction are explained in [toolchain review](TOOLCHAIN_REVIEW.md).

## Browser experience and validation

Ten interactive local prototypes: home, discovery, host lobby, player lobby, host question, player question, reveal, leaderboard, results and creator. Navigation, input, filters, roster capacity, lock, avatar, selection/receipt, wrong reveal, draft validation and modal preview are exercised. Every screen is labelled prototype/fictional. Discovery and publishing remain P1 design research; draft changes disappear on reload. Fixtures are public demo data, not a production permission system. No quiz engine, auth, realtime backend, cloud deployment or payments were implemented.

Chrome **159.0.8154.107**: **82 captures**, comprising 50 dark core screens at **360/390/768/1280/1920**, 20 light core screens at 390/1280, six concept views and six state/gallery/motion views. All core screenshots were individually inspected across the initial dark pass and light pass, with relevant corrections revisited. [Visual review and resolved findings](VISUAL_REVIEW.md) distinguish inspection from capture generation. The final browser report records hashes of the actual ten UI/fixture/catalog inputs and CI rejects stale evidence. [Full screen index](SCREENSHOT_INDEX.md), [browser result](validation/browser.json).

Ten normal feedback effects and all ten reduced-motion overrides were exercised. Keyboard answer selection/submission, focus preservation, modal Escape, selected/accepted distinction and no active-screen reveal/creator fixture requests passed. Active content contains no correctness, explanation or points. Equal scores retain equal displayed rank; Classic streaks do not multiply points. Offline simulation preserves the accepted receipt. No external requests, resource failures, browser errors or horizontal overflow were observed in this local run.

**18 CSS role contrast pairs passed**; this is not a full WCAG audit. Local home measurement: 475,080 resource-body bytes, of which 47,472 image bytes and 269,684 font bytes, without HTTP compression. This is a local fixture observation, not production performance evidence. Eight matched-width before/after pairs compare four scenes at 390 and 1280 with a 1000px viewport and reduced motion for settled views. [Before/after](contact-sheets/before-after.png), [payload](validation/payload.json).

Applicable checks and exact outputs are in [local-checks.json](validation/local-checks.json). Repeated asset build produced 290 unchanged exported hashes on the recorded Windows generation environment. Legacy gallery checks cover all five original compositions, themes, 16 avatars and 10 audio decodes. PoC websocket load verification was not rerun: no realtime inputs changed; previous measured evidence remains historical. Actual remote CI results are recorded separately from local commands in the publication record.

The final LF-stable repeat build completed at 2026-12-17T11:06:17.936Z. All 290 actual committed blobs match their manifest at artifact commit `b7096ad26cd6f1fee91f57f4babec50338e35d48`. Chrome was rerun afterwards: 62 of 70 core PNGs were byte-identical to the previously inspected set; the eight changed core captures and one changed incorrect-reveal capture were individually viewed again with no new clipping or missing art observed. This is authored regression inspection, not a promise of cross-run bitwise browser rendering.

Remote CI actually passed: [push asset validation](https://github.com/17thedevv/LunarQuiz/actions/runs/50040398473), [PR asset validation](https://github.com/17thedevv/LunarQuiz/actions/runs/50040407962) and [Phase 0 validation](https://github.com/17thedevv/LunarQuiz/actions/runs/50040408117). Full job/step conclusions and the earlier resolved workflow failure are preserved in publication.json and ci-initial-failure.json.

## Costs, limitations and review decisions

Actual project expenditure: **0 VND in purchases/activations**. No new paid API, credit purchase, subscription, cloud resource, domain or billing configuration was used. Built-in image generation ran in the supplied session; the tool exposes no billing receipt, so this is not a claim about the provider's internal compute cost. Infrastructure cost assumptions and the 500,000 VND contingency remain unchanged and are not spending authority.

Known visual weaknesses: painted AI poses have small texture/face/proportion variation; the turnaround is a 2.5D reference, not a geometrically exact animation rig. Secondary vectors remain simpler and flatter than Nomi; avatar geometry is intentionally reused. Four background roles share a restrained orbital template and differ mainly by palette accent. These tradeoffs should be judged by the owner before further illustration investment. Character appeal/maturity, brand memorability and the direction scores have no independent audience validation. AI-output commercial rights and trademark clearance are not certified by this work.

Accessibility limits: no screen-reader session, Safari/Firefox/iOS, 200% zoom, forced-colors mode, physical projector, low-end phone, color-vision participant or real-user test was run. Compact review toolbar and footer links are exceptions to core 44px targets; disabled controls use muted contrast. Five CSS viewport widths do not prove physical-device usability. See [design system](../../design/phase-0.6/DESIGN_SYSTEM.md) and [motion guidance](../../design/phase-0.6/MOTION_GUIDELINES.md).

Owner decisions: approve or revise the provisional direction, Nomi anatomy/acting consistency, secondary-vector style and background restraint; review AI-output rights and brand fit; authorize any next phase separately. Recommendation: **CONDITIONAL GO for Phase 1 local foundation only after owner review** and an agreed accessibility/device follow-up. Stop at Phase 0.6 review; do not merge or start production frontend automatically.
