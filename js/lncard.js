/* ================= 年貨大街的賀年卡攤（2026-12-25 做；規格：~/Desktop/GitHub收藏/薯餅小窩/年貨大街第一批_規格_1222.md 5-5、5-5b） =================
   照聖誕市集的卡片攤（js/xcard.js），這一批只有平面卡：
   - 賀年卡一張 2 枚，四種（LC_KINDS）。可以配：卡片上站誰（最多 3 隻）、信封（紅、金、牛皮紙）、封蠟上是誰；寫一句話，寄出成功才扣幣
     1. 寄給朋友：走明信片那一套（js/card.js），一天 3 張跟明信片共用。雲端卡面跟聖誕卡同一格 xc：300000～599999 是賀年卡，
        減掉 300000 照聖誕卡同一套拆（lcDec），種類 4～9 當第 0 種。規則要先發布（okCardFace 放寬到 599999），沒發布時寄不出去、不扣幣
     2. 送給家裡的娃娃：隔天牠回一封信，信裡先是牠自己畫的卡片（img/lncard/<娃娃>.svg，貼一張牠的去背照片），下面一句話。同一隻一年回一次
   - 收到的人：先看到信封，點封蠟，卡片滑出來（樣式和動作用 js/xcard.js 的信封：.xe、.xc-flip、data-xcback、data-xcsave）
   - 娃娃畫的卡片：大街期間貼在冰箱門上（小小的，畫在冰箱的 SVG 裡，拍照也拍得到）；打開冰箱最下面看得到收過的每一張，點了放大。收攤以後冰箱裡、信箱裡都還在
   存檔：S.album.street.lny.c = {y: 哪一年, s: {娃娃: 送卡片的日子}, m: {娃娃: 卡片上寫的話}}；S.album.street.lny.g = {娃娃: 收到牠畫的卡片的日子}（第三批的紀念冊會用）；
     回信寄了沒記在 S.mail.s 的 lncard-娃娃-年。朋友寄來的放 S.mail.pc，跟聖誕卡同一格 xc。
   js/xcard.js 只多了 xcShot 的第二個參數，聖誕卡的畫法、編碼、寄送都沒有動。
   四種平面卡的圖是開發畫的，使用者 12/25 定案。 */

const LC_BASE = 300000, LC_P = 2;
const LC_KINDS = ['大紅燈籠', '舞獅', '貼春聯', '金桔'];
const LC_DEF = [['piggy'], ['dino', 'dog'], ['sloth', 'moodeng'], ['nyanko', 'platy']];   // 沒選娃娃時，卡片原本的娃娃
const LC_ENV = [
  {n: '紅', b: '#c9413c', f: '#b5342f', i: '#7c2320', l: '#f0a03c', w: '#e0a92c'},
  {n: '金', b: '#eec262', f: '#e2b04a', i: '#b98a30', l: '#fff0c0', w: '#c8322c'},
  {n: '牛皮紙', b: '#d4ae80', f: '#c69d6d', i: '#9a7750', l: '#ecd4b0', w: '#c8322c'},
];
// 娃娃收到賀年卡回的話（T6，12/22 定案），寫在牠自己畫的卡片下面
const LC_REPLY = {
  sloth: '收到你的賀年卡了耶～新年快樂！希望今年也可以跟你一起慢慢過 (´▽`)', egg: '賀年卡收到了，新年快樂。今年我想躺久一點，也祝你躺得到。', dog: '汪！收到卡片我轉了三圈！新年快樂，今年我也最喜歡你！',
  moodeng: '誰說我在等卡片了！！新年快樂，今年也不准忘記我！', nyanko: '本大爺才沒有把卡片看三遍。祝你今年吃得好、睡得好，跟本大爺一樣。', dino: '嘿嘿，恭喜發財！紅包我不拿，今年你多陪我玩就好啦！',
  snoopy: '收到賀年卡，新的一章就從今天開始寫。新年快樂，你會是主角。', piggy: '新年快樂。祝你今年荷包滿滿，零錢不夠的時候記得來找我。', platy: '我慢慢看了好久才看完，新年快樂喔。今年也想跟你一起吃好吃的。',
};
const LC_TITLE = '謝謝你的賀年卡';
// 規格沒列到的字，使用者 12/25 定案（都是照聖誕卡現有的句子換掉「聖誕」）
const LC_TMP = {compose: '寫賀年卡', from: w => `${w}寄來的賀年卡`, place: '賀年卡', closed: '賀年卡攤收攤了', hand: d => `${DOLL_NAME[d]}自己畫的賀年卡`, fridge: '娃娃畫的賀年卡'};

/* ---------- 卡面的整數 ---------- */
const lcIs = n => Number.isInteger(n) && n >= LC_BASE && n < LC_BASE + 300000;
const lcEnc = o => LC_BASE + xcEnc({k: o.k >= 0 && o.k < LC_KINDS.length ? o.k : 0, e: o.e, s: o.s, own: o.own});
function lcDec(n){
  const x = xcDec(lcIs(n) ? n - LC_BASE : 0), k = x.k < LC_KINDS.length ? x.k : 0;   // 範圍裡每一個整數都拆得出合法的卡：種類 4～9 當第 0 種
  const ds = x.own.length ? x.own : LC_DEF[k].slice();
  return {k, e: x.e, s: x.s, own: x.own, ds, seal: x.s || ds[0]};
}

/* ---------- 四種平面卡（300×200，回 {defs, items}，跟 xcArt 同一個格式） ---------- */
const LC_C = () => lnC(LN_FLAT, false);
const LC_RED = '#d8392f', LC_DEEP = '#b02a26', LC_GOLD = '#f2c14e', LC_CREAM = '#fdf3e0', LC_LEAF = '#4f9a55';
// 一片色紙：下面錯開一點影子
const lcP = (d, fill, dy = 2) => `<path d="${d}" fill="#5a2a1e" opacity=".18" transform="translate(0 ${dy})"/><path d="${d}" fill="${fill}"/>`;
// 梅花
const lcBloom = (x, y, r, col = '#f58fa5') => [0, 72, 144, 216, 288].map(a => { const t = a * Math.PI / 180; return `<circle cx="${xcF(x + Math.sin(t) * r * .62)}" cy="${xcF(y - Math.cos(t) * r * .62)}" r="${xcF(r * .5)}" fill="${col}"/>`; }).join('') + `<circle cx="${x}" cy="${y}" r="${xcF(r * .26)}" fill="${LC_GOLD}"/>`;
// 祥雲：三圈圓疊在一起
const lcCloud = (x, y, k, col) => lcP(`M${xcF(x - 26 * k)} ${y}a${xcF(9 * k)} ${xcF(9 * k)} 0 0 1 ${xcF(9 * k)} ${xcF(-12 * k)}a${xcF(13 * k)} ${xcF(13 * k)} 0 0 1 ${xcF(24 * k)} ${xcF(-3 * k)}a${xcF(10 * k)} ${xcF(10 * k)} 0 0 1 ${xcF(17 * k)} ${xcF(15 * k)}z`, col, 1.6 * k);
// 窗格花的角
const lcFret = (x, y, sx, sy) => `<path d="M${x} ${y + 26 * sy}V${y}H${x + 26 * sx}M${x + 7 * sx} ${y + 20 * sy}V${y + 7 * sy}H${x + 20 * sx}M${x + 7 * sx} ${y + 13 * sy}H${x + 13 * sx}V${y + 7 * sy}" fill="none" stroke="${LC_GOLD}" stroke-width="2.2"/>`;
const lcRound = k => (k === 'l' ? 1 : -1);
// 倒著貼的春字（跟新年版封面一樣倒過來）
const lcSpring = (x, y, r) => `<g transform="translate(${x} ${y})"><rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" rx="2" transform="translate(0 1.6) rotate(45)" fill="#5a1a16" opacity=".25"/><rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" rx="2" transform="rotate(45)" fill="${LC_RED}"/><rect x="${xcF(-r + 2.4)}" y="${xcF(-r + 2.4)}" width="${xcF(r * 2 - 4.8)}" height="${xcF(r * 2 - 4.8)}" rx="1.4" transform="rotate(45)" fill="none" stroke="${LC_GOLD}" stroke-width="1.2"/>`
  + `<text transform="rotate(180)" y="${xcF(r * .42)}" text-anchor="middle" font-size="${xcF(r * 1.2)}" font-weight="800" fill="${LC_GOLD}">春</text></g>`;
// 鞭炮一串
const lcCrackers = (x, y, n) => `<path d="M${x} ${y}v${n * 9 + 4}" stroke="${LC_GOLD}" stroke-width="1.6"/>` + Array.from({length: n}, (_, i) => `<g transform="translate(${x} ${y + 7 + i * 9})"><rect x="-9" y="-3.4" width="8" height="7.4" rx="1.6" fill="${LC_RED}" transform="rotate(14)"/><rect x="1" y="-3.4" width="8" height="7.4" rx="1.6" fill="${LC_RED}" transform="rotate(-14)"/><path d="M-9 -.4h8M1 -.4h8" stroke="${LC_GOLD}" stroke-width="1.3"/></g>`).join('')
  + `<path d="M${x - 5} ${y + n * 9 + 6}l5 8 5-8z" fill="${LC_GOLD}"/>`;
function lcLion(){
  // 舞獅：正面的大頭。毛邊、獨角、耳朵、大眼睛、張開的嘴、鬍子；身體的布披在後面往右拖
  const f = xcF, fur = (cx, cy, rx, ry, n, r, col, a0 = 0, a1 = 360) => Array.from({length: n}, (_, i) => { const t = (a0 + (a1 - a0) * i / (n - (a1 - a0 < 360 ? 1 : 0))) * Math.PI / 180; return `<circle cx="${f(cx + Math.cos(t) * rx)}" cy="${f(cy + Math.sin(t) * ry)}" r="${r}" fill="${col}"/>`; }).join('');
  const body = lcP('M170 92Q214 74 244 96Q262 112 258 148Q246 158 236 148Q226 160 214 150Q202 160 190 150Q176 158 168 146z', '#f2a12e', 3)
    + '<path d="M186 88q-4 32 2 60M210 84q0 34 2 64M234 92q4 28 1 54" stroke="#d8392f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M178 120q20 8 40 0t38 2" stroke="#fff3d6" stroke-width="3.4" fill="none" stroke-dasharray="1 7" stroke-linecap="round"/>'
    + '<path d="M254 104q18-6 20-22 8 14-2 28-8 8-16 6z" fill="#fff6e6"/>'
    + [[196, 152], [240, 150]].map(([x, y]) => `<path d="M${x - 8} ${y - 8}h16l1 20h-18z" fill="#f2a12e"/><path d="M${x - 9} ${y + 9}h18" stroke="#fff6e6" stroke-width="5" stroke-linecap="round" stroke-dasharray=".1 5"/><path d="M${x - 9} ${y + 12}h18q3 7-3 7h-12q-6 0-3-7z" fill="#2f2a3a"/>`).join('');
  const head = fur(138, 100, 50, 44, 22, 9.5, '#5a2a1e').replace(/<circle/g, '<circle opacity=".14" transform="translate(0 4)"') + fur(138, 100, 50, 44, 22, 9.5, '#fff6e6')
    + '<path d="M92 66q-16-18-24-2-4 18 16 22zM184 66q16-18 24-2 4 18-16 22z" fill="#d8392f"/><path d="M88 68q-9-9-13-1-1 9 9 11zM188 68q9-9 13-1 1 9-9 11z" fill="#f58fa5"/>'
    + '<ellipse cx="138" cy="98" rx="49" ry="42" fill="#d8392f"/>'
    + '<path d="M138 34q-9 12-7 26h14q2-14-7-26z" fill="#f2c14e"/><path d="M133 50h10M132 56h12" stroke="#d99a1c" stroke-width="1.6"/>'
    + '<path d="M96 80q12-22 34-14-2 14-14 18-12 3-20-4zM180 80q-12-22-34-14 2 14 14 18 12 3 20-4z" fill="#f2c14e"/>' + fur(114, 68, 15, 5, 6, 3.6, '#fff6e6', 190, 350) + fur(162, 68, 15, 5, 6, 3.6, '#fff6e6', 190, 350)
    + [115, 161].map(x => `<circle cx="${x}" cy="84" r="11.5" fill="#fff"/><circle cx="${x + (x < 138 ? 2 : -2)}" cy="85" r="6.6" fill="#2a1a2e"/><circle cx="${x + (x < 138 ? 4 : 0)}" cy="82" r="2.2" fill="#fff"/><path d="M${x - 11} 79q11-9 22 0" stroke="#2a1a2e" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('')
    + '<path d="M126 98q12-8 24 0 2 8-6 9h-12q-8-1-6-9z" fill="#f2c14e"/><circle cx="133" cy="101" r="1.8" fill="#b02a26"/><circle cx="143" cy="101" r="1.8" fill="#b02a26"/>'
    + '<circle cx="100" cy="104" r="7" fill="#f2a12e"/><circle cx="176" cy="104" r="7" fill="#f2a12e"/><circle cx="100" cy="104" r="3" fill="#fff3d6"/><circle cx="176" cy="104" r="3" fill="#fff3d6"/>'
    + '<path d="M108 112q30 12 60 0 2 26-30 28-32-2-30-28z" fill="#7a1d1a"/><path d="M118 131q20-12 40 0-8 9-20 9t-20-9z" fill="#f58fa5"/><path d="M112 114l5 8 6-6zM164 114l-5 8-6-6z" fill="#fff"/>'
    + '<path d="M106 111q32 13 64 0" fill="none" stroke="#fff6e6" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 7"/>'
    + fur(138, 142, 26, 6, 8, 6, '#fff6e6', 10, 170);
  return {body, head};
}
function lcArt(k, ds, o){
  o = o || {}; const u = o.u || 0, c = LC_C(), f = xcF;
  const lattice = (col, op) => { let s = ''; for (let y = 0; y < 220; y += 26) for (let x = (y / 26 % 2) * 13; x < 320; x += 26) s += `<path d="M${x} ${y - 11}l11 11-11 11-11-11z"/>`; return `<g fill="none" stroke="${col}" stroke-width="1.4" opacity="${op}">${s}</g>`; };
  if (k === 1){   // 舞獅：米黃的天、放射的光、兩邊鞭炮
    const rays = Array.from({length: 14}, (_, i) => { const a = (i * 25.7 - 180) * Math.PI / 180, b = a + .2; return `<path d="M150 118L${f(150 + Math.cos(a) * 260)} ${f(118 + Math.sin(a) * 260)}L${f(150 + Math.cos(b) * 260)} ${f(118 + Math.sin(b) * 260)}z"/>`; }).join('');
    const {body, head} = lcLion();
    const bg = `<rect width="300" height="200" fill="#ffe3a6"/><g fill="#fff3d0" opacity=".75">${rays}</g>` + lcCloud(52, 52, .8, '#fff6e4') + lcCloud(256, 44, .7, '#fff6e4')
      + lcCrackers(20, 0, 7) + lcCrackers(280, 0, 7) + lcP('M0 162Q80 152 150 160T300 158V200H0z', LC_RED, -2)
      + Array.from({length: 26}, (_, i) => `<rect x="${f(xcR(i, 41) * 290)}" y="${f(166 + xcR(i, 42) * 30)}" width="4" height="2.4" rx=".6" fill="${i % 3 ? LC_GOLD : '#f58fa5'}" opacity=".8" transform="rotate(${Math.floor(xcR(i, 43) * 90)} ${f(xcR(i, 41) * 290)} ${f(166 + xcR(i, 42) * 30)})"/>`).join('');
    return {defs: '', items: [bg, `<g transform="translate(-6 8)">${body}</g>`, `<g transform="translate(-6 8)">${head}</g>`, ...xcPut(ds, [[[238, 194, 56]], [[48, 194, 56], [244, 194, 56]], [[44, 194, 52], [252, 194, 52], [204, 197, 44]]])]};
  }
  if (k === 2){   // 貼春聯：紅大門、門框兩邊的春聯、倒著貼的春字、門口兩盆金桔
    const brick = Array.from({length: 9}, (_, r) => Array.from({length: 8}, (_, i) => `<rect x="${i * 42 - (r % 2) * 21}" y="${r * 18}" width="40" height="16" rx="2"/>`).join('')).join('');
    const nail = [2, 3].map(r => [0, 1].map(i => `<circle cx="${112 + i * 14}" cy="${72 + r * 22}" r="2.4"/><circle cx="${188 - i * 14}" cy="${72 + r * 22}" r="2.4"/>`).join('')).join('');
    const bg = `<rect width="300" height="200" fill="#ead9c2"/><g fill="#e2cdb1">${brick}</g>`
      + lcP('M66 26H234V166H66z', '#8a4f2c', 3) + '<path d="M58 22h184v14H58z" fill="#a8653a"/><path d="M50 12Q150 -2 250 12L242 24H58z" fill="#6b4a5a"/><path d="M50 12Q150 -2 250 12" fill="none" stroke="#8a6474" stroke-width="3"/>'
      + `<rect x="98" y="44" width="51" height="122" fill="${LC_RED}"/><rect x="151" y="44" width="51" height="122" fill="${LC_RED}"/><rect x="98" y="44" width="104" height="122" fill="none" stroke="${LC_DEEP}" stroke-width="3"/><path d="M150 44v122" stroke="${LC_DEEP}" stroke-width="2.6"/>`
      + `<g fill="${LC_GOLD}">${nail}</g>` + [143, 157].map(x => `<circle cx="${x}" cy="122" r="4.6" fill="none" stroke="${LC_GOLD}" stroke-width="2.4"/>`).join('')
      + lnCouplet(73, 46, c, 9.2) + lnCouplet(208.6, 46, c, 9.2)
      + lcSpring(124, 88, 12) + lcSpring(176, 88, 12)
      + lnRound(40, 28, 7.6, c, '#e8443a', false) + lnRound(260, 28, 7.6, c, '#e8443a', false)
      + lcP('M0 164H300V200H0z', '#cdb79a', -2) + '<path d="M70 166h160l10 14H60z" fill="#b9a284"/><path d="M60 180h180" stroke="#a08a6c" stroke-width="2"/>'
      + lnKumquat(24, c, 186, 5.4) + lnKumquat(276, c, 186, 5.4);
    return {defs: '', items: [bg, ...xcPut(ds, [[[150, 188, 62]], [[116, 190, 58], [186, 190, 58]], [[150, 192, 54], [94, 190, 52], [206, 190, 52]]])]};
  }
  if (k === 3){   // 金桔：淡綠的底，中間一大盆結滿的金桔，掛小紅包
    const leaf = [[150, 70, 46], [112, 88, 32], [188, 88, 32], [128, 52, 28], [174, 50, 28], [150, 100, 36]];
    const fr = [[118, 60], [138, 44], [162, 42], [184, 56], [104, 84], [128, 78], [152, 68], [174, 78], [198, 88], [116, 106], [142, 98], [166, 104], [188, 110], [148, 122], [92, 100]];
    const bg = `<rect width="300" height="200" fill="#e9f0da"/>` + `<circle cx="150" cy="84" r="82" fill="#f6f7e6"/>`
      + [[36, 40], [264, 40], [30, 118], [270, 118]].map(([x, y], i) => lcBloom(x, y, i < 2 ? 13 : 10)).join('')
      + lcP('M0 160Q150 148 300 160V200H0z', '#f3c9a0', -2) + '<path d="M0 172Q150 160 300 172" stroke="#e3ad7a" stroke-width="2" stroke-dasharray="6 6" fill="none"/>'
      + `<path d="M150 112v36" stroke="#8a5a3a" stroke-width="8" stroke-linecap="round"/>`
      + leaf.map(([x, y, r]) => `<circle cx="${x}" cy="${y + 3}" r="${r}" fill="#2f5a34" opacity=".25"/>`).join('') + leaf.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? '#5aa45e' : LC_LEAF}"/>`).join('')
      + Array.from({length: 22}, (_, i) => { const x = 100 + xcR(i, 51) * 100, y = 36 + xcR(i, 52) * 78; return `<path d="M${f(x)} ${f(y)}q6-7 12-2-5 6-12 2z" fill="#7cbf74" transform="rotate(${Math.floor(xcR(i, 53) * 360)} ${f(x)} ${f(y)})"/>`; }).join('')
      + fr.map(([x, y]) => `<circle cx="${x}" cy="${y + 1.6}" r="8" fill="#2f5a34" opacity=".22"/><circle cx="${x}" cy="${y}" r="8" fill="#ff9a2e"/><circle cx="${x - 2.4}" cy="${y - 2.6}" r="2.2" fill="#ffd08a"/><path d="M${x} ${y - 8}q3-4 6-2" stroke="#3f7f45" stroke-width="1.8" fill="none" stroke-linecap="round"/>`).join('')
      + [[106, 116], [194, 60], [160, 86]].map(([x, y], i) => `<g transform="rotate(${[8, -7, 5][i]} ${x} ${y})"><path d="M${x} ${y - 14}v8" stroke="${LC_GOLD}" stroke-width="1.4"/><rect x="${x - 7}" y="${y - 7}" width="14" height="20" rx="1.8" fill="${LC_RED}"/><path d="M${x - 7} ${y - 1}q7 6 14 0" stroke="${LC_DEEP}" stroke-width="1.2" fill="none"/><circle cx="${x}" cy="${y + 4}" r="2.8" fill="${LC_GOLD}"/></g>`).join('')
      + lcP('M112 140H188L180 180H120z', LC_RED, 3) + `<rect x="107" y="134" width="86" height="12" rx="4" fill="#e85a4c"/><path d="M116 160h68" stroke="${LC_GOLD}" stroke-width="3"/>`
      + `<path d="M150 146l-15-8q-5 8 0 15zM150 146l15-8q5 8 0 15z" fill="${LC_GOLD}"/><path d="M148 148l-7 15M152 148l7 15" stroke="${LC_GOLD}" stroke-width="3.4" stroke-linecap="round"/><circle cx="150" cy="146" r="4.4" fill="#d99a1c"/>`;
    return {defs: '', items: [bg, ...xcPut(ds, [[[238, 190, 58]], [[62, 190, 58], [238, 190, 58]], [[56, 190, 54], [244, 190, 54], [204, 195, 46]]])]};
  }
  // 大紅燈籠（0）：紅底、米白的框、中間一個大燈籠，兩邊小燈籠、梅花、祥雲
  const bg = `<rect width="300" height="200" fill="${LC_RED}"/>${lattice('#f0a03c', .35)}` + lcP('M22 18H278V182H22z', LC_CREAM, 2) + `<rect x="28" y="24" width="244" height="152" fill="none" stroke="${LC_GOLD}" stroke-width="1.6"/>`
    + lcFret(33, 29, 1, 1) + lcFret(267, 29, -1, 1)
    + `<path d="M22 118q26-4 40-26 8-12 4-28M46 106q14 0 26 8M60 90q14-6 22-2" fill="none" stroke="#7a4a3a" stroke-width="3" stroke-linecap="round"/>` + [[66, 66, 8], [52, 88, 7], [74, 112, 8], [84, 86, 7], [38, 112, 6]].map(([x, y, r]) => lcBloom(x, y, r)).join('') + '<circle cx="60" cy="76" r="2.6" fill="#f58fa5"/><circle cx="66" cy="104" r="2.4" fill="#f58fa5"/>'
    + lnRound(222, 24, 7.4, c, '#ff9a3c', false) + lnRound(248, 24, 9.6, c, '#e8443a', false)
    + lnRound(150, 8, 17.6, c, '#e8443a', false) + '<path d="M150 31c-13 8-13 47 0 62M150 31c13 8 13 47 0 62" stroke="#b8282a" stroke-width="0" fill="none"/><ellipse cx="131" cy="50" rx="6" ry="11" fill="#fff" opacity=".28" transform="rotate(14 131 50)"/>'
    + `<clipPath id="lcb${u}"><rect x="22" y="18" width="256" height="164"/></clipPath><g clip-path="url(#lcb${u})">` + lcCloud(50, 184, 1.5, '#f6b7a6') + lcCloud(130, 188, 1.3, '#f2c14e') + lcCloud(204, 186, 1.4, '#f6b7a6') + lcCloud(268, 188, 1.3, '#f2c14e') + '</g>';
  return {defs: '', items: [bg, ...xcPut(ds, [[[226, 180, 72]], [[82, 180, 66], [222, 180, 66]], [[72, 180, 60], [230, 180, 60], [184, 184, 48]]])]};
}
function lcSvg(n, label, o){
  const x = lcDec(n), u = ++xcU, a = lcArt(x.k, x.ds, Object.assign({u}, o));
  return `<svg class="xc-art" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice"${label === false ? ' aria-hidden="true"' : ` role="img" aria-label="賀年卡：${LC_KINDS[x.k]}"`}><defs>${a.defs}</defs>${xcItems(a.items, false)}</svg>`;
}
const lcCard = (n, label, o) => `<div class="tvpc xc-pc">${lcSvg(n, label, o)}</div>`;
// 留言串最上面那張的小圖（js/thread.js 的 thFace）
const lcThumb = n => (lcIs(n) ? {img: lcCard(n, false), big: lcCard(n), place: LC_TMP.place} : null);

/* ---------- 信封：跟聖誕卡同一套，顏色換成紅、金、牛皮紙，郵票換成小燈籠 ---------- */
function lcEnvSvg(e, seal, u){
  const c = LC_ENV[e] || LC_ENV[0];
  const back = `<rect x="30" y="52" width="240" height="144" rx="4" fill="${c.i}"/><g class="xe-fo"><path d="M30 52L150 14 270 52z" fill="${c.f}"/><path d="M44 52L150 22 256 52" fill="none" stroke="${c.l}" stroke-width="1.2" opacity=".5"/></g>`;
  const front = `<path d="M30 52L150 124 30 196z" fill="${c.b}"/><path d="M270 52L150 124 270 196z" fill="${c.b}"/><path d="M30 196L150 110 270 196z" fill="${c.f}"/>`
    + `<path d="M30 52L150 124 270 52M30 196L150 110 270 196" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="1"/>`
    + `<rect x="226" y="162" width="30" height="26" fill="#fffdf6"/><rect x="229" y="165" width="24" height="20" fill="none" stroke="#e8564a" stroke-width=".8" stroke-dasharray="2 1.5"/>` + lnRound(241, 165, 2.5, LC_C(), '#e8443a', false)
    + `<g class="xe-fc"><path d="M30 52L150 136 270 52z" fill="${c.f}"/><path d="M30 52L150 136 270 52" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="1.2"/></g>`
    + `<g class="xe-sl">${xcSealSvg(seal, 150, 128, 20, u, c.w)}</g>`;
  return {back, front};
}
function lcEnvMini(e, seal){
  const u = ++xcU, v = lcEnvSvg(e, seal, u);
  return `<svg class="xc-env" viewBox="20 40 260 160" role="img" aria-label="${(LC_ENV[e] || LC_ENV[0]).n}色信封，封蠟是${DOLL_NAME[seal] || ''}">${v.back}${v.front}</svg>`;
}
function lcEnvelope(n, inner, sealed, id){
  const x = lcDec(n), u = ++xcU, v = lcEnvSvg(x.e, x.seal, u);
  return `<div class="xe ${sealed ? '' : 'op out'}" data-xe="${id || ''}"><svg class="xe-bk" viewBox="0 0 300 200" aria-hidden="true">${v.back}</svg><div class="xe-card">${inner}</div>`
    + `<button type="button" class="xe-fr" aria-label="${LC_ENV[x.e].n}色的信封，封蠟是${DOLL_NAME[x.seal] || ''}。點封蠟打開"${sealed ? '' : ' disabled tabindex="-1" aria-hidden="true"'}><svg viewBox="0 0 300 200" aria-hidden="true">${v.front}</svg></button></div>`;
}

/* ---------- 攤位裡、清單 ---------- */
// 一條繩子夾著四種卡，下面一層放紅包袋一樣的信封
function lcGoods(ry, wy, c){
  const y0 = ry + 27, cw = 14, ch = cw * 2 / 3;
  const rope = `<path d="M19 ${y0 - 1}Q50 ${y0 + 2.5} 81 ${y0 - 1}" fill="none" stroke="${c.wdd}" stroke-width=".5"/>`;
  const cards = LC_KINDS.map((_, k) => {
    const x = 21 + k * 15.4, y = y0 + (k === 1 || k === 2 ? 1.2 : 0), a = lcArt(k, LC_DEF[k], {u: ++xcU});
    return `<rect x="${x - .6}" y="${y - .6}" width="${cw + 1.2}" height="${xcF(ch + 1.2)}" rx=".6" fill="${c.pap}"/>`
      + `<svg x="${x}" y="${y}" width="${cw}" height="${xcF(ch)}" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice"><defs>${a.defs}</defs>${xcItems(a.items, false)}</svg>`
      + (c.dark ? `<rect x="${x}" y="${y}" width="${cw}" height="${xcF(ch)}" fill="#1c1640" opacity=".25"/>` : '')
      + `<rect x="${x + cw / 2 - .7}" y="${y - 1.8}" width="1.4" height="3" rx=".4" fill="${c.wd}"/>`;
  }).join('');
  return rope + cards + stwR(20, wy - 11, 60, 2.4, 1, c.counter) + [27, 38.5, 50, 61.5, 73].map((x, i) => (i % 2 ? lnMiniCard(x, wy - 14.6, c, i === 1 ? '#ffcf4a' : '#d9b98a', 1.35) : lnEnv(x, wy - 13.8, 1.5, c))).join('');
}
function lcPanel(ds){
  const who = ds.length ? `<p class="stw-who">${andJoin(ds.map(d => DOLL_NAME[d]))}在這裡</p>` : '';
  return `${who}<ul class="stw-menu xc-menu">${LC_KINDS.map((n, k) => `<li class="xc-li"><span class="xc-th">${lcCard(lcEnc({k}), false)}</span><span class="xc-nm"><span class="xc-nn"><b>${n}</b></span><button type="button" class="btn y sm" data-stwbuy="${k}" aria-label="寫一張${n}，${LC_P} 枚幣">${COIN}${LC_P}</button></span></li>`).join('')}</ul>
    <p class="bk-note">賀年卡一張 ${LC_P} 枚，寄出去才扣。可以寄給朋友，也可以送給家裡的娃娃。</p>`;
}
function lcBuy(id){
  const k = +id; if (!(Number.isInteger(k) && k >= 0 && k < LC_KINDS.length) || stwIn !== 'lncard' || !lnState) return;   // 沒開市一律買不到
  if (!lnCanBuy(LC_P)) return;
  lcCompose(k);
}

/* ---------- 寫卡片（畫面跟聖誕卡同一套 class，動作用自己的 data-lc） ---------- */
let lcDraft = null, lcBusy = false;
const lcCode = d => lcEnc({k: d.k, e: d.e, s: d.s, own: d.own});
function lcCompose(k){
  const net = typeof sNet === 'function' ? sNet() : null;
  lcDraft = {k, msg: '', to: null, doll: null, own: [], e: 0, s: null, friends: net ? null : []};
  lcPaint();
  if (!net) return;
  const got = l => { if (lcDraft){ lcDraft.friends = l; if ($('#sheet .lc-box')) lcPaint(); } };
  net.friends().then(l => got(l || [])).catch(e => { sQuiet('lncard', e); got([]); });
}
function lcPaint(){
  const d = lcDraft; if (!d) return;
  const net = typeof sNet === 'function' ? sNet() : null, left = CARD_DAY - cardMail().pcn.n, note = t => `<p class="bk-note xc-nt">${t}</p>`;
  let fr;
  if (!net) fr = note('登入、加了好友之後，也可以寄給朋友。');
  else if (!d.friends) fr = note('找好友中……');
  else if (!d.friends.length) fr = note('還沒有好友。在帳號那裡輸入朋友的好友碼，加了之後就能寄。');
  else if (left <= 0) fr = note(`今天寄了 ${CARD_DAY} 張明信片和卡片，明天再寄給朋友。`);
  else fr = `<div class="ng-chips">${d.friends.map((f, i) => f.hasMe === false
      ? `<button type="button" class="ng-chip off" disabled aria-label="還沒加你為好友，不能寄">${txSlot(sText(f.name, 12))}</button>`
      : `<button type="button" class="ng-chip ${d.to === f.uid ? 'on' : ''}" data-lcf="${i}" aria-pressed="${d.to === f.uid}">${txSlot(sText(f.name, 12))}</button>`).join('')}</div>${note(`今天還能寄 ${left} 張（跟明信片一起算）。只有收到的朋友看得到。`)}`;
  const ds = xcDolls(), x = lcData(), code = lcCode(d), dc = lcDec(code), def = `沒選就是原本的${andJoin(LC_DEF[d.k].map(n => DOLL_NAME[n]))}。`;
  const chip = (n, attr, on, dis) => `<button type="button" class="ng-chip xc-dc ${on ? 'on' : ''}" ${attr}="${n}" aria-pressed="${on}"${dis ? ' disabled' : ''}><img src="${SPR[n]}" alt="">${DOLL_NAME[n]}</button>`;
  const on = ds.length ? `<div class="ng-chips">${ds.map(n => chip(n, 'data-lcw', d.own.includes(n), !d.own.includes(n) && d.own.length >= 3)).join('')}</div>${note(`最多 3 隻，選了誰就畫誰。${def}`)}` : note(`家裡還沒有娃娃。${def}`);
  const env = `<div class="xc-envrow">${lcEnvMini(dc.e, dc.seal)}<div class="xc-envc"><div class="ng-chips">${LC_ENV.map((c, i) => `<button type="button" class="ng-chip xc-sw ${dc.e === i ? 'on' : ''}" data-lce="${i}" aria-pressed="${dc.e === i}"><i style="background:${c.b}"></i>${c.n}</button>`).join('')}</div></div></div>`
    + (ds.length ? `${note('封蠟上的娃娃')}<div class="ng-chips">${ds.map(n => chip(n, 'data-lcs', dc.seal === n)).join('')}</div>` : '');
  const dl = ds.length ? `<div class="ng-chips">${ds.map(n => chip(n, 'data-lcd', d.doll === n)).join('')}</div>` : note('家裡還沒有娃娃。');
  const dn = d.doll ? note(x.s[d.doll] ? `${DOLL_NAME[d.doll]}今年收過你的卡片了，這張牠會收下，不會再回信。` : `明天${DOLL_NAME[d.doll]}會回你一封信。`) : '';
  const ok = !!(d.doll || d.to), box = $('#sheet .lc-box'), top = box ? box.scrollTop : 0;
  openSheet(`<div class="hd">${CARD_ICON}<span>${LC_TMP.compose}</span><small class="pc-left">${LC_KINDS[d.k]}</small></div><div class="pc-box xc-box lc-box">
    <div class="xc-pv">${lcCard(code)}</div>
    <div class="al-sec">寫一句話</div>
    <input class="tx-in pc-in lc-tx" type="text" maxlength="${CARD_LEN}" placeholder="寫一句話（${CARD_LEN} 字以內）" aria-label="卡片上的話，${CARD_LEN} 字以內">
    <div class="al-sec">卡片上站誰</div>${on}
    <div class="al-sec">信封和封蠟</div>${env}
    <div class="al-sec">寄給朋友</div>${fr}
    <div class="al-sec">送給家裡的娃娃</div>${dl}${dn}</div>
    <div class="ml-ft"><button type="button" class="btn" data-lc="back">換一張</button><button type="button" class="btn y" data-lc="send" ${ok && !lcBusy ? '' : 'disabled'} aria-label="寄出，${LC_P} 枚幣">${lcBusy ? '寄出中……' : `寄出（${LC_P} 枚）`}</button></div>`);
  const nb = $('#sheet .lc-box'); if (nb && top) nb.scrollTop = top;   // 選了東西重畫：停在剛剛捲到的地方
  const inp = $('#sheet .lc-tx');
  if (inp){ inp.value = d.msg; inp.oninput = () => { d.msg = inp.value; }; }
  if (typeof evOpen !== 'undefined') evOpen = false;
  if (typeof alOpen !== 'undefined') alOpen = false;
}
function lcClose(){ lcDraft = null; $('#sheet').hidden = true; if (stwIn === 'lncard') stwAfterBuy(); }
async function lcSend(){
  const d = lcDraft; if (!d || lcBusy) return;
  if (!lnState){ toast(LC_TMP.closed); lcClose(); return; }
  if (!lnCanBuy(LC_P)) return;
  if (d.doll) return lcGive(d);
  if (d.to) return lcPost(d);
}
// 送給家裡的娃娃：今年第一次就記下來，隔天回信（lcDeliver）；收過了只說一句
function lcGive(d){
  const n = d.doll; if (!DOLL_NAME[n]) return;
  const x = lcData(), again = !!x.s[n];
  S.coins -= LC_P;
  if (!again){ x.s[n] = todayStr(); const m = sText(d.msg, CARD_LEN); if (m) x.m[n] = m; else delete x.m[n]; }
  save(); lcClose();
  if (again){
    if (stwIn === 'lncard' && stwInDolls('lncard').includes(n)) stwSays(n, XC_THANKS);
    toast(`${DOLL_NAME[n]}：「${XC_THANKS}」`);
  } else toast(`${DOLL_NAME[n]}收下了，明天會回你一封信`);
}
// 寄給朋友：明信片那一套（一天 3 張共用）。寄不出去就說一聲，不扣幣、不算張數
async function lcPost(d){
  const net = typeof sNet === 'function' ? sNet() : null;
  if (!net || cardMail().pcn.n >= CARD_DAY) return;
  const f = (d.friends || []).find(x => x.uid === d.to);
  if (!f || f.hasMe === false) return;
  lcBusy = true; lcPaint();
  try {
    const msg = sText(d.msg, CARD_LEN), code = lcCode(d);
    const cid = await net.cardSend({to: d.to, xc: code, msg, fromName: net.me.name});
    S.coins -= LC_P; cardMail().pcn.n++;
    if (typeof letterWrote === 'function') letterWrote('pc', d.to, msg, {c: typeof cid === 'string' ? cid : '', xc: code});   // 朋友回這張時，留言串最上面畫這張（js/thread.js）
    save(); lcBusy = false;
    if (lcDraft === d && $('#sheet .lc-box') && !$('#sheet').hidden) lcClose();   // 等的時候已經換開別的面板、或在寫另一張：不要關掉
    else { if (lcDraft === d) lcDraft = null; if (lcDraft && $('#sheet .lc-box')) lcPaint(); if (stwIn === 'lncard') stwAfterBuy(); else renderHud(); }
    toast('賀年卡寄出去了');
  } catch (e) {
    sQuiet('lncard', e); lcBusy = false;
    toast('現在寄不出去，晚一點再試試看。幣沒有扣');
    if ($('#sheet .lc-box')) lcPaint();
  }
}
$('#sheet').addEventListener('click', e => {
  if (!$('#sheet .lc-box') || !lcDraft) return;
  const b = e.target.closest('button'); if (!b) return;
  const d = lcDraft, v = b.dataset;
  if (v.lcf !== undefined && d.friends){ const f = d.friends[+v.lcf]; if (f && f.hasMe !== false){ d.to = f.uid; d.doll = null; lcPaint(); } return; }
  if (v.lcd !== undefined){ if (DOLL_NAME[v.lcd]){ d.doll = v.lcd; d.to = null; lcPaint(); } return; }
  if (v.lcw !== undefined){
    if (!DOLL_NAME[v.lcw]) return;
    if (d.own.includes(v.lcw)) d.own = d.own.filter(z => z !== v.lcw); else if (d.own.length < 3) d.own.push(v.lcw);
    lcPaint(); return;
  }
  if (v.lce !== undefined){ d.e = +v.lce || 0; lcPaint(); return; }
  if (v.lcs !== undefined){ if (DOLL_NAME[v.lcs]){ d.s = v.lcs; lcPaint(); } return; }
  if (v.lc === 'send') lcSend(); else if (v.lc === 'back') lcClose();
});

/* ---------- 送給娃娃：存檔、隔天的回信 ---------- */
const LC_DAY = /^\d{4}-\d{2}-\d{2}$/;
function lcData(){
  const l = lnData(); let x = l.c;
  if (!lnObj(x)) x = l.c = {};
  const y = lnYear();
  if (!Number.isInteger(x.y)) x.y = y || 0;
  if (!lnObj(x.s)) x.s = {};
  if (!lnObj(x.m)) x.m = {};
  if (!lnObj(l.g)) l.g = {};
  if (y && x.y !== y){ lcDeliver(x); x.y = y; x.s = {}; x.m = {}; }   // 新的一年：去年還沒回的信先寄掉，再重新算
  Object.keys(x.s).forEach(d => { if (!DOLL_NAME[d] || typeof x.s[d] !== 'string' || !LC_DAY.test(x.s[d])) delete x.s[d]; });
  Object.keys(x.m).forEach(d => { if (!x.s[d] || typeof x.m[d] !== 'string') delete x.m[d]; });
  Object.keys(l.g).forEach(d => { if (!DOLL_NAME[d] || typeof l.g[d] !== 'string' || !LC_DAY.test(l.g[d])) delete l.g[d]; });
  return x;
}
// 收到過哪幾隻畫的卡片，新的在前
const lcGot = () => { lcData(); const g = lnData().g; return Object.keys(g).filter(d => LC_HAND[d]).sort((a, b) => (g[a] < g[b] ? 1 : g[a] > g[b] ? -1 : DOLLS.indexOf(a) - DOLLS.indexOf(b))); };
// 送卡片那天以後（隔天起）寄回信；寄過的記在 S.mail.s，兩台裝置不會各寄一封
function lcDeliver(x){
  if (typeof VISIT !== 'undefined' && VISIT) return 0;
  if (!x || !x.s || typeof mailInit !== 'function') return 0;
  const t = todayStr(), m = mailInit(), l = stwData().lny; let n = 0;
  Object.keys(x.s).forEach(d => {
    const f = `lncard-${d}-${x.y}`;
    if (!DOLL_NAME[d] || !LC_REPLY[d] || m.s[f] || !(x.s[d] < t)) return;
    m.s[f] = t;
    if (lnObj(l)){ if (!lnObj(l.g)) l.g = {}; l.g[d] = t; }
    const k0 = `${d}.lncard.0${x.m && x.m[d] ? '#x=' + encodeURIComponent(x.m[d]) : ''}`;
    m.l.unshift({k: mailStamp(k0), t, r: 0, a: null, g: 0});
    mailTrim(m.l);
    const ar = m.arch[d] = m.arch[d] || [];
    ar.push(`${t}|${k0}`); if (ar.length > MAIL_ARCH) ar.splice(0, ar.length - MAIL_ARCH);
    n++;
  });
  return n;
}
function lcMerge(st, g){
  const gc = g && lnObj(g.lny) ? g.lny.c : null; if (!lnObj(gc) || !lnObj(st.lny)) return;
  const mc = lnObj(st.lny.c) ? st.lny.c : null;
  if (!mc || !(mc.y >= gc.y)){ st.lny.c = JSON.parse(JSON.stringify(gc)); return; }
  if (mc.y !== gc.y) return;
  if (!lnObj(mc.s)) mc.s = {};
  if (!lnObj(mc.m)) mc.m = {};
  Object.entries(lnObj(gc.s) ? gc.s : {}).forEach(([d, t]) => { if (typeof t === 'string' && (!mc.s[d] || t < mc.s[d])){ mc.s[d] = t; if (lnObj(gc.m) && typeof gc.m[d] === 'string') mc.m[d] = gc.m[d]; } });
}
{ const prev = lnMerge; lnMerge = function(st, g){ const r = prev.apply(this, arguments); try { lcMerge(st, g); } catch (e) { console.info('[lncard] 合併跳過', e); } return r; }; }
function lcTick(){
  try { if (VISIT) return; const st = stwData(); if (!lnObj(st.lny) || !lnObj(st.lny.c)) return; const x = lcData(); if (lcDeliver(x)){ save(); if (typeof mailBadge === 'function') mailBadge(); if (lnState) lcFridge(); } }
  catch (e) { console.info('[lncard] 這一輪跳過', e); }
}

/* ---------- 娃娃自己畫的卡片（圖在 img/lncard/，12/22 定案，不要重畫；貼紙位置照 手繪卡/貼紙位置.json，400×300 的座標） ---------- */
const LC_HAND = {
  sloth: [88, 190, 128, -6, '#fff8ea', '#ffc93c'], egg: [96, 184, 124, 78, '#fff3a8', '#8a8a8a'], dog: [92, 186, 140, -5, '#d9b98a', '#d8433b'], moodeng: [300, 210, 136, 5, '#ffffff', '#f0559a'],
  nyanko: [82, 176, 124, -3, '#f6efdf', '#2a2a2a'], dino: [86, 196, 136, -16, '#ffffff', '#4fa35a'], snoopy: [156, 252, 96, 4, '#fffdf4', '#3a5fc0'], piggy: [220, 186, 124, 0, '#ffffff', '#f0908a'], platy: [220, 196, 136, -5, '#fbf7ee', '#6ab0d8'],
};   // [中心 x, 中心 y, 寬, 歪幾度, 冰箱上小圖的紙色, 筆的顏色]
function lcHand(d, cls = ''){
  const h = LC_HAND[d]; if (!h || !SPR[d]) return '';
  const p = v => (v * 100).toFixed(2) + '%';
  return `<span class="lc-hand ${cls}" role="img" aria-label="${LC_TMP.hand(d)}"><img class="lc-pg" src="img/lncard/${d}.svg" alt="" decoding="async"><img class="lc-st" src="${SPR[d]}" alt="" style="left:${p((h[0] - h[2] / 2) / 400)};top:${p((h[1] - h[2] / 2) / 300)};width:${p(h[2] / 400)};transform:rotate(${h[3]}deg)"></span>`;
}
function lcMailText(d, p){
  return {d, type: 'lncard', title: LC_TITLE, body: LC_REPLY[d] || XC_THANKS, zz: false, pic: LC_HAND[d] ? `<button type="button" class="lc-zb" data-lczoom="${d}" aria-label="${LC_TMP.hand(d)}，點一下放大">${lcHand(d)}</button>` : '', note: p && p.x ? `你寫在卡片上的：「${txSlot(mailDec(p.x))}」` : ''};
}
// 句尾的顏文字整個一起換行、用文楷（跟小心願一樣，js/hope.js 的 hopeKao）
{ const prev = openMail; openMail = function(){ const r = prev.apply(this, arguments); lcKao(); return r; }; }
function lcKao(){ if (typeof hopeKao === 'function') document.querySelectorAll('#sheet .ml.open .lc-zb').forEach(b => { const p = b.closest('.ml-bd') && b.closest('.ml-bd').querySelector('.ml-tx p'); if (p) hopeKao(p); }); }
// 放大：蓋在整個畫面上，點旁邊或「關掉」收起來（跟留言串的明信片放大同一個樣子）
function lcZoom(d){
  if (!LC_HAND[d]) return;
  lcZoomClose();
  const ov = document.createElement('div'); ov.id = 'lcZoom'; ov.className = 'th-zoom';
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', LC_TMP.hand(d));
  const g = lnData().g || {};
  ov.innerHTML = `<div class="th-zb"><div class="th-zi">${lcHand(d)}</div><p class="th-zc"><b>${DOLL_NAME[d]}</b>${g[d] ? `<small>${md(g[d])}</small>` : ''}</p><div class="th-zr"><button class="btn y sm" data-lczx>關掉</button></div></div>`;
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-lczx]')) lcZoomClose(); });
  screen.appendChild(ov);
  const x = ov.querySelector('[data-lczx]'); if (x) x.focus({preventScroll: true});
}
function lcZoomClose(){ const ov = document.getElementById('lcZoom'); if (ov) ov.remove(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('lcZoom')){ e.stopPropagation(); lcZoomClose(); } }, true);
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-lczoom]'); if (b){ e.stopPropagation(); lcZoom(b.dataset.lczoom); } }, true);

/* ---------- 冰箱 ----------
   門上：大街期間貼最近收到的，最多 4 張（冰箱家具 viewBox 62×104，下面那一扇門）。
   只畫紙的顏色和幾筆：冰箱的 SVG 裡不能放圖片（<image>），iPhone 上一放，拍照整張就讀不出來（js/photo.js 開頭寫的） */
const LC_FRIDGE_AT = [[33, 47, 6], [17, 50, -7], [35, 66, -5], [16, 68, 5]];
function lcFridgeSvg(){
  return lcGot().slice(0, LC_FRIDGE_AT.length).map((d, i) => { const [x, y, r] = LC_FRIDGE_AT[i], h = LC_HAND[d];
    return `<g class="lc-fc" transform="rotate(${r} ${x + 7} ${y + 5})"><rect x="${x}" y="${y + .7}" width="14" height="10.5" rx=".8" fill="#23264a" opacity=".18"/><rect x="${x}" y="${y}" width="14" height="10.5" rx=".8" fill="${h[4]}" stroke="#d9cbb8" stroke-width=".4"/>`
      + `<path d="M${x + 2} ${y + 2.4}q2.5-1 5 0t4.6-.2M${x + 7} ${y + 4.6}h4.6M${x + 7.4} ${y + 6.6}h3.6" fill="none" stroke="${h[5]}" stroke-width=".9" stroke-linecap="round"/><circle cx="${x + 4}" cy="${y + 6.8}" r="1.9" fill="${h[5]}" opacity=".75"/><circle cx="${x + 7}" cy="${y - .1}" r="1.1" fill="#d8392f"/></g>`; }).join('');
}
function lcFridge(){
  if (typeof items === 'undefined' || !room) return;
  items.forEach(it => {
    if (it.kind !== 'furn' || it.id !== 'fridge') return;
    const el = room.querySelector(`.it[data-u="${it.uid}"]`), svg = el && el.querySelector('svg'); if (!svg) return;
    svg.querySelectorAll('.lc-fc').forEach(g => g.remove());
    if (VISIT || !lnState) return;
    svg.insertAdjacentHTML('beforeend', lcFridgeSvg());
  });
}
{ const prev = render; render = function(){ const r = prev.apply(this, arguments); try { lcFridge(); } catch (e) { console.info('[lncard] 冰箱上的卡片這次沒畫', e); } return r; }; }
// 打開冰箱：最下面一格看得到收過的每一張，點了放大；收攤以後也在
{ const prev = kcFridge; kcFridge = function(){
    const r = prev.apply(this, arguments);
    try {
      const box = document.querySelector('#sheet .er-box'), L = VISIT ? [] : lcGot();
      if (box && L.length && !box.querySelector('.lc-fr')) box.insertAdjacentHTML('beforeend', `<div class="lc-fr"><p class="kc-lab">${LC_TMP.fridge}</p><div class="lc-fg">${L.map(d => `<button type="button" class="lc-zb" data-lczoom="${d}" aria-label="${LC_TMP.hand(d)}，點一下放大">${lcHand(d)}</button>`).join('')}</div></div>`);
    } catch (e) { console.info('[lncard] 冰箱裡的卡片這次沒畫', e); }
    return r;
  }; }

/* ---------- 朋友寄來的賀年卡：信箱裡的一列（跟聖誕卡同一個樣子） ---------- */
function lcMailRow(c, i, tag, old){
  const open = mlOpenPc === c.id, w = txSlot(c.w || '朋友'), n = c.xc;
  let inner = '';
  if (open){
    const sealed = !xcSeen.has(c.id);
    const card = `<div class="xc-flip"><span class="xc-in"><span class="xc-f">${lcSvg(n)}</span><span class="xc-b" aria-hidden="true"><span class="xc-msg">${c.msg ? txSlot(c.msg) : '這張沒有寫字。'}</span><span class="xc-sg">${w}</span><span class="xc-dt">${xcDate(c)}</span></span></span></div>`;
    inner = lcEnvelope(n, card, sealed, c.id)
      + `<div class="tv-caprow"><p class="tvpc-cap xc-tip">${sealed ? '點封蠟打開信封' : ''}</p><button type="button" class="btn sm" data-xcback aria-pressed="false"${sealed ? ' hidden' : ''}>看背面</button><button type="button" class="btn sm" data-xcsave="${old ? 'x' : ''}${i}"${sealed ? ' hidden' : ''}>存成圖片</button></div>`
      + (typeof cardWhenW === 'function' ? mailWhenRow(cardWhenW(c)) : '');
    const th = typeof thHTML === 'function' ? thHTML(c.id, {skipRoot: true}) : '';
    const re = !th && !VISIT && typeof letterOfCard === 'function' && typeof sNet === 'function' && sNet() ? letterOfCard(c) : null;
    if (th) inner += th;
    else if (re && typeof ltKey === 'function') inner += `<div class="lt-row"><button class="btn sm lt-btn" data-ltr="${ltKey(re, () => openMail(true))}">回信</button></div>`;
  }
  return `<div class="ml pc xc-ml ${c.r ? '' : 'unread'} ${open ? 'open' : ''}"><button class="ml-hd" data-mpt${old ? 'x' : ''}="${i}" aria-expanded="${open}"><span class="pc-st">${typeof CARD_ICON !== 'undefined' ? CARD_ICON : ''}</span><span><b>${LC_TMP.from(w)}</b><small>${tag ? MAIL_CAT_NAME.pc + '・' : ''}${cardWhenOf(c)}</small>${open ? '' : `<i>${c.msg ? txSlot(c.msg) : '這張沒有寫字。'}</i>`}</span></button>${open ? `<div class="ml-bd">${inner}</div>` : ''}</div>`;
}
// 存成圖片：跟聖誕卡同一支（js/xcard.js 的 xcShot），圖和檔名換成賀年卡
{ const prev = xcShot; xcShot = function(c, pre){
    if (pre || !c || !lcIs(c.xc)) return prev.apply(this, arguments);
    const x = lcDec(c.xc);
    return prev.call(this, c, {a: lcArt(x.k, x.ds, {u: ++xcU}), name: `賀年卡-${LC_KINDS[x.k]}`});
  }; }

setInterval(lcTick, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) lcTick(); });
lcTick();
