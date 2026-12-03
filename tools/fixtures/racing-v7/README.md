# Released Racing v7 fixture

These twelve runtime text files are unmodified copies from production source `c01d1c142894e110d6aa7e39a5897ffe955fcb99` (Builder garden album release). `manifest.json` records their SHA-256 hashes and the hashes of the original Racing images/icons and shared dependencies, which remain in `deploy/`.

`test_racing_offline.py` serves this actual previous client and worker first. It then serves the current deployment tree at the same origin while an old race is running, checks activation without navigation, reloads deliberately, removes the network, and finishes a new short race. The server prepends only a test-visible client version marker to app.js. This fixture is not a current client with its version string replaced.

`test_racing_model.cjs` also runs the original model alongside current Classic races at the fixed timestep to check legacy course and mechanics parity. These files are test fixtures only and are never deployed.

If a future project changes a shared dependency or original image, retain that dependency's released bytes in this fixture and serve them for the old client. Do not merely replace the manifest hash with a current file: the update test needs the actual old implementation on one side and the current implementation on the other.

The original `shared/assets/stickers.js` and `shared/games.js` bytes are retained because later published games legitimately expanded those catalogs. Their hashes still match this fixture’s original manifest. The offline suite separately checks the current catalogs against released main `fbc5379` rather than silently replacing the historical hashes.
