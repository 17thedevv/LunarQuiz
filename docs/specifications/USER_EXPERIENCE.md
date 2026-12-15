# User experience and low-fidelity wireframes

Date: 2026-12-15. Status: proposed interaction specification; no production UI built. Each bracket below is an interactive control unless identified as content. Vietnamese UI copy is illustrative; identifiers/specifications remain English.

## Entry and navigation

```text
HOME (mobile: stacked, desktop: split)
LunarQuiz                    [Theme] [Sign in]
Play. Create. Connect.
[Room PIN __________] [Join room]
[Host a game]  [Create quiz]  [Play solo]
How it works: Create → Invite → Play
Footer: Privacy | Report an issue
```

Join is always prominent and never behind registration. Host/Create entry retains intended destination through sign-in. P0 homepage uses curated bundled content for solo; a public Discover link is introduced only with P1 publishing/moderation.

```text
DISCOVER (P1)
[Search quizzes ______] [Category v] [Language v]
Quiz card: Title / creator / language / question count
[Play] [Host] [Report]
Empty: Try another category / [Create your own]
```

Private quizzes never appear in search, previews or social metadata. Loading uses stable skeletons; failure has Retry and retains filters.

## Creation and hosting

```text
QUIZ EDITOR
[Back]  Quiz title ______     Saved / Unsaved / Saving
Private • Language [vi]       [Preview] [Save version]
Question list [1] [2] [+]
Prompt __________________________________
A ______ [Correct radio]   B ______ [Correct radio]
C ______ [Correct radio]   D ______ [Correct radio]
[Add option] Time [20 seconds v] Difficulty [Mixed v]
[Move up] [Move down] [Delete question]
Inline validation at affected field; summary links to errors
```

Draft saves do not make incomplete content playable. Save version validates all questions and freezes content. Preview uses author view and is visibly distinct from projector view. Reordering has keyboard buttons as well as optional drag. On mobile the question rail becomes a dropdown/list sheet. Optimistic edits use revision conflict detection; failed save preserves form, offers retry/copy, and warns before leaving. Never promise browser storage survives clearing site data.

```text
HOST DASHBOARD
My quizzes [Create quiz]
Private title / saved version / 10 questions [Edit] [Host]
Recent rooms: status / started time [Resume] [Results]
SETUP: selected version / capacity 30 / timing / privacy
[Create lobby]  limits shown before creation
```

Only an authenticated owner can host a private quiz. Room capacity and paid-feature limits are visible here; no surprise paywall after editing. Future pass purchase is separate and cannot interrupt an active free room.

## Joining and lobby

```text
JOIN ROOM
[PIN ________] [Continue]
Room title / host display name / players 12 of 30
[Nickname __________] [Join]
No account needed • nickname visible to this room

LOBBY (player)                  LOBBY (host)
Room title                     PIN 4827 9153 [Copy link] [QR]
You: MoonFox                   Players 12/30 [Lock joins]
Players / connection status    Player row [Remove]
Waiting for host               [Start game]
[Leave]                        [End room]
```

Auto-fill PIN from link; do not auto-submit nickname. Numeric keypad for numeric PIN; permit paste/spaces and normalize. Generic invalid/expired response limits enumeration, with host-contact advice. Full room: explain capacity, retry only on user action. Locked/started room: offer reconnect if a valid existing guest session is present; new players cannot enter during active play by default. Duplicate nicknames receive a visible suffix; identity is never the nickname. Leaving asks once during an active game and does not erase a previously accepted answer.

## Gameplay

```text
ACTIVE QUESTION
Question 3/10        Connected       00:18 remaining
Question text wraps naturally
[A Answer text] [B Answer text]
[C Answer text] [D Answer text]
Status: Choose one → Sending… → Answer accepted
Connection lost → Reconnecting… / answer pending
```

Local selection is not acceptance; pending sends are retried with the same message ID only while deadline is valid. Disable alternative answers after acceptance. Host sees counts and deadline, never which option is correct before close. Question text and answers appear on each phone so a projector is optional. Display countdown from server offset, but server receipt time decides validity. No catch-up time extension for one reconnecting player; tell the player when an answer was too late.

```text
ANSWER REVEAL
Time is up • Correct: B — Answer text
Your answer: A • Incorrect • +0
Explanation (optional, plain text)
Waiting for host [host: Show leaderboard]

LEADERBOARD
Rank  Nickname      Score
1     MoonFox       2750
1     StarCat       2750   (equal ranks)
3     You           2400
[host: Next question] / [host: Finish]

FINAL RESULTS
Your rank / score / 7 of 10 correct
Room leaderboard and permitted summary
[Share result] [Host your own] [Play solo]
[host: View summary] [host: Close room]
```

Ties use competition rank and stable player-ID order solely for display; no unannounced speed tie-break. Public share includes a redacted summary chosen by the player, not their guest token or a private answer key. Report quiz/nickname is available from lobby and results; report receipt avoids exposing reporter identity. Branding/export are P1 and hidden from P0 unless clearly labeled as future research.

```text
SOLO CLASSIC
Quiz title / question count [Time per question v] [Play]
Question → select → timer closes → reveal → [Next]
Results: correct / incorrect / score [Replay] [Share]
```

Solo results are device-local and not competitive evidence. Closing/reloading offers a local in-progress recovery when available, with a clear reset action.

## Recovery and accessibility acceptance

Player reconnect: exponential backoff 0.5, 1, 2, 4, 8 seconds with jitter, max 10 seconds thereafter; no infinite tight retry. Snapshot replaces UI, retains accepted choice, prevents replay animation. A pending choice whose deadline passed shows unconfirmed/late, never awards local score. Host disconnected: active question closes on deadline; room waits for authenticated host, displays 120-second grace and expires/finishes according to protocol. Guest cannot take over. Refresh invalid session: explain rejoin as a new participant only in lobby.

Test on 360 px Android Chrome and iOS Safari, desktop keyboard and screen reader. Focus starts at heading after navigation, then question group on question change without stealing focus while reading. Live regions announce accepted/closed/reconnecting once. Settings/help can be opened without accidental answer submission. Offline, quota failure, 401, 409 version conflict, 410 expiry, 429 limits and 5xx each have actionable copy. All wireframes require at least five observed first-time host sessions before claiming usable design.
