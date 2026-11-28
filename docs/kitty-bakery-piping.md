# Kitty Bakery piping and gift boxes

Development branch: `codex/kitty-bakery-piping`, from published main `cb753416`. Included in the finishing-play review batch; publication requires separate approval.

Open `/kitty-bakery/`. Prepare, stir, shape and bake as before. In Decorate, choose **Piping bag**, an icing color, then hold and draw on the treat. The bag follows the finger, with cream appearing continuously on the existing frosting surface. Tap for a rosette; Dot is the button alternative. Arrow keys move the existing worktop cursor; Space/Enter pipes a rosette. Toppings retains the original frosting and topping tools. Undo removes one complete icing gesture in piping mode, or one topping in topping mode. Clear confirms and affects only the selected tool.

Icing is clipped to each original treat surface, beneath existing toppings. Color changes affect the bag without replacing the underlying frosting. Pending strokes remain in memory and are discarded on cancellation, pause, blur or hiding. Up to eight ribbons, each with at most sixteen arc-length-sampled integer points, become part of the current design and its ordinary recent-treat copies. They appear in postcards and gift-box pictures. All earlier recipes, preparation gestures, grounded bowl rendering, orders, reactions and artwork remain.

**Gift box** appears beside decorating tools, on the served screen and in the preparation footer. Pick an actual pictured baked treat, then a box space; or drag its picture directly. Tap a filled space and another space to move/swap copies; dragging and native keyboard activation work too. Choose a ribbon, Pack my gift, and Share with kitties. Open my box allows rearrangement. Undo retains up to twenty box edits; New box asks before replacing its contents. Picture downloads a 1000×750 PNG. Back to baking returns to the same bake. Escape closes the dialog with deliberate Resume.

Four slots hold independent copies, including icing. This never archives, replaces or removes a baked treat. Opening the box creates no gift-box save. Its separate record protects malformed/future/nested-unknown data and changed other-tab bytes, while session packing stays usable. Full storage preserves earlier bytes. A shared `bakery-artist` sticker rewards actually sharing a packed box. No new sticker ID, dependency, image file or external runtime request is added.

The original primary record stays version 1 with the same 30,000-character limit; designs without icing keep their original fields. Unsupported icing is protected as newer data. The maximum generated collection of four treats, each with sixty toppings and eight full ribbons, uses 23,038 characters in the model check. The writer also refuses an over-budget primary save, preserving an earlier valid near-limit record while edits remain playable for the visit. The gift box has its own 40,000-character cap. See [saved-data contracts](saved-data.md).

## Review

Run these suites from the combined `codex/arcade-finishing-play-batch` checkout:

```sh
node tools/test_bakery_model.cjs
node tools/test_bakery_piping_model.cjs
python tools/run_tests.py bakery_piping bakery bakery_studio
```

The new model suite compares ordinary baking against the released model fixture, exercises bounded gestures, whole-line Undo, archive/restore, maximum save sizes, independent mixed copies and protected data. Browser checks use real held/touch gestures, tap/drag/keyboard packing, save/reload, PNG downloads, pause/cancel, future/quota protection, shared mute/stickers, seven viewport sizes and both Chromium/WebKit. See the [batch review](arcade-finishing-play-batch.md) for final results and pictures. Physical iPhone/iPad Safari, sound output and child playtesting remain unverified.
