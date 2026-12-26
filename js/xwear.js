/* ================= 聖誕市集的冬衣攤（1203-77，2026-12-10 做；企劃：~/Desktop/GitHub收藏/薯餅小窩/聖誕限定服裝企劃_1210.md） =================
   使用者 12/10：「可以，照這樣做」。賣聖誕限定的 3 件：聖誕小斗篷（衣服 30 枚）、麋鹿角髮箍（16）、冬青髮夾（8）。
   原本還有紅色毛毛耳罩（16），使用者 12/10 看了九隻戴的樣子說「拿掉耳罩 好醜」，拿掉。
   - 攤位跟市集一起開（12/11～1/1，js/xmas.js 的 xmOn），在熱飲攤右邊，招牌掛一件小斗篷；娃娃可以來顧攤，23～7 點是無人攤位
   - 點進去是 3 件的清單，已經有的寫「已經有了」；身邊有娃娃（一起出門的、在攤位裡的）就多「幫○○穿上」，直接穿
   - 買了就永遠是你的（放進 S.closet，跟衣櫃一樣），收攤以後照樣能穿；明年 12/11 再賣。不倒數、不提醒最後幾天
   - 衣櫃看得到這 3 件，標「聖誕限定」，還沒買的寫哪裡買得到（js/wardrobe.js 的 xwWhere），扭蛋開不到
   - 圖：小斗篷在 js/outfit.js（WEAR.xcape），麋鹿角、冬青在 js/looks.js（ACCESSORY_SVG、SEAT）
   存檔不加新的欄位（S.closet、S.look 本來就有） */

// 招牌、攤位裡用的小斗篷（街的座標；x、y 是領子中間，k 大小）
function xwCape(x, y, k, c){
  const red = c.dk('#e2483d'), dk = c.dk('#a82a24'), w = c.dk('#fff');
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-2.2-.6Q0-1.2 2.2-.6L3.6 4.2Q3.8 5 3 5Q2.4 5.6 1.6 5.1Q.8 5.7 0 5.2Q-.8 5.7-1.6 5.1Q-2.4 5.6-3 5Q-3.8 5-3.6 4.2Z" fill="${red}" stroke="${dk}" stroke-width=".35" stroke-linejoin="round"/>`
    + [-2, -1, 0, 1, 2].map(i => `<circle cx="${i}" cy="${(-.5 + Math.abs(i) * -.08 + (i === 0 ? .25 : 0)).toFixed(2)}" r=".62" fill="${w}"/>`).join('')
    + `<path d="M-1.4 1L-2.1 3.6M0 1.2V3.8M1.4 1L2.1 3.6" fill="none" stroke="${dk}" stroke-width=".22" stroke-linecap="round" opacity=".45"/>`   // 小圖不畫毛球：兩顆白點看起來像眼睛
    + [-3.3, -2.36, -1.42, -.47, .47, 1.42, 2.36, 3.3].map(i => `<circle cx="${i}" cy="${(4.95 - Math.abs(i) * .1).toFixed(2)}" r=".6" fill="${w}"/>`).join('') + `</g>`;
}
const xwImg = (svg, x, y, w, h) => `<image href="${svgSrc(svg)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
// 街上的小木屋：招牌是斗篷，窗裡掛兩件小斗篷、一個麋鹿角
function xwHut(cx, L, c){
  const dk = c.dk('#9a6431');
  return {
    sign: xwCape(cx, 44, .95, c),
    goods: [L + 8, L + 20].map(x => `<path d="M${x} 58.2v1.4" stroke="${dk}" stroke-width=".3"/>` + xwCape(x, 60.4, .75, c)).join('')
      + xwImg(LOOKS.ACCESSORY_SVG.antler, L + 10.5, 62, 7, 5),
  };
}
// 攤位裡：上面一排掛著斗篷，下面一層擺兩件頭飾
function xwRack(ry, wy, c){
  const dk = c.dk('#9a6431'), bar = `<path d="M22 ${ry + 20}h56" stroke="${dk}" stroke-width=".9" stroke-linecap="round"/>`;
  const capes = [32, 50, 68].map(x => `<path d="M${x} ${ry + 20}v2.6" stroke="${dk}" stroke-width=".45"/>` + xwCape(x, ry + 24, 2.1, c)).join('');
  const shelf = stwR(20, wy - 11, 60, 2.4, 1, c.dk('#e0a85a'));
  const A = LOOKS.ACCESSORY_SVG;
  return bar + capes + shelf + xwImg(A.antler, 28, wy - 22, 16, 11.5) + xwImg(A.holly, 55, wy - 16.8, 17, 6);
}

/* ---------- 清單、買、幫娃娃穿上 ---------- */
// 清單上的小圖：頭飾畫頭飾；斗篷畫一隻娃娃穿著（身邊有娃娃就畫牠，沒有就畫薯餅）
function xwIcon(k, d){
  const it = LOOK_ITEMS[k];
  if (it.kind === 'hat') return `<span class="xw-ic"><img alt="" src="${svgSrc(LOOKS.ACCESSORY_SVG[it.id])}"></span>`;
  return `<span class="xw-ic">${dollPic(d && OUTFIT_OK(d) ? d : 'sloth', {outfit: it.id})}</span>`;
}
function xwPanel(ds){
  const who = ds.length ? `<p class="stw-who">${andJoin(ds.map(d => DOLL_NAME[d]))}在這裡</p>` : '';
  const rows = XW_KEYS.slice().sort((a, b) => (LOOK_ITEMS[a].kind === 'outfit' ? 0 : 1) - (LOOK_ITEMS[b].kind === 'outfit' ? 0 : 1)).map(k => {   // 斗篷排第一
    const it = LOOK_ITEMS[k], own = hasLook(k);
    const right = own ? '<small class="stw-full">已經有了</small>'
      : `<button type="button" class="btn y sm" data-stwbuy="${k}" aria-label="買${it.name}，${it.price} 枚幣">${COIN}${it.price}</button>`;
    const dress = own && ds.length ? `<span class="xw-dress">${ds.map(d => {
        const on = (lookOf(d)[it.kind] || '') === it.id;
        return `<button type="button" class="btn sm${on ? ' on' : ''}" data-xm="xwwear" data-k="${k}" data-d="${d}" aria-pressed="${on}">${on ? `${DOLL_NAME[d]}穿著` : `幫${DOLL_NAME[d]}穿上`}</button>`;
      }).join('')}</span>` : '';
    return `<li class="xw-li">${xwIcon(k, ds[0])}<span class="stw-bt"><b>${it.name}</b><small>${it.kind === 'outfit' ? '衣服' : '帽子・配件'}</small></span>${right}${dress}</li>`;
  }).join('');
  return `${who}<ul class="stw-menu xw-menu">${rows}</ul>
    <p class="bk-note">買了就一直是你的，衣櫃裡換得到。${ds.length ? '' : '帶娃娃來，可以直接幫牠穿上。'}</p>`;
}
function xwBuy(k){
  const it = LOOK_ITEMS[k]; if (!it || !it.xm || stwIn !== 'xwear' || !xmState) return;   // 沒開市（12/11 以前、1/2 以後）一律買不到
  if (hasLook(k)){ toast(`${it.name}已經有了`); return; }
  if (!xmCanBuy(it.price)) return;
  S.coins -= it.price; lookGet(k);
  stwAfterBuy();
  const ds = stwInDolls('xwear');
  toast(ds.length ? `買了${it.name}，可以幫${andJoin(ds.map(d => DOLL_NAME[d]))}穿上` : `買了${it.name}，衣櫃裡換得到`);
}
// 幫在攤位裡的娃娃穿上（跟衣櫃的 wear() 一樣存法）；已經穿著再點一下就脫掉
function xwWear(d, k){
  const it = LOOK_ITEMS[k]; if (!it || !hasLook(k) || !DOLL_NAME[d]) return;
  if (it.kind === 'outfit' && !OUTFIT_OK(d)){ toast(`${DOLL_NAME[d]}這套還在做`); return; }
  const cur = lookOf(d), off = (cur[it.kind] || '') === it.id;
  const l = S.look[d] = Object.assign({}, cur, {[it.kind]: off ? 'none' : it.id});
  if (l.hat === 'none') delete l.hat;
  if (l.outfit === 'none') delete l.outfit;
  if (!l.hat && !l.outfit) delete S.look[d];
  save(); if (typeof redressRoom === 'function') redressRoom(d);
  stwInPaint();
  if (!off && typeof hopeHit === 'function') hopeHit('wear', d, k);   // 娃娃的小心願（js/hope.js）：在攤位換上也算
  if (!off) setTimeout(() => xwSay(d, dressLine(d, k)), 250);
}
// 清單開著的時候，娃娃頭上的泡泡會蓋到清單，改放在清單裡「○○在這裡」下面（1203-77，1209 回報）
function xwSay(d, text){
  const card = $('#stw .stw-card'), who = card && !card.hidden && card.querySelector('.stw-who');
  if (!who) return stwSays(d, text);
  card.querySelectorAll('.xw-say').forEach(x => x.remove());
  const b = document.createElement('p'); b.className = 'xw-say'; b.textContent = `${DOLL_NAME[d]}：「${text}」`;
  who.after(b); clearTimeout(xwSay.t); xwSay.t = setTimeout(() => b.remove(), 3600);
}
{ const prev = xmClick; xmClick = function(el){
    if (el.dataset.xm === 'xwwear') return xwWear(el.dataset.d, el.dataset.k);
    return prev.apply(this, arguments);
  }; }
