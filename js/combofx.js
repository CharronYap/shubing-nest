/* ================= 湊齊一組家具，娃娃真的坐過去（2026-12-22 使用者：「湊齊一組家具時，房間裡有畫面」「讓娃娃真的坐過去一起喝茶」） =================
   六組跟 js/combo.js 一樣。那一組在你看的這一間擺齊了，娃娃走過去、拿著東西、講幾句，二十幾秒後各自散開。
   什麼時候演：
   - 剛擺上最後一件：馬上演一次，那幾件家具閃一下星星。
   - 做了那一組的小事：關掉清單就演。那一組在別間的話，下次走進那一間才演。
   - 已經發現過的：看著那一間的時候偶爾自己演（進房間 40～80 秒後，之後 6～10 分鐘一次）。
   原本的主角不在這一間、在睡覺：換這一間別的娃娃上場，說的是每一隻都能說的那句（any）。一隻都沒有就不演。
   抓起其中一隻、換房間、搬走家具、小劇場開演：馬上收掉。只是畫面，不給幣、不存檔；去朋友家、關掉「讓娃娃自己玩」不演。
   step：[第幾秒, 第幾隻, 台詞, 表情]。at：去哪裡（side 家具的左右兩邊、seat 坐上去）。prop 拿的東西。fx 家具上的小特效。 */
Object.assign(SKFX_PROP, {
  tea: ['<svg viewBox="0 0 26 24"><path d="M3 8h16v6a7 7 0 01-7 7h-2a7 7 0 01-7-7z" fill="#fffaf0"/><path d="M19 10h1.500a3 3 0 010 6H18" fill="none" stroke="#fffaf0" stroke-width="2.200"/><path d="M4.500 9.500h13" stroke="#c98a4b" stroke-width="2.600" stroke-linecap="round"/><circle cx="8" cy="15" r="1.500" fill="#ff9fb5"/><circle cx="13.500" cy="15" r="1.500" fill="#ff9fb5"/><path d="M9 5q1-2 0-3.500M13 5q1-2 0-3.500" stroke="#fff" stroke-width="1.500" fill="none" stroke-linecap="round"/></svg>', 'hand'],
  cake: ['<svg viewBox="0 0 30 26"><path d="M3 12L24 6q4 1 4 6v11H3z" fill="#fff1d6"/><path d="M3 12L24 6q4 1 4 6z" fill="#ffb3c4"/><path d="M3 17.500h25" stroke="#ff8a9c" stroke-width="2.400"/><circle cx="19" cy="5.500" r="3.400" fill="#e5484d"/><path d="M17.500 2.500l3-1.500" stroke="#5fae5a" stroke-width="1.600" stroke-linecap="round"/></svg>', 'hand'],
  marsh: ['<svg viewBox="0 0 36 30"><path d="M3 27L25 10" stroke="#8a5a45" stroke-width="2.400" stroke-linecap="round"/><rect x="19" y="2" width="13" height="11" rx="4" fill="#fffaf0" transform="rotate(-38 25 8)"/><path d="M22 4.500q4-2.500 7 0" stroke="#d9944a" stroke-width="2.400" fill="none" stroke-linecap="round"/></svg>', 'hand'],
  corn: ['<svg viewBox="0 0 26 30"><g fill="#fff1b8"><circle cx="7" cy="8" r="4"/><circle cx="13" cy="5.500" r="4.400"/><circle cx="19" cy="8" r="4"/></g><path d="M3 10h20l-2.500 18h-15z" fill="#fffaf0"/><path d="M7.500 10l1.200 18M13 10v18M18.500 10l-1.200 18" stroke="#ff8a66" stroke-width="2.800"/></svg>', 'hand'],
  ladle: ['<svg viewBox="0 0 32 28"><path d="M27 3L14 16" stroke="#8a5a45" stroke-width="3" stroke-linecap="round"/><path d="M3 15h14a7 7 0 01-14 0z" fill="#9aa3b8"/><path d="M4.500 15.500h11" stroke="#ffb27a" stroke-width="2.400" stroke-linecap="round"/></svg>', 'hand'],
});
const CBFX = {
  'cb-tea': {at: 'puddingtable', prop: ['cake', 'tea'], fx: {puddingtable: 'steam'}, any: '茶好香，再來一杯。',
    step: {piggy: [[1, '最大塊的蛋糕是我的。', ''], [10, '茶要趁熱喝喔。', '']], nyanko: [[5.5, '哼，有草莓的那塊給本大爺。', ''], [15, '下次記得準備饅頭。', 'heart']]}},
  'cb-camp': {at: 'campfire', prop: ['marsh', 'marsh'], fx: {campfire: 'fire'}, any: '棉花糖烤得剛剛好。',
    step: {dog: [[1, '汪！棉花糖烤好了！', 'heart'], [10, '汪！再講一個！', '']], dino: [[5.5, '我來講一個很可怕的鬼故事。', ''], [15, '咦，你怎麼都沒有嚇到？', 'q']]}},
  'cb-space': {at: 'rocketbed', seat: 1, prop: [''], fx: {rocketbed: 'rocket', planetlamp: 'twinkle'}, any: '從這裡看得到整個宇宙。',
    step: {snoopy: [[1, '各就各位，準備倒數。', ''], [4, '三', ''], [5.2, '二', ''], [6.4, '一', ''], [7.6, '出發！', 'spark'], [12, '報告，已經離開地球了。', 'idea'], [17, '今天風太大，明天再降落。', '']]}},
  'cb-movie': {at: 'sofa', seat: 1, prop: ['corn', ''], fx: {tv: 'tv'}, any: '這部電影好好看。',
    step: {sloth: [[1, '這一段我最喜歡了。', 'heart'], [10, '爆米花分你一半。', ''], [18, '', 'zzz']], egg: [[5.5, '遙控器好遠，不要換台喔。', ''], [16, '', 'zzz']]}},
  'cb-dinner': {at: 'dinetable', one: 'stove', prop: ['ladle', ''], fx: {stove: 'steam', dinetable: 'steam'}, any: '聞起來好香喔。',
    step: {piggy: [[1, '今天的菜都是特價買的。', ''], [10, '湯好了，可以開動了。', 'spark']], egg: [[5.5, '盤子留一個位子給我躺。', ''], [15, '吃飽可以直接躺著嗎？', 'q']]}},
  'cb-coffee': {at: 'cafebar', prop: ['cocoa', 'cocoa'], fx: {espresso: 'steam', cafebar: 'steam'}, any: '早上的咖啡最香了。',
    step: {snoopy: [[1, '這杯上面畫的是我。', 'idea'], [10, '喝完就來寫新的一章。', '']], sloth: [[5.5, '好香喔，我要慢慢喝。', 'heart'], [15, '喝完了還是好想睡。', 'zzz']]}},
  // 1224 多四組（js/combo.js）。when:'night' 晚上才演（流星要天黑才看得到）；書是 js/lifeact.js 加的道具
  'cb-read': {at: 'readchair', seat: 1, prop: ['book', 'book'], fx: {readlamp: 'twinkle'}, any: '這本書好好看。',
    step: {snoopy: [[1, '讀書會開始，請保持安靜。', ''], [10, '這一段是我寫的，很感人。', 'spark']], nyanko: [[5.5, '哼，本大爺只聽有吃的那章。', ''], [16, '', 'zzz']]}},
  'cb-star': {at: 'lounger', seat: 1, when: 'night', prop: ['', ''], fx: {telescope: 'twinkle', starlight: 'twinkle'}, any: '今天的星星好亮。',
    step: {nyanko: [[1, '今晚的星星還不錯。', ''], [9, '喂，流星。快許願。', 'shock'], [16, '本大爺才沒有許願。', '']], sloth: [[5, '那顆星星走得比我還慢耶。', ''], [12, '等一下，我還沒想好願望。', 'sweat']]}},
  'cb-rain': {at: 'puddlecushion', seat: 1, prop: ['', ''], fx: {dropchime: 'twinkle'}, any: '下雨的聲音好舒服。',
    step: {platy: [[1, '你聽，風鈴在唱歌。', 'note'], [10, '雨的味道我最喜歡了。', 'heart']], egg: [[5.5, '下雨天不用出門，真好。', ''], [15, '我數到第三滴就累了。', '']]}},
  'cb-cake': {at: 'puddingtable', one: 'stove', prop: ['ladle', 'cake'], fx: {stove: 'steam', puddingtable: 'steam'}, any: '蛋糕聞起來好香。',
    step: {sloth: [[1, '麵粉要慢慢倒喔。', ''], [10, '蛋糕烤好了，好香喔。', 'heart']], moodeng: [[5.5, '這個交給我！！', ''], [15, '我只踩到一點點！！', 'sweat']]}},
};
const CBFX_MS = 23000;
let cbRun = null, cbPend = null, cbAuto = 0, cbSeen = null, cbRoom = '';
const cbReady = () => COMBOS.filter(c => CBFX[c.id] && (CBFX[c.id].when !== 'night' || isNight()) && c.f.every(id => items.some(i => i.kind === 'furn' && i.id === id)));
const cbFree = it => !it.guest && !asleep(it.id) && !(RS[it.uid] && (RS[it.uid].busy || RS[it.uid].morn || RS[it.uid].woke)) && !(typeof duoT !== 'undefined' && duoT && (it === duoT.a || it === duoT.b));
function cbCast(c){
  const L = roamDolls().filter(cbFree), main = c.d.map(d => L.find(i => i.id === d)), rest = L.filter(i => !c.d.includes(i.id));
  return main.map(it => it || rest.shift()).filter(Boolean);
}
// 家具上的小特效
const CBFX_SVG = {
  steam: () => [0, 1, 2].map(i => `<b class="cbs n${i}"><svg viewBox="0 0 10 24"><path d="M5 23q-5-5 0-10t0-11" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/></svg></b>`).join(''),
  fire: () => '<b class="cbglow"></b>' + [0, 1, 2, 3].map(i => `<b class="cbdot n${i}"></b>`).join(''),
  tv: () => '<b class="cbtv"></b>',
  twinkle: () => [0, 1, 2].map(i => `<b class="cbstar n${i}">${SKFX_SVG.spark}</b>`).join(''),
  rocket: () => `<b class="cbflame"><svg viewBox="0 0 40 24"><path d="M40 3Q14 2 1 12q13 10 39 9z" fill="#ff8a66"/><path d="M40 7Q22 6 13 12q9 6 27 5z" fill="#ffd36e"/></svg></b>`,
};
function cbFx(f, k){
  const [w, h] = sizeOf(f), e = document.createElement('i'); e.className = 'cbfx k-' + k; e.setAttribute('aria-hidden', 'true'); e.innerHTML = CBFX_SVG[k]();
  e.style.left = f.x + '%'; e.style.top = roomY(f.y) + '%'; e.style.width = w + '%'; e.style.height = h + '%'; e.style.zIndex = zOf(f) + (k === 'rocket' ? 0 : 3);
  room.appendChild(e); return e;
}
// 站在家具的左邊、右邊；靠牆放不下就站到前面一點
function cbSpot(it, f, side){
  const w = sizeOf(f)[0], dw = sizeOf({kind: 'doll', id: it.id, x: 50, y: f.y, sit: null})[0], x = f.x + side * (w / 2 + dw * .32), cx = Math.max(10, Math.min(90, x));
  return [cx, Math.max(60, Math.min(95, f.y + (Math.abs(cx - x) > 4 ? 6 : 1)))];
}
function cbPlay(c, spark){
  const A = CBFX[c.id], L = cbCast(c); if (cbRun || !L.length) return false;
  const F = id => items.find(i => i.kind === 'furn' && i.id === id), run = cbRun = {c, L, r: roomId, t: [], el: [], end: Date.now() + CBFX_MS + 4000}, at = (s, fn) => run.t.push(setTimeout(() => { if (cbRun === run) try { fn(); } catch (e) { console.info('[combofx]', e); } }, s * 1000));
  if (spark) c.f.forEach(id => { const e = cbFx(F(id), 'twinkle'); setTimeout(() => e.remove(), 2600); });
  L.forEach((it, i) => {
    if (typeof lifeStop === 'function') lifeStop(it);   // 正在做的事先收掉（js/lifeact.js）
    const st = roamSt(it), f = F(i === 0 && A.one ? A.one : A.at); clearTimeout(st.timer); st.busy = false; st.rest = run.end;
    if (REDUCE) return;
    const free = A.seat && FURN[f.id].seats ? FURN[f.id].seats.map((_, k) => k).filter(k => !roamSeatTaken(f, k, it.uid) && !(run.k || []).includes(k)) : [];
    if (free.length){ (run.k = run.k || []).push(free[0]); if (!(roamPos(it)[2] === f)) roamSitOn(it, f, free[0]); return; }
    const [x, y] = cbSpot(it, f, L.length === 1 ? (f.x > 50 ? -1 : 1) : i === 0 ? -1 : 1);
    roamFree = true; try { roamHopTo(it, x, y, () => { try { if (typeof spinNear === 'function' && L[1 - i]) spinFacePal(it, L[1 - i]); } catch (e) {} }); } finally { roamFree = false; }
  });
  at(2.6, () => {   // 到了：拿東西、開始冒煙
    L.forEach((it, i) => { if (A.prop[i]) skfxProp(it.id, A.prop[i]); });
    if (c.id !== 'cb-space') Object.entries(A.fx).forEach(([id, k]) => run.el.push(cbFx(F(id), k)));
  });
  if (c.id === 'cb-space') at(2.6 + 7.6, () => { Object.entries(A.fx).forEach(([id, k]) => run.el.push(cbFx(F(id), k))); const e = elFor(F('rocketbed')); if (e && !REDUCE){ e.classList.add('cb-shake'); run.shake = e; } });
  L.forEach((it, i) => {
    const S0 = A.step[it.id];
    if (S0) S0.forEach(([s, t, m]) => at(2.6 + s, () => { if (t) roamSay(it, t); if (m) skfxMark(it.id, m); if (/^[三二一]$/.test(t) || t === '出發！') roamIdle(it, 'jump'); }));
    else at(3.6 + i * 6, () => roamSay(it, A.any));
  });
  at(CBFX_MS / 1000 + 2.6, () => cbStop());
  return true;
}
function cbStop(){
  const run = cbRun; if (!run) return; cbRun = null;
  run.t.forEach(clearTimeout); run.el.forEach(e => e.remove()); if (run.shake) run.shake.classList.remove('cb-shake');
  run.L.forEach(it => { const el = room.querySelector(`.it[data-u="${it.uid}"]`), st = RS[it.uid]; if (el) el.querySelectorAll('.skfx-prop').forEach(p => p.remove()); if (st && st.rest === run.end){ st.rest = 0; st.next = Date.now() + rnd(1, 4) * 1000; } });
}
function cbTick(){
  if (VISIT || window.PIC_LOCK){ cbStop(); cbSeen = null; return; }
  const run = cbRun, skit = typeof skitOn !== 'undefined' && skitOn;
  if (run && (run.r !== roomId || skit || !roamOn || page !== 'room' || run.L.some(it => !items.includes(it) || rvOut(it) || asleep(it.id)) || (drag && drag.moved && (run.L.includes(drag.it) || run.c.f.includes(drag.it.id))) || !run.c.f.every(id => items.some(i => i.id === id)))) cbStop();
  const L = cbReady(), now = Date.now(), ids = L.map(c => c.id);
  if (cbRoom !== roomId || !cbSeen){ cbRoom = roomId; cbSeen = new Set(ids); cbAuto = now + rnd(40, 80) * 1000; }
  else { ids.forEach(id => { if (!cbSeen.has(id)) cbPend = {id, spark: 1}; }); cbSeen = new Set(ids); }
  if (cbRun || skit || roamPaused()) return;
  if (cbPend){ const c = L.find(x => x.id === cbPend.id); if (c){ const p = cbPend; cbPend = null; if (cbPlay(c, p.spark)) cbAuto = now + rnd(360, 600) * 1000; } return; }
  if (now < cbAuto) return;
  cbAuto = now + rnd(360, 600) * 1000;
  const old = L.filter(comboSeen); if (old.length) cbPlay(old[Math.floor(Math.random() * old.length)]);
}
{ const prev = doEvent; doEvent = function(id){ const r = prev.apply(this, arguments); if (r === true && CBFX[id]) cbPend = {id}; return r; }; }
{ const prev = load; load = function(){ cbStop(); room.querySelectorAll('.cbfx').forEach(e => e.remove()); prev(); }; }
setInterval(() => { if (!document.hidden) try { cbTick(); } catch (e) { console.info('[combofx] 這一輪跳過', e); } }, 600);
