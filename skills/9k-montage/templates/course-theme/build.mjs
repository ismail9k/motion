// node course/build.mjs [light|dark]   (from the project root)
// The course theme engine: course/film.mjs + work/words.film.json -> studio/index.html + studio/compositions/*
// Generated files are overwritten on every run. Edit film.mjs, not the HTML.
import { writeFileSync as w, readFileSync, readdirSync, rmSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tokens, fonts, FONT, FB as BASE, PAGE, kitCss } from './theme.mjs';
import * as film from './film.mjs';
const theme = process.argv[2] === 'dark' ? 'dark' : 'light', OUT = 'studio/';
const FB = { origin: '47% 36%', ...BASE, ...film.fb };
const secs = +execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', OUT + 'assets/footage.mp4'], { encoding: 'utf8' });
const D = +(Math.floor(secs * 30 + 0.01) / 30).toFixed(4);
const breaks = film.scenes.map((s) => [s.from, s.to]);
// null as an end means "to the last frame"
const C = film.captions.map(([a, b, ...r]) => [a, b ?? D, ...r]);

// Overlapping captions or Frame Breaks render as a silent mess, so stop here instead.
const ordered = (what, list, gap) => list.forEach(([a, b], i) => {
  const next = list[i + 1];
  if (!(b > a) || b > D + 0.001 || (next && next[0] < b + gap)) { console.error(`${what} ${i} (${a}-${b}) ends before it starts, runs past ${D} s, or overlaps the next one`); process.exit(1); }
});
ordered('caption', C, 0); ordered('scene', breaks, 0.1);
mkdirSync(OUT + 'compositions', { recursive: true });
for (const f of readdirSync(OUT + 'compositions')) if (f.endsWith('.html')) rmSync(OUT + 'compositions/' + f); // scenes renamed or removed in film.mjs

const scene = ({ id, from: a, to: b, body, js, css = '' }) => {
  w(`${OUT}compositions/${id}.html`, `<template>
  <style>${tokens(theme)}${fonts}
  #root{position:absolute;inset:0;font-family:${FONT};font-weight:700;color:var(--text)}${kitCss}${css}</style>
  <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080"><svg width="1920" height="1080" viewBox="0 0 1920 1080" fill="none">${body}</svg></div>
  <script>
    const tl=gsap.timeline({paused:true}),T0=${a};
    const at=(t)=>Math.max(0,t-T0); // times below are film time
    const pop=(s,t,o={})=>tl.fromTo(s,{opacity:0,scale:.8,transformOrigin:"50% 50%"},{opacity:1,scale:1,duration:.32,ease:"power3.out",...o},at(t));
    const show=(s,t,d=.2)=>tl.fromTo(s,{opacity:0},{opacity:1,duration:d,ease:"power2.out"},at(t));
    const type=(id,t,d)=>tl.fromTo(id,{attr:{x:470,width:0}},{attr:{x:180,width:290},duration:d,ease:"none"},at(t));
    ${js}
    tl.set({},{},${(b - a).toFixed(4)});
    window.__timelines["${id}"]=tl;
  </script>
</template>`);
  return `<div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${a}" data-duration="${(b - a).toFixed(4)}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080" style="z-index:1"></div>`;
};
const hosts = film.scenes.map(scene);

// word@time in film.mjs is rounded to 0.1 s; snap it to the measured word start
const heard = JSON.parse(readFileSync('work/words.film.json', 'utf8')).map((x) => x.s);
const snap = (t) => { const h = heard.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a)); return Math.abs(h - t) <= 0.051 ? h : t; };
let n = 0, js = '';
const line = (s, cls) => { const ws = s.split(' ').map((x) => x.split('@')); const ltr = cls === 'b' && ws.every(([t]) => /^[A-Za-z]+$/.test(t));
  return `<p class="${cls}" dir="${ltr ? 'ltr' : 'rtl'}">${ws.map(([t, at]) => { js += `W(${n},${snap(+at)});`; return `<span id="w${n++}"${/^\+?\d/.test(t) ? ' dir="ltr"' : ''}>${t}</span>`; }).join(' ')}</p>`; };
const caps = C.map(([a, b, l1, l2, k = 'page', peek], i) => {
  const extra = peek ? `<div class="peek" id="pk-${i}" style="left:${peek.left ?? 44}px;top:${peek.top ?? -138}px">${peek.art}</div>` : '';
  if (peek) js += `tl.fromTo("#pk-${i}",{y:170},{y:0,duration:.4,ease:"power3.out"},${peek.at});`;
  const h = `<div id="cap-${i}" class="clip cap ${k}" data-start="${a}" data-duration="${(b - a).toFixed(4)}" data-track-index="0"><div class="in" id="in-${i}">${extra}<div class="plate">${line(l1, 'a')}${line(l2, 'b')}</div></div></div>`;
  js += `I(${i},${a},${b});`; return h; }).join('\n');
w(`${OUT}compositions/captions.html`, `<template><style>${tokens(theme)}${fonts}
  #root{position:absolute;inset:0;font-family:${FONT};font-weight:700}
  .cap p{margin:0;white-space:nowrap;line-height:1.4}.a{color:var(--text)}.b{color:var(--green-text)}
  .page{position:absolute;right:${PAGE.capRight}px;top:${PAGE.capTop}px;width:${PAGE.capW}px;text-align:right}
  .page p{font-size:62px}
  .card{position:absolute;left:0;width:1810px;top:800px;text-align:center}
  .card .in{display:inline-block;position:relative}
  .card .plate{position:relative;z-index:1;padding:18px 46px 24px;border-radius:24px;background:var(--surface);border:5px solid var(--line);box-shadow:9px 9px 0 var(--green)}
  .card p{font-size:60px}.peek{position:absolute}
  .joke .b{color:var(--orange);font-size:74px}.title{top:690px!important}.title .plate{padding:26px 70px 38px}.title .a{font-size:84px}.title .b{font-size:112px;line-height:1.3}
  </style><div id="root" data-composition-id="captions" data-width="1920" data-height="1080">${caps}</div>
  <script>
    const tl=gsap.timeline({paused:true});
    // one line, always: shrink until it fits
    document.querySelectorAll('[data-composition-id="captions"] .page p').forEach(p=>{let f=62;while(p.scrollWidth>${PAGE.capW}&&f>40){f-=2;p.style.fontSize=f+"px";}});
    const W=(n,t)=>tl.fromTo("#w"+n,{opacity:.26},{opacity:1,duration:.12,ease:"none"},Math.max(0,t-.04));
    const I=(i,a,b)=>{tl.fromTo("#in-"+i,{opacity:0,y:14},{opacity:1,y:0,duration:.2,ease:"power2.out"},a);if(b<${D}-.05)tl.to("#in-"+i,{opacity:0,duration:.12,ease:"power2.in"},b-.13);};
    ${js}
    tl.set({},{},${D});window.__timelines["captions"]=tl;
  </script></template>`);

w(`${OUT}index.html`, `<!doctype html>
<html lang="ar" data-resolution="landscape"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1920, height=1080"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:1920px;height:1080px;overflow:hidden}
${tokens(theme)}
#root{position:relative;width:1920px;height:1080px;overflow:hidden;background:var(--bg)}
#bg{position:absolute;inset:0;overflow:hidden;z-index:0}
#bg i{position:absolute;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--c) var(--glow),transparent),color-mix(in srgb,var(--c) calc(var(--glow)*.5),transparent) 45%,transparent)}
#bg-1{left:-500px;top:-500px;width:1700px;height:1700px;--c:var(--green-text)}#bg-2{right:-450px;bottom:-650px;width:1600px;height:1600px;--c:var(--orange)}#bg-3{left:500px;bottom:-500px;width:1100px;height:1100px;--c:var(--amber)}
/* Frame Break: --p 0 = full frame, 1 = window */
#fb{position:absolute;inset:0;z-index:2;--p:0;--l:${FB.l};--t:${FB.t};--w:${FB.w};--h:${FB.h};--s:${FB.s};--x:${FB.x};--y:${FB.y};transform-origin:${FB.origin}}
#fb-cam{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;
 transform:translate(calc(var(--p)*(var(--x) - var(--l)*var(--s))*1px),calc(var(--p)*(var(--y) - var(--t)*var(--s))*1px)) scale(calc(1 + var(--p)*(var(--s) - 1)));
 --it:calc(var(--p)*var(--t)*1px);--il:calc(var(--p)*var(--l)*1px);--ir:calc(var(--p)*(1920 - var(--l) - var(--w))*1px);--ib:calc(var(--p)*(1080 - var(--t) - var(--h))*1px)}
#fb-cam video{position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover}
#fb-box{position:absolute;inset:0;clip-path:inset(var(--it) var(--ir) var(--ib) var(--il) round calc(var(--p)*36px))}
#fb-line{position:absolute;inset:var(--it) var(--ir) var(--ib) var(--il);border:7px solid var(--green-text);border-radius:calc(var(--p)*36px);opacity:var(--p)}
#fb-head{position:absolute;inset:0;clip-path:inset(0 var(--ir) calc(1080px - var(--it) - 8px) var(--il))}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${D}" data-width="1920" data-height="1080">
<div id="bg" aria-hidden="true"><i id="bg-1"></i><i id="bg-2"></i><i id="bg-3"></i></div>
${hosts.join('\n')}
<div id="fb"><div id="fb-cam" data-layout-allow-overflow><div id="fb-box"><video id="footage" class="clip" src="assets/footage.mp4" data-start="0" data-duration="${D}" data-media-start="0" data-track-index="0" data-layout-allow-occlusion playsinline data-has-audio="true"></video></div><div id="fb-line"></div><div id="fb-head"><video id="head" class="clip" src="assets/head.webm" data-start="0" data-duration="${D}" data-media-start="0" data-track-index="4" data-layout-allow-occlusion muted playsinline></video></div></div></div>
<div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${D}" data-track-index="2" data-track-kind="captions" data-width="1920" data-height="1080" style="z-index:5"></div>
</div>
<script>
const tl=gsap.timeline({paused:true});
${JSON.stringify(breaks)}.forEach(([a,b],i)=>{
 tl.fromTo("#fb",{"--p":0},{"--p":1,duration:${FB.in},ease:"power3.inOut",immediateRender:false},a);
 tl.to("#fb",{"--p":0,duration:${FB.out},ease:"power3.inOut"},b-${FB.out});});
// pushes: [start, length, scale, back at 1 by, "cut"]. Start and end them on full face
${JSON.stringify(film.pushes ?? [])}.forEach(([t,d,z,back,how])=>{tl.fromTo("#fb",{scale:1},{scale:z,duration:d,ease:d<1?"power3.inOut":"power1.inOut",immediateRender:false},t);if(how==="cut")tl.set("#fb",{scale:1},back);else if(back)tl.to("#fb",{scale:1,duration:.5,ease:"power3.inOut"},back);});
[["#bg-1",60,40],["#bg-2",-50,-40],["#bg-3",50,-30]].forEach(([s,x,y])=>tl.fromTo(s,{x:0,y:0},{x,y,duration:${D},ease:"sine.inOut"},0));
tl.set({},{},${D});window.__timelines["main"]=tl;
</script></body></html>`);
// Where course.sh runs the check: late in each caption, when its words are solid, and never while he shrinks or grows (the
// diagram is half covered then, which the check reads as an error).
const moving = (t) => breaks.some(([a, b]) => (t >= a && t <= a + FB.in) || (t >= b - FB.out && t <= b));
const checkAt = C.map(([a, b]) => [b - 0.25, (a + b) / 2].find((t) => !moving(t))).filter((t) => t !== undefined);
w('work/check-at.txt', checkAt.map((t) => t.toFixed(2)).join(','));
console.log(`${theme}: ${C.length} captions, ${breaks.length} scenes, ${D} s, Frame Break ${Math.round((100 * breaks.reduce((s, [a, b]) => s + b - a, 0)) / D)}%`);
