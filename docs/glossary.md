# Glossary

What each word means in this project. An entry defines a word; rules and limits live in the code or the docs it points to.

## Kinds of work
| Term | Meaning here | Where it lives |
| --- | --- | --- |
| Film | A video drawn by code from a brief | `skills/9k-motion/SKILL.md` |
| Montage | An edit of footage the creator recorded, not a film made from scratch | `skills/9k-montage/SKILL.md` |
| Take | One raw recording. A retake is a repeated sentence inside it | `skills/9k-montage/references/craft.md` |
| Trial reels | Three versions, A, B and C, of one short. They differ in structure, not only in style | `skills/9k-trial-reels/SKILL.md` |
| Cover | The 9:16 still image shown for a reel | `skills/9k-reel-cover/SKILL.md` |
| Gate | A point where the agent stops until the user approves | `skills/9k-trial-reels/SKILL.md` |

## Editing
| Term | Meaning here | Where it lives |
| --- | --- | --- |
| Source time, output time | A moment in the raw take, and the same moment after the cut. Cuts use source time; everything after uses output time | `skills/9k-montage/references/edit-spec.md` |
| Keep list | The ranges of the take that stay in the film, saved as `work/keep.json` in a project | `skills/9k-montage/scripts/cut.mjs` |
| Cut review | A HyperFrames project that shows only the cut, so the user can trim it | `skills/9k-trial-reels/scripts/cut-review.mjs` |
| `edit.json` | Every decision of a montage made with the scripted pipeline | `skills/9k-montage/references/edit-spec.md` |
| Overlay | Captions and graphics on a transparent layer over the footage | `skills/9k-montage/templates/lib/overlay.js` |
| Port | Turning a finished scripted montage into a HyperFrames project | `skills/9k-montage/scripts/port-hf.mjs` |
| Punch-in | A small zoom on a jump cut, so two neighboring shots are framed differently | `skills/9k-montage/references/craft.md` |
| B-roll | Pictures or screen recordings shown while the voice continues | `skills/9k-trial-reels/references/build.md` |
| Voiceover | The creator's own recorded voice after the cut, not a generated voice | `skills/9k-trial-reels/scripts/recut.mjs` |
| Archive | The editable project saved beside the source video as `<name>-9k/` | `skills/9k-montage/scripts/archive.sh` |

## Look
| Term | Meaning here | Where it lives |
| --- | --- | --- |
| Token | A named color, font, size or radius from the 9k design system | `skills/9k-motion/references/brand.md` |
| Nino | The 9k pixel mascot | [The 9k identity](identity.md) |
| Wordmark | The typed name that goes from Ismail9k to 9k | [The 9k identity](identity.md) |
| Glow | The one gradient the identity allows, always in the background | [The 9k identity](identity.md) |
| Green band | The full-width green theme with white text. The registry's `9k-band` block is a short strip in that green | [The 9k identity](identity.md), `registry/blocks/9k-band` |
| Hero | The relit photo layer of a cover, before the text is set | `skills/9k-reel-cover/scripts/make_hero.sh` |

## HyperFrames
| Term | Meaning here | Where it lives |
| --- | --- | --- |
| Block | A timed registry item with its own text and variables, such as captions | `registry/blocks` |
| Component | A registry item without its own timing, such as the tokens or the split layout | `registry/components` |
| Host | The element in a project's HTML that places a block and sets its values | [Registry README](../registry/README.md) |
| Studio | The HyperFrames editor in the browser, where the user changes a cut or a film | `skills/9k-montage/references/hyperframes.md` |
