---
name: 9k-montage
description: Use when a creator hands over a video of themselves to edit in the 9k house style (ismail9k / 9k) — "do the montage", "edit this video", "مونتاج", "cut this", "add captions / motion graphics / zooms / SFX to my video", "package my short" — whether it's raw takes or a rough cut, a 9:16 short or 16:9 long-form, or a lesson of the Vibe Coder course ("the course theme"). Use this instead of 9k-motion whenever existing talking-head footage is the input: it owns the editing judgment, and HyperFrames builds and renders what you see.
---

# 9k Montage

## Overview

You are the editor. A video goes in, and a finished 9k montage comes out: tightened cut, jump-cut punch-ins, word-by-word captions, 9k motion graphics on the right words, SFX. No end card, ever (he said so, Nov 2026): the film ends on his last word. His voice stays as recorded: no clean-up, at the source level. The pipeline is scripted. Your job is the judgment: what to cut, what the words really are, which graphic goes on which word, and an honest critique of your own frames.

**One gate only.** You ask the user nothing before the plan. Read the footage, decide, write `docs/plan.md`, and wait for "OK". After the OK, render, self-review, fix, and deliver without asking again.

Styling comes from 9k-motion (`references/brand.md` there: colors, type, springs). This skill does not run 9k-motion's questionnaire: a montage has its brief inside the footage.

## Where the files live (hard rule, Dec 2026)

The finished video and the editing project always stay beside the input video, from the first minute: `<name>-9k.mp4` and `<name>-9k/` in the same folder as `<name>.mov`. Never work in `~/films`, a temp folder or anywhere else and copy over later. If a project turns up elsewhere, move it beside its video.

## Which look

**A video for the Vibe Coder course** (a lesson, its intro, "the course theme", a source inside that course's folder): read `references/course-theme.md` before §1 and follow it wherever it differs from this file. It is light, 16:9, mostly Frame Break, and builds from its own template. Everything else gets the house style below.

## Engine: HyperFrames first, don't build it yourself

He decided (Nov 2026): new montages are built on **HyperFrames**, not on code you write. Don't write new graphic components, editors, renderers or audio tools. Use what HyperFrames ships:

| Need | Use |
|---|---|
| Graphics and captions over his footage, preview, render | `hyperframes` (the entry skill; it routes designed overlays on talking-head footage to `talking-head-recut`), `hyperframes-core`, `hyperframes-cli` |
| Any named visual (chart, terminal, counter, glitch, card…) | `hyperframes-registry` **before** composing one by hand |
| Motion | `hyperframes-animation`, in 9k springs and tokens (`../9k-motion/references/brand.md`) |
| He wants to edit it himself ("open in editor", "HyperFrames") | `bash scripts/studio.sh` ports the finished film into a HyperFrames Studio project in `studio/`, then `hyperframes-studio`. Port, gotchas, working beside him in Studio: `references/hyperframes.md` |
| SFX | `add-sfx` (Woven catalog, `woven-sfx` MCP: `sfx_search` → `sfx_pull`), or `media-use` |
| Mix, ducking, effects on a track | `hyperframes-audio` |

This skill still owns the judgment: read the footage (§1), cut on measured silence (`ingest.mjs` + `cut.mjs` can still prepare the tightened, 10-bit footage), fix the transcript, pick one graphic per sentence, set the face line, the plan gate, the critique rubric, 9k tokens only, and delivery + archive next to the source. When a 9k component (stack, tracker, stamp, cta…) has no registry block, compose it as a HyperFrames scene in 9k tokens, and tell him which ones you had to compose.

The scripted pipeline below (`edit.json` → `overlay.js` → `compose.mjs`, `editor.mjs`) stays for **re-edits of projects made with it**: a `<name>-9k/` folder with an `edit.json`. Fix bugs in it, but don't grow it with new features.

## Workflow

1. **Scaffold:** if `<name>-9k/` already sits next to the video, this is a re-edit: work in that folder (its README has the rebuild commands) and skip to the step the request touches. Otherwise `bash <skill>/scripts/new-montage.sh "<video>" [project-dir]` (`<skill>` is this skill's base directory) creates the project beside the video, as `<name>-9k/`. Then `cd` into it. It links sounds and images found next to the video into `assets/`. In the source folder, write only `<name>-9k/` and the delivered `<name>-9k.mp4`. In a Git repo, check that footage, renders and `node_modules` are ignored.
2. **Ingest:** `node scripts/ingest.mjs` (add `--lang ar` for Arabic). Read `work/transcript.md` and `work/ingest.json`, and **look at** `work/contact.png`. Follow `references/craft.md` §1: face box, burned-in text, inserts already in the source, framing.
3. **Cut:** write `edit.json` → `cut` (drops for retakes and flubs on raw takes; just tightening on rough cuts) and `tail: 0` (no end card, ever), then run `node scripts/cut.mjs`. From here on, every time is OUTPUT time from `work/transcript.cut.md`.
4. **Transcript:** run `node lib/captions.mjs`, fix every misheard word in `captions.fixes`, and set `keywords`. Repeat until every chunk reads right (craft §3).
5. **Design the edit:** fill in `camera`, `graphics` (never an `endcard`) and `audio`. Schema: `references/edit-spec.md`. Choices: craft §4–6. Work sentence by sentence: one graphic per idea, held for the sentence and built on his words. Then run `bash scripts/review.sh` for overlay-over-footage stills every 2 s, read the coverage line it prints, look at the stills, and fix every bare stretch and anything obvious.
6. **Plan → GATE:** fill in `docs/plan.md` with source facts, cut summary, transcript fixes, and the beat table (time · words · caption accent · graphic · camera · sound). Show it, together with `out/contact.png`. **Wait for OK.** Apply any notes, then continue without asking again.
7. **Render:** `node scripts/render-overlay.mjs`, then `node scripts/compose.mjs`.
8. **Critique loop:** run `bash scripts/review.sh out/final-1080x1920.mp4 <climax-t>`. Open contact, phone and strip, score them with the rubric in craft §7, fix the 3 worst problems, and re-render. Do at least 2 rounds. Log each round in `docs/review_log.md`.
9. **Deliver:** copy the final next to the source as `<name>-9k.mp4`, then run `bash scripts/archive.sh`: the project is already beside the source, so it refreshes the relative source path and the README (run from an older project elsewhere, it copies the project there). Always, on every delivery and every later re-render, so he can change the film months later. Never overwrite the source, and never overwrite a delivered version: a later version goes beside it as `<name>-9k-v2.mp4`. Report both paths, duration (before → after), LUFS, what you fixed in critique, and one line on what you'd improve next.

## Quick reference

| Need | Where |
|---|---|
| Every edit.json key, all 22 graphic types | `references/edit-spec.md` |
| Cut rules, whisper fixes, graphic choice and placement, sound, review rubric | `references/craft.md` |
| 9k colors, type, springs, Nino, wordmark | `<skill>/../9k-motion/references/brand.md` |
| Open it in HyperFrames Studio | `bash scripts/studio.sh` → `cd studio && npx hyperframes@0.9.23 check` → `snapshot --against ../out/final-1080x1920.mp4` → `preview --background` (`references/hyperframes.md`) |
| A picture scene instead of a text card | `templates/hf-scenes/load-crowd.html` (crowd → server → overload), registry blocks via `npx hyperframes catalog --json` |
| Frame Break ("pop-out", head out of a small box, diagrams above) | `templates/hf-scenes/frame-break.html`; when: craft §4, how: `references/hyperframes.md` §3 |
| The course theme: light 16:9, Frame Break + diagrams | `references/course-theme.md`, `templates/course-theme/` |
| Hand him the old canvas editor (re-edits of canvas projects only) | `node scripts/editor.mjs` → http://localhost:5174: preview with camera zoom, draggable timeline, graphic / caption / camera panels, Render and Deliver. Writes edit.json directly |
| Live preview of overlay over footage | open `overlay.html` in Chrome (scrub the video) |
| Quick preview of one range | `node scripts/compose.mjs --from 15 --to 25 --half` |
| Labelled frames from any video | `node lib/sheet.mjs <video> out.png --every 1` |
| Real SFX instead of the synth | `audio.sfx.pack` in edit.json, with files pulled through `add-sfx` (Woven) into `assets/sfx/` (craft §6) |
| Is the source HDR? | `ffprobe -v error -select_streams v:0 -show_entries stream=color_transfer -of default=nw=1:nk=1 <video>` → `arib-std-b67` (HLG) or `smpte2084` (PQ) |

Timing: on Apple Silicon, ingest takes ~20 s and cut ~60 s per 100 s of 4K. Overlay takes ~6 s, and compose ~50 s.

## Red flags: stop

| Thought | Reality |
|---|---|
| "Let me run the 9k-motion questionnaire / ask about music, captions, CTA first" | No questions before the plan. Defaults and the evidence in the footage decide, and the plan gate is where he corrects you |
| "A 4 s gap in the words means a pause I can cut" | Whisper skips speech. Cuts come from measured silence (`cut.mjs` does this). Read the `⚠` lines |
| "The transcript is close enough" | Every misheard tech name ends up on screen in orange. Fix every chunk |
| "I'll put captions where they always go" | Burned-in text and source photos are already on screen there. Hide those ranges, or cover them |
| "Graphics at the top look clean" | His face is at the top. Use the band below the chin |
| "More graphics = more motion" | One graphic plus the caption at a time, one band, one title and one panel per film |
| "A 2 s pop on the keyword is enough" | The graphic holds for the sentence and builds on his words. Bare face for 5 s reads as unfinished: read the coverage line |
| "Same box, same corner, it's consistent" | It's flat. Alternate sides and change layout: column, lower third, title, split panel, band |
| "I'll build captions by hand in a canvas scene" | `captions.mjs` + `overlay.js` already do RTL/LTR runs, proclitic splits and keyword pills |
| "I'll work in ~/films and copy it over at the end" | The project and the final always live beside the input video. No `<name>-9k/` folder there means you started in the wrong place |
| "I rendered it, so it's done" | It isn't done until you've looked at the review sheets for 2 rounds |
| "Sample the logo's colours / use Inter" | 9k tokens only. Logos are monochrome by default (`iconColor: 'brand'` only if he asks) |
| "A text card / typed line is enough for this beat" | He asked for more visuals instead of text (Nov 2026). Tell the beat as a small picture scene; text only where the words are the payoff (craft §4) |
| "I'll re-run port-hf.mjs to apply my fix" | After the first Studio edit the HTML is the source: re-running overwrites his work. Edit the HTML by hand |
| "That scene vanished, I'll restore it" | A host missing after he used Studio is probably his deletion. Check `studio/.hyperframes/backup/`, then ask |
| "I'll write a component / an editor / a mixer for this" | He said don't build it yourself. HyperFrames registry, Studio and audio first (see Engine) |
| "It's an iPhone clip, 8-bit H.264 is fine" | iPhone footage is HDR (HLG + Dolby Vision). 8-bit bands and dulls it, and he notices. Stay 10-bit HLG end to end (craft §1) |
| "I'll add echo / phone filter on his voice for flavour" | He turned voice effects down. His voice stays as recorded unless he asks for an effect |

## Common mistakes

| Mistake | Fix |
|---|---|
| Planning graphics in source time, then cutting | Cut first. Plan from `transcript.cut.md` |
| A graphic lands before or after its word | Use the word's `s` from `work/words.cut.json` |
| Latin label overflowing a panel in an RTL film | Components fit labels automatically. Shorten the label if it still overflows |
| The burned-in hook line peeks out under the new hook | `hook.cover` = the exact rect, padded by 1–2 % |
| Synth music under his voice | No music unless a track is supplied, and then ducked |
| Cleaning or normalizing his voice | The voice is always the original: no denoise, high-pass or compression, at the source level. `voice.clean` and a numeric `lufs` only when he asks |
| 16:9 graphics centred on his chest | Give them a side column, `side: "start"` / `"end"`, alternating (craft §4) |
| A card open and empty, waiting for its line | Open it ≤ 1 s before `at`, or give the wait to another graphic |
| Editing edit.json and re-running only compose | Check the re-run table in edit-spec.md (captions/graphics need `render-overlay.mjs`) |
| `eq=saturation=1.05` to add colour | In ffmpeg 8 it *lowers* chroma, and `eq` drops 10-bit to 8. `compose.mjs` uses `hue=s` for saturation; never add `eq` back on HDR |
| Judging HDR colour from the review stills | The stills show the raw HLG signal and look flat and grey. Compare numbers (`signalstats` SATAVG / YAVG on the same frame of source and output), or watch on an HDR screen |
| Re-rendering after he edited in the editor and losing his moves | His drags are `dx` / `dy` in edit.json. Render from edit.json as it is; never regenerate graphics over his offsets |
| Editing files while Studio is open, then letting him keep editing | Studio saves its stale copy over yours. Reload the Studio tab after every file change; diff `index.html` before acting |
| He stretched a scene in Studio and it now cuts off | Studio wrote timing onto the scene's inner root: remove it so the scene reads its length from the host, then check the new tail against the captions |
| SFX as loud as the voice | Hits sit 8–14 dB under the voice, the climax ~6 dB under. Measure them (craft §6), don't guess from the sample's default volume |
