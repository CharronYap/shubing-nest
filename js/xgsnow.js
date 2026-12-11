/* 聖誕小遊戲：堆雪蛋人（1203-84，12/14 解鎖；關卡、蓋章、給幣的規矩在 js/xgame.js）
   雪地上已經有一顆最大的雪球（雪蛋人的身體），上面一顆雪球左右晃，點一下（或按空白鍵）掉下來疊上去。
   疊歪了那顆只會滾下來，再放一顆就好。不扣東西、不計時、不倒數。一開始只有雪地上那顆大雪球（沒有臉、沒有圍巾）；
   疊上第一顆，臉和圍巾才冒出來，畫在最上面那顆，疊越高臉就越高；疊高了畫面跟著往上。（疊上去的雪球不會掉，滾下來的只有放歪的那顆）
   疊到那一關的顆數就過關，雪蛋人戴上帽子。給幣（3～5）看用了幾顆雪球。
   - 第一關：疊 3 顆，晃得慢
   - 第二關：疊 5 顆，晃得快一點
   - 第三關：雪球大小不一樣（大的小的輪流來）
   - 第四關：疊 7 顆，有風（掉下來會被吹偏，右上角寫風往哪邊吹），最後帽子也要自己放；戴好以後可以幫雪蛋人加一雙薑餅人的手
   雪蛋人的畫法照遊戲裡的雪蛋人（重畫_1210/雪蛋人_新版.svgfrag：白雪球、淡藍灰的邊、粉紅毛帽和圍巾、藍色釦子）。
   旁邊站一隻家裡有的娃娃，疊上去、滾下來、疊好了會說一句（XGS_LINE，使用者還沒看過）。
   背景是晚上的聖誕市集（跟熱可可攤同一套顏色）。樣式在 css/style.css 的 xgs- 開頭。 */
const XGS_LV = [
  {n: 3, v: 24, rs: [11, 11]},
  {n: 5, v: 36, rs: [10.5, 10.5]},
  {n: 5, v: 30, rs: [8, 13.5]},
  {n: 7, v: 32, rs: [9.5, 11], wind: 10, hat: 1},
];
const XGS_LINE = {
  sloth:   {up: '再一顆，慢慢來。', roll: '滾下去了，沒關係，再放一顆。', win: '好高喔，它在對我們笑耶。'},
  egg:     {up: '疊好了……我可以靠著它躺嗎。', roll: '滾走了。我不追。', win: '雪蛋人……跟我有點像。'},
  dog:     {up: '汪！疊上去了！', roll: '我去追回來！', win: '汪！好高好高！'},
  moodeng: {up: '再一顆！再一顆！', roll: '咕嚕咕嚕滾走了～', win: '我也要跳得跟它一樣高！'},
  nyanko:  {up: '哼，還算穩。', roll: '哼，雪球自己不聽話。再來。', win: '哼，勉強算個像樣的雪蛋人。'},
  dino:    {up: '吼～疊上去了', roll: '吼？它跑掉了', win: '吼～比我還高！'},
  snoopy:  {up: '很好，結構穩定。', roll: '這顆想自己去旅行。', win: '這座雪蛋人可以寫進故事裡。'},
  piggy:   {up: '這顆算你一枚。', roll: '滾掉的不收錢。', win: '這麼高，可以收門票了。'},
  platy:   {up: '疊、疊上去了……', roll: '啊，是我嚇到它了嗎？', win: '好厲害……可以跟它拍照嗎？'},
};
const XGS_G = 140, XGS_LANE = 17, XGS_K = .86;   // 雪地的高度、晃的那一排、兩顆疊起來中心差多少（半徑相加的幾成）
const xgsF = v => +v.toFixed(2);
// 一顆雪球（中心 x, y，半徑 r）：跟遊戲裡雪蛋人的身體一樣，白色、淡藍灰的邊、下面一點陰影
const xgsBall = (x, y, r) => `<g transform="translate(${xgsF(x)} ${xgsF(y)}) scale(${xgsF(r / 15)})"><ellipse rx="15" ry="14.6" fill="#fff" stroke="#c5d3e0" stroke-width="2"/>`
  + `<path d="M7.5 63c4 8 10.5 11.5 17.5 11.5S38.5 71 42.5 63c-3 11-10 14.5-17.5 14.5S10.5 74 7.5 63z" fill="#e8f0f8" transform="scale(.714) translate(-25 -58)"/></g>`;
// 雪蛋人的臉（畫在最上面那顆）和圍巾（下面還有雪球才圍）
const xgsFace = (x, y, r, scarf) => `<g transform="translate(${xgsF(x)} ${xgsF(y)}) scale(${xgsF(r / 15)}) translate(-25 -30)">`
  + (scarf ? `<path d="M11 43.5q14 7.5 28 0 2.4 3.2.3 6.6-14.3 7.4-28.6 0-2.1-3.4.3-6.6z" fill="#ff6b8a" stroke="#d94a6a" stroke-width="1.8" stroke-linejoin="round"/>`
    + `<rect x="29.5" y="47.5" width="8" height="15" rx="4" fill="#ff6b8a" stroke="#d94a6a" stroke-width="1.6" transform="rotate(-10 33.5 55)"/>` : '')
  + `<circle cx="20" cy="30" r="2.1" fill="#6b2d4a"/><circle cx="30" cy="30" r="2.1" fill="#6b2d4a"/><circle cx="20.7" cy="29.3" r=".7" fill="#fff"/><circle cx="30.7" cy="29.3" r=".7" fill="#fff"/>`
  + `<ellipse cx="15.8" cy="34.5" rx="2.6" ry="1.6" fill="#ffb7c6"/><ellipse cx="34.2" cy="34.5" rx="2.6" ry="1.6" fill="#ffb7c6"/>`
  + `<path d="M24 32.8c3 .2 5.4.8 6.6 1.7-1.2.9-3.6 1.5-6.6 1.7-1-.6-1-2.8 0-3.4z" fill="#ff9e4a" stroke="#d9673f" stroke-width="1" stroke-linejoin="round"/>`
  + `<path d="M22.6 38.2q2.4 1.8 4.8 0" fill="none" stroke="#6b2d4a" stroke-width="1.2" stroke-linecap="round"/></g>`;
// 粉紅毛帽：x, y 是戴帽子那顆的中心
const xgsHat = (x, y, r) => `<g transform="translate(${xgsF(x)} ${xgsF(y)}) scale(${xgsF(r / 15)}) translate(-25 -30)">`
  + `<path d="M12.6 21.5q.4-14.5 12.4-15 12 .5 12.4 15z" fill="#ff6b8a" stroke="#d94a6a" stroke-width="1.8" stroke-linejoin="round"/>`
  + `<path d="M18.5 9.5q-1.6 5-1.3 11M25 6.8v14M31.5 9.5q1.6 5 1.3 11" fill="none" stroke="#e8557a" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`
  + `<rect x="11" y="18.5" width="28" height="6" rx="3" fill="#fff" stroke="#c5d3e0" stroke-width="1.6"/><circle cx="25" cy="5.6" r="3.8" fill="#fff" stroke="#c5d3e0" stroke-width="1.6"/></g>`;
// 身體的藍色釦子（畫在最下面那顆）
const xgsBtn = (x, y, r) => `<g transform="translate(${xgsF(x)} ${xgsF(y)}) scale(${xgsF(r / 21)}) translate(-25 -58)"><circle cx="25" cy="58" r="2.3" fill="#8fd3ef" stroke="#5fb6dc" stroke-width="1"/><circle cx="25" cy="66" r="2.3" fill="#8fd3ef" stroke="#5fb6dc" stroke-width="1"/></g>`;
// 一雙薑餅人的手（棕色、深一點的邊、白色糖霜、圓圓的手掌），從臉下面那顆的兩邊往上舉
function xgsArms(x, y, r){
  const one = '<path d="M-12 -1Q-21 -4 -26 -14" fill="none" stroke="#8a5a2c" stroke-width="7.4" stroke-linecap="round"/><path d="M-12 -1Q-21 -4 -26 -14" fill="none" stroke="#c98a4b" stroke-width="5" stroke-linecap="round"/>'
    + '<circle cx="-27" cy="-16.5" r="4.3" fill="#c98a4b" stroke="#8a5a2c" stroke-width="1.5"/><path d="M-17.2 -5.6l1.4 2.4M-22.2 -9.6l2 1.6" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>';
  return `<g transform="translate(${xgsF(x)} ${xgsF(y)}) scale(${xgsF(r / 15)})">${one}<g transform="scale(-1 1)">${one}</g></g>`;
}
// 背景：晚上的聖誕市集（深藍天空、上面兩串燈、遠處攤子的剪影和暖色光點、飄雪、前面一片雪地廣場）。寬一點、高一點，手機電腦都蓋得滿
function xgsBg(){
  const f = xgsF, C = ['#ffd36b', '#ff8a7a', '#9fd3ff', '#a8e6a1', '#ffb3d1'], R = (a => () => (a = (a * 9301 + 49297) % 233280) / 233280)(11);
  let g = '<defs><linearGradient id="xgsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2850"/><stop offset="1" stop-color="#3a4f86"/></linearGradient></defs>'
    + '<rect x="-80" y="-120" width="260" height="290" fill="url(#xgsSky)"/>';
  for (let k = 0; k < 18; k++) g += `<circle cx="${f(-40 + R() * 180)}" cy="${f(92 + R() * 28)}" r="${f(1.6 + R() * 3)}" fill="${C[k % 2 ? 0 : k % 5]}" opacity="${f(.35 + R() * .3)}"/>`;
  for (let x = -70, k = 0; x < 170; x += 34 + (k % 3) * 5, k++){
    const w = 24 + (k % 2) * 7, h = 13 + (k % 3) * 4, y = 128 - h;
    g += `<path d="M${x} ${y}l${w / 2} -8l${w / 2} 8v${h}h-${w}z" fill="#27365f"/><path d="M${x - 1} ${y + .5}l${w / 2 + 1} -8.5l${w / 2 + 1} 8.5" fill="none" stroke="#eef3fb" stroke-width="1.6" stroke-linejoin="round" opacity=".8"/>`
      + `<rect x="${f(x + w * .3)}" y="${y + 3.5}" width="${f(w * .4)}" height="4.5" rx="1" fill="#ffcf7a" opacity=".75"/>`;
  }
  g += '<rect x="-80" y="127" width="260" height="60" fill="#dfe9f5"/><path d="M-80 128q30-3 60 0t60 0 60 0 60 0 60 0v4h-260z" fill="#fff"/>';
  // 上面兩串燈（從兩邊垂下來）
  [[-40, 50], [50, 140]].forEach(([a, b], s) => {
    g += `<path d="M${a} -2Q${(a + b) / 2} 22 ${b} -2" fill="none" stroke="#3b3b3b" stroke-width=".7" opacity=".6"/>`;
    for (let j = 1; j < 8; j++){ const t = j / 8, x = a + (b - a) * t, y = -2 + 24 * 2 * t * (1 - t) + 2.4; g += `<ellipse class="xgs-b${j % 2}" cx="${f(x)}" cy="${f(y)}" rx="1.7" ry="2.3" fill="${C[(j + s * 2) % 5]}"/>`; }
  });
  for (let k = 0; k < 26; k++) g += `<circle class="xgs-fl" cx="${f(-30 + R() * 160)}" cy="${f(-20 + R() * 120)}" r="${k % 4 ? .7 : 1.1}" fill="#fff" opacity="${k % 3 ? .7 : .95}" style="--t:${f(9 + R() * 7)}s;--d:-${f(R() * 14)}s;--x:${f(R() * 16 - 8)}px"/>`;
  return g;
}
function xgsPlay(k, done){
  const L = XGS_LV[k], N = L.n;
  const own = DOLLS.filter(d => DOLL_N[d] > 0), pal = (own.length ? own : DOLLS)[Math.floor(Math.random() * (own.length || DOLLS.length))], line = XGS_LINE[pal];
  const o = gameShell(`堆雪蛋人・第 ${k + 1} 關`, `<div class="gm-body"><div class="xgs-field" tabindex="0" role="button" aria-label="點一下讓雪球掉下去，也可以按空白鍵">
      <svg class="xgs-svg" viewBox="0 0 100 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${xgsBg()}
        <g class="xgs-world"><path d="M-80 ${XGS_G}q40-6 90-4t90 3 80 1v60h-260z" fill="#fff"/><ellipse cx="50" cy="${XGS_G + 1}" rx="22" ry="3" fill="#c9d6e6" opacity=".7"/>
          <g class="xgs-arms"></g><g class="xgs-stack"></g><g class="xgs-roll"></g></g>
        <g class="xgs-mov"></g><g class="xgs-fall"></g>
      </svg>
      <div class="xgs-pal"><i class="xgs-say"></i><img src="${SPR[pal]}" alt="${DOLL_NAME[pal]}"></div>
      <span class="xgs-wind" hidden></span><p class="xgs-msg" aria-live="polite"></p>
      <div class="xgs-ask" hidden><p>要幫雪蛋人加一雙薑餅人的手嗎？</p><div class="row"><button class="btn y sm" data-arms="1">加上去</button><button class="btn sm" data-arms="0">這樣就好</button></div></div>
    </div>
    <p class="gm-tip">雪球晃到雪蛋人正上方的時候點一下。疊歪了只會滾下來，再放一顆就好。</p></div>`);
  const field = o.querySelector('.xgs-field'), world = o.querySelector('.xgs-world'), stackG = o.querySelector('.xgs-stack'), armsG = o.querySelector('.xgs-arms');
  const rollG = o.querySelector('.xgs-roll'), mov = o.querySelector('.xgs-mov'), fallG = o.querySelector('.xgs-fall'), say = o.querySelector('.xgs-say'), msgEl = o.querySelector('.xgs-msg');
  const windEl = o.querySelector('.xgs-wind'), ask = o.querySelector('.xgs-ask'), st = o.querySelector('.gm-st');
  // 雪球一顆一顆：{x, y（世界座標）, r}；第一顆是雪地上的身體
  const stack = [{x: 50, y: XGS_G - 14.2, r: 14.6}];
  let drops = 0, ups = 0, faceNew = false, over = false, phase = 'ball', cam = 0, camTo = 0, hatOn = false, arms = false, sayT = 0, msgT = 0;
  let wind = L.wind ? (Math.random() < .5 ? -1 : 1) * L.wind : 0, windT = 5;
  const sizes = () => L.rs[0] === L.rs[1] ? L.rs[0] : L.rs[drops % 2];
  let mv = {x: 18, v: L.v, r: sizes(), wait: 0}, fall = null, rolls = [];
  const top = () => stack[stack.length - 1];
  const talk = (t, cls) => { say.textContent = t; say.className = 'xgs-say on' + (cls ? ' ' + cls : ''); clearTimeout(sayT); sayT = setTimeout(() => say.classList.remove('on'), 1800); };
  const msg = t => { msgEl.textContent = t; msgEl.classList.remove('on'); void msgEl.offsetWidth; msgEl.classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => msgEl.classList.remove('on'), 1100); };
  const paint = () => {
    const t = top(), b = stack[0];
    stackG.innerHTML = stack.map(s => xgsBall(s.x, s.y, s.r)).join('') + (stack.length > 1 ? xgsBtn(b.x, b.y, b.r) : '')
      + (stack.length > 1 ? `<g class="${stack.length === 2 && faceNew ? 'xgs-pop' : ''}">${xgsFace(t.x, t.y, t.r, true)}</g>` : '') + (hatOn ? `<g class="xgs-pop">${xgsHat(t.x, t.y, t.r)}</g>` : '');
    const a = stack[stack.length - 2];
    armsG.innerHTML = arms && a ? `<g class="xgs-pop">${xgsArms(a.x, a.y - a.r * .15, a.r)}</g>` : '';
    camTo = Math.max(0, 62 - (t.y - t.r));
    field.dataset.tx = xgsF(t.x);
  };
  const paintMv = () => {
    if (phase === 'ball') mov.innerHTML = mv.wait > 0 ? '' : `<g class="xgs-mv">${xgsBall(mv.x, XGS_LANE, mv.r)}</g>`;
    else if (phase === 'hat') mov.innerHTML = mv.wait > 0 ? '' : `<g class="xgs-mv">${xgsHat(mv.x, XGS_LANE + 14, top().r)}</g>`;
    else mov.innerHTML = '';
  };
  const drop = () => {
    if (over || fall || mv.wait > 0 || !o.isConnected || (phase !== 'ball' && phase !== 'hat')) return;
    if (phase === 'ball') drops++;
    fall = {x: mv.x, y: phase === 'hat' ? XGS_LANE + 14 : XGS_LANE, v: 0, r: phase === 'hat' ? top().r : mv.r, hat: phase === 'hat'};
    mv.wait = .45; paintMv();
  };
  const roll = (f, dx) => {   // 疊歪了：往歪的那邊滾下去
    rolls.push({x: f.x, y: f.y - cam, vx: (dx < 0 ? -1 : 1) * 34, vy: -18, a: 0, r: f.r, hat: f.hat, t: 0});
    talk(line.roll); msg(f.hat ? '帽子滾下來了，再放一次' : '滾下來了，再放一顆');
  };
  const win = () => {
    over = true; phase = 'end'; paintMv(); talk(line.win, 'yes'); msg(arms ? '雪蛋人有手了！' : '雪蛋人戴好帽子了！');
    st.textContent = '';
    setTimeout(() => { if (o.isConnected) done(drops <= N + 1 ? 5 : drops <= Math.ceil(N * 1.6) ? 4 : 3, `雪蛋人疊了 ${N} 顆雪球${arms ? '，還有一雙薑餅人的手' : ''}，用了 ${drops} 顆`); }, REDUCE ? 700 : 1600);
  };
  const land = f => {
    if (f.hat){ hatOn = true; paint(); if (L.hat){ phase = 'ask'; ask.hidden = false; talk('戴上帽子了！', 'yes'); ask.querySelector('[data-arms="1"]').focus({preventScroll: true}); } else win(); return; }
    const t = top(), dx = (f.x - t.x) * .5;   // 疊上去的時候往中間靠一點
    stack.push({x: t.x + dx, y: t.y - (t.r + f.r) * XGS_K, r: f.r}); ups++; faceNew = ups === 1; paint(); faceNew = false;
    if (ups >= N){
      if (L.hat){ phase = 'hat'; mv = {x: 18, v: L.v * .8, r: 0, wait: .5}; msg('最後放帽子！'); talk(line.up); }
      else { hatOn = true; paint(); win(); }
      return;
    }
    if (ups === N - 1) msg('還差一顆！'); else msg(['疊好了', '剛剛好', '穩穩的'][ups % 3]);
    if (ups === 1 || ups % 3 === 0) talk(line.up);
    mv.r = sizes();
  };
  ask.addEventListener('click', e => { const b = e.target.closest('[data-arms]'); if (!b || phase !== 'ask') return; ask.hidden = true; if (b.dataset.arms === '1'){ arms = true; paint(); } win(); });
  field.addEventListener('pointerdown', e => { if (e.target.closest('.xgs-ask')) return; e.preventDefault(); drop(); });
  field.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('.xgs-ask')){ e.preventDefault(); drop(); } });
  field.focus({preventScroll: true});
  paint(); cam = camTo; paintMv(); talk(line.up);
  let prev = performance.now();
  const tick = now => {
    if (!o.isConnected) return;
    const dt = Math.min(50, now - prev) / 1000; prev = now;
    if (wind){
      windT -= dt; if (windT <= 0){ wind = -wind; windT = 5; }
      windEl.hidden = false; windEl.textContent = wind > 0 ? '風往右吹 →' : '← 風往左吹';
    }
    if (Math.abs(camTo - cam) > .05){ cam += (camTo - cam) * Math.min(1, dt * (REDUCE ? 30 : 4)); world.setAttribute('transform', `translate(0 ${xgsF(cam)})`); }
    if (phase === 'ball' || phase === 'hat'){
      if (mv.wait > 0){ mv.wait -= dt; if (mv.wait <= 0) paintMv(); }
      else {
        mv.x += mv.v * dt; if (mv.x > 86){ mv.x = 86; mv.v = -Math.abs(mv.v); } if (mv.x < 14){ mv.x = 14; mv.v = Math.abs(mv.v); }
        paintMv();
      }
    }
    // 測試用：下一顆掉下去大概要多久、會被風吹多少
    const t = top(), hat = phase === 'hat', cY = hat ? t.y + camTo : t.y + camTo - (t.r + mv.r) * XGS_K;
    field.dataset.ft = xgsF(Math.sqrt(Math.max(0, 2 * (cY - (hat ? XGS_LANE + 14 : XGS_LANE)) / 260)));
    field.dataset.w = wind; field.dataset.mx = xgsF(mv.x); field.dataset.ph = phase;
    if (fall){
      fall.v += 260 * dt; fall.y += fall.v * dt; if (wind) fall.x += wind * dt;
      const t2 = top(), contact = fall.hat ? t2.y + cam : t2.y + cam - (t2.r + fall.r) * XGS_K;
      if (fall.y >= contact){
        const dx = fall.x - t2.x, tol = fall.hat ? t2.r * .75 : (t2.r + fall.r) * .55, f = fall; fall = null;
        f.y = contact;
        fallG.innerHTML = '';
        if (Math.abs(dx) <= tol) land(f); else roll(f, dx);
        paintMv();
      } else fallG.innerHTML = fall.hat ? xgsHat(fall.x, fall.y, fall.r) : xgsBall(fall.x, fall.y, fall.r);
    }
    if (rolls.length){
      rolls.forEach(r => { r.t += dt; r.vy += 200 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.vx * dt * 6; });
      rolls = rolls.filter(r => r.t < (REDUCE ? .5 : 1.4) && r.y < XGS_G + 30);
      rollG.innerHTML = rolls.map(r => `<g opacity="${xgsF(Math.max(0, 1 - r.t / (REDUCE ? .5 : 1.4)))}" transform="rotate(${xgsF(REDUCE ? 0 : r.a)} ${xgsF(r.x)} ${xgsF(r.y)})">${r.hat ? xgsHat(r.x, r.y, r.r) : xgsBall(r.x, r.y, r.r)}</g>`).join('');
    }
    if (!over) st.textContent = phase === 'hat' || phase === 'ask' ? '放帽子' : `疊了 ${ups}／${N} 顆`;
    gmRaf = requestAnimationFrame(tick);
  };
  gmRaf = requestAnimationFrame(tick);
}
XG_PLAY.snow = xgsPlay;
