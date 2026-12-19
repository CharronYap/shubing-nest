/* ================= 冒險限定的家具（1203-124，2026-12-20） =================
   出門冒險打贏森林的樹墩爺爺送「樹墩小桌」（js/adv.js 的 advBossWin）。gift:1：小店不賣、扭蛋夾不到；adv 是還沒拿到時寫的「怎麼拿」（js/room.js 的 trayHow）。
   畫法照 js/furn4.js：自己畫的 SVG、每一塊有自己的填色，紙雕的家由 js/paper.js 自動轉。
   index.html 的 NEST_JS 排在 furn4 後面、main 前面（main 一載入就會畫房間）。 */
Object.assign(FURN, {
  stumptable:{room:'living',name:'樹墩小桌',gift:1,adv:'出門冒險打贏森林的樹墩爺爺送你',vb:[84,64],w:22,svg:()=>`
    <path d="M10 56c-4 0-6-3-3-5l8-4h54l8 4c3 2 1 5-3 5z" fill="#b98455" ${st('#8a5a33',1.800)}/>
    <path d="M14 22v28c0 4 12 8 28 8s28-4 28-8V22z" fill="#c08a58" ${st('#8a5a33',2)}/>
    <path d="M22 30v20M33 33v22M51 33v22M62 30v20" ${st('#9a6a40',1.400)} fill="none"/>
    <ellipse cx="42" cy="22" rx="28" ry="10" fill="#f2d3a2" ${st('#8a5a33',2)}/>
    <ellipse cx="42" cy="22" rx="20" ry="7" fill="none" ${st('#d9a86a',1.400)}/>
    <ellipse cx="42" cy="22" rx="11" ry="3.800" fill="none" ${st('#d9a86a',1.400)}/>
    <ellipse cx="42" cy="22" rx="3.400" ry="1.200" fill="#d9a86a"/>
    <path d="M27 17q7-7 14-2q-7 7-14 2z" fill="#8cc46a" ${st('#5a9a40',1.200)}/>
    <rect x="66" y="44" width="4.400" height="8" rx="2" fill="#fff5e6" ${st('#c9a27a',1.200)}/>
    <path d="M61.600 45q6.600-10 13.200 0z" fill="#e2504f" ${st('#b03a3a',1.400)}/>
    <circle cx="66" cy="42" r="1.200" fill="#fff"/><circle cx="70.400" cy="43" r=".900" fill="#fff"/>`},
});
