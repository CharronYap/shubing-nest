/* 家具第四批（2026-11-27）：小小遊樂園系列 6 件。畫法跟 js/furn2.js、js/furn3.js 一樣：自己用程式畫的 SVG，
   線條粗細和配色照前三批（粉紅、黃、藍、木頭色），多一個薄荷綠。沒有用外面的圖，也沒有照任何真的樂園或別的作品的造型。
   - 客廳：木馬搖椅（可以坐）、摩天輪燈（會亮）、爆米花機
   - 臥室：小火車櫃（可以坐）、熱氣球吊飾（掛在牆上）、售票亭
   - 湊齊送「旋轉木馬」（客廳，兩隻可以各坐一匹馬）：跟全家福相框牆一樣是家具獎品，gift:1，扭蛋夾不到、小店不賣。
     發獎品用 js/furnfx.js 原本的 setCheck（讀 FURN_SERIES 的 gift），里程碑「湊齊小小遊樂園系列」+10 枚是 js/earn.js 自動加的。
   新風格（紙片）不用另外畫：js/paper.js 會自動轉（拿掉描邊和反光，每一塊下面墊一塊影子）。
   所以每一個部位都有自己的填色，細的線條用 fill="none" 畫，轉過去還看得到。
   獎品只能是家具：壁紙、地板的獎品在新風格要另外在 js/paper.js 的 PWALL、PFLOOR 加一筆，不然會變成素色。
   index.html 的 NEST_JS 要排在 furn3 後面、main 前面（main 一載入就會畫房間）。 */
// 木馬的身體（腳、尾巴、頭、鬃毛、馬鞍）：搖椅木馬和旋轉木馬共用。m 鬃毛和尾巴、sd 馬鞍布的顏色 [填色, 線]
const parkHorse = (m = ['#a8e6cf', '#5cb592'], sd = ['#ff9cc8', '#e0609d']) => `
    <rect x="30" y="44" width="6" height="22" rx="3" fill="#fff" ${st('#cfc3ca',1.6)}/><rect x="40" y="46" width="6" height="21" rx="3" fill="#fff" ${st('#cfc3ca',1.6)}/>
    <rect x="58" y="46" width="6" height="21" rx="3" fill="#fff" ${st('#cfc3ca',1.6)}/><rect x="68" y="44" width="6" height="22" rx="3" fill="#fff" ${st('#cfc3ca',1.6)}/>
    <path d="M77 34c8-3 15 1 17 10-6 0-11-2-15-6z" fill="${m[0]}" ${st(m[1],1.8)}/>
    <path d="M33 8l1-6 5 5z" fill="#fff" ${st('#cfc3ca',1.6)}/>
    <path d="M41 33C39 24 38 16 36 11c-2-4-6-5-10-4-5 1-10 5-12 10-1 4 1 7 5 7h6c0 6 1 11 3 17z" fill="#fff" ${st('#cfc3ca',2.2)}/>
    <ellipse cx="52" cy="40" rx="27" ry="11" fill="#fff" ${st('#cfc3ca',2.2)}/>
    <path d="M36 9c4 1 6 4 6 8 3 3 3 6 1 9 2 3 2 6 0 9l-3-2c0-7-1-15-4-20z" fill="${m[0]}" ${st(m[1],1.8)}/>
    <path d="M42 31h20l3 13c-8 2.400-18 2.400-26 0z" fill="${sd[0]}" ${st(sd[1],2)}/>
    <circle cx="44.500" cy="44.600" r="1.600" fill="#ffd75e"/><circle cx="52" cy="45.400" r="1.600" fill="#ffd75e"/><circle cx="59.500" cy="44.600" r="1.600" fill="#ffd75e"/>
    <path d="M43 31.500c1-5.500 17-5.500 18 0z" fill="#ffd75e" ${st('#d99a00',1.6)}/>
    <circle cx="26" cy="13" r="1.700" fill="#5a4a52"/><circle cx="19" cy="19.500" r="2" fill="#ffc2d9"/><circle cx="15" cy="18.500" r=".9" fill="#cfc3ca"/>
    <path d="M30 38c3 2 6 3 9 3" ${st('#fff',1.6)} fill="none" opacity=".8"/>`;
Object.assign(FURN, {
  rockhorse:{room:'living',name:'木馬搖椅',price:30,ser:'park',vb:[100,78],w:29,seats:[[.53,.4]],svg:()=>`
    <path d="M4 61c16 12 76 12 92 0-2 8-15 14-46 14S6 69 4 61z" fill="#c98f56" ${st('#9a6431',2.2)}/>${parkHorse()}`},
  ferrislamp:{room:'living',name:'摩天輪燈',price:20,ser:'park',vb:[72,96],w:20,glow:[.5,.36],svg:()=>{
    const cab = ['#ff9cc8|#e0609d','#a8e6cf|#5cb592','#ffd66b|#d99a1c','#8fd3ef|#4a9fd0'];
    let cabins = '';
    for (let k = 0; k < 8; k++){ const a = k * Math.PI / 4, x = 36 + 26 * Math.cos(a), y = 34 + 26 * Math.sin(a), [c, d] = cab[k % 4].split('|');
      cabins += `<g class="fmv-cab" style="transform-origin:${x.toFixed(1)}px ${y.toFixed(1)}px"><rect x="${(x - 4.6).toFixed(1)}" y="${(y - 1.4).toFixed(1)}" width="9.2" height="8" rx="3" fill="${c}" ${st(d,1.4)}/></g>`; }   // 小車掛在輪子上，輪子轉的時候反方向轉回來，一直朝下（FUR-02）
    return `
    <ellipse cx="36" cy="90" rx="20" ry="4.500" fill="#ffc2d9" ${st('#e0609d',1.8)}/>
    <path d="M34 34L19 89h6L37 40zM38 34l15 55h-6L35 40z" fill="#fff" ${st('#cfc3ca',1.6)}/>
    <g class="fmv-wheel"><circle cx="36" cy="34" r="26" fill="none" ${st('#9d8fe0',3)}/>
    <path d="M36 8v52M10 34h52M17.600 15.600l36.800 36.800M54.400 15.600L17.600 52.400" ${st('#cbbfff',1.6)} fill="none"/>
    <circle cx="36" cy="34" r="19" fill="none" ${st('#cbbfff',1.4)}/>
    ${cabins}</g>
    <circle cx="36" cy="34" r="5.200" fill="#ffd75e" ${st('#d99a00',1.6)}/>`;
  }},
  popcorn:{room:'living',name:'爆米花機',price:25,ser:'park',vb:[62,92],w:18,svg:()=>`
    <rect x="8" y="54" width="46" height="28" rx="5" fill="#ffe3ef" ${st('#ff9cc8',2.2)}/>
    <rect x="15" y="60" width="32" height="14" rx="3" fill="#fff" ${st('#ff9cc8',1.6)}/><circle cx="31" cy="67" r="3" fill="#ffd75e" ${st('#d99a00',1.2)}/>
    <circle cx="17" cy="84" r="5.500" fill="#ff6f8a" ${st('#d9435f',1.8)}/><circle cx="45" cy="84" r="5.500" fill="#ff6f8a" ${st('#d9435f',1.8)}/>
    <circle cx="17" cy="84" r="1.800" fill="#fff"/><circle cx="45" cy="84" r="1.800" fill="#fff"/>
    <rect x="10" y="24" width="42" height="31" rx="4" fill="#eaf8ff" ${st('#8fc6e6',2.2)}/>
    <path d="M13 53c-1-5 2-8 6-7 1-4 6-5 8-2 2-4 8-4 9 0 3-3 8-2 8 2 3-1 6 2 5 7z" fill="#fff8ee" ${st('#e6c98a',1.4)}/>
    <circle cx="20" cy="49" r="1.300" fill="#ffd66b"/><circle cx="29" cy="46" r="1.300" fill="#ffd66b"/><circle cx="38" cy="48" r="1.300" fill="#ffd66b"/><circle cx="45" cy="50" r="1.300" fill="#ffd66b"/>
    <circle cx="24" cy="36" r="2.200" fill="#fff8ee" ${st('#e6c98a',1.2)}/><circle cx="36" cy="32" r="2.200" fill="#fff8ee" ${st('#e6c98a',1.2)}/><circle cx="42" cy="39" r="2" fill="#fff8ee" ${st('#e6c98a',1.2)}/>
    <path d="M15 30c0-3 2-4 4-4" ${st('#fff',2)} fill="none" opacity=".8"/>
    <path d="M6 25C6 15 17 6 31 6s25 9 25 19z" fill="#fff" ${st('#ff6f8a',2.2)}/>
    <path d="M30 8.400c-5 3-8.400 9-9.400 15.600h6.400c0-6.600 1-11.600 3-15.600zM32 8.400c5 3 8.400 9 9.400 15.600H35c0-6.600-1-11.600-3-15.600z" fill="#ff9cc8"/>
    <path d="M5 24h52v2c-2 4-7 4-8.700 0-2 4-7 4-8.700 0-2 4-7 4-8.600 0-2 4-7 4-8.700 0-2 4-7 4-8.700 0-2 4-7 4-8.600 0z" fill="#ffd66b" ${st('#d99a1c',1.6)}/>
    <circle cx="31" cy="5" r="2.800" fill="#ffd75e" ${st('#d99a00',1.4)}/>`},
  traincab:{room:'bed',name:'小火車櫃',price:35,ser:'park',vb:[112,74],w:33,seats:[[.31,.44]],svg:()=>`
    <path d="M10 22c-4-1-6-5-3-8 1-4 6-5 9-2 3-3 9-1 9 3 4 1 4 6 0 7z" fill="#fff" ${st('#cfc3ca',1.6)}/>
    <rect x="13" y="22" width="11" height="12" fill="#ff6f8a" ${st('#d9435f',2)}/><rect x="10" y="20" width="17" height="5" rx="2.500" fill="#ff9cc8" ${st('#d9435f',1.8)}/>
    <rect x="4" y="52" width="104" height="7" rx="3.500" fill="#f2b880" ${st('#b9773f',1.8)}/>
    <rect x="6" y="32" width="54" height="22" rx="8" fill="#a8e6cf" ${st('#5cb592',2.4)}/>
    <rect x="24" y="37" width="28" height="12" rx="3" fill="#e6f8ee" ${st('#5cb592',1.4)}/><rect x="35" y="41.500" width="6" height="3" rx="1.500" fill="#ffd75e"/>
    <circle cx="12" cy="40" r="3.600" fill="#ffd75e" ${st('#d99a00',1.4)}/>
    <path d="M2 50l6-4v10H3z" fill="#ffd66b" ${st('#d99a1c',1.6)}/>
    <rect x="58" y="14" width="46" height="40" rx="6" fill="#a8e6cf" ${st('#5cb592',2.4)}/>
    <rect x="66" y="21" width="30" height="13" rx="4" fill="#cdeeff" ${st('#8fc6e6',1.6)}/><path d="M70 30c1-4 4-6 8-6" ${st('#fff',1.8)} fill="none" opacity=".8"/>
    <rect x="65" y="38" width="32" height="11" rx="3" fill="#e6f8ee" ${st('#5cb592',1.4)}/><rect x="78" y="41.500" width="6" height="3" rx="1.500" fill="#ffd75e"/>
    <rect x="54" y="8" width="54" height="9" rx="4.500" fill="#ffd66b" ${st('#d99a1c',2)}/>
    <circle cx="20" cy="62" r="8.500" fill="#ff9cc8" ${st('#e0609d',2)}/><circle cx="44" cy="62" r="8.500" fill="#ff9cc8" ${st('#e0609d',2)}/>
    <circle cx="72" cy="62" r="8.500" fill="#ff9cc8" ${st('#e0609d',2)}/><circle cx="94" cy="62" r="8.500" fill="#ff9cc8" ${st('#e0609d',2)}/>
    <circle cx="20" cy="62" r="2.800" fill="#ffd75e"/><circle cx="44" cy="62" r="2.800" fill="#ffd75e"/><circle cx="72" cy="62" r="2.800" fill="#ffd75e"/><circle cx="94" cy="62" r="2.800" fill="#ffd75e"/>`},
  balloonwall:{room:'bed',name:'熱氣球吊飾',price:15,ser:'park',vb:[60,86],w:15,wall:1,svg:()=>`
    <path d="M30 0v7" ${st('#b9773f',1.6)} fill="none"/>
    <path d="M23 53l-1 10M37 53l1 10" ${st('#b9773f',1.4)} fill="none"/>
    <path d="M30 7c13 0 23 9 23 21 0 11-10 19-16 26H23C17 47 7 39 7 28 7 16 17 7 30 7z" fill="#ffd66b" ${st('#d99a1c',2.2)}/>
    <path d="M28.600 9.200C19.400 11.400 13.400 19 13.400 28c0 8.400 5 16.400 10.400 23.800h3.200C23 44 20 36 20 28c0-8 2.600-14.600 8.600-18.800z" fill="#a8e6cf"/>
    <path d="M31.400 9.200C40.600 11.400 46.600 19 46.600 28c0 8.400-5 16.400-10.400 23.800H33C37 44 40 36 40 28c0-8-2.600-14.600-8.600-18.800z" fill="#ff9cc8"/>
    <path d="M17 22c2-5 5-8 9-9" ${st('#fff',2)} fill="none" opacity=".8"/>
    <rect x="20" y="62" width="20" height="13" rx="3" fill="#c98f56" ${st('#9a6431',1.8)}/><path d="M22 67h16M22 71h16" ${st('#9a6431',1.2)} fill="none"/>
    <path d="M6 80c-3 0-5-2-4-4 0-2 3-3 5-2 1-2 5-2 6 0 3 0 4 3 2 5z" fill="#fff" ${st('#8fc6e6',1.4)}/>
    <path d="M47 84c-3 0-4-2-3-3 0-2 2-3 4-2 1-2 4-2 5 0 2 0 3 3 1 4z" fill="#fff" ${st('#8fc6e6',1.4)}/>`},
  ticketbooth:{room:'bed',name:'售票亭',price:25,ser:'park',vb:[72,100],w:21,svg:()=>`
    <path d="M36 12V2" ${st('#b9773f',2)} fill="none"/><path d="M36 2l10 3.400L36 9z" fill="#ff6f8a" ${st('#d9435f',1.4)}/>
    <rect x="10" y="40" width="52" height="56" rx="5" fill="#fff" ${st('#ff9cc8',2.2)}/>
    <rect x="17" y="46" width="7" height="48" fill="#ffe3ef"/><rect x="32.500" y="46" width="7" height="48" fill="#ffe3ef"/><rect x="48" y="46" width="7" height="48" fill="#ffe3ef"/>
    <rect x="17" y="48" width="38" height="19" rx="4" fill="#cdeeff" ${st('#8fc6e6',1.8)}/><path d="M21 61c1-5 4-8 9-9" ${st('#fff',1.8)} fill="none" opacity=".8"/>
    <rect x="13" y="66" width="46" height="6" rx="2.500" fill="#f2b880" ${st('#b9773f',1.6)}/>
    <path d="M40 60h11v5.200h-11z" fill="#ffd66b" ${st('#d99a1c',1.2)} transform="rotate(-8 45 62.600)"/>
    <rect x="25" y="77" width="22" height="19" rx="3" fill="#a8e6cf" ${st('#5cb592',1.6)}/><circle cx="42" cy="87" r="1.600" fill="#ffd75e"/>
    <path d="M4 41L36 12l32 29z" fill="#a8e6cf" ${st('#5cb592',2.2)}/>
    <path d="M36 22.600l1.700 4.200 4.400.3-3.400 2.800 1.100 4.300L36 31.800l-3.800 2.400 1.100-4.300-3.400-2.800 4.400-.3z" fill="#ffd75e" ${st('#d99a00',1.4)}/>
    <path d="M3 40h66v3c-2 4-7 4-8.300 0-2 4-7 4-8.200 0-2 4-7 4-8.300 0-2 4-7 4-8.200 0-2 4-7 4-8.300 0-2 4-7 4-8.200 0-2 4-7 4-8.300 0-2 4-7 4-8.200 0z" fill="#ffd66b" ${st('#d99a1c',1.6)}/>`},
  // ---------- 湊齊小小遊樂園系列才送 ----------
  carousel:{room:'living',name:'旋轉木馬',gift:1,vb:[120,124],w:46,seats:[[.25,.6],[.75,.6]],svg:()=>{
    let lights = '';
    [16, 30, 45, 60, 75, 90, 104].forEach(x => { const y = 104 + 9 * Math.sqrt(1 - ((x - 60) / 55) ** 2) + 3.6; lights += `<circle cx="${x}" cy="${y.toFixed(1)}" r="1.900" fill="#ffd75e" ${st('#d99a00',1)}/>`; });
    return `
    <path d="M60 9V1" ${st('#b9773f',2)} fill="none"/><path d="M60 1l10 3.400L60 8z" fill="#ff6f8a" ${st('#d9435f',1.4)}/>
    <path d="M5 104v6c0 6 25 11 55 11s55-5 55-11v-6z" fill="#ff9cc8" ${st('#e0609d',2.2)}/>
    <ellipse cx="60" cy="104" rx="55" ry="9" fill="#ffe3ef" ${st('#ff9cc8',2.2)}/>
    ${lights}
    <rect x="53" y="40" width="14" height="66" rx="4" fill="#fff3c4" ${st('#d99a00',1.8)}/><rect x="56" y="50" width="8" height="40" rx="3" fill="#a8e6cf" ${st('#5cb592',1.4)}/>
    <path d="M30 42v64M90 42v64" ${st('#d99a00',2.6)} fill="none"/>
    <g transform="translate(8 60) scale(.42)">${parkHorse()}</g>
    <g transform="translate(112 60) scale(-.42 .42)">${parkHorse(['#ff9cc8', '#e0609d'], ['#a8e6cf', '#5cb592'])}</g>
    <path d="M60 9C40 14 18 26 6 42h108C102 26 80 14 60 9z" fill="#fff" ${st('#ff6f8a',2.2)}/>
    <path d="M57.600 12.400C50 18 45 28 43.400 40h8C52.600 29 55 19 57.600 12.400zM62.400 12.400C70 18 75 28 76.600 40h-8C67.400 29 65 19 62.400 12.400z" fill="#ff9cc8"/>
    <path d="M49 15C36 20 25 29 17.400 40H26c6.400-10 14-19 23-25zM71 15c13 5 24 14 31.600 25H94c-6.400-10-14-19-23-25z" fill="#ff9cc8"/>
    <path d="M4 41h112v3c-2 4-6.600 4-8.600 0-2 4-6.600 4-8.600 0-2 4-6.600 4-8.600 0-2 4-6.600 4-8.600 0-2 4-6.600 4-8.600 0-2 4-6.600 4-8.600 0-2 4-6.600 4-8.600 0-2 4-6.600 4-8.600 0-2 4-6.600 4-8.600 0-2 4-6.600 4-8.600 0-2 4-6.600 4-8.600 0-2 4-6.600 4-8.600 0-2 4-6.600 4-8.800 0z" fill="#ffd66b" ${st('#d99a1c',1.6)}/>
    <circle cx="60" cy="9" r="3.200" fill="#ffd75e" ${st('#d99a00',1.4)}/>
    <path d="M14 36c6-8 14-14 22-17" ${st('#fff',2)} fill="none" opacity=".8"/>`;
  }},
});
// 系列：6 件湊齊送旋轉木馬（js/furnfx.js 的 setCheck 會發，js/earn.js 會自動多一個湊齊的里程碑）
Object.assign(FURN_SERIES, {
  park:{name:'小小遊樂園系列', ids:['rockhorse','ferrislamp','popcorn','traincab','balloonwall','ticketbooth'], gift:{kind:'furn', id:'carousel', name:'旋轉木馬'}},
});
// 收納架照房間列家具：新家具排在原本的後面
Object.keys(FURN).forEach(id => { const f = FURN[id]; if (!f.season){ const l = ROOM_FURN[f.room] = ROOM_FURN[f.room] || []; if (!l.includes(id)) l.push(id); } });

/* ================= 家具第五批：下雨天系列（2026-11-28，6 件，湊齊送彩虹長椅） =================
   跟遊戲裡的下雨天和雨後的彩虹（js/sky.js）配在一起。畫法、線條粗細、配色照遊樂園那一批：黃色雨衣、藍色雨滴、彩虹的五個顏色。
   - 客廳：雨傘燈（會亮）、雨鞋凳（可以坐）、雨衣掛架
   - 臥室：彩虹地毯（鋪在地上）、雨滴風鈴（掛在牆上）
   - 浴室：小水坑坐墊（可以坐）
   - 湊齊送「彩虹長椅」（客廳，兩隻可以並排坐）：一樣是家具獎品，gift:1，扭蛋夾不到、小店不賣。
   系列代號用 rainday（rainy 已經是 js/sky.js 給畫面用的 class 名字，避開比較不會搞混）。
   名字只用常用字：雨鞋不寫成雨靴，小水坑不寫成水窪。 */
// 一滴雨（中心在 x，尖的那頭在 y-8）：雨傘燈、雨滴風鈴共用
const rdDrop = (x, y, s, c, d) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-8C-2.600-4-5.400-1.200-5.400 2a5.400 5.400 0 0 0 10.800 0C5.400-1.200 2.600-4 0-8z" fill="${c}" ${st(d, 1.6 / s)}/>`;
// 一朵小雲（左下角在 x,y）：彩虹地毯、彩虹長椅共用
const rdCloud = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M2 0C-1 0-2-3 0-4.600 0-7.400 3.400-8.400 5.400-6.600 6.600-9.400 11-9.400 12.400-6.400 15-7 17-5 16.400-2.600 18.400-1.600 18-0 16 0z" fill="#fff" ${st('#8fc6e6', 1.4 / s)}/>`;
Object.assign(FURN, {
  umbrellalamp:{room:'living',name:'雨傘燈',price:20,ser:'rainday',vb:[60,96],w:16,glow:[.5,.3],svg:()=>`
    <ellipse cx="30" cy="90" rx="14" ry="4.500" fill="#8fd3ef" ${st('#4a9fd0',1.8)}/>
    <rect x="28" y="36" width="4" height="54" rx="2" fill="#fff" ${st('#cfc3ca',1.4)}/>
    <path d="M4 40C6 20 17 8 30 8s24 12 26 32c-4-4-9-4-13 0-4-4-9-4-13 0-4-4-9-4-13 0-4-4-9-4-13 0z" fill="#ffd66b" ${st('#d99a1c',2.200)}/>
    <path d="M30 8c-5 6-7 18-7 31M30 8c5 6 7 18 7 31" ${st('#e8b52a',1.600)} fill="none"/>
    <path d="M12 26c3-8 8-12 13-14" ${st('#fff',2)} fill="none" opacity=".8"/>
    <circle cx="30" cy="7" r="2.600" fill="#ff9cc8" ${st('#e0609d',1.200)}/>
    ${rdDrop(9, 52, .9, '#8fd3ef', '#4a9fd0')}${rdDrop(51, 54, .8, '#8fd3ef', '#4a9fd0')}`},
  bootstool:{room:'living',name:'雨鞋凳',price:15,ser:'rainday',vb:[60,64],w:15,seats:[[.37,.1]],svg:()=>`
    <path d="M10 8h24v32c0 3 2 5 5 5h10c5 0 8 3 8 8v3H10z" fill="#ffd66b" ${st('#d99a1c',2.200)}/>
    <rect x="8" y="4" width="28" height="8" rx="4" fill="#ffe58f" ${st('#d99a1c',2)}/>
    <rect x="8" y="55" width="51" height="6" rx="3" fill="#f2b880" ${st('#b9773f',1.800)}/>
    <circle cx="17" cy="22" r="2.200" fill="#8fd3ef"/><circle cx="27" cy="30" r="2.200" fill="#8fd3ef"/><circle cx="18" cy="40" r="2.200" fill="#8fd3ef"/><circle cx="44" cy="50" r="2" fill="#8fd3ef"/>
    <path d="M15 16v20" ${st('#fff',2.200)} fill="none" opacity=".8"/>`},
  raincoatrack:{room:'living',name:'雨衣掛架',price:25,ser:'rainday',vb:[60,106],w:17,svg:()=>`
    <ellipse cx="30" cy="100" rx="17" ry="4.500" fill="#e2b98e" ${st('#a8714f',1.800)}/>
    <rect x="28" y="10" width="4" height="90" rx="2" fill="#c98f56" ${st('#9a6431',1.600)}/>
    <circle cx="30" cy="9" r="3.400" fill="#c98f56" ${st('#9a6431',1.600)}/>
    <path d="M29 18c-6 0-10 3-10 7M31 18c6 0 10 3 10 7" ${st('#9a6431',2)} fill="none"/>
    <path d="M19 26c-5 1-9 4-10 9l-3 27c-.4 3 1.600 5 4.600 5h17c3 0 5-2 4.600-5l-3-27c-1-5-5-8-10-9z" fill="#ffd66b" ${st('#d99a1c',2.200)}/>
    <path d="M13 26c0-6 3-9 6-9s6 3 6 9" fill="#ffe58f" ${st('#d99a1c',1.800)}/>
    <path d="M19 30v34" ${st('#e8b52a',1.600)} fill="none"/><circle cx="22" cy="38" r="1.600" fill="#ff9e4a"/><circle cx="22" cy="47" r="1.600" fill="#ff9e4a"/><circle cx="22" cy="56" r="1.600" fill="#ff9e4a"/>
    <path d="M35 31c0-5 3-8 7-8s7 3 7 8z" fill="#8fd3ef" ${st('#4a9fd0',2)}/><rect x="31" y="30" width="22" height="4.400" rx="2.200" fill="#8fd3ef" ${st('#4a9fd0',1.600)}/>`},
  rainbowrug:{room:'bed',name:'彩虹地毯',price:20,ser:'rainday',vb:[124,46],w:46,floor:1,svg:()=>`
    <path d="M4 42a58 36 0 0 1 116 0z" fill="#ff9cc8" ${st('#e0609d',2)}/>
    <path d="M15 42a47 28 0 0 1 94 0z" fill="#ffd66b" ${st('#d99a1c',1.600)}/>
    <path d="M26 42a36 20 0 0 1 72 0z" fill="#b8e986" ${st('#78b84a',1.600)}/>
    <path d="M37 42a25 13 0 0 1 50 0z" fill="#8fd3ef" ${st('#4a9fd0',1.600)}/>
    <path d="M48 42a14 7 0 0 1 28 0z" fill="#cbbfff" ${st('#9d8fe0',1.600)}/>
    ${rdCloud(2, 44, .9)}${rdCloud(105, 44, .9)}`},
  dropchime:{room:'bed',name:'雨滴風鈴',price:15,ser:'rainday',vb:[50,78],w:14,wall:1,svg:()=>`
    <path d="M25 7V0" ${st('#9a6431',1.600)} fill="none"/>
    <path d="M12 12v25M25 12v39M38 12v29" ${st('#cfc3ca',1.200)} fill="none"/>
    <rect x="5" y="6" width="40" height="7" rx="3.500" fill="#c98f56" ${st('#9a6431',1.800)}/>
    ${rdDrop(12, 44, 1, '#8fd3ef', '#4a9fd0')}${rdDrop(25, 58, 1.1, '#cbbfff', '#9d8fe0')}${rdDrop(38, 48, 1, '#8fd3ef', '#4a9fd0')}`},
  puddlecushion:{room:'bath',name:'小水坑坐墊',price:15,ser:'rainday',vb:[80,40],w:22,seats:[[.5,.42]],svg:()=>`
    <path d="M8 22c-4-8 6-14 18-14 6-4 18-4 24 0 12-1 24 4 22 12 4 6-4 14-18 13-8 4-22 4-30 0-12 1-20-4-16-11z" fill="#8fd3ef" ${st('#4a9fd0',2.200)}/>
    <ellipse cx="40" cy="21" rx="17" ry="5.500" fill="none" ${st('#cdeeff',1.800)}/>
    <ellipse cx="40" cy="21" rx="8" ry="2.600" fill="none" ${st('#cdeeff',1.600)}/>
    <path d="M17 14c3-2 6-3 10-3" ${st('#fff',2)} fill="none" opacity=".8"/>`},
  // ---------- 湊齊下雨天系列才送 ----------
  rainbowbench:{room:'living',name:'彩虹長椅',gift:1,vb:[110,82],w:36,seats:[[.33,.62],[.67,.62]],svg:()=>`
    <path d="M8 54a47 46 0 0 1 94 0h-8a39 38 0 0 0-78 0z" fill="#ff9cc8" ${st('#e0609d',1.800)}/>
    <path d="M16 54a39 38 0 0 1 78 0h-8a31 30 0 0 0-62 0z" fill="#ffd66b" ${st('#d99a1c',1.600)}/>
    <path d="M24 54a31 30 0 0 1 62 0h-8a23 22 0 0 0-46 0z" fill="#b8e986" ${st('#78b84a',1.600)}/>
    <path d="M32 54a23 22 0 0 1 46 0h-8a15 14 0 0 0-30 0z" fill="#8fd3ef" ${st('#4a9fd0',1.600)}/>
    <rect x="18" y="58" width="6" height="22" rx="2.500" fill="#c98f56" ${st('#9a6431',1.600)}/><rect x="86" y="58" width="6" height="22" rx="2.500" fill="#c98f56" ${st('#9a6431',1.600)}/>
    <rect x="8" y="50" width="94" height="10" rx="5" fill="#f2b880" ${st('#b9773f',2.200)}/>
    <path d="M14 53h82" ${st('#fff',1.800)} fill="none" opacity=".7"/>
    ${rdCloud(0, 52, 1)}${rdCloud(92, 52, 1)}`},
});
/* ================= 陽台的家具（2026-12-03，3 件，跟著陽台 js/balcony.js 一起加） =================
   盆栽架、小花盆可以「種」在陽台（家具擺哪一間都可以，只是放在陽台那一格）；看星星躺椅給晚上在陽台看星星的娃娃坐。
   線條粗細、配色照下雨天那一批。 */
const blPot = (x, y, c, d, leaf) => `<path d="M${x - 7} ${y - 12}h14l-2.400 12h-9.200z" fill="${c}" ${st(d, 1.6)}/><rect x="${x - 8}" y="${y - 14}" width="16" height="4" rx="1.600" fill="${c}" ${st(d, 1.600)}/>${leaf}`;
const blLeaf = (x, y) => `<path d="M${x} ${y}c-6-2-9-8-7-13 5 1 7 7 7 13zM${x} ${y}c6-2 9-8 7-13-5 1-7 7-7 13zM${x} ${y}c-1.600-6-.600-12 0-16 1.600 4 2 10 0 16z" fill="#8fd16a" ${st('#5ea33c', 1.4)}/>`;
const blFlower = (x, y, c) => `<path d="M${x} ${y + 9}v-8" ${st('#5ea33c', 1.6)} fill="none"/><circle cx="${x}" cy="${y}" r="3.600" fill="${c}" ${st('#e0609d', 1.2)}/><circle cx="${x}" cy="${y}" r="1.300" fill="#ffd66b"/>`;
Object.assign(FURN, {
  potrack:{room:'balcony',name:'盆栽架',price:20,vb:[70,92],w:19,svg:()=>`
    <rect x="7.500" y="44" width="5.400" height="46" rx="2.400" fill="#9a6431"/><rect x="57" y="44" width="5.400" height="46" rx="2.400" fill="#9a6431"/>
    <rect x="5" y="40" width="60" height="5" rx="2" fill="#e2b98e" ${st('#9a6431',1.800)}/>
    <rect x="5" y="76" width="60" height="5" rx="2" fill="#e2b98e" ${st('#9a6431',1.800)}/>
    ${blPot(19, 40, '#ff9e7a', '#d9673f', blLeaf(19, 26))}${blPot(36, 40, '#8fd3ef', '#4a9fd0', blFlower(32, 16, '#ff9cc8') + blFlower(40, 19, '#fff'))}${blPot(52, 40, '#ffd66b', '#d99a1c', blLeaf(52, 26))}
    ${blPot(24, 76, '#fff6ea', '#e0a85a', blLeaf(24, 62))}${blPot(46, 76, '#ff9cc8', '#e0609d', blFlower(42, 53, '#ffd66b') + blFlower(50, 55, '#ff9cc8'))}`},
  flowerpot:{room:'balcony',name:'小花盆',price:10,vb:[40,52],w:10,svg:()=>`
    ${blFlower(13, 14, '#ff9cc8')}${blFlower(27, 12, '#ffd66b')}${blFlower(20, 8, '#fff')}
    <path d="M7 30h26l-3.500 20h-19z" fill="#ff9e7a" ${st('#d9673f',2)}/><rect x="5" y="27" width="30" height="6" rx="2.500" fill="#ffb898" ${st('#d9673f',2)}/>`},
  lounger:{room:'balcony',name:'看星星躺椅',price:25,vb:[112,58],w:34,seats:[[.46,.5]],svg:()=>`
    <path d="M19 36h6l-8 21h-6zM89 36h6l8 21h-6zM55 36h6v21h-6z" fill="#9a6431"/>
    <rect x="4" y="4" width="13" height="38" rx="6" transform="rotate(-32 10 23)" fill="#8fd3ef" ${st('#4a9fd0',2)}/>
    <rect x="16" y="28" width="90" height="10" rx="5" fill="#8fd3ef" ${st('#4a9fd0',2)}/>
    <path d="M34 29v8M52 29v8M70 29v8M88 29v8" ${st('#fff',2.400)} fill="none"/>
    <path d="M100 20l1.600 3.400 3.600.4-2.700 2.400.8 3.600-3.300-1.900-3.300 1.900.8-3.600-2.700-2.400 3.600-.4z" fill="#ffd66b" ${st('#d99a1c',1.200)}/>`},
});
/* ================= 書房的家具（2026-12-03，4 件，跟著書房 js/study.js 一起加） =================
   史努比在書房寫小說：高書架、寫作書桌（上面一台打字機）、讀書燈（會亮）、讀書椅（可以坐）。配色照下雨天那一批。 */
const sdBooks = (x, y, n, h) => Array.from({length: n}, (_, i) => { const c = [['#ff9cc8', '#e0609d'], ['#8fd3ef', '#4a9fd0'], ['#ffd66b', '#d99a1c'], ['#a8e0a0', '#5ea33c'], ['#fff6ea', '#e0a85a']][(i * 3 + n) % 5], hh = h - (i * 7 % 3) * 2; return `<rect x="${x + i * 6.400}" y="${y - hh}" width="5.400" height="${hh}" rx="1" fill="${c[0]}" ${st(c[1], 1.3)}/>`; }).join('');
Object.assign(FURN, {
  tallshelf:{room:'study',name:'高書架',price:30,vb:[64,104],w:18,svg:()=>`
    <rect x="4" y="4" width="56" height="98" rx="3" fill="#c98f56" ${st('#9a6431',2.200)}/>
    <rect x="9" y="9" width="46" height="88" rx="1.600" fill="#8a5a3c"/>
    <path d="M9 32h46M9 56h46M9 80h46" ${st('#9a6431',3)} fill="none"/>
    ${sdBooks(11, 31, 6, 18)}${sdBooks(14, 55, 5, 19)}${sdBooks(11, 79, 4, 17)}
    <circle cx="47" cy="72" r="6" fill="#8fd3ef" ${st('#4a9fd0',1.400)}/><path d="M42 72h10M47 67c-2 3-2 7 0 10" ${st('#4a9fd0',1)} fill="none"/>`},
  studydesk:{room:'study',name:'寫作書桌',price:30,vb:[104,72],w:30,svg:()=>`
    <rect x="9" y="38" width="6" height="33" rx="2.400" fill="#9a6431"/><rect x="89" y="38" width="6" height="33" rx="2.400" fill="#9a6431"/>
    <rect x="62" y="40" width="28" height="24" rx="2" fill="#e2b98e" ${st('#9a6431',1.800)}/><path d="M62 52h28" ${st('#9a6431',1.400)}/><circle cx="76" cy="46" r="1.400" fill="#9a6431"/><circle cx="76" cy="58" r="1.400" fill="#9a6431"/>
    <rect x="4" y="32" width="96" height="8" rx="3" fill="#c98f56" ${st('#9a6431',2)}/>
    <rect x="22" y="18" width="36" height="14" rx="3" fill="#3f4a5a" ${st('#23264a',1.800)}/>
    <rect x="28" y="4" width="24" height="16" rx="1" fill="#fff" ${st('#cfc3ca',1.400)}/><path d="M32 9h14M32 13h10" ${st('#9a8f96',1.200)} fill="none"/>
    <path d="M26 24h28M26 28h28" ${st('#cfd6e6',1.800)} stroke-dasharray="2.400 2" fill="none"/>
    <path d="M80 32l3-10 4 2-4 9" fill="#ffd66b" ${st('#d99a1c',1.400)}/>`},
  readlamp:{room:'study',name:'讀書燈',price:15,vb:[44,80],w:11,glow:[.5,.22],svg:()=>`
    <ellipse cx="22" cy="76" rx="12" ry="3.600" fill="#c98f56" ${st('#9a6431',1.800)}/>
    <rect x="19" y="30" width="6" height="45" rx="3" fill="#9a6431"/>
    <path d="M8 30L14 8h16l6 22z" fill="#a8e0a0" ${st('#5ea33c',2)}/><path d="M12 22h20" ${st('#fff',1.600)} opacity=".7"/>
    <ellipse cx="22" cy="31" rx="7" ry="2" fill="#fff3b0"/>`},
  readchair:{room:'study',name:'讀書椅',price:25,vb:[76,72],w:22,seats:[[.5,.48]],svg:()=>`
    <rect x="11.500" y="58" width="5.400" height="13" rx="2.400" fill="#9a6431"/><rect x="59" y="58" width="5.400" height="13" rx="2.400" fill="#9a6431"/>
    <rect x="12" y="6" width="52" height="40" rx="14" fill="#ff9e7a" ${st('#d9673f',2.200)}/>
    <rect x="4" y="28" width="16" height="32" rx="7" fill="#ffb898" ${st('#d9673f',2)}/><rect x="56" y="28" width="16" height="32" rx="7" fill="#ffb898" ${st('#d9673f',2)}/>
    <rect x="16" y="36" width="44" height="24" rx="8" fill="#ffb898" ${st('#d9673f',2)}/>
    <path d="M38 12v22" ${st('#d9673f',1.400)} opacity=".6"/>`},
});
/* ================= FUR-06 咖啡館系列（2026-12-03，6 件＋湊齊送的招牌，放廚房那一格） =================
   提案在 DEVELOPMENT_PROGRESS_A.mdFUR-06 那一段。價錢照提案；不進扭蛋、不分級；Claude 照下雨天那一批的線條和配色畫。
   提案原本湊齊送咖啡色磚牆壁紙，壁紙要動 WALLS 和紙雕花紋，先改送一塊「咖啡館招牌」（掛牆）。 */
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
  rainday:{name:'下雨天系列', ids:['umbrellalamp','bootstool','raincoatrack','rainbowrug','dropchime','puddlecushion'], gift:{kind:'furn', id:'rainbowbench', name:'彩虹長椅'}},
});
Object.keys(FURN).forEach(id => { const f = FURN[id]; if (!f.season){ const l = ROOM_FURN[f.room] = ROOM_FURN[f.room] || []; if (!l.includes(id)) l.push(id); } });
