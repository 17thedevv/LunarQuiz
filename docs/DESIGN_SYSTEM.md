# LunarQuiz design system — Phase 0.5

Historical Phase 0.5 baseline. The current Phase 0.6 proposal is documented in [the refined design system](design/phase-0.6/DESIGN_SYSTEM.md) and awaits owner visual approval. Preserve this document for comparison.

Updated: 2026-12-16. Status: actual asset system and local visual previews VERIFIED; identity choice remains provisional pending owner review. Full production usability/accessibility NOT RUN. Brand: LunarQuiz. Tagline: Play. Create. Connect. Art direction: Lunar Minimal / Orbit & Spark. Mascot: Nomi, the lunar scout. See ART_DIRECTION.md, ASSET_GUIDELINES.md and assets/manifest.json.

## Identity and tokens

The original identity is an open lunar Q with a discovery spark. Production logos and illustrations are SVG; wordmarks/marketing lettering are outlined with no external font dependency. Be Vietnam Pro 600/400 is the typography recommendation, with official OFL sources retained for authoring/review. A system UI fallback remains valid for the future application. Vietnamese glyphs were rendered in actual previews. No competitor artwork or purchased font is used.

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| canvas | #121322 | #F8F7FC | Page |
| surface | #1B1B2D | #FFFFFF | Cards/panels |
| text | #F8FAFC | #252238 | Body/title |
| muted | #BBB5CE | #625A76 | Secondary text |
| primary | #C4B5FD | #6D28D9 | Brand buttons with dark/light label respectively |
| focus | #22D3EE | #1D4ED8 | 3 px outline, 2 px offset |
| success | #86EFAC | #166534 | Icon + text for correct |
| danger | #FDA4AF | #9F1239 | Icon + text for errors |

Brand-art accents are Lunar Purple #8B5CF6, Nova Cyan #22D3EE and Starlight Gold #FBBF24; they are not interchangeable with accessible body-text colors. Ten designated UI/glyph pairs were measured in docs/evidence/phase-0.5/contrast.json. Recheck actual placements before release; this is not a full WCAG audit. Keep 4.5:1 normal text and 3:1 applicable large-text/non-text targets. Question options use A/B/C/D labels, not color alone. Explicit -dark icon files use pale plates to retain dark internal detail. Place dark-outlined mascots/rewards on a pale disc/card in dark themes.

Spacing scale: 4, 8, 12, 16, 24, 32, 48 px. Radius 8 px for inputs, 12 px for cards. Body 16 px/1.5; headings 24/32/40 px with fluid wrap. Numeric PIN uses tabular digits and letter spacing without splitting screen-reader reading. Content max-width 1120 px; play column max-width 720 px. Forms have persistent labels; helper/error text linked through aria-describedby. One primary action per view.

## Components and behavior

Buttons: primary, secondary, destructive; explicit hover/focus/disabled/loading states. Loading preserves label width and announces status. Cards: title, metadata, action; no entire-card click if it nests controls. Dialogs trap focus and return it to trigger; destructive actions name their target. Toasts are supplementary; failed save/answer remains visible inline. Room status badge includes text. Leaderboard uses ordered semantic list/table, displays ties and highlights self without rapid layout motion.

Desktop host view: controls beside projector preview, never expose answer keys while QUESTION_ACTIVE. Mobile host view: preview collapses above a sticky primary control and has safe-area padding. Player answers occupy a 2×2 grid on wide screens and one column when text requires it. Minimum target 44 px high, comfortable 48–64 px answer buttons. Network banner reserves space and does not cover choices.

Animation: 120–180 ms opacity/transform only, no camera movement or particle background during play. Honor prefers-reduced-motion; transitions then become immediate. Optional sound is off initially, controlled by an explicit toggle and never required for comprehension. System theme by default, persistent user toggle, no flash caused by asynchronous preference loading.

## Name and domain diligence

Exact-name public search for “LunarQuiz” and separate lunarquiz.com/.app/.vn queries on 2026-12-15 produced no reliable conflicting product record in the returned results. Status: PARTIALLY VERIFIED, limited search, **not trademark clearance or domain availability**. Candidate names to investigate: lunarquiz.com, lunarquiz.app, lunarquiz.vn; registration, renewal prices, registry/RDAP status and Vietnamese trademark classes NOT VERIFIED. A free workers.dev subdomain may support a later prototype without domain purchase; availability is account-specific. No domain was registered and no trademark opinion is offered. Recheck official registry and applicable IP registries before marketing spend.
