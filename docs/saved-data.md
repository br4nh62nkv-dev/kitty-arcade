# Saved data contracts

These are existing localStorage keys, not a proposed replacement schema. Values are strings; “JSON” below means JSON encoded into that string. Data is device/browser/origin specific. Preserve key spelling, game IDs, scene/template ordering, item IDs, and fallback behavior. Do not clear storage to recover from an individual malformed record. Storage may be unavailable or full; games should remain playable.

| Key or pattern | Current value and meaning |
| --- | --- |
| `kittyarcade-kitty-bakery-v1` | JSON version 1: serial creation ID, free/orders mode, order index, preparation stage/view, known ingredients, mix fraction, current design and up to three recent unique designs. Each design keeps its recipe, frosting, customer, completion flag and at most 60 individually positioned toppings (`kind,u,v,angle,scale`). Reader caps input at 30,000 characters and whitelists bounded recognized values. No image/base64 data. Changes debounce and flush on contact end/pause/hide/leave. Interrupted serving returns to decoration; an interrupted bake waits for deliberate restart. Higher versions are protected, invalid data falls back safely, and failed writes keep play available. No other key is cleared or migrated. See [Bakery guide](kitty-bakery.md). |
| `kittyarcade-kitty-balloon-pop-v1` | JSON version 1: `popped` and `completed`, each an integer from 0 to 1,000,000. Optional friendly record only; Free Pop never requires storage. Reader caps input at 512 characters and whitelists counters. Changes debounce and flush on pause/hide/leave. Future schemas are protected; malformed/full/denied storage leaves play available. Active balloons/challenges stay in memory. See [Balloon Pop guide](kitty-balloon-pop.md). |
| `kittyarcade-kitty-car-wash-v1` | JSON version 1: known vehicle, stage 0–4, paint/wheels/decal IDs, completion flag, wash/result view, a 1,250-character hex coverage bitset, and up to three unique completed vehicle designs. Partial strokes and designs autosave with a debounce and flush on gesture end/page hide. Reader caps input at 6,000 characters and validates all fields. Invalid known data stays playable; higher versions are never overwritten automatically. Failed storage leaves play available. See [Car Wash guide](kitty-car-wash.md). |
| `kitty-racing` | JSON object: `cat`, `world`, `sound`, `skill`, `races`, `outfit`, `garage`. Preserve nested progress and upgrades. |
| `kittyarcade-favorites` | JSON array of game ID strings. The homepage preserves unknown IDs (including games added on other branches) when toggling a known favorite; no schema change or pruning occurs. Failed writes keep favorites usable for the current visit. |
| `kittyarcade-stickers` | JSON object keyed by sticker ID; earned records include timestamp/title. Preserve existing IDs and earned entries. |
| `kittyArcadeMuted` | `'1'` means muted, `'0'` means unmuted; absent defaults to sound enabled. |
| `kittyarcade-color-kitty-<template>` | PNG data URL for each colored page (`tabby`, `fluffy`, `curious`). |
| `kittyarcade-color-kitty-selected` | Selected template ID. |
| `kittyarcade-wheres-kitty-progress` | JSON array of three arrays of found kitty indexes, in scene order: forest, town, beach. |
| `kitty-dressup-outfit` | JSON object mapping clothing slots to item IDs. |
| `kittyCatch_best_goal` | Best completion time in seconds for the goal mode; lower is better. |
| `kittyCatch_best_timed` | Best fish count for timed mode; higher is better. |
| `kittyMemory_best_<pairs>` | Fewest moves for that pair count (4, 6, or 10). |
| `kittyFeed_best_wrongs`, `kittyFeed_best_time` | Paired best record: fewest wrong choices, then fastest time in seconds. |
| `kittyMaze_best_<size>` | Fewest steps for that maze size (`small`, `medium`, `large`). |
| `kittyClassic_<id>_best` | Legacy score key; also the current key for games without difficulty options. |
| `kittyClassic_<id>_best_<option>` | Best score for games with difficulty options. IDs include `yarn`, `pong`, `blocks`, `invaders`, `maze`, `parade`, and `claw`; use actual engine IDs/options from source. |
| `kittyarcade-kitty-tower-best-little` | Best floor height in Little Builder, stored as an integer string. |
| `kittyarcade-kitty-tower-best-challenge` | Best floor height in Tower Challenge, stored separately as an integer string. |
| `kittyarcade-kitty-builder-playground-v1` | One active playground: JSON with schema `version:1` and an `objects` array of `{id,type,x,y,flip}`. Design only; no simulated movement is saved. |

| `kittyarcade-kitty-builder-isometric-v1` | Independent isometric garden: current branch writer is JSON version 5, adding up to three player-placed `yarn` markers. The reader accepts versions 1/2/3/4/5; earlier layouts retain every coordinate and height, with only versions 1/2 receiving `z:0` in memory. `objects` contain safe `id`, `type`, integer `x`/`y`, quarter-turn `rot`, and integer base height `z` from 0 to 2; yarn alone may use 0 to 3 to stand on the highest roof. Saves are explicit. See [garden polish guide](kitty-builder-garden-polish.md). |
| `kittyarcade-kitty-builder-isometric-backup-v1` | Exact original version 1 JSON retained before an explicit upgrade save, only when this backup key is absent. Failed backup writes leave the primary record intact. New → Restore earlier garden loads a valid backup as an undoable edit. |
| `kittyarcade-kitty-builder-isometric-backup-v2` | Exact original version 2 JSON retained before its first explicit upgrade save, only when this backup key is absent. Backup failure preserves the primary record. New → Restore earlier expanded garden loads a valid backup as an undoable edit without writing the current save. |
| `kittyarcade-kitty-builder-isometric-backup-v3` | Exact original version 3 JSON retained before its first explicit version 4 save, only when this backup key is absent. Failed backup creation preserves the primary record. New → Restore earlier stairs garden loads an undoable edit without writing the current save. |
| `kittyarcade-kitty-builder-isometric-backup-v4` | Exact original version 4 JSON retained before its first explicit version 5 save, only when this backup key is absent. Failed backup creation preserves the primary record. New → Restore earlier playground loads an undoable edit without writing the current save. |
| `kittyClassic_pong_rally_<difficulty>` | Longest rally, separately for Easy and Hard. |
| `kittyClassic_yarn_level_<difficulty>` | Highest Yarn Breaker level reached, separately by difficulty. |

The shared Classic engine reads a legacy score as a fallback for `legacyOpt` (default `normal`) when that option's score is absent/zero. Preserve that fallback; do not silently reassign old scores to Easy. Kitty Claw uses this same engine/key family despite being in the children's collection.

Racing also uses the scoped Cache Storage name `kitty-racing-v5` through `kitty-racing/sw.js`. Its activation cleanup targets only `kitty-racing-` caches. This offline cache is separate from localStorage progress. Do not broaden its cleanup to unrelated caches or change its scope without explicit need and offline-update validation.

Before changing persistence, inspect the relevant reader and writer, seed realistic old data, exercise save/reload, and check unrelated keys remain intact. Document any new keys here. If migration is necessary, retain existing data and verify older saves; do not use global `localStorage.clear()`.

The ready-made Stairs tool expands its selected height into ordinary blocks/ramps in one undoable edit: two parts for one story, six for two, and twelve for three. No synthetic stair object or height setting is saved. The playground phase writes version 4 so previous version 3 builds protect new-toy gardens as future records. Loading versions 1/2/3 never writes storage; their exact version-specific backups are retained before an explicit upgrade save. The optional yarn hunt, toy animations, and queued destinations stay in memory. Starting, completing, or replaying never writes the garden or other progress. See [playground guide](kitty-builder-playground.md).

Kitty Tower accepts nonnegative integer bests up to 1,000,000; malformed, negative, nonfinite, or implausibly large values fall back to zero in memory. It saves improvements after each landing, so leaving mid-run retains a best. No migration or existing key changes are needed. Tower awards `tower-first`, `tower-ten`, and `tower-twenty-five` through the existing sticker catalog and storage format.

Kitty Builder autosaves committed edits after a short debounce, provides explicit Save, and flushes pending edits on page hide. The active design belongs to this browser/origin. There is no cross-device or cross-tab conflict-resolution promise. Undo/Redo is in-memory only and bounded to 40 edits. New asks before replacing the active design; undoing New restores it and autosaves the restoration.

Builder accepts only its six known piece types, finite bounded coordinates, boolean orientation and safe unique IDs. It caps input JSON at 65,536 characters and the world at 40 objects. Supported pieces are recovered independently of save ordering; malformed/overlapping/unsupported entries are left out with a notice. Unreadable data opens a usable example and is replaced only after subsequent editing or an explicit save/reset. A newer schema is protected from autosave; explicit Save asks before overwriting it. Denied/quota-limited storage leaves editing and play usable in memory. No other game keys are reset or migrated.

Builder adds builder-first-save (successful nonempty construction save) and builder-bouncy (actual kitty/trampoline interaction) to the existing sticker catalog and unchanged sticker record format. Challenge rewards are deferred with the challenge mode.

The garden-polish phase writes version 5 so older builds protect custom-yarn gardens as future records. Placed yarn uses the existing object fields and is nonphysical: it changes no path edges or collision volumes. Marker positions persist only on Save garden; found flags, hunt modes, camera state, and automatic opacity remain in memory. Loading any earlier version never writes storage. Explicit upgrade saves retain the exact version-specific backup first, and a failed backup leaves the primary unchanged. See [garden polish guide](kitty-builder-garden-polish.md).
