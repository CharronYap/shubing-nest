/* 花園裡看得到的小事（1224 第三批）：池塘、花圃的組合、晚上樹上的貓頭鷹
   使用者 12/24：「新增花朵組合、天氣相關訪客、夜間螢火蟲、池塘小事件……花園應具有可觀察的生長變化，也應讓玩家透過合理線索發現稀有訪客」。
   原本的花圃、樹、點心盤、小客人、圖鑑都不動，這裡只多畫東西（包住 js/yard.js 的 ydPaint）。
   - 池塘可以點：水面一圈漣漪，照天氣和時間出現不一樣的東西（晴天小魚或蜻蜓、多雲落葉、下雨青蛙、晚上月亮的倒影）。
   - 晚上樹上有一雙眼睛，點了是貓頭鷹。
   - 花圃的組合：開著的花湊成某一種樣子（三朵一樣、最早的三種都開、六格全開、玫瑰薰衣草繡球），花圃上面多一群小東西在飛。花收掉就沒有了，再種就再有。
   看過的記在 S.album.life.yseen = {代號:'哪一天'}（兩台合併兩邊都留，js/life.js 的 lifeMerge），列在「小發現」那一頁下面；沒看過的有一句線索。
   沒有幣、沒有期限。去朋友家、看明信片時不出現。排在 js/secret.js 後面（用它的 scMsg 和小發現那一頁）。 */
const GD_SEEN = {
  fish: ['小魚', '晴天的白天，點一點池塘。', '一條小魚跳起來，又噗通一聲回去了。'],
  fly: ['蜻蜓', '晴天的白天，多點幾次池塘。', '蜻蜓在水面點了一下，飛走了。'],
  leaf: ['小船葉子', '多雲的白天，點一點池塘。', '一片葉子漂過水面，像一艘小船。'],
  frog: ['青蛙', '下雨天，點一點池塘。', '青蛙探出頭來，呱了一聲。'],
  moon: ['水裡的月亮', '沒下雨的晚上，點一點池塘。', '月亮的倒影晃了晃，又慢慢圓回來。'],
  owl: ['貓頭鷹', '晚上，花園的大樹上有一雙眼睛。', '貓頭鷹眨了一下眼睛。咕、咕。'],
  same3: ['蝴蝶來了', '花圃裡同時開著三朵一樣的花。', '三朵一樣的花一起開，蝴蝶都飛來了。'],
  trio: ['蜜蜂來了', '雛菊、鬱金香、向日葵同時開著。', '最早的三種花都開了，蜜蜂忙著採蜜。'],
  full: ['花瓣飄飄', '六格花圃全部同時開花。', '六格全部開花，花瓣跟著風飄起來。'],
  scent: ['好香的花圃', '玫瑰、薰衣草、繡球花同時開著。', '玫瑰、薰衣草和繡球花一起開，整個花園都香香的。'],
};
const gdData = () => { const a = S.album = S.album || {}; const d = (a.life && typeof a.life === 'object' && !Array.isArray(a.life)) ? a.life : (a.life = {}); if (!d.yseen || typeof d.yseen !== 'object' || Array.isArray(d.yseen)) d.yseen = {}; return d.yseen; };
function gdSee(k){
  const e = GD_SEEN[k]; if (!e) return;
  const first = !gdData()[k];
  if (first){ gdData()[k] = todayStr(); save(); }
  if (typeof scMsg === 'function') scMsg(e[2] + (first ? '（記在小發現裡了）' : ''));
}
const GD_SVG = {
  fish: '<svg viewBox="0 0 30 20"><path d="M4 10q7-8 15 0-8 8-15 0z" fill="#ff8a66"/><path d="M19 10l7-5v10z" fill="#ff8a66"/><circle cx="8.500" cy="9" r="1.200" fill="#23264a"/></svg>',
  fly: '<svg viewBox="0 0 34 20"><path d="M5 11h22" stroke="#4c9a78" stroke-width="2.600" stroke-linecap="round"/><ellipse cx="13" cy="6" rx="7" ry="3" fill="#fbf6ea" opacity=".85"/><ellipse cx="21" cy="6" rx="7" ry="3" fill="#fbf6ea" opacity=".85"/><circle cx="28" cy="11" r="2.400" fill="#4c9a78"/></svg>',
  leaf: '<svg viewBox="0 0 34 16"><path d="M3 10Q10 1 31 4q-7 11-28 6z" fill="#7cc46a"/><path d="M6 9.500Q16 7 28 5" stroke="#4f9a44" stroke-width="1.500" fill="none" stroke-linecap="round"/></svg>',
  frog: '<svg viewBox="0 0 30 22"><path d="M3 20a12 10 0 0 1 24 0z" fill="#6fb36a"/><circle cx="9" cy="8" r="4.500" fill="#6fb36a"/><circle cx="21" cy="8" r="4.500" fill="#6fb36a"/><circle cx="9" cy="8" r="2" fill="#23264a"/><circle cx="21" cy="8" r="2" fill="#23264a"/><path d="M10 16q5 3 10 0" stroke="#3f7a44" stroke-width="1.600" fill="none" stroke-linecap="round"/></svg>',
  moon: '<svg viewBox="0 0 30 16"><ellipse cx="15" cy="8" rx="9" ry="5" fill="#fff3a8" opacity=".85"/><ellipse cx="15" cy="8" rx="13" ry="7" fill="none" stroke="#fff3a8" stroke-width="1" opacity=".45"/></svg>',
  owl: '<svg viewBox="0 0 30 16"><circle cx="9" cy="8" r="6" fill="#fff3a8"/><circle cx="21" cy="8" r="6" fill="#fff3a8"/><circle cx="9" cy="8" r="2.600" fill="#23264a"/><circle cx="21" cy="8" r="2.600" fill="#23264a"/></svg>',
  bfly: c => `<svg viewBox="0 0 24 18"><path d="M12 9C8 1 2 3 3.500 8c.600 2 3.500 2.600 8.500 1zM12 9c4-8 10-6 8.500-1-.600 2-3.500 2.600-8.500 1z" fill="${c}"/><path d="M12 9.600c-4 1-5.600 4-4 5.600 1.600 1.200 3.400-1 4-5.600zM12 9.600c4 1 5.600 4 4 5.600-1.600 1.200-3.400-1-4-5.600z" fill="#ffd36e"/></svg>`,
  bee: '<svg viewBox="0 0 22 16"><ellipse cx="8" cy="4.500" rx="4" ry="2.600" fill="#fbf6ea" opacity=".9"/><ellipse cx="13" cy="4" rx="4" ry="2.600" fill="#fbf6ea" opacity=".9"/><ellipse cx="11" cy="10" rx="6.500" ry="4.600" fill="#ffd36e"/><path d="M9 6v8M13 6v8" stroke="#23264a" stroke-width="1.700"/></svg>',
  petal: c => `<svg viewBox="0 0 12 12"><path d="M6 1q5 4 0 10-5-6 0-10z" fill="${c}"/></svg>`,
  puff: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5" fill="#f6c8dc" opacity=".7"/></svg>',
};
// 現在花圃開著的花湊成哪一種（一次只演一種，稀有的優先）
function gdCombo(){
  if (VISIT || !S.yard || !Array.isArray(S.yard.bed)) return '';
  const open = S.yard.bed.filter(b => b && ydStage(b) === 3).map(b => b.k), n = k => open.filter(x => x === k).length, has = (...ks) => ks.every(k => open.includes(k));
  if (open.length >= 6) return 'full';
  if (has('rose', 'lav', 'hydr')) return 'scent';
  if (has('daisy', 'tulip', 'sunf')) return 'trio';
  if ([...new Set(open)].some(k => n(k) >= 3)) return 'same3';
  return '';
}
let gdLast = 0, gdBusy = false, gdComboSeen = '';
function gdPondTap(){
  if (gdBusy || Date.now() - gdLast < 2500) return;
  const c = ydC(), day = !c.dark, w = typeof skyWeather === 'function' ? skyWeather() : 'sun';
  const k = c.wet ? 'frog' : !day ? 'moon' : w === 'cloud' ? 'leaf' : (Math.random() < .6 ? 'fish' : 'fly');
  gdBusy = true; gdLast = Date.now();
  const p = room.querySelector('.gd-pond'); if (!p){ gdBusy = false; return; }
  p.insertAdjacentHTML('beforeend', `<i class="gd-rip"></i><i class="gd-pop gd-${k}">${GD_SVG[k]}</i>`);
  setTimeout(() => gdSee(k), 700);
  setTimeout(() => { p.querySelectorAll('.gd-rip,.gd-pop').forEach(e => e.remove()); gdBusy = false; }, 2600);
}
function gdPaint(){
  if (roomId !== 'yard' || VISIT) return;
  const c = ydC();
  const add = (cls, html, style, label, fn) => {
    const el = document.createElement(fn ? 'button' : 'div'); if (fn) el.type = 'button';
    el.className = 'fx ydx ' + cls; el.innerHTML = html; el.setAttribute('style', style);
    if (fn){ el.onclick = fn; el.setAttribute('aria-label', label); } else el.setAttribute('aria-hidden', 'true');
    room.appendChild(el); return el;
  };
  const base = n => `bottom:calc(100% - var(--wh,52%) - ${n}%)`;
  add('gd-pond', '', `left:85%;width:24%;height:9%;${base(23)}`, '池塘', gdPondTap);
  const pl = !VISIT && S.yard && S.yard.plate, owlDown = pl && pl.g === 'owl' && ydNow() >= pl.at && ydNow() < pl.till;   // 貓頭鷹飛下來吃點心的時候，樹上就沒有牠
  if (c.dark && !owlDown) add('gd-owl', GD_SVG.owl, `left:20.5%;width:4.200%;${base(-8.6)}`, '樹上的一雙眼睛', () => gdSee('owl'));
  const k = gdCombo();
  if (k){
    const xs = [36, 44, 52, 60, 68, 72], it = i => k === 'same3' ? GD_SVG.bfly(['#ff8a66', '#9fb4ea', '#f6a6c1'][i % 3]) : k === 'trio' ? GD_SVG.bee : k === 'full' ? GD_SVG.petal(['#f6a6c1', '#ffd36e', '#fbf6ea', '#e8647a'][i % 4]) : GD_SVG.puff;
    const n = k === 'full' ? 6 : k === 'scent' ? 5 : 4;
    for (let i = 0; i < n; i++) add('gd-fl gd-f-' + k, it(i), `left:${xs[i]}%;width:${k === 'full' ? 2.4 : k === 'scent' ? 4 : 4.6}%;${base(1 - (i % 3) * 3)};--d:${(3.4 + i * .7).toFixed(1)}s;--o:${(-i * .9).toFixed(1)}s`);
    if (gdComboSeen !== k){ gdComboSeen = k; setTimeout(() => { if (roomId === 'yard' && gdCombo() === k) gdSee(k); }, 900); }
  } else gdComboSeen = '';
}
{ const prev = ydPaint; ydPaint = function(){ prev.apply(this, arguments); try { gdPaint(); } catch (e) {} }; }
// 花開了、收成了：花圃的組合跟著換（原本的程式只在動到的時候重畫）
setInterval(() => { try { if (!document.hidden && roomId === 'yard' && !VISIT && (typeof page === 'undefined' || page === 'room')){ const k = gdCombo(), on = room.querySelector('.gd-fl'); if ((k && (!on || !on.classList.contains('gd-f-' + k))) || (!k && on)) ydPaint(); } } catch (e) {} }, 4000);

/* 小發現那一頁下面多一段「花園裡看到的」 */
if (typeof scOpen === 'function'){
  const prev = scOpen;
  scOpen = function(){
    prev.apply(this, arguments);
    const box = document.querySelector('#sheet .sc-box'); if (!box) return;
    const d = gdData(), ks = Object.keys(GD_SEEN), n = ks.filter(k => d[k]).length;
    box.insertAdjacentHTML('beforeend', `<div class="al-sec">花園裡看到的　${n} / ${ks.length}</div>` + ks.map(k => { const e = GD_SEEN[k], ok = d[k]; return `<div class="sc-row ${ok ? 'ok' : ''}"><b>${ok ? e[0] : '？？？'}</b><p>${ok ? e[2] : e[1]}</p>${ok ? `<small>${String(ok).slice(5).replace('-', ' 月 ')} 日看到</small>` : ''}</div>`; }).join(''));
  };
}
