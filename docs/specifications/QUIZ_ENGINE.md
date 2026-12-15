# Quiz engine specification — engineVersion 1

Date: 2026-12-15. Status: specified; only scoring is implemented in the disposable Phase 0 PoC. Framework-independent contract for both solo and multiplayer.

## Entities and validation

```ts
type Difficulty = 'easy' | 'medium' | 'hard' | 'mixed';
type Choice = { id: string; text: string };
type MultipleChoice = {
  id: string; type: 'multiple_choice'; prompt: string;
  options: Choice[]; correctOptionId: string;
  timeLimitMs: number; difficulty: Difficulty; explanation?: string;
};
type QuizSnapshot = {
  schemaVersion: 1; engineVersion: 1; quizId: string; versionId: string;
  title: string; locale: string; questions: MultipleChoice[];
};
type SessionConfig = {
  mode: 'classic'; seed: number; shuffleQuestions: boolean; shuffleOptions: boolean;
  scoring: 'classic-v1';
};
type AcceptedAnswer = {
  participantId: string; questionId: string; optionId: string;
  receivedAt: number; // trusted caller supplies authoritative server milliseconds
};
```

IDs are opaque stable strings, unique within their parent. Difficulty is metadata, not a hidden multiplier. P0 playable quiz: 1–50 questions, title 1–120 Unicode code points, prompt 1–500, option 1–200, explanation ≤1000, 2–6 options, exactly one correct option referring to a member ID, integer time 5,000–120,000 ms. Reject duplicate IDs, blank/whitespace-only text, invalid locale, unsupported versions, unexpected fields and snapshot UTF-8 JSON >128 KiB. Drafts may be incomplete but never launch. Normalize authored text to NFC; preserve case/meaning. Text-only renderer escapes content and accepts no raw HTML. Validate at save, version creation and room initialization; do not silently repair invalid answer keys.

Correct answers belong only to trusted snapshots. Public question projection removes correctOptionId and explanation until QUESTION_CLOSED/REVEAL. Never share internal QuizSnapshot types directly as network response shapes. Solo can download a licensed/authorized snapshot for local play; its device-local results are untrusted and cannot enter server leaderboards.

## Pure API and session lifecycle

```ts
validateQuiz(input: unknown): ValidationResult<QuizSnapshot>;
createSession(snapshot: QuizSnapshot, config: SessionConfig): EngineSession;
openQuestion(session: EngineSession, openedAt: number): EngineSession;
acceptAnswer(session: EngineSession, answer: AcceptedAnswer): AnswerDecision;
closeQuestion(session: EngineSession, closedAt: number): EngineSession;
calculateResults(session: EngineSession): FinalResults;
```

These functions accept explicit times, never call Date.now, fetch, storage or Math.random. They return data; caller handles durable commits, deduplication, authentication, broadcasts and alarms. Engine lifecycle: READY → ACTIVE → CLOSED → next ACTIVE or FINISHED; room protocol has more presentation states. Wrong-state operations return typed errors, never mutate partial state. One accepted answer per participant/question; omitted answer after deadline is unanswered and scores zero. Submission during active window uses half-open interval [openedAt, deadline). A late answer cannot be rescued by client timestamp. Caller maps authenticated identity, not a claimed participantId from a WS frame.

## Classic scoring

For a correct accepted answer received within its time window:

`score = 500 + floor(500 × (deadline − receivedAt) / (deadline − openedAt))`

Incorrect, unanswered, malformed, early or late answers score 0; malformed/early/late are rejected rather than accepted. Score range 500–1000 for an accepted correct answer. Integer milliseconds, no floating score accumulation; safe integer total bounded to 50,000 under P0 limits. No client-latency compensation in v1. This favors lower latency; document it and offer longer question durations. Never rank a solo client result as equivalent to authoritative live results.

Combos: record optional consecutive-correct count in results, but **no combo score multiplier in Classic v1**. Future combo policy needs a new scoring/engine version and explicit UI. Tie rank uses equal score; use competition ranks 1,1,3. Sort equal scores by participant ID for stable display only; do not award a winner by hidden timing.

## Deterministic ordering and replay

Generate seed server-side as uint32; persist seed, engineVersion, snapshot hash and the resolved ordered question/option ID arrays before start. Use seeded Fisher–Yates; pin the PRNG algorithm/version (proposal: mulberry32-v1) and golden vectors when implemented. Persisted order arrays are authoritative even if a library changes. Never shuffle by sorting with a random comparator. Shuffle once at session creation; same options order for every live participant in v1. Seed is not secret answer protection. A deterministic replay includes authoritative receivedAt values, accepted commands and transition timestamps; wall-clock network delay itself is not reproducible. A new quiz edit creates a new version and cannot change an active session or historic results.

## Modes and extension boundary

| Mode | Planned rule boundary | Scope |
| --- | --- | --- |
| Classic | MCQ accuracy + bounded time score | P0 implementation first |
| Survival | Lives/elimination after close, not faster client-side elimination | P1; reuse validation/scoring where appropriate |
| Daily Challenge | Date-keyed immutable snapshot/seed and attempt policy | P1; server verification needed for public ranks |
| Higher or Lower | Ordered numeric answer evaluator | Future; new question schema/version |
| Guess It | Normalization and accepted-answer set | Future; language-specific matching and ambiguity tests |
| Ranking | Ordered sequence comparison, partial credit policy | Future; mobile accessible reorder controls |

Do not build a plugin runtime or arbitrary scoring DSL. Start with one Classic reducer and explicit discriminated types. Introduce a small `ModeRules` interface (`evaluateAnswer`, `afterQuestion`, `isComplete`) only when implementing a second mode; a mode must not change transport/auth rules. Unsupported modes fail validation rather than falling back.

## Representative example

```json
{
  "schemaVersion":1,"engineVersion":1,"quizId":"quiz-1","versionId":"v-1",
  "title":"Moon warmup","locale":"vi-VN",
  "questions":[{"id":"q1","type":"multiple_choice","prompt":"2 + 2 = ?",
    "options":[{"id":"a","text":"3"},{"id":"b","text":"4"}],
    "correctOptionId":"b","timeLimitMs":10000,"difficulty":"easy"}]
}
```

Open at 1000; deadline 11000; trusted answer b at 6000 → accepted, 750 points. Representative output: `{"accepted":true,"points":750,"questionId":"q1"}` (private engine result; live ACK must omit correctness/points until reveal). A second answer a → ALREADY_ANSWERED, unchanged 750. Answer b at 11000 → LATE_ANSWER. Final: `{"participantId":"p1","score":750,"correct":1,"incorrect":0,"unanswered":0,"rank":1}`. If timing differs, so can the score; seed alone does not reproduce scores.

## Required tests

Validation: duplicate IDs, missing key, multiple correct flags on import, limits, decomposed Vietnamese text, unsupported schema. Score: exactly open=1000; midpoint=750; final millisecond=500; exactly deadline=0/reject; incorrect=0; negative duration rejects; monotonicity. Session: no answer before open, first answer wins, timeout counts unanswered, final calculation once, equal-score ties, persisted version unchanged after draft edit. Randomization: pinned seed golden vector and permutation preservation; persisted orders survive upgrades. Property tests only where they check invariants, not reimplement the same code. Phase 0 executed two Vitest scoring tests including boundary/monotonic checks; all other tests are specified for Phase 2.
