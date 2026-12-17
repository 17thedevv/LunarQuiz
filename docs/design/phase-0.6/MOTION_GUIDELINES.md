# Motion and game feel

The prototype contains ten finite CSS motion samples under “Thử chuyển động”, plus contextual question, selection, receipt, reveal, roster and podium feedback. Timing tokens are --fast 140ms, --normal 240ms and --slow 420ms. These are presentation effects, not gameplay timers or score calculations. A fixture timer changes only through an explicit reviewer control; no authoritative countdown or network synchronization is implemented.

| Event | Motion | Information retained without motion |
| --- | --- | --- |
| Question entrance | 8px upward translate and opacity, 240ms | Question text and progress |
| Answer selection | 0.98→1 scale, 140ms | Letter, selected border, aria-pressed and label |
| Countdown urgency | One small scale emphasis, 240ms | Number and warning text/color |
| Correct feedback | One inset ring, 240ms | Check, “Đúng” and explicit points after close |
| Incorrect feedback | 4px horizontal nudge, 240ms | Cross/“Chưa đúng”, answer and explanation |
| Score | 8px translate/opacity, 420ms | Final displayed sample number |
| Streak | 0.94→1 scale, 420ms | Visible streak count; no Classic multiplier |
| Rank movement | 12px translate, 420ms | Rank, delta, score and self row |
| Player arrival | Opacity/small scale, 240ms | Avatar/name and roster count |
| Podium reveal | 12px translate with 80/160ms offsets | Final ranks and points |

All effects are finite, never infinite or full-screen flashing. Selection and button interaction do not wait for animation completion. Animation touches transform/opacity/visual shadow, not the layout grid; stable slots prevent reflow. Do not replay score/rank animation on real reconnect snapshots in future production. Correctness/rewards must be driven by trusted post-close data when an actual engine exists.

The prefers-reduced-motion rule removes animations and transitions entirely and uses immediate scrolling. Visible question/status/score/receipt content remains. Browser checks explicitly verify computed animationName becomes none; the motion lab remains operable by keyboard and does not depend on hovering. Sound is not newly introduced; existing optional Phase 0.5 audio remains muted and outside the core prototype. No user preference is silently persisted or OS volume changed.
