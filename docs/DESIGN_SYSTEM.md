# LunarQuiz design system proposal

Date: 2026-12-15. Status: ASSUMPTION/design specification; accessibility and usability verification NOT RUN on a product UI. Brand: LunarQuiz. Tagline: Play. Create. Connect.

## Identity and tokens

Use a simple crescent/quiz orbit motif drawn from original vector geometry when implementation begins. No competitor assets or copied layouts. Typography: system UI stack including Segoe UI, Arial and sans-serif; no purchased fonts or remote font dependency. Vietnamese diacritics must remain legible at all weights.

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| canvas | #0B1020 | #F8FAFC | Page |
| surface | #172033 | #FFFFFF | Cards/panels |
| text | #F8FAFC | #0F172A | Body/title |
| muted | #CBD5E1 | #475569 | Secondary text |
| primary | #C4B5FD | #6D28D9 | Brand buttons with dark/light label respectively |
| focus | #FDE047 | #1D4ED8 | 3 px outline, 2 px offset |
| success | #86EFAC | #166534 | Icon + text for correct |
| danger | #FDA4AF | #9F1239 | Icon + text for errors |

Tokens are proposals; contrast must be measured against actual backgrounds before release (4.5:1 normal text, 3:1 large text and control boundaries). Do not assume every cross-token combination works. Question options have A/B/C/D text and shape labels, optional distinct fills; correctness adds explicit text. Never depend on a red/green distinction alone.

Spacing scale: 4, 8, 12, 16, 24, 32, 48 px. Radius 8 px for inputs, 12 px for cards. Body 16 px/1.5; headings 24/32/40 px with fluid wrap. Numeric PIN uses tabular digits and letter spacing without splitting screen-reader reading. Content max-width 1120 px; play column max-width 720 px. Forms have persistent labels; helper/error text linked through aria-describedby. One primary action per view.

## Components and behavior

Buttons: primary, secondary, destructive; explicit hover/focus/disabled/loading states. Loading preserves label width and announces status. Cards: title, metadata, action; no entire-card click if it nests controls. Dialogs trap focus and return it to trigger; destructive actions name their target. Toasts are supplementary; failed save/answer remains visible inline. Room status badge includes text. Leaderboard uses ordered semantic list/table, displays ties and highlights self without rapid layout motion.

Desktop host view: controls beside projector preview, never expose answer keys while QUESTION_ACTIVE. Mobile host view: preview collapses above a sticky primary control and has safe-area padding. Player answers occupy a 2×2 grid on wide screens and one column when text requires it. Minimum target 44 px high, comfortable 48–64 px answer buttons. Network banner reserves space and does not cover choices.

Animation: 120–180 ms opacity/transform only, no camera movement or particle background during play. Honor prefers-reduced-motion; transitions then become immediate. Optional sound is off initially, controlled by an explicit toggle and never required for comprehension. System theme by default, persistent user toggle, no flash caused by asynchronous preference loading.

## Name and domain diligence

Exact-name public search for “LunarQuiz” and separate lunarquiz.com/.app/.vn queries on 2026-12-15 produced no reliable conflicting product record in the returned results. Status: PARTIALLY VERIFIED, limited search, **not trademark clearance or domain availability**. Candidate names to investigate: lunarquiz.com, lunarquiz.app, lunarquiz.vn; registration, renewal prices, registry/RDAP status and Vietnamese trademark classes NOT VERIFIED. A free workers.dev subdomain may support a later prototype without domain purchase; availability is account-specific. No domain was registered and no trademark opinion is offered. Recheck official registry and applicable IP registries before marketing spend.
