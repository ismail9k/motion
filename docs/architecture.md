# Architecture

A set of four agent skills, plus a small registry of video blocks, that turn a brief or raw footage into finished 9k videos and covers. Reasons are in [decisions](decisions.md).

## Overview
Nothing here runs as a service. A coding agent loads one skill, copies its scripts and templates into a project folder on the user's machine, and works there. Video is code: an HTML page draws any moment of the film, a headless browser captures it, and `ffmpeg` encodes it. Projects, footage and renders never belong in this repository.

There are two ways to draw a film. `9k-motion` uses its own canvas engine, where `window.seek(t)` paints the frame at time `t`. New montages and trial reels are built on HyperFrames, an HTML video framework. `9k-montage` also keeps an older scripted pipeline, driven by `edit.json`, for films already made with it.

## Main parts
| Part | What it does | Where it lives |
| --- | --- | --- |
| `9k-motion` | Makes a motion film from a brief | `skills/9k-motion` |
| `9k-montage` | Edits footage of the creator: cut, captions, graphics, sound | `skills/9k-montage` |
| `9k-trial-reels` | Turns one take into three versions of a short, then a cover | `skills/9k-trial-reels` |
| `9k-reel-cover` | Makes a 9:16 cover from one real frame and typeset text | `skills/9k-reel-cover` |
| Canvas engine | Draws, captures and mixes a film | `skills/9k-motion/templates` |
| Brand code | The 9k colors, fonts, wordmark and mascot, as code and as rules | `skills/9k-motion/templates/lib/brand.js`, `skills/9k-motion/references/brand.md` |
| Registry | HyperFrames blocks and components in the 9k style | `registry/` |
| Plugin manifest | Names the Claude Code plugin, `motion` | `.claude-plugin/plugin.json` |

**What depends on what.** `9k-montage` copies its engine and brand files from `9k-motion`. `9k-trial-reels` uses `9k-montage` for the cut, `9k-reel-cover` for the cover, and the registry for its blocks. `9k-reel-cover` works alone.

**The registry is generated.** `registry/build.mjs` writes `registry/blocks/`, `registry/components/`, `registry/registry.json` and the [registry README](../registry/README.md) from `registry/src/`. Change the source, not the output.

## How data moves
**A motion film.** `skills/9k-motion/scripts/new-film.sh` creates the project. The questionnaire's answers become `docs/brief.md`, then a shot list the user approves. `index.html` draws the film, `render.mjs` captures it, `lib/audio.mjs` makes the sound, and `scripts/mux.sh` joins them.

**Three trial reels.** `skills/9k-montage/scripts/new-montage.sh` creates the project beside the source video. `ingest.mjs` transcribes the take and `cut.mjs` writes the kept ranges to `work/keep.json`. `cut-review.mjs` shows the cut in HyperFrames Studio, and `read-cut.mjs` and `recut.mjs` read the user's changes back and rebuild the voiceover. The project's `hf/build.mjs` writes versions A, B and C. `vocheck.py` checks that each render plays the approved voiceover, and `deliver.sh` copies the finals next to the source.

**What must never be lost:** the source footage, which the skills only read, and edits the user made in HyperFrames Studio. After a montage is ported to Studio, its HTML is the source: running `port-hf.mjs` again overwrites it. `skills/9k-montage/scripts/archive.sh` saves the editable montage next to the source video.

## Outside services
| Service | Used for | Configured in |
| --- | --- | --- |
| HyperFrames, through `npx` | Studio, checks and renders for new montages and trial reels | `skills/9k-montage/scripts/studio.sh`, and each project's `package.json` |
| Playwright and Chromium | Captures frames for the canvas engine | Installed in each project by `new-film.sh` and `new-montage.sh` |
| `ffmpeg` and `ffprobe` | Every cut, encode and mix | On the `PATH` |
| whisper.cpp | Transcribes footage for `9k-montage`. Runs locally | Model in `~/.cache/hyperframes/whisper/models/` |
| Codex CLI | Relights the cover's photo with image generation. The frame is sent to Codex | `skills/9k-reel-cover/scripts/make_hero.sh` |
| npm | Playwright, the IBM Plex fonts and tool icons | `new-film.sh`, `new-montage.sh`, `setup-fonts.sh` |
| [design.the9klabs.com](https://design.the9klabs.com) | Source of the 9k design tokens. Copied by hand, not read when a film is made | `skills/9k-motion/references/brand.md` |
| ElevenLabs | Optional generated voice for a motion film | `ELEVENLABS_API_KEY`, in the film project |
