# Phase 0.5 evidence index

Date: 2026-12-16. VERIFIED = observed file/command/render; PARTIALLY VERIFIED = important boundaries untested; ASSUMPTION = design/audience hypothesis; NOT RUN = unexecuted; FAILED = observed failure; BLOCKED = external prerequisite. Provisional owner approval is distinct from physical asset completion.

## Acceptance gates

| Gate | Physical evidence / result | Status |
| --- | --- | --- |
| A05-01 | BASELINE.md; clean reviewed 3dfff4c baseline, exact phase-0.5/visual-assets branch, Phase 0 unmerged | VERIFIED |
| A05-02 | design/explorations/{lunar-minimal,cosmic-arcade,cozy-galaxy}; three actual rendered direction PNGs | VERIFIED |
| A05-03 | docs/ART_DIRECTION.md; A selected after render inspection; B/C outside production | VERIFIED decision; audience preference ASSUMPTION |
| A05-04 | assets/brand: 11 SVG masters + 11 PNG exports; native-size favicon/wordmark sheets | VERIFIED |
| A05-05 | assets/mascot: 12 same-character poses, 12 PNGs and front/side/color/proportion reference | VERIFIED |
| A05-06 | assets/categories: 12 square/wide/light-icon/dark-icon sets, 48 SVGs | VERIFIED |
| A05-07 | assets/avatars: 16 original silhouettes; actual 32px/circular samples and 120 pair comparisons | VERIFIED |
| A05-08 | assets/modes: 10 illustrations; assets/gameplay: 32 status SVGs + finite reduced-motion CSS | VERIFIED; future modes explicitly DEFERRED |
| A05-09 | assets/rewards: trophy, three medals, podium and eight shared-family badge/template assets | VERIFIED |
| A05-10 | Six canonical dark/light backgrounds cover nine scenes via manifest map; eleven state illustrations | VERIFIED |
| A05-11 | Six marketing designs, each SVG + PNG, including 1200×630 OG; development labeling | VERIFIED |
| A05-12 | assets/manifest.json; every production file has metadata, measured bytes, hash, provenance/license/readiness | VERIFIED |
| A05-13 | asset-validation.json and asset-validation-visual.json; eight negative/safe SVG tests; contrast.json; successful actual CI in PUBLICATION.md | VERIFIED local and CI |
| A05-14 | 16 actual contact-sheet PNGs, 15 browser composition PNGs, gallery desktop/mobile, local gallery | VERIFIED |
| A05-15 | VISUAL_REVIEW.md and RESOLVED_ISSUES.md; actual images viewed and defects corrected | VERIFIED inspection; subjective/audience limits explicit |
| A05-16 | Ten original synthesized OGGs; decode/level/browser checks; lobby loop explicitly deferred | VERIFIED technical audio; independent listening NOT RUN |
| A05-17 | Original geometry/signal, official OFL font source/notice; no paid activation/purchase/cloud deployment | VERIFIED within executed actions; trademark clearance NOT RUN |
| A05-18 | Six meaningful implementation commits pushed; open stacked PR #2; observed CI and exact snapshot in PUBLICATION.md | VERIFIED |

## Evidence and reproduction

| Evidence | Purpose |
| --- | --- |
| [BASELINE.md](BASELINE.md) | Git baseline, Phase 0 merge status, selected tools and no-spend boundary |
| [PUBLICATION.md](PUBLICATION.md) | Observed remote branch, stacked PR, published snapshot and three successful GitHub Actions runs |
| [inventory.json](inventory.json) | Counts/bytes by category, source font hashes and review PNG size |
| [asset-validation.json](asset-validation.json), [visual validation](asset-validation-visual.json) | Inventory, parser/security, real PNG alpha, OGG and reference checks; optional avatar heuristic |
| [gallery-test.json](gallery-test.json) | Actual Chrome version, fifteen captures and interactive review-tool checks |
| [reproducibility.json](reproducibility.json) | Repeat build: all 206 asset hashes unchanged on this environment |
| [optimization.json](optimization.json) | 1,420,091 → 1,392,218 bytes with lossless PNG optimization; no resampling |
| [audio-measurements.json](audio-measurements.json) | Decoded duration, 44.1kHz mono, RMS/peak levels for ten original cues |
| [contrast.json](contrast.json) | Ten designated role/glyph pairs; no claim of full WCAG certification |
| [VISUAL_REVIEW.md](VISUAL_REVIEW.md), [RESOLVED_ISSUES.md](RESOLVED_ISSUES.md) | Actual visual review scope, corrections and limitations |
| [directions/lunar-minimal.png](directions/lunar-minimal.png) | Selected original moodboard; B/C rendered alongside it |
| [contact-sheets/brand.png](contact-sheets/brand.png), [mascot](contact-sheets/mascot.png), [avatars](contact-sheets/avatars.png), [compositions](contact-sheets/compositions.png) | Actual output, not concept descriptions |
| [generation-output.txt](generation-output.txt), [validator-tests.txt](validator-tests.txt), [gallery-test-output.txt](gallery-test-output.txt) | Reproducible executed commands and outputs |
| [phase-0-typecheck.txt](phase-0-typecheck.txt), [phase-0-tests.txt](phase-0-tests.txt), [phase-0-costs.txt](phase-0-costs.txt), [docs-secrets-check.txt](docs-secrets-check.txt) | Existing Phase 0 checks still pass; realtime code unchanged |
| [dependency-audit.json](dependency-audit.json) | Point-in-time dependency advisory result after tooling additions |

Creation/optimization/validation/gallery commands are in docs/ASSET_GUIDELINES.md. Artwork/font/tool license distinctions and official source URLs are in docs/ASSET_LICENSES.md. No image-generation, paid credit, stock pack or live cloud operation was used. File sizes exclude authoring fonts, manifest metadata, review PNGs and ignored intermediates from the stated production payload. A real app must select assets lazily rather than load the whole pack.

## Unverified boundaries

Owner aesthetic preference, independent headphone/speaker listening, real-player recognition/usability, other browser engines, print/merchandise proofing and trademark clearance remain unverified. Public marketing launch, payments, production routes, cloud deployment and Phase 1 implementation were NOT RUN. No missing mandatory file is excused by a design description.
