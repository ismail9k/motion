// The film: captions, Frame Break scenes, pushes. Every time is in seconds of the CUT (work/words.film.txt).
// REPLACE ALL OF IT. The content below is one real stretch of the course intro, kept as a worked example.
import { pill, person, cursor, app, laptop, miniApp } from './theme.mjs';

// Only if the camera position differs from the intro's (references/course-theme.md, "New framing"):
// export const fb = { l: 400, t: 610, w: 960, h: 470, origin: '47% 36%' };

// [from, to, line 1, line 2, kind, peek]   word@time = when it is said.   to: null = the last frame
// kind: none = above his head (Frame Break) · 'card' = below the chin (full face) · 'card joke' · 'card title'
// peek: { art, at, left, top } = one small picture rising from behind a card
export const captions = [
  [0.05, 3.65, 'إنت@.1 بنيت@.2 application@.5 بالـ@1.6 AI@1.6', 'هل@2.2 هو@2.4 جاهز@2.6 يواجه@2.9 العالم؟@3.3', 'card', { art: miniApp(false), at: 0 }],
  [17.65, 19.45, 'إنك@17.7 مش@18.0 عارف@18.2', 'إنت@18.6 مش@18.8 عارف@19.0 إيه@19.3', 'card'],
  [20.0, 22.05, 'طول@19.6 ما@19.8 تطبيقك@19.9 على@20.4 جهازك@20.6', 'إنت@21.0 المستخدم@21.1 الوحيد@21.7'],
  [22.05, 25.1, 'بتكتب@22.1 البيانات@22.5 صح@23.1', 'وبتدوس@23.4 على@23.9 الزرار@24.1 مرة@24.7 واحدة@24.9'],
];

// One scene per Frame Break: `from` = the shrink starts, `to` = full face is back.
// body = SVG on a 1920x1080 page, inside x 80-1030, y 90-1000. js = the build, on spoken words:
//   pop(sel, t) grows a part in · show(sel, t) fades it in · tl.to(sel, {opacity:.38,duration:.25}, at(t)) retires it
export const scenes = [
  {
    id: 'local', from: 19.45, to: 25.6,
    body: `
      ${laptop(app('a'))}
      ${pill('dev', 590, 160, 170, 'جهازك', { fill: 'var(--soft)', size: 34, h: 64 })}
      <path class="dot" id="link" d="M172 560C200 500 230 480 262 480"/>
      ${person('me', 130, 640, 1.35, 'var(--green)')}${pill('me-l', 130, 748, 120, 'إنت', { size: 34, h: 62 })}
      ${cursor('cur')}${pill('once', 590, 850, 230, 'مرة واحدة', { fill: 'var(--orange)', color: '#000', size: 38, h: 72 })}`,
    js: `
      pop("#dev",20.6);pop("#me",20.97);show("#link",21.08);pop("#me-l",21.23);
      type("#a-r1",22.13,.6);type("#a-r2",22.68,.6); // fills the app's two fields
      tl.fromTo("#cur",{x:820,y:900,opacity:0},{x:470,y:634,opacity:1,duration:.75,ease:"power3.inOut"},at(23.53));
      tl.fromTo("#a-btn",{opacity:1},{opacity:.65,duration:.08,yoyo:true,repeat:1},at(24.63));
      pop("#once",24.72,{duration:.2});`,
  },
];

// Full-screen transitions into the parts of a lesson, added by `course.sh finish`: at = a quiet gap just before the part's first
// word. A lesson has both; a film without parts leaves this empty (references/course-theme.md, "Section transitions"):
// export const sections = [{ kind: 'problem', at: 25.8 }, { kind: 'solution', at: 78.23 }];

// Slow zooms on full face, at most three per film: [start, length, scale, back at 1 by, 'cut' if it should snap back]
export const pushes = [[17.6, 1.7, 1.09, 19.45]];
