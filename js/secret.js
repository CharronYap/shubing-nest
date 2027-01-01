/* 小發現：藏在小窩裡的幾件小事（1224 第二批）
   使用者 12/24：「在現有場景中加入可以透過觀察、點擊物件……時間及天氣發現的隱藏事件。例如星光瓶、神秘紙條、樹洞、流星……衣櫃裡的聲音」
   「彩蛋應有合理線索，避免完全依賴毫無提示的隨機點擊」。
   - 每一件畫面上都看得到東西（發光、在晃、有流星），不是亂點才會出現；還沒找到的，在「小發現」那一頁各有一句線索。
   - 小發現從小屋地圖最下面打開。找到了只是記下來、多一句小故事，沒有幣、沒有期限，什麼時候找都可以，找過的還是可以再看一次。
   - 花園晚上的螢火蟲（沒下雨的晚上都有）本身就是景色，不找也看得到。
   記在 S.album.life.eggs = {代號: '哪一天找到'}（album 在雲端規則的白名單裡）；兩台合併時兩邊的都留（js/life.js 的 lifeMerge）。
   去朋友家、看明信片的時候不出現。 */
const SC_EGGS = {
  jar: ['星星的形狀', '沒下雨的晚上，花園裡有東西在發光。一隻一隻點點看。', '螢火蟲排成一顆星星，亮了好一下才散開。'],
  wish: ['對流星許願', '晚上在陽台等一等。有東西劃過天空的時候，點一下天空。', '流星劃過去的時候，你許了一個願。不能說出來喔。'],
  knock: ['衣櫃裡的聲音', '晚上衣櫃偶爾會自己晃一下。趁它在晃的時候打開看看。', '衣櫃裡掉出皮蛋的另一隻拖鞋。原來是它卡住了門。'],
  snail: ['躲雨的小客人', '下雨天，花園的大樹下有誰在躲雨。', '小蝸牛在樹下躲雨。牠對你點點頭，又慢慢往前走。'],
  note: ['亮亮的紙條', '把臥室的燈關掉，角落有一點點亮亮的。', '紙條上寫著：「晚安，明天也一起玩喔。」是薯餅的字。'],
};
const SC_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.500l2.300 5 5.400.600-4 3.700 1.100 5.400L12 15.500l-4.800 2.700 1.100-5.400-4-3.700 5.400-.600z"/></svg>';
const scData = () => { const a = S.album = S.album || {}; const d = (a.life && typeof a.life === 'object' && !Array.isArray(a.life)) ? a.life : (a.life = {}); if (!d.eggs || typeof d.eggs !== 'object' || Array.isArray(d.eggs)) d.eggs = {}; return d.eggs; };
const scHas = k => !!scData()[k];
let scMsgT = 0;
function scMsg(text){
  let el = document.getElementById('scMsg');
  if (!el){ el = document.createElement('div'); el.id = 'scMsg'; el.className = 'sc-msg'; el.setAttribute('role', 'status'); screen.appendChild(el); }
  el.textContent = text; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  clearTimeout(scMsgT); scMsgT = setTimeout(() => el.classList.remove('on'), 5200);
}
function scFound(k){
  const e = SC_EGGS[k]; if (!e) return;
  const first = !scHas(k);
  if (first){ scData()[k] = todayStr(); save(); }
  scMsg(e[2] + (first ? '（記在小發現裡了）' : ''));
  try { if (first && typeof music !== 'undefined' && music.chime) music.chime(3); } catch (err) {}
}

/* ---------- 房間裡的東西 ---------- */
const SC_FF = [[14, 44], [30, 60], [47, 38], [63, 66], [78, 48], [90, 62]];   // 螢火蟲的位置（左、上，百分比）
const SC_SNAIL = '<svg viewBox="0 0 40 26"><path d="M5 22c0-3 3-5 7-5h16c4 0 7-3 7-7" fill="none" stroke="#e8c98a" stroke-width="5" stroke-linecap="round"/><circle cx="17" cy="13" r="9" fill="#c98f56"/><path d="M17 13m-5 0a5 5 0 1 0 5-5" fill="none" stroke="#8a5a2e" stroke-width="2" stroke-linecap="round"/><path d="M34 9l2-5M36 11l4-3" stroke="#e8c98a" stroke-width="1.800" stroke-linecap="round"/><circle cx="36" cy="3.500" r="1.300" fill="#5a3a26"/><circle cx="40" cy="7.500" r="1.300" fill="#5a3a26"/></svg>';
const SC_NOTE = '<svg viewBox="0 0 30 24"><path d="M3 6l22-3 2 15-22 3z" fill="#fff6c8"/><path d="M8 10l12-1.500M8.500 14l9-1.200" stroke="#d9b65a" stroke-width="1.600" stroke-linecap="round"/></svg>';
let scKey = '', scGot = 0, scShootAt = 0, scKnockUntil = 0, scBusy = false;
function scWant(){
  if (VISIT || typeof roomId === 'undefined' || (typeof page !== 'undefined' && page !== 'room')) return '';
  const night = isNight(), wet = typeof skyWeather === 'function' && skyWeather() === 'rain', off = room.classList.contains('off');
  if (roomId === 'yard') return night && !wet ? 'ff' : wet ? 'snail' : '';
  if (roomId === 'balcony') return night && !wet ? 'sky' : '';
  if (roomId === 'bed') return off ? 'note' : '';
  return '';
}
function scPaint(){
  room.querySelectorAll('.scx').forEach(e => e.remove());
  const w = scWant(); scKey = roomId + '|' + w; scGot = 0; scBusy = false;
  const add = (cls, html, style, label, fn) => {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'fx scx ' + cls; el.innerHTML = html; el.setAttribute('style', style); el.setAttribute('aria-label', label); el.onclick = fn;
    room.appendChild(el); return el;
  };
  if (w === 'ff') SC_FF.forEach(([x, y], i) => add('sc-ff', '<i></i>', `left:${x}%;top:${y}%;--d:${(7 + i * 1.3).toFixed(1)}s;--o:${(-i * 1.7).toFixed(1)}s`, '螢火蟲', e => scFireTap(e.currentTarget)));
  else if (w === 'snail') add('sc-snail', SC_SNAIL, 'left:26.5%;width:6.5%;top:calc(var(--wh,52%) + 5.6%)', '樹下的小蝸牛', () => scFound('snail'));
  else if (w === 'sky') add('sc-sky', '', 'left:50%;width:100%;top:0;height:calc(var(--wh,52%)*.72)', '陽台外面的夜空', scSkyTap);
  else if (w === 'note') add('sc-note', SC_NOTE, 'left:9%;width:7%;bottom:5%', '地上亮亮的紙條', () => scFound('note'));
}
function scFireTap(el){
  if (scBusy || el.classList.contains('got')) return;
  el.classList.add('got'); scGot++;
  if (scGot < 5) return;
  // 五隻都點到了：全部飛到中間排成一顆星星
  scBusy = true;
  const pts = [[50, 22], [44, 30], [56, 30], [46, 38], [54, 38], [50, 31]];
  room.querySelectorAll('.sc-ff').forEach((f, i) => { f.classList.add('got', 'star'); f.style.left = pts[i % 6][0] + '%'; f.style.top = pts[i % 6][1] + '%'; });
  setTimeout(() => scFound('jar'), 1500);
  setTimeout(() => { if (scKey.endsWith('|ff')) scPaint(); }, 7500);
}
function scSkyTap(e){
  const hit = Date.now() - scShootAt < 4000;
  const r = room.getBoundingClientRect(), s = document.createElement('i'); s.className = 'sc-tw scx';
  s.style.left = ((e.clientX - r.left) / r.width * 100) + '%'; s.style.top = ((e.clientY - r.top) / r.height * 100) + '%';
  room.appendChild(s); setTimeout(() => s.remove(), 900);
  if (hit){ scShootAt = 0; scFound('wish'); }
}
// 衣櫃：晚上偶爾自己晃一下
function scKnock(){
  if (VISIT || !isNight() || Date.now() < scKnockUntil + 20000 || typeof items === 'undefined') return;
  if ((typeof skitOn !== 'undefined' && skitOn) || (typeof cbRun !== 'undefined' && cbRun) || (typeof page !== 'undefined' && page !== 'room')) return;   // 演出中、不在房間：不敲
  const it = items.find(i => i.kind === 'furn' && i.id === 'closet'); if (!it) return;
  if (Math.random() > (scHas('knock') ? .02 : .06)) return;
  const el = typeof elFor === 'function' ? elFor(it) : null; if (!el) return;
  scKnockUntil = Date.now() + 9000;
  el.classList.add('sc-knock'); setTimeout(() => el.classList.remove('sc-knock'), 9000);
  try { say(it, '叩、叩。'); } catch (e) {}
}
{
  const prev = typeof onFurnTap === 'function' ? onFurnTap : null;
  onFurnTap = function(it){
    if (!VISIT && it && it.id === 'closet' && Date.now() < scKnockUntil){ scKnockUntil = Date.now() - 9000; const el = typeof elFor === 'function' ? elFor(it) : null; if (el) el.classList.remove('sc-knock'); scFound('knock'); return true; }
    return prev ? prev(it) : false;
  };
}
if (typeof fixPaint === 'function'){ const fp = fixPaint; fixPaint = function(){ fp.apply(this, arguments); try { scPaint(); } catch (e) {} }; }
setInterval(() => {
  if (document.hidden || typeof roomId === 'undefined') return;
  try {
    const k = roomId + '|' + scWant();
    if (k !== scKey || (!k.endsWith('|') && !room.querySelector('.scx'))) scPaint();
    scKnock();
  } catch (e) {}
}, 1500);
// 陽台的流星（js/balcony.js 畫的）：記下最後一次出現的時間，慢一點點才點也算
setInterval(() => { if (scKey === 'balcony|sky' && room.querySelector('.shoot')) scShootAt = Date.now(); }, 300);

/* ---------- 小發現那一頁 ---------- */
function scOpen(){
  const d = scData(), ks = Object.keys(SC_EGGS), n = ks.filter(k => d[k]).length;
  openSheet(`<div class="hd">${SC_ICON}<span>小發現　${n} / ${ks.length}</span></div>
    <div class="er-box sc-box">
      <p class="sc-top">小窩裡藏著幾件小事。不用急，哪一天遇到都可以。</p>
      ${ks.map(k => { const e = SC_EGGS[k], ok = d[k]; return `<div class="sc-row ${ok ? 'ok' : ''}"><b>${ok ? e[0] : '？？？'}</b><p>${ok ? e[2] : e[1]}</p>${ok ? `<small>${String(ok).slice(5).replace('-', ' 月 ')} 日找到</small>` : ''}</div>`; }).join('')}
    </div>`);
}
if (typeof mapOpen === 'function'){
  const prev = mapOpen;
  mapOpen = function(){
    const r = prev.apply(this, arguments);
    const hm = document.querySelector('#sheet .hm');
    if (hm && !VISIT && !hm.querySelector('[data-scopen]')){
      const h = `<button type="button" class="btn gd-in" data-scopen="1">${SC_ICON}<span>小發現</span></button>`, g = hm.querySelector('[data-setopen]') || hm.querySelector('[data-gdopen]');
      if (g) g.insertAdjacentHTML('beforebegin', h); else hm.insertAdjacentHTML('beforeend', h);
    }
    return r;
  };
  document.getElementById('sheet').addEventListener('click', e => { if (e.target.closest('[data-scopen]')) scOpen(); });
}
