# Kitty Memory picture decks

Branch `codex/kitty-memory-decks`, based on released main `01588ea4`. Open `/kitty-memory/`. The original Kitty friends deck remains the default, alongside Pond picnic, Bakery treats and Little garage. Every theme has twelve distinct picture identities and supports all original levels: four, six or ten pairs. Pictures reuse existing local art. Atlas pictures are clipped to the exact original frame, so neighboring pastries and vehicles cannot leak into a card.

Cards have soft frames and drawn paw backs on a restrained tabletop. The picker places decks and levels side by side on short landscape screens. Cards and essential controls fit the play area; originals, matching rules, move counting, keyboard clicks and celebration remain.

Optional “A little look before we play” shows the board briefly. After two missed pairs, Little peek shows one real pair, then turns it back over for the child to find. Neither action auto-matches or adds a move. Helped rounds have separate bests. Preview/mismatch/peek delays stop while hidden, and round changes invalidate earlier callbacks. The board cannot receive input through a picker or winning overlay.

Original unassisted bests keep `kittyMemory_best_4`, `_6` and `_10`. New deck bests use `kittyMemory_best_<deck>_<pairs>`; helped rounds use `kittyMemory_best_<deck>_helped_<pairs>` including `original`. No load migration or new preference save is needed. Existing Memory stickers, shared sound and Home remain. Full or denied storage leaves matching available.

## Review

From the combined next-batch branch, run:

```sh
node tools/test_memory_decks_model.cjs
python tools/run_tests.py memory_decks phase1 phase2
```

Model checks cover every original artwork hash, all local atlas bounds and independent record families. Browser coverage includes actual wins in every deck, original levels, twenty-card previews, natural misses/peeks, hidden-page timing, keyboard input, save/reload, full storage, preserved original records and six sizes in Chromium/WebKit. Final counts and pictures are recorded in the combined guide. Physical iPhone/iPad Safari, real sound and child playtesting remain additional checks. This feature requires review before publication.
