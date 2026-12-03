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

/* 過關送（H-04）：蛋蛋島那一章的最後一關有星星就送。id 要跟蛋蛋島那邊的 NEST_GIFTS（BONK520/shubing js/cosmetics.js）一樣，
   蛋蛋島才能在那幾關的開始卡寫「過關送薯餅小窩「…」」。B 那七批（145～210 關）沒有接，表裡也不放。
   2026-12-04 加第二批四筆：egg-lighthouse-35、egg-chocobox-40、egg-birdhouse-45、egg-tuliplamp-50。
   領過的記在 S.album.cg = {獎勵 id: 領到的那一刻}（規則不收新的最上層欄位，所以不照草稿放 S.collabGot）。兩台合併取聯集、留比較早的時間。 */
// 第一批四筆（第 15、20、25、30 關）＋第二批四筆（第 35、40、45、50 關），照關卡排
const EGM_GIFT_FURN = Object.assign({}, EGM_EARLY_FURN, EGM_MID_FURN);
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
