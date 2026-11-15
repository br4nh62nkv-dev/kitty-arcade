# Repository foundation testing baseline

Review date: 2026-11-15. Site source baseline: `a39f3a710a0adce19df8e3edeb07e6e8f497fcba` on main. The foundation branch changes documentation and test tooling only; `deploy/` remains identical to that commit.

## Environment and commands

Linux, Python 3.12, Playwright 1.62.0. System Chromium was used to verify the explicit-executable override; Playwright's downloaded Chromium was used for Yarn Breaker and the older game-over suite. These commands use disposable local browser contexts and automatically served local files:

```sh
KITTY_CHROMIUM_EXECUTABLE=/usr/bin/chromium python3 tools/run_tests.py phase1 phase2 new_games classic
PLAYWRIGHT_BROWSERS_PATH=/workspace/playwright-browsers python3 tools/run_tests.py over
PLAYWRIGHT_BROWSERS_PATH=/workspace/playwright-browsers PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 python3 tools/run_tests.py yarn_breaker
```

The browser path above is specific to this review environment; ordinary installations do not need it. Browser downloads were placed there because the default browser cache location was not writable.

## Results

| Check | Result |
| --- | --- |
| Phase 1 | 303 checks passed, zero failed |
| Phase 2 | 215 checks passed, zero failed |
| Claw / Parade (`new_games`) | 104 checks passed, zero failed |
| Yarn Breaker | 112/112 checks passed: 85 Chromium and 27 WebKit checks, including all ten level transitions in both engines. |
| Classic | Passed desktop and phone play/pause checks for five games; six homepage Classic cards; no console errors |
| Game over | All five games passed with no page errors. Yarn exhausted three lives naturally and reached “Out of yarn!” in about 12 seconds. |
| Python compilation and whitespace | `python3 -m compileall -q tools` and `git diff --check` passed |
| CLI portability | All six suite `--help` commands succeeded from `/tmp`; unknown runner suite rejected with exit code 2 |

The initial run exposed missing WebKit libraries and an unreliable older Yarn scenario. Once WebKit launched, fixed 800 ms snapshots also proved too early for some level transitions; the focused suite now waits up to five seconds for transition state and up to two seconds for banner progress. Existing outcome, animation-progress, and object-cleanup assertions remain intact; timeout snapshots still fail those assertions. The follow-up fixes the scenario by focusing the canvas, checking a visible terminal screen before sending more input, and launching/steering with normal controls to deliberately lose all three lives. It reads the existing Yarn state hook but does not force lives or game-over state.

The standard `playwright install-deps webkit` requires administrator access unavailable here. Debian packages were instead downloaded and unpacked under `/workspace/webkit-deps/root`: `libgtk-4-1`, `libgraphene-1.0-0`, `libharfbuzz-icu0`, `libmanette-0.2-0`, `libhyphen0`, `libgles2`, and their missing dependencies. The libraries were linked into the downloaded browser's `minibrowser-wpe/sys/lib` and `minibrowser-gtk/sys/lib` directories without replacing bundled files: its launcher overwrites `LD_LIBRARY_PATH`. No system packages or repository runtime files changed.

Playwright's preflight finds dynamically loaded GLES through the system `ldconfig` cache, which does not include these workspace libraries. `ctypes.CDLL('libGLESv2.so.2')` loaded successfully with the extracted library path, `ldd` reported no missing dependencies for the WPE MiniBrowser when including its bundled library paths, and a standalone WebKit page-load smoke check passed. The environment-specific follow-up command above therefore skips only that host preflight; browser launch and all test assertions still run. The repository scripts do not set this override. On an ordinary development/CI machine, install system dependencies with the documented command and omit the override.

## Remaining gaps

- No real iPhone, iPad, or desktop Safari verification was performed. Check audio unlocking, gestures, orientation, picture downloads, and offline updates on devices.
- Most existing checks use Chromium; extend meaningful WebKit coverage across the other games in future tasks.
- Older Classic suites cover five games; Kitten Parade is covered by `new_games`. Historical game counts and selector assumptions require deliberate updates when the collection or homepage changes.
- Persistence checks exercise selected stored records and test hooks, not every historical save schema or storage failure. Add targeted preservation checks whenever persistence changes.
- The live production site and hosted previews were not tested or deployed. These results apply to local repository files.
