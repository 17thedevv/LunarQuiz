# LunarQuiz art direction — Orbit & Spark

Created 2026-12-15; review finalized 2026-12-16. Selected direction is provisional pending owner visual review. Actual original concept boards are in design/explorations/ and rendered in docs/evidence/phase-0.5/directions/. These are authored SVG explorations, not claimed AI-generated raster images.

## Three directions, compared after rendering

| Criterion | A — Lunar Minimal | B — Cosmic Arcade | C — Cozy Galaxy |
| --- | --- | --- | --- |
| Identity | Open lunar Q, discovery spark, crescent scout Nomi | Angular play/bolt mark, square quiz robot, speed accents | Soft crescent mark, rounded companion, warm pastel shapes |
| Palette | Deep space, purple/lilac, cyan, restrained gold | Deep ink, volt green, coral, purple | Warm plum, muted lilac, apricot, sage |
| Category / environment sample | Open book and quiet orbital geometry | Controller and hard-edged arcade landscape | Noodle bowl and soft rolling-space forms |
| Typography recommendation | Be Vietnam Pro 600 / 400, compact headings | Be Vietnam Pro 600, tighter spacing, louder hierarchy | Be Vietnam Pro 400 / 600, more open spacing |
| Recognizability judgment | Strong Q and crescent silhouettes at small sizes | Strong shape, but generic gaming-bot associations | Friendly, but less directly connected to quiz competition |
| Visual quality / consistency judgment | Clean geometry supports many asset families | Energetic but more visual attention during timed play | Cohesive, softer tone may skew too young or relaxed |
| Accessibility / scalability | Simple contours and separate accessible UI colors | Bright green/coral need careful contrast and restraint | Pale colors require stronger functional contrast |
| Production effort / file cost | One vector vocabulary and reusable character geometry | Similar SVG weight, more decorative energy to constrain | Similar SVG weight, more pose/soft-form differentiation needed |
| Audience fit hypothesis | Broadest fit for friends, student clubs and small events | Strong for gaming communities, narrower for casual hosts | Friendly social feel; weaker competitive signal |

These are design judgments, not audience-test results. Moodboard file sizes and actual generated inventory are recorded in evidence. All three contain physical logo, mascot, category, palette/typography and gameplay-environment samples. B and C are rejected directions, kept outside assets/ so they cannot accidentally enter a runtime bundle.

## Decision

Select **Lunar Minimal / Orbit & Spark**. The original Q combines an open circular orbit, diagonal tail and four-point cyan spark. The crescent lunar scout **Nomi** anchors character assets. Dark ink outlines, lavender bodies, cyan discovery details and small gold highlights form one illustration language. Preserve the crescent contour, scarf and boots across poses; do not borrow the arcade robot or cozy companion into production.

This is casual social gaming, with expressive shapes but restrained environments. Avoid decorative glow, gradient fog, franchise characters, emoji-based logos and imagery that implies an examination dashboard. Brand and marketing copy focus on people gathering. All product mockups and promotional previews explicitly say in development/design preview; no unimplemented service is advertised as launched.

## Core rules

- 256-unit illustration grid; generally 5–6-unit dark contour, rounded caps/joins. UI status masters use a 96-unit grid. Fine details may disappear at 32 px; the silhouette must survive.
- Four-point spark for curiosity; five-point star for rewards. Keep them purposeful, not scattered across every surface.
- Use pale presentation discs/plates under dark-outlined characters/icons on deep-space interfaces. Never recolor all ink to white: that erased football panels and internal details in a rejected draft.
- Nomi has exactly two arms, two boots, one crescent body, one gold scarf and one orbit spark. Pose helpers select one arm path per side; expression changes cannot alter proportions or identity.
- Nine environment uses share three quiet background families in dark/light. Central negative space belongs to live HTML content; decorative corner art may crop away on mobile.
- Use real HTML text, controls and status labels in the application. Only wordmarks and marketing exports outline typography; quiz questions, answer buttons and timers are not raster assets.

## Review limits

All major contact sheets, direction boards and representative actual browser compositions were rendered and viewed. Findings and corrections are in RESOLVED_ISSUES.md and VISUAL_REVIEW.md. Owner preference, real-player recognition/usability, print/merchandise proofing, color-vision user testing and trademark clearance remain unverified. Do not treat a provisional selection as a registered brand or approval to start Phase 1.
