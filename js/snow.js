/* ================= FUR-06 雪地系列（2026-12-03，6 件＋湊齊送的「雪堆裡的蛋」） =================
   使用者決定 FUR-06 改照薯餅蛋蛋島前面的章節做，不能跟聯名那四章（1～30 關）和小窩現有的系列撞到。
   31 關以後依序看：海邊（撞海邊系列）、甜點（撞甜點系列）、天空（撞雲朵系列）、花園（撞花園那一間）、
   玩具屋（撞玩具箱和小小遊樂園）、大冒險（撞森林露營），最前面沒撞到的是第 61～65 關「雪地」：
   雪松、雪蛋人、雪花；故事是「下雪了，雪裡面有一顆蛋」，皮蛋說牠來挖（BONK520/shubing js/mapart.js、js/story.js，只讀）。
   小窩只有節日的雪花窗貼、小松樹，這一批避開雪花、松樹，做雪蛋人、雪橇、火爐、手套、腳印、雪屋。
   這是小窩自己的系列，不是聯名：沒有 collab，娃娃機夾得到、小店有賣，等級照 CL-03 算普通。
   畫法照下雨天、書房那幾批：每一塊自己的填色＋st() 描邊，腳和桿子用色塊，紙雕自動轉（這個檔要排在 'paper' 前面）。
   用到 js/eggdata.js 的 egmEarlyEgg（龍龍蛋），所以排在 'eggdata' 後面。
   系列代號用 snowland（wardrobe 有一頂帽子叫 snow，避開）。 */
const snFlake = (x, y, r, c) => `<path d="M${x} ${y - r}V${y + r}M${(x - r * .87).toFixed(2)} ${(y - r / 2).toFixed(2)}L${(x + r * .87).toFixed(2)} ${(y + r / 2).toFixed(2)}M${(x - r * .87).toFixed(2)} ${(y + r / 2).toFixed(2)}L${(x + r * .87).toFixed(2)} ${(y - r / 2).toFixed(2)}" ${st(c, 1.6)} fill="none"/>`;
// 皮蛋的腳印：一顆肉墊＋三顆腳趾，中心 (x, y)
const snPaw = (x, y, c, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="0" cy="2" rx="4.400" ry="3.600" fill="${c}"/><circle cx="-4.200" cy="-3" r="1.800" fill="${c}"/><circle cx="0" cy="-4.800" r="1.800" fill="${c}"/><circle cx="4.200" cy="-3" r="1.800" fill="${c}"/></g>`;
// 一隻手套（左上角 x,y）
const snMitten = (x, y, c, d) => `<ellipse cx="${x + 2}" cy="${y + 13}" rx="3.600" ry="5.400" fill="${c}" ${st(d, 1.600)}/><rect x="${x + 3}" y="${y + 4}" width="15" height="21" rx="7.500" fill="${c}" ${st(d, 1.800)}/><rect x="${x + 2}" y="${y}" width="17" height="7" rx="3" fill="#fff" ${st('#b8cde0', 1.600)}/>`;
Object.assign(FURN, {
  snowegg:{room:'living',name:'雪蛋人',price:20,ser:'snowland',vb:[50,82],w:13,svg:()=>`
    <ellipse cx="25" cy="77.500" rx="19" ry="3.600" fill="#dfe8f1"/>
    <ellipse cx="25" cy="58" rx="21" ry="18.500" fill="#fff" stroke="#c5d3e0" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M7.500 63c4 8 10.500 11.500 17.500 11.500S38.500 71 42.500 63c-3 11-10 14.500-17.500 14.500S10.500 74 7.500 63z" fill="#e8f0f8"/>
    <ellipse cx="25" cy="30" rx="15" ry="14.500" fill="#fff" stroke="#c5d3e0" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M12.600 21.500q.4-14.500 12.400-15 12 .5 12.400 15z" fill="#ff6b8a" stroke="#d94a6a" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M18.500 9.500q-1.600 5-1.300 11M25 6.800v14M31.500 9.500q1.600 5 1.300 11" fill="none" stroke="#e8557a" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round" opacity=".7"/>
    <rect x="11" y="18.500" width="28" height="6" rx="3" fill="#fff" stroke="#c5d3e0" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="25" cy="5.600" r="3.800" fill="#fff" stroke="#c5d3e0" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="20" cy="30" r="2.100" fill="#6b2d4a"/><circle cx="30" cy="30" r="2.100" fill="#6b2d4a"/>
    <circle cx="20.700" cy="29.300" r=".700" fill="#fff"/><circle cx="30.700" cy="29.300" r=".700" fill="#fff"/>
    <ellipse cx="15.800" cy="34.500" rx="2.600" ry="1.600" fill="#ffb7c6"/><ellipse cx="34.200" cy="34.500" rx="2.600" ry="1.600" fill="#ffb7c6"/>
    <path d="M24 32.800c3 .2 5.400.8 6.600 1.700-1.200.9-3.600 1.500-6.600 1.700-1-.6-1-2.800 0-3.400z" fill="#ff9e4a" stroke="#d9673f" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M22.600 38.200q2.400 1.800 4.800 0" fill="none" stroke="#6b2d4a" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M11 43.500q14 7.500 28 0 2.400 3.200.3 6.600-14.300 7.400-28.600 0-2.100-3.400.3-6.600z" fill="#ff6b8a" stroke="#d94a6a" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
    <rect x="29.500" y="47.500" width="8" height="15" rx="4" fill="#ff6b8a" stroke="#d94a6a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" transform="rotate(-10 33.5 55)"/>
    <path d="M30.800 59.500h5.600" stroke="#fff" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" opacity=".7" transform="rotate(-10 33.5 55)"/>
    <circle cx="25" cy="60" r="2.300" fill="#8fd3ef" stroke="#5fb6dc" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/><circle cx="25" cy="68" r="2.300" fill="#8fd3ef" stroke="#5fb6dc" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>`},
  sledseat:{room:'living',name:'雪橇椅',price:25,ser:'snowland',vb:[100,58],w:28,seats:[[.46,.4]],svg:()=>`
    <rect x="18" y="30" width="6" height="16" rx="2.400" fill="#9a6431"/><rect x="68" y="30" width="6" height="16" rx="2.400" fill="#9a6431"/>
    <path d="M4 44h78c5 0 8-4 8-10h6c0 9-5 16-14 16H4z" fill="#ff6b8a" ${st('#d94a6a',1.800)}/>
    <rect x="6" y="4" width="15" height="26" rx="6" fill="#c98f56" ${st('#9a6431',2)}/>
    <rect x="6" y="22" width="82" height="10" rx="4" fill="#c98f56" ${st('#9a6431',2)}/>
    <rect x="26" y="15" width="44" height="9" rx="4.500" fill="#8fd3ef" ${st('#4a9fd0',1.800)}/>
    <circle cx="36" cy="19.500" r="1.600" fill="#fff"/><circle cx="48" cy="19.500" r="1.600" fill="#fff"/><circle cx="60" cy="19.500" r="1.600" fill="#fff"/>
    <path d="M88 25c6-2 9-8 7-14" ${st('#d99a1c',2)} fill="none"/>`},
  snowstove:{room:'living',name:'暖暖火爐',price:30,ser:'snowland',vb:[60,92],w:17,glow:[.5,.58],svg:()=>`
    <rect x="12" y="70" width="7" height="20" rx="2.400" fill="#9a6431"/><rect x="41" y="70" width="7" height="20" rx="2.400" fill="#9a6431"/>
    <rect x="24" y="2" width="12" height="30" rx="2" fill="#3f4a5a" ${st('#23264a',1.800)}/>
    <rect x="8" y="30" width="44" height="44" rx="12" fill="#ff9e7a" ${st('#d9673f',2.200)}/>
    <rect x="6" y="27" width="48" height="7" rx="3" fill="#ffb898" ${st('#d9673f',2)}/>
    <rect x="17" y="43" width="26" height="20" rx="6" fill="#ffd66b" ${st('#d99a1c',1.800)}/>
    <path d="M30 60c-6 0-8-4-6-8 1 2 3 2 3 0 0-3 2-5 4-7 0 3 5 5 5 9 0 4-2 6-6 6z" fill="#ff9e4a" ${st('#d9673f',1.200)}/>
    <circle cx="16" cy="38" r="1.600" fill="#d9673f"/><circle cx="44" cy="38" r="1.600" fill="#d9673f"/>`},
  mittenrack:{room:'bed',name:'手套掛架',price:10,ser:'snowland',vb:[64,56],w:16,wall:1,svg:()=>`
    <path d="M18 12v10M44 12v10" ${st('#9a8f96',1.400)} fill="none"/>
    <rect x="4" y="5" width="56" height="8" rx="4" fill="#c98f56" ${st('#9a6431',2)}/>
    <circle cx="18" cy="9" r="2" fill="#ffd66b"/><circle cx="44" cy="9" r="2" fill="#ffd66b"/>
    ${snMitten(8, 22, '#ff6b8a', '#d94a6a')}${snMitten(34, 24, '#8fd3ef', '#4a9fd0')}`},
  pawrug:{room:'bed',name:'腳印雪地毯',price:15,ser:'snowland',vb:[120,44],w:44,floor:1,svg:()=>`
    <rect x="4" y="5" width="112" height="35" rx="17.500" fill="#e2e2e2"/>
    <rect x="7" y="7" width="106" height="30" rx="15" fill="#fff"/>
    <rect x="13" y="12" width="94" height="21" rx="10.500" fill="none" ${st('#cfcfcf',1.600)} stroke-dasharray="4 4"/>
    ${snPaw(26, 28, '#b8d0e8', -20)}${snPaw(44, 17, '#b8d0e8', 10)}${snPaw(64, 27, '#b8d0e8', -15)}${snPaw(82, 16, '#b8d0e8', 15)}
    ${snFlake(101, 23, 5, '#8fd3ef')}`},
  igloo:{room:'bed',name:'雪屋小窩',price:30,ser:'snowland',vb:[96,74],w:28,seats:[[.5,.74]],svg:()=>`
    <rect x="46" y="2" width="3" height="16" rx="1.200" fill="#9a6431"/><path d="M49 3l12 4-12 4z" fill="#ff6b8a" ${st('#d94a6a',1.400)}/>
    <path d="M6 70a42 52 0 0 1 84 0z" fill="#e2e2e2"/>
    <path d="M10 70a38 48 0 0 1 76 0z" fill="#fff"/>
    <path d="M13 54h70M22 38h52M34 24h28M30 54v-16M60 54v-16M48 38v-14M20 70v-16M76 70v-16" ${st('#d4d4d4',1.600)} fill="none"/>
    <path d="M32 70V58a16 16 0 0 1 32 0v12z" fill="#b8d6f0" ${st('#8fb7e0',2)}/>
    <path d="M38 70v-10a10 10 0 0 1 20 0v10z" fill="#8fb7e0"/>`},
  // ---------- 湊齊雪地系列才送：蛋蛋島雪地那一站的故事「雪裡面有一顆蛋」，旁邊一支皮蛋挖雪的小鏟子 ----------
  snowmound:{room:'living',name:'雪堆裡的蛋',gift:1,vb:[76,60],w:21,svg:()=>`
    ${egmEarlyEgg(34, 22, 1.600)}
    <path d="M4 56c2-18 14-28 30-28s28 10 30 28z" fill="#e2e2e2"/>
    <path d="M8 56c2-15 12-24 26-24s24 9 26 24z" fill="#fff"/>
    <circle cx="18" cy="44" r="2" fill="#e2e2e2"/><circle cx="46" cy="40" r="2.400" fill="#e2e2e2"/><circle cx="34" cy="50" r="1.800" fill="#e2e2e2"/>
    <rect x="62" y="14" width="5" height="30" rx="2" fill="#c98f56" transform="rotate(18 64 29)"/>
    <path d="M56 44h14l-2 12h-10z" fill="#8fd3ef" ${st('#4a9fd0',1.800)} transform="rotate(18 63 50)"/>`},
});
Object.assign(FURN_SERIES, {
  snowland:{name:'雪地系列', ids:['snowegg','sledseat','snowstove','mittenrack','pawrug','igloo'], gift:{kind:'furn', id:'snowmound', name:'雪堆裡的蛋'}},
});
['snowegg','sledseat','snowstove','mittenrack','pawrug','igloo','snowmound'].forEach(id => { const l = ROOM_FURN[FURN[id].room] = ROOM_FURN[FURN[id].room] || []; if (!l.includes(id)) l.push(id); });
