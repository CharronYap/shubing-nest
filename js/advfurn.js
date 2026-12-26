/* ================= 冒險限定的家具（1203-124，2026-12-20） =================
   毛線森林裡找得到「樹墩小桌」；贏了泥巴村的道館送「水牛泡澡桶」（都在 js/mon/story2.js 的 ST.furn，1203-167 起；以前那一版冒險拿過的照樣留著，不會再給一次）。gift:1：小店不賣、扭蛋夾不到；adv 是還沒拿到時寫的「怎麼拿」（js/room.js 的 trayHow）。
   畫法照 js/furn4.js：自己畫的 SVG、每一塊有自己的填色，紙雕的家由 js/paper.js 自動轉。
   index.html 的 NEST_JS 排在 furn4 後面、main 前面（main 一載入就會畫房間）。 */
Object.assign(FURN, {
  stumptable:{room:'living',name:'樹墩小桌',gift:1,adv:'出門冒險，在毛線森林裡找得到',vb:[84,64],w:22,svg:()=>`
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
  // 水牛泡澡桶（1203-130）：木頭澡盆，盆邊趴著一隻小水牛，水面有泡泡和一片荷葉。鼻子、牛角、泡泡用白和灰，js/paper.js 轉紙雕時才不會變成水藍色
  mudtub:{room:'bath',name:'水牛泡澡桶',gift:1,adv:'出門冒險，贏了泥巴村的道館會送你',vb:[90,64],w:30,seats:[[.42,.42]],svg:()=>`
    <path d="M8 28h74l-5 29.400c-.700 3.600-2.800 4.600-6 4.600H19c-3.200 0-5.300-1-6-4.600z" fill="#c08a58" ${st('#8a5a33',2)}/>
    <path d="M24 33v28M38 34v28M52 34v28M66 33v28" ${st('#9a6a40',1.400)} fill="none"/>
    <path d="M10.400 40.500h69.200M12.300 52h65.400" ${st('#7d8a96',2.600)} fill="none"/>
    <ellipse cx="45" cy="28" rx="38" ry="8" fill="#d9a86a" ${st('#8a5a33',2)}/>
    <ellipse cx="45" cy="28.400" rx="33" ry="5.400" fill="#a8dcf6" ${st('#6cb8e6',1.200)}/>
    <ellipse cx="34" cy="29.400" rx="6.400" ry="2" fill="#7fbf72" ${st('#5f9f5a',1)}/>
    <path d="M33 29.200q-1.400-3.400 1-4.600q2.400 1.200 1 4.600z" fill="#f49ab8" ${st('#d9708f',.900)}/>
    <circle cx="24" cy="26.600" r="2.600" fill="#ffffff" ${st('#8fcbe8',1)}/><circle cx="29.600" cy="24.200" r="1.700" fill="#ffffff" ${st('#8fcbe8',.900)}/><circle cx="49" cy="25.400" r="2.200" fill="#ffffff" ${st('#8fcbe8',1)}/>
    <path d="M59.400 18.400q-5.400-1.600-4.400-8.400q2.600 4.400 7.400 5.400z" fill="#ffffff" ${st('#b9a98a',1.200)}/>
    <path d="M72.600 18.400q5.400-1.600 4.400-8.400q-2.600 4.400-7.400 5.400z" fill="#ffffff" ${st('#b9a98a',1.200)}/>
    <ellipse cx="66" cy="22" rx="8.400" ry="6.600" fill="#6b7a8c" ${st('#4a5563',1.600)}/>
    <ellipse cx="66" cy="25.600" rx="5.200" ry="3.200" fill="#dcd8d3" ${st('#4a5563',1.200)}/>
    <circle cx="64.200" cy="25.800" r=".800" fill="#4a4850"/><circle cx="67.800" cy="25.800" r=".800" fill="#4a4850"/>
    <path d="M61 20.400q2 1.400 4 0M67 20.400q2 1.400 4 0" ${st('#2b2240',1.300)} fill="none"/>
    <ellipse cx="66" cy="15.400" rx="4.600" ry="1.500" fill="#7fbf72" ${st('#5f9f5a',.900)}/>
    <ellipse cx="58.400" cy="29" rx="2.800" ry="1.700" fill="#6b7a8c" ${st('#4a5563',1.200)}/><ellipse cx="73.600" cy="29" rx="2.800" ry="1.700" fill="#6b7a8c" ${st('#4a5563',1.200)}/>`},
});
