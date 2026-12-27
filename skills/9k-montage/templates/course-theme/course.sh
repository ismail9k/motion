#!/usr/bin/env bash
# The course theme build. Run from the montage root, after scripts/cut.mjs:
#   bash course/course.sh stage    word times of the cut (work/words.film.txt), then footage, fonts and the head cutout into
#                                  studio/ (slow; again after every new cut)
#   bash course/course.sh build    film.mjs -> studio/, then the HyperFrames check
#   bash course/course.sh render   build + out/final-1920x1080.mp4
#   bash course/course.sh finish   opener + section transitions with their sounds -> out/lesson.mp4
set -euo pipefail
[ -f edit.json ] && [ -d course ] || { echo "run from the montage root"; exit 1; }
HF="$HOME/.claude/skills/hyperframes/scripts/plugin-cli.mjs"
case "${1:-}" in
stage)
  [ -f work/cut.mov ] || { echo "no work/cut.mov: run node scripts/cut.mjs first"; exit 1; }
  node -e 'const f=require("./edit.json").format??{};if(f.w!==1920||f.h!==1080){console.error("edit.json format must be 1920x1080 before the cut");process.exit(1)}'
  case "$(ffprobe -v error -select_streams v:0 -show_entries stream=color_transfer -of default=nw=1:nk=1 work/cut.mov)" in
    arib-std-b67|smpte2084) echo "the cut is HDR: this theme is 8-bit BT.709 and would look flat. Tone-map the source first"; exit 1 ;; esac
  # The cut is transcribed again: words.cut.json is remapped from the source and drifts around cuts.
  M=""; for m in large-v3-turbo large-v3 medium; do f="$HOME/.cache/hyperframes/whisper/models/ggml-$m.bin"; [ -f "$f" ] && { M="$f"; break; }; done
  [ -n "$M" ] || { echo "no whisper model: run node scripts/ingest.mjs, it says how to get one"; exit 1; }
  ffmpeg -y -v error -i work/cut.mov -vn -ac 1 -ar 16000 work/cut16k.wav
  whisper-cli -m "$M" -l ar -np -ml 1 -sow -oj -of work/film work/cut16k.wav >/dev/null 2>&1
  node -e 'const fs=require("fs"),r=JSON.parse(fs.readFileSync("work/film.json","utf8")).transcription.map(x=>({w:x.text.trim(),s:x.offsets.from/1000,e:x.offsets.to/1000})).filter(x=>x.w);
    if(!r.length)throw Error("whisper heard nothing in the cut");fs.writeFileSync("work/words.film.json",JSON.stringify(r));fs.writeFileSync("work/words.film.txt",r.map(x=>x.s.toFixed(2)+" "+x.w).join("\n")+"\n");console.log(r.length+" words -> work/words.film.txt")'
  [ -f studio/hyperframes.json ] || node "$HF" init studio --example=blank --resolution=landscape --non-interactive --skip-skills
  mkdir -p studio/assets/fonts studio/compositions out
  for f in mono/files/ibm-plex-mono-latin-700 sans/files/ibm-plex-sans-latin-600 sans/files/ibm-plex-sans-latin-700 sans-arabic/files/ibm-plex-sans-arabic-arabic-600 sans-arabic/files/ibm-plex-sans-arabic-arabic-700; do
    cp "node_modules/@fontsource/ibm-plex-$f-normal.woff2" studio/assets/fonts/; done
  ffmpeg -y -v error -i work/cut.mov -vf "scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,format=yuv420p" -r 30 \
    -c:v libx264 -crf 14 -preset veryfast -g 30 -c:a aac -b:a 256k -movflags +faststart studio/assets/footage.mp4
  rm -f work/matte.gray   # 2 MB a frame; the matte takes about 1 s a frame
  uv run --no-project course/birefnet.py matte studio/assets/footage.mp4 work/matte.gray
  uv run --no-project course/birefnet.py clean studio/assets/footage.mp4 work/matte.gray studio/assets/head.webm 700
  rm work/matte.gray ;;
build|render)
  [ -f studio/assets/head.webm ] || { echo "no head cutout: run bash course/course.sh stage first"; exit 1; }
  node course/build.mjs light
  (cd studio && node "$HF" check --at "$(cat ../work/check-at.txt)")
  [ "$1" = build ] || (cd studio && PRODUCER_BROWSER_GPU_MODE=hardware node "$HF" render -o ../out/final-1920x1080.mp4 --quality high) ;;
finish) node course/finish.mjs ;;
*) sed -n 2,7p "$0"; exit 1 ;;
esac
