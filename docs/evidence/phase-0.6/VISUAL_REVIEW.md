# Actual visual inspection and corrections

The implementing assistant viewed the actual raster outputs, not only HTML/source or screenshot filenames. This is an authored inspection, not an independent art jury. The inspection journal in validation/visual-review.json records the initial fifty dark screen observations and subsequent light/regression observations. Browser screenshots were refreshed after fixes; the initial set is not separately archived in full. Two observed lobby problem captures are retained in validation/observed. Static screenshot success alone was never treated as visual approval.

## Screen observations and relevant repeats

All ten dark screens were individually viewed at 360, 390, 768, 1280 and 1920. Home/discovery show actual quiz content and artwork; creator metadata and radio controls retain Vietnamese diacritics. Host question scales to a prominent presentation question and neutral A–D options; player question stays within a deliberate reading/touch column on desktop. Thirty-player host rosters intentionally scroll on narrow devices, while the PIN must remain visible near the top. Leaderboard ties, self state, movement arrows and results podium were examined. Long mobile creator/discovery pages are deliberate scrollable content, not clipped fixed-height mockups.

All twenty light screenshots (ten screens at 390 and 1280) were then individually viewed. Cream canvas, white/lilac surfaces, darker action green and readable purple functional text preserve hierarchy. The review toolbar is a dark local-tool surface. Disabled buttons are intentionally subdued; live labels and controls are not represented solely by color.

| Observed issue | Correction and repeated evidence |
| --- | --- |
| Tablet quiz play/replay labels wrapped awkwardly | Fixed flex shrink and no-wrap for these labels; home/discovery 768 viewed again, including both recent cards |
| Thirty-player tablet lobby stretched the PIN panel into a tall blank pillar | Align grid items at start; sticky PIN on wider layouts and static phone panel; 360/768/1920 dark and 390/1280 light revisited |
| Decorative orbit/planet crossed status/timer area on wide screens | Opaque pill, connection and timer surfaces; 1920 lobby and host-question revisited |
| Final rank fraction wrapped on small phones | Preserve numeric units, compact stat captions and responsive sizing; 360/768 dark and 390 light revisited |
| Leaderboard/podium content too small at 1920 | Enlarged rows, avatar/name/score type and podium; actual 1920 images revisited |
| Waiting Nomi lost the gold scarf clasp | Preserved rejected output and prompt; precise referenced edit retained character and restored clasp; expression sheet inspected |
| Avatar shadows dominated simple silhouettes | Reduced to muted small lavender ellipse in generator, regenerated and viewed entire sixteen-avatar sheet |
| Creator description claimed ten questions while listing three | Corrected fixture to three; refreshed dark/light capture sets and viewed light author form |
| Extra interaction captures caught entrance animation at low opacity | Wait for finite animations before state captures; selected/offline screenshots revisited with readable settled question text |
| Full-page asset screenshot omitted offscreen lazy-loaded model image | Force image decode for all 84 files in browser check before mascot capture; inspect final reference card and direct model sheet |
| Before/after capture caught mid-animation question/podium | Use reduced-motion browser context; recapture all eight pairs and inspect comparison sheet |
| White brand variants were weak on pale contact-sheet swatches | Render those two previews on dark cells; view corrected brand sheet |

Thirteen compact sheets were viewed: art directions, six concepts, finalists, expressions, avatars, categories, feedback, rewards, states, backgrounds, brand, ten-screen overview and before/after. The direct selected model sheet was also viewed. Shared crescent orientation, body marks, scarf and gold clasp persist across poses; texture/proportion variation remains a known weakness. Background roles share geometry; secondary vectors intentionally have simpler surfaces than the painted mascot. Neither observation is hidden behind the file count.

## Harness failures and limits

The initial concept URL omitted index.html; the local server does not serve directory indexes, causing a heading timeout. The URL was corrected and actual concept captures rerun. The first sheet script failed Python parsing because compact conditional expressions omitted spaces; syntax was corrected before producing sheets. The first contrast attempt falsely failed because its six-digit token parser ignored `#fff`; the actual light surface was expanded to `#FFFFFF`, and all eighteen pairs then passed. The original failed contrast report is retained as contrast-attempt-01.json. Initial image timing and lazy-image omissions above were resolved through capture checks, not excused as successful screenshots. A PowerShell quoting attempt and an implicit Windows text-codec read also failed before writing; subsequent explicit UTF-8 edits succeeded. These failed attempts are not reported as passed commands.

Normal motion is tested as animation behavior; a still PNG cannot demonstrate temporal quality. Native modal screenshots may show the scroll position after replaying the last sample. Physical projector visibility, user comprehension, screen readers, other browser engines, forced colors and 200% zoom remain NOT RUN. Owner visual preference remains pending.

The first aggregate local runner could not launch its isolated Python executable through Windows cmd because the relative executable path used unquoted forward slashes. The same validators had already passed directly through PowerShell. The runner now quotes a native path; the failed aggregate report and two original outputs are retained as local-checks-attempt-01.json and commands/*-attempt-01.txt. Only those failed checks plus affected docs/diff checks were repeated.

The new inspection-coverage gate then rejected the first-pass journal's bare filenames while later entries used screenshots/ prefixes. Those fifty existing observations were normalized to repository-evidence-relative paths; no unseen images were added to satisfy the gate. The failed coverage result is retained in local-checks-attempt-02.json and the corresponding command output. Its validator and affected docs/diff checks were repeated after this metadata correction.

Reviewing actual committed blobs found a Windows/LF portability defect before publication: all 67 newly generated SVGs were normalized by Git while their manifest hashes still described CRLF exports. The generator now writes LF explicitly; assets were rebuilt and the full repeat-build comparison rerun. Artwork geometry is unchanged; each SVG loses exactly one carriage-return byte. The committed-blob comparison is recorded separately from working-directory validation. Browser input hashes also normalize CRLF to LF, following the repository's .gitattributes; original captured-input raw hashes were verified before converting that metadata. This is a portability correction, not a claim that files were recaptured without executing Chrome.

The first evidence commit 869d45d retained duplicated carriage returns in captured Windows command transcripts. The staged whitespace check reported these errors, but the shell sequence continued to commit/push instead of stopping. This was corrected before opening the review PR: the runner now writes LF without adding a second CR, all text transcripts were normalized and the full baseline diff was checked again. Raw captured files remain in that historical commit; transcript-normalization.json records before/after hashes and the exact whitespace-only transformation. No output status or failure was removed. Command output files use this documented formatting normalization rather than claiming byte-for-byte terminal capture.

The first remote asset workflow could not create a job: its inline pip command contained `:all:` followed by a space, which is invalid in an unquoted YAML scalar. Existing local PyYAML 6.0.3 reproduced the scanner error at line 21, column 54. A block scalar fixes parsing; no package/version/permission changed. The failed run is retained in ci-initial-failure.json, and only an actual subsequent remote success can resolve this CI issue.

The corrected push asset run 50040398473, PR asset run 50040407962 and Phase 0 run 50040408117 all subsequently completed successfully at e7132d93c7dc053420851ff778712d80669024a7. Their actual job and step conclusions are recorded in publication.json. This resolves the workflow blocker; owner art approval remains separate and pending.
