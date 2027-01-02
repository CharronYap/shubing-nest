/* 夢獸：曲子。旋律、和弦、編曲都是為這個遊戲寫的（沒有用別人的曲子）。
   寫法看 js/mon/sound.js「樂譜」那段。每首：t 速度、b 一小節幾拍（沒寫是 4）、k 整首升降幾個半音、sw 搖擺、v 大小、
   ch 樂器 {軌: [樂器, 大小, 左右, 回音, 伴奏最低的音]}、s 段落（c 和弦、其他每個字母一軌）、o 順序（| 後面一直循環；沒有 | 就只放一次）。
   主題動機「sol do re mi～ re do」：標題是完整的，開場、名人堂、冠軍戰、片尾、最後的晚安都是它的變奏。
   檢查：node tools/mon/songs.cjs */
(function(M){
'use strict';
const S = M.SONGS = {};
/* 兩個段落只差幾軌的時候用 */
const mix = (a, b) => Object.assign({}, a, b);

/* ================= 開頭 ================= */
const HOOK = 'o4 l8 g>c d e~4 d c | d4. <b g2 | a>c d e~4 d c | <b4. g e2 | f a>c d~4 c<a | g>c d e~4 g4 | f4 e d~4 c d | d2~8 <g a b';
const HOOK2 = 'o4 l8 g>c d e~4 d c | d4. g <b4 >d4 | e d c a~4 g e | g2~8 e f g | a4. g f e d c | e4. d c<b a g | f a>c f e d c<b | >c2~4 r4';
S.title = {t: 134, k: 2, v: 0.93, ch: {m: ['brs', .5, .06, .25], f: ['flt', .46, .2, .35], a: ['box', .3, -.35, .4, 72], s: ['str', .32, -.15, .4, 55], p: ['gtr', .36, .32, .15, 52], b: ['bas', .62, 0, .05], d: ['dr', .56, 0, .12]}, s: {
  I: {c: 'F G/F Em7:2 Am7:2 Dm7:2 G7sus:2', f: 'o5 l8 r4 c d e4. c | r4 d e f4. d | g4. f e4. d | c4 d4 f4 d4', a: '%0123432101234321', s: '%x-------', b: '_r---r---', d: 'c:x...............;k:x.......x.......;a:x.o.x.o.x.o.x.o./k:x.......x.......;a:x.o.x.o.x.o.x.o./k:x.......x.......;a:x.o.x.o.x.o.x.o./fill'},
  A: {c: 'C G/B Am7 Em7 F C/E Dm7 G7sus:2 G7:2', m: HOOK, f: 'o5 l8 r1 | r2 r g a b | r1 | r2 r e g b | r1 | r1 | a4 g f~4 e f | g2~8 r4.', s: '%x---x---', p: '%x..x..x.', b: '_r..rr.r.', d: 'pop'},
  A2: {c: 'C G/B Am7 G F Em7:2 Am7:2 Dm7:2 G7:2 C', m: HOOK2, f: 'o5 l8 r1 | r1 | r1 | b2~8 r4. | r1 | r1 | a4 >c4 <b4 g4 | g4 e4 c r4.', s: '%x---x---', p: '%x..x..x.', b: '_r..rr.r./r..rr.r./r..rr.r./r..rr.r./r..rr.r./r..r5..5/r..r5..5/r..rr...', d: 'pop/pop/pop/pop/pop/pop/pop/fill'},
  B: {c: 'FM7 G/F Em7 Am7 Dm7 G C A7', f: 'o5 l8 a2. g a | b2 g2 | g2. f g | a4 >c4 <e2 | f4. e d4 c4 | d4. c <b4 g4 | >c2. d e | c+2. r4', a: '%0123210123210123', s: '%x-------', p: '%x---x-x-', b: '_r---r-5-', m: 'o4 l8 r1 | r1 | r1 | r1 | r2 r a>c d | r2 r d<b g | r1 | r e f+ g a b>c+ e', d: 'half/half/half/half/half/half/half/fill'},
  A3: {k: 2, c: 'C G/B Am7 Em7 F C/E Dm7 G7sus:2 G7:2', m: HOOK, f: 'o5 l8 e4 g4 e2 | g4. d <b2 | >e4 a4 e2 | g4. e <b2 | >r a>c<a f4 a4 | r g>c<g e4 g4 | a4 g f~4 e f | g2~8 r4.', a: '%4...2...3...2...', s: '%x---x---', p: '%x.xx.xx.', b: '_r.rr.rr.', d: 'c:x...............;K:x..x..x...x.x...;S:....x.......x..o;h:x.x.x.x.x.x.x.x./bat'},
  A4: {k: 2, c: 'C G/B Am7 G F Em7:2 Am7:2 Dm7:2 G7:2 C', m: HOOK2, f: 'o5 l8 e4 g4 e2 | b4. >d <g4 b4 | >c4 e~4 d c4 | <b2~8 r4. | >c4. <b a4 f4 | g4. f e4 c4 | d f a>d c<b a g | e4 g4 >c4 r4', a: '%4...2...3...2...', s: '%x---x---', p: '%x.xx.xx.', b: '_r.rr.rr.', d: 'bat/bat/bat/bat/bat/bat/bat/fill'}}, o: '| I A A2 B A3 A4'};

S.intro = {t: 74, k: 2, v: 1.51, ch: {a: ['box', .56, .1, .5], f: ['flt', .4, .2, .45], p: ['hrp', .34, -.3, .4, 57], s: ['str', .3, -.1, .5, 55], b: ['bas', .4, 0, .1]}, s: {
  A: {c: 'C Em7 F G/F Em7 Am7 Dm7 G7sus:2 G7:2', a: 'o5 l8 g4 >c d e2 | d4 <b4 g2 | a4 >c d e4 c4 | d2. r4 | g4 f e d4 e4 | c4 <b a g4 a4 | f4 a>c d4 c4 | <g2. r4', p: '%01232123', s: '%x-------', b: '_r-------'},
  B: {c: 'Am7 Em7 F C/E Dm7 Em7 F G', f: 'o5 l8 c2 e2 | d4. c <b4 g4 | a2 >c2 | <g2. r4 | a4. b >c4 d4 | <b4. >c d4 e4 | f4. e d4 c4 | d2. r4', a: 'o6 l8 r1 | r1 | r1 | r e d c <g4 r4 | r1 | r1 | r1 | r <g b>d g4 r4', p: '%01232123', s: '%x---x---', b: '_r-------'}}, o: '| A B'};

/* ================= 家、鎮上、屋子裡 ================= */
S.home = {t: 98, b: 3, k: 5, v: 0.9, ch: {m: ['box', .56, .12, .35], f: ['clr', .38, -.2, .3], p: ['epn', .42, -.15, .25, 55], b: ['bas', .5, 0, .05], d: ['dr', .3, 0, .15]}, s: {
  A: {c: 'CM7 Am7 Dm7 G7sus Em7 A7 Dm7 G7', m: 'o5 l8 e4. d c4 | e2 <a4 | >f4. e d4 | <g2. | >g4. f+ g4 | e2 c+4 | d4. e f4 | d4. c <b4', p: '%..x-x-', b: '_r---5-', d: 'waltz2'},
  A2: {c: 'CM7 Am7 Dm7 G7sus FM7 Em7 Dm7:1.5 G7:1.5 C6', m: 'o5 l8 e4. d c4 | e2 <a4 | >f4. e d4 | <g2 >g4 | a4. g e4 | g4. e d4 | c4 d4 <b4 | >c2.', p: '%..x-x-', b: '_r---5-', d: 'waltz2'},
  B: {c: 'FM7 G7 Em7 Am7 Dm7 G7 C6 C7', f: 'o4 l8 a4 a g f e | d4. e f4 | g4 g f e d | c2. | f4 f e d c | <b4. >c d4 | e2. | r4 e4 g4', m: 'o6 l8 r2. | r2. | r2. | r4 c<a e c | r2. | r2. | r4 <g e c4 | r2.', p: '%..x-x-', b: '_r---5-', d: 'waltz2'}}, o: '| A A2 B A2'};

S.town = {t: 108, k: -5, v: 1.06, ch: {m: ['flt', .5, .1, .3], n: ['clr', .42, -.15, .25], p: ['gtr', .46, .3, .15, 57], q: ['piz', .3, -.35, .2, 60], b: ['bas', .58, 0, .05, 36], d: ['dr', .4, 0, .12]}, s: {
  A: {c: 'C F/A G/B C F C/E Dm7 G', m: 'o5 l8 e4 g e c4 <g4 | a4 >c<a f4 a4 | b4 >d<b g4 b4 | >c2~8 d e f | a4 g f e4 f4 | g4 f e c4 e4 | d4 e f a4 f4 | g2. r4', p: '%0.2.1.2.', q: '%....x...', b: '_r...5...', d: 'walk'},
  A2: {c: 'C F/A G/B C F:2 G:2 Em7:2 Am7:2 Dm7:2 G7:2 C', m: 'o5 l8 e4 g e c4 <g4 | a4 >c<a f4 a4 | b4 >d<b g4 b4 | >c2~8 d e f | a4 g f b4 a g | g4 f e a4 g e | f e d f d4 <b4 | >c2. r4', n: 'o4 l8 r1 | r1 | r1 | r2 r b>c d | f4. c d4. <b | b4. g >c4. <a | a4. f g4 f4 | e2. r4', p: '%0.2.1.2.', q: '%....x...', b: '_r...5.../r...5.../r...5.../r...5.../r...r.../r...r.../r...r.../r...5...', d: 'walk'},
  B: {c: 'Am Em F C Dm7 Am7 F:2 G:2 G7sus:2 G7:2', n: 'o5 l8 c4. <b a4 e4 | g4. f+ g4 b4 | a4. g f4 c4 | e2. r4 | f4. e f4 a4 | >c4. <b a4 g4 | a4 >c4 <b4 >d4 | c4 <b a g a b>d', m: 'o5 l8 r1 | r1 | r1 | r g e c g4 r4 | r1 | r1 | r1 | r1', p: '%0.2.1.2.', q: '%x...x...', b: '_r...5.../r...5.../r...5.../r...5.../r...5.../r...5.../r...r.../r...r...', d: 'walk/walk/walk/walk/walk/walk/walk/fill'}}, o: '| A A2 B A2'};

S.lab = {t: 116, v: 1.15, ch: {m: ['mar', .62, .15, .2], n: ['clr', .42, -.2, .25], p: ['piz', .4, .32, .15, 57], b: ['bas', .55, 0, .05], d: ['dr', .36, 0, .12]}, s: {
  A: {c: 'C6 C#dim7 Dm7 G7 C6 A7 Dm7:2 G7:2 C6', m: "o5 l8 e' g' e' c' r e f+ g | e' g' b-' g' e4 r4 | f' a' f' d' r d e f | b' a' g' f' d4 r4 | e' g' e' c' r e f+ g | a' g' e' c+' e4 r4 | d e f a g' f' d' <b' | >c4' r4 <g4' >c4'", p: '%..x...x.', b: '_r...5...', d: 'k:x.......x.......;r:..x.....x.x...../k:x.......x.......;r:..x...x...x.....'},
  B: {c: 'F6 F#dim7 C/G A7 D7 D7 G7 G7', n: "o5 l8 a4. g a4 >c4< | a4. f+ a4 >c4< | g4. f+ g4 >c4< | e2 c+2 | f+4. e f+4 a4 | >c4. <b a4 f+4 | g' a' b' >d'< b' g' f' d' | <b4 r4 >d4 f4", m: "o5 l8 r1 | r1 | r1 | r a' g' e' c+4' r4 | r1 | r1 | r1 | r g' f' d' <b4' r4", p: '%x.x.x.x.', b: '_r...r...', d: 'k:x.......x.......;r:..x.....x.x.....;a:x...x...x...x...'}}, o: '| A A B A'};

S.rest = {t: 112, v: 1.06, ch: {m: ['box', .56, .1, .3], n: ['flt', .44, -.1, .3], p: ['piz', .4, .32, .15, 57], q: ['epn', .3, -.3, .2, 57], b: ['bas', .54, 0, .05], d: ['dr', .36, 0, .12]}, s: {
  A: {c: 'C Am7 Dm7 G7 Em7 A7 Dm7:2 G7:2 C6', m: "o5 l8 c' e' g' e' >c4< g4 | a' g' e' c' <a2 | >d' f' a' f' >d4 c4 | <b' a' g' f' d2 | g' b' g' e' b4 g4 | a' g' e' c+' a2 | f' a' f' d' g' f' d' <b' | >c' e' g' >c'< r2", p: '%..x...x.', q: '%x-------', b: '_r...5...', d: 'walk'},
  B: {c: 'FM7 G7 Em7 Am7 Dm7 G7 CM7 C7', n: 'o5 l8 a4. g f4 e4 | g4. f d4 <b4 | >g4. f e4 d4 | c2. r4 | f4. e d4 c4 | <b4. >c d4 f4 | e2. r4 | e4 g4 b-4 >c4', m: "o6 l8 r1 | r1 | r1 | r e' c' <a' e4 r4 | r1 | r1 | r b' g' e' c4 r4 | r1", p: '%..x...x.', q: '%x-------', b: '_r...5...', d: 'walk/walk/walk/walk/walk/walk/walk/fill'}}, o: '| A A B A'};

/* ================= 路上 ================= */
S.route = {t: 140, k: -3, v: 0.89, ch: {m: ['flt', .5, .08, .3], n: ['brs', .42, -.1, .25], h: ['clr', .28, -.3, .25], p: ['gtr', .42, .3, .12, 55], s: ['str', .24, -.2, .35, 55], b: ['bas', .6, 0, .05, 36], d: ['dr', .5, 0, .1]}, s: {
  I: {c: 'C F:2 G:2', n: "o4 l8 g' g' g' >c4 <g' >c' e' | d4 c4 <b4 >d4", p: '%x..xx.x.', b: '_r..rr.r.', d: 'pop/fill'},
  A: {c: 'C C F C/E F C/E D7 G', m: 'o5 l8 g4. e g4 >c4< | b a g e g2 | a4. f a4 >d4 | c<b a b>c2 | <a4 >c4 <a g f4 | g4 >c4 <g f e4 | f+4 a4 >d c<b a | b2 g2', p: '%x..xx.x.', s: '%x-------', b: '_r..rr.r./r..r5.5.', d: 'pop'},
  A2: {c: 'C C F C/E F:2 G:2 Em7:2 Am7:2 Dm7:2 G7:2 C', m: 'o5 l8 g4. e g4 >c4< | b a g e g2 | a4. f a4 >d4 | c<b a b>c2 | <a4 >c4 <b4 >d4 | e4 <b4 >c4 <a4 | a g f e d4 g4 | c4 <g4 >c2', h: 'o4 l8 r1 | r2 r e f g | r1 | r1 | f4 a4 g4 b4 | b4 g4 a4 e4 | f2 f4 d4 | e2 e2', p: '%x..xx.x.', s: '%x---x---', b: '_r..rr.r./r..r5.5./r..rr.r./r..r5.5./r.r.r.r./r.r.r.r./r.r.r.r./r..rr...', d: 'pop/pop/pop/pop/pop/pop/pop/fill'},
  B: {c: 'Am Em F C Am Em F:2 G:2 G', n: 'o4 l8 a4. b >c4 e4 | d4. <b g2 | a4. g a4 >c4 | <g2. r4 | a4. b >c4 e4 | g4. f+ e4 d4 | f4 a4 g4 f4 | g2~8 r4.', m: 'o5 l8 r1 | r2 r g a b | r1 | r e g>c<b g e4 | r1 | r1 | r1 | r <g a b>d e f g', p: '%x..x..x.', s: '%x-------', b: '_r...5.r.', d: 'half/half/half/half/pop/pop/pop/fill'}}, o: 'I | A A2 B A2'};

S.route2 = {t: 150, k: 3, v: 0.72, ch: {m: ['brs', .46, .05, .22], n: ['flt', .46, -.1, .3], a: ['sq2', .16, .35, .15, 64], p: ['gtr', .4, .3, .12, 52], s: ['str', .3, -.2, .35, 55], b: ['bas', .6, 0, .05], d: ['dr', .5, 0, .1]}, s: {
  A: {c: 'C Bb F/A C C Bb Ab:2 Bb:2 C', m: 'o4 l8 g4 >c4. d e4 | d4. c <b-4 f4 | a4. b- >c4 <a4 | g2. r4 | g4 >c4. d e4 | f4. e d4 <b-4 | >c4 e-4 d4 f4 | e2. r4', a: '%0121012101210121', s: '%x-------', p: '%x.xxx.xx', b: '_r.rrr.rr', d: 'gal'},
  A2: {c: 'C Bb F/A C C Bb Ab:2 Bb:2 C', m: 'o4 l8 g4 >c4. d e4 | d4. c <b-4 f4 | a4. b- >c4 <a4 | g2. r4 | g4 >c4. d e4 | f4. e d4 <b-4 | >c4 e-4 d4 f4 | e2. r4', n: 'o5 l8 e4 g4. f g4 | f4. e d4 <b-4 | >c4. d e4 f4 | r e g>c<g e c4 | e4 g4. f g4 | b-4. a f4 d4 | e-4 a-4 f4 b-4 | g2. r4', a: '%0121012101210121', s: '%x-------', p: '%x.xxx.xx', b: '_r.rrr.rr', d: 'gal/gal/gal/gal/gal/gal/gal/fill'},
  B: {c: 'Am F C G Am F D7 G7sus:2 G7:2', n: 'o5 l8 e4. d c4 <a4 | >c4. d e4 f4 | g2 e2 | d2. r4 | e4. d c4 <a4 | >c4. d f4 a4 | f+4. g a4 f+4 | g2 f2', m: 'o4 l8 r1 | r1 | r2 r e f g | r d g b g4 r4 | r1 | r1 | a4 r a >c4 <a4 | >c2 d4 <b4', s: '%x-------', p: '%x...x.x.', b: '_r...r.5.', d: 'half/half/half/half/pop/pop/pop/fill'}}, o: '| A A2 B A2'};

S.route3 = {t: 112, k: 2, v: 0.92, ch: {m: ['whi', .52, .1, .4], n: ['flt', .46, -.12, .35], p: ['gtr', .44, .3, .2, 55], a: ['hrp', .26, -.35, .35, 67], s: ['str', .34, -.1, .45, 55], b: ['bas', .56, 0, .05], d: ['dr', .4, 0, .15]}, s: {
  A: {c: 'CM7 G/B Am7 C7 FM7 C/E Dm7 G7sus:2 G7:2', m: 'o5 l8 g2~8 e g>c | <b2. r4 | a2~8 g a b | g2. r4 | a4. g f4 e4 | g4. e c4 e4 | f4. e d4 c4 | d2. r4', p: '%02123212', s: '%x-------', b: '_r---5---', d: 'half'},
  A2: {c: 'CM7 G/B Am7 C7 FM7 Fm6 C/G:2 G7:2 C', m: 'o5 l8 g2~8 e g>c | d4. <b g2 | a2~8 b>c d | e2 <b-2 | a4. >c <a4 f4 | a-4. >c <a-4 f4 | g4 e4 f4 d4 | c2. r4', a: '%....3210', p: '%02123212', s: '%x-------', b: '_r---5---', d: 'half/half/half/half/half/half/half/fill'},
  B: {c: 'Am7 D7 GM7 Em7 FM7 Em7 Dm7 G7', n: 'o5 l8 e4. d c4 e4 | f+4. e d4 f+4 | g4. f+ d4 <b4 | >e2. r4 | a4. g e4 c4 | g4. e d4 <b4 | >c4 d4 e4 f4 | g4. f d4 <b4', a: '%01232123', p: '%x---x---', s: '%x-------', b: '_r---r---', d: 'half'}}, o: '| A A2 B A2'};

S.forest = {t: 92, k: 5, v: 1.08, ch: {m: ['clr', .5, .08, .4], n: ['flt', .44, -.12, .45], a: ['mar', .4, -.3, .25, 57], s: ['str', .26, .15, .45, 50], b: ['bas', .5, 0, .08], d: ['dr', .32, 0, .2]}, s: {
  A: {c: 'Am D Am D F G Am E7sus:2 E7:2', m: 'o4 l8 a4. b >c4 e4 | d4. <a f+4 a4 | >c4. <b a4 e4 | f+2. r4 | a4. >c <a4 f4 | b4. a g4 d4 | e2. r4 | e4 f+4 g+4 b4', a: '%02123212', s: '%x-------', b: '_r...5...', d: 'w:x.....x.........;a:....x.......x...;k:x.......o.......'},
  B: {c: 'FM7 Em7 Dm7 Am7 FM7 Em7 Bm7b5 E7', n: 'o5 l8 r4 c4 e4 a4 | g4. e <b2 | r4 a4 >d4 f4 | e2. r4 | r4 c4 e4 a4 | b4. g e4 d4 | f4. e d4 <b4 | g+2. r4', m: 'o4 l8 r1 | r1 | r1 | r e a b>c4 <b4 | r1 | r1 | r1 | r e g+ b>d4 <b4', a: '%02123212', s: '%x-------', b: '_r...5...', d: 'w:x.....x.........;a:....x.......x...;k:x.......o.......'}}, o: '| A A B'};

S.port = {t: 120, k: 5, v: 0.86, ch: {m: ['mar', .6, .12, .25], n: ['whi', .44, -.1, .35], p: ['gtr', .42, .32, .15, 52], q: ['org', .2, -.32, .2, 55], b: ['bas', .58, 0, .05], d: ['dr', .42, 0, .12]}, s: {
  A: {c: 'CM7 CM7 Dm7 G7 Em7 A7 Dm7 G7', m: 'o5 l8 e4. g4. e4 | d4 c<b4. g4 | >f4. a4. f4 | e4 d<b4. g4 | >g4. b4. g4 | g4 e c+4. <a4 | >d4. f4. a4 | g4. f d4 <b4', p: '%x..x..x.', q: '%x-------', b: '_r..r5..5', d: 'bossa'},
  A2: {c: 'CM7 CM7 Dm7 G7 FM7 Fm6 Em7:2 A7:2 Dm7:2 G7:2', m: 'o5 l8 e4. g4. e4 | d4 c<b4. g4 | >f4. a4. f4 | e4 d<b4. g4 | >a4. >c4. <a4 | a-4. >c4. <a-4 | g4. e c+4 e4 | f4. d <b4 >d4', p: '%x..x..x.', q: '%x-------', b: '_r..r5..5/r..r5..5/r..r5..5/r..r5..5/r..r5..5/r..r5..5/r..rr..r/r..rr..r', d: 'bossa'},
  B: {c: 'Am7 D7 GM7 CM7 F#m7b5 B7 Em7 G7', n: 'o5 l8 c4. <b a4 >c4 | f+4. e d4 <a4 | b4. a g4 b4 | >e2. r4 | e4. d c4 <a4 | b4. a f+4 d+4 | g4 b4 >e2 | f4 d4 <b4 g4', m: "o5 l8 r1 | r1 | r1 | r g' b' g' e4' r4 | r1 | r1 | r1 | r b' >d' <b' g4' r4", p: '%x..x..x.', q: '%x-------', b: '_r..r5..5', d: 'bossa/bossa/bossa/bossa/bossa/bossa/bossa/fill'}}, o: '| A A2 B A2'};

/* 騎小三輪車 */
S.ride = {t: 158, k: -5, v: 0.92, ch: {m: ['whi', .44, .1, .25], n: ['brs', .36, -.12, .22], p: ['gtr', .44, .3, .12, 57], q: ['piz', .3, -.3, .15, 60], b: ['bas', .58, 0, .05, 38], d: ['dr', .46, 0, .1]}, s: {
  A: {c: 'C C F G C Am7 D7 G', m: "o5 l8 e' r g' e' >c4 <g4 | e' g' e' d' c2 | f' a' >c' <a' f4 a4 | g4. f d2 | e' r g' e' >c4 <g4 | a' g' e' c' <a4 >c4 | d' e' f+' a' d4 f+4 | g2. r4", p: '%x.xxx.x.', q: '%..x...x.', b: '_r.5.r.5.', d: 'pop'},
  B: {c: 'F G Em7 Am7 F G C C', n: 'o4 l8 a4. >c c4 <a4 | b4. >d d4 <b4 | >e4. d <b4 g4 | a2. r4 | a4. >c c4 <a4 | b4 >d4 g4 d4 | e2 c2 | <g4 >c4 <g4 r4', m: "o5 l8 r1 | r1 | r1 | r4 e' g' a' >c' <a' g' | r1 | r1 | r1 | r4 e' g' >c' <g' e' c'", p: '%x.xxx.x.', q: '%..x...x.', b: '_r.5.r.5.', d: 'half/half/half/half/pop/pop/pop/fill'}}, o: '| A A B A'};
/* 咕嚕嚕秘密花園 */
S.garden = {t: 98, k: 5, v: 1.1, ch: {m: ['flt', .46, .1, .4], n: ['clr', .36, -.12, .35], a: ['hrp', .4, -.28, .35, 60], s: ['str', .24, .2, .45, 55], b: ['bas', .46, 0, .08], d: ['dr', .28, 0, .2]}, s: {
  A: {c: 'CM7 Am7 FM7 G7sus CM7 Em7 FM7 G7sus:2 G7:2', m: 'o5 l8 g4. e c4 e4 | a4. g e2 | f4. a >c4 <a4 | g2 d2 | g4. e c4 e4 | b4. a g2 | a4. g f4 c4 | d2. r4', a: '%0.2.1.3.', s: '%x-------', b: '_r---5---', d: 'soft'},
  B: {c: 'FM7 Em7 Dm7 CM7 FM7 Em7 Dm7:2 G7:2 C6', n: 'o4 l8 a4. >c c4 <a4 | g4. b b4 g4 | f4. a a4 f4 | e2. r4 | a4. >c c4 e4 | d4. <b b4 g4 | a4 f4 g4 b4 | >c2. r4', m: "o5 l8 r1 | r1 | r1 | r4 g' b' >c' <b' g' e' | r1 | r1 | r1 | r4 e' g' a' g' e' c'", a: '%0.2.1.3.', s: '%x-------', b: '_r---5---', d: 'soft'}}, o: '| A A B A'};
/* 野餐：撥弦、口哨，慢慢走的 */
S.picnic = {t: 112, k: 3, sw: .14, v: 1.06, ch: {m: ['whi', .44, .1, .32], n: ['clr', .38, -.14, .26], p: ['gtr', .46, .28, .14, 57], q: ['piz', .32, -.3, .18, 60], b: ['bas', .54, 0, .05, 36], d: ['dr', .32, 0, .14]}, s: {
  A: {c: 'C Am7 Dm7 G7 C Am7 F:2 G7:2 C', m: 'o5 l8 g4 e g >c4 <a4 | g4. e c2 | f4 d f a4 f4 | d2. r4 | g4 e g >c4 <a4 | g4. e a4 >c4 | <a4 f4 g4 f4 | e2. r4', p: '%0.2.1.2.', q: '%....x...', b: '_r...5...', d: 'soft'},
  A2: {c: 'C Am7 Dm7 G7 C Am7 F:2 G7:2 C', m: 'o5 l8 g4 e g >c4 <a4 | g4. e c2 | f4 d f a4 f4 | d2. r4 | g4 e g >c4 <a4 | g4. e a4 >c4 | <a4 f4 d4 f4 | e2. r4', n: 'o4 l8 r1 | r2 r4 e g | r1 | r4 b>c d4 <b4 | r1 | r2 r4 e g | r1 | r4 g>c e4 c4', p: '%0.2.1.2.', q: '%....x...', b: '_r...5...', d: 'walk'},
  B: {c: 'F Em7 Dm7 C F Em7 Dm7:2 G7:2 C', n: 'o4 l8 a4. >c <a4 f4 | g4. b g4 e4 | f4 a4 >d4 c4 | <g2. r4 | a4. >c <a4 f4 | g4. b >d4 <b4 | a4 f4 g4 b4 | >c2. r4', m: 'o5 l8 r1 | r1 | r1 | r4 e g >c4 <g4 | r1 | r1 | r1 | r4 g e c4 r4', p: '%0.2.1.2.', q: '%x...x...', b: '_r...5...', d: 'walk'}}, o: '| A A2 B A2'};
/* 浴缸號出航 */
S.sail = {t: 138, k: -2, v: 0.9, ch: {m: ['brs', .44, .06, .28], n: ['whi', .42, -.1, .32], p: ['gtr', .4, .3, .15, 55], s: ['str', .3, -.2, .4, 52], b: ['bas', .6, 0, .05, 36], d: ['dr', .48, 0, .12]}, s: {
  A: {c: 'C G/B Am Em F C/E Dm7 G', m: 'o5 l8 c4. <g >c4 e4 | d4. <b g4 >d4 | c4. d e4 c4 | <b2 g4 b4 | a4. b >c4 f4 | e4. d c4 <g4 | a4. >c f4 e4 | d2. r4', p: '%x..xx.x.', s: '%x-------', b: '_r..r5.5.', d: 'march'},
  B: {c: 'F G Em7 Am7 F G C C7', n: 'o5 l8 a4. g f4 a4 | b4. a g4 b4 | >d4 <b4 g4 e4 | a2. r4 | a4. g f4 a4 | b4. >c d4 <b4 | >c2 e2 | <b-2 g2', p: '%x..xx.x.', s: '%x-------', b: '_r..r5.5.', d: 'march/march/march/march/march/march/march/fill'}}, o: '| A A B A'};
/* 夢裡 */
S.dream = {t: 92, b: 3, k: 2, v: 1.15, ch: {m: ['box', .5, .1, .5], n: ['flt', .36, -.12, .45], a: ['hrp', .34, -.25, .4, 60], s: ['cho', .24, .15, .55, 50], b: ['bas', .42, 0, .1]}, s: {
  A: {c: 'CM7 FM7 CM7 FM7 Em7 Am7 Dm7 G7sus', m: 'o5 l4 g2 e | a2 e | g2 b | >c2. | <b2 g | a2 e | f2 a | g2.', a: '%012321', s: '%x-----', b: '_r-----'},
  B: {c: 'FM7 Em7 Dm7 CM7 FM7 Em7 Dm7 G7', n: 'o5 l4 a2 g | g2 e | f2 d | e2. | a2 >c | <b2 g | a2 f | d2.', a: '%012321', s: '%x-----', b: '_r-----'}}, o: '| A A B'};

S.surf = {t: 172, b: 3, k: -2, v: 1, ch: {m: ['flt', .5, .1, .4], n: ['str', .36, -.12, .45], a: ['hrp', .4, -.3, .3, 57], s: ['str', .26, .2, .45, 52], b: ['bas', .54, 0, .06], d: ['dr', .32, 0, .15]}, s: {
  A: {c: 'C Em7 F G Am7 Em7 F G C Em7 F Fm6 C/G G7 C C', m: 'o5 l4 g2. | b2 g | a2. | g2 d | e2. | g2 e | f2 e | d2. | g2. | b2 g | a2 >c | <a-2 f | g2 e | f2 d | c2. | r2.', a: '%012321', s: '%x-----', b: '_r-----', d: 'waltz'},
  B: {c: 'F G Em7 Am7 Dm7 G7 CM7 C7 F G Em7 A7 Dm7 F/G G7sus G7', n: 'o5 l4 a2 >c | <b2 g | g2 b | a2. | f2 a | g2 f | e2. | e2 g | a2 >c | d2 <b | b2 g | a2 >c+ | d2. | <a2 f | g2. | f2 d', a: '%012321', s: '%x-----', b: '_r---5-', d: 'waltz'}}, o: '| A B'};

S.cave = {t: 76, k: 3, v: 1.4, ch: {m: ['bel', .4, .15, .6], n: ['flt', .4, -.1, .55], p: ['epn', .34, -.2, .4, 52], s: ['cho', .24, .1, .5, 45], b: ['bas', .5, 0, .1], d: ['dr', .3, .2, .5]}, s: {
  A: {c: 'Am Am FM7 FM7 Dm Dm E7sus E7', m: 'o5 l8 r4 a e c2 | r2 <b4 a4 | r4 >a f c2 | r2 d4 e4 | r4 f d <a2 | r2 >c4 d4 | r4 e <b a2 | g+2. r4', p: '%0-2-1-2-', s: '%x-------', b: '_r-------', d: 'w:..........o.....;T:x.............../W:....o...........;T:........o.......'},
  B: {c: 'Dm7 Am7 BbM7 FM7 Dm7 Am7 Bm7b5 E7', n: 'o5 l8 d2. f4 | e2 c2 | d2. <b-4 | a2. r4 | >d2. f4 | e2 g4 e4 | f2 d2 | e2 <g+2', m: 'o6 l8 r1 | r2 r e c<a | r1 | r4 a e c4 r4 | r1 | r1 | r1 | r4 g+ b>d4 r4', p: '%0-2-1-2-', s: '%x-------', b: '_r-------', d: 'w:..........o.....;T:x.............../W:....o...........;T:........o.......'}}, o: '| A B'};

S.mud = {t: 96, k: 5, sw: .16, v: 1.02, ch: {m: ['clr', .5, .08, .22], n: ['flt', .4, -.15, .28], p: ['gtr', .48, .28, .12, 55], q: ['piz', .34, -.3, .15, 60], b: ['bas', .62, 0, .05], d: ['dr', .4, 0, .12]}, s: {
  A: {c: 'C F C G7 C F C/G:2 G7:2 C', m: 'o4 l8 g4 >c4 e4. d | c4 <a4 f4. a | g4 >c4 e4 g4 | f4 e4 d2 | g4. e c4 e4 | f4. d c4 <a4 | g4 >e4 d4 <b4 | >c2. r4', p: '%0.x.2.x.', q: '%....x...', b: '_r...5...', d: 'k:x.......o.......;b:....x.......x...;h:x..xx..xx..xx..x;W:............x...'},
  B: {c: 'Am D7 G E7 Am D7 G7 G7', n: 'o5 l8 c4 <a4 >c4 e4 | d4. c <a4 f+4 | g4 b4 >d4 <b4 | g+2. r4 | >c4 <a4 >c4 e4 | f+4. e d4 <a4 | b4 >d4 f4. e | d2 <b4 g4', m: 'o4 l8 r1 | r1 | r1 | r e g+ b>d4 <b4 | r1 | r1 | r1 | r1', p: '%0.x.2.x.', q: '%....x...', b: '_r...5...', d: 'k:x.......o.......;b:....x.......x...;h:x..xx..xx..xx..x;W:............x.../k:x.......o.......;b:....x.......x...;h:x..xx..xx..xx..x'}}, o: '| A A B A'};

S.snow = {t: 84, k: 3, v: 1.15, ch: {m: ['bel', .42, .12, .55], n: ['whi', .42, -.1, .5], p: ['epn', .4, -.2, .35, 57], a: ['box', .24, .35, .5, 76], s: ['str', .32, .05, .55, 55], b: ['bas', .46, 0, .08], d: ['dr', .26, 0, .25]}, s: {
  A: {c: 'CM7 Em7 FM7 Em7 Dm7 Em7 FM7 G7sus', m: 'o5 l8 g4 b4 >c4. d | <b2 g2 | a4 >c4 e4. d | <b2. r4 | f4 a4 >c4. d | <b4. a g4 e4 | f4 g4 a4 >c4 | d2. r4', p: '%x---x---', s: '%x-------', b: '_r-------', d: 't:x...x...x...x...;b:........x.......'},
  B: {c: 'Am7 Em7 FM7 C/E Dm7 G7 CM7 G7sus:2 G7:2', n: 'o5 l8 e2 a2 | g2 e2 | a4. g f4 e4 | g2. r4 | f4. e d4 f4 | e4 d4 <b4 >d4 | e2 g2 | c4 d4 <b4 r4', a: '%0.2.1.3.', p: '%x---x---', s: '%x-------', b: '_r-------', d: 't:x...x...x...x...;b:........x.......'}}, o: '| A A B'};

S.city = {t: 114, k: 2, sw: .08, v: 0.78, ch: {m: ['whi', .48, .1, .3], n: ['brs', .3, -.12, .22], p: ['epn', .5, -.18, .2, 55], q: ['gtr', .3, .34, .12, 60], b: ['bsq', .58, 0, .04], d: ['dr', .48, 0, .1]}, s: {
  A: {c: 'FM7 E7 Am7 C7 FM7 E7 Am7 Gm7:2 C7:2', m: 'o5 l8 a4. g e4 >c4 | <b4. a g+4 e4 | g4 a4 >c4. <a | g4. e c2 | a4. g e4 >c4 | d4. c<b4 g+4 | a2~8 e g a | b-4. a g4 e4', p: '%x..x..x.', q: '%..x...x.', b: '_r..r.rl.', d: 'funk'},
  B: {c: 'Dm7 G7 CM7 Am7 Dm7 G7 Em7 A7', n: 'o4 l8 f4. a >c4 <a4 | b4. a g4 f4 | e4. g b4 g4 | a2. r4 | f4. a >c4 e4 | d4. c <b4 g4 | b4. >d g4 d4 | c+2 e4 g4', m: "o6 l8 r1 | r1 | r1 | r e' c' <a' e4' r4 | r1 | r1 | r1 | r1", p: '%x..x..x.', q: '%..x...x.', b: '_r..r.rl.', d: 'funk/funk/funk/funk/funk/funk/funk/fill'}}, o: '| A A B A'};

S.vroad = {t: 104, v: 0.95, ch: {m: ['brs', .48, .06, .3], n: ['flt', .44, -.12, .35], p: ['hrp', .36, .3, .3, 55], s: ['str', .36, -.12, .4, 52], b: ['bas', .6, 0, .06], d: ['dr', .48, 0, .15]}, s: {
  A: {c: 'Am F/A G/B C F C/E Dm7 E7', m: 'o4 l8 e4 a4 b4 >c4 | <a4. >c f4. e | d4. <b g4 b4 | >c2 e2 | f4. e c4 <a4 | g4 >c4 e4. d | c4 d4 f4 a4 | g+2. r4', p: '%01232123', s: '%x-------', b: '_r...r.5.', d: 'march'},
  B: {c: 'C G/B F/A C/G F C/E Dm7:2 G7:2 C', n: 'o5 l8 g4. e c4 e4 | d4. e g4 <b4 | >c4. d f4 a4 | g2 e2 | a4. >c <a4 f4 | g4. a g4 e4 | f4 a4 g4 f4 | e2. r4', m: 'o4 l8 r1 | r1 | r1 | r2 g4 >c4 | c2 <a2 | >c2 <g2 | a4 >c4 <b4 >d4 | c2. r4', p: '%01232123', s: '%x---x---', b: '_r...r.5.', d: 'march/march/march/march/march/march/march/fill'}}, o: '| A B'};

S.tower = {t: 72, k: 4, v: 1.23, ch: {m: ['box', .5, .1, .6], n: ['flt', .4, -.12, .55], p: ['epn', .38, -.2, .4, 55], a: ['bel', .2, .35, .6, 76], s: ['str', .34, 0, .6, 52], b: ['bas', .46, 0, .1]}, s: {
  A: {c: 'CM7 D/C Bm7 Em7 CM7 D/C GM7 G6', m: 'o5 l8 g4 b4 >e4. d | <a4 >d4 f+2 | d4. c+ <b4 f+4 | g2. r4 | b4 >e4 g4. f+ | e4 d4 <a4 >d4 | <b2 d2 | r1', p: '%0-1-2-1-', s: '%x-------', b: '_r-------'},
  B: {c: 'Am7 Bm7 CM7 Em7 Am7 Bm7 CM7 D7sus:2 D7:2', n: 'o5 l8 e4. d c4 e4 | f+4. e d4 <b4 | >e4. f+ g4 b4 | g2. r4 | e4. d c4 a4 | b4. a f+4 d4 | g4 e4 c4 e4 | d2 f+2', a: '%0..2..1.', p: '%0-1-2-1-', s: '%x-------', b: '_r-------'}}, o: '| A B'};

/* ================= 道館、失眠團 ================= */
S.gym = {t: 118, k: 3, v: 0.81, ch: {m: ['brs', .48, .06, .22], n: ['clr', .44, -.12, .25], p: ['piz', .42, .3, .15, 57], s: ['str', .28, -.18, .35, 52], b: ['bas', .62, 0, .05], d: ['dr', .5, 0, .12]}, s: {
  A: {c: 'Am Am F G Am Am F:2 G:2 Am', m: "o4 l8 a4' a a >c4' <a4' | e4 g4 a2 | f4' f f a4' >c4' | <b4 g4 b2 | a4' a a >c4' e4' | d4 c4 <a2 | >c4 <a4 b4 >d4 | e2. r4", p: '%x.xxx.x.', s: '%x-------', b: '_r.rr5.r.', d: 'march'},
  B: {c: 'Dm7 G C F Bm7b5 E7 Am E7', n: 'o5 l8 f4. e d4 f4 | d4. <b g4 b4 | >e4. d c4 e4 | c2 <a2 | b4. >c d4 f4 | e4. d <b4 g+4 | a2. r4 | b4 >d4 <b4 g+4', m: "o4 l8 r1 | r1 | r1 | r f' a' >c'< a4' r4 | r1 | r1 | r e' a' b' >c4' <a4' | r1", p: '%x.x.x.x.', s: '%x-------', b: '_r...r.5.', d: 'march/march/march/march/march/march/march/fill'}}, o: '| A A B A'};

S.team = {t: 106, k: -2, sw: .16, v: 1.33, ch: {m: ['clr', .54, .08, .22], n: ['brs', .34, -.12, .22], p: ['piz', .44, .3, .15, 57], b: ['bas', .64, 0, .05], d: ['dr', .42, 0, .12]}, s: {
  A: {c: 'Am Am B7 E7 Am Am F7:2 E7:2 Am', m: "o4 l8 a4' r4 >c' <b' a' r | >e4' r4 c4' r4 | <a4' r4 >d+' e' d+' r | e4 <b4 g+4 r4 | a4' r4 >c' <b' a' r | >e' d+' e' r a4' r4 | c' <a' f' a' g+' b' >d' <b' | a2' r2", p: '%..x...x.', b: '_r...5...', d: 'k:x.......x.......;b:....x.......x...;h:x..xx..xx..xx..x'},
  B: {c: 'Dm6 Am Dm6 Am F7 E7 Am:2 F7:2 E7', n: 'o4 l8 d4. f b4 a4 | e4. a >c4 <a4 | f4. a b4 >d4 | c4 <b4 a2 | >e-4. c <a4 f4 | >d4. <b g+4 e4 | a4 >c4 e-4 c4 | <b2 g+2', m: "o5 l8 r1 | r2 r e' c' <a' | r1 | r2 r e' a' >c' | r1 | r1 | r1 | r e' g+' b' >d4' <b4'", p: '%x...x...', b: '_r...5...', d: 'k:x.......x.......;b:....x.......x...;h:x..xx..xx..xx..x'}}, o: '| A A B A'};

S.hq = {t: 126, k: 3, v: 1.06, ch: {m: ['sq', .42, .08, .2], n: ['brs', .4, -.12, .25], a: ['sq2', .22, .32, .15, 57], s: ['str', .28, -.15, .35, 50], b: ['bsq', .64, 0, .04], d: ['dr', .5, 0, .1]}, s: {
  A: {c: 'Am Am F E7 Am Am Bb E7', m: 'o5 l8 r4 e4 a4. g+ | a2 e2 | r4 f4 a4. >c | <b4 g+4 e2 | r4 e4 a4. b | >c2 <a2 | b-4. a f4 d4 | e2. r4', a: '%0121012101210121', b: '_r.rr..r.', d: 'K:x.....x...x.....;S:....x.......x...;h:x.x.x.x.x.x.x.x.'},
  B: {c: 'Dm Am Bb F Dm Am B7 E7', n: 'o4 l8 d4. e f4 a4 | e2 c2 | d4. f b-4 a4 | f2. r4 | d4. e f4 a4 | >c4. <b a4 e4 | f+4 a4 b4 >d+4 | e2 <b4 g+4', m: 'o5 l8 r1 | r2 r a e c | r1 | r2 r >c<a f | r1 | r1 | r1 | r1', a: '%0121012101210121', s: '%x-------', b: '_r.rr..r.', d: 'K:x.....x...x.....;S:....x.......x...;h:x.x.x.x.x.x.x.x.'}}, o: '| A A B'};

S.hq2 = {t: 92, k: 3, v: 1, ch: {m: ['bel', .36, .15, .5], n: ['clr', .44, -.1, .35], p: ['piz', .42, .3, .25, 52], s: ['str', .34, -.15, .45, 48], b: ['bas', .6, 0, .08], d: ['dr', .46, 0, .25]}, s: {
  A: {c: 'Am F Dm E7 Am F Bm7b5 E7', n: 'o4 l8 a2 b4 >c4 | <a2 f2 | d4. e f4 a4 | g+2. r4 | a2 b4 >c4 | f2 c4 <a4 | b4. a f4 d4 | e2. r4', m: "o6 l8 r2 r e' r4 | r1 | r2 r d' r4 | r e' d' <b' g+4 r4 | r2 r e' r4 | r1 | r2 r d' r4 | r1", p: '%0.2.1.2.', s: '%x-------', b: '_r---5---', d: 'tick'},
  B: {c: 'F G Am Am/G F G E7sus E7', n: 'o4 l8 a4. >c f4 e4 | d4. <b g4 b4 | >c2 <a2 | e2. r4 | a4. >c f4 a4 | g4. f d4 <b4 | a4 b4 >d4 e4 | <g+2 b2', m: "o5 l8 r1 | r1 | r a' >c' e' a4 r4 | r1 | r1 | r1 | r1 | r e' g+' b' >d4 r4", p: '%0.2.1.2.', s: '%x---x---', b: '_r---r---', d: 'tick/tick/tick/tick/tick/tick/tick/fill'}}, o: '| A B'};

/* ================= 對戰 ================= */
const FIGHT = {m: ['sq', .46, .1, .18], n: ['brs', .46, -.1, .2], a: ['sq2', .2, .35, .12, 57], s: ['str', .28, -.2, .3, 52], b: ['bsq', .66, 0, .03], d: ['dr', .6, 0, .08]};
const E8 = '_rrrrrrrr', EG = '_r.rrr.rr', EO = '_rorororo';

S.wild = {t: 178, k: -2, v: 0.91, ch: FIGHT, s: {
  I: {c: 'Am Dm:2 E7:2 Am E7', m: 'o5 l16 a e c e a e c e b e c e >c< e c e | >d< f d f >c< f d f b g+ e g+ b g+ e g+ | a e c e a e c e b e c e >c< e c e | >e< b g+ b >d< b g+ b b g+ e g+ b4', b: E8, d: 'c:x...............;K:x...x...x...x...;S:............x.x./K:x...x...x...x...;S:x...x...x.x.xxxx'},
  A: {c: 'Am Am F G Am Am F E7', m: "o5 l8 a4' r a g a >c4 | <a4. g e2 | f4' r f e f a4 | b4. a g2 | a4' r a g a >c4 | e4. d c4 <a4 | f a>c f e c<a f | g+4 b4 >e2", a: '%0121012101210121', b: EG, d: 'bat'},
  A2: {c: 'Am Am F G Am Am F E7', m: "o5 l8 a4' r a g a >c4 | <a4. g e2 | f4' r f e f a4 | b4. a g2 | a4' r a g a >c4 | e4. d c4 <a4 | f a>c f e c<a f | g+4 b4 >e2", n: "o4 l8 e4' r e d e a4 | e2 c4 e4 | c4' r c c c f4 | d4. d d4 <b4 | >e4' r e d e a4 | >c4. <b a4 e4 | c4 f4 a4 f4 | e4 g+4 b2", a: '%0121012101210121', b: EG, d: 'bat/bat/bat/bat/bat/bat/bat/fill'},
  B: {c: 'F G Em Am Dm G7 C E7', n: 'o4 l8 a4. g a4 >c4 | d4. c <b4 g4 | b4. a g4 e4 | a2. r4 | >d4. c d4 f4 | d4. e f4 d4 | e4. d c4 <g4 | g+2 b2', m: "o5 l8 r1 | r1 | r1 | r a' >c' e' c4' <a4' | r1 | r1 | r e' g' >c' <g4' e4' | r e' g+' b' >d4' <b4'", s: '%x-------', b: E8, d: 'bat'},
  C: {c: 'Am Am Bb Bb Am Am F:2 G:2 E7', m: 'o5 l8 r4 e a r e a4 | r4 e a b>c<b a | r4 f b- r f b-4 | r4 f b->c d c<b- | r4 a>c r <a>c4 | e4 d c<b4 a4 | a4. >c <b4. >d | <b4 g+4 e2', s: '%x-------', b: EO, d: 'K:x..x..x...x.x...;S:....x.......x..o;h:x.x.x.x.x.x.x.x./K:x..x..x...x.x...;S:....x.......x..o;m:..............x.;h:x.x.x.x.x.x.x.x.'}}, o: 'I | A A2 B C'};

S.trainer = {t: 170, k: -5, v: 0.9, ch: mix(FIGHT, {b: ['bsq', .66, 0, .03, 40]}), s: {
  I: {c: 'Am Am:2 G:2 F E7', n: "o4 l8 a' a' r a' r a' a' r | a' a' r a' b' b' r b' | >c' c' r c' r c' c' r | <b' b' r b' g+4 b4", m: 'o5 l16 a>c e<a>c e<a>c e<a>c e a e c<a | a>c e<a>c e<a>c <g b>d<g b>d g d | c f a c f a c f a c f a >c<a f c | e g+ b e g+ b e g+ b e g+ b >e<b g+ e', b: E8, d: 'c:x...............;K:x.x...x...x.x...;S:......x.......x./K:x.x...x...x.x...;S:......x.......x./K:x.x...x...x.x...;S:......x.......x./fill'},
  A: {c: 'Am C D F Am C D E7', n: 'o4 l8 a4. a >c4 d4 | e2 c4 g4 | f+4. e d4 <a4 | >c4. <b a4 f4 | a4. a >c4 d4 | e2 g4 e4 | a4. g f+4 d4 | e2 <b4 g+4', a: '%0121012101210121', b: EG, d: 'bat'},
  A2: {c: 'Am C D F Am C D E7', n: 'o4 l8 a4. a >c4 d4 | e2 c4 g4 | f+4. e d4 <a4 | >c4. <b a4 f4 | a4. a >c4 d4 | e2 g4 e4 | a4. g f+4 d4 | e2 <b4 g+4', m: "o5 l8 r1 | r4 g' a' g' e' c4 | r1 | r4 a' >c' <a' f' c4 | r1 | r4 g' >c' <g' e' g4 | r1 | r4 e' g+' b' g+' b4", a: '%0121012101210121', b: EG, d: 'bat/bat/bat/bat/bat/bat/bat/fill'},
  B: {c: 'F G Am Am F G C E7', m: 'o5 l8 a4. >c <a4 f4 | b4. >d <b4 g4 | >c4. <b a4 e4 | a2. r4 | a4. >c <a4 f4 | b4. a g4 b4 | >c4. d e4 g4 | e2 d4 <b4', n: "o4 l8 r1 | r1 | r1 | r e' a' >c' <a4' e4' | f2 c2 | g2 d2 | e2 g2 | g+2 b2", s: '%x-------', b: E8, d: 'bat'},
  C: {c: 'Dm Am Dm Am Bb F E7sus E7', n: 'o4 l8 f4 f e f4 a4 | e4 e d e4 c4 | f4 f e f4 a4 | >c4 <b a e2 | >d4 d c d4 f4 | c4. <b- a4 f4 | a4 b4 >d4 <b4 | g+2 b2', m: 'o6 l16 r1 | r1 | r1 | r1 | d<b- f b- >d<b- f b- >d<b- f b- >f d<b-f | >c<a f a >c<a f a >c<a f a >f c<a f | >e<b a b >e<b a b >e<b a b >d<b a e | g+ b>e g+ e<b g+ b >e<b g+ e b4', s: '%x-------', b: EO, d: 'K:x..x..x...x.x...;S:....x.......x...;h:x.x.x.x.x.x.x.x./bat/bat/bat/bat2/bat2/bat2/fill'}}, o: 'I | A A2 B C'};

S.leader = {t: 176, k: 5, v: 0.89, ch: mix(FIGHT, {b: ['bsq', .66, 0, .03, 30]}), s: {
  I: {c: 'Am F Dm E7', n: "o4 l8 a' a' a' a2~8 | >c' c' c' c2~8 | d' d' d' d2~8 | e' e' e' e2~8", m: 'o5 l16 r2 e a>c e c<a e a | r2 f a>c f c<a f a | r2 f a>d f d<a f a | r2 g+ b>d e g+ e d<b', b: E8, d: 'c:x...............;K:x.x.x...........;S:x.x.x...x..xx.xx/c:x...............;K:x.x.x...........;S:x.x.x...x..xx.xx/c:x...............;K:x.x.x...........;S:x.x.x...x..xx.xx/fill'},
  A: {c: 'Am Am/G F Dm Am C/G F E7', m: 'o5 l8 e4. d c4 d4 | e4. g e2 | f4. e d4 c4 | d4. e f4 a4 | e4. d c4 d4 | g4. e c4 e4 | a4. g f4 c4 | g+2 b2', a: '%0121012101210121', b: EG, d: 'bat'},
  A2: {c: 'Am Am/G F Dm Am C/G F:2 G:2 Am', m: 'o5 l8 e4. d c4 d4 | e4. g e2 | f4. e d4 c4 | d4. e f4 a4 | e4. d c4 d4 | g4. e c4 e4 | a4 f4 b4 g4 | >c4 <b4 a4 r4', n: 'o4 l8 a4. a a4 b4 | >c4. c c2 | c4. c <a4 f4 | f4. a >d4 f4 | <a4. a a4 b4 | >e4. c <g4 >c4 | c4 <a4 >d4 <b4 | >e4 d4 c4 r4', a: '%0121012101210121', b: EG, d: 'bat/bat/bat/bat/bat/bat/bat/fill'},
  B: {c: 'Dm7 G7 CM7 FM7 Bm7b5 E7 Am A7', n: 'o4 l8 a4 >d4. c d4 | <b4 >d4. c <b4 | g4 >c4. <b >c4 | <a2. r4 | b4 >d4. c d4 | <b4 >e4. d <b4 | >c2. r4 | c+4 e4 g4 a4', m: "o5 l8 r1 | r1 | r1 | r a' >c' e' c4' <a4' | r1 | r1 | r a' >c' e' a4' e4' | r1", s: '%x-------', b: E8, d: 'bat'},
  C: {c: 'Dm Dm Am Am Bb Bb E7 E7', m: 'o5 l8 a f d f a4 f4 | a f d f >d4 <a4 | a e c e a4 e4 | a e c e >c4 <a4 | b- f d f b-4 f4 | >d<b- f b- >d4 <b-4 | b g+ e g+ b4 g+4 | >d<b g+ b >e2', n: "o4 l8 f4' r4 f4' r4 | f4' r4 a4' r4 | e4' r4 e4' r4 | e4' r4 a4' r4 | f4' r4 f4' r4 | b-4' r4 b-4' r4 | b4' r4 b4' r4 | g+4' b4' >d4' e4'", s: '%x-------', b: EO, d: 'bat2/bat2/bat2/bat2/bat2/bat2/bat2/fill'}}, o: 'I | A A2 B C'};

S.rival = {t: 156, k: 2, v: 0.83, ch: {m: ['brs', .5, .06, .18], n: ['flt', .46, -.1, .25], p: ['gtr', .42, .3, .1, 52], a: ['sq2', .18, -.32, .12, 60], b: ['bsq', .62, 0, .04], d: ['dr', .56, 0, .1]}, s: {
  A: {c: 'C7 C7 F7 F7 C7 A7 D7:2 G7:2 C6', m: "o4 l8 g' g' r g b-4 g4 | >c' <b-' r g e4 g4 | a' a' r a >c4 <a4 | >e-' d' r c <a4 f4 | g' g' r g >c4 e4 | g4. e c+4 <a4 | >d' e' f+' a' g' f' d' <b' | >c4' r4 <g' a' b-' b'", p: '%x.xx.xx.', b: '_r.r5.r5.', d: 'gal/gal/gal/gal/gal/gal/gal/fill'},
  B: {c: 'Am F C G Am F D7 G7', n: 'o5 l8 e4. d e4 g4 | f4. e c4 <a4 | >g4. e c4 e4 | d2~8 <g a b | >e4. d e4 a4 | a4. g f4 a4 | f+4. g a4 >c4 | <b4. a g4 f4', m: "o4 l8 r1 | r1 | r1 | r g' b' >d' <b4' r4 | r1 | r1 | r1 | r1", p: '%x..xx.x.', a: '%0121012101210121', b: '_r.rrr.rr', d: 'pop/pop/pop/pop/bat/bat/bat/fill'}}, o: '| A A B A'};

S.grunt = {t: 160, k: -2, v: 1.05, ch: FIGHT, s: {
  I: {c: 'Am Am', m: 'o5 l8 r1 | r2 e f+ g+ b', b: '_r.r.rr.r', d: 'K:x.x...x..x....x.;S:....x.......x..o;h:x.x.x.x.x.x.x.x./fill'},
  A: {c: 'Am7 Am7 D7 D7 F7 F7 E7 E7', m: "o5 l8 a' r a' g' r e4 g' | a' r >c' <a' r g4 e' | f+' r a' f+' r d4 f+' | a' r >c' <a' r f+4 d' | a' r >c' <a' r f4 a' | >e-' r c' <a' r f4 a' | g+' r b' g+' r e4 g+' | b' r >d' <b' r g+4 e'", a: '%0.12.0.10.12.012', b: '_r.r.rr.r', d: 'funk'},
  B: {c: 'Am F C G Am F B7 E7', n: 'o4 l8 e4. a >c4 <a4 | >c4. <a f4 a4 | g4. >c e4 c4 | d4. <b g2 | e4. a >c4 e4 | c4. <a f4 a4 | b4. >d+ f+4 d+4 | e2 <b2', m: "o5 l8 r1 | r1 | r1 | r g' b' >d' <b4' g4' | r1 | r1 | r1 | r e' g+' b' >e4' <b4'", s: '%x-------', b: EG, d: 'bat/bat/bat/bat/bat/bat/bat/fill'}}, o: 'I | A A B A'};

S.winboss = {t: 166, k: -2, v: 1.02, ch: mix(FIGHT, {q: ['mar', .4, .25, .15]}), s: {
  I: {c: 'Am E7 Am E7', n: "o4 l8 a4 a' a' >c4 <a4 | b4 b' b' >e4 <b4 | >c4 c' c' e4 c4 | d4 c' <b' g+4 e4", b: '_r.5.r.5.', d: 'march/march/march/fill'},
  A: {c: 'Am Am Dm Dm E7 E7 Am E7', n: 'o4 l8 a4. e a4 b4 | >c4 <b4 a2 | >d4. <a >d4 e4 | f4 e4 d2 | e4. <b >e4 f4 | d4 <b4 g+2 | a4 >c4 e4 c4 | <b4 g+4 e2', a: '%0121012101210121', b: '_r.5.r.5.', d: 'bat'},
  A2: {c: 'Am Am Dm Dm E7 E7 Am:2 F:2 E7:2 Am:2', n: 'o4 l8 a4. e a4 b4 | >c4 <b4 a2 | >d4. <a >d4 e4 | f4 e4 d2 | e4. <b >e4 f4 | d4 <b4 g+2 | a4 >e4 f4 c4 | <b4 >d4 c2', m: "o5 l8 r1 | r e' a' >c' <a4' e4' | r1 | r f' a' >d' <a4' f4' | r1 | r e' g+' b' g+4' e4' | r1 | r1", a: '%0121012101210121', b: '_r.5.r.5.', d: 'bat/bat/bat/bat/bat/bat/bat/fill'},
  B: {c: 'C G/B Am Em F C/E D7 G7', q: "o5 l8 e4.' d' c4' g4' | d4.' c' <b4' >g4' | c4.' <b' a4' >e4' | <b4.' a' g4' r4 | a4.' b' >c4' f4' | e4.' d' c4' g4' | f+4.' g' a4' f+4' | g4' f4' d4' <b4'", m: 'o5 l8 r1 | r1 | r1 | r2 r g f+ g | r1 | r1 | a4 r a >c4 <a4 | b2 >d4 <b4', b: '_r.5.r.5.', d: 'k:x.......x.......;s:....x.......x...;h:x...x...x...x...'},
  C: {c: 'Am F Dm E7 Am F Bb E7', m: "o5 l8 a' a' g' a' >c4 <a4 | >c' c' <b' >c' f4 c4 | <a' a' g' a' >d4 <a4 | b' b' a' b' >e4 <b4 | >c' c' <b' >c' e4 c4 | f' f' e' f' a4 f4 | d' d' c' d' f4 d4 | e4 <b4 g+4 b4", s: '%x-------', b: E8, d: 'bat2/bat2/bat2/bat2/bat2/bat2/bat2/fill'}}, o: 'I | A A2 B C'};

S.elite = {t: 178, k: 2, v: 0.86, ch: FIGHT, s: {
  I: {c: 'Am F Dm E7', m: 'o5 l16 e a>c<a e a>c<a e a>c<a e a>c<a | f a>c<a f a>c<a f a>c<a f a>c<a | f a>d<a f a>d<a f a>d<a f a>d<a | g+ b>e<b g+ b>e<b g+ b>e<b g+ b>e<b', n: 'o3 l8 a1 | f1 | a2 >d2 | e1', b: E8, d: 'c:x...............;K:x...x...x...x.../K:x...x...x...x.../K:x...x...x...x...;S:x.......x......./fill'},
  A: {c: 'Am F C G Am F Dm E7', m: 'o5 l8 a4 e4 >c4. <b | a4 f4 >c4. d | e4 <g4 >e4. d | d4 <b4 g2 | a4 e4 >c4. <b | >c4 <a4 >f4. e | d4 <a4 >f4. d | e2 <g+4 b4', a: '%0121012101210121', b: EG, d: 'bat2'},
  A2: {c: 'Am F C G Am F Dm E7', m: 'o5 l8 a4 e4 >c4. <b | a4 f4 >c4. d | e4 <g4 >e4. d | d4 <b4 g2 | a4 e4 >c4. <b | >c4 <a4 >f4. e | d4 <a4 >f4. d | e2 <g+4 b4', n: 'o4 l8 e4 c4 a4. g | f4 c4 a4. b | >c4 <e4 >c4. <g | b4 g4 d2 | e4 c4 a4. g | a4 f4 >c4. c | <a4 f4 >d4. <a | b2 e4 g+4', a: '%0121012101210121', b: EG, d: 'bat2/bat2/bat2/bat2/bat2/bat2/bat2/fill'},
  B: {c: 'F G Am C F G Em7 A7', n: 'o4 l8 a4. a a4 g4 | b4. b b4 a4 | >c4. <b a4 e4 | g2 >c4 e4 | f4. f f4 e4 | d4. d d4 <b4 | >e4. d <b4 g4 | >c+2 e4 g4', m: "o5 l8 r1 | r1 | r a' >c' e' c4' <a4' | r1 | r1 | r1 | r1 | r1", s: '%x-------', b: E8, d: 'bat'},
  C: {c: 'Dm G C F Bm7b5 E7 Am:2 F:2 E7', m: 'o5 l8 d f a f >d4 <a4 | b g d g b4 g4 | >c<g e g >c4 <g4 | a f c f a4 f4 | f d<b>d f4 d4 | e<b g+ b >e4 <b4 | a>c e c f c<a>c | e4 d4 <b4 g+4', n: "o4 l8 a2 f2 | g2 b2 | g2 >c2 | <a2 f2 | b2 f2 | g+2 e2 | r1 | b4' b4' g+4' e4'", s: '%x-------', b: EO, d: 'bat2/bat2/bat2/bat2/bat2/bat2/bat2/fill'}}, o: 'I | A A2 B C'};

S.champ = {t: 184, v: 0.81, ch: mix(FIGHT, {a: ['sq2', .18, .35, .12, 60], f: ['flt', .4, .15, .25]}), s: {
  I: {c: 'Am Am:2 G:2 F G', n: "o4 l8 a4' a' a' r a' >c4 | <a4' a' a' b' b' >d4 | c4' c' c' r c' f4 | d4' d' d' g' g' b4", m: 'o5 l16 a>c e<a>c e<a>c e<a>c e a e c<a | a>c e<a>c e<a>c <g b>d<g b>d g d | <f a>c f<a>c f<a>c f a f c<a>c f | <g b>d g<b>d g<b>d g b g d<b>d g', b: E8, d: 'c:x...............;K:x...x...x...x...;S:....x.......x.../K:x...x...x...x...;S:....x.......x.../K:x...x...x...x...;S:x...x...x...x.../fill'},
  A: {c: 'Am F C G Am F Dm7 E7', m: 'o4 l8 g>c d e~4 d c | <a>c d f~4 e c | <g>c d g~4 e c | d4. <b g2 | g>c d e~4 g a | a4. g f4 c4 | f4 e d~4 f a | g+2 e2', a: '%0121012101210121', s: '%x-------', b: EG, d: 'bat2'},
  A2: {k: 3, c: 'C G/B Am7 Em7 F C/E Dm7 G7sus:2 G7:2', n: HOOK, f: 'o5 l8 e4 g4 e2 | g4. d <b2 | >e4 a4 e2 | g4. e <b2 | >r a>c<a f4 a4 | r g>c<g e4 g4 | a4 g f~4 e f | g2~8 r4.', a: '%0121012101210121', s: '%x---x---', b: EG, d: 'bat2/bat2/bat2/bat2/bat2/bat2/bat2/fill'},
  B: {k: 3, c: 'F G Em Am F G C E7', n: 'o4 l8 a4 >c4 f4. e | d4 <b4 >g4. f | e4. d <b4 g4 | >c2 <a2 | a4 >c4 f4. a | g4. f d4 <b4 | >c2. g4 | g+2 b2', m: 'o5 l8 r1 | r1 | r1 | r a>c e c4 <a4 | r1 | r1 | r e g>c<g4 r4 | r1', s: '%x---x---', b: E8, d: 'bat/bat/bat/bat/bat2/bat2/bat2/fill'},
  C: {c: 'Am Am Bb Bb Am Am F:2 G:2 E7', m: 'o5 l8 a>c<a e a4 >c4 | <a>c<a e a4 >e4 | d<b- f b- >d4 <b-4 | >d<b- f b- >f4 d4 | c<a e a >c4 e4 | a4 g e c4 <a4 | a4. >c <b4. >d | e4 d4 <b4 g+4', n: "o4 l8 a4' r4 a4' r4 | a4' r4 >c4' r4 | <b-4' r4 b-4' r4 | b-4' r4 >d4' r4 | c4' r4 c4' r4 | e4' r4 c4' r4 | c2 d2 | e2 <b2", s: '%x-------', b: EO, d: 'bat2'}}, o: 'I | A A2 B C'};

S.legend = {t: 144, k: -3, v: 1.07, ch: {m: ['cho', .54, 0, .5], n: ['brs', .48, .1, .35], a: ['bel', .24, .3, .5, 69], s: ['str', .38, -.12, .45, 50], b: ['bas', .66, 0, .06], d: ['dr', .58, 0, .2]}, s: {
  I: {c: 'Am Am Bb/A Bb/A', m: 'o4 l8 a1 | >e1 | d1 | <b-1', s: '%x-------', b: '_r-------', d: 'taiko'},
  A: {c: 'Am Bb/A Am Bb/A F G Am E7', m: 'o4 l8 a2 >c4 <b4 | b-2. a4 | a2 >e4 c4 | d2. <b-4 | >c4. <b a4 >c4 | d4. c <b4 >d4 | e2. c4 | <b2 g+2', a: '%0..2..1.', s: '%x-------', b: '_r.....r.', d: 'taiko'},
  A2: {c: 'Am Bb/A Am Bb/A F G Am E7', m: 'o4 l8 a2 >c4 <b4 | b-2. a4 | a2 >e4 c4 | d2. <b-4 | >c4. <b a4 >c4 | d4. c <b4 >d4 | e2. c4 | <b2 g+2', n: 'o4 l8 r4 e4 a4. e | f2 b-4 f4 | r4 e4 a4. >c | <b-2 f2 | a4. g f4 a4 | b4. a g4 b4 | >c2. <a4 | g+2 e2', s: '%x.xxx.xx', b: '_r.rrr.rr', d: 'taiko/taiko/taiko/taiko/bat/bat/bat/fill'},
  B: {c: 'Dm Am Dm Am Bb C Dm E7', n: 'o4 l8 d4. e f4 a4 | e2 c4 e4 | f4. g a4 >d4 | c2 <a2 | b-4. a b-4 >d4 | c4. d e4 g4 | f2 d2 | e2 <g+2', m: 'o5 l8 r1 | r1 | d1 | e1 | f1 | g1 | a2 f2 | g+2 b2', s: '%x.xxx.xx', b: E8, d: 'bat/bat/bat/bat/bat2/bat2/bat2/fill'},
  C: {c: 'FM7 G6 Am7 Em7 FM7 G6 Bm7b5 E7', m: 'o5 l8 c2 e2 | d2 <b2 | >c2 e2 | <b1 | >c2 f2 | e2 d2 | d2 f2 | e1', a: '%0123210123210123', s: '%x-------', b: '_r---r---', d: 'T:x.......x.......;a:x.x.x.x.x.x.x.x.'}}, o: 'I | A A2 B C'};

S.spot = {t: 168, v: 0.79, ch: {m: ['sq', .46, .08, .15], p: ['piz', .46, -.2, .12, 57], b: ['bsq', .62, 0, .04], d: ['dr', .52, 0, .1]}, s: {
  A: {c: 'Am F Dm E7', m: "o5 l8 a' r e' a' r e' a' b' | >c' r <a' >c' r <a' f' a' | >d' r <a' >d' r <a' f' a' | g+' b' >d' <b' g+4 e4", p: '%x.x.x.x.', b: '_r.r5r.r5', d: 'gal/gal/gal/fill'}}, o: '| A'};

/* ================= 贏了、抓到、進化 ================= */
const HAPPY = {c: 'C F G C Am Dm7 G7 C', m: 'o5 l8 e4 c e g4 e4 | f4 d f a4 f4 | g4 d g b4 g4 | >c4 <g e c4 r4 | >c4 <a>c e4 c4 | <a4 f a >d4 <a4 | b4 a g f4 d4 | c4 e4 c4 r4'};
S.winw = {t: 150, v: 1.1, ch: {n: ['brs', .46, .05, .22], m: ['flt', .46, .1, .28], p: ['gtr', .4, .3, .12, 55], b: ['bas', .58, 0, .05], d: ['dr', .44, 0, .1]}, s: {
  I: {c: 'C:2 G:2 C', n: 'o5 l8 c16c16c e g f d<b>d | c2~8 r4.', p: '%x...x...', b: '_r.r.r.r.', d: 'S:x.x.x...x..x..xx;c:x.............../c:x...............;K:x...............'},
  L: mix(HAPPY, {p: '%0.x.2.x.', b: '_r...5...', d: 'walk'})}, o: 'I | L'};
S.caught = {t: 138, k: 3, v: 1.15, ch: {n: ['brs', .42, .05, .25], a: ['bel', .3, .25, .4], m: ['box', .5, .1, .35], p: ['gtr', .38, .3, .15, 55], b: ['bas', .54, 0, .05], d: ['dr', .36, 0, .12]}, s: {
  I: {c: 'C:2 F:2 G:2 C:2 C', n: 'o4 l8 g4 >c e4 c f4 | e d4 <b >c2 | r1', a: 'o6 l16 r1 | r2 c8 e8 g8 >c8 | r1', p: '%x...x.x.', b: '_r.r.r.r.', d: 'S:x...x.x.x...x.xx;c:x.............../S:x...x.x.x.......;c:........x......./r:o...............'},
  L: mix(HAPPY, {p: '%0.x.2.x.', b: '_r...5...', d: 'soft'})}, o: 'I | L'};
S.win = {t: 146, k: -2, v: 0.97, ch: {n: ['brs', .5, .05, .22], m: ['flt', .42, .12, .28], p: ['gtr', .42, .3, .12, 55], s: ['str', .28, -.18, .35, 55], b: ['bas', .6, 0, .05], d: ['dr', .5, 0, .1]}, s: {
  I: {c: 'C:2 Bb:2 F:2 G:2 C C', n: 'o5 l8 c16c16c <g>c d16d16d<b->d | c16c16c <a>c d16d16d<b>d | e2~8 r4. | r1', s: '%x---x---', b: '_r.r.r.r.', d: 'S:x.x.x...x.x.x...;c:x.............../S:x.x.x...x.x.xxxx/c:x...............;K:x.............../fill'},
  L: {c: 'C F G C/E F Em7:2 Am7:2 Dm7:2 G7:2 C', n: 'o4 l8 g4. >c e4 c4 | <a4. >c f4 c4 | d4. e g4 d4 | e2 c4 r4 | a4. g f4 e4 | g4. e c4 e4 | f4. e d4 <b4 | >c2. r4', m: 'o5 l8 r1 | r1 | r1 | r e g>c<g4 r4 | r1 | r1 | r1 | r e g>c e4 r4', p: '%x..xx.x.', s: '%x-------', b: '_r..rr.5.', d: 'pop'}}, o: 'I | L'};
S.winbig = {t: 140, k: 0, v: 0.92, ch: {n: ['brs', .54, .05, .28], h: ['brs', .34, -.15, .28], m: ['flt', .42, .15, .3], a: ['bel', .24, .3, .4, 72], p: ['gtr', .4, .32, .12, 55], s: ['str', .32, -.18, .4, 55], b: ['bas', .62, 0, .05], d: ['dr', .54, 0, .12]}, s: {
  I: {c: 'C:2 F/C:2 C:2 G:2 Ab:2 Bb:2 C', n: 'o5 l8 c16c16c <g>c f4 e4 | c16c16c <g>c d4 <b4 | >c16c16c e-4 d16d16d f4 | e2~4 r4', h: "o4 l8 e16e16e c e a4 g4 | e16e16e c e g4 g4 | a-16a-16a- >c4 <b-16b-16b- >d4 | c2~4 r4", a: '%0123012301230123', s: '%x---x---', b: '_r.r.r.r.', d: 'S:x.x.x...x...x...;c:x.............../S:x.x.x...x...x.../S:x.x.x...x.x.x...;c:x.............../c:x...............;K:x...............;S:........x.x.xxxx'},
  L: {c: 'F G Em7 Am7 F G C C7', n: 'o4 l8 a4. >c f4 e4 | d4. c <b4 >d4 | e4. d <b4 g4 | >c2 <a4 r4 | a4. >c f4 a4 | g4. f d4 <b4 | >c2. r4 | r1', m: 'o5 l8 r1 | r1 | r1 | r a>c e c4 r4 | r1 | r1 | r <e g>c e4 c4 | <b-4 g4 e4 r4', p: '%x..xx.x.', s: '%x-------', b: '_r..rr.5.', d: 'pop/pop/pop/pop/pop/pop/pop/fill'}}, o: 'I | L'};
S.evo = {t: 132, k: 0, v: 0.99, ch: {a: ['hrp', .46, -.2, .4, 60], m: ['bel', .36, .2, .5], s: ['str', .38, 0, .5, 55], n: ['cho', .3, .1, .5], b: ['bas', .54, 0, .06], d: ['dr', .34, 0, .2]}, s: {
  A: {c: 'C D/C C D/C Eb F/Eb Eb F/Eb', a: '%0123432101234321', m: 'o5 l8 g4 e4 g4 >c4 | <a4 f+4 a4 >d4 | <g4 e4 g4 >c4 | d4 <a4 >f+4 d4 | <b-4 g4 b-4 >e-4 | c4 <a4 >c4 f4 | <b-4 g4 b-4 >e-4 | f4 c4 a4 f4', n: 'o4 l8 e1 | f+1 | g1 | f+1 | g1 | a1 | b-1 | >c1', s: '%x-------', b: '_r...r...', d: 'k:x...x...x...x...;a:x.x.x.x.x.x.x.x.'}}, o: '| A'};

/* ================= 最後 ================= */
S.hall = {t: 78, k: 2, v: 1.08, ch: {n: ['brs', .5, .05, .45], m: ['flt', .4, .15, .45], p: ['hrp', .4, -.3, .4, 55], s: ['str', .42, -.1, .5, 52], b: ['bas', .56, 0, .08], d: ['dr', .44, 0, .3]}, s: {
  A: {c: 'C G/B Am7 Em7 F C/E Dm7 G7sus:2 G7:2', n: HOOK, p: '%01232123', s: '%x-------', b: '_r---5---', d: 'c:x...............;T:x.......o......./T:x.......o.......'},
  A2: {c: 'C G/B Am7 G F Em7:2 Am7:2 Dm7:2 G7:2 C', n: HOOK2, m: 'o5 l8 e4 g4 e2 | b4. >d <g4 b4 | >c4 e~4 d c4 | <b2~8 r4. | >c4. <b a4 f4 | g4. f e4 c4 | d f a>d c<b a g | e4 g4 >c4 r4', p: '%01232123', s: '%x---x---', b: '_r---5---/r---5---/r---5---/r---5---/r---5---/r---r---/r---r---/r---5---', d: 'c:x...............;T:x.......o......./T:x.......o.......'}}, o: '| A A2'};

S.ending0 = {t: 64, k: 2, v: 1.43, ch: {m: ['box', .56, .08, .55], p: ['epn', .36, -.15, .4, 55], s: ['str', .28, .1, .55, 52], b: ['bas', .38, 0, .1]}, s: {
  A: {c: 'CM7 Em7 FM7 G/F Em7 Am7 Dm7 G7sus', m: 'o4 l8 g>c d e~4 d c | <b2 g2 | a>c d e~4 g e | d2. r4 | g4. e d4 <b4 | >c4. <b a4 g4 | f a>c e~4 d c | <g2. r4', p: '%0-1-2-1-', s: '%x-------', b: '_r-------'},
  B: {c: 'FM7 Em7 Dm7 C6 FM7 Em7 Dm7:2 G7:2 C', m: 'o5 l8 a4 g4 e4. d | g2 <b2 | >f4 e4 d4 <a4 | g2. r4 | >a4 g4 e4. g | b4. g e4 d4 | c4 d4 <b4 g4 | >c2. r4', p: '%0-1-2-1-', s: '%x-------', b: '_r-------'}}, o: '| A B'};

S.credits = {t: 100, k: 0, v: 1, ch: {m: ['flt', .48, .1, .35], n: ['str', .4, -.12, .4], q: ['brs', .42, .05, .3], e: ['epn', .48, -.15, .25, 55], p: ['gtr', .34, .32, .15, 55], a: ['box', .3, .3, .4, 72], s: ['str', .28, -.2, .45, 55], b: ['bas', .58, 0, .05], d: ['dr', .46, 0, .12]}, s: {
  I: {c: 'C G/B Am7 F:2 G:2', e: '%01232123', a: 'o5 l8 r4 g4 >c d e4 | d4 <b4 g2 | r4 a4 >c d e4 | c2 d2', b: '_r-------/r-------/r-------/r---r---'},
  A: {c: 'C G/B Am7 Em7 F C/E Dm7 G7sus:2 G7:2', m: 'o5 l8 e4. d c4 <g4 | >d4. c <b4 g4 | >c4. d e4 a4 | g2. r4 | f4. e c4 f4 | e4. d c4 g4 | f4 e d~4 c d | d2. r4', e: '%01232123', s: '%x-------', b: '_r---5---', d: 'soft'},
  A2: {c: 'C G/B Am7 Em7 F C/E Dm7:2 G7:2 C', m: 'o5 l8 e4. d c4 <g4 | >d4. c <b4 g4 | >c4. d e4 a4 | b4. a g2 | a4. g f4 >c4 | <g4. f e4 >c4 | <a4 f4 d4 g4 | c2. r4', n: 'o4 l8 r1 | r2 r4 g4 | a4. b >c4 c4 | d4. c <b2 | >c4. <b a4 >a4 | e4. d c4 g4 | f4 d4 <b4 >d4 | e2. r4', e: '%01232123', p: '%x..x..x.', s: '%x-------', b: '_r..r5.r.', d: 'pop'},
  B: {c: 'FM7 G/F Em7 Am7 Dm7 G C C7', n: 'o4 l8 a2. g a | b2 g2 | g2. f g | a4 >c4 <e2 | f4. a >c4 d4 | d4. c <b4 >d4 | e2. r4 | r4 e4 g4 b-4', m: 'o5 l8 r1 | r4 b>d g4 d4 | r1 | r4 a e c4 r4 | r1 | r1 | r e g>c<g4 e4 | r1', e: '%x---x-x-', a: '%0123210123210123', b: '_r---r-5-', d: 'half/half/half/half/pop/pop/pop/fill'},
  H: {k: 2, c: 'C G/B Am7 Em7 F C/E Dm7 G7sus:2 G7:2', q: HOOK, m: 'o5 l8 e4 g4 e2 | g4. d <b2 | >e4 a4 e2 | g4. e <b2 | >r a>c<a f4 a4 | r g>c<g e4 g4 | a4 g f~4 e f | g2~8 r4.', e: '%x..x..x.', p: '%x.xx.xx.', s: '%x---x---', b: '_r..rr.r.', d: 'pop'},
  H2: {k: 2, c: 'C G/B Am7 G F Em7:2 Am7:2 Dm7:2 G7:2 C', q: HOOK2, m: 'o5 l8 e4 g4 e2 | b4. >d <g4 b4 | >c4 e~4 d c4 | <b2~8 r4. | >c4. <b a4 f4 | g4. f e4 c4 | d f a>d c<b a g | e4 g4 >c4 r4', e: '%x..x..x.', p: '%x.xx.xx.', s: '%x---x---', b: '_r..rr.r./r..rr.r./r..rr.r./r..rr.r./r..rr.r./r..rr..r/r..rr..r/r..rr...', d: 'pop/pop/pop/pop/pop/pop/pop/fill'},
  Z: {k: 2, c: 'F G/F Em7 Am7 Dm7 G7sus:2 G7:2 C Bb:2 G7sus:2', a: 'o5 l8 a4 >c4 f4 e4 | d4 <b4 g2 | b4 >d4 g4 f4 | e4 c4 <a2 | f4 a4 >d4 c4 | c4 <g4 b2 | >c2. r4 | r1', e: '%01232123', s: '%x-------', b: '_r-------/r-------/r-------/r-------/r-------/r---r---/r-------/r---r---', d: 'soft/soft/soft/soft/slow/slow/slow/slow'}}, o: 'I | A A2 B H H2 Z'};
})(globalThis.MON = globalThis.MON || {});
