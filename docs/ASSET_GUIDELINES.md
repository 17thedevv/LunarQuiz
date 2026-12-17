# Asset pipeline and usage guidelines

This document preserves Phase 0.5 creation/usage details. Current Phase 0.6 raster exports and interactive prototypes are specified in docs/design/phase-0.6/ASSET_CATALOG.md and DESIGN_SYSTEM.md in that directory. The common manifest now tags editions; the original 206 files remain unchanged for explicit legacy comparison. The common build regenerates both editions, reusing committed original AI source images rather than requesting regeneration from a paid API.

Date: 2026-12-16. This phase produces reusable artwork and a local review tool, not production web routes, authentication, database or multiplayer behavior.

## Reproduce

At the repository root, use Node 24.20.0, pnpm 11.24.0 and Python 3.13. Python packages used for creation are pinned in scripts/assets/requirements.txt; install them only if the local environment lacks them. No package purchase is required. The two Be Vietnam Pro font masters and their original OFL notice are committed, so font generation does not need a remote download.

```powershell
pnpm install --frozen-lockfile --ignore-scripts
# Only when Python authoring dependencies are missing:
python -m pip install -r scripts/assets/requirements.txt
pnpm assets:generate
pnpm assets:sheets
pnpm assets:test
pnpm assets:validate
pnpm assets:validate:visual
python scripts/assets/contrast.py
pnpm assets:gallery
# Separate terminal, while the gallery runs:
pnpm assets:gallery:test
```

Open http://127.0.0.1:4175/. The server redirects to tools/asset-gallery/index.html and binds localhost only. Stop with Ctrl+C. Opening the HTML directly with file:// is unsupported because the gallery fetches its manifest. Set ASSET_PORT only when a different local port is needed; the supplied browser-test command expects 4175. CHROME_PATH can select a locally installed Chromium browser. No browser download is necessary on this verified Windows environment.

Generation writes original SVG masters, explicit PNG derivatives and ten synthesized OGG cues, then losslessly optimizes PNG and finalizes manifest sizes/SHA256. `pnpm assets:optimize` reruns only the lossless export optimization. `pnpm assets:sheets` renders SVGs with resvg, then composes actual PNG sheets. The optional visual validator uses Pillow/cache renders to compare all avatar pairs. Mandatory CI validation uses only Python standard library and committed assets; no image-generation API or paid service.

## Structure and runtime loading

assets/ contains brand, mascot, categories, modes, avatars, gameplay, rewards, backgrounds, states, audio and marketing. SVG is the master for all visual artwork; PNG is used for favicon sizes, interoperability logos, mascot stickers and social/OG exports. assets/source/fonts is authoring-only third-party source. assets/.render-cache is ignored and can be regenerated; it contains intermediate renders/WAV/specs, never runtime content. design/explorations contains rejected and selected concept exploration outside production. Review sheets and compositions live under docs/evidence/phase-0.5. Source geometry/generators live under scripts/assets; no full production application scaffold is added.

Use manifest IDs rather than guessing filenames. Each physical production file has a unique record with format, dimensions, byte size, SHA256, description, alt guidance, theme, provenance, license and readiness. PNGs declare derivedFrom. Ranking deliberately reuses the podium geometry and declares reuses. The nine-scene backgroundSceneMap points to six canonical dark/light family files, avoiding redundant textures. Do not load the entire collection or manifest in a production first render; select a small per-screen set in the future app build.

The measured example above-fold image set is 12,433 bytes before HTTP compression: dark horizontal logo, waving Nomi, orbital background and three category squares. This is an asset-selection estimate, not a built-app network measurement. Fonts, HTML/JS and caching must be budgeted separately; authoring/reference sheets and PNG stickers are not part of that set. Source fonts are not automatically a production font requirement.

## Placement, scaling and accessibility

Use SVG in an img element with explicit intrinsic width/height; provide a visible text label for meaningful actions/status. Set alt empty for purely decorative art, and expose useful descriptions only when the artwork adds meaning. Metadata descriptions are guidance, not instructions to duplicate nearby text in screen readers. Do not use mascot eyes or a colored flash to communicate answer acceptance or correctness alone.

Use symbol/favicon at 16–24 px. The full horizontal lockup is recommended at least 32 px high; the native-size sheet shows why small wordmark detail is weaker at 16 px. Do not squeeze a wordmark into a square. Use circle-compatible avatar crops at 32 px or larger; preserve source backgrounds and avoid cropping foreground silhouettes. Use category small icons at 32 px or larger where possible. Wide category compositions intentionally reserve the left side for live HTML text. Background corner art may crop; its center safe area is recorded in the manifest. Apply CSS border radius on cards rather than relying on raster clipping.

Transparent Nomi/rewards keep dark contours. Place them on a pale disc/card when used on dark surfaces, as demonstrated in static compositions. Explicit -dark category/status icons already include a pale badge plate; do not apply a global invert filter. Brand dark/light/monochrome variants are separate intentional files. The character reference sheet is an authoring/review reference with a 300 KB limit, not an initial-runtime illustration.

SVG allowlist excludes script, event handlers, external resources, foreignObject, image embedding, styles, animation elements and font-dependent text. Sanitization is a reject-on-unsafe validation boundary, not an attempt to repair arbitrary third-party SVG. Do not weaken it to accept downloaded artwork. Add a reviewed geometry primitive deliberately if needed.

## Feedback and motion

The finite CSS effects are opt-in previews: correct/incorrect 180 ms ring; score increase 220 ms / 6 px; combo 220 ms ring; countdown tabular numerals and static warning outline; question transition 160 ms opacity; confetti/victory 280 ms decorative burst. No infinite animation or server-time logic. Trigger only after the real application has authoritative feedback; do not tie client animation to scoring. Reduced motion removes the animations and confetti while keeping visible labels, score/status and countdown text. The browser test verifies the override on an actual preview.

## Audio

Ten OGG mono cues are original additive synthesis, 44.1 kHz, approximately 0.117–0.752 seconds. Decoded RMS is about -23 dBFS, peak about -13 dBFS; these are RMS/peak measurements, not LUFS normalization. Always default mute, require explicit user interaction, respect system/browser autoplay restrictions and never depend on sound alone. Play countdown once per approved event, not an unbounded loop. Combo is deferred with its mode. Lobby music is intentionally deferred: no background track is needed to establish core feedback, and sustained listening preference has not been validated. Technical browser decode/playback passes; subjective listening across headphones/speakers remains owner review.

## Budgets and changes

Status/category icons <10 KB; avatars <30 KB; category/mascot illustrations <100 KB; backgrounds/marketing/reference <300 KB. All current files pass their declared budgets. Keep geometry simple; vector reference sheets may contain outlined labels and remain excluded from runtime. Exact totals, largest file and category totals are in asset-validation-visual.json/inventory.json. Original source masters are the generators; do not hand-edit generated exports and silently lose changes on regeneration. Update the generator, rebuild, optimize, render, inspect, validate, update evidence and commit a coherent change. Do not regenerate a reviewed pack with unpinned new tool versions without checking the diff.
