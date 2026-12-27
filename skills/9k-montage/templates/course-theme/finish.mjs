// out/final-1920x1080.mp4 -> out/lesson.mp4: the lesson opener in front (assets/opener.mp4, if there is one) and a full-screen
// transition into each section (`sections` in film.mjs). The voice is only split in quiet gaps, never changed.
import { execFileSync } from 'node:child_process';
import { existsSync as has, mkdirSync, readFileSync, writeFileSync, copyFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import * as config from './film.mjs';

const HF = `${homedir()}/.claude/skills/hyperframes/scripts/plugin-cli.mjs`, FILM = 'out/final-1920x1080.mp4', LEN = 1.4, sections = config.sections ?? [];
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
for (const f of [FILM, ...(sections.length ? ['whoosh', 'impact', 'click'].map((s) => `assets/sfx/${s}.mp3`) : [])]) if (!has(f)) throw Error(`missing ${f}`);
const cuts = sections.map((s) => ({ ...s, f: Math.round(s.at * 30) }));

for (const { kind, f } of cuts) {
  const dir = `work/bridge-${kind}`, out = `${dir}.mp4`;
  if (has(out) && [FILM, 'course/bridge.html', 'course/film.mjs'].every((x) => statSync(x).mtimeMs < statSync(out).mtimeMs)) continue;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/index.html`, readFileSync('course/bridge.html', 'utf8').replace('__KIND__', kind));
  copyFileSync('studio/assets/fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2', `${dir}/font.woff2`);
  copyFileSync('studio/hyperframes.json', `${dir}/hyperframes.json`);
  ff('-i', FILM, '-vf', `select=eq(n\\,${f - 4})+eq(n\\,${f})`, '-fps_mode', 'passthrough', '-start_number', '0', `${dir}/f%d.png`);
  execFileSync('node', [HF, 'render', '-o', `../bridge-${kind}.mp4`, '--quality', 'high'], { cwd: dir, stdio: 'inherit' });
}

const V = 'fps=30,scale=1920:1080,setsar=1,format=yuv420p', A = 'aresample=48000,aformat=channel_layouts=stereo';
const inputs = [], g = [], order = [], input = (f) => inputs.push(f) - 1;
if (has('assets/opener.mp4')) { const i = input('assets/opener.mp4'); g.push(`[${i}:v]${V}[ov]`, `[${i}:a]volume=-6dB,${A}[oa]`); order.push('[ov][oa]'); } // 6 dB down = the voice's level
const film = input(FILM), n = cuts.length + 1, tags = (p) => cuts.concat(0).map((_, i) => `[${p}${i}]`).join('');
g.push(`[${film}:v]${V},split=${n}${tags('v')}`, `[${film}:a]${A},asplit=${n}${tags('a')}`);
// Each sound: [file, start inside the file, delay, length, dB]. Placed so its loudest moment lands on the movement:
// the sweep in (0.2 s), the icon ("!" 0.6 s, tick 0.55 s), the sweep out (1.22 s). About as loud as his voice's peaks, no louder.
const SFX = { in: ['whoosh', 0.65, 0, 0.75, -10], out: ['whoosh', 0.45, 0.8, 0.6, -15], problem: ['impact', 0, 0.45, 0.95, -13], solution: ['click', 0, 0.3, 0.5, 3] };
for (let i = 0; i < n; i++) {
  const from = cuts[i - 1]?.f ?? 0, to = cuts[i]?.f;
  // The last 3 frames before a transition repeat the one before them: that hides a caption fading out or a jump cut.
  g.push(`[v${i}]trim=start_frame=${from}${to ? `:end_frame=${to - 3}` : ''},setpts=PTS-STARTPTS${to ? ',tpad=stop=3:stop_mode=clone' : ''}[pv${i}]`,
    `[a${i}]atrim=start=${from / 30}${to ? `:end=${to / 30}` : ''},asetpts=PTS-STARTPTS[pa${i}]`);
  order.push(`[pv${i}][pa${i}]`);
  if (!to) break;
  const { kind } = cuts[i], s = [SFX.in, SFX[kind], SFX.out].map(([file, at, delay, len, db], j) => {
    g.push(`[${input(`assets/sfx/${file}.mp3`)}:a]${A},atrim=${at}:${at + len},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=${len - 0.2}:d=0.2,volume=${db}dB,adelay=${delay * 1000}:all=1[s${i}${j}]`);
    return `[s${i}${j}]`; });
  g.push(`[${input(`work/bridge-${kind}.mp4`)}:v]${V},trim=end_frame=${LEN * 30}[bv${i}]`, `${s.join('')}amix=inputs=3:normalize=0,apad=whole_dur=${LEN},atrim=end=${LEN}[ba${i}]`);
  order.push(`[bv${i}][ba${i}]`);
}
g.push(`${order.join('')}concat=n=${order.length}:v=1:a=1[v][a]`);
ff(...inputs.flatMap((f) => ['-i', f]), '-filter_complex', g.join(';'), '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '15', '-preset', 'medium',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', 'out/lesson.mp4');
