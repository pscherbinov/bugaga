# Bugaga · Untimed Blocker

Five lanes fire every two seconds. Aimed attacks begin charging at 7 seconds and repeat every two seconds. At 14 seconds the boss moves faster and adds a 24-shot ring every four seconds. Each warning lasts half a second. Successive rings alternate by 7.5°. These weapons replace the previous HP thresholds and Minor reinforcements.

With `node tests/balance.mjs`, all ten seeded bots reached the boss. One won and nine lost to Tech Debt. These bots chase pickups and targets without dodging. The separate five-Sprint regression test dodges volleys and wins. Human difficulty still needs playtesting.

## Archived tuning results


Sprint 4 now uses the previous Sprint 5 schedule. Sprint 5 brings the special bugs in earlier, reverses the opening formations and ends with three extra Minors in a V. The force push and its two hotfixes use the normal Merge Conflict and Major rules.

Blocker HP increased from 90 to 99. Line shots now travel at 210 instead of 205 and aimed shots at 380 instead of 345 logical units per second. The warning still lasts 0.5 seconds and the deadline remains 45 seconds.

With the same ten scripted seeds in `node tests/balance.mjs`, all ten reached the boss. Three won (seeds 6, 7 and 10), seven lost to Tech Debt, and none timed out. Runs lasted 171–187 seconds. The previous tuning gave six wins. These results measure the scripted strategy only.

| Starting weapon | Previous fight s | Current fight s |
| --- | ---: | ---: |
| commit | 25.6 | 29.1 |
| DeepSeek | 13.7 | 15.7 |
| GPT | 25.4 | 29.1 |
| Claude | 11.9 | 14.9 |

# Archived Phase 6 tuning

## Changes

- Blocker HP rose from 30 to 90. Movement increased from 54/108 to 70/130 logical units per second in normal/fast phases. Line and aimed shots increased from 175/310 to 205/345. The countdown stays at 45 seconds. Each warning still lasts half a second.
- Added scheduled groups to all five Sprints. The last groups now arrive at 21, 23, 29, 31 and 33 seconds. This brings a successful run close to three minutes without increasing idle time between Sprints.
- Keep the 60 Hz simulation independent of display refresh. Elapsed time excludes the victory animation and hidden-tab time.

## Reproducible simulation

Run `node tests/balance.mjs`. Ten scripted runs on Windows use a seeded generator and retarget every 8–26 ticks. The player pursues reachable positive pickups and the lowest visible bug, without explicit dodging. Changing wave composition changes the sequence of random draws. These are engineering checks. Human first-time win rate is still unknown.

| Seed | Entry debt % | Fight s | Active s | Outcome | Final debt % |
| --- | ---: | ---: | ---: | --- | ---: |
| 1 | 20 | 13.4 | 170.6 | Win | 40 |
| 2 | 35 | 27.3 | 183.4 | Win | 85 |
| 3 | 60 | 10.3 | 168.4 | Debt | 100 |
| 4 | 20 | 26.4 | 179.5 | Win | 70 |
| 5 | 70 | 8.3 | 168.5 | Debt | 100 |
| 6 | 0 | 15.6 | 173.0 | Win | 40 |
| 7 | 30 | 18.3 | 178.9 | Debt | 100 |
| 8 | 60 | 14.3 | 170.0 | Debt | 100 |
| 9 | 10 | 29.9 | 184.7 | Win | 90 |
| 10 | 0 | 31.9 | 188.4 | Win | 80 |

All ten reached the boss. Six won, four reached 100% debt, zero timed out. The pre-change sample won ten of ten. Timeout is covered separately by a deterministic 45-second test. The one-in-three target needs new-player testing before further tuning.

| Starting weapon | Phase 5 fight s | Phase 6 fight s |
| --- | ---: | ---: |
| commit | 8.4 | 25.6 |
| DeepSeek | 4.3 | 13.7 |
| GPT | 8.2 | 25.4 |
| Claude | 2.5 | 11.9 |

These isolated fights retarget every tick, include reinforcements, and return to commit when charge expires.

## Browser checks

- Windows in-app browser, 390 × 844 viewport. `tests/performance.html` measured 59.8 FPS with 18 enemies and 62 shots. One of 300 frame intervals exceeded 25 ms after 30 warmup frames. This synthetic canvas benchmark excludes the normal HUD and audio.
- On a separate localhost port, `tests/replay.html` starts successive runs near victory, debt defeat and timeout, then starts normal play. The fixture writes test scores to its origin. Reload restored the 1000 point record, mute, Russian locale and same-tab name. Verified a fresh 0% debt and score after replay.
- Real iPhone and Android devices were unavailable. Before release, repeat the benchmark and complete runs on each device. Record model, browser, FPS, grip clearance, keyboard behavior, safe areas, rotation and background/resume behavior. Verify sound and mute through the device speakers.
