# Ten interactive experience prototypes

Entry: tools/asset-gallery/experience/index.html?screen=home. This is a clearly labeled local visual prototype with fictional content and in-memory interactions. No production routes, authentication, persistence, room synchronization, quiz engine or real publication endpoint exists. The top reviewer selector exposes every screen. Dark/light toggle affects the same coherent selected identity; public discovery and publishing are visibly P1 research.

| Screen query | Composition and implemented local actions |
| --- | --- |
| home | Immediate eight-digit room-code join input, host/create actions, three featured quiz cards, six topics, community discovery link and explicitly illustrative recently played cards. Invalid PIN length gives an inline error; valid length navigates to player lobby only. |
| discover | Search by title/creator/topic, category chips, six illustrated cards with creator/question count and explicitly sample popularity; empty result reset; play navigates to sample question. |
| host-lobby | Large sample PIN and join instructions, roster/avatar count, 3/30 population controls, lock state, capped arrival simulation and start navigation. No real room is created. |
| player-lobby | Mobile-first self identity, four avatar choices, room status, eight sample participants, friendly waiting illustration and explicit sample-question transition. |
| host-question | Large projector question/options, question number, 18/30 submitted sample count, timer display and urgency control. No answer key, explanation or points projection. Close action navigates to reveal. |
| player-question | Full question/options on phone, large answer targets, selected state, separate submit, 400ms local receipt simulation and locked choices after acceptance. Offline toggle prevents a simulated receipt; no local points awarded. |
| reveal | Separate post-close fixture provides correct answer, optional explanation, correct/incorrect variants, +900/+0 sample points, streak copy and 30-person illustrative answer distribution. |
| leaderboard | Avatars, score comparison, movement labels, self row and five sample ranks. Equal scores use competition rank 1,2,2,4,5; no hidden timing tie-break or score computation. |
| results | Top-three podium, personal 7/10 accuracy (70%), 5,250 sample points, rank 2/30, replay, host/create and clipboard-only redacted sample share. No external post is sent. |
| creator | Private sample metadata, question rail/editor, four answer options and one correct radio, 5–120s timer, add/edit question, inline save validation, native author preview modal, memory-only save and clearly simulated P1 publication. Reload does not preserve changes. |

## Data boundary

active.json intentionally omits correct-option, explanation and point keys. reveal.json is requested only on the reveal route; creator.json only for the author route. This models information separation and is checked by browser requests/DOM. It is not a security boundary: all fixtures are public demonstration data and a future trusted server must enforce projections. No real guest tokens, identifiers or private content appear in fixtures. Streak has no Classic score multiplier. Level-up and elimination art remain DEFERRED, not an approved economy or new mode.

## Responsive and accessibility contract

Capture all ten screens at 360,390,768,1280,1920 in dark and at 390/1280 in light. Host lobby is captured with 30 players and separately exercised with three. Phone question hides nonessential site navigation, preserving question/timer/answers. Presentation layouts enlarge question/options and roster rather than centering a tiny phone panel. Reviewer tooling remains outside product content. Validate intrinsic character ratio, no horizontal page scroll, decoded resources, Vietnamese glyphs, keyboard focus, dialogs and reduced motion; individual screenshot inspection is mandatory beyond automated capture.
