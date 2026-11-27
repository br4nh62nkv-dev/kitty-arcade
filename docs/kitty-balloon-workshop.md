# Kitty Balloon Pop: Make a balloon

Branch `codex/kitty-balloon-workshop`, based on released main `01588ea4`. Open `/kitty-balloon-pop/` and choose Make a balloon. Choose any of six colors, three shapes and four patterns, then hold or tap the pump. Air appears gradually and never bursts the balloon. A partially inflated balloon can fly once it is large enough; full inflation is optional.

Release your creation into a sunny picnic garden, watch it rise and weave, then tap it for a happy pop. A held finger or keyboard focus keeps it still to aim. Make another keeps the chosen design and starts a fresh balloon. Calm keeps flight still. Device reduced motion defaults to Calm and keeps effects quiet; an explicit Floating choice remains available, as in Free Pop. The existing glossy balloon renderer and shared kitty art are reused, with explicit pattern choices and a small drawn pump, bunting, fence and picnic rug. Canvas/backdrop bitmaps are bounded to 1.5 million pixels each.

Keyboard users can hold Space or press Enter on the pump, then activate Let it fly and the balloon using native buttons. Pause, page hiding, lost focus and canceled contacts stop pumping. Canceled pop contacts leave the balloon available. Switching modes preserves the current Free Pop/challenge state and resumes its existing controls. Free Pop remains the default; original dynamic targets, held-touch help, challenges, totals and stickers remain.

Design, inflation and visit counts stay in memory. Making never writes the original pop/challenge totals and does not add a storage schema. Five actual handmade pops may award the existing `balloons-five` sticker. No artwork is replaced and no runtime dependency or external request is added.

## Review

From the combined next-batch branch, run:

```sh
node tools/test_balloon_model.cjs
node tools/test_balloon_workshop_model.cjs
python tools/run_tests.py balloon_workshop balloon_pop balloon_motion
```

Model coverage includes bounded pumping, combinations, cancellation, one-time release/pop, pause, Calm and equivalent 60/120Hz timing. Browser coverage uses genuine held/tap/keyboard pumping, motion, freeze-under-finger, canceled pops, five real creations/stickers, rotation, old/future/full storage, six viewport sizes and Chromium/WebKit. Original content and movement suites supplement these checks. Final counts and pictures are in the combined guide. Physical iPhone/iPad Safari, real audio and child playtesting remain additional checks. This feature requires review before publication.
