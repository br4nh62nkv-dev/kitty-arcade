# Repository foundation testing baseline

Review date: 2026-11-15. Site source baseline: `a39f3a710a0adce19df8e3edeb07e6e8f497fcba` on main. The foundation branch changes documentation and test tooling only; `deploy/` remains identical to that commit.

## Environment and commands

Linux, Python 3.12, Playwright 1.62.0. System Chromium was used to verify the explicit-executable override; Playwright's downloaded Chromium was used for Yarn Breaker and the older game-over suite. These commands use disposable local browser contexts and automatically served local files:

```sh
KITTY_CHROMIUM_EXECUTABLE=/usr/bin/chromium python3 tools/run_tests.py phase1 phase2 new_games classic
PLAYWRIGHT_BROWSERS_PATH=/workspace/playwright-browsers python3 tools/run_tests.py yarn_breaker over
```

The browser path above is specific to this review environment; ordinary installations do not need it. Browser downloads were placed there because the default browser cache location was not writable.

## Results

| Check | Result |
| --- | --- |
| Phase 1 | 303 checks passed, zero failed |
| Phase 2 | 215 checks passed, zero failed |
| Claw / Parade (`new_games`) | 104 checks passed, zero failed |
| Yarn Breaker | 85 Chromium checks passed, zero failed; suite then blocked at WebKit launch by missing system libraries (nonzero exit) |
| Classic | Passed desktop and phone play/pause checks for five games; six homepage Classic cards; no console errors |
| Game over | Four games reached game over; Yarn did not within the historical 40-second scripted interaction, so the suite correctly returned nonzero |
| Python compilation and whitespace | `python3 -m compileall -q tools` and `git diff --check` passed |
| CLI portability | All six suite `--help` commands succeeded from `/tmp`; unknown runner suite rejected with exit code 2 |

The Yarn attempt used the original host-validation bypass while already running; the foundation removes that bypass so missing dependencies are reported normally. No WebKit assertions ran.

## Remaining gaps

- WebKit requires missing Linux shared libraries here (including `libharfbuzz-icu.so.0`). Install the documented OS dependencies and rerun the Yarn suite before claiming its WebKit coverage passed.
- No real iPhone, iPad, or desktop Safari verification was performed. Check audio unlocking, gestures, orientation, picture downloads, and offline updates on devices.
- Most existing checks use Chromium; extend meaningful WebKit coverage across the other games in future tasks.
- The older game-over script does not reliably drive the current Yarn Breaker flow to a game-over screen; its recorded overlay was the start screen. This baseline failure is now surfaced rather than silently printed. The focused Yarn suite passed its Chromium checks. Investigate/update the older scenario in a gameplay-testing task rather than weakening its assertion.
- Older Classic suites cover five games; Kitten Parade is covered by `new_games`. Historical game counts and selector assumptions require deliberate updates when the collection or homepage changes.
- Persistence checks exercise selected stored records and test hooks, not every historical save schema or storage failure. Add targeted preservation checks whenever persistence changes.
- The live production site and hosted previews were not tested or deployed. These results apply to local repository files.
