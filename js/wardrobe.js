/* 玩偶衣櫃：一隻娃娃一套。帽子的圖、位置在 js/looks.js（從蛋蛋島複製），衣服在 js/outfit.js（九隻各自量身畫）
   S.look = {娃娃:{hat:'bow', outfit:'sailor'}}，沒寫的就是不戴、原本的樣子
   S.closet = ['hat.none', 'outfit.none', 'outfit.sailor', …]：擁有的東西，八隻共用
   這個檔放在 room.js 前面載入：房間畫娃娃時就要用 dollPic()，所以最上面不能用 room.js 的 $ */

// 價錢（小窩的幣）。蛋蛋島有些要星星、寶箱才拿得到，小窩一律用幣買，或從扭蛋夾到
const HATS = [
  ['none', '不戴', 0], ['bow', '粉紅蝴蝶結', 8], ['blush', '害羞紅腮紅', 8], ['clip', '星星髮夾', 8],
  ['shades', '酷炫黑墨鏡', 12], ['bunny', '兔耳朵', 12], ['beret', '貝雷帽', 12], ['heartglasses', '愛心眼鏡', 12],
  ['crown', '迷你金皇冠', 16], ['tophat', '小禮帽', 16], ['chef', '小廚師帽', 16], ['flowers', '小花圈', 16],
  ['halo', '發光天使光環', 20], ['eggshell', '蛋殼帽', 20], ['santa', '聖誕帽', 20],
  ['scarf', '紅圍巾', null],   // 不賣，十二月送（js/season.js）
  // 聖誕限定（1203-77）：只在聖誕市集的冬衣攤賣（js/xwear.js，12/11～1/1），衣櫃裡看得到、試穿得到，但不在這裡買；扭蛋開不到
  ['antler', '麋鹿角髮箍', 16, 1], ['holly', '冬青髮夾', 8, 1],   // 紅色毛毛耳罩：使用者 12/10「拿掉耳罩 好醜」
];
const OUTFIT_LIST = [
  ['none', '原本的樣子', 0], ['sailor', '碼頭水手', 0], ['night', '晚安睡帽', 12], ['party', '生日派對', 20],
  ['berry', '草莓帽', 24], ['snow', '雪地毛帽', 24], ['painter', '小畫家', 24], ['detective', '小偵探', 28],
  ['chef', '甜點師傅', 28], ['pumpkin', '南瓜帽', 28], ['dino', '小恐龍', 30], ['wizard', '小魔法師', 30],
  ['king', '國王披風', 36], ['space', '太空頭盔', 36],
  ['xcape', '聖誕小斗篷', 30, 1],   // 聖誕限定，同上
];
const LOOK_ITEMS = {};
HATS.forEach(([id, name, price, xm]) => LOOK_ITEMS['hat.' + id] = {kind:'hat', id, name, price, xm:!!xm});
OUTFIT_LIST.forEach(([id, name, price, xm]) => LOOK_ITEMS['outfit.' + id] = {kind:'outfit', id, name, price, xm:!!xm});
const XW_KEYS = Object.keys(LOOK_ITEMS).filter(k => LOOK_ITEMS[k].xm);   // 聖誕限定那 3 件
const CLOSET_START = ['hat.none', 'outfit.none', 'outfit.sailor'];
// 衣服：九隻都有自己的版型（js/outfit.js 的 FORM）。沒有版型的才顯示「這套還在做」
const OUTFIT_OK = d => OUTFIT.has(d);

// 換好之後講一句，照個性
const DRESS_LINE = {
  sloth:'嗯，這樣穿好像可以耶', egg:'好麻煩……不過可以', dog:'好看嗎！好看嗎！', moodeng:'穿這樣跳起來會不會掉',
  nyanko:'哼，勉強可以見人', dino:'吼～我變帥了', snoopy:'這套適合寫小說', piggy:'你的品味我不予置評', platy:'這樣穿……好看嗎？',
};
// 穿聖誕限定的那 3 件講的（1203-77，使用者還沒看過；薯餅照新語氣）
const XW_LINE = {
  sloth:'好溫暖啊，感覺自己變成聖誕樹上的裝飾了', egg:'……其實還滿暖的', dog:'我是聖誕節的狗狗！', moodeng:'跳起來會叮叮響嗎',
  nyanko:'哼，聖誕節就給你這個面子', dino:'吼～聖誕龍來了', snoopy:'這套適合寫聖誕故事', piggy:'這件勉強算有品味', platy:'聖誕節……要穿這樣對吧？',
};
const dressLine = (d, k) => (k && LOOK_ITEMS[k] && LOOK_ITEMS[k].xm && XW_LINE[d]) || DRESS_LINE[d];

/* ---------- 舊存檔補上衣櫃 ---------- */
S.look = S.look || {};
S.closet = S.closet || [];
CLOSET_START.forEach(k => { if (!S.closet.includes(k)) S.closet.push(k); });
if (!FURN_OWN.closet){
  // 舊存檔沒有衣櫃家具：送一個，放在臥室左邊
  FURN_OWN.closet = 1;
  const b = home.bed.items;
  if (!b.some(i => i.kind === 'furn' && i.id === 'closet')) b.push({uid:uid++, kind:'furn', id:'closet', x:12, y:68, sit:null, seat:0});
  save();
}
const lookOf = d => (typeof calLook === 'function' && calLook(d)) || S.look[d] || {};   // 生日那天借穿生日派對（js/calday.js），不改 S.look
const hasLook = k => S.closet.includes(k);

/* ---------- 把帽子、衣服疊在娃娃圖上 ---------- */
// 小窩 img/*.png（112 像素）不透明部分的外框，用 bbox.py 量的
const NEST_BOX = {
  sloth:{x0:.080, y0:.161, x1:.920, y1:.848}, egg:{x0:.152, y0:.080, x1:.848, y1:.938},
  dog:{x0:.080, y0:.098, x1:.920, y1:.920}, piggy:{x0:.125, y0:.116, x1:.866, y1:.884},
  nyanko:{x0:.188, y0:.080, x1:.812, y1:.938}, moodeng:{x0:.080, y0:.223, x1:.920, y1:.795},
  snoopy:{x0:.107, y0:.089, x1:.893, y1:.929}, dino:{x0:.089, y0:.170, x1:.857, y1:.848},
  platy:{x0:.116, y0:.161, x1:.884, y1:.848},
};
const svgSrc = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
const pc = v => (v * 100).toFixed(2) + '%';

const OUT_NECK = ['sailor', 'party', 'snow', 'chef', 'pumpkin', 'king', 'xcape'];   // 脖子上有東西的那幾套
// 穿了衣服就不戴頭頂的帽子（會疊在一起），臉上的照戴；太空頭盔全部不戴
// 從蛋蛋島 js/main.js hatHiddenBy() 複製（2026-11-25，commit 5b53aff）
function hatHiddenBy(outfit, hat){
  outfit = String(outfit || 'none').replace(/^outfit\./, '');
  if (outfit === 'none' || !hat || hat === 'none') return false;
  if (outfit === 'space') return true;
  if (hat === 'scarf') return OUT_NECK.includes(outfit);   // 脖子上已經有領子、圍巾、披風的，紅圍巾先收起來
  if (outfit === 'xcape') return false;   // 聖誕小斗篷只有領子以下，帽子照戴
  return ((LOOKS.ACCESSORY_PLACE[hat] && LOOKS.ACCESSORY_PLACE[hat].anchor) || 'top') === 'top';
}
// 帽子的位置：照蛋蛋島 js/main.js avatarHat() 的算法，外框換成小窩的圖
// data-a（跟著頭頂 top、臉 eyes／cheeks、還是脖子 neck）、data-u（帽子中心離圖正中間多遠）：娃娃轉身時 js/spin.js 用這兩個算帽子該挪到哪
function hatImg(name, d){
  const svg = name && name !== 'none' ? LOOKS.WORN[name] || LOOKS.ACCESSORY_SVG[name] : '';
  const face = LOOKS.TOY_FACE[d], b = NEST_BOX[d];
  if (!svg || !face || !b) return '';
  const vb = /viewBox="([^"]+)"/.exec(svg), v = vb ? vb[1].trim().split(/[\s,]+/).map(Number) : [0, 0, 1, 1];
  const seat = LOOKS.SEAT[name], H = seat && OUTFIT.FORM[d] && OUTFIT.FORM[d].hat;
  if (H){   // 戴在頭上的：照量好的頭（js/looks.js 的 SEAT）
    const w = H.w * 2 * seat.w, h = w * (v[3] || 1) / (v[2] || 1), a = (H.r || 0) * Math.PI / 180, q = a + (seat.r || 0) * Math.PI / 180;
    const px = (seat.x || 0) * H.w, up = (seat.b - .5) * h, py = Math.min(seat.y * H.w, seat.lo && H.lim ? H.lim * H.w / 20 - (seat.lo - seat.b) * h : 99);   // 貼著帽沿的那一點，再往上到圖的正中間
    const x = H.x + px * Math.cos(a) - py * Math.sin(a) + up * Math.sin(q), y = H.y + px * Math.sin(a) + py * Math.cos(a) - up * Math.cos(q), rot = +((H.r || 0) + (seat.r || 0)).toFixed(1);
    return `<img class="dz-hat" alt="" data-a="top" data-u="${(x / 100 - .5).toFixed(3)}" src="${svgSrc(svg)}" style="left:${pc((x - w / 2) / 100)};top:${pc((y - h / 2) / 100)};width:${pc(w / 100)};height:${pc(h / 100)};${rot ? `transform:rotate(${rot}deg);` : ''}">`;
  }
  const place = LOOKS.ACCESSORY_PLACE[name] || {anchor:'top', size:.6, ay:.8, dx:0}, tune = LOOKS.accTune(d, name);
  const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
  const fw = face.w * bw, aw = place.size * fw * tune.scale, ah = aw * (v[3] || 1) / (v[2] || 1);
  const ax = b.x0 + face.x * bw + place.dx * fw + tune.offsetX * bw;
  const ay = b.y0 + (face[place.anchor] != null ? face[place.anchor] : face.top) * bh - place.ay * ah + tune.offsetY * bh;
  const rot = tune.rot ? `transform:rotate(${tune.rot}deg);` : '';
  const F = OUTFIT.FORM[d], neck = place.anchor === 'top' && F && (ay + ah / 2) * 100 > (F.hat.y + F.knot[1]) / 2;   // 蝴蝶結有的綁在脖子上
  return `<img class="dz-hat" alt="" data-a="${neck ? 'neck' : place.anchor}" data-u="${(ax - .5).toFixed(3)}" src="${svgSrc(svg)}" style="left:${pc(ax - aw / 2)};top:${pc(ay)};width:${pc(aw)};height:${pc(ah)};${rot}">`;
}
// 衣服（js/outfit.js）：框直接蓋在娃娃的圖上，四邊各多 20%（圖的 -20%～120%），帽子、披風才不會被切掉。
// 衣服的圖比配件複雜，只跳脫一定要跳脫的字，網址短一半
const OUT_FRAME = {x: -.2, y: -.2, k: 1.4};
const outSrc = svg => 'data:image/svg+xml;charset=utf-8,' + svg.replace(/"/g, "'").replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E');
const OUT_SRC = {};   // 畫過的留著：'sailor|sloth|0' → {back, front}（圖的網址；沒有那一層的是空字串）
// f：身體轉到第幾格，-2～2（一格 15 度）。每個角度各畫一張，js/spin.js 轉到哪就換哪一張
function outfitSrc(id, d, f){
  id = String(id || '').replace(/^outfit\./, '');
  const k = `${id}|${d}|${f || 0}`;
  if (!OUT_SRC[k]){ const g = OUTFIT.draw(id, d, f || 0); OUT_SRC[k] = {back: g.back && outSrc(g.back), front: g.front && outSrc(g.front)}; }
  return OUT_SRC[k];
}
function outfitImg(id, layer, d){
  const src = outfitSrc(id, d, 0)[layer];
  return src ? `<img class="dz-out" alt="" data-o="${id}" data-y="${layer}" src="${src}" style="left:${pc(OUT_FRAME.x)};top:${pc(OUT_FRAME.y)};width:${pc(OUT_FRAME.k)};height:${pc(OUT_FRAME.k)}">` : '';
}
// 穿好的娃娃：房間、相簿、衣櫃都用這個。look 沒給就用存檔裡那隻穿的
function dollPic(d, look){
  const l = look || lookOf(d);
  const outfit = OUTFIT_OK(d) && l.outfit && l.outfit !== 'none' ? l.outfit : '';
  const back = outfit ? outfitImg(outfit, 'back', d) : '', front = outfit ? outfitImg(outfit, 'front', d) : '';
  const worn = (back || front) && hatHiddenBy(outfit, l.hat) ? 'none' : l.hat;
  // 紅圍巾沿著脖子畫，每個角度一張，跟衣服同一種做法（js/outfit.js 的 scarf）；其他配件是一張圖
  const sc = worn === 'scarf' && OUTFIT_OK(d), hat = sc ? '' : hatImg(worn, d);
  if (!back && !front && !hat && !sc) return `<img src="${SPR[d]}" alt="">`;
  return `<span class="dz">${back}${sc ? outfitImg('scarf', 'back', d) : ''}<img src="${SPR[d]}" alt="">${sc ? outfitImg('scarf', 'front', d) : ''}${front}${hat}</span>`;
}
// 帽子比頭頂高出多少（圖高的 %）：頭上的小事泡泡、小劇場的驚嘆號往上讓這麼多（css 的 --hh），才不會蓋住帽子
function hatUp(d, look){
  const l = look || lookOf(d), f = DOLL_FIT[d]; if (!f || !OUTFIT_OK(d)) return 0;
  const o = l.outfit && l.outfit !== 'none' ? String(l.outfit).replace(/^outfit\./, '') : '';
  let y = o ? OUTFIT.top(o, d) : 100;
  if (l.hat !== 'scarf' && !hatHiddenBy(o, l.hat)){ const m = /top:(-?[\d.]+)%/.exec(hatImg(l.hat, d)); if (m) y = Math.min(y, +m[1]); }
  return Math.max(0, +(f.t * 100 - y).toFixed(1));
}
// 換了衣服：房間裡那隻重畫
function redressRoom(d){
  document.querySelectorAll('#room .doll').forEach(el => {
    const it = items.find(i => String(i.uid) === el.dataset.u), id = it ? it.id : el.classList.contains('rv') ? el.dataset.pd : '';   // rv：從別間來串門子的（js/roam2.js），不在 items 裡，也要跟著換
    if (id && (!d || id === d)){ el.querySelector('.body').innerHTML = dollPic(id); el.style.setProperty('--hh', hatUp(id) + '%'); }
  });
}

/* ---------- 扭蛋：claw.js 的 rollCap() 會先問這裡 ---------- */
// 還能開到的衣服帽子；不賣的（圍巾）平常開不到，十二月才會在扭蛋裡
function lookLeft(){
  const dec = todayStr().slice(5, 7) === '12';
  return Object.keys(LOOK_ITEMS).filter(k => !hasLook(k) && !LOOK_ITEMS[k].xm && (LOOK_ITEMS[k].price != null || dec));   // 聖誕限定只在冬衣攤賣
}
function lookRoll(){
  const left = lookLeft();
  if (!left.length || Math.random() >= .35) return null;
  return {kind:'look', id:left[Math.floor(Math.random() * left.length)]};
}
function lookGet(k){ if (!hasLook(k)) S.closet.push(k); save(); }
// 卡片和衣櫃格子上的小圖：帽子只畫帽子，衣服畫那隻娃娃穿著。
// 2026-12-04 使用者：「娃娃們的服裝示意圖都是薯餅你改一下要顯示改娃娃的示意圖」：衣櫃格子畫選到的那隻（d），扭蛋卡片沒給 d，衣服八隻共用，照樣畫薯餅
function lookIcon(k, d){
  const it = LOOK_ITEMS[k];
  if (it.kind === 'hat') return it.id === 'none' ? NONE_ICON : `<img alt="" src="${svgSrc(LOOKS.ACCESSORY_SVG[it.id])}">`;
  return dollPic(d && OUTFIT_OK(d) ? d : 'sloth', {outfit:it.id, hat:'none'});
}
const NONE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="#d9c9d3" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M6 18L18 6"/></svg>';
const HANGER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4V11"/><path d="M12 11L3 17.5c-.8.6-.4 1.5.5 1.5h17c.9 0 1.3-.9.5-1.5z"/></svg>';

// 聖誕限定還沒買的：哪裡買得到。市集開著寫冬衣攤；12/11 前寫哪天開始；收攤以後寫 12 月再來（不寫「明年」：1～11 月時下一次是今年 12 月）
function xwWhere(){
  if (typeof xmOn === 'function' && xmOn()) return '聖誕市集的冬衣攤有賣';
  return todayStr().slice(5, 7) === '12' ? '12 月 11 日起，聖誕市集的冬衣攤有賣' : '12 月聖誕市集開了再來';
}

/* ---------- 衣櫃 ---------- */
let wdDoll = 'sloth', wdTab = 'hat', wdTry = null;   // wdTry：還沒買、先試穿的那件
function wdPage(){
  const d = wdDoll, l = lookOf(d);
  const tryLook = wdTry ? Object.assign({}, l, {[LOOK_ITEMS[wdTry].kind]: LOOK_ITEMS[wdTry].id}) : l;
  const list = Object.keys(LOOK_ITEMS).filter(k => LOOK_ITEMS[k].kind === wdTab && (LOOK_ITEMS[k].price != null || hasLook(k)));
  const cant = wdTab === 'outfit' && !OUTFIT_OK(d);
  const tiles = list.map(k => {
    const it = LOOK_ITEMS[k], own = hasLook(k);
    const on = (l[it.kind] || 'none') === it.id;
    return `<button class="tile wd-it ${own ? '' : 'lock'} ${on ? 'cur' : ''} ${wdTry === k ? 'try' : ''} ${cant && it.id !== 'none' ? 'dim' : ''}" data-wk="${k}" aria-label="${it.name}${own ? '' : `，${it.price} 枚幣`}" aria-pressed="${on}">
      ${lookIcon(k, d)}${it.xm ? '<span class="xl">聖誕限定</span>' : it.st ? '<span class="xl">集章禮物</span>' : ''}${own || it.xm ? '' : `<span class="pr">${it.price}</span>`}</button>`;
  }).join('');
  let bar = '';
  if (wdTry){
    const it = LOOK_ITEMS[wdTry], short = it.price - S.coins;
    if (it.xm) bar = `<div class="wd-buy xw"><span><b>${it.name}</b>　<small>聖誕限定</small></span><span class="wd-xw">${xwWhere()}</span></div>`;
    else bar = `<div class="wd-buy"><span><b>${it.name}</b>　${it.price} 枚幣</span>
      <button class="btn y" data-wbuy="${wdTry}" ${short > 0 ? 'disabled' : ''}>${short > 0 ? `還差 ${short} 枚` : '買下來'}</button></div>`;
  }
  return `<div class="wd-top"><span class="wd-ph">${dollPic(d, tryLook)}</span>
      <div><b>${DOLL_NAME[d]}</b><small>${wdTry ? '試穿中' : '現在穿的'}</small></div></div>
    <div class="wd-tabs"><button class="${wdTab === 'hat' ? 'on' : ''}" data-wt="hat">帽子・配件</button><button class="${wdTab === 'outfit' ? 'on' : ''}" data-wt="outfit">衣服</button></div>
    ${cant ? `<p class="wd-note">${DOLL_NAME[d]}的衣服還在做。</p>` : ''}
    <div class="wd-grid">${tiles}</div>${bar}`;
}
function openWardrobe(d){
  if (d) wdDoll = d;
  if (!DOLL_N[wdDoll]) wdDoll = DOLLS.find(x => DOLL_N[x]) || 'sloth';
  const tabs = DOLLS.filter(x => DOLL_N[x]).map(x =>
    `<button class="${x === wdDoll ? 'on' : ''}" data-wd="${x}" aria-label="${DOLL_NAME[x]}" aria-pressed="${x === wdDoll}"><img src="${SPR[x]}" alt=""></button>`).join('');
  openSheet(`<div class="hd">${HANGER}<span>衣櫃</span><span class="wd-coin">${S.coins} 枚幣</span></div>
    <div class="al-tabs wd-dolls">${tabs}</div><div class="wd-pg">${wdPage()}</div>`);
  if (typeof alOpen !== 'undefined') alOpen = false;
  if (typeof evOpen !== 'undefined') evOpen = false;
}
// 穿上：存起來，房間重畫，娃娃講一句
function wear(k){
  const it = LOOK_ITEMS[k], d = wdDoll;
  if (it.kind === 'outfit' && !OUTFIT_OK(d) && it.id !== 'none'){ toast(`${DOLL_NAME[d]}這套還在做`); return; }
  const l = S.look[d] = Object.assign({}, lookOf(d), {[it.kind]: it.id});
  if (l.hat === 'none') delete l.hat;
  if (l.outfit === 'none') delete l.outfit;
  if (!l.hat && !l.outfit) delete S.look[d];
  save(); redressRoom(d);
  if (typeof hopeHit === 'function') hopeHit('wear', d, k);   // 娃娃的小心願（js/hope.js）
  const here = items.find(i => i.kind === 'doll' && i.id === d);
  if (here) say(here, dressLine(d, k)); else toast(`${DOLL_NAME[d]}：「${dressLine(d, k)}」`);
}
document.querySelector('#sheet').addEventListener('click', e => {
  const t = e.target;
  const dz = t.closest('[data-wd]'), tab = t.closest('[data-wt]'), tile = t.closest('[data-wk]'), buy = t.closest('[data-wbuy]');
  if (!dz && !tab && !tile && !buy) return;
  if (dz){ wdTry = null; openWardrobe(dz.dataset.wd); return; }
  if (tab){ wdTab = tab.dataset.wt; wdTry = null; }
  else if (tile){
    const k = tile.dataset.wk;
    if (hasLook(k)){ wdTry = null; wear(k); }
    else if (LOOK_ITEMS[k].kind === 'outfit' && !OUTFIT_OK(wdDoll)){ toast(`${DOLL_NAME[wdDoll]}這套還在做`); return; }
    else wdTry = wdTry === k ? null : k;
  } else if (buy){
    const k = buy.dataset.wbuy, it = LOOK_ITEMS[k];
    if (S.coins < it.price) return;
    if (it.xm) return;   // 聖誕限定只在冬衣攤買
    S.coins -= it.price; lookGet(k); wdTry = null;
    if (typeof renderHud === 'function') renderHud();
    wear(k);
  }
  openWardrobe();
});

/* 點臥室的衣櫃（沒拖動）就打開；room.js 的 onUp 會問這裡 */
function onFurnTap(it){
  if (it.id !== 'closet') return false;
  wdTry = null; openWardrobe();
  return true;
}
