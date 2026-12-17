# Phase 0.5 visual audit and replacement plan

Baseline: 07dd389c02697c865f795a39fd31807384de6897. Phase 0 PR #1 and Phase 0.5 PR #2 were rechecked open/unmerged before branching. Working tree was clean. Phase 0.6 is stacked on phase-0.5/visual-assets; no parent PR is merged. Read product, UX, engine/protocol constraints, art direction, asset guidelines and prior findings before changes.

## Method and criteria

Reviewed actual rendered homepage/lobby desktop and question mobile images, plus brand, mascot and avatar contact sheets. Source: docs/evidence/phase-0.5. Scores are an authored design audit, not independently tested audience preference. Scale: 1–3 obstructive/incoherent; 4–5 usable but weakly expressed; 6–7 coherent with clear opportunities; 8–9 strong observable execution; 10 requires exceptional evidence including real-user recognition. No numerical score implies usability certification.

| Area | Score / 10 | Observable criterion and finding | Action before replacement acceptance |
| --- | --- | --- | --- |
| Brand recognition | 6 | Q/spark works, but familiar orbit geometry and plain lockup lack ownable rhythm | Keep lineage; introduce an asymmetric orbit counter, compact typographic lockup and signature mint ticket motif |
| Mascot silhouette/personality | 5 | Crescent is readable; sticks/boots and similar faces carry little personality | Explore six genuinely different silhouettes; compare two finalists; establish fixed anatomy, turnarounds and 12 acting poses |
| Illustration consistency | 7 | Shared contour/palette is coherent; subjects resemble isolated diagram symbols | Use layered sticker scenes with purposeful light/shadow and common depth vocabulary |
| Color hierarchy | 6 | Functional contrast survives, but purple cards all carry similar emphasis | Warm ink canvas, cream type, lilac brand, mint primary action and coral urgency; explicit answer labels |
| Typography | 6 | Vietnamese font is available; English copy dominates and generic sizing flattens personality | Vietnamese-first live text, bold editorial game titles and projector-specific type scaling |
| Visual depth | 4 | Thin outlines and pale discs make artwork feel assembled from icons | Commission raster character art with tactile shading; use hard offset card edges and limited layered planets |
| Screen composition | 5 | Homepage is a hero and three topic rows; missing browseable quiz content and join input | Put room join above fold; add playable-content cards, topics and creator identities |
| Gaming atmosphere | 4 | Static panels and excessive negative space read as an app demo | Add match-stage composition, recognizable game tickets, roster energy and expressive feedback |
| Emotional feedback | 4 | Effects exist separately from screens; no visible competitive progression | Demonstrate accepted answer, reveal, score increment, streak, rank motion and podium in context |
| Mobile readability | 6 | No overflow at 390px; question layout has long empty intervals | Validate 360/390, shorten hierarchy and keep >=44px targets without hiding question text |
| User-generated content | 3 | No cards with creator, count or meaningful sample popularity | Curated demo discovery with fictional data labels, search and filters; public publishing remains P1 |
| Host/player experience | 5 | One lobby and shared question cannot express role-specific needs | Ten distinct interactive prototypes, 3/30-player host lobby, projector sizing and phone waiting/submission states |

## Ordered improvement plan

1. Preserve the baseline screenshots and legacy asset records; compare against physical outputs rather than rewritten claims.
2. Explore Cozy Cosmic Arcade, Lunar Pop and Celestial Club through actual homepage and gameplay compositions, brand treatments, illustration and character samples. Score with the user's 20/25/15/20/10/10 weighting.
3. Explore six mascots, refine two finalists and select provisionally after viewing actual art. Use built-in image generation for new character illustration, with no API keys, paid-service activation or CLI fallback.
4. Establish an art bible and shared character reference before related production poses. Preserve prompts/source images. Reject anatomy drift, expression duplication, baked checkerboards, tiny text and clipped silhouettes.
5. Extend existing assets/category folders and manifest; retain original files as explicitly legacy review variants. Ship only a selected per-screen subset in prototypes. Keep strict SVG rejection rules.
6. Build ten local interactive visual prototypes with explicit demo labeling. Public discovery/publishing and cosmetic level-up remain future visual research; no backend or gameplay engine.
7. Validate five required widths, light/dark, 30 players, Vietnamese, keyboard, answer-state separation and reduced motion. Inspect each captured screen and fix observed defects.
8. Publish evidence, actual inventory/bytes, gate statuses and a stacked review PR. Stop for owner review before Phase 1.

## Protocol boundaries

Question-active host/player views contain no correct-option/explanation/points projection. Selection and simulated receipt are distinct. Reveal is an explicit prototype navigation after close, not an authoritative server event. Classic streak has no score multiplier; elimination and level-up are deferred research labels. Quiz creator alone may show the answer key. Demo counts/players/popularity are fictional and must be labeled.
