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

/* ---------- 第二批（2026-12-04）：接在城堡後面的四章，第 31～50 關 ----------
   使用者 12/04「先做家具」，選了「蛋蛋島下一批聯名」。做法跟第一批一樣：每章一件聯名家具（那一章最後一關有星星就送）。
   對照蛋蛋島（BONK520/shubing js/mapart.js 第 148～151 行、js/levels.js 第 31～50 關的盤面、js/story.js 第 31、36、41、46 關，只讀）：
     海邊 31～35 關   貝殼、遮陽傘、海星、沙灘球、棕櫚樹；第 31 關第一次出現傳送門（沙灘上的門會發光），最後一關第 35 關的盤面是燈塔
     甜點 36～40 關   甜甜圈、餅乾、彩色糖粒；沙灘變成糖霜、滴下奶油；最後一關第 40 關的盤面是巧克力盒
     天空 41～45 關   雲、氣球、小鳥；走在棉花糖雲上，有一顆蛋卡在雲上；最後一關第 45 關是土星
     花園 46～50 關   鬱金香、花、蝴蝶、樹叢；彩虹掉到花圃；最後一關第 50 關是彩虹
   這四章的主題小窩都有了（海邊系列、甜點系列、雲朵系列、星球燈、甜甜圈坐墊、彩虹長椅、門外的花園），所以挑那一站特有、小窩沒有的東西：
     海邊：燈塔＋傳送門（不做貝殼燈、小船）。甜點：巧克力盒做成櫃子，上緣滴奶油（不做蛋糕、杯子蛋糕、甜甜圈）。
     天空：氣球綁著的小鳥屋（不做雲、星球、月亮、火箭、熱氣球）。花園：鬱金香立燈，葉子上停一隻蝴蝶（不做盆栽、花架、彩虹）。
   章名照地圖寫（海邊、甜點、天空、花園），蛋蛋島那邊的測試會比對；家具名字前面加「…站」，跟小窩自己的海邊、花園分開。 */
// 一滴一滴的奶油邊：從 x0 到 x1、上緣在 y，每 step 一滴，長短照 drops 輪流
const egmMidDrip = (x0, x1, y, step, drops) => { let d = `M${x0} ${y}H${x1}V${y + 3}`; let i = 0;
  for (let x = x1; x > x0 + .1; x -= step, i++){ const L = drops[i % drops.length], m = x - step / 2; d += `Q${x - 1} ${y + 3} ${m + 2.200} ${y + 3}V${y + L}a2.200 2.200 0 0 1 -4.400 0V${y + 3}Q${x - step + 1} ${y + 3} ${x - step} ${y + 3}`; }
  return d + 'z'; };
const EGM_MID_FURN = {
  // 第 5 站 海邊（第 35 關）：紅白條紋的小燈塔，晚上頂端會亮。塔底的門是蛋蛋島的傳送門（一圈紫色的光），沙堆上一顆海星、一個貝殼、一顆龍龍蛋
  egm_lighthouse: {room: 'study', name: '海邊站燈塔', gift: 1, collab: 'egg', egL: 35, egCh: '海邊', vb: [56, 108], w: 15, glow: [.5, .18], svg: () => {
    const L = y => 16 - (y - 34) * .1, R = y => 40 + (y - 34) * .1, band = (a, b) => `<path d="M${L(a).toFixed(2)} ${a}H${R(a).toFixed(2)}L${R(b).toFixed(2)} ${b}H${L(b).toFixed(2)}z" fill="#ff6b8a"/>`;
    return `
    <ellipse cx="28" cy="99" rx="26" ry="7" fill="#fdeccb" ${st('#e0c49a', 2)}/>
    <path d="M16 34H40L46 96H10z" fill="#fff" ${st('#d94a6a', 2.200)}/>
    ${band(44, 54)}${band(66, 76)}
    <rect x="11" y="30" width="34" height="5.600" rx="2.400" fill="#ff8fb8" ${st('#d94a6a', 1.800)}/>
    <rect x="17" y="14" width="22" height="16" rx="3" fill="#ffe27a" ${st('#d99a1c', 2)}/>
    <path d="M24.500 15v14M31.500 15v14" ${st('#f2b84a', 1.600)} fill="none"/>
    <path d="M13 16L28 4l15 12z" fill="#ff6b8a" ${st('#d94a6a', 2)}/>
    <circle cx="28" cy="3.600" r="2.600" fill="#ffd45c" ${st('#d99a1c', 1.400)}/>
    <path d="M18 96V84a10 10 0 0 1 20 0v12z" fill="#b99bff" ${st('#7a5ad0', 2)}/>
    <path d="M22 96V85a6 6 0 0 1 12 0v11z" fill="#e2f6ff"/>
    ${egmEarlyEgg(28, 90, .62)}
    <path d="${egmEarlyStar(8, 100, 5.600, 2.600)}" fill="#ff9e7a" ${st('#d9673f', 1.400)}/>
    <path d="M42 102a6 6.400 0 0 1 12 0z" fill="#ffc6d8" ${st('#e88aa8', 1.400)}/><path d="M48 102v-5M45 102l-1.200-4M51 102l1.200-4" ${st('#e88aa8', 1.100)} fill="none"/>`; }},
  // 第 6 站 甜點（第 40 關）：打開的巧克力盒做成的櫃子。蓋子翹在後面、綁一條金色緞帶；盒子上緣滴下奶油（沙灘變成糖霜那一段）；
  // 裡面六格放巧克力，其中一格躲著一顆龍龍蛋
  egm_chocobox: {room: 'kitchen', name: '甜點站巧克力櫃', gift: 1, collab: 'egg', egL: 40, egCh: '甜點', vb: [88, 92], w: 25, svg: () => `
    <rect x="14" y="78" width="7" height="12" rx="2.400" fill="#9a6431"/><rect x="67" y="78" width="7" height="12" rx="2.400" fill="#9a6431"/>
    <rect x="10" y="3" width="68" height="25" rx="5" fill="#ffc2dc" ${st('#e0609d', 2.200)}/>
    <rect x="40" y="3" width="8" height="25" fill="#ffd45c" ${st('#d99a1c', 1.600)}/>
    <path d="M44 12c-7-7-14-3-10 2 2 2 6 1 10-2zM44 12c7-7 14-3 10 2-2 2-6 1-10-2z" fill="#ffd45c" ${st('#d99a1c', 1.600)}/>
    <rect x="6" y="28" width="76" height="52" rx="6" fill="#ff9cc8" ${st('#e0609d', 2.400)}/>
    <path d="${egmMidDrip(7, 81, 29, 9.25, [7, 11, 6, 9, 12, 7, 10, 8])}" fill="#fff8ee" ${st('#e8d2c8', 1.400)}/>
    <rect x="13" y="42" width="62" height="32" rx="3.600" fill="#fff3e6" ${st('#e0b8a0', 1.800)}/>
    <path d="M33.700 42v32M54.300 42v32M13 58h62" ${st('#e0b8a0', 1.600)} fill="none"/>
    ${[[23.300, 50], [64.600, 50], [23.300, 66], [44, 66]].map(([x, y], i) => i === 1
      ? `<path d="M${x} ${y + 4.400}c-6-3.600-7.600-7.400-5.400-9.400 1.800-1.600 4.200-.8 5.400 1.200 1.200-2 3.600-2.800 5.400-1.200 2.200 2-.6 5.800-5.400 9.400z" fill="#e0506a" ${st('#a83448', 1.400)}/>`
      : `<circle cx="${x}" cy="${y}" r="5.200" fill="#7a4a32" ${st('#5a3020', 1.400)}/><path d="M${x - 2.600} ${y - 1.400}q2.600-2.400 5.200 0" ${st('#fff6ea', 1.300)} fill="none"/>`).join('')}
    <rect x="${64.600 - 5}" y="61" width="10" height="10" rx="2" fill="#9a6a50" ${st('#5a3020', 1.400)}/><path d="M${64.600 - 2.600} 66h5.200" ${st('#ffc2dc', 1.400)} fill="none"/>
    ${egmEarlyEgg(44, 50, .68)}`},
  // 第 7 站 天空（第 45 關）：三顆氣球綁著的小鳥屋（走在雲上、蛋卡在雲上那一站），圓門裡探出一顆龍龍蛋，旁邊兩隻蛋蛋島地圖上的小鳥
  egm_birdhouse: {room: 'balcony', name: '天空站氣球鳥屋', gift: 1, collab: 'egg', egL: 45, egCh: '天空', vb: [66, 108], w: 17, svg: () => `
    <ellipse cx="33" cy="102" rx="19" ry="5" fill="#a8d98a" ${st('#6fb070', 1.800)}/>
    <rect x="30" y="58" width="6" height="44" rx="2" fill="#c98f56" ${st('#9a6431', 1.800)}/>
    <path d="M33 30L15 13M33 30V9M33 30L51 14" ${st('#b6a0b8', 1.200)} fill="none"/>
    <ellipse cx="15" cy="12" rx="8" ry="10" fill="#ff8fb8" ${st('#e0609d', 1.800)}/><ellipse cx="12.400" cy="8.400" rx="2" ry="3.400" fill="#fff"/>
    <ellipse cx="51" cy="13" rx="8" ry="10" fill="#8fc9ff" ${st('#4a90d0', 1.800)}/><ellipse cx="48.400" cy="9.400" rx="2" ry="3.400" fill="#fff"/>
    <ellipse cx="33" cy="8.500" rx="8" ry="10" fill="#ffd45c" ${st('#d99a1c', 1.800)}/><ellipse cx="30.400" cy="5" rx="2" ry="3.400" fill="#fff"/>
    <rect x="16" y="38" width="34" height="22" rx="3.600" fill="#fff4e6" ${st('#d9b48a', 2)}/>
    <path d="M10 41L33 27l23 14z" fill="#b99bff" ${st('#7a5ad0', 2.200)}/>
    <circle cx="33" cy="47.500" r="6.400" fill="#6a5a7a" ${st('#4a3a5a', 1.600)}/>
    ${egmEarlyEgg(33, 49.200, .55)}
    <rect x="28.500" y="55.500" width="9" height="3" rx="1.500" fill="#c98f56" ${st('#9a6431', 1.200)}/>
    <path d="M3 34q3-4 6 0q3-4 6 0M53 66q2.400-3.200 4.800 0q2.400-3.200 4.800 0" ${st('#8a6a9a', 1.800)} fill="none"/>`},
  // 第 8 站 花園（第 50 關）：鬱金香形狀的立燈（彩虹掉到花圃那一站），晚上花苞會亮；葉子上停一隻蝴蝶，燈座旁邊一顆龍龍蛋
  egm_tuliplamp: {room: 'bed', name: '花園站鬱金香燈', gift: 1, collab: 'egg', egL: 50, egCh: '花園', vb: [56, 110], w: 14, glow: [.5, .2], svg: () => `
    <rect x="8" y="98" width="40" height="10" rx="4.400" fill="#c98f56" ${st('#9a6431', 2)}/>
    <rect x="25.500" y="36" width="5" height="63" rx="2" fill="#5fb37a" ${st('#3f8a58', 1.600)}/>
    <path d="M28 88c-12-2-18-10-18-20 9 2 16 8 18 20z" fill="#6cc48a" ${st('#3f8a58', 1.800)}/>
    <path d="M28 76c10-1 16-8 17-17-8 1-15 7-17 17z" fill="#6cc48a" ${st('#3f8a58', 1.800)}/>
    <path d="M10 6Q7 38 28 38Q49 38 46 6L37 15L28 3L19 15z" fill="#ff8fb8" ${st('#e0609d', 2.200)}/>
    <path d="M19 15L28 3l9 12Q36 32 28 32Q20 32 19 15z" fill="#ffb3d4"/>
    <ellipse cx="28" cy="34" rx="10" ry="3.200" fill="#fff3b0" ${st('#f2c94a', 1.400)}/>
    <g transform="translate(13 66) rotate(-18)"><ellipse cx="-3.400" cy="-2.600" rx="3.600" ry="4.600" fill="#b9a3ff" ${st('#7a5ad0', 1.200)}/><ellipse cx="3.400" cy="-2.600" rx="3.600" ry="4.600" fill="#b9a3ff" ${st('#7a5ad0', 1.200)}/><ellipse cx="-2.400" cy="2.600" rx="2.400" ry="2.400" fill="#ffd45c" ${st('#d99a1c', 1)}/><ellipse cx="2.400" cy="2.600" rx="2.400" ry="2.400" fill="#ffd45c" ${st('#d99a1c', 1)}/><rect x="-.900" y="-5" width="1.800" height="9" rx=".9" fill="#6b2d4a"/></g>
    ${egmEarlyEgg(42, 99, .55)}`},
};
Object.keys(EGM_MID_FURN).forEach(id => {
  if (FURN[id]) { console.warn('[eggdata] 家具 id 已經有了，跳過', id); return; }
  FURN[id] = EGM_MID_FURN[id];
  const l = ROOM_FURN[FURN[id].room] = ROOM_FURN[FURN[id].room] || [];
  if (!l.includes(id)) l.push(id);
});

/* ---------- 第三批（2026-12-04）：中間章節的前四章，第 51～75 關（雪地 61～65 跳過，小窩已經有自己的雪地系列） ----------
   使用者 12/04「接著做蛋蛋島中間章節的聯名」。做法跟第二批一樣：每章一件聯名家具，那一章最後一關有星星就送。
   對照蛋蛋島（BONK520/shubing js/mapart.js 第 152～156 行、js/levels.js 第 51～75 關的盤面、js/story.js 第 51、56、66、71 關，只讀）：
     玩具屋 51～55 關   積木、球、地毯、氣球；盤面是小熊、小火車、積木、風箏，最後一關第 55 關是彈跳豬的臉；「這裡的玩具一直在看我們」；木門打開是山路
     大冒險 56～60 關   石頭、路牌、帳篷、松樹；盤面是寶藏鑰匙、雙塔、梯子，最後一關第 60 關是冠軍獎盃；山脊積雪，往雪地
     遊樂園 66～70 關   摩天輪、旋轉木馬、氣球；盤面是氣球、摩天輪、門票、旋轉木馬，最後一關第 70 關是雲霄飛車
     森林 71～75 關     大樹、香菇、樹叢；盤面是樹葉、橡實、貓頭鷹、小木屋，最後一關第 75 關是狐狸；「後面好黑」；林間空地掛起燈泡
   小窩已經有玩具（木馬搖椅、小火車櫃、彈跳豬的彈簧床）、小小遊樂園（摩天輪燈、旋轉木馬、售票亭、爆米花機）、森林露營（小帳篷、營火燈、木樁椅）、
   蘑菇燈，前兩批也有蛋蛋碼頭路標。所以挑那一站特有、小窩沒有的：
     玩具屋：房子形狀的娃娃屋櫃，窗戶裡的小熊和彈跳豬往外看（不做玩具箱、火車、木馬）。
     大冒險：積雪山頭做成的層架，山頂放冠軍獎盃，旁邊靠一把梯子、架上一支寶藏鑰匙（不做帳篷、路牌）。
     遊樂園：雲霄飛車軌道做成的毛巾架，車廂裡坐一顆龍龍蛋（不做摩天輪、旋轉木馬、售票亭）。
     森林：樹洞裡住著貓頭鷹的立燈，樹冠掛燈泡，樹後面露出狐狸尾巴（不做帳篷、營火、蘑菇燈）。
   房間照各間現有的聯名家具數量分：閣樓 0、浴室 1，各放一件；書房、陽台各 2，各放一件（客廳已經 5 件、臥室 3 件，這批不放）。 */
// 雲霄飛車的枕木：沿著兩段二次曲線（每段 [起點, 控制點, 終點]）每隔一段放一根，跟軌道垂直
const egmB3Ties = (...segs) => segs.map(([a, b, c]) => [.08, .25, .42, .58, .75, .92].map(t => {
  const x = (1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], y = (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1];
  const dx = 2 * (1 - t) * (b[0] - a[0]) + 2 * t * (c[0] - b[0]), dy = 2 * (1 - t) * (b[1] - a[1]) + 2 * t * (c[1] - b[1]), ang = Math.atan2(dy, dx) * 180 / Math.PI;
  return `<rect x="${(x - 1.600).toFixed(2)}" y="${(y - 5).toFixed(2)}" width="3.200" height="10" rx="1.200" fill="#ffd45c" ${st('#d99a1c', 1.200)} transform="rotate(${ang.toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})"/>`; }).join('')).join('');
const EGM_B3_FURN = {
  // 第 9 站 玩具屋（第 55 關）：房子形狀的娃娃屋櫃。屋頂開一扇圓窗，上層兩扇窗裡是小熊和彈跳豬在往外看，下層一扇木門、一疊積木、一顆龍龍蛋
  egm_dollhouse: {room: 'attic', name: '玩具屋站娃娃屋櫃', gift: 1, collab: 'egg', egL: 55, egCh: '玩具屋', vb: [72, 98], w: 19, svg: () => `
    <rect x="12" y="86" width="7" height="11" rx="2.400" fill="#9a6431"/><rect x="53" y="86" width="7" height="11" rx="2.400" fill="#9a6431"/>
    <rect x="50" y="12" width="9" height="16" rx="1.600" fill="#ffd45c" ${st('#d99a1c', 1.800)}/>
    <rect x="8" y="34" width="56" height="54" rx="4" fill="#fff4e6" ${st('#d9b48a', 2.200)}/>
    <path d="M2 38L36 8l34 30z" fill="#b99bff" ${st('#7a5ad0', 2.200)}/>
    <circle cx="36" cy="27" r="5" fill="#fff3b0" ${st('#d9b48a', 1.600)}/>
    <path d="M8 61H64" ${st('#d9b48a', 1.800)} fill="none"/>
    <rect x="13" y="40" width="19" height="16" rx="2.400" fill="#e2f6ff" ${st('#d9b48a', 1.600)}/>
    <rect x="40" y="40" width="19" height="16" rx="2.400" fill="#e2f6ff" ${st('#d9b48a', 1.600)}/>
    <circle cx="18.600" cy="45.600" r="2.300" fill="#c98f56" ${st('#9a6431', 1)}/><circle cx="26.400" cy="45.600" r="2.300" fill="#c98f56" ${st('#9a6431', 1)}/>
    <circle cx="22.500" cy="50.400" r="5.400" fill="#c98f56" ${st('#9a6431', 1.200)}/><ellipse cx="22.500" cy="52.400" rx="2.600" ry="1.900" fill="#f3d9a8"/>
    <circle cx="20.500" cy="49.200" r=".9" fill="#4a3020"/><circle cx="24.500" cy="49.200" r=".9" fill="#4a3020"/>
    <path d="M44.600 46.800l.6-3.600 3 2.200zM54.400 46.800l-.6-3.600-3 2.200z" fill="#ffb3c8" ${st('#e0709a', 1)}/>
    <circle cx="49.500" cy="50.400" r="5.400" fill="#ffb3c8" ${st('#e0709a', 1.200)}/><ellipse cx="49.500" cy="52.200" rx="2.700" ry="1.900" fill="#ff8fb0"/>
    <circle cx="48.500" cy="52.200" r=".55" fill="#a8445f"/><circle cx="50.500" cy="52.200" r=".55" fill="#a8445f"/>
    <circle cx="47.500" cy="48.800" r=".9" fill="#4a3020"/><circle cx="51.500" cy="48.800" r=".9" fill="#4a3020"/>
    <path d="M27 88V71a9 9 0 0 1 18 0v17z" fill="#c98f6b" ${st('#9a6431', 2)}/>
    <path d="M33 64v24M39 64v24" ${st('#9a6431', 1.200)} fill="none"/><circle cx="41.800" cy="79" r="1.400" fill="#ffd45c"/>
    <rect x="12" y="77" width="10" height="10" rx="1.600" fill="#8fc9ff" ${st('#4a90d0', 1.400)}/>
    <rect x="13" y="67.500" width="9" height="9" rx="1.600" fill="#ff8fb8" ${st('#e0609d', 1.400)}/>
    ${egmEarlyEgg(55, 80, .6)}`},
  // 第 10 站 大冒險（第 60 關）：積雪的山頭做成的層架。山頂平台放冠軍獎盃（第 60 關的盤面），左邊靠一把梯子、架上一支寶藏鑰匙，右邊架上一顆龍龍蛋
  egm_trophy: {room: 'study', name: '大冒險站獎盃架', gift: 1, collab: 'egg', egL: 60, egCh: '大冒險', vb: [80, 100], w: 20, svg: () => `
    <rect x="4" y="90" width="72" height="8" rx="3" fill="#c98f56" ${st('#9a6431', 2)}/>
    <path d="M6 90L22 52l8 6 8-28h12l10 26 6-8 10 42z" fill="#e9dcc4" ${st('#b9a17a', 2.200)}/>
    <path d="M35.100 40L38 30h12l3.800 10-3.300-2.400-3.500 3.400-3.500-3.400-3.500 3.400z" fill="#fff" ${st('#c8d6e4', 1.400)}/>
    <path d="M14 82l6-6M60 84l5-5" ${st('#cdbb98', 1.400)} fill="none"/>
    <rect x="20" y="76" width="21" height="4" rx="2" fill="#c98f56" ${st('#9a6431', 1.600)}/>
    <rect x="46" y="66" width="25" height="4" rx="2" fill="#c98f56" ${st('#9a6431', 1.600)}/>
    <g transform="rotate(18 12 90)"><rect x="5.500" y="56" width="2.800" height="34" rx="1.200" fill="#c98f56" ${st('#9a6431', 1.200)}/><rect x="14.200" y="56" width="2.800" height="34" rx="1.200" fill="#c98f56" ${st('#9a6431', 1.200)}/>
      ${[61, 69, 77, 85].map(y => `<rect x="6" y="${y}" width="10.500" height="2.200" rx="1" fill="#e3b27a"/>`).join('')}</g>
    <circle cx="27" cy="72" r="3.600" fill="#ffd45c" ${st('#d99a1c', 1.400)}/><circle cx="27" cy="72" r="1.400" fill="#e9dcc4"/>
    <rect x="30" y="71" width="8" height="2" rx="1" fill="#ffd45c" ${st('#d99a1c', 1)}/><rect x="35" y="72.600" width="1.800" height="2.600" fill="#ffd45c" ${st('#d99a1c', .8)}/>
    ${egmEarlyEgg(58, 60.500, .62)}
    <rect x="37" y="25.500" width="14" height="4.500" rx="1.600" fill="#f6bd4f" ${st('#c97a1c', 1.400)}/>
    <rect x="42" y="19" width="4" height="7" fill="#f6bd4f" ${st('#c97a1c', 1.200)}/>
    <path d="M33.500 5.500c-8 0-8 11 0 11v-3c-4 0-4-5 0-5zM54.500 5.500c8 0 8 11 0 11v-3c4 0 4-5 0-5z" fill="#ffd45c" ${st('#d99a1c', 1.400)}/>
    <path d="M33 3.500h22v5.500a11 11 0 0 1-22 0z" fill="#ffd45c" ${st('#d99a1c', 1.800)}/>
    <path d="${egmEarlyStar(44, 10, 4.400, 1.900)}" fill="#fff8d8"/>`},
  // 第 12 站 遊樂園（第 70 關）：雲霄飛車軌道做成的毛巾架（第 70 關的盤面）。軌道上一台粉紅車廂，坐著一顆龍龍蛋；下面的橫桿掛一條條紋毛巾
  egm_coaster: {room: 'bath', name: '遊樂園站雲霄飛車架', gift: 1, collab: 'egg', egL: 70, egCh: '遊樂園', vb: [88, 98], w: 21, svg: () => `
    <rect x="7" y="89" width="18" height="7" rx="3" fill="#8fc9ff" ${st('#4a90d0', 1.800)}/><rect x="63" y="89" width="18" height="7" rx="3" fill="#8fc9ff" ${st('#4a90d0', 1.800)}/>
    <rect x="13" y="27" width="6" height="63" rx="2" fill="#fff" ${st('#4a90d0', 1.800)}/><rect x="69" y="27" width="6" height="63" rx="2" fill="#fff" ${st('#4a90d0', 1.800)}/>
    ${egmB3Ties([[6, 44], [24, 4], [44, 30]], [[44, 30], [64, 56], [82, 14]])}
    <path d="M6 44Q24 4 44 30T82 14" ${st('#e0609d', 4)} fill="none"/>
    <rect x="13" y="54" width="62" height="5" rx="2.500" fill="#ffd45c" ${st('#d99a1c', 1.600)}/>
    <path d="M31 52h26v30a3 3 0 0 1-3 3H34a3 3 0 0 1-3-3z" fill="#fff" ${st('#c8d6e4', 1.800)}/>
    <path d="M31 66h26v5H31zM31 76h26v4H31z" fill="#ff9fc6"/><rect x="31" y="52" width="26" height="6" rx="2" fill="#f2f6fb" ${st('#c8d6e4', 1.400)}/>
    <g transform="rotate(-6 28.500 19.500)">${egmEarlyEgg(28.500, 8.500, .66)}<rect x="18" y="9" width="21" height="9.500" rx="3.600" fill="#ff6b8a" ${st('#d94a6a', 1.600)}/><rect x="20.500" y="11" width="16" height="2.400" rx="1.200" fill="#ffd45c"/>
      <circle cx="22.500" cy="18.600" r="2.400" fill="#5a6a8a"/><circle cx="34.500" cy="18.600" r="2.400" fill="#5a6a8a"/></g>`},
  // 第 13 站 森林（第 75 關）：大樹做成的立燈，晚上樹冠的燈泡會亮（林間空地掛起燈泡那一段）。樹洞裡住著一隻貓頭鷹（第 73 關），
  // 樹後面露出狐狸的尾巴（第 75 關的盤面是狐狸），樹下一朵香菇、一顆龍龍蛋
  egm_owllamp: {room: 'balcony', name: '森林站貓頭鷹燈', gift: 1, collab: 'egg', egL: 75, egCh: '森林', vb: [64, 108], w: 16, glow: [.5, .24], svg: () => `
    <ellipse cx="32" cy="102" rx="26" ry="5" fill="#a8d98a" ${st('#6fb070', 1.800)}/>
    <g transform="rotate(-35 50 90)"><ellipse cx="50" cy="90" rx="6" ry="13" fill="#ff9e5a" ${st('#d9673f', 1.600)}/><ellipse cx="50" cy="79.500" rx="4.200" ry="4.200" fill="#fff"/></g>
    <path d="M19 101L23 44h18l4 57z" fill="#b98257" ${st('#8a5a34', 2)}/>
    <path d="M27 94v-9M38 84v-8M26 52v-5" ${st('#8a5a34', 1.200)} fill="none"/>
    <ellipse cx="32" cy="66" rx="8.400" ry="10.400" fill="#5a3a28" ${st('#4a2a18', 1.400)}/>
    <path d="M26.600 61l1.200-4.400 2.800 3.200zM37.400 61l-1.200-4.400-2.800 3.200z" fill="#c9a27a"/>
    <ellipse cx="32" cy="68" rx="6.200" ry="7.400" fill="#c9a27a" ${st('#8a6a4a', 1.200)}/><ellipse cx="32" cy="71" rx="3.800" ry="4" fill="#f3e2c8"/>
    <circle cx="29.400" cy="64.600" r="2.800" fill="#fff"/><circle cx="34.600" cy="64.600" r="2.800" fill="#fff"/>
    <circle cx="29.600" cy="64.800" r="1.300" fill="#3a2a20"/><circle cx="34.400" cy="64.800" r="1.300" fill="#3a2a20"/>
    <path d="M31 67.200l1 2 1-2z" fill="#ffb02e"/>
    <circle cx="16" cy="34" r="12" fill="#68c085" ${st('#3f8a58', 2)}/><circle cx="48" cy="34" r="12" fill="#68c085" ${st('#3f8a58', 2)}/>
    <circle cx="32" cy="24" r="20" fill="#68c085" ${st('#3f8a58', 2.200)}/><circle cx="25" cy="17" r="6" fill="#8ad6a0"/>
    <path d="M10 33Q32 46 54 33" ${st('#5a3a28', 1.200)} fill="none"/>
    ${[[16, 36.200, '#fff3b0'], [26, 39.500, '#ffd3e3'], [38, 39.500, '#fff3b0'], [48, 36.200, '#d6ebff']].map(([x, y, c]) => `<circle cx="${x}" cy="${y + 3}" r="3" fill="${c}" ${st('#e0b84a', 1.200)}/>`).join('')}
    <rect x="10.500" y="93" width="5" height="8" rx="1.600" fill="#fff4e6" ${st('#d9b48a', 1.400)}/>
    <path d="M6 94.500a7 6.400 0 0 1 14 0z" fill="#ff6b8a" ${st('#d94a6a', 1.600)}/><circle cx="10.600" cy="91" r="1.300" fill="#fff"/><circle cx="15.400" cy="92" r="1" fill="#fff"/>
    ${egmEarlyEgg(48, 98, .55)}`},
};
Object.keys(EGM_B3_FURN).forEach(id => {
  if (FURN[id]) { console.warn('[eggdata] 家具 id 已經有了，跳過', id); return; }
  FURN[id] = EGM_B3_FURN[id];
  const l = ROOM_FURN[FURN[id].room] = ROOM_FURN[FURN[id].room] || [];
  if (!l.includes(id)) l.push(id);
});

/* ---------- 第四批（2026-12-04）：音樂會、海底、宇宙、城市，第 76～95 關 ----------
   使用者 12/04「接著做蛋蛋島中間章節的聯名」的第二批（整體第四批）。做法跟第三批一樣。
   對照蛋蛋島（js/mapart.js 第 157～160 行、js/levels.js 第 76～95 關的盤面、js/story.js 第 76、81、86、91 關，只讀）：
     音樂會 76～80 關   音符、音箱、聚光燈；盤面是音符、吉他、小鼓、鋼琴，最後一關第 80 關是麥克風；舞台搭在海邊，往下跳進海裡
     海底 81～85 關     海草、珊瑚、魚、泡泡、光線；盤面是章魚、貝殼、水母、鯨魚，最後一關第 85 關是寶箱；泡泡往上飄變成星星
     宇宙 86～90 關     星球、星星、月亮、火箭；盤面是幽浮、彗星、外星人、星球，最後一關第 90 關是銀河漩渦；夜空下出現城市的剪影
     城市 91～95 關     大樓、路燈；盤面是公寓、公車、雨傘、咖啡杯，最後一關第 95 關是城市高塔；天亮了，城市後面是最後一座山
   要避開的：海邊系列（貝殼燈、魚缸、小船床、游泳圈）、第二批的海邊站燈塔、B 的水母燈；太空系列（望遠鏡、星球燈、月亮椅、火箭床、隕石凳）、
   B 的月亮島夜燈、土星；小窩自己的雨傘燈。小窩沒有樂器、音箱、唱片。所以挑：
     音樂會：麥克風立燈（第 80 關），旁邊飄著音符。放浴室：在浴室裡唱歌。
     海底：打開的寶箱（第 85 關），裡面是金幣和一顆龍龍蛋，旁邊海草和泡泡。放臥室床尾當收納箱。不做貝殼、水母、魚。
     宇宙：幽浮燈（第 86 關），駕駛艙裡坐一個外星人（第 88 關），光束把龍龍蛋吸上去。放閣樓。不做星球、月亮、火箭。
     城市：城市高塔（第 95 關）做成的杯架，窗戶晚上會亮，架子兩邊放咖啡杯（第 94 關）。放廚房。不做雨傘。
   房間：臥室 3、廚房 2 件，照「小窩最新更新」的意思先補這兩間；浴室 2、閣樓 1 各放一件；客廳 5 件不放。 */
// 音符：符頭的中心 (x, y)
const egmB4Note = (x, y, c, k = 1) => `<ellipse cx="${x}" cy="${y}" rx="${3.600 * k}" ry="${2.700 * k}" fill="${c}" ${st('#7a5ad0', 1.100)} transform="rotate(-20 ${x} ${y})"/>`
  + `<rect x="${x + 2.400 * k}" y="${y - 12 * k}" width="${1.600 * k}" height="${12 * k}" fill="#7a5ad0"/><path d="M${x + 4 * k} ${y - 12 * k}q${4 * k} ${2 * k} ${3 * k} ${6.400 * k}q${-1 * k} ${-3 * k} ${-3 * k} ${-3.400 * k}z" fill="#7a5ad0"/>`;
// 咖啡杯：杯底的中心 (x, y)
const egmB4Cup = (x, y, c, k = 1) => `<path d="M${x + 5 * k} ${y - 9 * k}c${4 * k} 0 ${4 * k} ${6 * k} 0 ${6 * k}" ${st('#9a6431', 1.400)} fill="none"/>`
  + `<path d="M${x - 6 * k} ${y - 11 * k}h${12 * k}v${6 * k}a${6 * k} ${5 * k} 0 0 1 ${-12 * k} 0z" fill="${c}" ${st('#9a6431', 1.400)}/>`
  + `<path d="M${x - 2 * k} ${y - 14 * k}q${-2 * k} ${-3 * k} 0 ${-6 * k}M${x + 2 * k} ${y - 14 * k}q${-2 * k} ${-3 * k} 0 ${-6 * k}" ${st('#c8d6e4', 1.200)} fill="none"/>`;
const EGM_B4_FURN = {
  // 第 14 站 音樂會（第 80 關）：粉紅麥克風的立燈，晚上麥克風頭會亮，旁邊飄著三個音符，燈座旁邊一顆龍龍蛋
  egm_miclamp: {room: 'bath', name: '音樂會站麥克風燈', gift: 1, collab: 'egg', egL: 80, egCh: '音樂會', vb: [52, 112], w: 12, glow: [.46, .14], svg: () => `
    <rect x="10" y="100" width="30" height="8" rx="3.600" fill="#5a6a8a" ${st('#3a4a6a', 1.800)}/>
    <rect x="23" y="36" width="4" height="65" rx="1.600" fill="#c8d6e4" ${st('#8a9ab4', 1.400)}/>
    <rect x="19" y="32" width="12" height="6" rx="2" fill="#5a6a8a" ${st('#3a4a6a', 1.400)}/>
    <rect x="16" y="5" width="18" height="28" rx="9" fill="#ff8fb8" ${st('#e0609d', 2)}/>
    <path d="M16 15a9 9 0 0 1 18 0v4H16z" fill="#f2f6fb" ${st('#c8d6e4', 1.400)}/>
    ${[[21, 11], [25, 9], [29, 11], [21, 15.500], [25, 14], [29, 15.500]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#a8b4c8"/>`).join('')}
    <rect x="15" y="19" width="20" height="4" rx="2" fill="#ffd45c" ${st('#d99a1c', 1.200)}/>
    ${egmB4Note(42, 34, '#ffd3e3')}${egmB4Note(8, 52, '#d6ebff', .9)}${egmB4Note(44, 66, '#fff3b0', .8)}
    ${egmEarlyEgg(40, 99, .55)}`},
  // 第 15 站 海底（第 85 關）：打開的寶箱（第 85 關的盤面），金幣和一顆龍龍蛋露出來，左邊兩條海草，右上幾顆泡泡（往宇宙那段）
  egm_treasure: {room: 'bed', name: '海底站寶箱', gift: 1, collab: 'egg', egL: 85, egCh: '海底', vb: [88, 72], w: 21, svg: () => `
    <path d="M10 70c-6-10 4-16-2-26s3-14 0-22c6 6 2 12 7 20s-1 16 2 28z" fill="#6cc48a" ${st('#3f8a58', 1.600)}/>
    <path d="M17 70c-3-8 4-12 1-20s2-10 1-16c4 5 2 9 4 15s-2 13-1 21z" fill="#8ad6a0" ${st('#3f8a58', 1.400)}/>
    <path d="M22 34Q22 8 50 8Q78 8 78 34z" fill="#b98257" ${st('#8a5a34', 2)}/>
    <path d="M27 34Q28 15 50 15Q72 15 73 34z" fill="#5a3a28"/>
    ${[[34, 32], [42, 29], [58, 30], [66, 33], [38, 34], [62, 34], [47, 32]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.600" fill="#ffd45c" ${st('#d99a1c', 1.200)}/>`).join('')}
    ${egmEarlyEgg(52, 25, .62)}
    <rect x="20" y="33" width="60" height="31" rx="4" fill="#c98f56" ${st('#9a6431', 2.200)}/>
    <rect x="29" y="33" width="5" height="31" fill="#ffd45c" ${st('#d99a1c', 1.200)}/><rect x="66" y="33" width="5" height="31" fill="#ffd45c" ${st('#d99a1c', 1.200)}/>
    <rect x="44" y="37" width="12" height="13" rx="2.400" fill="#ffd45c" ${st('#d99a1c', 1.400)}/><path d="M50 41.500v4" ${st('#7a4a32', 1.800)} fill="none"/>
    <rect x="23" y="63" width="8" height="6" rx="2" fill="#9a6431"/><rect x="69" y="63" width="8" height="6" rx="2" fill="#9a6431"/>
    <circle cx="16" cy="68" r="3.400" fill="#ffd45c" ${st('#d99a1c', 1.200)}/><circle cx="84" cy="67" r="3" fill="#ffd45c" ${st('#d99a1c', 1.200)}/>
    ${[[80, 22, 3.400], [85, 12, 2.400], [78, 5, 1.800]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e2f6ff" ${st('#8fc9ff', 1.200)}/>`).join('')}`},
  // 第 16 站 宇宙（第 90 關）：浮在燈座上的幽浮（第 86 關），駕駛艙裡坐一個外星人（第 88 關），光束把一顆龍龍蛋吸上去；晚上幽浮會亮
  egm_ufolamp: {room: 'attic', name: '宇宙站幽浮燈', gift: 1, collab: 'egg', egL: 90, egCh: '宇宙', vb: [72, 106], w: 17, glow: [.5, .3], svg: () => `
    <rect x="16" y="95" width="40" height="9" rx="4" fill="#6a5a9a" ${st('#4a3a7a', 2)}/>
    ${[[24, 99.500], [36, 98.500], [48, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.200" fill="#fff3b0"/>`).join('')}
    <rect x="34" y="40" width="4" height="56" rx="1.600" fill="#c8d6e4" ${st('#8a9ab4', 1.200)}/>
    <path d="M25 42h22l8 53H17z" fill="#fff3b0" opacity=".55"/>
    ${egmEarlyEgg(36, 72, .62)}
    <ellipse cx="36" cy="40" rx="12" ry="3.600" fill="#fff3b0" ${st('#e0b84a', 1.400)}/>
    <ellipse cx="36" cy="34" rx="33" ry="9" fill="#b99bff" ${st('#7a5ad0', 2.200)}/>
    ${[14, 25, 36, 47, 58].map(x => `<circle cx="${x}" cy="35.500" r="2.200" fill="#ffd45c"/>`).join('')}
    <path d="M23 30a13 12.500 0 0 1 26 0z" fill="#bfe8f7" ${st('#4a90d0', 1.800)}/>
    <rect x="35.200" y="13" width="1.600" height="5" fill="#7fc86e"/><circle cx="36" cy="12.600" r="1.600" fill="#ffd45c"/>
    <circle cx="36" cy="24" r="5.400" fill="#9be08a" ${st('#5fa84e', 1.200)}/><circle cx="34" cy="23.400" r="1.300" fill="#2a3a2a"/><circle cx="38" cy="23.400" r="1.300" fill="#2a3a2a"/>
    <path d="M27 24a9 8 0 0 1 6-6" ${st('#fff', 1.400)} fill="none"/>`},
  // 第 17 站 城市（第 95 關）：城市高塔（第 95 關的盤面）做成的杯架，晚上窗戶會亮。兩層架子伸出塔身，放三個咖啡杯（第 94 關）和一顆龍龍蛋
  egm_towerrack: {room: 'kitchen', name: '城市站高塔杯架', gift: 1, collab: 'egg', egL: 95, egCh: '城市', vb: [64, 114], w: 15, glow: [.5, .5], svg: () => `
    <rect x="12" y="104" width="40" height="8" rx="3" fill="#5a4a7a" ${st('#3a2a5a', 1.800)}/>
    <rect x="31" y="1" width="2" height="10" fill="#c8d6e4"/><circle cx="32" cy="2" r="1.800" fill="#ff6b8a"/>
    <path d="M18 26L32 9l14 17z" fill="#b99bff" ${st('#7a5ad0', 2)}/>
    <rect x="18" y="24" width="28" height="81" rx="3" fill="#8b6fae" ${st('#5e4a86', 2.200)}/>
    ${Array.from({length: 8}, (_, r) => [0, 1, 2].map(c => `<rect x="${22.500 + c * 7.500}" y="${30 + r * 9.200}" width="4.600" height="5" rx="1" fill="${(r * 3 + c) % 4 === 1 ? '#6a5a8a' : '#fff3b0'}"/>`).join('')).join('')}
    <rect x="3" y="58" width="58" height="4" rx="2" fill="#c98f56" ${st('#9a6431', 1.600)}/>
    <rect x="3" y="86" width="58" height="4" rx="2" fill="#c98f56" ${st('#9a6431', 1.600)}/>
    ${egmB4Cup(10, 58, '#ffc2dc')}${egmB4Cup(53, 58, '#d6ebff')}${egmB4Cup(10, 86, '#fff3b0')}
    ${egmEarlyEgg(53, 80.500, .6)}`},
};
Object.keys(EGM_B4_FURN).forEach(id => {
  if (FURN[id]) { console.warn('[eggdata] 家具 id 已經有了，跳過', id); return; }
  FURN[id] = EGM_B4_FURN[id];
  const l = ROOM_FURN[FURN[id].room] = ROOM_FURN[FURN[id].room] || [];
  if (!l.includes(id)) l.push(id);
});

/* 第五批（js/eggtrip5.js 那四站，第 96～115 關，2026-12-04）：每一章最後一關送一件。做法跟第四批一樣。
   對照蛋蛋島（js/mapart.js 第 161～164 行、js/levels.js 第 96～115 關的盤面、js/story.js 第 96、101、106、111 關，只讀）：
     終極冒險 96～100 關  最後一座山、煙火、石頭；盤面是寶石、王冠、城堡、獎牌，最後一關第 100 關是煙火；彩色紙片飄到工廠
     玩具工廠 101～105 關 煙囪、紙箱、齒輪、輸送帶；盤面是機器人、齒輪、玩具車、玩具兵，最後一關第 105 關是發條兔；齒輪接到鐘錶店
     鐘錶店 106～110 關   鐘、落地鐘、齒輪、木頭地板；盤面是鬧鐘、懷錶、布穀鐘、鐘樓，最後一關第 110 關是時光機；地下室通往礦坑
     糖果礦坑 111～115 關 水晶、礦車、提燈、閃光；盤面是礦車、寶石、礦坑洞口、十字鎬，最後一關第 115 關是寶石洞；深處流出巧克力
   要避開的：第三批大冒險站的獎盃架、玩具屋站的娃娃屋櫃和發條小熊；小窩自己的時鐘（客廳牆上那一個）。所以挑：
     終極冒險：煙火燈（第 100 關），燈座是一座有雪的小山，燈桿上插著山頂的旗子。放陽台：晚上在陽台看煙火。
     玩具工廠：發條兔（第 105 關）站在一小段輸送帶上，背後插著發條。放閣樓：跟其他玩具放在一起。
     鐘錶店：時光機座鐘（第 110 關的盤面：上面一條橫條有兩個圓窗，中間是鐘面），下面小窗裡放一顆龍龍蛋，晚上鐘面會亮。放書房。
     糖果礦坑：寶石礦車（第 111 關），裝滿糖果水晶，旁邊柱子掛一盞提燈，晚上提燈會亮。放廚房：糖果放廚房。
   房間：放之前各間的聯名家具是客廳 5、臥室 4、陽台 3、書房 3、廚房 3、浴室 3、閣樓 2，照「小窩最新更新」的意思平均分，
   先補最少的閣樓，再放陽台、書房、廚房；浴室上一批才放了麥克風燈，這次不放。 */
const EGM_B5_FURN = {
  // 第 18 站 終極冒險（第 100 關）：煙火燈。燈座是一座有雪的小山，燈桿中間插著山頂的旗子，最上面一朵煙火，晚上會亮；山腳一顆龍龍蛋
  egm_fireworklamp: {room: 'balcony', name: '終極冒險站煙火燈', gift: 1, collab: 'egg', egL: 100, egCh: '終極冒險', vb: [60, 112], w: 14, glow: [.5, .2], svg: () => `
    <path d="M6 110L30 76L54 110z" fill="#c9b6a3" ${st('#8a7a68', 2)}/>
    <path d="M23 86L30 76L37 86L33.500 84L30 88L26.500 84z" fill="#fff" ${st('#c8d6e4', 1.200)}/>
    <path d="M12 104l6-6 4 4" ${st('#a8967e', 1.400)} fill="none"/>
    <rect x="28.500" y="30" width="3" height="48" rx="1.500" fill="#c8d6e4" ${st('#8a9ab4', 1.200)}/>
    <path d="M31.500 50h13l-4 4.500 4 4.500h-13z" fill="#ff6b8a" ${st('#c94a6a', 1.400)}/>
    ${Array.from({length: 12}, (_, i) => { const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a);
      return `<path d="M${(30 + c * 8).toFixed(2)} ${(22 + s * 8).toFixed(2)}L${(30 + c * 17).toFixed(2)} ${(22 + s * 17).toFixed(2)}" fill="none" stroke="${i % 2 ? '#ffd45c' : '#ff8fb8'}" stroke-width="3" stroke-linecap="round"/>`
        + `<circle cx="${(30 + c * 20.500).toFixed(2)}" cy="${(22 + s * 20.500).toFixed(2)}" r="1.800" fill="${i % 2 ? '#ff8fb8' : '#8fe0ff'}" ${st('#fff', .8)}/>`; }).join('')}
    <circle cx="30" cy="22" r="6" fill="#fff3b0" ${st('#e0b84a', 1.400)}/>
    ${egmEarlyEgg(46, 103, .55)}`},
  // 第 19 站 玩具工廠（第 105 關）：發條兔（第 105 關的盤面），站在一小段輸送帶上，右邊插著發條；輸送帶左邊一顆龍龍蛋
  egm_windupbunny: {room: 'attic', name: '玩具工廠站發條兔', gift: 1, collab: 'egg', egL: 105, egCh: '玩具工廠', vb: [70, 96], w: 17, svg: () => `
    <rect x="10" y="88" width="5" height="7" rx="1.500" fill="#5a4a6e"/><rect x="55" y="88" width="5" height="7" rx="1.500" fill="#5a4a6e"/>
    <rect x="3" y="79" width="64" height="11" rx="5.500" fill="#6a6a8a" ${st('#4a4a6a', 1.800)}/>
    ${[9, 21, 33, 45, 57].map(x => `<circle cx="${x + 2}" cy="84.500" r="3" fill="#c8d6e4"/>`).join('')}
    <rect x="50" y="52" width="9" height="4" rx="1.500" fill="#c8b06a" ${st('#9a8a4a', 1.200)}/>
    <ellipse cx="62" cy="46" rx="4.400" ry="6.500" fill="#ffd45c" ${st('#d99a1c', 1.400)}/><ellipse cx="62" cy="62" rx="4.400" ry="6.500" fill="#ffd45c" ${st('#d99a1c', 1.400)}/>
    <circle cx="60" cy="54" r="2.600" fill="#f6bd4f" ${st('#d99a1c', 1.200)}/>
    <ellipse cx="24" cy="17" rx="6" ry="15" fill="#fff4e6" ${st('#c9a98a', 1.800)}/><ellipse cx="24" cy="18" rx="2.800" ry="10" fill="#ffc6d8"/>
    <ellipse cx="40" cy="17" rx="6" ry="15" fill="#fff4e6" ${st('#c9a98a', 1.800)} transform="rotate(10 40 30)"/><ellipse cx="40" cy="18" rx="2.800" ry="10" fill="#ffc6d8" transform="rotate(10 40 30)"/>
    <ellipse cx="22" cy="76" rx="10" ry="5" fill="#fff4e6" ${st('#c9a98a', 1.600)}/><ellipse cx="42" cy="76" rx="10" ry="5" fill="#fff4e6" ${st('#c9a98a', 1.600)}/>
    <ellipse cx="32" cy="60" rx="21" ry="18" fill="#fff4e6" ${st('#c9a98a', 2)}/>
    <ellipse cx="32" cy="63" rx="11" ry="10" fill="#ffe9f1"/>
    <circle cx="32" cy="36" r="15" fill="#fff4e6" ${st('#c9a98a', 2)}/>
    <circle cx="26" cy="35" r="2.400" fill="#3a2a20"/><circle cx="38" cy="35" r="2.400" fill="#3a2a20"/><circle cx="26.800" cy="34.200" r=".8" fill="#fff"/><circle cx="38.800" cy="34.200" r=".8" fill="#fff"/>
    <ellipse cx="32" cy="40" rx="2.400" ry="1.700" fill="#ff8fb8"/><circle cx="21" cy="41" r="2.800" fill="#ffc6d8"/><circle cx="43" cy="41" r="2.800" fill="#ffc6d8"/>
    <path d="M25 49l7 3l7-3v6l-7-3l-7 3z" fill="#ff8fb8" ${st('#e0609d', 1.200)}/>
    ${egmEarlyEgg(9, 72, .55)}`},
  // 第 20 站 鐘錶店（第 110 關）：時光機座鐘。上面一條橫條有兩個圓窗和兩根天線（盤面最上面兩排），中間是鐘面（晚上會亮），
  // 下面的小窗裡放一顆龍龍蛋，右邊一根拉桿，底座是紫色的
  egm_timeclock: {room: 'study', name: '鐘錶店站時光機座鐘', gift: 1, collab: 'egg', egL: 110, egCh: '鐘錶店', vb: [64, 112], w: 15, glow: [.5, .46], svg: () => `
    <path d="M22 12V6M42 12V6" ${st('#8a7aa0', 2)} fill="none"/>
    <circle cx="22" cy="4.500" r="3" fill="#ffe27a" ${st('#e0b84a', 1.200)}/><circle cx="42" cy="4.500" r="3" fill="#ffe27a" ${st('#e0b84a', 1.200)}/>
    <path d="M10 28L16 94H48L54 28z" fill="#d8b45a" ${st('#a8862a', 2)}/>
    <rect x="4" y="12" width="56" height="16" rx="5" fill="#a8693c" ${st('#7a4a32', 2)}/>
    <circle cx="14" cy="20" r="4" fill="#8fe0ff" ${st('#4a90d0', 1.400)}/><circle cx="50" cy="20" r="4" fill="#8fe0ff" ${st('#4a90d0', 1.400)}/>
    <rect x="24" y="18" width="16" height="4" rx="2" fill="#ffd45c"/>
    <circle cx="32" cy="51" r="15" fill="#b99bff" ${st('#7a5ad0', 1.800)}/><circle cx="32" cy="51" r="11.500" fill="#fffaf2"/>
    ${Array.from({length: 12}, (_, i) => `<circle cx="${(32 + Math.cos(i * Math.PI / 6) * 9).toFixed(2)}" cy="${(51 + Math.sin(i * Math.PI / 6) * 9).toFixed(2)}" r="${i % 3 ? .6 : 1}" fill="#8a7aa0"/>`).join('')}
    <path d="M32 51L36.500 53.600M32 51V44" ${st('#5a4a6e', 1.600)} fill="none"/><circle cx="32" cy="51" r="1.300" fill="#ff6b8a"/>
    <circle cx="32" cy="80" r="7.500" fill="#e2f6ff" ${st('#8a9ab4', 1.400)}/>
    ${egmEarlyEgg(32, 80.500, .52)}
    <circle cx="21" cy="72" r="2.200" fill="#7fd6a6" ${st('#3f9a6a', 1)}/><circle cx="43" cy="72" r="2.200" fill="#ff8fb8" ${st('#e0609d', 1)}/>
    <path d="M47 80l8-13" ${st('#5a4a6e', 3)} fill="none"/><circle cx="55" cy="66" r="3.600" fill="#ff6b8a" ${st('#c94a6a', 1.200)}/>
    <rect x="2" y="93" width="60" height="13" rx="4" fill="#8a6aa6" ${st('#5e4a86', 2)}/>
    ${[12, 24, 40, 52].map(x => `<circle cx="${x}" cy="99.500" r="1.400" fill="#ffd45c"/>`).join('')}
    <rect x="7" y="105" width="8" height="6" rx="2" fill="#5e4a86"/><rect x="49" y="105" width="8" height="6" rx="2" fill="#5e4a86"/>`},
  // 第 21 站 糖果礦坑（第 115 關）：礦車（第 111 關的盤面）裝滿糖果水晶，龍龍蛋夾在水晶中間，車邊滴著巧克力（往下一章）；
  // 右邊一根木柱掛一盞提燈（地圖 lantern），晚上提燈會亮；下面一小段鐵軌
  egm_gemcart: {room: 'kitchen', name: '糖果礦坑站寶石礦車', gift: 1, collab: 'egg', egL: 115, egCh: '糖果礦坑', vb: [84, 96], w: 20, glow: [.76, .4], svg: () => `
    ${[2, 16, 30, 44, 58].map(x => `<rect x="${x}" y="89" width="8" height="5" rx="1" fill="#8a5a34"/>`).join('')}
    <rect x="1" y="87" width="70" height="3" rx="1" fill="#c8d6e4" ${st('#8a9ab4', 1)}/>
    <rect x="73" y="16" width="5" height="78" rx="1.500" fill="#a8693c" ${st('#7a4a32', 1.600)}/>
    <rect x="60" y="16" width="18" height="4" rx="1.500" fill="#a8693c" ${st('#7a4a32', 1.400)}/>
    <path d="M64 20v6" ${st('#5a4a6e', 1.400)} fill="none"/>
    <path d="M59 31a5 6 0 0 1 10 0" ${st('#5a4a6e', 1.400)} fill="none"/>
    <rect x="57" y="30" width="14" height="4" rx="1.500" fill="#5a4a6e"/>
    <rect x="58" y="34" width="12" height="15" rx="2" fill="#ffe28a" ${st('#d9a83a', 1.400)}/><rect x="62" y="38" width="4" height="7" rx="2" fill="#ff9e5a"/>
    <rect x="57" y="49" width="14" height="4" rx="1.500" fill="#5a4a6e"/>
    <path d="M14 46V30L19 22L24 30V46z" fill="#ff8fb8" ${st('#e0609d', 1.600)}/><path d="M17.500 42V30L19 26" ${st('#fff', 1.200)} fill="none" opacity=".7"/>
    <path d="M44 46V22L50 12L56 22V46z" fill="#b99bff" ${st('#7a5ad0', 1.600)}/><path d="M48 42V24L50 18" ${st('#fff', 1.200)} fill="none" opacity=".7"/>
    <path d="M25 46V34L29 28L33 34V46z" fill="#7fd6a6" ${st('#3f9a6a', 1.400)}/>
    ${egmEarlyEgg(38.500, 40, .62)}
    <path d="M6 44H66L60 76H12z" fill="#8a8aa8" ${st('#5a5a7a', 2.200)}/>
    <rect x="4" y="42" width="64" height="6" rx="2" fill="#6a6a8a" ${st('#4a4a6a', 1.600)}/>
    <path d="M14 48h12v4c0 3-2 5-3 5s-2-2-2-4c0 3-1 7-3 7s-2-4-2-7c0 2-1 3-2 3z" fill="#8a5a3c" ${st('#6a3f28', 1.200)}/>
    ${[[24, 60], [36, 62], [48, 60], [30, 70], [42, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.400" fill="#c8d6e4"/>`).join('')}
    <circle cx="22" cy="79" r="8" fill="#3a2f4a" ${st('#2a2030', 1.600)}/><circle cx="22" cy="79" r="3" fill="#c8d6e4"/>
    <circle cx="50" cy="79" r="8" fill="#3a2f4a" ${st('#2a2030', 1.600)}/><circle cx="50" cy="79" r="3" fill="#c8d6e4"/>`},
};
Object.keys(EGM_B5_FURN).forEach(id => {
  if (FURN[id]) { console.warn('[eggdata] 家具 id 已經有了，跳過', id); return; }
  FURN[id] = EGM_B5_FURN[id];
  const l = ROOM_FURN[FURN[id].room] = ROOM_FURN[FURN[id].room] || [];
  if (!l.includes(id)) l.push(id);
});

/* 第六批（js/eggtrip6.js 那五站，第 116～140 關，2026-12-04）：每一章最後一關送一件。做法跟第五批一樣。
   對照蛋蛋島（js/mapart.js 第 165～170 行、js/levels.js 第 116～140 關、js/story.js 第 116、121、126、131、136 關，只讀）：
     巧克力工坊 116～120 關  巧克力壺、巧克力磚、餅乾、巧克力河；這一章的機關是會一直噴巧克力的巧克力壺；巧克力外面綁上緞帶
     禮物包裝室 121～125 關  禮物、緞帶捲；這一章的機關是包在保鮮膜裡的方塊；緞帶上的星星飄向夢幻工廠
     夢幻工廠 126～130 關    管子、輸送帶、閃光、雲、齒輪；這一章的機關是輸送帶；輸送帶接上星光車站的鐵軌
     星光車站 131～135 關    火車、站牌、月台的燈；這一章的機關是票閘；鐵軌旁邊是一片小山坡
     熱氣球草原 136～140 關  熱氣球、風車、草、花；這一章的機關是熱氣球；熱氣球降落在蜂巢旁邊
   要避開的：甜點站巧克力櫃、巧克力果樹、小火車櫃、遊樂園的售票亭、天空站氣球鳥屋、熱氣球吊飾、雲朵系列、蝴蝶風箏、第五批的輸送帶（發條兔）。所以挑：
     巧克力工坊：融化鍋（巧克力壺放在小爐子上，上面是融化的巧克力，壺嘴噴出幾滴），晚上爐火會亮。放廚房。
     禮物包裝室：禮物塔（第 125 關的禮物山疊成三層，最上面一個蝴蝶結）。放臥室：像生日早上床邊的禮物。
     夢幻工廠：星星煙囪燈（工廠的煙囪，冒出來的星星是燈），晚上會亮。放閣樓。
     星光車站：號誌燈（第 132 關），紅黃綠三顆，綠的晚上會亮，柱子上夾一張車票。放書房。
     熱氣球草原：吊籃花台（第 140 關的吊籃裝滿花，上面綁一顆小熱氣球）。放浴室。
   房間：放之前是客廳 5、臥室 4、陽台 4、書房 4、廚房 4、浴室 3、閣樓 3，五件放客廳以外的五間（陽台上一批才放了煙火燈），
   放完是客廳 5、臥室 5、陽台 4、書房 5、廚房 5、浴室 4、閣樓 4。 */
const EGM_B6_FURN = {
  // 第 22 站 巧克力工坊（第 120 關）：融化鍋。粉紅色的巧克力壺放在小爐子上，壺口是融化的巧克力、往下滴，壺嘴噴出幾滴；爐火晚上會亮；前面一顆龍龍蛋
  egm_meltpot: {room: 'kitchen', name: '巧克力工坊融化鍋', gift: 1, collab: 'egg', egL: 120, egCh: '巧克力工坊', vb: [72, 90], w: 16, glow: [.44, .8], svg: () => `
    <rect x="8" y="74" width="54" height="14" rx="4" fill="#8a8aa8" ${st('#5a5a7a', 2)}/>
    <circle cx="20" cy="81" r="2.400" fill="#c8d6e4"/><circle cx="50" cy="81" r="2.400" fill="#c8d6e4"/>
    <path d="M27 74q3-9 8-3q3-7 8 3z" fill="#ffb36b" ${st('#e0803a', 1.200)}/>
    <path d="M52 40q14-4 16-18" ${st('#b0507a', 7)} fill="none"/><path d="M52 40q14-4 16-18" ${st('#f2a7c3', 4)} fill="none"/>
    <path d="M10 72q-6-34 25-40q31 6 25 40z" fill="#f2a7c3" ${st('#c96a92', 2)}/>
    <rect x="8" y="66" width="54" height="8" rx="4" fill="#d97aa0" ${st('#b0507a', 1.600)}/>
    <ellipse cx="35" cy="33" rx="16" ry="4.500" fill="#7a4a32" ${st('#5a3422', 1.600)}/>
    <path d="M23 34q0 8 3 8t2.500-7M44 34q1 10 4 10t2-9" fill="#7a4a32"/>
    <path d="M17 54q4-10 12-12" stroke="#fff" stroke-width="2.600" stroke-linecap="round" fill="none" opacity=".7"/>
    <circle cx="68" cy="14" r="2.600" fill="#7a4a32"/><circle cx="62" cy="9" r="2" fill="#7a4a32"/><circle cx="70" cy="6" r="1.600" fill="#7a4a32"/>
    ${egmEarlyEgg(58, 82, .5)}`},
  // 第 23 站 禮物包裝室（第 125 關）：禮物塔。三個禮物盒疊起來（下粉紅、中藍、上黃），最上面一個蝴蝶結，外面一道保鮮膜的反光；旁邊一顆龍龍蛋
  egm_gifttower: {room: 'bed', name: '禮物包裝室禮物塔', gift: 1, collab: 'egg', egL: 125, egCh: '禮物包裝室', vb: [62, 100], w: 14, svg: () => `
    <rect x="5" y="66" width="52" height="32" rx="3" fill="#ff8fb8" ${st('#e0609d', 2)}/><rect x="27" y="66" width="8" height="32" fill="#fff4e6"/>
    <rect x="3" y="60" width="56" height="9" rx="3" fill="#ff8fb8" ${st('#e0609d', 1.800)}/><rect x="27" y="60" width="8" height="9" fill="#fff4e6"/>
    <rect x="11" y="36" width="40" height="24" rx="3" fill="#8fc9ff" ${st('#4a90d0', 2)}/><rect x="27" y="36" width="8" height="24" fill="#ffd45c"/>
    <rect x="9" y="31" width="44" height="8" rx="3" fill="#8fc9ff" ${st('#4a90d0', 1.800)}/><rect x="27" y="31" width="8" height="8" fill="#ffd45c"/>
    <rect x="17" y="14" width="28" height="17" rx="3" fill="#ffd45c" ${st('#d99a1c', 2)}/><rect x="27" y="14" width="8" height="17" fill="#ff8fb8"/>
    <rect x="15" y="10" width="32" height="7" rx="3" fill="#ffd45c" ${st('#d99a1c', 1.600)}/><rect x="27" y="10" width="8" height="7" fill="#ff8fb8"/>
    <ellipse cx="24" cy="6" rx="7" ry="4.500" fill="#ff8fb8" ${st('#e0609d', 1.400)} transform="rotate(-20 24 6)"/><ellipse cx="38" cy="6" rx="7" ry="4.500" fill="#ff8fb8" ${st('#e0609d', 1.400)} transform="rotate(20 38 6)"/>
    <circle cx="31" cy="8" r="3" fill="#ff8fb8" ${st('#e0609d', 1.400)}/>
    <path d="M9 92L21 70M15 54L23 40" stroke="#fff" stroke-width="2.400" stroke-linecap="round" fill="none" opacity=".6"/>
    ${egmEarlyEgg(52, 90, .55)}`},
  // 第 24 站 夢幻工廠（第 130 關）：星星煙囪燈。紫色磚頭的煙囪，冒出來的大星星是燈（晚上會亮），旁邊兩顆小星星；煙囪底一個圓窗；底座旁一顆龍龍蛋
  egm_starchimney: {room: 'attic', name: '夢幻工廠站星星煙囪燈', gift: 1, collab: 'egg', egL: 130, egCh: '夢幻工廠', vb: [50, 110], w: 11, glow: [.48, .2], svg: () => `
    <rect x="6" y="96" width="38" height="12" rx="3" fill="#ffd3e3" ${st('#e0609d', 1.800)}/>
    <rect x="13" y="44" width="24" height="54" rx="3" fill="#b99bff" ${st('#7a5ad0', 2)}/>
    <path d="M13 60h24M13 76h24M25 47v13M19 60v16M31 60v16M25 76v12" ${st('#7a5ad0', 1)} fill="none"/>
    <rect x="9" y="38" width="32" height="9" rx="3" fill="#8b6fae" ${st('#5e4a86', 1.800)}/>
    <circle cx="25" cy="88" r="5" fill="#e2f6ff" ${st('#4a90d0', 1.200)}/>
    <path d="${egmEarlyStar(24, 21, 14)}" fill="#fff3b0" ${st('#e0b84a', 1.600)}/>
    <path d="${egmEarlyStar(7, 32, 5)}" fill="#ffd45c" ${st('#d99a1c', 1)}/><path d="${egmEarlyStar(43, 6, 5)}" fill="#ff8fb8" ${st('#e0609d', 1)}/>
    ${egmEarlyEgg(42, 98, .5)}`},
  // 第 25 站 星光車站（第 135 關）：號誌燈（第 132 關的盤面）。紅黃綠三顆，綠的晚上會亮；柱子上夾一張車票，頂上一顆星星；底下一小段鐵軌，旁邊一顆龍龍蛋
  egm_signallamp: {room: 'study', name: '星光車站號誌燈', gift: 1, collab: 'egg', egL: 135, egCh: '星光車站', vb: [50, 112], w: 11, glow: [.5, .37], svg: () => `
    <rect x="4" y="102" width="42" height="8" rx="3" fill="#8a5a34" ${st('#6a3f28', 1.600)}/>
    <rect x="2" y="97" width="46" height="5" rx="1.500" fill="#c8d6e4" ${st('#8a9ab4', 1)}/>
    <rect x="22" y="48" width="6" height="50" rx="2" fill="#5a4a6e" ${st('#3a2f4a', 1.400)}/>
    <rect x="12" y="8" width="26" height="46" rx="8" fill="#3a2f4a" ${st('#2a2030', 2)}/>
    <circle cx="25" cy="19" r="5.500" fill="#ff6b8a" ${st('#c94a6a', 1.200)}/><circle cx="25" cy="31" r="5.500" fill="#ffd45c" ${st('#d99a1c', 1.200)}/><circle cx="25" cy="43" r="5.500" fill="#7fd6a6" ${st('#3f9a6a', 1.200)}/>
    <rect x="29" y="62" width="17" height="10" rx="1.500" fill="#ffe28a" ${st('#d9a83a', 1.200)} transform="rotate(12 37 67)"/>
    <path d="${egmEarlyStar(25, 4, 4)}" fill="#ffd45c" ${st('#d99a1c', 1)}/>
    ${egmEarlyEgg(11, 90, .55)}`},
  // 第 26 站 熱氣球草原（第 140 關）：吊籃花台。藤編的吊籃裝滿花，四條繩子綁著上面一顆小熱氣球（紅底黃條），下面兩隻腳；花中間躲一顆龍龍蛋
  egm_basketplanter: {room: 'bath', name: '熱氣球草原吊籃花台', gift: 1, collab: 'egg', egL: 140, egCh: '熱氣球草原', vb: [64, 104], w: 15, svg: () => `
    <path d="M32 2a16 16 0 0 1 16 16q0 12-9 20h-14q-9-8-9-20a16 16 0 0 1 16-16z" fill="#ff6b8a" ${st('#c94a6a', 1.800)}/>
    <path d="M32 2q-6 16-3 36h6q3-20-3-36z" fill="#ffd45c"/>
    <path d="M22 12q3-6 8-7" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".6"/>
    <path d="M25 38l-14 18M39 38l14 18M28 38l-4 18M36 38l4 18" ${st('#8a6a4a', 1.200)} fill="none"/>
    ${[[14, '#ff8fb8'], [24, '#ffd45c'], [40, '#b99bff'], [50, '#ff8fb8']].map(([x, c], i) => `<circle cx="${x}" cy="${53 - i % 2 * 3}" r="5" fill="${c}" ${st('#fff', 1)}/><circle cx="${x}" cy="${53 - i % 2 * 3}" r="1.800" fill="#fff6c4"/>`).join('')}
    ${egmEarlyEgg(32, 52, .5)}
    <path d="M10 60h44l-4 28h-36z" fill="#d9a066" ${st('#9a6431', 2)}/>
    <path d="M12 68h40M13 76h38M14 84h36M22 60v28M32 60v28M42 60v28" ${st('#b07a44', 1)} fill="none"/>
    <rect x="7" y="56" width="50" height="7" rx="3" fill="#c98f56" ${st('#9a6431', 1.600)}/>
    <path d="M17 88l-4 14M47 88l4 14" ${st('#9a6431', 3)} fill="none"/>`},
};
Object.keys(EGM_B6_FURN).forEach(id => {
  if (FURN[id]) { console.warn('[eggdata] 家具 id 已經有了，跳過', id); return; }
  FURN[id] = EGM_B6_FURN[id];
  const l = ROOM_FURN[FURN[id].room] = ROOM_FURN[FURN[id].room] || [];
  if (!l.includes(id)) l.push(id);
});

/* 過關送（H-04）：蛋蛋島那一章的最後一關有星星就送。id 要跟蛋蛋島那邊的 NEST_GIFTS（BONK520/shubing js/cosmetics.js）一樣，
   蛋蛋島才能在那幾關的開始卡寫「過關送薯餅小窩「…」」。B 那七批（145～210 關）沒有接，表裡也不放。
   2026-12-04 加第二批四筆：egg-lighthouse-35、egg-chocobox-40、egg-birdhouse-45、egg-tuliplamp-50。
   2026-12-04 再加第三批四筆：egg-dollhouse-55、egg-trophy-60、egg-coaster-70、egg-owllamp-75（雪地 61～65 不送）。
   2026-12-04 再加第四批四筆：egg-miclamp-80、egg-treasure-85、egg-ufolamp-90、egg-towerrack-95。
   2026-12-04 再加第五批四筆：egg-fireworklamp-100、egg-windupbunny-105、egg-timeclock-110、egg-gemcart-115。
   2026-12-04 再加第六批五筆：egg-meltpot-120、egg-gifttower-125、egg-starchimney-130、egg-signallamp-135、egg-basketplanter-140。
   領過的記在 S.album.cg = {獎勵 id: 領到的那一刻}（規則不收新的最上層欄位，所以不照草稿放 S.collabGot）。兩台合併取聯集、留比較早的時間。 */
// 第一批四筆（第 15、20、25、30 關）＋第二批四筆（第 35、40、45、50 關）＋第三批四筆（第 55、60、70、75 關）＋第四批四筆（第 80、85、90、95 關）
// ＋第五批四筆（第 100、105、110、115 關）＋第六批五筆（第 120、125、130、135、140 關），照關卡排
const EGM_GIFT_FURN = Object.assign({}, EGM_EARLY_FURN, EGM_MID_FURN, EGM_B3_FURN, EGM_B4_FURN, EGM_B5_FURN, EGM_B6_FURN);
const EGM_GIFTS = Object.keys(EGM_GIFT_FURN).map(id => ({id: 'egg-' + id.replace(/^egm_/, '') + '-' + EGM_GIFT_FURN[id].egL, level: EGM_GIFT_FURN[id].egL, chapter: EGM_GIFT_FURN[id].egCh, furn: id, name: EGM_GIFT_FURN[id].name}));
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
