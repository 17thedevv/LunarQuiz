# Observed defects and corrections

Dates: 2026-12-15–16. These were actual local findings, not hypothetical failures.

| Finding | Observation | Correction / evidence |
| --- | --- | --- |
| Moodboard environment overflow | Large environment ellipses painted outside the embedded scene and covered category labels | Put the sample in a clipped nested SVG viewport; rerendered and visually inspected the corrected boards |
| Inconsistent pose anatomy | Celebration/excited retained idle left arm; thinking/encouragement retained idle right arm | Choose one arm path per side before expression overlays; rerendered all 12 expressions and reference sheet |
| Sad expression read as anger | Brows sloped toward the center in the wrong direction | Reversed brow slopes; compared actual sad/confused/idle renders |
| Dark icon details disappeared | Blind ink-to-white recoloring erased football panels and reduced contrast inside pale status fills | Preserve original ink geometry on a pale badge plate in explicit dark variants; reviewed actual icon sheets |
| Contact sheet alpha artifacts | Replacing alpha with a circle mask exposed black RGB in transparent icon pixels | Multiply the existing alpha by the circle mask; rerendered native-size samples |
| Contact labels collided | Dense eight-column gameplay sheet could not fit long IDs | Four-column layout; all paths/IDs stay legible |
| Redundant environments | Initial draft exported 18 scene files with identical family geometry | Deduplicated to six masters, with explicit nine-scene × two-theme map in the manifest |
| PNG optimizer console failure | Windows cp1258 stdout could not print a Unicode arrow after optimization had completed | ASCII console output and PYTHONUTF8=1 in build wrapper; full build rerun succeeded |
| Initial validator failures | Reference sheet 188,160 bytes incorrectly used the 100 KB illustration budget; podium reuse lacked a declaration; directory link ./ was treated as a file | Explicit 300 KB review-reference budget (not runtime illustration), declared ranking/podium reuse, direct index.html link. No SVG security check was relaxed |
| Dark composition outlines / mobile overlap | Dark mascot limbs and trophy handles had low contrast; mobile mascot approached button space | Use pale presentation discs in static compositions; reduce mobile gallery mascot to 150 px with separate button space; rerender and browser tests |
| Stretched presentation disc | A later screenshot showed the mobile hero retained a desktop fixed image height, stretching its pale disc and overlapping copy | Set explicit square aspect ratio and automatic height; add browser assertions for character preview proportions |

Remaining review boundaries: subjective audience preference, human listening on different speakers, legal trademark clearance and real product usability. No uncorrected executable SVG or missing mandatory asset is accepted as a visual limitation.
