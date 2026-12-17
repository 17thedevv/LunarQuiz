# Refined asset catalog and reproduction

The common assets/manifest.json is the physical-file inventory. Edition phase-0.6 identifies the selected refined pack; edition phase-0.5 identifies the preserved 206-file baseline. The prototype reads the smaller generated assets/source/phase-0.6/catalog.json by asset ID. It does not request the entire legacy manifest or load every available asset. Alternate concepts stay in design/explorations/phase-0.6, outside the production inventory.

| Selected category | Files | Contents |
| --- | --- | --- |
| Brand | 11 | Seven SVG treatments, three native favicon PNGs and one social compatibility PNG |
| Mascot | 13 | Twelve transparent 512px WebP poses and one authoring model-sheet WebP |
| Avatars | 16 | Individually authored project silhouettes, recolored/placed in the shared sticker vocabulary; explicit reuse of existing original geometry |
| Categories | 12 | 512×384 original layered topic scenes, including new film/music/general content |
| Gameplay | 10 | Correct/incorrect/streak/timer/expiry/record/victory/completion and two deferred research glyphs |
| Rewards | 6 | Trophy, three medals, achievement and streak badge |
| States | 8 | Empty/search/room/waiting/disconnected/loading/error/created |
| Backgrounds | 8 | Four quiet environment families, each dark/light |
| **Selected total** | **84** | **67 SVG + 13 WebP + 4 PNG** |

Exact measured sizes, SHA256 and selected/legacy totals are in the manifest and validation/inventory.json. The model sheet, social exports, legacy variants and raw AI masters are excluded from normal first-render selections. Existing audio and mode concepts are reused only when explicitly selected; the core Phase 0.6 prototype introduces no autoplay audio. Level-up and elimination are DEFERRED illustrations, not implemented features or changes to Classic scoring.

## Source and provenance

Authored vector source: scripts/assets/refine.py and concepts.py, using original Phase 0.5 primitives where useful. Logo lettering is outlined from the existing unmodified Be Vietnam Pro sources/OFL. Raster art uses the built-in image_gen tool, with one request per production pose, a shared reference, exact prompts, source paths and hashes in assets/source/phase-0.6/prompts.json. Eighteen calls include the six-concept sheet, two refined finalists, twelve poses, one targeted repair, one alternate star and one model sheet. The rejected waiting output remains outside production with the missing-clasp reason recorded. No metered API CLI, external stock or competitor source was used.

Raw PNG masters are immutable source inputs rather than runtime payload. The export pipeline only normalizes bounding box/padding, resizes with Lanczos and encodes WebP at quality 88/method 6; it does not repaint or recolor AI art. The friends pose naturally allocates room to two companions. Authoring references preserve their own ratio. PNG compatibility exports receive lossless RGBA optimization and metadata removal. All production files have measured dimensions, alpha, bytes, hashes, license/readiness and source records; the validator rejects unmanifested files and unsafe SVG.

## Commands

Use the existing pinned Node 24.20.0/pnpm 11.24.0 and Python authoring requirements. No new Node dependency is introduced. Pillow is required for actual WebP decoding, locally and in CI.

```powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm assets:generate
pnpm assets:test
pnpm assets:validate
pnpm assets:sheets
pnpm assets:validate:visual
$env:ASSET_PORT='4176'; pnpm assets:gallery
# In a separate terminal while the server runs:
pnpm experience:test
node scripts/assets/experience-before.mjs
node scripts/assets/contact-sheets.mjs
pnpm experience:sheets
pnpm experience:validate
```

The common build regenerates vector/raster exports from committed source; it never calls image generation or consumes paid API credits. Re-requesting different illustration requires deliberately using the built-in image workflow with the art bible, reviewing output and replacing source/prompt hashes coherently. Do not hand-edit generated production files. Current review URLs use tools/asset-gallery/experience/index.html and assets.html; the original Phase 0.5 gallery remains available at its original path. Preview server binds localhost only. A directory URL without index.html is not a supported route.
