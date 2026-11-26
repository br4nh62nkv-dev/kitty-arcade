# Kitty Builder: pictured starters and My gardens

New builders now begin with the small playground: short steps, a slide and a trampoline. The camera frames that little creation so children can see what to try. The full 12-by-12 garden remains available; Fit brings the whole garden back. Existing saved gardens and recovered edits load exactly as before. New garden shows actual rendered pictures of the playground, a flower trail, a little bridge, the existing stairs starter and the full three-story example.

## Play and keep creations

**My gardens** opens three named picture spaces: Sunshine, Blossom and Starlight. The picture at the top shows the garden currently being built. Save here or the large empty picture keeps an independent copy in a chosen space. Tapping a saved picture or choosing Open garden brings that creation into the editor as an undoable change; it preserves the everyday saved garden. The existing Save garden button still keeps the everyday garden.

Replacing an occupied picture asks first and retains its exact prior layout as **Open earlier copy**. Saving the same layout again keeps that earlier copy. The other picture spaces are preserved. Opening an earlier copy also works as an undoable edit, without replacing any album picture. Creations contain only ordinary existing pieces; there are no image blobs or simulated positions in storage.

The flower trail is a ground-level starter with two reachable player-placed yarn balls. The little bridge gives a short ramp-and-bridge route across the garden. Original stairs and three-story examples remain available with their original geometry. All five pictures are drawn from the real layouts through the existing renderer, so the artwork matches what opens.

Block tops have inset painted edges, small fasteners and a story-dot band; ramps have subtle wood grain. These details leave hit faces, support rules, walkable heights and physics unchanged. Story selection has a clearer pressed state and announces when higher pieces are faded. Existing camera controls, automatic fading near Pip, yarn hunts, slides, bounces, Undo/Redo and the separate original Builder remain available.

## Saved-data preservation

The existing primary key `kittyarcade-kitty-builder-isometric-v1` remains schema version 5. All four exact version-specific backups and the existing recovery envelope retain their contracts. Album activity never migrates or replaces those records. Opening a picture is a committed, undoable editor change and therefore participates in normal recovery; merely opening the album, previewing starter cards, or saving an extra copy creates no recovery or primary save.

The independent album key is `kittyarcade-kitty-builder-gardens-v1`: a JSON version 1 envelope with exactly three entries. Each entry is null or `{garden,previous}`, where `garden` is the exact serialized layout string and `previous` is null or the exact preceding layout string. The reader supports all existing layout versions 1–5 without rewriting their strings. Saved pictures and earlier copies retain whitespace and all original serialized bytes. Names and rendered thumbnails are not stored.

Future, malformed, oversized or unreadable albums are protected from writes and leave ordinary building/play available. Unknown nested garden schemas protect the album as well. The input/output bound is 120,000 characters. Each save rereads current storage: another tab’s changes to other spaces are merged, while a change to the picture being replaced asks the player to inspect it again. A future album that appears during confirmation also remains protected. Quota/denied writes preserve the earlier record and show a short status.

See the [saved-data contracts](saved-data.md). Other games’ creations, artwork, records, favorites and earned stickers are not changed.

## Performance and input

There are no new runtime packages, fonts, image downloads or build step. Starter and album pictures render once when opened, with the existing bounded bitmap and no animated thumbnail loop. The album contains at most six layout strings: a current and earlier copy for each space. The main game retains bounded fixed-step simulation, the 30fps play renderer and its bounded fragment cache.

Touch, mouse and keyboard use native buttons and dialogs with large targets and visible focus. The album has a sticky close/header region; the starter chooser retains Keep building. Modal scrolling stays inside the dialog. Editing and album controls remain hidden during Play, and unconfirmed piece previews cannot be saved as finished copies.

## Local review

```sh
python3 -m http.server 8770 --bind 127.0.0.1 --directory deploy
```

Open http://127.0.0.1:8770/kitty-builder-isometric/. Try each pictured starter, save three different creations, replace one, cancel a replacement, open an earlier copy and Undo it, then reload. Compare the normal Save garden with extra album copies. A separate profile with existing version 1–4 gardens verifies exact backup preservation during an explicit upgrade save.

```sh
node tools/test_builder_gardens_model.cjs
node tools/test_builder_iso_model.cjs
python tools/run_tests.py builder_gardens builder_release arcade_progress
```

The full maintained Builder suite can be run in each engine separately to keep its real-time journeys within the existing per-suite budget:

```sh
KITTY_ISO_ENGINE=chromium python tools/run_tests.py builder_iso
KITTY_ISO_ENGINE=webkit python tools/run_tests.py builder_iso
```

Model checks cover independent copies, exact legacy bytes, cancellation/conflict decisions, protected future data, bounded storage, valid starters and reachable yarn. Browser checks exercise eight phone/tablet/desktop sizes, all five pictured choices, native save/open/replace/cancel controls, earlier-copy Undo, recovery reload, exact primary/backup preservation, unknown game records, other tabs, and denied/quota/future storage. Existing advanced tests explicitly choose their three-story or bridge fixture from New garden now that fresh visits start with the playground; their assertions remain intact.

## Screenshots and checks

![Three independently saved gardens](kitty-builder-garden-library-screenshots/desktop-album.webp)

![The pictured starter chooser](kitty-builder-garden-library-screenshots/desktop-starters.webp)

<img src="kitty-builder-garden-library-screenshots/phone-playground.webp" width="240" alt="The small playground framed on a phone"> <img src="kitty-builder-garden-library-screenshots/phone-album.webp" width="240" alt="Extra saved garden pictures on a phone"> <img src="kitty-builder-garden-library-screenshots/phone-flower-hunt.webp" width="240" alt="Pip exploring a flower trail with editing controls hidden">

![Three stories with painted edges and story dots](kitty-builder-garden-library-screenshots/desktop-stories.webp)

| Check | Passed |
| --- | --- |
| Garden album model | 17/17 |
| Existing construction/physics model | 79/79 |
| New starter/album browser checks | 262/262 |
| Complete maintained Builder suite, Chromium | 981/981 |
| Complete maintained Builder suite, WebKit | 981/981 |
| Homepage and original-version navigation | 88/88 |
| Controls and saved-garden recovery | 184/184 |
| Site input guards | 110/110 |

Both complete legacy runs include every maintained phase. New album checks cover eight sizes, including 320px portrait; legacy checks additionally cover tablet landscape. Final checks include actual touch on saved pictures, the large empty-picture save control, and rapid dialog transitions. The [validation record](kitty-builder-garden-library-validation.json) records runtime hashes and scope. The construction model and every runtime file outside the isometric Builder remain byte-identical to the base main. Physical iPhone/iPad Safari, sound playback and child playtesting remain additional checks. The user approved production publication on 26 November 2026. This guide records the reviewed implementation; production verification is recorded separately.

The later Builder phase can build on these reliable saves with a second kitty and cooperative toys.
