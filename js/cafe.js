/* ================= FUR-06 咖啡館系列（2026-12-18，6 件＋湊齊送的「咖啡館招牌」，放廚房那一格） =================
   12/03 先畫在分支 claude-a/fur-06（22e43ef），當時使用者決定先上雪地系列、咖啡館留著；12/18 使用者說直接做，細節照企劃由 Claude 決定。
   - 美術沿用分支那一版（已經合過畫風統一：黑板深灰、樹幹改色塊），每一塊自己的填色＋st() 描邊，紙雕自動轉，所以這個檔要排在 'paper' 前面。
   - 小窩自己的系列，不是聯名：娃娃機夾得到、小店有賣。等級照下雨天系列那樣一件代表＋兩件特別（js/rarity.js 的 GRADE_IDS）：
     小吧台算稀有（娃娃機兩片碎片拼成、小店不賣），咖啡機、咖啡樹盆栽算特別，其他三件普通。
   - 價錢照現有同大小的家具（10～30，合計 115）：咖啡機 25、小吧台 30、黑板菜單 15、咖啡麻袋 10、咖啡樹盆栽 20、掛牆吊燈 15。
   - 湊齊送的那件 gift：不進扭蛋、不進小店。企劃原本寫送咖啡色磚牆壁紙，壁紙要動 WALLS 和紙雕花紋，改送一塊掛牆的招牌。
   - 家具組合小事多一組「早上的咖啡」（冰箱＋咖啡機＋小吧台，js/combo.js）；薯餅的更新信 cafe1（js/mail.js）。 */
const cfCup = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 -5h12v6a6 6 0 0 1-12 0z" fill="#fff" ${st('#9a6431', 1.4 / s)}/><path d="M6 -3a3 3 0 0 1 0 6" fill="none" ${st('#9a6431', 1.4 / s)}/></g>`;
const cfBeans = (x, y) => [[0, 0], [5, 2], [2, 5], [7, -3]].map(([a, b]) => `<ellipse cx="${x + a}" cy="${y + b}" rx="2.400" ry="1.700" fill="#8a5a3c" ${st('#5c3a26', 1)}/>`).join('');
Object.assign(FURN, {
  espresso:{room:'kitchen',name:'咖啡機',price:25,ser:'cafe',vb:[60,66],w:15,svg:()=>`
    <rect x="8" y="8" width="44" height="54" rx="6" fill="#ff9e7a" ${st('#d9673f',2.200)}/>
    <rect x="8" y="8" width="44" height="12" rx="6" fill="#ffb898" ${st('#d9673f',2)}/>
    <rect x="18" y="24" width="24" height="7" rx="2" fill="#3f4a5a" ${st('#23264a',1.400)}/><path d="M26 31v5M34 31v5" ${st('#23264a',2)}/>
    <rect x="14" y="50" width="32" height="5" rx="2" fill="#cfd6e6" ${st('#9a8f96',1.400)}/>
    ${cfCup(30, 46, .9)}<circle cx="45" cy="14" r="2.200" fill="#a8e0a0" ${st('#5ea33c',1)}/>`},
  cafebar:{room:'kitchen',name:'小吧台',price:30,ser:'cafe',vb:[112,70],w:32,svg:()=>`
    <rect x="8" y="22" width="96" height="46" rx="4" fill="#c98f56" ${st('#9a6431',2.200)}/>
    <path d="M24 26v38M56 26v38M88 26v38" ${st('#9a6431',1.600)} opacity=".7"/>
    <rect x="2" y="14" width="108" height="10" rx="4" fill="#fff6ea" ${st('#e0a85a',2)}/>
    ${cfCup(22, 10, .8)}${cfCup(86, 10, .8)}<rect x="46" y="2" width="20" height="12" rx="3" fill="#ffd66b" ${st('#d99a1c',1.600)}/><path d="M50 2c0-3 12-3 12 0" fill="none" ${st('#d99a1c',1.600)}/>`},
  menuboard:{room:'kitchen',name:'黑板菜單',price:15,ser:'cafe',vb:[60,70],w:15,wall:1,svg:()=>`
    <path d="M30 2l-14 12M30 2l14 12" ${st('#9a8f96',1.600)} fill="none"/>
    <rect x="6" y="12" width="48" height="56" rx="4" fill="#c98f56" ${st('#9a6431',2)}/><rect x="11" y="17" width="38" height="46" rx="2" fill="#3a3d42"/>
    ${cfCup(22, 27, .7)}<path d="M30 25h14M30 29h10M15 40h28M15 46h22M15 52h26" ${st('#fff',1.400)} fill="none"/>
    <circle cx="44" cy="56" r="2" fill="#ff9cc8"/>`},
  beansack:{room:'kitchen',name:'咖啡麻袋',price:10,ser:'cafe',vb:[52,52],w:12,svg:()=>`
    <path d="M8 48c-4-10-2-26 6-34h24c8 8 10 24 6 34z" fill="#e2c9a0" ${st('#a8875a',2)}/>
    <path d="M14 14c4-4 20-4 24 0" fill="none" ${st('#a8875a',2)}/><path d="M16 30h20M18 36h16" ${st('#a8875a',1.400)} opacity=".6"/>
    ${cfBeans(20, 10)}${cfBeans(30, 8)}`},
  coffeetree:{room:'kitchen',name:'咖啡樹盆栽',price:20,ser:'cafe',vb:[52,88],w:13,svg:()=>`
    <rect x="23.500" y="22" width="5" height="39" rx="2.400" fill="#9a6431"/>
    <path d="M26 30c-8-2-14-8-14-14 8 0 14 6 14 14zM26 26c8-2 14-8 14-14-8 0-14 6-14 14zM26 44c-9-1-16-6-17-12 9-1 16 4 17 12zM26 40c9-1 16-6 17-12-9-1-16 4-17 12z" fill="#8fd16a" ${st('#5ea33c',1.600)}/>
    <circle cx="18" cy="34" r="2" fill="#e0609d"/><circle cx="33" cy="22" r="2" fill="#e0609d"/><circle cx="36" cy="38" r="2" fill="#e0609d"/>
    <path d="M12 60h28l-4 26H16z" fill="#fff6ea" ${st('#e0a85a',2)}/><rect x="10" y="57" width="32" height="6" rx="2.400" fill="#ffd9a0" ${st('#e0a85a',2)}/>`},
  cafelamp:{room:'kitchen',name:'掛牆吊燈',price:15,ser:'cafe',vb:[40,72],w:10,wall:1,glow:[.5,.8],svg:()=>`
    <path d="M20 2v38" ${st('#3f4a5a',1.800)} fill="none"/><rect x="15" y="0" width="10" height="4" rx="1.500" fill="#3f4a5a"/>
    <path d="M6 58c0-12 6-18 14-18s14 6 14 18z" fill="#ffd66b" ${st('#d99a1c',2)}/><ellipse cx="20" cy="59" rx="6" ry="3" fill="#fff3b0"/>`},
  // ---------- 湊齊咖啡館系列才送 ----------
  cafesign:{room:'kitchen',name:'咖啡館招牌',gift:1,vb:[96,54],w:24,wall:1,svg:()=>`
    <path d="M24 2v10M72 2v10" ${st('#9a8f96',1.800)} fill="none"/>
    <rect x="4" y="10" width="88" height="40" rx="8" fill="#fff6ea" ${st('#9a6431',2.400)}/><rect x="10" y="16" width="76" height="28" rx="5" fill="#c98f56" ${st('#9a6431',1.400)}/>
    ${cfCup(48, 30, 1.300)}<path d="M44 18c-2 3 2 4 0 7M52 18c-2 3 2 4 0 7" ${st('#fff',1.400)} fill="none"/>
    ${cfBeans(16, 28)}${cfBeans(72, 28)}`},
});
Object.assign(FURN_SERIES, {
  cafe:{name:'咖啡館系列', ids:['espresso','cafebar','menuboard','beansack','coffeetree','cafelamp'], gift:{kind:'furn', id:'cafesign', name:'咖啡館招牌'}},
});
['espresso','cafebar','menuboard','beansack','coffeetree','cafelamp','cafesign'].forEach(id => { const l = ROOM_FURN[FURN[id].room] = ROOM_FURN[FURN[id].room] || []; if (!l.includes(id)) l.push(id); });
