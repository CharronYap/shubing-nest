/* ================= 冒險限定的家具（1203-124，2026-12-20） =================
   毛線森林裡找得到「樹墩小桌」；贏了泥巴村的道館送「水牛泡澡桶」（都在 js/mon/story2.js 的 ST.furn，1203-170 起；以前那一版冒險拿過的照樣留著，不會再給一次）。gift:1：小店不賣、扭蛋夾不到；adv 是還沒拿到時寫的「怎麼拿」（js/room.js 的 trayHow）。
   畫法照 js/furn4.js：自己畫的 SVG、每一塊有自己的填色，紙雕的家由 js/paper.js 自動轉。
   1203-172 多四件：珍奶凳（幫賣泡泡茶的家找回珍珠，story7.js）、兔子奶奶的餅乾盒（別針別滿一個禮拜，pins.js）、補好的小棉被（九格都補好，picnic.js）、浴缸號二號（出航回來，story4.js）。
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
  // 珍奶凳：一杯睡著的珍珠奶茶，杯蓋是坐墊
  bobastool:{room:'living',name:'珍奶凳',gift:1,adv:'出門冒險，幫賣泡泡茶的家找回珍珠會送你',vb:[60,78],w:15,seats:[[.45,.17]],svg:()=>`
    <path d="M42 17L47.500 2.400c.400-1.100 1.500-1.600 2.600-1.200l3 1.100c1.100.400 1.700 1.500 1.300 2.600L48.600 20z" fill="#ffffff" ${st('#d9708f',1.800)}/>
    <path d="M47 5.600l6.400 2.400M45 11l6.400 2.400" ${st('#ff8fae',2.400)} fill="none"/>
    <path d="M7 19h40l-4.800 50c-.300 3-2 4.600-5 4.600H16.800c-3 0-4.700-1.600-5-4.600z" fill="#fff3e2" ${st('#a9744a',2)}/>
    <path d="M9.400 33h35.200l-3.400 35c-.300 2.600-1.800 3.600-4.400 3.600H17.200c-2.600 0-4.100-1-4.400-3.600z" fill="#dfb083"/>
    <path d="M9.400 33q4.400 3.400 8.800 0t8.800 0t8.800 0t8.800 0" fill="#fff3e2"/>
    <circle cx="17.400" cy="66.600" r="3.600" fill="#3c2a26"/><circle cx="25" cy="68" r="3.600" fill="#3c2a26"/><circle cx="32.600" cy="67.400" r="3.600" fill="#3c2a26"/><circle cx="38" cy="63" r="3.400" fill="#3c2a26"/><circle cx="21" cy="60.400" r="3.400" fill="#3c2a26"/><circle cx="29" cy="61" r="3.400" fill="#3c2a26"/>
    <circle cx="16.400" cy="65.400" r="1" fill="#ffffff"/><circle cx="24" cy="66.800" r="1" fill="#ffffff"/><circle cx="31.600" cy="66.200" r="1" fill="#ffffff"/><circle cx="37" cy="61.800" r="1" fill="#ffffff"/>
    <path d="M17.400 45q2.400 2 4.800 0M31.800 45q2.400 2 4.800 0M25 49q2 1.600 4 0" ${st('#6b4630',1.700)} fill="none"/>
    <ellipse cx="15.600" cy="49.400" rx="2.600" ry="1.600" fill="#ffb3c4"/><ellipse cx="38.400" cy="49.400" rx="2.600" ry="1.600" fill="#ffb3c4"/>
    <path d="M4.600 17.400c0 4.600 10 8 22.400 8s22.400-3.400 22.400-8v-2.800c0-4.600-10-8-22.400-8s-22.400 3.400-22.400 8z" fill="#ffb3c8" ${st('#d9708f',2)}/>
    <ellipse cx="27" cy="14.400" rx="17" ry="5" fill="#ffe3ec" ${st('#e79ab2',1.200)}/>`},
  // 兔子奶奶的餅乾盒：蓋子掀開，裡面是針線和別針
  sewtin:{room:'bed',name:'兔子奶奶的餅乾盒',gift:1,adv:'出門冒險，別針別滿一個禮拜，兔子奶奶會送你',vb:[76,54],w:16,svg:()=>`
    <ellipse cx="57" cy="27" rx="16" ry="18" fill="#f6c65c" ${st('#b9822a',2)}/>
    <ellipse cx="57" cy="27" rx="11.600" ry="13.400" fill="#fff6e2" ${st('#dca94a',1.200)}/>
    <circle cx="53.600" cy="22.600" r="4.600" fill="#e3b072" ${st('#a9713c',1.200)}/><circle cx="60.600" cy="30" r="4.600" fill="#c98d5a" ${st('#8a5a33',1.200)}/><circle cx="53" cy="33.600" r="3.200" fill="#f0c890" ${st('#a9713c',1.100)}/>
    <circle cx="52.400" cy="21.800" r=".900" fill="#7a4a2a"/><circle cx="55" cy="23.800" r=".900" fill="#7a4a2a"/>
    <path d="M6 30v14c0 4.400 9.400 7.600 21 7.600S48 48.400 48 44V30z" fill="#f6c65c" ${st('#b9822a',2)}/>
    <path d="M6 37.500c0 4.400 9.400 7.600 21 7.600s21-3.200 21-7.600" ${st('#fff6e2',2.200)} fill="none"/>
    <ellipse cx="27" cy="30" rx="21" ry="7.600" fill="#8a5a33" ${st('#b9822a',2)}/>
    <ellipse cx="17" cy="27.600" rx="6.400" ry="5" fill="#ff9db6" ${st('#d9708f',1.400)}/><path d="M12 26q5-3 10 0M11.800 29q5-2.600 10.400 0" ${st('#ffffff',1.100)} fill="none"/>
    <ellipse cx="36.600" cy="28.600" rx="6" ry="4.600" fill="#8fc6f0" ${st('#5f97c6',1.400)}/><path d="M32 27.400q4.600-2.600 9.200 0M31.800 30q4.800-2.200 9.600 0" ${st('#ffffff',1.100)} fill="none"/>
    <path d="M26 31L21.600 13.600" ${st('#a59eb4',1.800)} fill="none"/><path d="M21.600 13.600q-7-1-8 5t4 7" ${st('#ff6a8a',1.400)} fill="none"/>
    <rect x="24.600" y="22" width="6.800" height="6.800" rx="2" fill="#ffe06a" ${st('#b9822a',1.200)}/><path d="M26.400 25.400q.800.800 1.600 0M28.600 25.400q.800.800 1.600 0" ${st('#6b4630',.900)} fill="none"/>`},
  // 補好的小棉被：九格，每一格是一隻娃娃補的
  picnicquilt:{room:'living',name:'補好的小棉被',gift:1,adv:'出門冒險，野餐的時候把九格都補好會送你',vb:[124,48],w:46,floor:1,svg:()=>{
    const C=['#ffd66b','#9fd0f5','#ffb3cc','#bfe6b0','#fff3e2','#f7b88a','#cdb4ee','#ff9db0','#a8dcd0'],q=(r,c)=>{const X=(u,v)=>(16+92*u+(u-.5)*24*v).toFixed(1),Y=v=>(4+39*v).toFixed(1),[a,b,d,e]=[c/3,(c+1)/3,r/3,(r+1)/3];return `<path d="M${X(a,d)} ${Y(d)}L${X(b,d)} ${Y(d)}L${X(b,e)} ${Y(e)}L${X(a,e)} ${Y(e)}z" fill="${C[r*3+c]}" ${st('#c9a27a',1.200)}/>`;};
    return `<path d="M13 2.500h98q3 0 4 3l7.600 37q.600 3.500-3 3.500H4.400q-3.600 0-3-3.500L9 5.500q1-3 4-3z" fill="#fffaf0" ${st('#c9a27a',1.800)}/>`+[0,1,2].map(r=>[0,1,2].map(c=>q(r,c)).join('')).join('')+`<path d="M30 10q3 2 6 0M58 10.500l2.600 2 2.600-2M88 9l3 3M91 9l-3 3M26 24a3 2 0 1 0 6 0a3 2 0 1 0-6 0M60 21v5M57.600 23.500h5M90 24q3-3.400 6 0t6 0M21 37l3-2.600 3 2.600M58 37q3.600-4 7.200 0q-3.600 3-7.200 0M98 35.600h7M98 38.400h7" ${st('#ffffff',1.600)} fill="none"/>`;}},
  // 浴缸號二號：史努比那艘船的救生艇，一次都沒有用到
  tubboat:{room:'bath',name:'浴缸號二號',gift:1,adv:'出門冒險，坐浴缸號出過海，船長會送你',vb:[104,100],w:32,seats:[[.36,.62]],svg:()=>`
    <path d="M66 66V8" ${st('#a9744a',3.600)} fill="none"/>
    <path d="M69 11q24 8 27 34q-13-4-27-1z" fill="#fff6e2" ${st('#c9a27a',1.800)}/><path d="M75 18q12 7 15 21" ${st('#9fd0f5',2)} fill="none"/>
    <path d="M63 16q-15 9-18 28q9-3 18-1z" fill="#ffd9e4" ${st('#d9708f',1.600)}/>
    <path d="M66 8q7-4 12 0q-5 3-12 3z" fill="#ff8fae" ${st('#d9708f',1.200)}/>
    <path d="M9 56h86q-1 26-15 32H26Q11 82 9 56z" fill="#ffffff" ${st('#8fa4c0',2.200)}/>
    <path d="M17 72q36 7 70 0" ${st('#dfe8f4',2.600)} fill="none"/>
    <rect x="4" y="50" width="96" height="9" rx="4.500" fill="#eef4fb" ${st('#8fa4c0',2)}/>
    <path d="M26 88l-5 8M78 88l5 8" ${st('#e0a93a',4)} fill="none"/>
    <path d="M88 50v-9q0-5 5-5h3" ${st('#e0a93a',3.400)} fill="none"/>
    <circle cx="20" cy="47.600" r="3.600" fill="#ffffff" ${st('#9fc8e6',1.200)}/><circle cx="26.600" cy="45.800" r="2.600" fill="#ffffff" ${st('#9fc8e6',1.100)}/><circle cx="80" cy="47.400" r="3" fill="#ffffff" ${st('#9fc8e6',1.100)}/>
    <circle cx="34" cy="74" r="6" fill="#ffd66b" ${st('#b9822a',1.600)}/><path d="M34 70.600v6.800M30.800 75q3.200 4 6.400 0M32 72.200h4" ${st('#7a5520',1.300)} fill="none"/>`},
});
