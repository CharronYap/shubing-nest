/* 薯餅蛋蛋島 × 小窩 聯名（2026-12-03，P2 第一批：蛋蛋島最前面四章）
   使用者決定：照蛋蛋島做，從最開始的關卡做起（第 1～30 關）。每一章一件聯名家具、兩件土產、一個坐船去的旅行地點。
   這個檔只放家具和過關送的表，要排在 'furn4' 後面、'paper' 前面（js/paper.js 載入時把當下 FURN 裡的家具轉成紙雕）。
   旅行地點、土產、明信片在 js/eggtrip.js（排在 'abroad' 後面）。

   對照蛋蛋島（BONK520/shubing 的 js/mapart.js 第 142～147 行、js/story.js 前四段，只讀）：
     蛋蛋碼頭 1～15 關（教學）  海浪、小帆船、棕櫚樹、貝殼、海星、遮陽傘；故事：碼頭漂來一箱龍龍的蛋，蛋跑到島上每個地方。
     毛毛村 16～20 關           房子、狗屋、腳印、柵欄、花；皮蛋長大的地方，屋頂都是糖霜。往下一站是一排圓圓的樹叢。
     果樹林 21～25 關           果樹、水果籃、樹叢；樹上長的是巧克力。往下一站是城牆和城門。
     薯餅城堡 26～30 關         塔樓（粉紅、藍、紫的屋頂、黃旗子）、薯餅；薯餅住在這裡，常常忘記門在哪裡；門口被甘草漩渦糖卡住。出了城門是沙丘。
   畫法照小窩的家具（st() 描邊、每一塊有自己的填色，紙雕自動轉），顏色從蛋蛋島地圖物件抄，每件放一顆龍龍的彩色點點蛋當聯名記號。
   跟小窩現有的家具分開：木箱（crate）、小船床、貝殼燈、魚缸都已經有了，所以碼頭做路標、果樹林做果樹盆栽。

   規則（使用者決定，B 的交接 H-02、H-04）：
   - 來源是「蛋蛋島聯名」（collab: 'egg'），gift: 1：不進娃娃機、不進小店、不算普通／特別／稀有（js/rarity.js 另外再擋一次 collab）。
   - 怎麼拿：蛋蛋島那一章的最後一關有星星，小窩連上同一個蛋蛋島帳號就送到（js/account.js 對完錢包之後看）。
   - 名字一律 EGM／egm 開頭，避開 B 已經用掉的（EGM_C、EGM_FURN、egmEgg…，見 B 的交接 H-06）。 */

// 龍龍蛋（蛋蛋島地圖 dinoegg 的配色），家具版有描邊
const egmEarlyEgg = (x, y, k = 1) => `<ellipse cx="${x}" cy="${y}" rx="${6.4 * k}" ry="${8.4 * k}" fill="#fff6e4" ${st('#d9c29c', 1.8)}/>`
  + [[-2, -4, 1.9, '#7fd6a6'], [2.6, 2, 1.6, '#8fc9ff'], [-2.4, 4, 1.3, '#ffb36b'], [2.2, -5.6, 1.1, '#8fc9ff']].map(([u, v, r, f]) => `<circle cx="${(x + u * k).toFixed(2)}" cy="${(y + v * k).toFixed(2)}" r="${(r * k).toFixed(2)}" fill="${f}"/>`).join('');
// 五角星（海星、旗子上的星星）：中心 (x, y)、外半徑 R、內半徑 r
const egmEarlyStar = (x, y, R, r = R * .45) => Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r : R; return (i ? 'L' : 'M') + (x + Math.cos(a) * k).toFixed(2) + ' ' + (y + Math.sin(a) * k).toFixed(2); }).join('') + 'Z';
// 薯餅（蛋蛋島地圖 hashbrown）：左上角 (x, y)、寬 w
const egmEarlyHash = (x, y, w) => { const h = w * .46; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h * .42}" fill="#f6bd4f" ${st('#c97a1c', 1.4)}/>`
  + [[.22, .35], [.45, .25], [.68, .4], [.32, .68], [.6, .7]].map(([u, v]) => `<circle cx="${(x + u * w).toFixed(2)}" cy="${(y + v * h).toFixed(2)}" r="${(w * .045).toFixed(2)}" fill="#c97a1c"/>`).join(''); };

const EGM_EARLY_FURN = {
  // 第 1 站 蛋蛋碼頭（第 15 關）：木頭柱子上兩塊箭頭木牌，一塊指往海、一塊指往島上；柱子下是一小堆沙、海星和一顆龍龍蛋
  egm_docksign: {room: 'living', name: '蛋蛋碼頭路標', gift: 1, collab: 'egg', egL: 15, egCh: '蛋蛋碼頭', vb: [60, 96], w: 15, svg: () => `
    <ellipse cx="30" cy="88" rx="27" ry="6.400" fill="#fdeccb" ${st('#e0c49a', 2)}/>
    <rect x="26" y="12" width="7" height="77" rx="2.400" fill="#c98f56" ${st('#9a6431', 2)}/>
    <circle cx="29.500" cy="10" r="5.200" fill="#ffd66b" ${st('#d99a1c', 1.600)}/>
    <path d="M6 20h38l9 9-9 9H6z" fill="#ff9cc8" ${st('#e0609d', 2)}/>
    <path d="M12 26h24M12 32h16" ${st('#fff', 2.200)} fill="none"/>
    <path d="M55 46H17l-9 9 9 9h38z" fill="#8fd3ef" ${st('#4a9fd0', 2)}/>
    <path d="M23 52h24M29 58h14" ${st('#fff', 2.200)} fill="none"/>
    <path d="M8 74q5-3 10 0t10 0" ${st('#8fd3ef', 2)} fill="none"/>
    <path d="${egmEarlyStar(12, 84, 6.400, 3)}" fill="#ff9e7a" ${st('#d9673f', 1.500)}/>
    ${egmEarlyEgg(46, 80, .85)}`},
  // 第 2 站 毛毛村（第 20 關）：皮蛋長大的村子的狗屋，屋頂中間淋了一圈糖霜（彩色糖粒；屋頂尖端留紅色，紙雕版才看得出屋頂的形狀），門口探出一顆龍龍蛋，旁邊一個水碗
  egm_doghouse: {room: 'living', name: '毛毛村狗屋', gift: 1, collab: 'egg', egL: 20, egCh: '毛毛村', vb: [84, 76], w: 23, svg: () => `
    <rect x="12" y="34" width="56" height="39" rx="4" fill="#ffd3a8" ${st('#d99a6a', 2.200)}/>
    <path d="M4 38L40 7l36 31z" fill="#ff8f8f" ${st('#d9606a', 2.400)}/>
    <path d="M27.800 17.500h24.400L63.200 27q-3.900 5.400-7.700 0q-3.900 5.400-7.700 0q-3.900 5.400-7.800 0q-3.900 5.400-7.700 0q-3.900 5.400-7.800 0q-3.900 5.400-7.700 0z" fill="#fff" ${st('#e8d8e0', 1.600)}/>
    ${[[31, 20, '#8fd3ef', 20], [38, 23, '#ffd66b', -30], [45, 19.500, '#a8e0a0', 40], [52, 24, '#b99bff', -10], [24, 25, '#ffb36b', 60]].map(([x, y, c, r]) => `<rect x="${x}" y="${y}" width="4" height="1.800" rx=".9" fill="${c}" transform="rotate(${r} ${x + 2} ${y + .9})"/>`).join('')}
    <path d="M28 73V55a12 12 0 0 1 24 0v18z" fill="#8a5a44" ${st('#6a4030', 2)}/>
    ${egmEarlyEgg(40, 64, .8)}
    <rect x="31" y="38" width="18" height="7" rx="2" fill="#fff6ea" ${st('#d99a6a', 1.400)}/>
    <g fill="#c98f6b"><ellipse cx="20" cy="58" rx="3.200" ry="2.600"/><circle cx="16.600" cy="54" r="1.400"/><circle cx="19.200" cy="52.400" r="1.400"/><circle cx="22" cy="52.600" r="1.400"/><circle cx="24.200" cy="54.400" r="1.400"/></g>
    <path d="M62 66h16l-2 7H64z" fill="#8fd3ef" ${st('#4a9fd0', 1.800)}/><path d="M64 68.500h12" ${st('#fff', 1.600)} fill="none"/>`},
  // 第 3 站 果樹林（第 25 關）：盆栽的小果樹，樹上長的是巧克力（深咖啡色的圓果子，上面一道白色的淋醬），編織的盆子是蛋蛋島的水果籃
  egm_chocotree: {room: 'balcony', name: '巧克力果樹', gift: 1, collab: 'egg', egL: 25, egCh: '果樹林', vb: [66, 94], w: 18, svg: () => `
    <rect x="29" y="44" width="8" height="34" rx="2.600" fill="#b98257" ${st('#8a5a3c', 1.800)}/>
    <circle cx="33" cy="32" r="27" fill="#68c085" ${st('#3f9a5e', 2.200)}/>
    <circle cx="22" cy="23" r="9.500" fill="#8ad6a0"/>
    ${[[17, 37], [41, 21], [47, 40], [29, 47], [34, 13], [12, 26], [25, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.600" fill="#7a4a32" ${st('#5a3020', 1.400)}/><path d="M${x - 2.400} ${y - 1.400}q2.400-2.200 4.800 0" ${st('#fff6ea', 1.300)} fill="none"/>`).join('')}
    <rect x="11" y="72" width="44" height="7" rx="2.400" fill="#e2b07a" ${st('#a8703f', 1.800)}/>
    <path d="M14 79h38l-5 13H19z" fill="#d49a63" ${st('#a8703f', 2)}/>
    <path d="M16 85h34" ${st('#a8703f', 1.600)} fill="none"/>
    ${egmEarlyEgg(56, 82, .75)}`},
  // 第 4 站 薯餅城堡（第 30 關）：塔樓形狀的書櫃。粉紅屋頂上插一支黃旗子，上面一格放一塊薯餅，下面一格是書和一顆龍龍蛋
  egm_castletower: {room: 'study', name: '薯餅城堡塔樓櫃', gift: 1, collab: 'egg', egL: 30, egCh: '薯餅城堡', vb: [58, 112], w: 16, svg: () => `
    <rect x="27.800" y="3" width="2.800" height="18" rx="1" fill="#a5657f"/>
    <path d="M30.600 4l13 4.500-13 4.500z" fill="#ffd45c" ${st('#d99a1c', 1.400)}/>
    <rect x="8" y="42" width="42" height="68" rx="3" fill="#f6ead6" ${st('#cdb48e', 2.200)}/>
    <path d="M4 44L29 17l25 27z" fill="#ff8fb8" ${st('#e0609d', 2.200)}/>
    <path d="M8 52h42" ${st('#e6d3b4', 1.600)} fill="none"/>
    <path d="M16 76V64a13 13 0 0 1 26 0v12z" fill="#7a5a7a" ${st('#cdb48e', 1.800)}/>
    ${egmEarlyHash(19, 66, 20)}
    <path d="M14 104V90a4 4 0 0 1 4-4h22a4 4 0 0 1 4 4v14z" fill="#7a5a7a" ${st('#cdb48e', 1.800)}/>
    ${[[17, '#ff9cc8', 14], [22, '#8fd3ef', 16], [27, '#ffd66b', 13]].map(([x, c, h]) => `<rect x="${x}" y="${104 - h}" width="4.400" height="${h}" rx="1" fill="${c}"/>`).join('')}
    ${egmEarlyEgg(37, 97, .7)}
    <path d="M10 76h38M10 104h38" ${st('#cdb48e', 2.600)} fill="none"/>`},
};
Object.keys(EGM_EARLY_FURN).forEach(id => {
  if (FURN[id]) { console.warn('[eggdata] 家具 id 已經有了，跳過', id); return; }
  FURN[id] = EGM_EARLY_FURN[id];
  const l = ROOM_FURN[FURN[id].room] = ROOM_FURN[FURN[id].room] || [];
  if (!l.includes(id)) l.push(id);
});

/* 過關送（H-04）：蛋蛋島那一章的最後一關有星星就送。id 要跟蛋蛋島那邊的 NEST_GIFTS（BONK520/shubing js/cosmetics.js）一樣，
   蛋蛋島才能在那幾關的開始卡寫「過關送薯餅小窩「…」」。B 那七批（145～210 關）沒有接，表裡也不放。
   領過的記在 S.album.cg = {獎勵 id: 領到的那一刻}（規則不收新的最上層欄位，所以不照草稿放 S.collabGot）。兩台合併取聯集、留比較早的時間。 */
const EGM_GIFTS = Object.keys(EGM_EARLY_FURN).map(id => ({id: 'egg-' + id.replace(/^egm_/, '') + '-' + EGM_EARLY_FURN[id].egL, level: EGM_EARLY_FURN[id].egL, chapter: EGM_EARLY_FURN[id].egCh, furn: id, name: EGM_EARLY_FURN[id].name}));
const egmGot = () => { const a = S.album || (S.album = {}); if (!a.cg || typeof a.cg !== 'object' || Array.isArray(a.cg)) a.cg = {}; return a.cg; };
// stars：蛋蛋島存檔的 stars（{關卡: 星星}，key 可能是字串）。回這次要送的（還沒領、那一關有星星、小窩認得這件家具）
function egmGiftPending(stars){
  const st = stars && typeof stars === 'object' ? stars : {}, got = egmGot();
  return EGM_GIFTS.filter(x => !got[x.id] && Number(st[x.level] ?? st[String(x.level)]) > 0 && !!FURN[x.furn]);
}
// 真的送：家具只有「有／沒有」，重試、兩台同時領都不會多一件。回送了哪幾件
function egmGiftGrant(list, now = Date.now()){
  if (!list || !list.length) return [];
  const got = egmGot();
  list.forEach(x => { FURN_OWN[x.furn] = 1; got[x.id] = now; if (typeof newFurnAdd === 'function') newFurnAdd(x.furn); });
  save();
  return list;
}
const egmGiftText = x => `蛋蛋島的${x.chapter}過關了，寄來「${x.name}」！在家具收納架裡。`;
// 還有沒有沒領的（全部領完就不用再去讀蛋蛋島的存檔）
const egmGiftLeft = () => EGM_GIFTS.some(x => !egmGot()[x.id] && FURN[x.furn]);
