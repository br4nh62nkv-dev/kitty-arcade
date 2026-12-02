# Released Racing v8 fixture

Source: `583770ea2df04b389f97005957c89a08dacea1e2` (30 November 2026 main).

Exact released text files and shared helpers are retained here so offline-update checks start from the real v8 client and cache. Unchanged image bytes come from `deploy/`, verified by the SHA-256 manifest. These files are test data and must not be edited to follow the new runtime.

Run `KITTY_RACING_FIXTURE=racing-v8 python tools/run_tests.py racing_offline` to validate its upgrade to v9 in both engines.
