/* 花園小客人的來訪照（FIX-06，2026-12-03）
   點心盤的小客人來了，自動留一張「那時候花園真的樣子」的照片，加上來的時間和一段小故事。不用按相機，人不在也會留。
   - 什麼時候記：客人到的那一刻（plate.at）小窩開著，就在那一刻記下花園的樣子（plate.sn）；那時候沒開（人不在），
     下次打開小窩時客人已經到了或走了，就用打開那一刻的花園，人不在的時候擺設不會變，所以就是客人來時的樣子。
     客人走了（ydGuestTick）才收進 S.yard.ph，跟留下的小東西一起。
   - 記什麼（場景和外觀的快照）：花園這間的家具、娃娃的位置、坐在哪、穿什麼戴什麼；花圃每一格種什麼、長到哪；樹上幾顆果子；
     白天還是晚上（照客人到的時間）；哪一種客人、吃什麼點心。之後換擺設、換衣服、花開了收了，舊照片都不會變。
   - 畫的時候：照 js/pic.js 的 photoScene，把房間暫時換成那一刻的花園（600×800，跟裝置無關）再拍，客人和點心照那時候畫。
     所以一定是花園、一定是那一刻，不能拿客廳或自己拍的照片代替。
   - 存在 S.yard.ph（整份存檔跟著帳號上雲端，換裝置、重新登入都在）。最多留 YD_PH_MAX 張，滿了丟最舊的。
     兩台合併：照 id 合在一起（yardMerge）。公開給朋友看的花園（waterPublic）不含照片。
   - 一張：{id, g 客人, k 點心, at 來, till 走, n 晚上 1, r 那天下雨 1（之後加的，舊照片沒有）, off 人不在 1, tn 樹上幾顆, bed '花.階段,,…'（6 格）, its '一件;一件'}
     一件 = uid,f 或 d,id,x,y,坐的家具 uid,第幾個位子,衣服,帽子（家具沒有衣服帽子）。用字串存，一張大約幾百個字。
   - 看：花園的本子（yardBookOpen）多一段「小客人來訪照」，點一張重畫、可以存下來。收客人留下的東西時，直接打開最新那張。
   - 相簿（2026-12-03 使用者問「小動物去花園吃點心的照片他會存到哪裡」）：娃娃那一排下面多一顆「花園小客人來訪照」，
     打開是全部的來訪照，照日期分段、新的在上面，可以只看某一種小客人；點一張打開大張的，可以存成照片（photoPreview）。 */
const YD_PH_MAX = 80;
const ydPh = () => { const y = S.yard; if (!Array.isArray(y.ph)) y.ph = []; return y.ph; };
const ydNightAt = t => { const h = new Date(t).getHours(); return h >= 19 || h < 5; };
const ydPhClean = s => String(s == null ? '' : s).replace(/[,;]/g, '');
// 花園這一刻的樣子。人在花園的時候，晃到別的地方的娃娃照牠現在站的地方記（跟 js/pic.js 的 picSnap 一樣）
function ydPicSnap(){
  const y = S.yard, here = roomId === 'yard' && !VISIT, its = [];
  y.rm.items.forEach(i => {
    if (i.kind === 'doll' ? !SPR[i.id] : !(i.kind === 'furn' && FURN[i.id])) return;
    let x = i.x, yy = i.y, sit = i.sit, seat = i.seat | 0;
    if (i.kind === 'doll' && here && typeof RS !== 'undefined' && RS[i.uid] && typeof roamAway === 'function' && roamAway(RS[i.uid])){
      try { const [rx, ry, f] = roamPos(i); x = rx; yy = ry; sit = f ? f.uid : null; seat = f ? RS[i.uid].seat | 0 : 0; } catch (e) {}
    }
    const l = i.kind === 'doll' && typeof lookOf === 'function' ? lookOf(i.id) || {} : {};
    its.push([i.uid | 0, i.kind === 'doll' ? 'd' : 'f', i.id, Math.round(x * 10) / 10, Math.round(yy * 10) / 10, sit == null ? '' : sit | 0, sit == null ? '' : seat,
      i.kind === 'doll' ? ydPhClean(l.outfit && l.outfit !== 'none' ? l.outfit : '') : '', i.kind === 'doll' ? ydPhClean(l.hat && l.hat !== 'none' ? l.hat : '') : ''].join(','));
  });
  const bed = y.bed.map(b => (b ? `${b.k}.${ydStage(b)}` : '')).join(',');
  return {tn: Math.max(0, Math.min(YD_FRUIT, (y.tree && y.tree.d === todayStr() ? y.tree.n : YD_FRUIT) | 0)), bed, its: its.join(';'), t: Math.round(ydNow())};
}
// 客人到了：小窩開著就記下這一刻（只記一次）。回傳有沒有記
function ydPicArrive(){
  const p = S.yard && S.yard.plate;
  if (VISIT || !p || p.sn || ydNow() < p.at) return false;
  p.sn = ydPicSnap();
  if (p.sn.t - p.at > 5 * 60000) p.sn.off = 1;   // 到的時候小窩沒開（晚了五分鐘以上才記到）：人不在的時候來的
  return true;
}
// 客人走了（ydGuestTick 叫）：收進照片
function ydPicMake(p){
  const sn = p.sn || ydPicSnap();
  const e = {id: 'yp' + Math.round(p.at).toString(36) + p.g, g: p.g, k: p.k, at: Math.round(p.at), till: Math.round(p.till), tn: sn.tn, bed: sn.bed, its: sn.its};
  if (ydNightAt(p.at)) e.n = 1;
  if (typeof skyWeather === 'function'){ const d = new Date(p.at), ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (skyWeather(ds) === 'rain') e.r = 1; }   // 那天在下雨
  if (!p.sn || sn.off) e.off = 1;
  const ph = ydPh();
  if (!ph.some(x => x && x.id === e.id)) ph.push(e);
  ph.sort((a, b) => a.at - b.at);
  if (ph.length > YD_PH_MAX) ph.splice(0, ph.length - YD_PH_MAX);
  return e;
}
// 一張照片 → photoScene 的 snap
function ydPicScene(e){
  const items = String(e.its || '').split(';').filter(Boolean).map(s => {
    const [uid, k, id, x, y, sit, seat, outfit, hat] = s.split(',');
    const o = {uid: +uid || 0, kind: k === 'd' ? 'doll' : 'furn', id, x: +x || 50, y: +y || 80, sit: sit === '' || sit === undefined ? null : +sit, seat: +seat || 0};
    if (o.kind === 'doll') o.look = {outfit: outfit || 'none', hat: hat || 'none'};
    return o;
  });
  const look = {}; items.forEach(o => { if (o.kind === 'doll') look[o.id] = o.look; });
  const bed = String(e.bed || '').split(',').slice(0, 6).map(s => { const [k, g] = s.split('.'); return YD_FLOWERS[k] ? {k, g: Math.max(1, Math.min(3, +g || 1))} : null; });
  while (bed.length < 6) bed.push(null);
  return {rid: 'yard', room: {wall: 'yard', floor: 'yard', items}, look, night: !!e.n, yd: {g: e.g, k: e.k, tn: +e.tn || 0, bed, r: !!e.r}};
}
// 故事：誰來、吃什麼、那時候花園裡有誰在做什麼
const YD_PIC_WITH = {
  sloth: '薯餅在旁邊看著牠吃，看著看著自己也睡著了。', egg: '蛋黃哥躺在墊子上，眼睛睜開一下又閉上。', dog: '皮蛋湊過去聞了聞，尾巴搖個不停。',
  moodeng: '彈跳豬想跟牠玩，牠理都不理。', nyanko: '貓咪老師一直盯著盤子，說是在幫忙顧。', dino: '龍龍躲在樹後面偷看。',
  snoopy: '史努比說牠是今天故事裡的主角。', piggy: '火腿說這份點心給得太多了。',
};
function ydPicStory(e){
  const G = YD_GUESTS[e.g], S0 = YD_SNACKS[e.k];
  const ds = [...new Set(String(e.its || '').split(';').map(s => s.split(',')).filter(a => a[1] === 'd' && DOLL_NAME[a[2]]).map(a => a[2]))];
  const out = [`${G ? G.name : '小客人'}來吃${S0 ? S0.name : '點心'}，${G ? G.say : ''}`];
  if (ds.length === 1) out.push(YD_PIC_WITH[ds[0]] || `${DOLL_NAME[ds[0]]}在旁邊看著牠。`);
  else if (ds.length > 1) out.push(`${andJoin(ds.slice(0, 4).map(d => DOLL_NAME[d]))}${ds.length > 4 ? '和大家' : ''}都在花園，${YD_PIC_WITH[ds[tvzHashSafe(e.id) % ds.length]] || '一起看著牠吃完。'}`);
  else out.push('那時候花園裡沒有人，牠吃完自己走了。');
  if (String(e.bed || '').split(',').some(s => s.endsWith('.3'))) out.push('花圃的花正開著。');
  if (e.r) out.push('那天在下雨。');
  if (e.off) out.push('你不在的時候來的。');
  return out.join('');
}
const tvzHashSafe = s => (typeof tvzHash === 'function' ? tvzHash(s) : String(s).length);
let ydPicBusy = false;
async function ydPicOpen(id){
  const e = ydPh().find(x => x && x.id === id);
  if (!e || ydPicBusy || VISIT || typeof photoScene !== 'function') return;
  ydPicBusy = true;
  if (typeof page !== 'undefined' && page !== 'room') setPage('room');
  $('#sheet').hidden = true;
  let shot = null;
  const d = new Date(e.at), G = YD_GUESTS[e.g];
  try {
    if (typeof photoFlash === 'function') photoFlash();
    shot = await photoScene({owner: '', from: '', pid: e.id, snap: ydPicScene(e),
      place: `花園・${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`, sub: `${G ? G.name : '小客人'}來吃點心`});
  } catch (err) { console.info('[ydpic] 沒畫成', err); }
  finally { ydPicBusy = false; }
  if (!shot){ toast('這張照片畫不出來，再試一次'); return; }
  photoPreview(shot);
}
// 花園的本子裡那一段：新的在上面
function ydPicSec(){
  const ph = ydPh().filter(e => e && YD_GUESTS[e.g]).slice().reverse();
  if (!ph.length) return '<div class="al-sec">小客人來訪照</div><p class="bk-note">小客人來吃點心的時候，會自動留一張花園的照片。</p>';
  return `<div class="al-sec">小客人來訪照<small>${ph.length} 張</small></div><ul class="yd-phl">${ph.map(e =>
    `<li><button type="button" data-ydph="${e.id}"><span class="yd-phg">${YD_GUESTS[e.g].svg()}</span><span class="yd-pht"><b>${YD_GUESTS[e.g].name}<small>${whenText(e.at)}</small></b><span>${ydPicStory(e)}</span></span></button></li>`).join('')}</ul>`;
}
$('#sheet').addEventListener('click', e => { const b = e.target.closest('[data-ydph]'); if (b) ydPicOpen(b.dataset.ydph); });
// 相簿那一頁（js/album.js 的 albumPage('yd')）
let ydAlG = '';
function ydPicTab(on){
  const n = ydPh().filter(e => e && YD_GUESTS[e.g]).length;
  return `<button type="button" class="al-ydb ${on ? 'on' : ''}" data-al="yd" aria-pressed="${!!on}"><span class="yd-phg">${YD_GUESTS.butterfly ? YD_GUESTS.butterfly.svg() : ''}</span><span>花園小客人來訪照</span><small>${n} 張</small></button>`;
}
function ydPicRow(e){
  return `<li><button type="button" data-ydph="${e.id}"><span class="yd-phg">${YD_GUESTS[e.g].svg()}</span><span class="yd-pht"><b>${YD_GUESTS[e.g].name}<small>${whenText(e.at)}</small></b><span>${ydPicStory(e)}</span></span></button></li>`;
}
function ydPicAlbum(){
  const all = ydPh().filter(e => e && YD_GUESTS[e.g]);
  if (!all.length) return '<div class="al-sec">花園小客人來訪照</div><p class="al-em">在花園的點心盤放點心，小客人來吃的時候會自動留一張花園的照片，全部收在這裡。</p>';
  const gs = [...new Set(all.map(e => e.g))];
  if (ydAlG && !gs.includes(ydAlG)) ydAlG = '';
  const ph = all.filter(e => !ydAlG || e.g === ydAlG).slice().sort((a, b) => b.at - a.at);
  const days = []; ph.forEach(e => { const d = new Date(e.at), k = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; let g = days.find(x => x.k === k); if (!g) days.push(g = {k, t: `${d.getMonth() + 1}月${d.getDate()}日`, L: []}); g.L.push(e); });
  const chip = (k, t) => `<button type="button" class="ng-chip ${ydAlG === k ? 'on' : ''}" data-ydg="${k}" aria-pressed="${ydAlG === k}">${t}</button>`;
  return `<p class="bk-note">點一張打開大張的，可以存成照片。照片是小客人來的那一刻花園的樣子，之後換擺設也不會變。</p>
    ${gs.length > 1 ? `<div class="ng-chips">${chip('', `全部 ${all.length}`)}${gs.map(g => chip(g, `${YD_GUESTS[g].name} ${all.filter(e => e.g === g).length}`)).join('')}</div>` : ''}
    ${days.map(d => `<div class="al-sec">${d.t}<small>${d.L.length} 張</small></div><ul class="yd-phl">${d.L.map(ydPicRow).join('')}</ul>`).join('')}`;
}
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-ydg]'); if (!b || typeof openAlbum !== 'function') return;
  ydAlG = b.dataset.ydg; openAlbum('yd');
});
// 客人到了要記下那一刻：開著小窩的時候每 20 秒看一次（不在花園也看）；打開小窩時也看一次。走了的也在這裡收（人不在花園也收得到照片）
function ydPicCheck(){
  if (VISIT || !S.yard || S.yard.v !== 2 || (typeof PIC_LOCK !== 'undefined' && window.PIC_LOCK)) return;
  let ch = ydPicArrive();
  if (typeof ydGuestTick === 'function' && ydGuestTick()) ch = true;
  if (ch){ save(); if (roomId === 'yard' && typeof ydPaint === 'function') ydPaint(); }
}
setInterval(ydPicCheck, 20000);
setTimeout(ydPicCheck, 1500);
