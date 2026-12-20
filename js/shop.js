/* 火腿的小店：房間左邊（門邊）的小店鈕。店長是火腿，每次進去吐槽一句。
   - 每天擺 6 件：還沒有的家具、壁紙、地板混著來，隔天換一批（照日期排，同一天打開幾次都一樣）。已經有的不會出現。
   - 「換一批」：免費、不限次數，盡量不抽到剛剛那 6 件。換完寫回存檔的 items，重新整理還是這一批；隔天照舊照日期重排。
   - 價錢看大小：小東西 10 枚、一般家具 15～25 枚、大件 30～40 枚，壁紙地板 20 枚。
   - 娃娃機的扭蛋照舊夾得到家具，小店是另一條路。季節家具、湊齊系列送的東西小店不賣。
   - 花園收成的花和果子在這裡換幣，一個 1 枚。
   不懲罰、不催人：今天沒買，那件東西之後還會再出現；不買也不會怎樣。
   存檔：S.earn.shop = {d:'今天', items:['f:sofa','w:star',…], bought:[…]}（js/earn.js） */
const SHOP_N = 6, SHOP_DECO = 20;
const SHOP_ICON = '<svg viewBox="0 0 24 24"><path d="M3.5 9.5L5 4.5h14l1.5 5a2.6 2.6 0 0 1-5 .6 2.6 2.6 0 0 1-5 0 2.6 2.6 0 0 1-5-.6z" fill="currentColor"/><path d="M5 12.5V20h14v-7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><rect x="10" y="14.5" width="4" height="5.5" rx="1" fill="currentColor"/></svg>';
const SHOP_QUIPS = ['今天進的貨都是我挑的，眼光不用懷疑。', '只看不買也可以，我會記住你的臉。', '價錢很公道。我說的。', '這件昨天沒有，明天也不一定有。', '買東西送吐槽，吐槽不用錢。', '老闆是我，店員是我，客訴也是找我。', '錢包空了？電視那邊可以賺，別說我沒教你。'];
// 按「換一批」時火腿講的
const SHOP_RR_QUIPS = ['又要換？好啦，搬出來給你看。', '這批是從倉庫最裡面翻出來的，有灰塵自己拍一拍。', '換貨不用錢，我的耐心另計。'];
// 湊齊系列才送、小店不賣的（之後新系列的獎品加在這裡）
const SHOP_NO = {floor: ['cloud'], wall: [], furn: []};
function shopPrice(x){
  if (x.kind !== 'furn') return x.kind === 'key' ? 40 : SHOP_DECO;
  const f = FURN[x.id]; if (f.price) return f.price;
  const w = f.w || 14;
  return w < 12 ? 10 : w < 17 ? 15 : w < 22 ? 20 : w < 27 ? 25 : w < 32 ? 30 : 40;
}
const shopOwned = x => !!(x.kind === 'furn' ? FURN_OWN[x.id] : x.kind === 'wall' ? WALL_OWN[x.id] : x.kind === 'floor' ? FLOOR_OWN[x.id] : (typeof shopKeyOwned === 'function' && shopKeyOwned(x.id)));
const shopParse = s => { const [k, id] = String(s).split(':'); return {kind: {f: 'furn', w: 'wall', l: 'floor', k: 'key'}[k], id}; };
const shopValid = x => (x.kind === 'furn' ? !!FURN[x.id] : x.kind === 'wall' ? WALLS.includes(x.id) : x.kind === 'floor' ? FLOORS.includes(x.id) : x.kind === 'key');
// 稀有家具只能在娃娃機用碎片拼（js/rarity.js，2026-11-29 使用者決定），小店不賣。已經有的照樣留著、可以「去擺」
const shopRare = id => typeof furnGrade === 'function' && furnGrade(id) === 'r';
// 還沒有、小店可以賣的全部（'f:sofa'、'w:star'、'l:wood' 這種寫法）
function shopPool(){
  return [
    ...Object.keys(FURN).filter(id => !FURN_OWN[id] && !FURN[id].season && !FURN[id].gift && !FURN[id].collab && !SHOP_NO.furn.includes(id) && !shopRare(id)).map(id => 'f:' + id),
    ...WALLS.filter(id => !WALL_OWN[id] && !SHOP_NO.wall.includes(id) && !(typeof GIFT_WALL !== 'undefined' && GIFT_WALL[id])).map(id => 'w:' + id),
    ...FLOORS.filter(id => !FLOOR_OWN[id] && !SHOP_NO.floor.includes(id) && !(typeof GIFT_FLOOR !== 'undefined' && GIFT_FLOOR[id])).map(id => 'l:' + id),
  ];
}
function shopStock(){
  const e = earnData(), t = todayStr();
  if (e.shop && e.shop.d === t && Array.isArray(e.shop.items)){
    // 改版前今天已經擺出來的稀有家具：還沒買的收起來（買過的留著顯示「有了」）
    const keep = e.shop.items.filter(x => { const p = shopParse(x); return !(p.kind === 'furn' && shopRare(p.id) && !FURN_OWN[p.id]); });
    if (keep.length !== e.shop.items.length){ e.shop.items = keep; save(); }
    return e.shop;
  }
  const pool = shopPool();
  const rnd = mulberry32(hashStr('shop' + t) ^ (S.seed || 1));
  for (let i = pool.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  e.shop = {d: t, items: pool.slice(0, SHOP_N), bought: []};
  save();
  return e.shop;
}
// 換一批：免費、不限次數。先從剛剛沒擺出來的抽，不夠 6 件再拿剛剛那幾件補。
// 寫回真正的存檔 earnData().shop.items（js/kitchen.js 包過的 shopStock 回的是給畫面看的那一份）
function shopReroll(){
  shopStock(); const st = earnData().shop, pool = shopPool(); if (!pool.length) return;
  const mix = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const was = new Set(st.items), fresh = mix(pool.filter(s => !was.has(s))), again = mix(pool.filter(s => was.has(s)));
  st.items = [...fresh, ...again].slice(0, SHOP_N);
  save();
  const qs = SHOP_RR_QUIPS.filter(q => q !== shopQuip);
  shopQuip = qs[Math.floor(Math.random() * qs.length)];
  const box = $('#sheet .sp-box'), top = box ? box.scrollTop : 0;
  shopOpen(true);
  const nb = $('#sheet .sp-box'); if (nb) nb.scrollTop = top;
}
const shopPic = x => (x.kind === 'furn' ? furnSVG(x.id) : x.kind === 'wall' ? `<span class="sw w-${x.id}"></span>` : x.kind === 'floor' ? `<span class="sw f-${x.id}"></span>` : (typeof shopKeyPic === 'function' ? shopKeyPic(x.id) : ''));
// 原本 18 件家具的名字（新家具自己帶 name）
const FURN_NAME = {bed:'床', rug:'地毯', lamp:'檯燈', eggchair:'蛋椅', frame:'相框', toybox:'玩具箱', closet:'衣櫃', sofa:'沙發', tv:'電視', table:'茶几', shelf:'櫃子', plant:'盆栽', clock:'時鐘', tub:'浴缸', sink:'洗手台', mat:'踏墊', towel:'毛巾架', duck:'小鴨'};
const shopName = x => (x.kind === 'furn' ? FURN[x.id].name || FURN_NAME[x.id] || '家具' : x.kind === 'wall' ? (typeof decoName === 'function' ? decoName('wall', x.id) : '') + '壁紙' : x.kind === 'floor' ? (typeof decoName === 'function' ? decoName('floor', x.id) : '') + '地板' : (typeof shopKeyName === 'function' ? shopKeyName(x.id) : ''));
let shopQuip = '';
// 小店賣的全部有幾樣（有沒有買都算）：家具、壁紙、地板，排除的跟 shopPool 一樣
function shopAllN(){
  return Object.keys(FURN).filter(id => !FURN[id].season && !FURN[id].gift && !FURN[id].collab && !SHOP_NO.furn.includes(id) && !shopRare(id)).length
    + WALLS.filter(id => !SHOP_NO.wall.includes(id) && !(typeof GIFT_WALL !== 'undefined' && GIFT_WALL[id])).length
    + FLOORS.filter(id => !SHOP_NO.floor.includes(id) && !(typeof GIFT_FLOOR !== 'undefined' && GIFT_FLOOR[id])).length;
}
const SHOP_DONE_QUIPS = ['店裡的東西你全買了。我是很高興，倉庫是很空。', '全部賣完了。下次進貨要等我想到再說。', '你是我最好的客人。這句話我只說一次。'];
// 買齊了：一張卡寫件數，下面是幣還能用的地方（娃娃機的稀有家具、街上的店、下面的行李用品）
function shopDoneHTML(){
  const go = (k, t) => `<button type="button" class="btn sm" data-spdone="${k}">${t}</button>`;
  return `<div class="sp-done"><b>小店的 ${shopAllN()} 樣東西，你全部都有了</b>
    <small>家具、壁紙、地板都買齊了。稀有家具只能在娃娃機用碎片拼；幣也可以帶去街上的店，或買下面的車票和點心，讓娃娃出門。</small>
    <div class="sp-done-go">${go('claw', '去娃娃機')}${go('street', '出門逛街')}</div></div>`;
}
function shopOpen(keep){
  if (VISIT) return;
  setPage('room');
  const st = shopStock(), e = earnData();
  if (!keep || !shopQuip) shopQuip = SHOP_QUIPS[Math.floor(Math.random() * SHOP_QUIPS.length)];
  // 固定賣的大東西（新房間的鑰匙和梯子，js/rooms.js）排在最前面
  const keys = typeof shopKeys === 'function' ? shopKeys().map(id => 'k:' + id) : [];
  const list = [...keys, ...st.items].map(shopParse).filter(shopValid);
  const cards = list.map((x, i) => {
    const own = shopOwned(x), p = shopPrice(x);
    // 家具每一間都能擺；已經有的可以點「去擺」，打開現在這一間的收納架、捲到那一件
    const tag = x.kind === 'furn' ? furnRoomTag(x.id) : x.kind === 'key' ? `<span class="rm-tag">買了就能進${ROOM_KEY[x.id].name}</span>` : '<span class="rm-tag">每一間都能換</span>';
    const have = x.kind === 'furn' ? `<button class="btn sm sp-go" data-spgo="${x.id}" aria-label="有了，去擺${shopName(x)}">有了・去擺</button>` : '<small>有了</small>';
    return `<div class="sp-it ${own ? 'own' : ''}"><span class="tile">${shopPic(x)}</span><b>${shopName(x)}</b>${tag}
      ${own ? have : `<button class="btn y sm" data-sp="${i}" aria-label="買${shopName(x)}，${p} 枚幣">${COIN}${p}</button>`}</div>`;
  }).join('');
  const bag = earnBagN();
  // 還有沒擺出來、可以買的，才給「換一批」；能買的都有了就說今天沒有新東西
  const more = shopPool().length > 0, none = !more && !list.some(x => !shopOwned(x));
  // 1203-130：小店賣的家具、壁紙、地板全部都有了（買齊了）。火腿換一句話，告訴你幣還能拿去哪裡
  const done = !more && shopAllN() > 0 && !list.some(x => x.kind !== 'key' && !shopOwned(x));   // 房間鑰匙還沒買也算（鑰匙照樣列在上面）
  if (done && !SHOP_DONE_QUIPS.includes(shopQuip)) shopQuip = SHOP_DONE_QUIPS[Math.floor(Math.random() * SHOP_DONE_QUIPS.length)];
  const rr = more ? `<button class="btn sm sp-rr" data-sp="rr" aria-label="換一批"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 8.5A7.5 7.5 0 0 0 5.3 7.8M5 15.5a7.5 7.5 0 0 0 13.7.7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M4.5 3.8v4.6h4.6M19.5 20.2v-4.6h-4.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>換一批</button>` : '';
  openSheet(`<div class="hd">${SHOP_ICON}<span>火腿的小店</span><small class="pc-left">${COIN}${S.coins}</small></div>
    <div class="sp-box"><div class="yd-pg sp-pg"><img src="${SPR.piggy}" alt=""><p>${shopQuip}</p>${rr}</div>
      ${list.length ? `<div class="sp-grid">${cards}</div>` : ''}
      ${done ? shopDoneHTML() : none ? '<p class="al-em">今天沒有新東西了。能買的你都有了，明天再來看看。</p>' : ''}
      ${typeof tvShopHTML === 'function' ? tvShopHTML() : ''}
      <div class="er-it sp-sell ${bag ? '' : 'off'}"><span class="ic">${EARN_FLOWER}</span><span class="tx2"><b>收花和果子</b><small>${bag ? `你有 ${e.bag.flower} 朵花、${e.bag.fruit} 顆果子，一個 1 枚` : '花園的花圃每天可以摘花，樹兩天掉一顆果子'}</small></span>${bag ? `<button class="btn y sm" data-sp="sell">換 ${bag} 枚</button>` : ''}</div>
      <small class="bk-note">每天換一批，不喜歡也可以自己換。娃娃機的扭蛋也夾得到家具；稀有家具小店不賣，只能在娃娃機用碎片拼。</small></div>`);
  shopOpen.list = list;
  evOpen = false; alOpen = false;
}
function shopBuy(i){
  const x = (shopOpen.list || [])[i]; if (!x || shopOwned(x)) return;
  const p = shopPrice(x);
  if (S.coins < p){ toast(`還差 ${p - S.coins} 枚幣`); return; }
  S.coins -= p;
  if (x.kind === 'furn'){ FURN_OWN[x.id] = 1; newFurnAdd(x.id); } else if (x.kind === 'wall') WALL_OWN[x.id] = 1; else if (x.kind === 'floor') FLOOR_OWN[x.id] = 1;
  else if (typeof shopKeyBuy === 'function') shopKeyBuy(x.id);
  const st = shopStock(); st.bought.push(`${x.kind[0]}:${x.id}`);
  if (typeof setCheck === 'function') setCheck();   // 湊齊系列的獎品（js/furn2.js）
  renderHud(); save();
  if (x.kind === 'key') return;   // 新房間：js/rooms.js 會關掉小店、帶你過去
  render();
  toast(x.kind === 'furn' ? `買了${shopName(x)}，按「去擺」帶你過去` : `買了${shopName(x)}，在收納架的牆和地板那一頁`);
  shopOpen(true);
}
$('#sheet').addEventListener('click', e => {
  const g = e.target.closest('[data-spgo]'); if (g){ furnGo(g.dataset.spgo); return; }
  const dn = e.target.closest('[data-spdone]');
  if (dn){ $('#sheet').hidden = true; if (dn.dataset.spdone === 'claw') setPage('claw'); else if (typeof streetOpen === 'function') streetOpen('cafe', {jump: 1}); return; }
  const b = e.target.closest('[data-sp]'); if (!b) return;
  if (b.dataset.sp === 'rr') shopReroll();
  else if (b.dataset.sp === 'sell'){ const n = earnSellBag(); if (n) toast(`換了 ${n} 枚幣`); shopOpen(true); }
  else shopBuy(+b.dataset.sp);
});
(function(){
  const b = document.createElement('button');
  b.className = 'rbtn shopb'; b.id = 'shopBtn'; b.setAttribute('aria-label', '火腿的小店'); b.innerHTML = SHOP_ICON;
  // 小店搬到街上了（js/street.js）：按了從街頭走到小店門口、打開小店
  b.addEventListener('click', () => { if (!$('#sheet').hidden && $('#sheet .sp-box')){ $('#sheet').hidden = true; return; } if (typeof streetOpen === 'function' && !VISIT) streetOpen('ham', {enter: 1, walk: 1}); else shopOpen(); });
  room.appendChild(b);
})();
