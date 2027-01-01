/* 家具收藏（FUR-01，2026-12-03）
   等級和來源標籤是 CL-03 定好的（js/rarity.js）：等級 普通、特別、稀有（只有扭蛋池裡的家具有）；來源 專屬、聯名、節日、旅行、集齊。
   這裡多做兩件事：
   1. 取得日期：S.album.fa = {家具: 拿到的那一刻（UTC 毫秒）}。0 = 這一版以前就有了，不知道哪一天（以前的紀錄不改寫，不猜日期）。
      第一次打開這一版時，已經有的家具全部記 0；之後每次存檔（js/save.js 的 save）看一下有沒有新拿到的，有就記現在。
      拿到又失去（現在沒有會失去家具的地方）不刪紀錄。兩台合併：同一件取比較早的（0 最早）。
   2. 收藏頁：原本的「家具系列」那一頁改成「家具收藏」，上面是有幾件、各等級、各來源的數量，可以只看某一級或某一種來源；
      下面照系列排，沒有系列的照來源排（單品、集齊送的、節日、旅行）。點一件看等級、來源、怎麼拿、哪一天拿到、系列進度。
   專屬家具照舊可夾可買，標「專屬」不影響原本的拿法。「聯名」給之後的聯名家具用（FURN 裡寫 collab: 1），現在還沒有。 */
const furnAts = () => { const a = S.album || (S.album = {}); if (!a.fa || typeof a.fa !== 'object' || Array.isArray(a.fa)) a.fa = null; return a.fa; };
function furnAtCheck(){
  if (!S.album || typeof FURN_OWN !== 'object' || !FURN_OWN) return;
  let fa = furnAts();
  if (!fa){ fa = S.album.fa = {}; Object.keys(FURN_OWN).forEach(id => { if (FURN[id] && FURN_OWN[id]) fa[id] = 0; }); return; }
  const now = whenNow();
  Object.keys(FURN_OWN).forEach(id => { if (FURN[id] && FURN_OWN[id] && !(id in fa)) fa[id] = now; });
}
// 這件哪一天拿到：還沒有 null；以前就有的 0；其他是毫秒
const furnAtOf = id => { if (!FURN_OWN[id]) return null; const fa = furnAts(); return fa && Number.isInteger(fa[id]) ? fa[id] : 0; };
const FB_SRC = ['專屬', '陪伴', '蛋蛋島聯名', '聯名', '集齊', '節日', '旅行'];   // 陪伴：js/buddy.js（1203-114）
let fbSel = '', fbFilter = '';
const fbStars = g => (GRADE[g] ? '★'.repeat(GRADE[g].star) : '');
// 沒有系列的分組
function fbGroups(){
  const inS = new Set(seriesAll().flatMap(s => s.ids));
  const rest = Object.keys(FURN).filter(id => !inS.has(id) && furnShown(id));   // 冒險送的，拿到才列（js/room.js 的 furnShown）
  const L = seriesAll().map(s => ({name: s.name, ids: s.ids, gift: s.gift, had: s.had, ser: true}));
  [['單品', id => !furnSrc(id)], ['陪伴送的', id => furnSrc(id) === '陪伴'], ['蛋蛋島聯名', id => furnSrc(id) === '蛋蛋島聯名'], ['聯名', id => furnSrc(id) === '聯名'], ['湊齊系列送的', id => furnSrc(id) === '集齊'], ['節日的', id => furnSrc(id) === '節日'], ['旅行帶回來的', id => furnSrc(id) === '旅行']]
    .forEach(([name, is]) => { const ids = rest.filter(is); if (ids.length) L.push({name, ids}); });
  return L;
}
const fbPass = id => !fbFilter || (fbFilter.length === 1 ? furnGrade(id) === fbFilter : furnSrc(id) === fbFilter);
function fbTile(id){
  const own = !!FURN_OWN[id], g = furnGrade(id), n = typeof furnOwnN === 'function' && FURN[id].souv ? furnOwnN(id) : 0;
  return `<button type="button" class="tile nm fb-t ${own ? '' : 'lock'} ${fbSel === id ? 'sel' : ''} ${g ? 'g-' + g : ''}" data-fbi="${id}" aria-label="${furnName(id)}${own ? '' : '，還沒有'}">${furnSVG(id)}${own ? '' : `<small class="how">${trayHow('furn', id)[0]}</small>`}${n > 1 ? `<small class="cnt">×${n}</small>` : ''}${tileNm(furnName(id))}</button>`;
}
function fbInfo(id){
  if (!FURN[id]) return '';
  const g = furnGrade(id), src = furnSrc(id), at = furnAtOf(id), s = typeof furnSeries === 'function' ? furnSeries(id) : null;
  const when = at === null ? '還沒有' : at ? whenFmt(at) : '這一版以前就有了，那時候還沒有記日期';
  const row = (k, v) => `<div><b>${k}</b><span>${v}</span></div>`;
  return `<div class="fb-info"><span class="tile">${furnSVG(id)}</span><div class="fb-kv"><p class="fb-nm">${furnName(id)}</p>
    ${row('等級', g ? `<i class="fb-st g-${g}">${fbStars(g)}</i>${GRADE[g].name}` : '不在扭蛋裡')}
    ${row('來源', src || '一般')}
    ${row('怎麼拿', trayHow('furn', id)[1])}
    ${row(at === null ? '取得' : '拿到', when)}
    ${s ? row('系列', `${s.name} ${s.ids.filter(x => FURN_OWN[x]).length} / ${s.ids.length}`) : ''}${typeof furnCvRow === 'function' ? furnCvRow(id) : ''}</div></div>`;
}
function furnBookOpen(){
  const all = Object.keys(FURN).filter(furnShown), own = all.filter(id => FURN_OWN[id]);
  const cnt = is => `${own.filter(is).length} / ${all.filter(is).length}`;
  const chip = (k, t) => `<button type="button" class="ng-chip ${fbFilter === k ? 'on' : ''}" data-fbf="${k}" aria-pressed="${fbFilter === k}">${t}</button>`;
  const grades = ['n', 's', 'r'].map(g => chip(g, `${GRADE[g].name} ${cnt(id => furnGrade(id) === g)}`)).join('');
  const srcs = FB_SRC.filter(t => all.some(id => furnSrc(id) === t)).map(t => chip(t, `${t} ${cnt(id => furnSrc(id) === t)}`)).join('');
  const secs = fbGroups().map(s => {
    const ids = s.ids.filter(fbPass); if (!ids.length) return '';
    const n = s.ids.filter(id => FURN_OWN[id]).length, done = n === s.ids.length;
    return `<div class="al-sec">${s.name}<small>${n} / ${s.ids.length}${s.gift ? (done ? `・湊齊了，送過${s.gift}` : s.had ? `・送過${s.gift}了` : `・湊齊送${s.gift}`) : ''}</small></div><div class="yd-grid">${ids.map(fbTile).join('')}</div>`;
  }).join('');
  const s = openSheet(`<div class="hd">${ICON.living}<span>家具收藏</span><small class="fb-all">${own.length} / ${all.length} 件</small></div>
    <div class="yd-box fb-box">${fbSel ? fbInfo(fbSel) : '<p class="bk-note fb-tip">點一件看等級、來源、怎麼拿和哪一天拿到的。</p>'}
      <div class="ng-chips fb-chips">${chip('', '全部')}${grades}${srcs}</div>
      ${secs || '<p class="al-em">這一類還沒有家具。</p>'}
      ${!fbFilter && typeof comboSec === 'function' ? comboSec() : ''}
      <p class="bk-note">灰色的是還沒有的，下面的小字是怎麼拿。娃娃機夾得到的，火腿的小店每天也會賣幾樣。</p></div>`);
  evOpen = false; alOpen = false;
  return s;
}
$('#sheet').addEventListener('click', e => {
  const t = e.target.closest('[data-fbi]'), f = e.target.closest('[data-fbf]');
  if (!t && !f) return;
  const box = $('#sheet .fb-box'), top = box ? box.scrollTop : 0;
  if (t) fbSel = fbSel === t.dataset.fbi ? '' : t.dataset.fbi;
  else { fbFilter = f.dataset.fbf; if (fbSel && !fbPass(fbSel)) fbSel = ''; }
  trayKeep = true; try { furnBookOpen(); } finally { trayKeep = false; }
  const nb = $('#sheet .fb-box'); if (nb) nb.scrollTop = t ? 0 : top;
});

furnAtCheck();
