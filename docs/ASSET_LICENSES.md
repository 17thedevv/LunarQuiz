# Asset licenses and provenance

The original-artwork inventory below records the Phase 0.5 snapshot. Phase 0.6 adds built-in image_gen raster illustration: its exact prompts, reference paths, output hashes and rejected iteration are in assets/source/phase-0.6/prompts.json. The manifest distinguishes AI-generated-project-artwork-owner-review from authored SVG geometry. See docs/design/phase-0.6/ASSET_CATALOG.md for the current selected pack. Original vectors/fonts keep their notices; AI output provenance does not establish exclusive rights or trademark clearance. No paid API/CLI fallback or stock-image purchase was used.

Created 2026-12-15; verified through 2026-12-16. This records provenance and intended project-owner commercial use; it is not trademark registration, a guarantee of exclusive copyright protection in every jurisdiction or a project-wide software license.

## Original project artwork

All production geometry, mascot poses, category subjects, avatars, mode art, rewards, status illustrations, environment shapes, CSS effects, layout compositions, marketing designs and synthesized cues were authored specifically for LunarQuiz. Creation sources are scripts/assets/art.py, generate.py, audio.py and the original CSS/gallery source. No stock illustration, competitor screenshot, franchise character, sports logo, external profile photograph, music sample or commercial game audio was downloaded. No image-generation output was used. The asset manifest records each creation method/source and LicenseRef-LunarQuiz-Original pointing to assets/LICENSE.txt. Public repo visibility is not a blanket public reuse license; artwork is intended for the repository owner's product use and commercial distribution. Final identity selection and trademark clearance remain owner decisions.

Shared primitives are deliberate internal reuse. Nomi expressions share one body/face/limb system; avatar silhouettes are individually authored. Category square/wide/icon variants are the same subject at different use scales, not unrelated styles. Ranking and the reward podium share declared geometry. PNGs are deterministic raster derivatives of SVG masters, not third-party sources. Sound cues are short original frequency/envelope gestures without sampled recordings.

## Bundled font source

Be Vietnam Pro Regular and SemiBold were downloaded from the official Google Fonts repository on 2026-12-15. Copyright 2021 The Be Vietnam Pro Project Authors. Full unmodified SIL Open Font License 1.1 and copyright notice: assets/source/fonts/OFL.txt. Original TTF files are retained without renaming/modification. Their measured hashes are in inventory.json. They are authoring/review inputs, separate from production image payload totals.

Official sources:

- https://github.com/google/fonts/blob/main/ofl/bevietnampro/OFL.txt
- https://github.com/google/fonts/blob/main/ofl/bevietnampro/BeVietnamPro-Regular.ttf
- https://github.com/google/fonts/blob/main/ofl/bevietnampro/BeVietnamPro-SemiBold.ttf

The OFL permits commercial use/bundling under its conditions and states its license does not extend to documents made with the font. SVG logo/marketing text is converted to original font outlines and has no external font reference. Do not sell the font by itself or strip its license when redistributing font software. The font files remain under OFL, not the original-artwork notice.

## Development tools

@resvg/resvg-js 2.6.2 uses MPL-2.0 for the binding package; its renderer dependencies have their own licenses. @playwright/test 1.66.0 is Apache-2.0. They are pinned dev dependencies used for rendering/testing, not embedded into SVG/PNG/OGG. Official license source: https://github.com/thx/resvg-js/blob/main/LICENSE. Existing Python Pillow/fontTools/NumPy/imageio-ffmpeg packages are local authoring tools pinned in scripts/assets/requirements.txt. The local ffmpeg executable is not committed or distributed; see https://www.ffmpeg.org/legal.html before any future redistribution/linking of that software. Encoded original sound files contain the project's synthesized signal, not bundled ffmpeg software or third-party audio.

No paid pack, subscription, API credit purchase or cloud storage activation occurred. Actual expenditure: 0 VND. Dependency advisory scan is point-in-time evidence, not a legal or security guarantee. Recheck notices when changing tools or shipping fonts. The name LunarQuiz and provisional mascot name Nomi are not asserted to be legally cleared marks.
