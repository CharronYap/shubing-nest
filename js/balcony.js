/* 陽台（2026-12-03，使用者要的新房間）
   - 跟廚房、閣樓一樣用鑰匙開：火腿的小店賣「陽台的鑰匙」40 枚（js/rooms.js 的 ROOM_KEY），買了 RIDS 多一間、存檔的 home 多一格，
     跟著存檔和公開房間上雲端（規則 1203-16 已經收 balcony）。去朋友家時只看得到兩邊都有的房間。
   - 牆的上面八成是外面的天空（跟花園同一片天：js/yard.js 的 ydC、ydSkySVG），白天有太陽和雲，晚上有月亮和星星，偶爾有流星；
     下雨天（js/sky.js 的 skyWeather，照日期算）天空變灰、整片看得到雨。下面兩成是矮牆（壁紙照換），上面一排木頭扶手。
     這幾樣都是 .fx（畫在家具後面，拍照時一起畫進去），雨點得穿、不擋家具和娃娃。房間的窗戶在陽台不畫。
   - 家具：盆栽架、小花盆、看星星躺椅（js/furn4.js），下雨天系列和其他家具一樣都可以擺過來。
   - 薯餅和貓咪老師特別喜歡來（ROOM_FANS，串門子選到陽台的機會多三倍），有四件陽台的小事、兩段小劇場（js/skitdata.js）。 */
const BL_SKY = .8;   // 天空佔牆的上面八成
let blKey = '';
const blNowKey = c => [c.dark, c.wet, c.sky].join('|');
// 扶手：橫的扶手、一根一根的直條，最下面一條壓在矮牆上
function blRail(c){
  const w = c.wood || '#c98f56', w2 = c.wood2 || '#9a6431';
  const bars = Array.from({length: 17}, (_, i) => `<rect x="${i * 12.5 + 3}" y="7" width="3.400" height="27" rx="1.200" fill="${w}"/>`).join('');
  return `<svg viewBox="0 0 206 40" preserveAspectRatio="none"><g fill="#12152a" opacity=".2" transform="translate(0 1.400)">${bars.replace(/fill="[^"]+"/g, '')}<rect x="0" y="2" width="206" height="6" rx="2"/></g>
    ${bars}<rect x="0" y="2" width="206" height="6" rx="2" fill="${w2}"/><rect x="0" y="2" width="206" height="2" rx="1" fill="${w}" opacity=".7"/>
    <rect x="0" y="33" width="206" height="7" fill="${w2}"/></svg>`;
}
function blPaint(){
  if (roomId !== 'balcony' || typeof ydC !== 'function' || typeof ydSkySVG !== 'function') return;
  const c = ydC(); blKey = blNowKey(c);
  const mk = (cls, html, style) => { const el = document.createElement('div'); el.className = 'fx ' + cls; el.innerHTML = html; el.setAttribute('style', style); el.setAttribute('aria-hidden', 'true'); room.appendChild(el); return el; };
  const box = `left:50%;width:100%;top:0;height:calc(var(--wh,52%)*${BL_SKY})`;
  mk('bl-view', ydSkySVG(c), box);
  if (c.wet) mk('yd-rain bl-rain' + (c.dark ? ' dk' : ''), '', box);
  mk('bl-rail', blRail(c), `left:50%;width:100%;top:calc(var(--wh,52%)*${BL_SKY - .2});height:calc(var(--wh,52%)*.2)`);
}
if (typeof fixPaint === 'function'){ const fp0 = fixPaint; fixPaint = function(){ fp0.apply(this, arguments); blPaint(); }; }
// 天色、天氣換了（早上、傍晚、晚上，或過了午夜換成下雨的那一天）：人在陽台就重畫
setInterval(() => {
  if (typeof roomId === 'undefined' || roomId !== 'balcony' || document.hidden || typeof ydC !== 'function') return;
  if (blNowKey(ydC()) !== blKey) fixPaint();
}, 30000);
// 晚上沒下雨：偶爾有流星劃過陽台外面的天空
setInterval(() => {
  if (typeof roomId === 'undefined' || roomId !== 'balcony' || document.hidden || REDUCE || Math.random() > .35) return;
  const v = room.querySelector('.bl-view'); if (!v || v.querySelector('.shoot') || typeof ydC !== 'function') return;
  const c = ydC(); if (!c.dark || c.wet) return;
  const s = document.createElement('i'); s.className = 'shoot';
  s.style.left = (10 + Math.random() * 60) + '%'; s.style.top = (8 + Math.random() * 30) + '%';
  v.appendChild(s); setTimeout(() => s.remove(), 1300);
}, 6000);

/* 小屋地圖上的陽台（160×90，跟其他房間一樣的紙雕畫法） */
HM_ART.balcony = () => hR(0, 0, 160, 46)('sky')
  + hFade(hC(126, 14, 7)('sun'), .9) + hL(hAll(hE(34, 16, 12, 4.5), hE(44, 13, 8, 4.5)), 'cloud', .5) + hL(hE(92, 24, 9, 3.4), 'cloud', .4)
  + hRoomEdge(160, 90, 58)
  + hL(hR(0, 37, 160, 3.4, 1.2), 'wood2', .6) + Array.from({length: 13}, (_, i) => hR(4 + i * 12.6, 40, 2.4, 8, .6)('wood')).join('') + hR(0, 46, 160, 2.4)('wood2')
  + hL(hAll(hR(14, 66, 12, 10, 2), hR(32, 70, 9, 6, 2)), 'a1', .8) + hL(hAll(hC(20, 61, 6), hC(36.5, 66, 4.4)), 'leaf', .7)
  + hR(78, 72, 2.2, 6)('wood2') + hR(120, 72, 2.2, 6)('wood2') + hL(hR(70, 66, 56, 6, 3), 'a2', 1) + hL(hR(64, 56, 8, 14, 3.5), 'a2', .8);

/* 陽台的小事（跟廚房、閣樓一樣：陽台開了，那幾隻在家，「今天的小事」有機會抽到） */
EVENTS.push(
  {id: 'bal-sloth', d: ['sloth'], when: 'balcony', t: '薯餅趴在陽台的扶手上看雲，看著看著睡著了。', end: '幫牠蓋了一條小毯子。雲還在慢慢飄。'},
  {id: 'bal-nyanko', d: ['nyanko'], when: 'balcony', t: '貓咪老師說陽台是曬太陽最好的位置，誰都不准搶。', end: '陪牠曬了一下午，牠的毛摸起來暖暖的。'},
  {id: 'bal-dog', d: ['dog'], when: 'balcony', t: '皮蛋幫陽台的盆栽澆水，一次倒了好多好多水。', end: '盆栽喝飽了，地板也喝飽了。'},
  {id: 'bal-dino', d: ['dino'], when: 'balcony', t: '龍龍對著外面大喊一聲，想聽有沒有回音。', end: '沒有回音，只有遠遠的幾隻鳥飛走了。'},
);
