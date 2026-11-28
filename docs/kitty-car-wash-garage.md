# Kitty Car Wash pictured garage

Development branch: `codex/kitty-car-wash-garage`, from published main `cb753416`. Included in the finishing-play review batch; publication requires separate approval.

Open `/kitty-car-wash/`. The vehicle choices now show each completed car's actual paint, wheels and decal. **My cars** opens a pictured garage; unfilled spaces invite a first wash. View my finished car shows the saved design without changing an active partial wash. Keep decorating deliberately opens that clean finished car. Wash again adds fresh dirt while retaining its saved look. Save a picture exports the existing 1200×800 postcard. The three original vehicle choices still begin a fresh wash as before.

On small screens, My cars fits the existing action row during decorating and beside the result's picture button. It does not add a row to the wash controls or reduce the original play area. Native garage dialogs support Escape with deliberate Resume, and Back to washing returns to the earlier wash. Phone, short landscape, tablet and desktop controls retain 44px targets.

Hosing and rinsing leave a quiet wet-floor response. Normal motion adds at most eighteen small drops starting at the actual car silhouette's lower edge; reduced motion keeps only the soft puddle. The effect follows pause and never changes coverage, paint, foam or dirt masks. All original vehicle/tool artwork and the photo-aligned coating renderer remain intact.

There is no new storage key, version or migration. Browsing creates no save. Explicit editing reuses the original version-1 reader and three-design garage, preserving exact paint, wheels, decals and coordinates. A full storage device retains earlier bytes while the selected car stays playable. The original model and its footprint/mask indices are unchanged. See [saved-data contracts](saved-data.md).

## Review

```sh
node tools/test_car_wash_model.cjs
node tools/test_car_wash_garage_model.cjs
python tools/run_tests.py car_wash_garage car_wash car_wash_studio car_wash_outline
```

New checks cover read-only garage visits during a real partial wash, all three exact saved looks, explicit clean reopening, fresh dirt with retained designs, real postcards, bounded runoff, save/reload and quota failures. Both Chromium/WebKit are checked at seven sizes. Original suites additionally verify hands-on foam/paint, held tools, photo-exact silhouettes, every legacy painted cell, existing reactions/export and pause/lifecycle behavior. See the [batch review](arcade-finishing-play-batch.md) for results and pictures. Physical iPhone/iPad Safari, sound output and child playtesting remain unverified.
