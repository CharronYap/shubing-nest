/* ================= 陪伴解鎖的專屬家具（2026-12-18，NEST_V 1203-114） =================
   企劃（FUR-01 那時記下來的）：「專屬家具可以探索陪伴解鎖」。12/18 使用者說做出來，條件、天數、名字交給 Claude。
   - 九隻娃娃各一件跟個性有關的小家具，跟原本的專屬家具（吊床、懶骨頭……荷葉小池）不同件，也不算進那個系列：
       薯餅（愛發呆）樹葉小毯、蛋黃哥（懶）勿擾掛牌、皮蛋（愛藏東西）藏寶盒、彈跳豬（脾氣大）出氣沙包、貓咪老師（貪吃）午睡坐墊、
       龍龍（調皮）塗鴉畫架、史努比（愛演）戲服架、火腿（萬事通）地球儀、鴨比（慢半拍）蝸牛時鐘。
   - 條件：那隻娃娃來到小窩滿 BUDDY_DAYS（14）天，而且現在還在小窩（DOLL_N > 0）。
     天數照相簿記的「哪一天來到小窩」（S.album.met）算到今天，是日曆上的天數，中間沒打開小窩也照算，不用每天登入、斷了也不歸零。
     舊存檔的 met 本來就有（js/album.js 補過），所以已經陪伴很久的，第一次打開這一版就拿到。
   - 拿到：家具放進收納架（FURN_OWN），跳一張卡（一次拿到好幾件時放在同一張），記在 S.album.bud = {娃娃: 拿到的時間}。
     娃娃機夾不到、小店不賣（gift: 1），所以不用定價錢；送出去的娃娃回來也不會再送一次（看 bud 或已經擁有）。
     兩台合併：家具數量取大的（js/account.js 原本就這樣），bud 沒合併也沒關係，已經有那件就只補記、不再跳卡。
   - 收藏頁（js/furnbook.js）來源寫「陪伴」，怎麼拿寫「○○來到小窩滿 14 天」和現在幾天（js/room.js 的 trayHow）。
   - 畫法照書房、雪地那幾批：每一塊自己的填色＋st() 描邊，紙雕自動轉（這個檔排在 'paper' 前面）。
   - 不加最上層欄位、不改規則（房間物品的內容規則不檢查家具 id）。 */
const BUDDY_DAYS = 14;
const BUDDY = {sloth: 'leafrug', egg: 'dndsign', dog: 'treasurebox', moodeng: 'bopbag', nyanko: 'napcushion', dino: 'doodleeasel', snoopy: 'costumerack', piggy: 'deskglobe', platy: 'snailclock'};
// 拿到時卡片上的那一句（照個性）
const BUDDY_LINE = {
  sloth: '薯餅發呆的時候想到你，把最喜歡的那片葉子送你。',
  egg: '蛋黃哥說：「掛上去，就沒人吵了。」',
  dog: '皮蛋把藏寶盒拖過來，裡面的東西不准拿走。',
  moodeng: '彈跳豬說：「生氣的時候打這個，不要打我。」',
  nyanko: '貓咪老師說坐墊是借你的，午睡要記得還。',
  dino: '龍龍畫了一整張，說這是你。',
  snoopy: '史努比說下一齣戲要你來演主角。',
  piggy: '火腿：「想知道哪裡在哪裡，問它，不要一直問我。」',
  platy: '鴨比慢慢地把時鐘搬過來，搬了好久。',
};
const BD = {   // 顏色：[填色, 線]
  pk: ['#ff9cc8', '#e0609d'], bl: ['#8fd3ef', '#4a9fd0'], yl: ['#ffd66b', '#d99a1c'], gr: ['#a8e0a0', '#5ea33c'], wd: ['#c98f56', '#9a6431'],
  cr: ['#fff6ea', '#e0a85a'], or: ['#ff9e7a', '#d9673f'], rd: ['#ff6b8a', '#d94a6a'], ink: '#6b2d4a',
};
const bdF = (c, w = 2) => `fill="${c[0]}" ${st(c[1], w)}`;
Object.assign(FURN, {
  leafrug:{room:'bed',name:'薯餅的樹葉小毯',buddy:'sloth',gift:1,vb:[116,46],w:38,floor:1,svg:()=>`
    <path d="M10 25L3 32" ${st(BD.gr[1], 2.600)} fill="none"/>
    <path d="M10 25C26 6 72 2 108 21C76 42 28 44 10 25z" ${bdF(BD.gr, 2.200)}/>
    <path d="M14 25Q58 20 102 21" ${st(BD.gr[1], 1.600)} fill="none"/>
    <path d="M32 24l10-11M32 24l10 11M54 22l11-12M54 22l11 12M76 21l9-9M76 21l9 10" ${st(BD.gr[1], 1.200)} fill="none" opacity=".8"/>
    <circle cx="88" cy="29" r="2.600" ${bdF(BD.bl, 1)}/><circle cx="24" cy="19" r="1.600" ${bdF(BD.bl, .8)}/>`},
  dndsign:{room:'bed',name:'蛋黃哥的勿擾掛牌',buddy:'egg',gift:1,vb:[58,62],w:14,wall:1,svg:()=>`
    <path d="M29 5L11 22M29 5l18 17" ${st('#9a8f96', 1.400)} fill="none"/>
    <circle cx="29" cy="5" r="2.600" ${bdF(BD.yl, 1.200)}/>
    <rect x="6" y="21" width="46" height="35" rx="10" ${bdF(BD.yl, 2.200)}/>
    <path d="M15 37q4.500 3.400 9 0M34 37q4.500 3.400 9 0" ${st(BD.ink, 1.800)} fill="none"/>
    <ellipse cx="14" cy="43" rx="3.200" ry="1.900" fill="#ffb7c6"/><ellipse cx="44" cy="43" rx="3.200" ry="1.900" fill="#ffb7c6"/>
    <path d="M26 46q3.200-1.600 6.400 0" ${st(BD.ink, 1.400)} fill="none"/>
    <path d="M41 26h6l-6 6h6M48 12h4.400l-4.400 4.400h4.400" ${st(BD.bl[1], 1.600)} fill="none"/>`},
  treasurebox:{room:'living',name:'皮蛋的藏寶盒',buddy:'dog',gift:1,vb:[72,56],w:19,svg:()=>`
    <path d="M9 24L15 6h44l5 18z" ${bdF(['#e2b98e', BD.wd[1]], 2)}/>
    <circle cx="15" cy="13" r="3.200" ${bdF(BD.cr, 1.300)}/><circle cx="15" cy="20" r="3.200" ${bdF(BD.cr, 1.300)}/>
    <circle cx="35" cy="13" r="3.200" ${bdF(BD.cr, 1.300)}/><circle cx="35" cy="20" r="3.200" ${bdF(BD.cr, 1.300)}/>
    <rect x="15" y="13.600" width="20" height="5.800" rx="2.400" fill="${BD.cr[0]}"/>
    <circle cx="48" cy="18" r="8" ${bdF(BD.pk, 1.800)}/><path d="M41 16q7 4.500 14 0" ${st('#fff', 1.600)} fill="none"/>
    <rect x="6" y="24" width="60" height="28" rx="4" ${bdF(BD.wd, 2.200)}/>
    <path d="M6 32h60" ${st(BD.wd[1], 1.600)} fill="none"/>
    <rect x="32" y="28" width="8" height="9" rx="2" ${bdF(BD.yl, 1.400)}/>
    <path d="M55 22v13q0 4 4 4h5v-5.400h-3.400V22z" ${bdF(BD.bl, 1.600)}/>
    <g fill="${BD.wd[1]}" opacity=".55"><ellipse cx="18" cy="44" rx="3" ry="2.400"/><circle cx="14.600" cy="40" r="1.200"/><circle cx="18" cy="38.800" r="1.200"/><circle cx="21.400" cy="40" r="1.200"/></g>`},
  bopbag:{room:'living',name:'彈跳豬的出氣沙包',buddy:'moodeng',gift:1,vb:[54,98],w:14,svg:()=>`
    <ellipse cx="27" cy="89" rx="21" ry="6.500" ${bdF(BD.wd, 2)}/>
    <path d="M27 8c-9.500 0-15 6-15 16v41c0 11 6.500 19 15 19s15-8 15-19V24c0-10-5.500-16-15-16z" ${bdF(BD.pk, 2.200)}/>
    <rect x="17" y="5" width="20" height="9" rx="4.500" ${bdF(BD.cr, 1.600)}/>
    <circle cx="27" cy="42" r="9" ${bdF(BD.cr, 1.600)}/><circle cx="27" cy="42" r="4" fill="${BD.rd[0]}"/>
    <rect x="14" y="62" width="17" height="6.400" rx="3.200" ${bdF(BD.yl, 1.200)} transform="rotate(-20 22.500 65)"/>
    <path d="M44 20l5-3M45 27h6M44 34l5 3" ${st(BD.rd[1], 1.600)} fill="none"/>`},
  napcushion:{room:'living',name:'貓咪老師的午睡坐墊',buddy:'nyanko',gift:1,vb:[86,44],w:23,seats:[[.5,.36]],svg:()=>`
    <circle cx="9" cy="11" r="3.400" ${bdF(BD.yl, 1.200)}/><circle cx="77" cy="11" r="3.400" ${bdF(BD.yl, 1.200)}/>
    <circle cx="9" cy="35" r="3.400" ${bdF(BD.yl, 1.200)}/><circle cx="77" cy="35" r="3.400" ${bdF(BD.yl, 1.200)}/>
    <rect x="7" y="9" width="72" height="28" rx="11" ${bdF(BD.or, 2.200)}/>
    <rect x="15" y="14" width="56" height="18" rx="7.500" fill="#ffc4a8"/>
    <path d="M33 23q8-7 16 0q-8 7-16 0zM49 23l6.500-4.400v8.800z" ${bdF(BD.bl, 1.200)}/>
    <circle cx="37.500" cy="22" r="1" fill="${BD.ink}"/>`},
  doodleeasel:{room:'living',name:'龍龍的塗鴉畫架',buddy:'dino',gift:1,vb:[66,94],w:17,svg:()=>`
    <path d="M33 5L11 90M33 5l22 85M33 30v60" ${st(BD.wd[1], 3.200)} fill="none"/>
    <rect x="10" y="12" width="46" height="50" rx="2" fill="#fff" ${st('#cfc3ca', 1.600)}/>
    <rect x="29" y="8" width="8" height="7" rx="1.600" fill="${BD.wd[1]}"/>
    <circle cx="22" cy="25" r="5" fill="${BD.yl[0]}" ${st(BD.yl[1], 1.600)}/>
    <path d="M22 16v-2.400M30 25h2.400M28.500 18.500l1.600-1.600M15.500 18.500l-1.600-1.600" ${st(BD.yl[1], 1.400)} fill="none"/>
    <path d="M38 22c4-5 11 0 6.500 4.500s-9 1.500-4.500-2.500" ${st(BD.bl[1], 1.700)} fill="none"/>
    <path d="M15 53l6-8 6 8 6-8 6 8 6-8 6 8" ${st(BD.gr[1], 2.200)} fill="none"/>
    <path d="M45 38c-1.600-2.600-5-1.600-4.400 1 .6 2.400 4.400 4.400 4.400 4.400s3.800-2 4.400-4.400c.6-2.600-2.800-3.600-4.400-1z" fill="${BD.pk[0]}" ${st(BD.pk[1], 1.200)}/>
    <rect x="8" y="64" width="50" height="6" rx="2.400" ${bdF(BD.wd, 1.800)}/>
    <rect x="14" y="59.500" width="12" height="4" rx="2" ${bdF(BD.pk, 1)} transform="rotate(-8 20 61.500)"/>
    <rect x="30" y="59.500" width="11" height="4" rx="2" ${bdF(BD.bl, 1)} transform="rotate(6 35.500 61.500)"/>
    <rect x="44" y="59.500" width="9" height="4" rx="2" ${bdF(BD.yl, 1)}/>`},
  costumerack:{room:'bed',name:'史努比的戲服架',buddy:'snoopy',gift:1,vb:[66,100],w:18,svg:()=>`
    <ellipse cx="33" cy="94" rx="18" ry="4.400" ${bdF(BD.wd, 2)}/>
    <rect x="30" y="9" width="6" height="85" rx="3" fill="${BD.wd[1]}"/>
    <path d="M33 22H18v5M33 22h15v5" ${st(BD.wd[1], 2.400)} fill="none"/>
    <circle cx="33" cy="8" r="4.400" ${bdF(BD.yl, 1.400)}/>
    <path d="M44 26h9c5 17 7 36 4 54-8 2.400-15 1-19-1.600 2.600-17 3-35 6-52.400z" ${bdF(BD.rd, 2)}/>
    <path d="M47 26l-3 9M50 26l3 9" ${st(BD.rd[1], 1.400)} fill="none"/>
    <path d="M7 44l3-11 5 6 4-8 4 8 5-6 3 11z" ${bdF(BD.yl, 1.600)}/><rect x="7" y="43" width="24" height="5" rx="1.600" ${bdF(BD.yl, 1.400)}/>
    <circle cx="19" cy="45.500" r="1.400" fill="${BD.rd[0]}"/><path d="M18 27v4" ${st(BD.wd[1], 1.200)} fill="none"/>
    <path d="M21 58q6-5 12 0q6-5 12 0q-1 7.500-6.500 7.500-3.200 0-5.500-3-2.300 3-5.500 3-5.500 0-6.500-7.500z" ${bdF(BD.bl, 1.600)}/>
    <ellipse cx="27.500" cy="60" rx="2.400" ry="1.600" fill="${BD.ink}"/><ellipse cx="38.500" cy="60" rx="2.400" ry="1.600" fill="${BD.ink}"/>`},
  deskglobe:{room:'living',name:'火腿的地球儀',buddy:'piggy',gift:1,vb:[52,86],w:14,svg:()=>`
    <ellipse cx="26" cy="81" rx="15" ry="3.800" ${bdF(BD.wd, 1.800)}/>
    <rect x="23.500" y="56" width="5" height="25" rx="2" fill="${BD.wd[1]}"/>
    <circle cx="26" cy="33" r="19" ${bdF(BD.bl, 2.200)}/>
    <path d="M13 24q5-7 12-4.500t4 9.500-9.500 3.500-6.500-8.500z" ${bdF(BD.gr, 1.400)}/>
    <path d="M31 36q7-2.400 9 4t-4.500 8.500-6.500-4.500 2-8z" ${bdF(BD.gr, 1.400)}/>
    <path d="M20 43q3.400 0 4.400 3t-3.400 3-2-3z" ${bdF(BD.gr, 1.200)}/>
    <path d="M7.500 21A21 21 0 0 0 40 50" ${st(BD.yl[1], 2.800)} fill="none"/>
    <circle cx="9" cy="19" r="2.200" fill="${BD.yl[0]}" ${st(BD.yl[1], 1)}/>
    <path d="M34 24v-8" ${st('#9a8f96', 1.300)} fill="none"/><circle cx="34" cy="15" r="2.600" fill="${BD.rd[0]}" ${st(BD.rd[1], 1)}/>`},
  snailclock:{room:'bath',name:'鴨比的蝸牛時鐘',buddy:'platy',gift:1,vb:[68,54],w:17,wall:1,svg:()=>`
    <path d="M6 45q0-6 8-6h38q9 0 11 6t-6 6.500H12q-6 0-6-6.500z" ${bdF(['#ffe3a3', BD.yl[1]], 2)}/>
    <path d="M51 40l-3-15M57 40l3-15" ${st(BD.yl[1], 1.600)} fill="none"/>
    <circle cx="48" cy="24" r="2.600" fill="${BD.ink}"/><circle cx="60" cy="24" r="2.600" fill="${BD.ink}"/>
    <circle cx="54" cy="41" r="7" ${bdF(['#ffe3a3', BD.yl[1]], 1.800)}/>
    <path d="M51.500 43q2.500 2 5 0" ${st(BD.ink, 1.200)} fill="none"/>
    <circle cx="29" cy="27" r="20" ${bdF(BD.or, 2.200)}/>
    <circle cx="29" cy="27" r="14.500" ${bdF(BD.cr, 1.400)}/>
    <circle cx="29" cy="16" r="1.500" fill="${BD.or[1]}"/><circle cx="40" cy="27" r="1.500" fill="${BD.or[1]}"/><circle cx="29" cy="38" r="1.500" fill="${BD.or[1]}"/><circle cx="18" cy="27" r="1.500" fill="${BD.or[1]}"/>
    <path d="M29 27v-8M29 27l6 3.400" ${st(BD.ink, 2)} fill="none"/><circle cx="29" cy="27" r="2" fill="${BD.or[1]}"/>`},
});
const BUDDY_IDS = Object.values(BUDDY);
// 這件是哪一隻的陪伴家具；不是回 ''
const buddyOf = id => (FURN[id] && FURN[id].buddy) || '';
// 那隻來到小窩幾天了（日曆天數；還沒來回 -1）
function buddyDays(d){
  const m = typeof S !== 'undefined' && S.album && S.album.met && S.album.met[d];
  if (typeof m !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(m)) return -1;
  return Math.max(0, Math.floor((Date.parse(todayStr()) - Date.parse(m)) / 864e5));
}
const buddyRec = () => { const a = S.album || (S.album = {}); if (!a.bud || typeof a.bud !== 'object' || Array.isArray(a.bud)) a.bud = {}; return a.bud; };
// 收藏頁「怎麼拿」：短的、長的
function buddyHow(id){
  const d = buddyOf(id); if (!d) return null;
  const n = DOLL_NAME[d], days = buddyDays(d);
  const now = FURN_OWN[id] ? '' : days < 0 ? `${n}還沒來到小窩。` : !DOLL_N[d] ? `${n}現在不在小窩。` : `${n}來了 ${days} 天，還差 ${Math.max(1, BUDDY_DAYS - days)} 天。`;
  return [`陪伴${n}${BUDDY_DAYS}天`, `${n}來到小窩滿 ${BUDDY_DAYS} 天會送你（從來的那天算，不用每天打開）。${now}`];
}
// 看一次：滿天數的送出去。quiet：只送不跳卡（給測試用）。回傳這次送了哪幾隻的
function buddyCheck(quiet){
  if (typeof VISIT !== 'undefined' && VISIT) return [];
  if (typeof S === 'undefined' || !S.album) return [];
  const rec = buddyRec(), got = [];
  let changed = false;
  DOLLS.forEach(d => {
    const id = BUDDY[d]; if (!id || !FURN[id]) return;
    if (FURN_OWN[id]){ if (!rec[d]){ rec[d] = whenNow(); changed = true; } return; }   // 已經有了（另一台拿過）：只補記
    if (rec[d] || !DOLL_N[d] || buddyDays(d) < BUDDY_DAYS) return;
    FURN_OWN[id] = 1; rec[d] = whenNow(); got.push(d); changed = true;
    if (typeof newFurnAdd === 'function') newFurnAdd(id);
  });
  if (!changed) return got;
  save();
  if (got.length){
    if (typeof renderTray === 'function') try { renderTray(); } catch (e) {}
    if (!quiet) buddyCard(got);
  }
  return got;
}
// 拿到時的卡片：一件寫那一隻的話；一次好幾件（舊存檔第一次打開）放在同一張
function buddyCard(ds){
  const o = document.createElement('div'); o.className = 'over';
  const one = ds.length === 1, d = ds[0];
  const pic = id => `<svg viewBox="0 0 ${FURN[id].vb[0]} ${FURN[id].vb[1]}" style="overflow:visible">${FURN[id].svg()}</svg>`;
  o.innerHTML = one
    ? `<div class="pcard gcard bd-card" role="dialog" aria-label="${DOLL_NAME[d]}送你的">
        <h3>陪伴 ${BUDDY_DAYS} 天的禮物</h3>
        <div class="pic"><span class="bd-f">${pic(BUDDY[d])}</span><span class="gi"><img alt="" src="${SPR[d]}"></span></div>
        <p><b>${furnName(BUDDY[d])}</b></p><p>${BUDDY_LINE[d]}</p><p class="bd-note">放在收納架上了。</p>
        <button class="btn y ok" aria-label="收下">${CKS}</button></div>`
    : `<div class="pcard gcard bd-card" role="dialog" aria-label="陪伴的禮物">
        <h3>陪伴 ${BUDDY_DAYS} 天的禮物</h3>
        <p>這幾隻來到小窩都滿 ${BUDDY_DAYS} 天了，各送你一件自己的小家具。</p>
        <div class="bd-grid">${ds.map(x => `<div class="bd-it"><span class="bd-f">${pic(BUDDY[x])}</span><img alt="" src="${SPR[x]}"><small>${furnName(BUDDY[x])}</small></div>`).join('')}</div>
        <p class="bd-note">都放在收納架上了。家具收藏那一頁看得到是誰送的。</p>
        <button class="btn y ok" aria-label="收下">${CKS}</button></div>`;
  screen.appendChild(o);
  const ok = o.querySelector('.ok'); ok.focus({preventScroll: true});
  ok.onclick = () => o.remove();
}
// 打開時、之後每分鐘看一次（過了午夜也會送）；封面、面板、別的卡開著的時候等一下
let buddyT = 0;
function buddyTick(){
  clearTimeout(buddyT); buddyT = setTimeout(buddyTick, 60000);
  const cv = document.getElementById('cover'), sh = document.getElementById('sheet');
  if (document.hidden || (cv && !cv.hidden) || (sh && !sh.hidden) || (typeof screen !== 'undefined' && screen.querySelector && screen.querySelector('.over')) || document.getElementById('tour')
    || (typeof page !== 'undefined' && page !== 'room')){ buddyT = setTimeout(buddyTick, 5000); return; }
  try { buddyCheck(false); } catch (e) { console.info('[buddy]', e); }
}
addEventListener('load', () => { buddyT = setTimeout(buddyTick, 4000); });
// 卡片的樣式放在這裡（不動 css/style.css，跟別的改版合併時比較不會撞到）
{ const el = document.createElement('style'); el.id = 'bd-css';
  el.textContent = `.bd-card .pic .bd-f{width:112px;height:112px;display:grid;place-items:center}.bd-card .pic .bd-f svg{width:104px;height:104px}
.bd-card .gi img{width:44px;height:44px}.bd-card .bd-note{font-size:12.5px;font-weight:400;opacity:.75}
.bd-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px 8px;width:100%;max-width:300px;margin:4px 0}
.bd-it{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px}
.bd-it .bd-f{width:62px;height:62px;display:grid;place-items:center;border-radius:14px;background:var(--p-paperd,#fff6d8)}.bd-it .bd-f svg{width:52px;height:52px}
.bd-it img{position:absolute;right:2px;top:34px;width:28px;height:28px;object-fit:contain}
.bd-it small{font-size:11px;line-height:1.25;text-align:center;font-weight:700}`;
  document.head.appendChild(el); }
