# Course theme (light, 16:9)

The look for every video of the Vibe Coder course (ما لا يسع الـ Vibe Coder جهله): its lessons, its intro, anything he calls "the course theme". He approved it on the course intro and locked the light version (Dec 2026).

In one line: the full face makes a point, **Frame Break** explains it. He shrinks into a small window on the right with his head and shoulders out of its top edge (never the chair, Dec 2026), and a flat outlined diagram builds on a light page to the left, one part per spoken word.

`templates/course-theme/theme.mjs` holds the colours, fonts, measurements and drawings. Take values from it, never from memory.

## What it changes in this skill

| | House style | Course theme |
|---|---|---|
| Frame | 9:16, dark | 1920x1080, light |
| Frame Break | Twice a film at most | About 70% of the film |
| Captions | Word by word, orange accent | Two short lines, black then green |
| Sound | SFX pack | His voice, plus sounds on the section transitions only. No music |
| Graphics come from | `edit.json` → `graphics`, registry | `course/film.mjs` |
| Preview and render | `studio.sh`, `render-overlay.mjs`, `compose.mjs` | `course/course.sh` |

Everything else in SKILL.md still holds: read the footage, cut on measured silence, fix the transcript, the plan gate, two critique rounds, untouched voice, no end card, deliver and archive next to the source.

## Build

From the montage root, after `ingest.mjs`:

1. In `edit.json` set `"format": {"w": 1920, "h": 1080, "fps": 30}`, then the cut, then `node scripts/cut.mjs`. `captions`, `camera`, `graphics` and `audio` in that file are not used.
2. `[ -d course ] || cp -R <skill>/templates/course-theme course`, and replace the text of the project's `CLAUDE.md` (it describes the dark 9:16 pipeline) with one line: "Course theme project: follow `<skill>/references/course-theme.md`."
3. `bash course/course.sh stage`. It transcribes the cut and prepares the footage. Run it again after every new cut.
4. Plan → gate, with `work/contact.png` (there is no overlay sheet). The beat table for this theme: time · words · layout (full face or Frame Break) · caption lines 1 and 2 · what the diagram shows. After the OK, replace the example in `course/film.mjs`; its comments explain each field.
5. `bash course/course.sh cutout` in the background, once the `scenes` times in `film.mjs` are settled. It cuts him out with BiRefNet (`course/birefnet.py`, needs `uv`), only in the Frame Breaks: full face shows the plain footage, so those frames are skipped. It is the slowest step, about 1 s a frame, so around 45 minutes for a minute and a half of Frame Break.
   - Run one at a time: two fill his Mac's 48 GB and are no faster together.
   - If it stops, or the times of a Frame Break change, run it again: it only does the frames it doesn't have yet. `build` refuses a Frame Break that has no cutout.
   - It keeps `work/matte.gray` (2 MB for each frame it did) for that. Delete the file once he approves the video.
6. `bash course/course.sh build`, then look: `cd studio && node ~/.claude/skills/hyperframes/scripts/plugin-cli.mjs snapshot --at 2,20.3,24 --no-end`. Take one still per caption, plus the start and end of every shrink.
7. `bash course/course.sh render` → `out/final-1920x1080.mp4`.
8. `bash course/course.sh finish` → `out/lesson.mp4`, with the opener and the section transitions (below). Critique that file as in craft §7, then deliver it. A lesson is delivered as `cN-lNN.mp4` beside its source, such as `c1-l01.mp4`.

Times in `film.mjs` are seconds of the cut. Read them from `work/words.film.txt`, not `words.cut.json` or `transcript.cut.md`, which drift around cuts. Its spelling still has mishearings: compare it with the script, and ask him at the gate about any name or number you can't confirm. If the cut changes, every later time moves.

`studio/index.html` and `studio/compositions/` are generated, and a build overwrites them. If he edited them in Studio, ask before building.

## Full face or Frame Break

| | Full face | Frame Break |
|---|---|---|
| For | Hook, joke, strong claim, opinion, question to the viewer, call to action | Definition, comparison, process, list, number, example |
| Length | 1 to 6 s | 4 to 13 s |
| Words | White card below the chin | Top right, above his head |
| Picture | At most one small picture rising from behind the card | Fills the left side |

Never stay in one layout for more than about 13 s.

**Several short points in a row** (three quick questions, a list) are one Frame Break, not one each: keep one drawing on the page, and on the next point fade the rest out in 0.2 s as the new parts come in.

## Section transitions

Every lesson moves into المشكلة and into الحل with the same 1.4 s full-screen sweep (he asked for it, Dec 2026). It replaces the small tabs that used to sit on the caption card.

| `kind` | Look | Sounds |
|---|---|---|
| `problem` | Amber band, then orange. Black "المشكلة", white "!" | Whoosh in, impact on the "!", softer whoosh out |
| `solution` | Mint band, then green. White "الحل", white tick | Whoosh in, click on the tick, softer whoosh out |

- In `film.mjs`: `export const sections = [{ kind: 'problem', at: 25.8 }, { kind: 'solution', at: 78.23 }];`. `at` is a quiet gap just before the part's first word: read the level of `work/cut16k.wav` around it, because the word times are not exact enough.
- He must be at full face on both sides of `at`. End the caption before it at `at`, and start the next one at least 0.03 s after it, or it shows through the sweep.
- The transition adds 1.4 s to the finished video only. Times in `film.mjs` stay in seconds of the cut.
- `assets/sfx/` needs `whoosh.mp3`, `impact.mp3`, `click.mp3` and `CREDITS.md`. Copy them from the course repo, `c1-prepare/c1-l01-start-here/c1-l01-input-9k/assets/sfx/`. They are Pixabay files the opener already uses, so there is nothing to shortlist. Never commit them to this skill's repo: it is public, and the license forbids sharing them on their own.
- `assets/opener.mp4` is the lesson opener: a copy of `__intro/lesson-intro/out/lesson-intro.mp4`. `finish` plays it 6 dB down, at the level of his voice. Without the file, the video starts at his first word.

## Captions

- Two short lines: line 1 sets up, line 2 pays off. Shorten what he said, never change its meaning.
- One caption every 2 to 3 s. Tech words stay in English. الكود, never الشيفرة.
- Above his head, a caption starts 0.5 s after the shrink starts and ends 0.4 s before full face is back. A card ends when the shrink starts.
- `card joke` turns line 2 orange, for a punchline. `card title` is the course title, once per film.

## Diagrams

- One idea per page. A picture before a text box; labels are one to three words. A label may name one key word of the caption, never the sentence.
- Every part appears on the word that names it. Fade a finished part to 38% when the next one starts.
- Something must already be on the page when the shrink begins, or he shrinks onto nothing. Put part of it left of x 500: halfway through the shrink he still covers everything to the right.
- Flat fills, 5 px outline (`class="o"`), dotted connections (`class="dot"`). No gradients, soft shadows, 3D, bounces, flashes or glitches.
- Green means right. Orange means look here: one orange fill at a time (small orange details inside the drawings don't count). Text on orange is black. Text on green is white, and so are icons on either colour.
- Show real amounts: "170 apps" is 170 drawn locks. A real claim shows its source in a small white label for as long as it is on screen.

The same things are always drawn the same way, from `theme.mjs`:

| Meaning | Drawing |
|---|---|
| The learner's app; on their own device | `app(prefix)`; `laptop(app(prefix))` |
| A user (green is "you") | `person` |
| An attacker | `thief` |
| The AI | `ninoAt` |
| Data protection: closed is safe | `padlock` |
| A question the film opens and later answers | `qTile(id, TILES[i], 'clock' \| 'lock' \| 'bill')`, a row at y 864 to 968, first question on the right. To answer it, hide `#id-q` and pop `#id-ok` |
| Also there | `pill` (label), `cursor`, `tick`, `clock`, `moon`, `bill`, `miniApp`, `lessonFan` |

A new recurring thing goes into `course/theme.mjs`, and into the skill's copy so later lessons draw it the same way.

## New framing

The window numbers fit the intro's camera position. For any other, export `fb` in `film.mjs`. `l`, `t`, `w`, `h` are the part of the 1920x1080 footage that stays in the window: `t` sits at his neck, and `l` and `w` take in his shoulders and chair. `origin` is the centre of his face, for the pushes. Then `x` and `y` place the window: keep its right edge at 1840, its bottom edge at 1000, and his hair below the captions (about y 260).

## When it looks wrong

| You see | Do |
|---|---|
| Smudges or bits of chair beside his ear or shoulder | They match the empty background, so `clean` in `course/birefnet.py` removes them. If some stay, the camera moved or that spot was never seen empty. Slivers of headrest touching his temple or ear can also stay and flicker. Don't make `clean` stricter for them: that bit into his hair in another lesson. Trim them from the finished `head.webm` with a small script for that recording, by colour (his hair is redder than the headrest), and check the biggest frame-to-frame jumps by eye. |
| A raised hand vanishes above the window | `clean` dropped it as a loose piece: lower the 800 px or the 22 colour distance in its `keep` line |
| `content_overlap` on text you covered on purpose | `data-layout-allow-overlap` on that text |
| Contrast or small-text warnings for pale captions and form labels | Expected: words start pale by design. Errors are not expected |
