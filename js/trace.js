/* 生活的小東西（2026-12-25，P2 第一項）：娃娃做完一件事，留下一點點東西。
   使用者的改善計畫：「杯子、書、腳印這類短暫的東西」「只放在記憶體，每間最多 3 個，幾分鐘後自己收掉，不進存檔」。
   - 泡完茶留一個杯子、看完書書攤在旁邊、洗完澡地上有濕腳印、畫完圖留一張畫……做到一半被打斷的不會留。
   - 放在桌上的跟著桌子走；桌子被收走、搬去別間，上面的東西就一起不見。
   - 一間最多 TR_MAX 個，滿了先收最舊的；放 3～5 分半自己淡掉，腳印一分半就乾。
   - 有娃娃在整理、擦桌子，做完時把這一間留下的東西一起收乾淨。
   - 只在記憶體（TR），重新整理就沒有；不進存檔、不給幣。點不到（pointer-events:none），不會擋住娃娃和家具；拍照不會拍到。
   這個檔排在 js/atmos.js 後面：包住 lifeArrive（知道做的是什麼）、lifeOff（做完了）、render（桌子搬動時跟著走）。 */
const TR_MAX = 3, TR_MS = [180000, 330000], TR_WET = 90000, TR_P = .7;
const TR = {};        // 哪一間 → [{k 什麼, u 放在哪張桌子上（家具 uid，0 是地上）, dx 桌面上偏左或偏右, x, y, d 誰留的, t 什麼時候收, ms, el}]
/* w 寬（房間的 %），flat 貼在地上（娃娃和家具都蓋得過去） */
const TR_KIND = {
  cup: {w: 5.4, s: '<svg viewBox="0 0 30 24"><ellipse cx="13" cy="20.500" rx="12" ry="3" fill="#e8d8c2"/><path d="M4 7h18v7q0 6-6 6h-6q-6 0-6-6z" fill="#fffaf0"/><path d="M22 9.500q5-.5 5 3t-6 3.500" fill="none" stroke="#fffaf0" stroke-width="2.400"/><ellipse cx="13" cy="7.200" rx="9" ry="2.400" fill="#efe2cf"/><ellipse cx="13" cy="7.700" rx="6.500" ry="1.400" fill="#c98f56"/><path d="M5 12.500h16" stroke="#ff8a66" stroke-width="1.800"/></svg>'},
  plate: {w: 6.6, s: '<svg viewBox="0 0 36 16"><ellipse cx="18" cy="10" rx="16.500" ry="5" fill="#fffaf0"/><ellipse cx="18" cy="9.200" rx="11" ry="2.800" fill="#efe2cf"/><g fill="#c98f56"><circle cx="13" cy="9" r="1.100"/><circle cx="17" cy="10.200" r=".8"/><circle cx="21.500" cy="8.700" r="1.300"/><circle cx="24" cy="9.900" r=".7"/></g></svg>'},
  crumbs: {w: 6, flat: 1, s: '<svg viewBox="0 0 32 14"><g fill="#d9944a"><circle cx="6" cy="8" r="1.600"/><circle cx="11" cy="4.500" r="1.100"/><circle cx="14" cy="9.500" r="2.100"/><circle cx="20" cy="5.500" r="1.300"/><circle cx="24" cy="9.500" r="1.600"/><circle cx="28" cy="6" r="1"/></g></svg>'},
  book: {w: 8, s: '<svg viewBox="0 0 44 22"><path d="M3 12L22 7l19 5-19 8z" fill="#ff8a66"/><path d="M5 10.500q9-6 17-2.500 8-3.500 17 2.500l-17 7z" fill="#fffaf0"/><path d="M22 8v9.500" stroke="#d8c6ad" stroke-width="1.400"/><path d="M11 9.500l7 1.500M10.500 11.500l8 2M26 11l7-1.500M25.500 13.500l8-2" stroke="#c9b6a0" stroke-width="1.100" stroke-linecap="round"/></svg>'},
  draw: {w: 8.4, flat: 1, s: '<svg viewBox="0 0 44 24"><path d="M9 3l30 3-5 16L3 18z" fill="#fffaf0"/><path d="M12 15q3-8 7-4t6-3 4 7" fill="none" stroke="#7fb8c9" stroke-width="1.800" stroke-linecap="round"/><circle cx="31" cy="9.500" r="2" fill="#ffd34d"/><path d="M33 21l7-6 2.200 2.200-7 6z" fill="#ff8a66"/></svg>'},
  note: {w: 4.4, s: '<svg viewBox="0 0 22 18"><path d="M4 6l6-4 7 2 3 6-3 6-8 1-6-4z" fill="#fffaf0"/><path d="M10 2l1 6-7-2M11 8l9 2M11 8l-2 9M11 8l6 8" stroke="#d8c6ad" stroke-width="1.200" fill="none" stroke-linejoin="round"/></svg>'},
  ball: {w: 6, s: '<svg viewBox="0 0 26 26"><circle cx="13" cy="13" r="11.500" fill="#ff8a66"/><path d="M2.500 9.500q10.500 8 21 0" stroke="#fffaf0" stroke-width="3" fill="none"/><path d="M5 20q8-5 16 0" stroke="#ffd34d" stroke-width="2.600" fill="none"/></svg>'},
  slipper: {w: 7, s: '<svg viewBox="0 0 38 18"><path d="M3 13q0-4 6-4h13q13 0 13 5 0 3-4 3H7q-4 0-4-4z" fill="#8fd3ef"/><path d="M17 13q0-10 8-10 9 1 10 11z" fill="#5fa9c9"/><circle cx="26" cy="8" r="2.200" fill="#fffaf0"/></svg>'},
  blanket: {w: 13, flat: 1, s: '<svg viewBox="0 0 60 34"><path d="M5 17q0-4 5-4h40q6 0 6 5v8q0 5-6 5H10q-5 0-5-5z" fill="#9a86c4"/><path d="M4 9q0-5 6-5 20-3 40 0 6 0 6 5v9q0 5-6 5-20 3-40 0-6 0-6-5z" fill="#b9a6dc"/><path d="M16 4q-2 9 0 19M22 3.300q-2 10 0 20.500" stroke="#fffaf0" stroke-width="2.400" fill="none"/><path d="M56 9q-9 3-10 14" stroke="#9a86c4" stroke-width="1.800" fill="none" stroke-linecap="round"/><path d="M8 27h44" stroke="#b9a6dc" stroke-width="1.600" stroke-linecap="round"/></svg>'},
  drops: {w: 9, flat: 1, wet: 1, s: '<svg viewBox="0 0 40 14"><g fill="#bfe6f6" stroke="#fffaf0" stroke-width="1.200"><ellipse cx="13" cy="7.500" rx="9.500" ry="4"/><ellipse cx="28.500" cy="4.800" rx="4" ry="2"/><ellipse cx="33" cy="10.300" rx="2.800" ry="1.500"/></g><ellipse cx="10" cy="6.200" rx="3.200" ry="1.100" fill="#fff"/></svg>'},
  steps: {w: 7, flat: 1, wet: 1, s: '<svg viewBox="0 0 26 14"><g fill="#d6f0fa" stroke="#6fb3d2" stroke-width=".6"><ellipse cx="8" cy="9.500" rx="4" ry="2.400"/><circle cx="4" cy="5.800" r="1.300"/><circle cx="8" cy="4.800" r="1.400"/><circle cx="12" cy="5.800" r="1.300"/><ellipse cx="19" cy="6.300" rx="3.500" ry="2"/><circle cx="15.700" cy="3" r="1.100"/><circle cx="19" cy="2.200" r="1.200"/><circle cx="22.300" cy="3" r="1.100"/></g></svg>'},
};
// 做的是哪一件事 → 留下什麼。先看事情的名字，再看手上拿的；寫空字串的不留
const TR_ID = {nap: 'blanket', water: 'drops', write: 'note', doodle: 'draw', toybox: 'ball', treasure: 'slipper', tidy: '', 'c-wipe': '', cook: '', invent: ''};
const TR_PROP = {tea: 'cup', cocoa: 'cup', plate: 'plate', cookie: 'crumbs', book: 'book', sketch: 'draw'};
const TR_DESK = {table: .8, puddingtable: .84, dinetable: .72, stumptable: .8, cafebar: .9};   // 桌面在這張桌子的多高（從桌腳往上算）
const trKind = a => a.id === 'c-bath' ? (a.prop === 'towel' ? 'steps' : '') : a.id in TR_ID ? TR_ID[a.id] : TR_PROP[a.prop] || '';
const trList = r => TR[r] = TR[r] || [];
const trHere = () => !(typeof VISIT !== 'undefined' && VISIT);
const trClamp = (v, a, b) => Math.max(a, Math.min(b, v));
let trT = 0;
function trDrop(o){ if (o.el){ o.el.remove(); o.el = null; } }
function trEl(o, x, y, z, w){
  if (!o.el || !o.el.isConnected){
    o.el = document.createElement('i'); o.el.className = 'tr-i k-' + o.k; o.el.setAttribute('aria-hidden', 'true');
    o.el.innerHTML = o.k === 'steps' ? o.path.map(([dx, dy]) => `<b style="left:${dx}%;top:${dy}%">${TR_KIND.steps.s}</b>`).join('') : TR_KIND[o.k].s;
    room.appendChild(o.el);
  }
  const s = o.el.style; s.left = x + '%'; s.top = roomY(y) + '%'; s.zIndex = z; if (w) s.width = w + '%';
}
// 照現在的樣子畫一次：過期的收掉、桌子不在的收掉、快乾的腳印淡一點。畫房間、拖家具的時候都會叫，沒有留下的東西就什麼都不做
function trPaint(){
  if (!trHere()){ room.querySelectorAll('.tr-i').forEach(e => e.remove()); return; }
  Object.keys(TR).forEach(r => { if (r !== roomId) TR[r].forEach(trDrop); });
  const l = TR[roomId]; if (!l || !l.length) return;
  const now = Date.now();
  TR[roomId] = l.filter(o => {
    const f = o.u ? items.find(i => i.uid === o.u && i.kind === 'furn' && i.id === o.f) : null, K = TR_KIND[o.k];
    if (now >= o.t || (o.u && !f)){ trDrop(o); return false; }
    if (f){ const [w, h] = sizeOf(f); trEl(o, f.x + o.dx * w, roomV(roomY(f.y) - TR_DESK[f.id] * h), zOf(f) + 1, K.w * depth(f.y)); }
    else if (o.k === 'steps') trEl(o, 0, WALL_V, 7);
    else trEl(o, o.x, o.y, K.flat ? 7 : 20 + Math.round(o.y * 3), K.w * depth(o.y));
    const left = o.t - now; o.el.style.opacity = K.wet ? Math.max(.25, Math.min(1, Math.ceil(left / o.ms * 4) / 4)) : left < 2500 ? 0 : 1;
    return true;
  });
  trWait();
}
// 有東西的時候才有計時：到下一次要變淡或要收掉的時間再醒來
function trWait(){
  clearTimeout(trT); const l = TR[roomId]; if (!l || !l.length) return;
  const now = Date.now();
  trT = setTimeout(trPaint, Math.max(400, Math.min(...l.map(o => { const left = o.t - now; return TR_KIND[o.k].wet ? left % (o.ms / 4) + 60 : left > 2500 ? left - 2400 : left + 60; }))));
}
function trAdd(o){
  const l = trList(roomId), K = TR_KIND[o.k]; if (!K) return null;
  // 同一隻留同一樣的：換成新的這一個，不要一隻擺三個杯子
  const same = l.findIndex(p => p.k === o.k && p.d === o.d); if (same >= 0) trDrop(l.splice(same, 1)[0]);
  while (l.length >= TR_MAX) trDrop(l.shift());
  o.ms = K.wet ? TR_WET : TR_MS[0] + Math.random() * (TR_MS[1] - TR_MS[0]); o.t = Date.now() + o.ms;
  l.push(o); trPaint(); return o;
}
// 這一間留下的東西全部收掉（有娃娃在整理）：先淡掉再拿走
function trClear(){
  const l = TR[roomId]; if (!l || !l.length) return 0;
  const n = l.length, t = Date.now() + 900; l.forEach(o => { o.t = Math.min(o.t, t); if (o.el) o.el.style.opacity = 0; });
  clearTimeout(trT); trT = setTimeout(trPaint, 960); return n;
}
// 做完一件事：看是什麼、在哪裡，留下來
function trLeave(it, a, f, from){
  if (!trHere() || !roamHas(it)) return null;
  const k = trKind(a); if (!k) return null;
  const [x, y, sf] = roamPos(it), fy = trClamp(sf ? sf.y + 3 : y + 1.5, 62, 95), side = x > 50 ? -1 : 1, o = {k, d: it.id, u: 0};
  if (f && TR_DESK[f.id] && (k === 'cup' || k === 'plate' || k === 'book')){
    const used = trList(roomId).filter(p => p.u === f.uid).map(p => p.dx), free = [-.18, .16, 0].find(d => !used.some(u => Math.abs(u - d) < .1));
    return trAdd({...o, u: f.uid, f: f.id, dx: free === undefined ? 0 : free});
  }
  if (k === 'plate') o.k = 'crumbs';   // 沒有桌子：盤子不放地上，只掉一點餅乾屑
  if (k === 'steps'){
    if (!from || !items.includes(from)) return null;
    // 從浴缸前面走到擦乾的地方，一路濕濕的
    const x0 = from.x, y0 = trClamp(from.y + 3, 60, 95), n = trClamp(Math.round(Math.hypot(x - x0, fy - y0) / 9) + 1, 2, 6), top = WALL * 100;
    o.path = Array.from({length: n}, (_, i) => { const q = (i + .5) / n; return [x0 + (x - x0) * q, (roomY(y0 + (fy - y0) * q) - top) / (100 - top) * 100]; });
    return trAdd({...o, x, y: fy});
  }
  if (k === 'blanket' && f) return trAdd({...o, x: f.x, y: f.y - 1});
  if (k === 'drops' && f) return trAdd({...o, x: trClamp(f.x + side * 4, 8, 92), y: trClamp(f.y + 2, 60, 95)});
  return trAdd({...o, x: trClamp(x + side * 9, 8, 92), y: fy});
}
{
  // 到了、開始做：記下是哪一件事、哪一件家具、什麼時候會做完
  const prevA = lifeArrive;
  lifeArrive = function(it, st, a, f, pal, hold){
    const r = prevA.apply(this, arguments);
    if (st.life === a.id) st.tr = {a, f, end: Date.now() + hold, from: a.id === 'c-bath' && st.chain ? (st.chain.plan[0] || {}).f : null};
    return r;
  };
  // 收掉的時候：做滿了才留；中途被點、被拖、開演就什麼都不留
  const prevO = lifeOff;
  lifeOff = function(it, st){
    const t = st.tr; st.tr = null; const r = prevO.apply(this, arguments);
    try {
      if (t && Date.now() >= t.end - 60){
        if (t.a.id === 'tidy' || (t.a.id === 'c-wipe' && t.a.same)) trClear();
        else if (Math.random() < TR_P) trLeave(it, t.a, t.f, t.from);
      }
    } catch (e) { console.info('[trace]', e); }
    return r;
  };
  const prevR = render;
  render = function(){ const r = prevR.apply(this, arguments); try { trPaint(); } catch (e) { console.info('[trace]', e); } return r; };
}
