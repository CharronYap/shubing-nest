/* ================= 聖誕市集的卡片攤（1203-88，2026-12-11 做；企劃：~/Desktop/GitHub收藏/薯餅小窩/聖誕市集企劃_1209.md 第十三節 B） =================
   - 攤位跟市集一起開（12/12～1/1，js/xmas.js 的 xmOn），在冬衣攤右邊，招牌是一個信封；娃娃可以來顧攤（顧攤的娃娃各說一句 XC_HI），23～7 點是無人攤位
   - 聖誕卡一張 2 枚，4 種圖案（XC_KINDS）。點一張 → 寫一句話（80 字以內）→ 選寄給誰 → 寄出才扣 2 枚（12/11 使用者同意：寄出成功才扣）
     1. 寄給朋友：走明信片那一套（js/card.js），一天 3 張跟明信片共用。雲端 nestCards 的卡面多一種 xc（0～3，firestore.rules 的 okCardFace，
        12/11 企劃那邊發布了）。朋友的信箱「明信片」那一類多一列，點開是一張聖誕卡：先看到正面，點一下翻過來是寫的話、名字和日期，可以存成圖片
        規則還沒發布（permission-denied）就說寄不出去，不扣幣、不算今天的張數
     2. 送給家裡的一隻娃娃：隔天那隻娃娃回一封信（XC_REPLY，信箱「娃娃的信」）。同一隻一年（市集那一年）只回一次；
        再送牠就只說「收到了，謝謝你」，不再寄信，一樣收 2 枚（12/11 使用者同意）
   - 卡片的圖：300×200，跟旅行明信片一樣 3:2，用遊戲現有的畫法（大聖誕樹 xmTree、雪蛋人 js/xgsnow.js、薑餅人 xmGinger、薯餅的圖＋衣櫃的聖誕帽）
   不懲罰、不催人：不倒數、不提醒，沒送也不會怎樣；錯過不補。
   存檔：S.album.street.xc = {y: 哪一年的市集, g: {娃娃: 送卡片的日子}, m: {娃娃: 卡片上寫的話}}（album 的雲端規則本來就收）；
     回信寄了沒記在 S.mail.s 的 xcard-娃娃-年。朋友那邊收到的放 S.mail.pc，跟明信片同一個地方，多一格 xc */

const XC_P = 2;   // 一張幾枚
const XC_KINDS = ['大聖誕樹', '雪蛋人', '小薑餅人', '戴聖誕帽的薯餅'];
const xcKindOk = k => Number.isInteger(k) && k >= 0 && k < XC_KINDS.length;
// 隔天娃娃回的信（企劃第十三節 B，使用者還沒看過）
const XC_REPLY = {
  sloth: '收到你的卡片了。我慢慢看了三次。', egg: '卡片我放在枕頭旁邊。躺著也看得到。', dog: '汪！是給我的卡片！我要叼著給大家看！',
  moodeng: '卡片！我跳起來看了一次，又跳起來看了一次！', nyanko: '哼，字寫得還可以。我收下了。', dino: '吼～卡片上有熱可可的味道耶。',
  snoopy: '這張卡片的字，我會抄在小說的第一頁。', piggy: '這張不賣。收在最裡面那一格。', platy: '給、給我的嗎……我會好好收著。謝謝你。',
};
const XC_THANKS = '收到了，謝謝你';
const XC_TITLE = '謝謝你的聖誕卡片';
// 顧攤的娃娃打招呼（各一句，開發寫的，使用者還沒看過）
const XC_HI = {
  sloth: '卡片慢慢挑，不用急喔。', egg: '卡片在架子上……自己拿，我躺一下。', dog: '汪！每一張都好好看！',
  moodeng: '選好了嗎！選好了嗎！', nyanko: '哼，字要寫端正一點。', dino: '吼～雪蛋人那張是我最喜歡的。',
  snoopy: '一張卡片，就是一篇很短的小說。', piggy: '一張 2 枚。信封不另外收錢。', platy: '歡、歡迎光臨……卡片在這邊。',
};
const XC_C = {dk: v => v, dark: false};   // 卡片的圖不跟天色變暗：借市集的畫法時用原本的顏色

/* ---------- 卡片的圖（300×200） ---------- */
const xcF = v => +v.toFixed(2);
const xcFlakes = (n, col, seed) => Array.from({length: n}, (_, i) => { const x = (i * 67 + seed * 31) % 296 + 2, y = (i * 41 + seed * 17) % 150 + 4, r = 1.2 + (i % 3) * .7; return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="${(.55 + (i % 4) * .1).toFixed(2)}"/>`; }).join('');
// 薯餅戴聖誕帽：照衣櫃 dollPic 的帽子位置（js/wardrobe.js 的 hatImg），換成卡片上的座標
function xcHat(x, y, w){
  const h = typeof hatImg === 'function' ? hatImg('santa', 'sloth') : '';
  const g = k => { const m = new RegExp(`${k}:(-?[\\d.]+)%`).exec(h); return m ? +m[1] / 100 : null; };
  if (!h || g('left') === null || typeof LOOKS === 'undefined') return null;
  const rot = +((/rotate\((-?[\d.]+)deg\)/.exec(h) || [])[1] || 0);
  return {src: svgSrc(LOOKS.ACCESSORY_SVG.santa), x: x + g('left') * w, y: y + g('top') * w, w: g('width') * w, h: g('height') * w, rot};
}
const XC_DOLL = {x: 96, y: 58, w: 118};   // 第 4 張的薯餅（正方形的圖）
// k：第幾種。回 {bg 背景（只有形狀，存成圖片時直接畫）, doll 要另外疊上去的圖（薯餅、帽子）}
function xcArt(k){
  if (k === 1){   // 雪蛋人：淡藍的天、遠遠的小松樹、下雪
    const pine = (x, y, s) => `<path d="M${x} ${y - 30 * s}l${14 * s} ${22 * s}h${-6 * s}l${10 * s} ${16 * s}h${-36 * s}l${10 * s} ${-16 * s}h${-6 * s}z" fill="#6aa86a"/><path d="M${x - 9 * s} ${y + 8 * s}l${9 * s} ${-14 * s}" stroke="#fff" stroke-width="${2.4 * s}" stroke-linecap="round" opacity=".7"/>`;
    const bg = `<rect width="300" height="200" fill="#d6ebf7"/><rect y="110" width="300" height="90" fill="#e8f3fa"/>`
      + `<path d="M0 132c40-18 90-20 150-10 60-12 110-10 150 6v72H0z" fill="#f4f9fd"/>` + pine(42, 128, 1.1) + pine(72, 136, .8) + pine(252, 130, 1.2) + pine(226, 140, .75)
      + `<path d="M0 158c60-14 120-14 180-6 50-6 90-6 120 2v46H0z" fill="#fff"/>`
      + (typeof xgsBall === 'function' ? xgsBall(150, 146, 34) + xgsBall(150, 92, 24) + xgsBtn(150, 136, 34) + xgsFace(150, 92, 24, true) + xgsHat(150, 92, 24) : '')
      + xcFlakes(26, '#fff', 1);
    return {bg, doll: null};
  }
  if (k === 2){   // 小薑餅人：紅底白點、一個大的兩個小的、拐杖糖和星星
    const dots = Array.from({length: 40}, (_, i) => `<circle cx="${(i * 53) % 300 + 4}" cy="${(i * 37) % 190 + 6}" r="${2 + (i % 3)}" fill="#fff" opacity=".22"/>`).join('');
    const bg = `<rect width="300" height="200" fill="#c9453c"/>${dots}<rect x="20" y="18" width="260" height="164" rx="18" fill="#fbf3e4"/>`
      + `<rect x="28" y="26" width="244" height="148" rx="13" fill="none" stroke="#e8564a" stroke-width="2.4" stroke-dasharray="7 6"/>`
      + `<ellipse cx="150" cy="166" rx="92" ry="7" fill="#e9d9c0"/>`
      + xmGinger(150, 104, 7.6, XC_C) + xmGinger(78, 136, 4.4, XC_C) + xmGinger(222, 136, 4.4, XC_C)
      + xmOrn('cane', 50, 58, 9) + xmOrn('cane', 250, 58, 9) + xmOrn('star', 98, 52, 6) + xmOrn('star', 202, 52, 6) + xmOrn('flake', 150, 30, 5);
    return {bg, doll: null};
  }
  if (k === 3){   // 戴聖誕帽的薯餅：暖暖的屋裡、上面一串燈、旁邊兩個禮物
    const gift = (x, y, w, h, col, rib) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${col}"/><rect x="${x + w / 2 - 3}" y="${y}" width="6" height="${h}" fill="${rib}"/><rect x="${x}" y="${y + h * .35}" width="${w}" height="5" fill="${rib}"/>`
      + `<path d="M${x + w / 2} ${y}c-8-10-16-4-8 0zM${x + w / 2} ${y}c8-10 16-4 8 0z" fill="${rib}"/>`;
    const bg = `<rect width="300" height="200" fill="#f6e4cf"/><rect y="150" width="300" height="50" fill="#e3c39c"/>`
      + Array.from({length: 7}, (_, i) => `<path d="M${i * 46 + 10} 150v50" stroke="#d2ad83" stroke-width="2"/>`).join('')
      + `<ellipse cx="150" cy="178" rx="70" ry="12" fill="#e8564a" opacity=".85"/><ellipse cx="150" cy="178" rx="56" ry="8" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 5" opacity=".7"/>`
      + `<g transform="scale(3)">${xmGarland(-2, 3, 102, 3, 5, 18, XC_C, true)}</g>`
      + gift(30, 136, 44, 34, '#4fa35a', '#ffd75e') + gift(226, 128, 46, 42, '#5b7fc4', '#ff8fbf') + gift(64, 154, 26, 20, '#ffd75e', '#e8564a')
      + xmOrn('star', 268, 56, 7) + xmOrn('star', 30, 64, 5);
    return {bg, doll: Object.assign({d: 'sloth'}, XC_DOLL)};
  }
  // 大聖誕樹（0）：深藍的夜、星星、雪地，樹上掛滿吊飾、燈亮著、樹頂的星星亮
  const o = {}; for (let i = 0; i < XM_SLOTS; i++) o[i] = XM_ORN[(i * 5 + 2) % XM_ORN.length].id;
  const stars = Array.from({length: 22}, (_, i) => `<circle cx="${(i * 71 + 13) % 296 + 2}" cy="${(i * 29 + 7) % 90 + 4}" r="${(.8 + (i % 3) * .5).toFixed(1)}" fill="#fff3c4" opacity="${(.5 + (i % 4) * .12).toFixed(2)}"/>`).join('');
  const bg = `<rect width="300" height="200" fill="#26315f"/><rect y="90" width="300" height="110" fill="#2f3c72"/>${stars}`
    + `<path d="M0 168c50-12 100-14 150-8 52-8 104-6 150 4v36H0z" fill="#eef4fb"/>`
    + xmTree(XC_C, 150, 22, 176, 64, {o, full: 1}, {lit: true, r: 4.6}).svg + xcFlakes(18, '#fff', 3);
  return {bg, doll: null};
}
// 畫在畫面上的卡片（svg，裡面直接放薯餅和帽子的圖）
function xcSvg(k, label){
  const a = xcArt(xcKindOk(k) ? k : 0), dl = a.doll;
  let doll = '';
  if (dl){
    const h = xcHat(dl.x, dl.y, dl.w);
    doll = `<image href="${SPR[dl.d]}" x="${dl.x}" y="${dl.y}" width="${dl.w}" height="${dl.w}" preserveAspectRatio="none"/>`
      + (h ? `<image href="${h.src}" x="${xcF(h.x)}" y="${xcF(h.y)}" width="${xcF(h.w)}" height="${xcF(h.h)}" preserveAspectRatio="none"${h.rot ? ` transform="rotate(${h.rot} ${xcF(h.x + h.w / 2)} ${xcF(h.y + h.h / 2)})"` : ''}/>` : '');
  }
  return `<svg class="xc-art" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice"${label === false ? ' aria-hidden="true"' : ` role="img" aria-label="聖誕卡：${XC_KINDS[k] || XC_KINDS[0]}"`}>${a.bg}${doll}</svg>`;
}
// 白邊的一張（跟旅行明信片同一個框 .tvpc）
const xcCard = (k, label) => `<div class="tvpc xc-pc">${xcSvg(k, label)}</div>`;

/* ---------- 街上的小木屋、攤位裡 ---------- */
// 信封（招牌）：x、y 中間，k 大小
const xcEnv = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-3.6" y="-2.5" width="7.2" height="5" rx=".5" fill="${c.dk('#fff8ec')}" stroke="${c.dk('#c98f56')}" stroke-width=".35"/>`
  + `<path d="M-3.4-2.2L0 .6 3.4-2.2" fill="none" stroke="${c.dk('#c98f56')}" stroke-width=".35" stroke-linejoin="round"/><circle cy=".6" r=".8" fill="${c.dk('#e8564a')}"/></g>`;
function xcHut(cx, L, c){
  const mini = (x, y, bg, fg) => `<rect x="${x}" y="${y}" width="5.4" height="3.8" rx=".4" fill="${c.dk('#fff')}"/><rect x="${x + .5}" y="${y + .5}" width="4.4" height="2.8" rx=".3" fill="${c.dk(bg)}"/>`
    + `<path d="M${x + 2.7} ${y + .9}l1.1 2h-2.2z" fill="${c.dk(fg)}"/>`;
  const dk = c.dk('#9a6431');
  return {
    sign: xcEnv(cx, 45, .95, c),
    goods: `<path d="M${L + 4} 59.4h20" stroke="${dk}" stroke-width=".3"/>` + mini(L + 5, 60, '#26315f', '#4fa35a') + mini(L + 11.3, 60, '#c9453c', '#ffd75e') + mini(L + 17.6, 60, '#d6ebf7', '#6aa86a')
      + xcEnv(L + 9, 66.6, .55, c) + xcEnv(L + 18, 66.6, .55, c),
  };
}
// 攤位裡：一條繩子夾著四張卡片，下面一層放信封
function xcRack(ry, wy, c){
  const dk = c.dk('#9a6431'), y0 = ry + 22, cw = 14, ch = cw * 2 / 3;
  const rope = `<path d="M19 ${y0 - 1}Q50 ${y0 + 2.5} 81 ${y0 - 1}" fill="none" stroke="${dk}" stroke-width=".5"/>`;
  const cards = [0, 1, 2, 3].map(k => {
    const x = 21 + k * 15.4, y = y0 + (k === 1 || k === 2 ? 1.2 : 0);
    return `<rect x="${x - .6}" y="${y - .6}" width="${cw + 1.2}" height="${xcF(ch + 1.2)}" rx=".6" fill="${c.dk('#fff')}"/>`
      + `<svg x="${x}" y="${y}" width="${cw}" height="${xcF(ch)}" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">${xcArt(k).bg}${k === 3 ? `<image href="${SPR.sloth}" x="${XC_DOLL.x}" y="${XC_DOLL.y}" width="${XC_DOLL.w}" height="${XC_DOLL.w}" preserveAspectRatio="none"/>` : ''}</svg>`
      + (c.dark ? `<rect x="${x}" y="${y}" width="${cw}" height="${xcF(ch)}" fill="#1c1640" opacity=".25"/>` : '')
      + `<rect x="${x + cw / 2 - .7}" y="${y - 1.8}" width="1.4" height="3" rx=".4" fill="${c.dk('#c98f56')}"/>`;
  }).join('');
  const shelf = stwR(20, wy - 11, 60, 2.4, 1, c.dk('#e0a85a'));
  const envs = [28, 38, 48, 62, 72].map((x, i) => xcEnv(x, wy - 14.6 - (i % 2) * .8, 1.25, c)).join('');
  return rope + cards + shelf + envs;
}
// 顧攤的娃娃各說一句（攤位原本的招呼 STW_HI 是一間店兩句；這間照顧攤的是誰說）
{ const prev = stwEnter; stwEnter = function(s){
    const r = prev.apply(this, arguments);
    if (s === 'xcard'){
      const ck = $('#stw .stw-clerk'), d = ck && ck.dataset.d;
      if (d && XC_HI[d]) setTimeout(() => { const e = $('#stw .stw-clerk'); if (stwIn === 'xcard' && e) stwSayEl(e, XC_HI[d]); }, 350);
    }
    return r;
  }; }

/* ---------- 攤位的清單 ---------- */
function xcPanel(ds){
  const who = ds.length ? `<p class="stw-who">${andJoin(ds.map(d => DOLL_NAME[d]))}在這裡</p>` : '';
  const rows = XC_KINDS.map((n, k) => `<li class="xc-li"><span class="xc-th">${xcCard(k, false)}</span><span class="xc-nm"><b>${n}</b><button type="button" class="btn y sm" data-stwbuy="${k}" aria-label="寫一張${n}的聖誕卡，${XC_P} 枚幣">${COIN}${XC_P}</button></span></li>`).join('');
  return `${who}<ul class="stw-menu xc-menu">${rows}</ul>
    <p class="bk-note">挑一張，寫一句話，寄給朋友，或送給家裡的一隻娃娃。寄出去才收錢。</p>`;
}
function xcBuy(id){
  const k = +id; if (!xcKindOk(k) || stwIn !== 'xcard' || !xmState) return;   // 沒開市一律買不到
  if (!xmCanBuy(XC_P)) return;
  xcCompose(k);
}

/* ---------- 寫卡片、選寄給誰 ---------- */
let xcDraft = null, xcBusy = false;
const xcDolls = () => { const met = (S.album && S.album.met) || {}; return DOLLS.filter(d => DOLL_N[d] && met[d] && SPR[d]); };
function xcCompose(k){
  const net = typeof sNet === 'function' ? sNet() : null;
  xcDraft = {k, msg: '', to: null, doll: null, friends: net ? null : []};
  xcPaint();
  if (!net) return;
  net.friends().then(l => { if (xcDraft){ xcDraft.friends = l || []; if ($('#sheet .xc-box')) xcPaint(); } })
    .catch(e => { sQuiet('xcard', e); if (xcDraft){ xcDraft.friends = []; if ($('#sheet .xc-box')) xcPaint(); } });
}
function xcPaint(){
  const d = xcDraft; if (!d) return;
  const net = typeof sNet === 'function' ? sNet() : null, left = CARD_DAY - cardMail().pcn.n;
  let fr;
  if (!net) fr = '<p class="bk-note xc-nt">登入、加了好友之後，也可以寄給朋友。</p>';
  else if (!d.friends) fr = '<p class="bk-note xc-nt">找好友中……</p>';
  else if (!d.friends.length) fr = '<p class="bk-note xc-nt">還沒有好友。在帳號那裡輸入朋友的好友碼，加了之後就能寄。</p>';
  else if (left <= 0) fr = `<p class="bk-note xc-nt">今天寄了 ${CARD_DAY} 張明信片和卡片，明天再寄給朋友。</p>`;
  else fr = `<div class="ng-chips">${d.friends.map((f, i) => f.hasMe === false
      ? `<button type="button" class="ng-chip off" disabled aria-label="還沒加你為好友，不能寄">${txSlot(sText(f.name, 12))}</button>`
      : `<button type="button" class="ng-chip ${d.to === f.uid ? 'on' : ''}" data-xcf="${i}" aria-pressed="${d.to === f.uid}">${txSlot(sText(f.name, 12))}</button>`).join('')}</div>
    <p class="bk-note xc-nt">今天還能寄 ${left} 張（跟明信片一起算）。只有收到的朋友看得到。</p>`;
  const ds = xcDolls(), x = xcData();
  const dl = ds.length ? `<div class="ng-chips">${ds.map(n => `<button type="button" class="ng-chip xc-dc ${d.doll === n ? 'on' : ''}" data-xcd="${n}" aria-pressed="${d.doll === n}"><img src="${SPR[n]}" alt="">${DOLL_NAME[n]}</button>`).join('')}</div>` : '<p class="bk-note xc-nt">家裡還沒有娃娃。</p>';
  const dn = d.doll ? `<p class="bk-note xc-nt">${x.g[d.doll] ? `${DOLL_NAME[d.doll]}今年收過你的卡片了，這張牠會收下，不會再回信。` : `明天${DOLL_NAME[d.doll]}會回你一封信。`}</p>` : '';
  const ok = !!(d.doll || d.to);
  openSheet(`<div class="hd">${CARD_ICON}<span>寫聖誕卡片</span><small class="pc-left">${XC_KINDS[d.k]}</small></div><div class="pc-box xc-box">
    <div class="xc-pv">${xcCard(d.k)}</div>
    <div class="al-sec">寫一句話</div>
    <input class="tx-in pc-in xc-tx" type="text" maxlength="${CARD_LEN}" placeholder="想說的話" aria-label="卡片上的話，${CARD_LEN} 字以內">
    <div class="al-sec">寄給朋友</div>${fr}
    <div class="al-sec">送給家裡的娃娃</div>${dl}${dn}</div>
    <div class="ml-ft"><button type="button" class="btn" data-xc="back">換一張</button><button type="button" class="btn y" data-xc="send" ${ok && !xcBusy ? '' : 'disabled'} aria-label="寄出，${XC_P} 枚幣">${xcBusy ? '寄出中……' : `寄出（${XC_P} 枚）`}</button></div>`);
  const inp = $('#sheet .xc-tx');
  if (inp){ inp.value = d.msg; inp.oninput = () => { d.msg = inp.value; }; }
  if (typeof evOpen !== 'undefined') evOpen = false;
  if (typeof alOpen !== 'undefined') alOpen = false;
}
function xcClose(){ xcDraft = null; $('#sheet').hidden = true; if (stwIn === 'xcard') stwAfterBuy(); }
async function xcSend(){
  const d = xcDraft; if (!d || xcBusy) return;
  if (!xmState){ toast('卡片攤收攤了'); xcClose(); return; }
  if (!xmCanBuy(XC_P)) return;
  if (d.doll) return xcGive(d);
  if (d.to) return xcPost(d);
}
// 送給家裡的娃娃：今年第一次就記下來，隔天回信（xcDeliver）；收過了只說一句
function xcGive(d){
  const n = d.doll; if (!DOLL_NAME[n]) return;
  const x = xcData(), again = !!x.g[n];
  S.coins -= XC_P;
  if (!again){ x.g[n] = todayStr(); const m = sText(d.msg, CARD_LEN); if (m) x.m[n] = m; else delete x.m[n]; }
  save(); xcClose();
  if (again){
    if (stwIn === 'xcard' && stwInDolls('xcard').includes(n)) stwSays(n, XC_THANKS);
    toast(`${DOLL_NAME[n]}：「${XC_THANKS}」`);
  } else toast(`卡片送給${DOLL_NAME[n]}了，明天牠會回信`);
}
// 寄給朋友：明信片那一套（一天 3 張共用）。規則擋下來（還沒發布）就說寄不出去，不扣幣、不算張數
async function xcPost(d){
  const net = typeof sNet === 'function' ? sNet() : null;
  if (!net || cardMail().pcn.n >= CARD_DAY) return;
  const f = (d.friends || []).find(x => x.uid === d.to);
  if (!f || f.hasMe === false) return;
  xcBusy = true; xcPaint();
  try {
    const msg = sText(d.msg, CARD_LEN);
    const cid = await net.cardSend({to: d.to, xc: d.k, msg, fromName: net.me.name});
    S.coins -= XC_P; cardMail().pcn.n++;
    if (typeof letterWrote === 'function') letterWrote('pc', d.to, msg, {c: typeof cid === 'string' ? cid : '', xc: d.k});   // 朋友回這張時，留言串最上面畫這張（js/thread.js）
    save(); xcBusy = false; xcClose();
    toast(`聖誕卡寄給${sText(f.name, 12) || '朋友'}了`);
  } catch (e) {
    sQuiet('xcard', e); xcBusy = false;
    toast(e && e.code === 'permission-denied' ? '卡片現在寄不出去，等一下再試試' : sErr(e));
    if ($('#sheet .xc-box')) xcPaint();
  }
}
$('#sheet').addEventListener('click', e => {
  if (!$('#sheet .xc-box') || !xcDraft) return;
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.xcf !== undefined && xcDraft.friends){ const f = xcDraft.friends[+b.dataset.xcf]; if (f && f.hasMe !== false){ xcDraft.to = f.uid; xcDraft.doll = null; xcPaint(); } return; }
  if (b.dataset.xcd !== undefined){ if (DOLL_NAME[b.dataset.xcd]){ xcDraft.doll = b.dataset.xcd; xcDraft.to = null; xcPaint(); } return; }
  if (b.dataset.xc === 'send') xcSend();
  else if (b.dataset.xc === 'back') xcClose();
});

/* ---------- 送給娃娃：存檔、隔天的回信 ---------- */
function xcData(){
  const st = stwData(); let x = st.xc;
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  if (!obj(x)) x = st.xc = {};
  const y = typeof xmYear === 'function' ? xmYear() : null;
  if (!Number.isInteger(x.y)) x.y = y || 0;
  if (!obj(x.g)) x.g = {};
  if (!obj(x.m)) x.m = {};
  if (y && x.y !== y){ xcDeliver(x); x.y = y; x.g = {}; x.m = {}; }   // 新的一年：去年還沒回的信先寄掉，再重新算
  Object.keys(x.g).forEach(d => { if (!DOLL_NAME[d] || typeof x.g[d] !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x.g[d])) delete x.g[d]; });
  Object.keys(x.m).forEach(d => { if (!x.g[d] || typeof x.m[d] !== 'string') delete x.m[d]; });
  return x;
}
// 送卡片那天以後（隔天起）寄回信；寄過的記在 S.mail.s，兩台裝置不會各寄一封（同一天的同一封合併時也會去掉重複）
function xcDeliver(x){
  if (typeof VISIT !== 'undefined' && VISIT) return 0;
  x = x || (stwData().xc);
  if (!x || !x.g || typeof mailInit !== 'function') return 0;
  const t = todayStr(), m = mailInit(); let n = 0;
  Object.keys(x.g).forEach(d => {
    const f = `xcard-${d}-${x.y}`;
    if (!DOLL_NAME[d] || !XC_REPLY[d] || m.s[f] || !(x.g[d] < t)) return;
    m.s[f] = t;
    const k0 = `${d}.xcard.0${x.m && x.m[d] ? '#x=' + encodeURIComponent(x.m[d]) : ''}`;
    m.l.unshift({k: mailStamp(k0), t, r: 0, a: null, g: 0});
    mailTrim(m.l);
    const ar = m.arch[d] = m.arch[d] || [];
    ar.push(`${t}|${k0}`); if (ar.length > MAIL_ARCH) ar.splice(0, ar.length - MAIL_ARCH);
    n++;
  });
  return n;
}
// 信箱怎麼畫這封（js/mail.js 的 mailText 叫）：娃娃那一句；卡片上寫了字，下面一行小字
function xcMailText(d, p){
  return {d, type: 'xcard', title: XC_TITLE, body: XC_REPLY[d] || XC_THANKS, zz: false, note: p && p.x ? `你寫在卡片上的：「${txSlot(mailDec(p.x))}」` : ''};
}
// 兩台裝置合在一起（js/account.js 叫 xmMerge 時順便）：同一年送過的兩邊都算，日子取早的
function xcMerge(st, g){
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  const gx = g && g.xc; if (!obj(gx)) return;
  const mx = obj(st.xc) ? st.xc : null;
  if (!mx || !(mx.y >= gx.y)){ st.xc = JSON.parse(JSON.stringify(gx)); return; }
  if (mx.y !== gx.y) return;
  if (!obj(mx.g)) mx.g = {};
  if (!obj(mx.m)) mx.m = {};
  Object.entries(obj(gx.g) ? gx.g : {}).forEach(([d, t]) => { if (typeof t === 'string' && (!mx.g[d] || t < mx.g[d])){ mx.g[d] = t; if (obj(gx.m) && typeof gx.m[d] === 'string') mx.m[d] = gx.m[d]; } });
}
{ const prev = xmMerge; xmMerge = function(st, g){ const r = prev.apply(this, arguments); try { xcMerge(st, g); } catch (e) { console.info('[xcard] 合併跳過', e); } return r; }; }
function xcTick(){
  try { const x = xcData(); if (xcDeliver(x)){ save(); if (typeof mailBadge === 'function') mailBadge(); } }
  catch (e) { console.info('[xcard] 這一輪跳過', e); }
}

/* ---------- 朋友寄來的聖誕卡：信箱裡的一列 ---------- */
const xcDate = c => (/^\d{4}-\d{2}-\d{2}$/.test(c.t || '') ? `${c.t.slice(0, 4)}年${md(c.t)}` : '');
// 跟旅行明信片一樣在信箱裡點開、收起來（js/mail.js 的 data-mpt）。打開是一張卡：先正面，點一下翻到背面
function xcMailRow(c, i, tag, old){
  const open = mlOpenPc === c.id, w = txSlot(c.w || '朋友'), k = xcKindOk(c.xc) ? c.xc : 0;
  let inner = '';
  if (open){
    inner = `<button type="button" class="xc-flip" data-xcflip data-l="聖誕卡：${XC_KINDS[k]}。點一下翻過來看背面" aria-pressed="false" aria-label="聖誕卡：${XC_KINDS[k]}。點一下翻過來看背面">
        <span class="xc-in"><span class="xc-f">${xcSvg(k, false)}</span><span class="xc-b"><span class="xc-msg">${c.msg ? txSlot(c.msg) : '這張沒有寫字。'}</span><span class="xc-sg">${w}</span><span class="xc-dt">${xcDate(c)}</span></span></span></button>
      <div class="tv-caprow"><p class="tvpc-cap xc-tip">點卡片翻過來</p><button type="button" class="btn sm" data-xcsave="${old ? 'x' : ''}${i}">存成圖片</button></div>`
      + (typeof cardWhenW === 'function' ? mailWhenRow(cardWhenW(c)) : '');
    const th = typeof thHTML === 'function' ? thHTML(c.id, {skipRoot: true}) : '';
    const re = !th && !VISIT && typeof letterOfCard === 'function' && typeof sNet === 'function' && sNet() ? letterOfCard(c) : null;
    if (th) inner += th;
    else if (re && typeof ltKey === 'function') inner += `<div class="lt-row"><button class="btn sm lt-btn" data-ltr="${ltKey(re, () => openMail(true))}">回信</button></div>`;
  }
  return `<div class="ml pc xc-ml ${c.r ? '' : 'unread'} ${open ? 'open' : ''}"><button class="ml-hd" data-mpt${old ? 'x' : ''}="${i}" aria-expanded="${open}"><span class="pc-st">${typeof CARD_ICON !== 'undefined' ? CARD_ICON : ''}</span><span><b>${w}寄來的聖誕卡</b><small>${tag ? MAIL_CAT_NAME.pc + '・' : ''}${cardWhenOf(c)}</small>${open ? '' : `<i>${c.msg ? txSlot(c.msg) : '這張沒有寫字。'}</i>`}</span></button>${open ? `<div class="ml-bd">${inner}</div>` : ''}</div>`;
}
// 紀念冊、朋友面板、留言串點到一張聖誕卡（js/card.js 的 cardShow 轉過來）：信箱開到「明信片」，展開那一張
function xcOpenMail(c, old){
  if (!c) return;
  if (!old && whenSeen(c)){ save(); mailBadge(); }
  mailCat = 'pc'; mlOpenIx = -1; mlOpenX = -1; mlOpenPc = c.id;
  openMail(true);
  const card = $('#sheet .ml.open'); if (card) card.scrollIntoView({block: 'nearest'});
}
// 留言串最上面那張的小圖（js/thread.js 的 thFace）
const xcThumb = k => (xcKindOk(k) ? {img: xcCard(k, false), big: xcCard(k), place: '聖誕卡'} : null);
$('#sheet').addEventListener('click', e => {
  const f = e.target.closest('[data-xcflip]');
  if (f){
    const on = !f.classList.contains('back');
    f.classList.toggle('back', on); f.setAttribute('aria-pressed', String(on));
    f.setAttribute('aria-label', on ? '卡片的背面。點一下翻回正面' : f.dataset.l || '聖誕卡');
    const tip = f.parentElement && f.parentElement.querySelector('.xc-tip'); if (tip) tip.textContent = on ? '點卡片翻回正面' : '點卡片翻過來';
    return;
  }
  const s = e.target.closest('[data-xcsave]');
  if (s){
    const v = s.dataset.xcsave, c = v[0] === 'x' ? (typeof cardOld !== 'undefined' ? cardOld[+v.slice(1)] : null) : mailPcs()[+v];
    if (c) xcSaveClick(s, c);
  }
});

/* ---------- 存成圖片：正面、背面的字、署名和日期（跟旅行明信片的 tvCardShot 同一個樣子） ---------- */
async function xcShot(c){
  const k = xcKindOk(c.xc) ? c.xc : 0, a = xcArt(k);
  const W = 960, pad = 30, cw = 900, ch = 600, bd = 14, rad = 16, iw = cw - bd * 2, ih = ch - bd * 2;
  const from = typeof tvPlain === 'function' ? tvPlain(c.w || '朋友') : String(c.w || '朋友'), date = xcDate(c), mark = '薯餅的小窩';
  const body = (c.msg ? String(c.msg) : '').split('\n').filter(l => l.trim());
  const sig = [from, date].filter(Boolean).join('　');
  if (typeof cvFonts === 'function') await Promise.all([cvFonts([sig, mark], 'head'), body.length ? cvFonts(body, 'body') : null]);
  const fam = (t, w) => (typeof cvFam === 'function' ? cvFam(t, w) : 'sans-serif');
  const ink = '#23264a', soft = '#5a5c78', fh = (z, t) => `800 ${z}px ${fam(t, 'head')}`, fb = (z, t) => `400 ${z}px ${fam(t, 'body')}`;
  const BZ = 34, BL = 56, tw = cw - 40;
  const m = document.createElement('canvas').getContext('2d'), lines = [];
  body.forEach(l => { m.font = fb(BZ, l); (typeof tvWrap === 'function' ? tvWrap(m, l, tw) : [l]).forEach(x => lines.push([x, l])); });
  const backY = pad + ch + 40, sigY = backY + 48 + lines.length * BL + 28, H = sigY + 72;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fbf6ea'; ctx.fillRect(0, 0, W, H);
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  ctx.save(); ctx.fillStyle = '#fff';
  ctx.shadowColor = 'rgba(35,38,74,.16)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 20; rr(pad, pad, cw, ch, rad); ctx.fill();
  ctx.shadowColor = 'rgba(35,38,74,.2)'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 8; rr(pad, pad, cw, ch, rad); ctx.fill();
  ctx.restore();
  const ix = pad + bd, iy = pad + bd, sx = iw / 300, sy = ih / 200;
  ctx.save(); rr(ix, iy, iw, ih, rad - bd / 2); ctx.clip();
  let drew = 0; const skipped = [];
  const bg = await loadImg(svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" width="${iw}" height="${ih}" preserveAspectRatio="xMidYMid slice">${a.bg}</svg>`));
  if (photoImgOk(bg)){ ctx.drawImage(bg, ix, iy, iw, ih); if (photoClean(cv)) drew++; else { skipped.push('卡片'); ctx.fillStyle = '#dfe3f0'; ctx.fillRect(ix, iy, iw, ih); } }
  else skipped.push('卡片');
  if (a.doll){
    const dl = a.doll, im = await loadImg(SPR[dl.d]);
    if (photoImgOk(im)){
      ctx.drawImage(im, ix + dl.x * sx, iy + dl.y * sy, dl.w * sx, dl.w * sy); drew++;
      const h = xcHat(dl.x, dl.y, dl.w), hm = h && await loadImg(h.src);
      if (h && photoImgOk(hm)){
        const cx = ix + (h.x + h.w / 2) * sx, cy = iy + (h.y + h.h / 2) * sy;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(h.rot * Math.PI / 180); ctx.drawImage(hm, -h.w * sx / 2, -h.h * sy / 2, h.w * sx, h.h * sy); ctx.restore();
      } else skipped.push('聖誕帽');
    } else skipped.push(DOLL_NAME[dl.d]);
  }
  ctx.restore();
  ctx.textBaseline = 'alphabetic';
  // 背面：一條細線，下面是寫的話，最後署名和日期靠右
  ctx.strokeStyle = 'rgba(35,38,74,.14)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pad + 20, backY); ctx.lineTo(pad + cw - 20, backY); ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = ink;
  if (lines.length) lines.forEach(([t, l], i) => { ctx.font = fb(BZ, l); ctx.fillText(t, pad + 20, backY + 48 + i * BL + 12); });
  if (sig){ ctx.textAlign = 'right'; ctx.fillStyle = soft; ctx.font = fh(28, sig); ctx.fillText(sig, pad + cw - 20, sigY, cw - 40); }
  ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(90,92,120,.7)'; ctx.font = fh(22, mark); ctx.fillText(mark, W - pad, H - 22);
  if (!photoClean(cv)){ console.info('[xcard] 畫布讀不回來', skipped); return null; }
  return {canvas: cv, dolls: [], guests: [], skipped, drew, name: `聖誕卡-${XC_KINDS[k]}`};
}
async function xcSaveClick(b, c){
  if (b.disabled) return;
  b.disabled = true; b.textContent = '做圖片中…';
  let shot = null;
  try { shot = await xcShot(c); } catch (e) { console.info('[xcard] 沒存成', e); }
  if (b.isConnected){ b.disabled = false; b.textContent = '存成圖片'; }
  if (!shot || !shot.drew){ toast('沒存成，再試一次'); return; }
  photoPreview(shot);
}

setInterval(xcTick, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) xcTick(); });
xcTick();
