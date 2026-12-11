/* 電視小遊戲（賺幣第二步）：點客廳的電視，或從「現在可以賺幣的事」進來。兩個都是自己畫、自己寫的小遊戲。
   - 接點心：貓咪老師在下面左右移動，接掉下來的點心。漏接不扣分，30 秒一局。
   - 翻牌：12 張牌，八隻娃娃抽六隻各兩張，翻到一樣的就收走，翻完算翻了幾次。
   - 這是誰的（2026-11-27）：中間出現一樣東西，點牠的主人（家裡有的娃娃才會出現），40 秒算送回幾樣。點錯那隻只會搖頭，不扣東西。
     樣式寫在這個檔裡（gm3Css，class 都是 gm3- 開頭），沒有放進 css/style.css。
   - 連星星（2026-11-28）：夜空裡有標了 1、2、3 的星星，照順序點，連成一個形狀（每隻娃娃一個），連完那隻冒出來講一句。
     45 秒算連出幾個。點錯的星星只會晃一下，不扣東西；下一顆一直在閃，不用記。樣式在 gm4Css，class 都是 gm4- 開頭。
   - 快門時間（2026-11-28）：娃娃一隻一隻從畫面左邊或右邊跳過去，快慢和跳多高照個性（ROAM_P），跳進中間的相框時按快門（點畫面、按鈕或空白鍵）。
     照離框中間多遠分成很清楚、還不錯、有點晃到，晃到的照片糊一點。40 秒算拍了幾張，最後排成一條底片。框外按只提示一下，不扣東西。
     每隻經過只有一次機會，張數大家差不多，所以給幣（gameEnd 的 3～5）看「很清楚」有幾張。
     樣式在 gm5Css，class 都是 gm5- 開頭。
   給幣：每天前 3 局照成績給 3～5 枚，之後每一局固定 1 枚，沒有次數上限（js/earn.js 的 earnGameDone）。
   不懲罰、不催人：漏接、翻錯都不扣東西，中途關掉也不會怎樣（只是那一局沒有幣）。 */
const GAME_TV = '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="3" fill="currentColor"/><rect x="5.5" y="8.5" width="10" height="7" rx="1.5" fill="#fff"/><circle cx="18" cy="10" r="1" fill="#fff"/><circle cx="18" cy="13.5" r="1" fill="#fff"/><path d="M9 3l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const GAME_SNACK = [
  '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#e9b872" stroke="#b9823f" stroke-width="2.4"/><circle cx="14" cy="15" r="2.4" fill="#7a4a22"/><circle cx="25" cy="14" r="2" fill="#7a4a22"/><circle cx="23" cy="25" r="2.6" fill="#7a4a22"/><circle cx="13" cy="25" r="1.8" fill="#7a4a22"/></svg>',
  '<svg viewBox="0 0 40 40"><path d="M8 26c0-9 5-15 12-15s12 6 12 15z" fill="#ffd66b" stroke="#d99a1c" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 15c3-5 17-5 20 0-1 3-4 4-6 3-2 2-6 2-8 0-2 1-5 0-6-3z" fill="#8a5a3a" stroke="#6b3f22" stroke-width="2" stroke-linejoin="round"/><rect x="5" y="26" width="30" height="5" rx="2.5" fill="#fff" stroke="#e3cfd8" stroke-width="2"/></svg>',
  '<svg viewBox="0 0 40 40"><path d="M5 14l8 6-8 6zM35 14l-8 6 8 6z" fill="#ffb3d3" stroke="#e0609d" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="20" cy="20" rx="10" ry="8" fill="#ff8fc0" stroke="#e0609d" stroke-width="2.4"/><path d="M15 16c3 2 3 6 0 8M21 15c3 3 3 7 0 10" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>',
];
let gmRaf = 0;
function gameClose(){ cancelAnimationFrame(gmRaf); const o = screen.querySelector('.over.gm'); if (o) o.remove(); }
function gameShell(title, inner){
  gameClose(); $('#sheet').hidden = true;
  const o = document.createElement('div'); o.className = 'over gm';
  o.innerHTML = `<div class="gm-card" role="dialog" aria-label="${title}"><div class="gm-hd"><b>${title}</b><span class="gm-st"></span><button class="gm-x" aria-label="關閉"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 3l8 8M11 3l-8 8"/></svg></button></div>${inner}</div>`;
  screen.appendChild(o);
  o.querySelector('.gm-x').onclick = gameClose;
  return o;
}
// 結束：算幣、問要不要再玩。tier = 這一局的成績換成 3～5
function gameEnd(o, line, tier, again){
  const n = typeof earnGameDone === 'function' ? earnGameDone(tier) : 0;
  const body = o.querySelector('.gm-body');
  body.innerHTML = `<div class="gm-end"><p class="gm-res">${line}</p><p class="gm-coin">${COIN}<b>+${n}</b></p>
    <small>${typeof earnGameNote === 'function' ? earnGameNote() : ''}</small>
    <div class="row"><button class="btn y gm-again">再玩一局</button><button class="btn gm-ok">好了</button></div></div>`;
  body.querySelector('.gm-again').onclick = again;
  body.querySelector('.gm-ok').onclick = gameClose;
}

/* ---------- 接點心 ---------- */
function gameCatch(){
  const SEC = 30;
  const o = gameShell('接點心', `<div class="gm-body"><div class="gc-field" tabindex="0" aria-label="左右移動貓咪老師接點心，可以用方向鍵"><img class="gc-cat" src="${SPR.nyanko}" alt=""></div><p class="gm-tip">手指左右滑，讓貓咪老師接點心。漏接不扣分。</p></div>`);
  const f = o.querySelector('.gc-field'), cat = o.querySelector('.gc-cat'), st = o.querySelector('.gm-st');
  let cx = 50, score = 0, t0 = performance.now(), last = t0, next = 0, over = false;
  const drops = [];
  const move = e => { const r = f.getBoundingClientRect(); cx = Math.max(8, Math.min(92, (e.clientX - r.left) / r.width * 100)); };
  f.addEventListener('pointerdown', e => { move(e); f.setPointerCapture(e.pointerId); });
  f.addEventListener('pointermove', e => { if (e.buttons || e.pointerType !== 'mouse') move(e); else move(e); });
  f.addEventListener('keydown', e => { if (e.key === 'ArrowLeft'){ cx = Math.max(8, cx - 8); e.preventDefault(); } if (e.key === 'ArrowRight'){ cx = Math.min(92, cx + 8); e.preventDefault(); } });
  f.focus({preventScroll: true});
  const tick = now => {
    if (over || !o.isConnected) return;
    const dt = Math.min(50, now - last) / 1000, el = (now - t0) / 1000; last = now;
    cat.style.left = cx + '%';
    if (now >= next && el < SEC - .8){
      const d = document.createElement('span'); d.className = 'gc-d';
      d.innerHTML = GAME_SNACK[Math.floor(Math.random() * GAME_SNACK.length)];
      const it = {x: 8 + Math.random() * 84, y: -8, v: 38 + Math.random() * 22 + el * .9, el: d};
      d.style.left = it.x + '%'; f.appendChild(d); drops.push(it);
      next = now + 520 + Math.random() * 420;
    }
    for (let i = drops.length - 1; i >= 0; i--){
      const it = drops[i]; it.y += it.v * dt; it.el.style.top = it.y + '%';
      if (it.y > 76 && it.y < 92 && Math.abs(it.x - cx) < 13){
        score++; it.el.remove(); drops.splice(i, 1);
        cat.classList.remove('yum'); void cat.offsetWidth; cat.classList.add('yum');
      } else if (it.y > 104){ it.el.remove(); drops.splice(i, 1); }
    }
    st.textContent = `${score} 個・${Math.max(0, Math.ceil(SEC - el))} 秒`;
    if (el >= SEC){
      over = true;
      gameEnd(o, `接到 ${score} 個點心`, score >= 25 ? 5 : score >= 15 ? 4 : 3, gameCatch);
      st.textContent = '';
      return;
    }
    gmRaf = requestAnimationFrame(tick);
  };
  gmRaf = requestAnimationFrame(tick);
}

/* ---------- 翻牌 ---------- */
function gameFlip(){
  const pool = DOLLS.slice();
  for (let i = pool.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const cards = [...pool.slice(0, 6), ...pool.slice(0, 6)];
  for (let i = cards.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
  const o = gameShell('翻牌', `<div class="gm-body"><div class="gf-grid">${cards.map((d, i) => `<button class="gf-c" data-i="${i}" aria-label="第 ${i + 1} 張牌，還沒翻"><span class="bk">${HEART('#ffb3d3', '#fff')}</span><img src="${SPR[d]}" alt=""></button>`).join('')}</div><p class="gm-tip">翻到兩張一樣的就收走。翻錯不扣東西。</p></div>`);
  const st = o.querySelector('.gm-st');
  let open = [], steps = 0, done = 0, lock = false;
  st.textContent = '翻了 0 次';
  o.querySelector('.gf-grid').addEventListener('click', e => {
    const b = e.target.closest('.gf-c'); if (!b || lock || b.classList.contains('on') || b.classList.contains('ok')) return;
    const i = +b.dataset.i;
    b.classList.add('on'); b.setAttribute('aria-label', DOLL_NAME[cards[i]]);
    open.push(b);
    if (open.length < 2) return;
    steps++; st.textContent = `翻了 ${steps} 次`;
    const [a, c] = open; open = [];
    if (cards[+a.dataset.i] === cards[+c.dataset.i]){
      a.classList.add('ok'); c.classList.add('ok'); done++;
      if (done === 6) setTimeout(() => { if (o.isConnected){ st.textContent = ''; gameEnd(o, `翻了 ${steps} 次，全部配對完成`, steps <= 9 ? 5 : steps <= 13 ? 4 : 3, gameFlip); } }, 500);
    } else {
      lock = true;
      setTimeout(() => { [a, c].forEach(x => { x.classList.remove('on'); x.setAttribute('aria-label', `第 ${+x.dataset.i + 1} 張牌，還沒翻`); }); lock = false; }, 750);
    }
  });
}

/* ---------- 這是誰的 ---------- */
// 每隻一樣東西（照個性挑的）。p 是幾塊形狀：[標籤, 屬性, 顏色, 深色]；顏色寫 'none' 的只有線（葉脈、亮光這種）。g 是整個轉一下
const GM3_IT = {
  sloth: {n: '一小朵雲', p: [['path', 'd="M11 29h19a7 7 0 0 0 1.2-13.9A9 9 0 0 0 14 13.6 7.6 7.6 0 0 0 11 29z"', '#ffffff', '#8fc6e6'], ['path', 'd="M15 18c1.5-2 4-3 6.5-2.6"', 'none', '#cdeeff']]},
  egg: {n: '一顆枕頭', p: [['path', 'd="M7 12c9-3.4 17-3.4 26 0 2 5.4 2 10.6 0 16-9 3.4-17 3.4-26 0-2-5.4-2-10.6 0-16z"', '#fff3c4', '#d99a00'], ['circle', 'cx="8" cy="12" r="2.2"', '#ffe58f', '#d99a00'], ['circle', 'cx="32" cy="12" r="2.2"', '#ffe58f', '#d99a00'], ['circle', 'cx="8" cy="28" r="2.2"', '#ffe58f', '#d99a00'], ['circle', 'cx="32" cy="28" r="2.2"', '#ffe58f', '#d99a00']]},
  dog: {n: '一隻拖鞋', g: 'rotate(-18 20 20)', p: [['ellipse', 'cx="20" cy="21" rx="9" ry="14.5"', '#ff9cc8', '#e0609d'], ['path', 'd="M11 15c5-4.4 13-4.4 18 0v6c-5-2.8-13-2.8-18 0z"', '#ffffff', '#e0609d']]},
  moodeng: {n: '一盆水', p: [['path', 'd="M4 18h32l-3.6 11.4a3.4 3.4 0 0 1-3.2 2.4H10.8a3.4 3.4 0 0 1-3.2-2.4z"', '#8fd3ef', '#4a9fd0'], ['ellipse', 'cx="20" cy="18" rx="16" ry="4"', '#cdeeff', '#4a9fd0'], ['path', 'd="M11 6.4c0 2.2-1.8 3.4-1.8 4.8a1.8 1.8 0 0 0 3.6 0c0-1.4-1.8-2.6-1.8-4.8zM20 3c0 2.2-1.8 3.4-1.8 4.8a1.8 1.8 0 0 0 3.6 0c0-1.4-1.8-2.6-1.8-4.8zM29 6.4c0 2.2-1.8 3.4-1.8 4.8a1.8 1.8 0 0 0 3.6 0c0-1.4-1.8-2.6-1.8-4.8z"', '#8fd3ef', '#4a9fd0']]},
  nyanko: {n: '一顆饅頭', p: [['path', 'd="M6 28c0-10.4 6.4-17.4 14-17.4S34 17.6 34 28c0 2-1.6 3.4-3.6 3.4H9.6C7.6 31.4 6 30 6 28z"', '#fff8ee', '#d9b48a'], ['path', 'd="M16 14.6c1.4 2 2.6 2.8 4 2.8s2.6-.8 4-2.8"', 'none', '#d9b48a'], ['circle', 'cx="20" cy="11.4" r="1.7"', '#ff9cc8', '#e0609d']]},
  dino: {n: '一片葉子', p: [['path', 'd="M8 32C8 18 18 8 33 7c1 15-9 25-25 25z"', '#b8e986', '#78b84a'], ['path', 'd="M10 30C16 22 22 16 29 11"', 'none', '#78b84a']]},
  snoopy: {n: '一枝筆', g: 'rotate(-38 20 20)', p: [['rect', 'x="9" y="16" width="20" height="8" rx="1.4"', '#ffd66b', '#d99a1c'], ['path', 'd="M29 16l7.4 4-7.4 4z"', '#f2cf9c', '#b9773f'], ['rect', 'x="3.6" y="16" width="6.4" height="8" rx="2.4"', '#ff9cc8', '#e0609d']]},
  platy: {n: '一條毛巾', g: 'rotate(-12 20 20)', p: [['rect', 'x="6" y="9" width="28" height="22" rx="4"', '#bfe6f5', '#4a9fd0'], ['path', 'd="M6 15h28M6 25h28"', 'none', '#ffffff'], ['rect', 'x="6" y="28" width="28" height="3" rx="1.4"', '#8fd3ef', '#4a9fd0']]},
  piggy: {n: '一枚硬幣', p: [['circle', 'cx="20" cy="20" r="13"', '#ffd66b', '#d99a1c'], ['circle', 'cx="20" cy="20" r="8.4"', '#ffe58f', '#e8b52a'], ['path', 'd="M15 15.4c1.4-1.6 3.2-2.4 5-2.4"', 'none', '#ffffff']]},
};
// 點對了牠說的（兩句輪流）、點錯了牠說的。對話框只有一行，所以每句都短
const GM3_YES = {sloth: ['是我的雲耶，謝謝你。', '雲回來了，太好了。'], egg: ['有枕頭，那我躺了。', '剛好想躺。'], dog: ['汪！我的拖鞋！', '拖鞋！我要藏好！'], moodeng: ['水！！我的！！', '再來一盆！！'],
  nyanko: ['饅頭！本大爺的。', '哼，送得好。'], dino: ['嘿嘿，我的葉子。', '這片要放誰頭上？'], snoopy: ['作家的筆，謝啦。', '靈感回來了。'], piggy: ['收進肚子，謝了。', '一枚，記下來。'], platy: ['我的毛巾，謝謝你。', '剛好要去泡澡。']};
const GM3_NO = {sloth: '這個不是我的耶。', egg: '不是我的，好累。', dog: '汪？不是我的！', moodeng: '不是我的！！', nyanko: '不是本大爺的。', dino: '不是我的啦。', snoopy: '作家不用這個。', piggy: '不是我的，我確定。', platy: '這個……好像是別人的。'};
const GM3_BOX = '<svg viewBox="0 0 40 40"><rect x="7" y="15" width="26" height="19" rx="3" fill="#f2b880" stroke="#b9773f" stroke-width="2.2"/><rect x="5" y="10" width="30" height="7" rx="2.4" fill="#ffd8a8" stroke="#b9773f" stroke-width="2.2"/><path d="M20 10v24" stroke="#e0609d" stroke-width="3.4"/><path d="M20 10c-3-6-9-5-7-1s7 1 7 1c0 0 5 3 7-1s-4-5-7 1" fill="#ff9cc8" stroke="#e0609d" stroke-width="1.8" stroke-linejoin="round"/></svg>';
// 紙片風格（預設）：沒有描邊，每一塊下面墊一塊往下錯開的深色；?look=old 的時候照原本的畫法描邊
function gm3Svg(it){
  const paper = document.documentElement.classList.contains('look-paper');
  const one = ([t, a, c, d]) => c === 'none' ? `<${t} ${a} fill="none" stroke="${d}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
    : paper ? `<${t} ${a} fill="${d}" opacity=".55" transform="translate(0 1.8)"/><${t} ${a} fill="${c}"/>` : `<${t} ${a} fill="${c}" stroke="${d}" stroke-width="2.2" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><g${it.g ? ` transform="${it.g}"` : ''}>${it.p.map(one).join('')}</g></svg>`;
}
function gm3Css(){
  if (document.getElementById('gm3-css')) return;
  const s = document.createElement('style'); s.id = 'gm3-css';
  s.textContent = `
.gm3-field{position:relative;height:min(58dvh,420px);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;background:linear-gradient(var(--p-sky,#e9f6ff),var(--p-wall,#fff6e6) 56%,var(--p-floor,#f6e3ec) 56%);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.gm3-next{position:absolute;top:8px;right:8px;display:flex;align-items:center;gap:3px;padding:3px 6px;border-radius:10px;background:color-mix(in srgb,var(--p-sky,#cdeeff) 30%,var(--p-paper,#fff))}
.gm3-next small{font-size:11px;color:var(--p-ink,var(--soft,#9a8a94));opacity:.75;margin-right:2px}
.gm3-next span{width:22px;height:22px;display:block}
.gm3-next svg,.gm3-plate svg,.gm3-fly svg{width:100%;height:100%;display:block;overflow:visible}
.gm3-ask{flex:none;display:grid;justify-items:center;gap:6px;padding:18px 0 4px}
.gm3-plate{width:32%;aspect-ratio:1;box-sizing:border-box;border-radius:50%;padding:4%;background:color-mix(in srgb,var(--p-sky,#cdeeff) 24%,var(--p-paper,#fff));box-shadow:0 4px 0 var(--p-edge,#ead9e2)}
.gm3-name{margin:0;font-size:15px;font-weight:800;color:var(--p-ink,var(--ink,#5a4650))}
.gm3-dolls{flex:1;display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-end;gap:26px 0;padding:0 2px 8px}
.gm3-d{position:relative;border:0;background:none;padding:0;margin:0;display:grid;justify-items:center;cursor:pointer;color:var(--p-ink,var(--ink,#5a4650));font:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.gm3-d img{width:70%;aspect-ratio:1;object-fit:contain;position:relative;z-index:1;transform-origin:50% 100%;pointer-events:none}
.gm3-sh{position:absolute;left:50%;bottom:20px;width:54%;height:8px;border-radius:50%;background:var(--p-ink,#7a5a6a);opacity:.14;transform:translateX(-50%)}
.gm3-d b{position:relative;z-index:2;margin-top:1px;padding:1px 8px;border-radius:9px;font-size:12px;font-weight:800;white-space:nowrap;background:var(--p-paper,#fff);box-shadow:0 2px 0 var(--p-edge,#ead9e2)}
.gm3-d:focus-visible{outline:3px solid var(--p-sun,#ffd66b);outline-offset:1px;border-radius:12px}
.gm3-d.no{opacity:.55}
.gm3-d.no img{animation:gm3No .4s}
.gm3-d.yes img{animation:gm3Hop .45s ease-out}
.gm3-say{position:absolute;z-index:3;bottom:calc(100% - 4px);left:50%;transform:translateX(-50%);white-space:nowrap;padding:3px 8px;border-radius:10px;font-size:12px;font-weight:800;font-style:normal;line-height:1.3;background:var(--p-paper,#fff);color:var(--p-ink,var(--ink,#5a4650));box-shadow:0 2px 0 var(--p-edge,#ead9e2);pointer-events:none;animation:gm3Say 1.6s forwards}
.gm3-say[data-al=l]{left:0;transform:none}
.gm3-say[data-al=r]{left:auto;right:0;transform:none}
.gm3-fly{position:absolute;z-index:4;pointer-events:none}
.gm3-pop{animation:gm3Pop .3s ease-out}
@keyframes gm3Hop{0%,100%{transform:none}40%{transform:translateY(-16%) scale(1.05,.95)}}
@keyframes gm3No{0%,100%{transform:none}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
@keyframes gm3Say{0%{opacity:0;margin-bottom:-4px}12%,78%{opacity:1;margin-bottom:0}100%{opacity:0}}
@keyframes gm3Pop{0%{transform:scale(.6);opacity:.3}100%{transform:none;opacity:1}}`;
  document.head.appendChild(s);
}
function gameWhose(){
  gm3Css();
  const SEC = 40;
  const own = DOLLS.filter(d => DOLL_N[d] > 0), pool = own.length >= 2 ? own : DOLLS.slice();
  const o = gameShell('這是誰的', `<div class="gm-body"><div class="gm3-field">
      <div class="gm3-next" aria-hidden="true"><small>下一個</small><span></span><span></span></div>
      <div class="gm3-ask"><div class="gm3-plate"></div><p class="gm3-name" aria-live="polite"></p></div>
      <div class="gm3-dolls"></div>
    </div><p class="gm-tip">點一下東西的主人。點錯不扣東西，換一隻再點就好。</p></div>`);
  const field = o.querySelector('.gm3-field'), plate = o.querySelector('.gm3-plate'), name = o.querySelector('.gm3-name'), row = o.querySelector('.gm3-dolls'), st = o.querySelector('.gm-st');
  const nexts = [...o.querySelectorAll('.gm3-next span')];
  // 娃娃一直站在同一個位置：4 隻以下排一排，5 隻以上排兩排
  const cols = pool.length <= 4 ? pool.length : Math.ceil(pool.length / 2);
  row.innerHTML = pool.map((d, i) => { const c = i < cols ? i : i - cols, n = i < cols ? cols : pool.length - cols;
    return `<button class="gm3-d" data-d="${d}" data-al="${c === 0 && n > 1 ? 'l' : c === n - 1 && n > 1 ? 'r' : 'c'}" style="width:${(100 / cols).toFixed(2)}%" aria-label="${DOLL_NAME[d]}"><span class="gm3-sh"></span><img src="${SPR[d]}" alt=""><b>${DOLL_NAME[d]}</b></button>`; }).join('');
  let score = 0, over = false, busy = true, said = {}, got = {};
  const t0 = performance.now(), queue = [];
  const fill = () => { while (queue.length < 3){ const prev = queue[queue.length - 1]; let d, k = 0; do d = pool[Math.floor(Math.random() * pool.length)]; while (d === prev && k++ < 20); queue.push(d); } };
  const say = (btn, text) => { row.querySelectorAll('.gm3-say').forEach(x => x.remove()); const b = document.createElement('i'); b.className = 'gm3-say'; b.dataset.al = btn.dataset.al; b.textContent = text; btn.appendChild(b); setTimeout(() => b.remove(), 1600); };
  const anim = (btn, cls) => { btn.classList.remove(cls); void btn.offsetWidth; btn.classList.add(cls); };
  const round = () => {
    fill();
    const d = queue[0];
    plate.innerHTML = gm3Svg(GM3_IT[d]);
    if (!REDUCE) anim(plate, 'gm3-pop');
    name.textContent = `${GM3_IT[d].n}，是誰的？`;
    nexts.forEach((s, i) => { s.innerHTML = gm3Svg(GM3_IT[queue[i + 1]]); });
    row.querySelectorAll('.gm3-d.no').forEach(b => b.classList.remove('no'));
    busy = false;
  };
  // 點對了：東西飛過去，牠跳一下說一句，換下一樣
  const right = btn => {
    const d = btn.dataset.d; busy = true; score++; got[d] = (got[d] || 0) + 1;
    queue.shift();
    const land = () => {
      if (over || !o.isConnected) return;
      if (!REDUCE) anim(btn, 'yes');
      const k = said[d] = ((said[d] ?? -1) + 1) % GM3_YES[d].length; say(btn, GM3_YES[d][k]);
      round();
    };
    if (REDUCE){ land(); return; }
    const F = field.getBoundingClientRect(), a = plate.getBoundingClientRect(), b = btn.querySelector('img').getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'gm3-fly'; f.innerHTML = plate.innerHTML; plate.innerHTML = '';
    const sz = a.width * .8; f.style.cssText = `left:${a.left - F.left + a.width * .1}px;top:${a.top - F.top + a.height * .1}px;width:${sz}px;height:${sz}px`;
    field.appendChild(f);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height * .45 - (a.top + a.height / 2);
    f.animate([{transform: 'none'}, {transform: `translate(${dx}px,${dy}px) scale(.35)`, opacity: .85}], {duration: 380, easing: 'cubic-bezier(.5,0,.6,1)'}).onfinish = () => { f.remove(); land(); };
  };
  row.addEventListener('click', e => {
    const btn = e.target.closest('.gm3-d'); if (!btn || busy || over) return;
    if (btn.dataset.d === queue[0]) right(btn);
    else { btn.classList.add('no'); if (!REDUCE) anim(btn, 'no'); say(btn, GM3_NO[btn.dataset.d]); }
  });
  const tick = now => {
    if (over || !o.isConnected) return;
    const el = (now - t0) / 1000;
    st.textContent = `${score} 個・${Math.max(0, Math.ceil(SEC - el))} 秒`;
    if (el >= SEC){
      over = true; st.textContent = '';
      const top = Object.keys(got).sort((x, y) => got[y] - got[x])[0];
      gameEnd(o, score ? `送回 ${score} 樣東西，${DOLL_NAME[top]}收到最多` : '這一局還沒送到，下次再來', score >= 24 ? 5 : score >= 14 ? 4 : 3, gameWhose);
      return;
    }
    gmRaf = requestAnimationFrame(tick);
  };
  round();
  gmRaf = requestAnimationFrame(tick);
}

/* ---------- 連星星 ---------- */
// 每隻娃娃一個形狀（照個性挑）：p 是一圈的點（-1～1，照順序連，最後接回第一顆），c 是連完塗的顏色，l 是那隻講的話
const GM4_SHAPES = {
  sloth: {n: '雲', c: '#ffffff', l: '是雲耶，好軟喔。', p: [[-.95, .35], [-.9, -.05], [-.55, -.3], [-.2, -.6], [.25, -.55], [.55, -.25], [.95, .05], [.85, .4]]},
  egg: {n: '蛋', c: '#ffe58f', l: '是蛋。我先躺一下。', p: [[0, -.95], [.5, -.6], [.7, 0], [.55, .6], [0, .85], [-.55, .6], [-.7, 0], [-.5, -.6]]},
  dog: {n: '拖鞋', c: '#ff9cc8', l: '汪！是拖鞋！我的！', p: [[0, -.95], [.42, -.65], [.45, -.1], [.38, .45], [.25, .9], [-.25, .9], [-.38, .45], [-.45, -.1], [-.42, -.65]]},
  moodeng: {n: '水滴', c: '#8fd3ef', l: '是水！！我的水！！', p: [[0, -1], [.4, -.35], [.62, .2], [.42, .7], [0, .85], [-.42, .7], [-.62, .2], [-.4, -.35]]},
  nyanko: {n: '饅頭', c: '#fff8ee', l: '是饅頭。本大爺餓了。', p: [[-.95, .45], [-.85, -.05], [-.55, -.45], [0, -.62], [.55, -.45], [.85, -.05], [.95, .45]]},
  dino: {n: '葉子', c: '#b8e986', l: '嘿嘿，是我的葉子！', p: [[0, -1], [.45, -.55], [.6, 0], [.4, .5], [0, .95], [-.4, .5], [-.6, 0], [-.45, -.55]]},
  snoopy: {n: '紙飛機', c: '#cdeeff', l: '王牌飛行員的飛機。', p: [[-.95, -.55], [0, -.25], [.95, 0], [0, .25], [-.95, .55], [-.45, 0]]},
  platy: {n: '石頭', c: '#e6f3ff', l: '是那顆會發光的石頭。', p: [[-.2, -.85], [.45, -.7], [.85, -.2], [.75, .4], [.25, .8], [-.45, .75], [-.85, .25], [-.75, -.4]]},
  piggy: {n: '硬幣', c: '#ffd66b', l: '一枚硬幣，收下了。', p: [[0, -.8], [.57, -.57], [.8, 0], [.57, .57], [0, .8], [-.57, .57], [-.8, 0], [-.57, -.57]]},
};
const GM4_ICON = '<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="9" fill="#3b3f8f"/><path d="M10 28L17 13l9 8 6-9" fill="none" stroke="#fff3c4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g fill="#ffd75e"><circle cx="10" cy="28" r="3"/><circle cx="17" cy="13" r="3"/><circle cx="26" cy="21" r="3"/><circle cx="32" cy="12" r="3"/></g></svg>';
// 一顆星（5 個角，圓角）：中心 0,0，大小 r
const gm4Star = r => { let d = ''; for (let k = 0; k < 10; k++){ const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; d += (k ? 'L' : 'M') + (rr * Math.cos(a)).toFixed(2) + ' ' + (rr * Math.sin(a)).toFixed(2); } return d + 'Z'; };
function gm4Css(){
  if (document.getElementById('gm4-css')) return;
  const s = document.createElement('style'); s.id = 'gm4-css';
  s.textContent = `
.gm4-sky{position:relative;height:min(58dvh,430px);border-radius:16px;overflow:hidden;background:linear-gradient(#232a5c,#3b3f8f 70%,#5a4f93);touch-action:manipulation;user-select:none;-webkit-user-select:none}
.gm4-svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.gm4-s{cursor:pointer;outline:none}
.gm4-s .hit{fill:transparent}
.gm4-s .ring{fill:none}
.gm4-s .st{fill:#fff3c4;stroke:#d99a00;stroke-width:.5;stroke-linejoin:round}
.gm4-s text{font:700 3.6px var(--f-head);fill:#5a4a52;text-anchor:middle;dominant-baseline:central;pointer-events:none}
.gm4-s.on .st{fill:#ffd75e}
.gm4-s.nx .st{fill:#fff;stroke:#ffd75e;stroke-width:.9}
.gm4-s.nx .ring{fill:none;stroke:#ffd75e;stroke-width:.6;opacity:.8;transform-box:fill-box;transform-origin:center;animation:gm4Ring 1.2s ease-out infinite}
.gm4-s.no .st{transform-box:fill-box;transform-origin:center;animation:gm4No .35s}
.gm4-s:focus-visible .st{stroke:#fff;stroke-width:1.2}
.gm4-line{fill:none;stroke:#fff3c4;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round;opacity:.95}
.gm4-fill{stroke:none;opacity:0;transition:opacity .35s}
.gm4-fill.on{opacity:.55}
.gm4-done{position:absolute;left:50%;bottom:4%;transform:translateX(-50%);display:grid;justify-items:center;gap:4px;pointer-events:none;animation:gm4Pop .3s ease-out}
.gm4-done[hidden]{display:none}
.gm4-name{position:absolute;left:0;right:0;top:3%;text-align:center;font-size:20px;font-weight:900;color:#fff3c4;text-shadow:0 2px 0 rgba(0,0,0,.25);pointer-events:none;animation:gm4Fade .3s ease-out}
.gm4-name[hidden]{display:none}
.gm4-done p{margin:0;padding:3px 10px;border-radius:10px;font-size:12.5px;font-weight:800;white-space:nowrap;background:var(--p-paper,#fff);color:var(--p-ink,var(--ink,#5a4650));box-shadow:0 2px 0 var(--p-edge,#ead9e2)}
.gm4-done img{width:64px;height:64px;object-fit:contain}
@keyframes gm4Ring{0%{transform:scale(1);opacity:.9}100%{transform:scale(1.9);opacity:0}}
@keyframes gm4No{0%,100%{transform:translateX(0)}25%{transform:translateX(-1.2px)}75%{transform:translateX(1.2px)}}
@keyframes gm4Fade{0%{opacity:0}100%{opacity:1}}
@keyframes gm4Pop{0%{transform:translateX(-50%) scale(.6);opacity:0}100%{transform:translateX(-50%) scale(1);opacity:1}}
@media (prefers-reduced-motion:reduce){.gm4-s.nx .ring{animation:none}.gm4-s.no .st,.gm4-done,.gm4-name{animation:none}}`;
  document.head.appendChild(s);
}
function gameStars(){
  gm4Css();
  const SEC = 45, W = 100, H = 130;
  const own = DOLLS.filter(d => DOLL_N[d] > 0 && GM4_SHAPES[d]), pool = own.length ? own : Object.keys(GM4_SHAPES);
  let bg = '';
  for (let i = 0; i < 28; i++) bg += `<circle cx="${(Math.random() * W).toFixed(1)}" cy="${(Math.random() * H).toFixed(1)}" r="${(.25 + Math.random() * .45).toFixed(2)}" fill="#fff" opacity="${(.25 + Math.random() * .5).toFixed(2)}"/>`;
  const o = gameShell('連星星', `<div class="gm-body"><div class="gm4-sky">
      <svg class="gm4-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="照順序點星星"><g>${bg}</g><path class="gm4-fill"/><polyline class="gm4-line" points=""/><g class="gm4-stars"></g></svg>
      <b class="gm4-name" hidden></b><div class="gm4-done" hidden aria-live="polite"><img alt=""><p></p></div>
    </div><p class="gm-tip">照 1 2 3 的順序點星星，連出一個形狀。點錯不扣東西。</p></div>`);
  const svg = o.querySelector('.gm4-svg'), stars = o.querySelector('.gm4-stars'), line = o.querySelector('.gm4-line'), fill = o.querySelector('.gm4-fill');
  const done = o.querySelector('.gm4-done'), name = o.querySelector('.gm4-name'), st = o.querySelector('.gm-st');
  let score = 0, over = false, busy = false, next = 0, pts = [], cur = '', last = '';
  const t0 = performance.now();
  const round = () => {
    let d, k = 0; do d = pool[Math.floor(Math.random() * pool.length)]; while (pool.length > 1 && d === last && k++ < 20);
    cur = last = d;
    const sh = GM4_SHAPES[d], r = 27 + Math.random() * 5, rot = (Math.random() - .5) * .5, cx = 50 + (Math.random() - .5) * 10, cy = 56 + (Math.random() - .5) * 6;
    let p = sh.p.map(([x, y]) => [cx + r * (x * Math.cos(rot) - y * Math.sin(rot)), cy + r * (x * Math.sin(rot) + y * Math.cos(rot))]).map(([x, y]) => [Math.max(7, Math.min(W - 7, x)), Math.max(17, Math.min(H - 38, y))]);
    const s0 = Math.floor(Math.random() * p.length); p = [...p.slice(s0), ...p.slice(0, s0)];   // 從哪一顆開始每次不一樣
    if (Math.random() < .5) p = [p[0], ...p.slice(1).reverse()];                                   // 順時針、逆時針都有
    pts = p; next = 0;
    stars.innerHTML = p.map(([x, y], i) => `<g class="gm4-s ${i ? '' : 'nx'}" data-i="${i}" transform="translate(${x.toFixed(2)} ${y.toFixed(2)})" tabindex="0" role="button" aria-label="第 ${i + 1} 顆星"><circle class="hit" r="7"/><circle class="ring" r="4.6"/><path class="st" d="${gm4Star(4.4)}"/><text y=".3">${i + 1}</text></g>`).join('');
    line.setAttribute('points', ''); fill.setAttribute('d', ''); fill.classList.remove('on'); fill.setAttribute('fill', sh.c);
    done.hidden = true; name.hidden = true;
    busy = false;
  };
  const finish = () => {
    busy = true; score++;
    const sh = GM4_SHAPES[cur];
    line.setAttribute('points', [...pts, pts[0]].map(q => q.map(v => v.toFixed(2)).join(',')).join(' '));
    fill.setAttribute('d', 'M' + pts.map(q => q.map(v => v.toFixed(2)).join(' ')).join('L') + 'Z'); fill.classList.add('on');
    name.textContent = sh.n; done.querySelector('img').src = SPR[cur]; done.querySelector('p').textContent = sh.l;
    name.hidden = false; done.hidden = false;
    setTimeout(() => { if (!over && o.isConnected) round(); }, REDUCE ? 900 : 1500);
  };
  const tap = g => {
    if (!g || busy || over) return;
    const i = +g.dataset.i;
    if (i === next){
      g.classList.remove('nx'); g.classList.add('on');
      line.setAttribute('points', pts.slice(0, next + 1).map(q => q.map(v => v.toFixed(2)).join(',')).join(' '));
      next++;
      if (next >= pts.length){ finish(); return; }
      const n = stars.querySelector(`[data-i="${next}"]`); if (n) n.classList.add('nx');
    } else if (i > next){ g.classList.remove('no'); void g.getBoundingClientRect(); g.classList.add('no'); setTimeout(() => g.classList.remove('no'), 400); }
  };
  svg.addEventListener('pointerdown', e => { tap(e.target.closest('.gm4-s')); });
  svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ const g = e.target.closest('.gm4-s'); if (g){ e.preventDefault(); tap(g); } } });
  const tick = now => {
    if (over || !o.isConnected) return;
    const el = (now - t0) / 1000;
    st.textContent = `${score} 個  ${Math.max(0, Math.ceil(SEC - el))} 秒`;
    if (el >= SEC){
      over = true; st.textContent = '';
      gameEnd(o, score ? `連出 ${score} 個形狀` : '這一局還沒連完，下次再來', score >= 6 ? 5 : score >= 3 ? 4 : 3, gameStars);
      return;
    }
    gmRaf = requestAnimationFrame(tick);
  };
  round();
  gmRaf = requestAnimationFrame(tick);
}

/* ---------- 快門時間 ---------- */
// 拍到時那隻說的（兩句輪流）。對話框只有一行，所以每句都短
const GM5_SAY = {sloth: ['拍好了嗎？我等一下下。', '我有在笑喔，笑得比較慢。'], egg: ['拍完了吧。好累。', '躺著拍比較好看。'], dog: ['汪！再拍一張！', '我有看你這邊！'], moodeng: ['我最好看！！', '再拍！！拍跳起來的！！'],
  nyanko: ['哼，拍好看一點。', '本大爺很上相吧。'], dino: ['嘿嘿，我做鬼臉了。', '被拍到了，嘿嘿。'], snoopy: ['作家的封面照。', '拍我帥的那一邊。'], piggy: ['這張我給八十分。', '拍照費下次再算。'], platy: ['咦，已經拍了嗎？', '可以再拍一張嗎？']};
// 圖片 112 格高，腳踩在第幾格（img/ 的圖下面留的透明不一樣，照這個往下移，娃娃才會站在地上）。龍龍 2026-11-28、火腿 2026-12-08 換成 3D 圖，鴨比 2026-12-08 加入
const GM5_FOOT = {sloth: 98, egg: 108, dog: 105, moodeng: 91, nyanko: 108, dino: 97, snoopy: 106, piggy: 99, platy: 96};
const GM5_GRADE = [['ok3', '很清楚'], ['ok2', '還不錯'], ['ok1', '有點晃到']];
const GM5_ICON = '<svg viewBox="0 0 40 40"><rect x="4" y="11" width="32" height="23" rx="6" fill="#8fc6e6" stroke="#4a8fb8" stroke-width="2.2"/><path d="M14 11l2.6-4.4h6.8L26 11" fill="#cdeeff" stroke="#4a8fb8" stroke-width="2.2" stroke-linejoin="round"/><circle cx="20" cy="22.5" r="7.4" fill="#fff" stroke="#4a8fb8" stroke-width="2.2"/><circle cx="20" cy="22.5" r="3.6" fill="#4a8fb8"/><circle cx="30.5" cy="16" r="1.8" fill="#ffd75e"/></svg>';
function gm5Css(){
  if (document.getElementById('gm5-css')) return;
  const s = document.createElement('style'); s.id = 'gm5-css';
  s.textContent = `
.gm5-field{position:relative;height:min(52dvh,400px);border-radius:16px;overflow:hidden;background:linear-gradient(var(--p-sky,#e9f6ff),var(--p-wall,#fff6e6) 62%,var(--p-floor,#f6e3ec) 62%);touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:pointer;outline:none}
.gm5-field:focus-visible{box-shadow:inset 0 0 0 3px var(--p-sun,#ffd66b)}
.gm5-frame{position:absolute;left:32%;width:36%;top:20%;bottom:7%;border-radius:10px;background:rgba(255,255,255,.22);pointer-events:none}
.gm5-frame i{position:absolute;width:18%;aspect-ratio:1;border:3.5px solid var(--p-paper,#fff);opacity:.9;filter:drop-shadow(0 1px 1px rgba(90,70,80,.35));transition:border-color .12s}
.gm5-frame i:nth-child(1){left:-2px;top:-2px;border-right:0;border-bottom:0;border-radius:10px 0 0 0}
.gm5-frame i:nth-child(2){right:-2px;top:-2px;border-left:0;border-bottom:0;border-radius:0 10px 0 0}
.gm5-frame i:nth-child(3){left:-2px;bottom:-2px;border-right:0;border-top:0;border-radius:0 0 0 10px}
.gm5-frame i:nth-child(4){right:-2px;bottom:-2px;border-left:0;border-top:0;border-radius:0 0 10px 0}
.gm5-frame.on i{border-color:var(--p-sun,#ffd66b);opacity:1}
.gm5-frame b{position:absolute;left:50%;top:50%;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;border:2px solid var(--p-paper,#fff);opacity:.7}
.gm5-doll{position:absolute;bottom:7%;width:25%;transform:translateX(-50%);pointer-events:none}
.gm5-doll img{display:block;width:100%;aspect-ratio:1;object-fit:contain;position:relative;z-index:1}
.gm5-sh{position:absolute;left:50%;bottom:0;width:60%;height:9px;margin-bottom:-4px;border-radius:50%;background:var(--p-ink,#7a5a6a);opacity:.15;transform:translateX(-50%)}
.gm5-doll.snap img{animation:gm5Pose .5s ease-out}
.gm5-say{position:absolute;z-index:3;bottom:calc(100% + 2px);left:50%;transform:translateX(-50%);white-space:nowrap;padding:3px 8px;border-radius:10px;font-size:12px;font-weight:800;font-style:normal;line-height:1.3;background:var(--p-paper,#fff);color:var(--p-ink,var(--ink,#5a4650));box-shadow:0 2px 0 var(--p-edge,#ead9e2);animation:gm5Say 1.4s forwards}
.gm5-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.gm5-flash.on{animation:gm5Flash .32s ease-out}
.gm5-msg{position:absolute;left:0;right:0;top:9%;text-align:center;font-size:15px;font-weight:900;color:var(--p-ink,var(--ink,#5a4650));text-shadow:0 1px 0 var(--p-paper,#fff);pointer-events:none;animation:gm5Msg 1.1s forwards}
.gm5-msg.soft{font-size:13px;font-weight:800;opacity:.85}
.gm5-strip{position:absolute;left:6px;top:6px;display:flex;gap:4px;pointer-events:none}
.gm5-ph{position:relative;flex:none;width:34px;height:40px;box-sizing:border-box;padding:3px 3px 8px;border-radius:4px;background:var(--p-paper,#fff);box-shadow:0 2px 0 var(--p-edge,#ead9e2);overflow:hidden}
.gm5-ph span{display:block;width:100%;height:100%;border-radius:2px;overflow:hidden;background:linear-gradient(var(--p-sky,#e9f6ff),var(--p-wall,#fff6e6) 70%,var(--p-floor,#f6e3ec) 70%)}
.gm5-ph img{display:block;width:100%;height:100%;object-fit:contain;object-position:50% 100%}
.gm5-ph.ok2 img{filter:blur(.5px)}
.gm5-ph.ok1 img{filter:blur(1.3px)}
.gm5-strip .gm5-ph{animation:gm5Pop .3s ease-out}
.gm5-shoot{display:flex;justify-content:center;margin-top:10px}
.gm5-btn{display:flex;align-items:center;gap:8px;padding:9px 22px 9px 12px;border-radius:999px;font-size:15px}
.gm5-btn svg{width:30px;height:30px;display:block}
.gm5-film{display:flex;gap:6px;max-width:100%;overflow-x:auto;margin:8px auto 2px;padding:7px 8px;border-radius:8px;box-sizing:border-box;background:#4a3f48 repeating-linear-gradient(90deg,transparent 0 7px,rgba(255,255,255,.55) 7px 11px,transparent 11px 18px) top/100% 4px no-repeat;-webkit-overflow-scrolling:touch}
.gm5-film .gm5-ph{width:46px;height:54px;padding:4px 4px 11px;box-shadow:none}
@keyframes gm5Pose{0%,100%{transform:none}40%{transform:translateY(-10%) scale(1.06,.94)}}
@keyframes gm5Say{0%{opacity:0;margin-bottom:-4px}12%,78%{opacity:1;margin-bottom:0}100%{opacity:0}}
@keyframes gm5Flash{0%{opacity:.85}100%{opacity:0}}
@keyframes gm5Msg{0%{opacity:0;transform:translateY(4px)}15%,75%{opacity:1;transform:none}100%{opacity:0}}
@keyframes gm5Pop{0%{transform:scale(.5);opacity:.2}100%{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.gm5-doll.snap img,.gm5-strip .gm5-ph,.gm5-msg{animation:none}.gm5-flash.on{animation:none;opacity:.35}}`;
  document.head.appendChild(s);
}
// 一張照片（小格子）：娃娃在照片裡的位置照按下去那時離框中間多遠，晃到的比較糊
const gm5Photo = p => `<span class="gm5-ph ${p.g}"><span><img src="${SPR[p.d]}" alt="" style="transform:translateX(${(p.off * 22).toFixed(1)}%)"></span></span>`;
function gameShutter(){
  gm5Css();
  const SEC = 40;
  const own = DOLLS.filter(d => DOLL_N[d] > 0), pool = own.length ? own : DOLLS.slice();
  const o = gameShell('快門時間', `<div class="gm-body"><div class="gm5-field" tabindex="0" role="button" aria-label="娃娃跳進相框時按一下拍照，也可以按空白鍵">
      <div class="gm5-frame" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></div>
      <div class="gm5-strip" aria-hidden="true"></div><div class="gm5-flash"></div>
    </div>
    <div class="gm5-shoot"><button class="btn y gm5-btn" aria-label="按快門">${GM5_ICON}<span>按快門</span></button></div>
    <p class="gm-tip">娃娃跳進相框時按快門，越中間越清楚。沒拍到不扣東西。</p></div>`);
  const field = o.querySelector('.gm5-field'), frame = o.querySelector('.gm5-frame'), strip = o.querySelector('.gm5-strip'), flash = o.querySelector('.gm5-flash'), st = o.querySelector('.gm-st');
  const HALF = 18;   // 相框一半的寬度（場地寬度的 %），跟 .gm5-frame 的 left、width 對得上
  const photos = [], said = {};
  let cur = null, last = '', wait = 0, over = false, msgEl = null;
  const t0 = performance.now();
  let prev = t0;
  const msg = (t, soft) => { if (msgEl) msgEl.remove(); msgEl = document.createElement('p'); msgEl.className = 'gm5-msg' + (soft ? ' soft' : ''); msgEl.setAttribute('aria-live', 'polite'); msgEl.textContent = t; field.appendChild(msgEl); const m = msgEl; setTimeout(() => { if (m === msgEl){ m.remove(); msgEl = null; } }, 1100); };
  // 下一隻上場：從左邊或右邊跳進來。快慢和跳多高照個性（js/roamdata.js 的 ROAM_P：hop 越大越慢、high 跳得高；蛋黃哥幾乎是滾過去）
  const spawn = now => {
    let d, k = 0; do d = pool[Math.floor(Math.random() * pool.length)]; while (pool.length > 1 && d === last && k++ < 20);
    last = d;
    const P = ROAM_P[d] || {hop: 450}, dir = Math.random() < .5 ? 1 : -1, el = (now - t0) / 1000;
    const cross = (2 + P.hop / 1000 * 3.6) / (1 + el / SEC * .3);   // 走完整個畫面要幾秒，後面慢慢快一點
    const e = document.createElement('div'); e.className = 'gm5-doll';
    e.innerHTML = `<span class="gm5-sh"></span><img src="${SPR[d]}" alt="" style="transform:translateY(${((112 - (GM5_FOOT[d] || 106)) / 112 * 100).toFixed(1)}%)">`;
    field.insertBefore(e, strip);
    cur = {d, dir, x: dir > 0 ? -16 : 116, v: 132 / cross, hop: P.hop * 1.25, amp: REDUCE ? 0 : d === 'egg' ? 2 : P.high ? 15 : d === 'sloth' ? 5 : 9, t: 0, shot: false, pose: 0, el: e};
  };
  const shoot = () => {
    if (over || !o.isConnected) return;
    if (!cur || cur.shot){ msg(cur && cur.shot ? '拍好了，等下一隻' : '等娃娃跳進框裡再按', 1); return; }
    const off = (cur.x - 50) / HALF;
    if (Math.abs(off) > 1){ msg('等娃娃跳進框裡再按', 1); return; }
    const a = Math.abs(off), g = a <= .3 ? 0 : a <= .65 ? 1 : 2;
    cur.shot = true; cur.pose = .55;
    const p = {d: cur.d, g: GM5_GRADE[g][0], off}; photos.push(p);
    flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on');
    if (!REDUCE){ cur.el.classList.remove('snap'); void cur.el.offsetWidth; cur.el.classList.add('snap'); }
    msg(GM5_GRADE[g][1]);
    const k = said[cur.d] = ((said[cur.d] ?? -1) + 1) % GM5_SAY[cur.d].length;
    const b = document.createElement('i'); b.className = 'gm5-say'; b.textContent = GM5_SAY[cur.d][k]; cur.el.appendChild(b);
    strip.insertAdjacentHTML('beforeend', gm5Photo(p));
    while (strip.children.length > 5) strip.firstElementChild.remove();
  };
  field.addEventListener('pointerdown', e => { e.preventDefault(); shoot(); });
  field.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); shoot(); } });
  o.querySelector('.gm5-btn').addEventListener('click', shoot);
  field.focus({preventScroll: true});
  const tick = now => {
    if (over || !o.isConnected) return;
    const dt = Math.min(50, now - prev) / 1000, el = (now - t0) / 1000; prev = now;
    if (!cur && now >= wait && el < SEC - 1.2) spawn(now);
    if (cur){
      if (cur.pose > 0){ cur.pose -= dt; if (cur.pose <= 0) cur.t = 0; }       // 拍到了：停下來擺一下（在半空中的慢慢落地），擺完從地上重新起跳
      else { cur.x += cur.dir * cur.v * (cur.shot ? 2.2 : 1) * dt; cur.t += dt * 1000; }   // 拍完的跑快一點離開
      const y = cur.amp * Math.abs(Math.sin(Math.PI * cur.t / cur.hop)) * (cur.pose > 0 ? cur.pose / .55 : 1);
      cur.el.style.left = cur.x + '%';
      cur.el.style.bottom = `calc(7% + ${y.toFixed(2)}%)`;
      frame.classList.toggle('on', !cur.shot && Math.abs(cur.x - 50) <= HALF);
      if (cur.x < -18 || cur.x > 118){ cur.el.remove(); cur = null; frame.classList.remove('on'); wait = now + 250 + Math.random() * 350; }
    }
    st.textContent = `${photos.length} 張・${Math.max(0, Math.ceil(SEC - el))} 秒`;
    if (el >= SEC){
      over = true; st.textContent = '';
      const good = photos.filter(p => p.g === 'ok3').length;
      gameEnd(o, photos.length ? `拍了 ${photos.length} 張照片${good ? `，${good} 張很清楚` : ''}` : '這一局還沒拍到，下次再來', good >= 8 ? 5 : good >= 4 ? 4 : 3, gameShutter);
      // 這一局拍到的排成一條底片
      const res = o.querySelector('.gm-end .gm-res');
      if (res && photos.length){ const f = document.createElement('div'); f.className = 'gm5-film'; f.setAttribute('aria-label', `這一局拍到的 ${photos.length} 張照片`); f.innerHTML = photos.map(gm5Photo).join(''); res.after(f); }
      return;
    }
    gmRaf = requestAnimationFrame(tick);
  };
  gmRaf = requestAnimationFrame(tick);
}

/* ---------- 選單 ---------- */
function gameMenu(){
  if (VISIT) return;
  openSheet(`<div class="hd">${GAME_TV}<span>電視小遊戲</span></div>
    <div class="er-box"><p class="er-hi">${typeof earnGameNote === 'function' ? earnGameNote() : ''}</p>
      <div class="er-it"><span class="ic"><img src="${SPR.nyanko}" alt=""></span><span class="tx2"><b>接點心</b><small>30 秒，幫貓咪老師接掉下來的點心</small></span><button class="btn y sm" data-gm="catch">玩</button></div>
      <div class="er-it"><span class="ic">${HEART('#ffb3d3', '#fff')}</span><span class="tx2"><b>翻牌</b><small>12 張牌，找出一樣的兩張</small></span><button class="btn y sm" data-gm="flip">玩</button></div>
      <div class="er-it"><span class="ic">${GM3_BOX}</span><span class="tx2"><b>這是誰的</b><small>40 秒，把東西送回給牠的主人</small></span><button class="btn y sm" data-gm="whose">玩</button></div>
      <div class="er-it"><span class="ic">${GM4_ICON}</span><span class="tx2"><b>連星星</b><small>45 秒，照順序點星星，連出一個形狀</small></span><button class="btn y sm" data-gm="stars">玩</button></div>
      <div class="er-it"><span class="ic">${GM5_ICON}</span><span class="tx2"><b>快門時間</b><small>40 秒，娃娃跳進相框時按快門</small></span><button class="btn y sm" data-gm="shutter">玩</button></div>
    </div>`);
  evOpen = false; alOpen = false;
}
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-gm]'); if (!b) return;
  if (b.dataset.gm === 'catch') gameCatch(); else if (b.dataset.gm === 'whose') gameWhose(); else if (b.dataset.gm === 'stars') gameStars(); else if (b.dataset.gm === 'shutter') gameShutter(); else gameFlip();
});
// 點電視（接在衣櫃的 onFurnTap 後面）
{
  const prev = typeof onFurnTap === 'function' ? onFurnTap : null;
  onFurnTap = function(it){ if (it.id === 'tv' && !VISIT){ gameMenu(); return true; } return prev ? prev(it) : false; };
}
