/* ================= 聖誕市集的卡片攤（1203-88，2026-12-11 做；企劃：~/Desktop/GitHub收藏/薯餅小窩/聖誕市集企劃_1209.md 第十三節 B、第十四節改版） =================
   - 攤位跟市集一起開（12/11～1/1，js/xmas.js 的 xmOn），在冬衣攤右邊，招牌是一個信封；娃娃可以來顧攤（顧攤的娃娃各說一句 XC_HI），23～7 點是無人攤位
   - 聖誕卡一張 2 枚，10 種（XC_KINDS）：0～3 平面卡，4～9 會動的卡（12/11 改版，使用者看過草圖說「可以」）
     雪花水晶球（滑一下或搖手機，雪飄起來）、開窗卡（點一下窗戶打開）、立體卡（像書一樣翻開，樹和娃娃一層一層立起來）、
     點燈卡（點星星，燈從下面一圈一圈亮上去）、郵票卡（兩色孔版印刷的郵票，蓋郵戳）、雪橇拉拉卡（拉拉環，雪橇滑下山）
   - 每一張都能自己配：卡片上站誰（家裡有的娃娃，最多 3 隻；沒選就照那張卡原本的娃娃）、信封顏色（紅、深藍、牛皮紙）、封蠟上是誰
     收到的人先看到信封，點封蠟，信封打開、卡片滑出來，再照那一張的方式動。系統設定「減少動態」時，直接給動完的樣子
   - 點一張 → 配好、寫一句話（80 字以內）→ 選寄給誰 → 寄出才扣 2 枚（12/11 使用者同意：寄出成功才扣）
     1. 寄給朋友：走明信片那一套（js/card.js），一天 3 張跟明信片共用。雲端 nestCards 的卡面 xc 是一個整數（xcEnc／xcDec，0～299999，
        firestore.rules 的 okCardFace）。朋友的信箱「明信片」那一類多一列，點開先是信封；卡片拿出來以後可以翻到背面看寫的話、存成圖片
        規則擋下來（permission-denied）就說寄不出去，不扣幣、不算今天的張數
     2. 送給家裡的一隻娃娃：隔天那隻娃娃回一封信（XC_REPLY，信箱「娃娃的信」）。同一隻一年（市集那一年）只回一次；
        再送牠就只說「收到了，謝謝你」，不再寄信，一樣收 2 枚（12/11 使用者同意）
   - 卡片的圖：300×200，跟旅行明信片一樣 3:2，用遊戲現有的畫法（大聖誕樹 xmTree、雪蛋人 js/xgsnow.js、薑餅人 xmGinger、娃娃的圖＋衣櫃的聖誕帽）
     畫出來的樣子就是「動完」的樣子；一開始的樣子（窗戶關著、燈沒亮、雪橇在山上）和動畫寫在 css/style.css 的「會動的卡片」，只在沒開減少動態時才用
   不懲罰、不催人：不倒數、不提醒，沒送也不會怎樣；錯過不補。
   存檔：S.album.street.xc = {y: 哪一年的市集, g: {娃娃: 送卡片的日子}, m: {娃娃: 卡片上寫的話}}（album 的雲端規則本來就收）；
     回信寄了沒記在 S.mail.s 的 xcard-娃娃-年。朋友那邊收到的放 S.mail.pc，跟明信片同一個地方，多一格 xc */

const XC_P = 2;   // 一張幾枚
const XC_KINDS = ['大聖誕樹', '雪蛋人', '小薑餅人', '戴聖誕帽的薯餅', '雪花水晶球', '開窗卡', '立體卡', '點燈卡', '郵票卡', '雪橇拉拉卡'];
const XC_SUB = ['平面卡', '平面卡', '平面卡', '平面卡', '搖搖卡', '剪紙小屋', '打開會跳出來', '夜空金線', '復古孔版印刷', '剪紙山丘'];
// 會動的那幾張怎麼玩（卡片下面一行小字）
const XC_HOW = ['', '', '', '', '左右滑一下，雪會飄起來', '點一下，窗戶會打開', '點一下，卡片再翻開一次', '點樹頂的星星，燈會亮起來', '點一下，再蓋一次郵戳', '拉一下右邊的拉環'];
const XC_AUTO = {4: 1, 6: 1, 8: 1};   // 拿出來就自己動一次的
const XC_DEF = [[], [], [], ['sloth'], ['sloth', 'dog'], ['egg', 'dino'], ['moodeng', 'nyanko'], ['snoopy', 'piggy', 'platy'], ['dog'], ['dog', 'sloth']];   // 沒選娃娃時，卡片原本的娃娃（照草圖）
const XC_ORD = ['sloth', 'egg', 'dog', 'moodeng', 'nyanko', 'dino', 'snoopy', 'piggy', 'platy'];   // 編碼用的順序，寄出去以後就不能改
const XC_ENV = [
  {n: '紅', b: '#c9453c', f: '#b5392f', i: '#7c2721', l: '#e98a7e', w: '#7e1b18'},
  {n: '深藍', b: '#2e3a6c', f: '#27325f', i: '#151b3a', l: '#5d6dac', w: '#b8322c'},
  {n: '牛皮紙', b: '#d4ae80', f: '#c69d6d', i: '#9a7750', l: '#ecd4b0', w: '#b8322c'},
];
const XC_MAX = 299999;
const xcKindOk = k => Number.isInteger(k) && k >= 0 && k < XC_KINDS.length;
const xcCodeOk = n => Number.isInteger(n) && n >= 0 && n <= XC_MAX;
/* 卡面 xc 是一個整數（12/11 企劃同意的格式，規則只檢查 0～299999）：
   種類 = xc % 10；信封 = floor(xc/10) % 3（0 紅、1 深藍、2 牛皮紙）；封蠟 = floor(xc/30) % 10（0 用卡片上第一隻，1～9 照 XC_ORD）；
   卡片上的娃娃 = floor(xc/300) 的三個位數，各是一格（0 空、1～9 照 XC_ORD），三格都空就用那張卡原本的娃娃。
   1203-88 的 0～3 拆出來剛好是「那張平面卡、紅信封、原本的娃娃」。
   收到的（企劃 12/11）：三格有重複的只畫一隻；寄的人家裡沒有的娃娃也照畫；超過 299999、不是整數、解不出來的一律當平面卡 0，不刪（js/card.js 的 cardOk） */
function xcDec(n){
  if (!xcCodeOk(n)) n = 0;
  const k = n % 10, e = Math.floor(n / 10) % 3, s = Math.floor(n / 30) % 10, dd = Math.floor(n / 300);
  const own = [...new Set([dd % 10, Math.floor(dd / 10) % 10, Math.floor(dd / 100) % 10].filter(i => i > 0).map(i => XC_ORD[i - 1]))];
  const ds = own.length ? own : XC_DEF[k].slice();
  return {k, e, s: s ? XC_ORD[s - 1] : null, own, ds, seal: s ? XC_ORD[s - 1] : (ds[0] || 'sloth')};
}
function xcEnc(o){
  const k = xcKindOk(o.k) ? o.k : 0, e = [0, 1, 2].includes(o.e) ? o.e : 0, s = o.s ? XC_ORD.indexOf(o.s) + 1 : 0;
  const ds = (o.own || []).map(d => XC_ORD.indexOf(d) + 1).filter(i => i > 0).slice(0, 3);
  while (ds.length < 3) ds.push(0);
  return k + 10 * e + 30 * Math.max(0, s) + 300 * (ds[0] + 10 * ds[1] + 100 * ds[2]);
}
// 隔天娃娃回的信（企劃第十三節 B，使用者還沒看過）
const XC_REPLY = {   // 12/11 使用者「娃娃收到卡片的回信也要改語氣」，企劃第十五節最後那九句（照點一下娃娃會說的話的口氣）
  sloth: '收到你的卡片了耶！我放在床邊，睡前再拿起來看一次喔。', egg: '卡片收到了……要回信好麻煩，這樣算回了嗎。', dog: '汪！卡片我藏起來了，藏在哪裡不告訴你！',
  moodeng: '哼！才沒有很開心……好啦，有一點點。', nyanko: '哼，本大爺才沒有在等卡片。下次可以附一包點心。', dino: '嘿嘿，卡片背面多了一隻恐龍，不是我畫的喔。',
  snoopy: '王牌飛行員收到一張聖誕卡，這會是小說的第一章。', piggy: '收到了。字寫得有點歪，不過我看得懂，算你運氣好。', platy: '咦，這是給我的嗎？我剛剛在泡水，現在才看到，謝謝你喔。',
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

/* ---------- 卡片的圖（300×200） ----------
   xcArt 回 {defs, items}：items 一層一層，字串是 svg；{d,x,y,w} 是一隻娃娃（存成圖片時另外畫）；
   {g: 動畫的 class, t: [x, y], r: 角度, items} 是一組；live: true 只在會動的那一份出現（一開始的樣子，例如關著的窗） */
const xcF = v => +(+v).toFixed(2);
const xcR = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const xcFlakes = (n, col, seed) => Array.from({length: n}, (_, i) => { const x = (i * 67 + seed * 31) % 296 + 2, y = (i * 41 + seed * 17) % 150 + 4, r = 1.2 + (i % 3) * .7; return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="${(.55 + (i % 4) * .1).toFixed(2)}"/>`; }).join('');
const xcPine = (x, y, s, col, sn) => `<path d="M${x} ${y - 30 * s}l${14 * s} ${22 * s}h${-6 * s}l${10 * s} ${16 * s}h${-36 * s}l${10 * s} ${-16 * s}h${-6 * s}z" fill="${col}"/>`
  + (sn ? `<path d="M${x - 9 * s} ${y + 8 * s}l${9 * s} ${-14 * s}" stroke="#fff" stroke-width="${2.4 * s}" stroke-linecap="round" opacity=".7"/>` : '');
const xcTx = (x, y, z, col, t, ex) => `<text x="${x}" y="${y}" font-size="${z}" fill="${col}" font-weight="800" text-anchor="middle"${ex || ''}>${t}</text>`;
// 娃娃戴聖誕帽：照衣櫃 dollPic 的帽子位置（js/wardrobe.js 的 hatImg），換成卡片上的座標
function xcHat(x, y, w, d){
  const h = typeof hatImg === 'function' ? hatImg('santa', d || 'sloth') : '';
  const g = k => { const m = new RegExp(`${k}:(-?[\\d.]+)%`).exec(h); return m ? +m[1] / 100 : null; };
  if (!h || g('left') === null || typeof LOOKS === 'undefined') return null;
  const rot = +((/rotate\((-?[\d.]+)deg\)/.exec(h) || [])[1] || 0);
  return {src: svgSrc(LOOKS.ACCESSORY_SVG.santa), x: x + g('left') * w, y: y + g('top') * w, w: g('width') * w, h: g('height') * w, rot};
}
// 照位置表把娃娃放上去：S[幾隻 - 1] = [[中間 x, 腳底 y, 大小], …]；第一隻畫在最前面
const xcPut = (ds, S, ex) => { const sl = S[Math.min(ds.length, S.length) - 1] || []; return ds.slice(0, sl.length).map((d, i) => Object.assign({d, x: sl[i][0] - sl[i][2] / 2, y: sl[i][1] - sl[i][2], w: sl[i][2]}, ex || {})).reverse(); };
const XC_INK = {pk: '#ed7099', tl: '#1f7378', pm: '#3d4f7a'};   // 郵票卡的兩色和郵戳
// 郵票卡的兩色印：每隻娃娃的亮度範圍不一樣（皮蛋整隻偏暗、貓咪老師整隻偏白），先拉到同一個濃淡再分兩色
// [暗的那一頭（第 8 百分位）, 中間值]（從 img/*.png 量的）；中間值對到 .55：暗處印青綠、整隻鋪一層粉紅
const XC_LV = {sloth: [.14, .37], egg: [.44, .67], dog: [.14, .45], moodeng: [.24, .61], nyanko: [.66, .88], dino: [.2, .76], snoopy: [0, .78], piggy: [.38, .9], platy: [.32, .74]};
// 回 {tl: [kL, c], pk: [kL, c]}：那一色的濃度 = 夾在 0～1 (c - kL × 亮度) × 原本的不透明度
function xcRisoK(d){
  const [lo, md] = XC_LV[d] || [.2, .6], g = .55 / Math.max(.05, md - lo);
  return {tl: [1.5 * g, 1.3 + 1.5 * g * lo], pk: [.45 * g, .9 + .45 * g * lo]};
}
const xcRisoF = (id, rgb, k) => `<filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix type="matrix" values="0 0 0 0 ${rgb[0]} 0 0 0 0 ${rgb[1]} 0 0 0 0 ${rgb[2]} ${xcF(-k[0] * .3)} ${xcF(-k[0] * .59)} ${xcF(-k[0] * .11)} 0 ${xcF(k[1])}" result="m"/><feComposite in="m" in2="SourceGraphic" operator="in"/></filter>`;
// 三次貝茲（雪橇那一張的雪坡）
const xcBz = t => { const a = [[0, 102], [90, 108], [180, 140], [300, 158]], u = 1 - t, c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [c.reduce((s, v, i) => s + v * a[i][0], 0), c.reduce((s, v, i) => s + v * a[i][1], 0)]; };
const XC_SLED = {x0: 59.7, y0: 109.3, r0: 9.6, x1: 174.5, y1: 133.6, r1: 12.7};   // 雪橇從哪裡滑到哪裡（css 的 xaSled 也用這幾個數）

function xcArt(k, ds, o){
  o = o || {}; const u = o.u || 0, yr = o.yr || todayStr().slice(0, 4), mdt = o.md || `${+todayStr().slice(5, 7)}.${+todayStr().slice(8, 10)}`;
  if (k === 1){   // 雪蛋人：淡藍的天、遠遠的小松樹、下雪
    const bg = `<rect width="300" height="200" fill="#d6ebf7"/><rect y="110" width="300" height="90" fill="#e8f3fa"/>`
      + `<path d="M0 132c40-18 90-20 150-10 60-12 110-10 150 6v72H0z" fill="#f4f9fd"/>` + xcPine(42, 128, 1.1, '#6aa86a', 1) + xcPine(72, 136, .8, '#6aa86a', 1) + xcPine(252, 130, 1.2, '#6aa86a', 1) + xcPine(226, 140, .75, '#6aa86a', 1)
      + `<path d="M0 158c60-14 120-14 180-6 50-6 90-6 120 2v46H0z" fill="#fff"/>`
      + (typeof xgsBall === 'function' ? xgsBall(150, 146, 34) + xgsBall(150, 92, 24) + xgsBtn(150, 136, 34) + xgsFace(150, 92, 24, true) + xgsHat(150, 92, 24) : '');
    return {defs: '', items: [bg, ...xcPut(ds, [[[228, 182, 56]], [[72, 182, 54], [228, 182, 54]], [[66, 184, 50], [234, 184, 50], [194, 196, 40]]]), xcFlakes(26, '#fff', 1)]};
  }
  if (k === 2){   // 小薑餅人：紅底白點、一個大的兩個小的、拐杖糖和星星；有娃娃時娃娃站在兩邊
    const dots = Array.from({length: 40}, (_, i) => `<circle cx="${(i * 53) % 300 + 4}" cy="${(i * 37) % 190 + 6}" r="${2 + (i % 3)}" fill="#fff" opacity=".22"/>`).join('');
    const bg = `<rect width="300" height="200" fill="#c9453c"/>${dots}<rect x="20" y="18" width="260" height="164" rx="18" fill="#fbf3e4"/>`
      + `<rect x="28" y="26" width="244" height="148" rx="13" fill="none" stroke="#e8564a" stroke-width="2.4" stroke-dasharray="7 6"/>`
      + `<ellipse cx="150" cy="166" rx="92" ry="7" fill="#e9d9c0"/>`
      + xmGinger(150, 104, 7.6, XC_C) + (ds.length < 2 ? xmGinger(78, 136, 4.4, XC_C) : '') + (!ds.length ? xmGinger(222, 136, 4.4, XC_C) : '')
      + xmOrn('cane', 50, 58, 9) + xmOrn('cane', 250, 58, 9) + xmOrn('star', 98, 52, 6) + xmOrn('star', 202, 52, 6) + xmOrn('flake', 150, 30, 5);
    return {defs: '', items: [bg, ...xcPut(ds, [[[222, 170, 56]], [[78, 170, 54], [222, 170, 54]], [[66, 172, 50], [234, 172, 50], [192, 176, 38]]])]};
  }
  if (k === 3){   // 戴聖誕帽的娃娃：暖暖的屋裡、上面一串燈、旁邊兩個禮物
    const gift = (x, y, w, h, col, rib) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${col}"/><rect x="${x + w / 2 - 3}" y="${y}" width="6" height="${h}" fill="${rib}"/><rect x="${x}" y="${y + h * .35}" width="${w}" height="5" fill="${rib}"/>`
      + `<path d="M${x + w / 2} ${y}c-8-10-16-4-8 0zM${x + w / 2} ${y}c8-10 16-4 8 0z" fill="${rib}"/>`;
    const bg = `<rect width="300" height="200" fill="#f6e4cf"/><rect y="150" width="300" height="50" fill="#e3c39c"/>`
      + Array.from({length: 7}, (_, i) => `<path d="M${i * 46 + 10} 150v50" stroke="#d2ad83" stroke-width="2"/>`).join('')
      + `<ellipse cx="150" cy="178" rx="70" ry="12" fill="#e8564a" opacity=".85"/><ellipse cx="150" cy="178" rx="56" ry="8" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 5" opacity=".7"/>`
      + `<g transform="scale(3)">${xmGarland(-2, 3, 102, 3, 5, 18, XC_C, true)}</g>`
      + gift(30, 136, 44, 34, '#4fa35a', '#ffd75e') + gift(226, 128, 46, 42, '#5b7fc4', '#ff8fbf') + gift(64, 154, 26, 20, '#ffd75e', '#e8564a')
      + xmOrn('star', 268, 56, 7) + xmOrn('star', 30, 64, 5);
    return {defs: '', items: [bg, ...xcPut(ds, [[[155, 176, 118]], [[108, 178, 100], [198, 178, 100]], [[150, 176, 94], [78, 180, 84], [222, 180, 84]]], {hat: 1})]};
  }
  if (k === 4){   // 雪花水晶球：深藍的夜，玻璃球裡一小片雪地，滑一下或搖手機雪會飄起來
    const defs = `<radialGradient id="xgl${u}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".55" stop-color="#cfe3ff" stop-opacity=".1"/><stop offset="1" stop-color="#9cc0ff" stop-opacity=".3"/></radialGradient>`
      + `<linearGradient id="xgs${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#23407e"/><stop offset="1" stop-color="#4a6fb0"/></linearGradient>`
      + `<clipPath id="xgc${u}"><circle cx="150" cy="88" r="74"/></clipPath>`;
    const stars = Array.from({length: 34}, (_, i) => `<circle cx="${xcF(xcR(i, 1) * 300)}" cy="${xcF(xcR(i, 2) * 200)}" r="${xcF(.6 + xcR(i, 3) * 1.3)}" fill="#c9d6f0" opacity="${xcF(.35 + xcR(i, 4) * .5)}"/>`).join('');
    const inner = `<rect x="70" y="10" width="160" height="160" fill="url(#xgs${u})"/>`
      + `<path d="M70 118Q110 104 150 112T230 108V170H70z" fill="#c9d9ef" opacity=".7"/>` + xcPine(104, 128, .95, '#4f9a62', 1) + xcPine(202, 124, .78, '#4f9a62', 1)
      + `<path d="M70 132Q112 120 150 128T230 126V170H70z" fill="#f3f7fd"/>`
      + Array.from({length: 22}, (_, i) => `<circle cx="${xcF(86 + xcR(i, 5) * 128)}" cy="${xcF(24 + xcR(i, 6) * 96)}" r="${xcF(1 + xcR(i, 7) * 1.4)}" fill="#fff" opacity="${xcF(.55 + xcR(i, 8) * .4)}"/>`).join('');
    const fly = Array.from({length: 30}, (_, i) => `<circle cx="${xcF(84 + xcR(i, 9) * 132)}" cy="${xcF(128 + xcR(i, 10) * 10)}" r="${xcF(1.1 + xcR(i, 11) * 1.5)}" fill="#fff" style="--dx:${xcF((xcR(i, 12) - .5) * 40)}px;--dy:${xcF(50 + xcR(i, 13) * 70)}px;--d:${xcF(2.6 + xcR(i, 14) * 1.8)}s;--dl:${xcF(xcR(i, 15) * .35)}s"/>`).join('');
    const glass = `<circle cx="150" cy="88" r="74" fill="url(#xgl${u})" stroke="#e8f0ff" stroke-width="2.4" opacity=".95"/><path d="M98 42Q120 22 150 19" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/><path d="M206 120q8-10 10-22" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".3"/>`;
    const base = `<path d="M84 150Q150 170 216 150L228 184H72z" fill="#8a5a3a"/><path d="M72 184H228L224 193H76z" fill="#6b432b"/><path d="M92 156Q150 172 208 156" fill="none" stroke="#a87650" stroke-width="2" opacity=".7"/>`
      + `<rect x="114" y="166" width="72" height="14" rx="3" fill="#e9c46a"/>` + xcTx(150, 176.6, 9, '#6b432b', '聖誕快樂');
    const arrows = `<g opacity=".75" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M252 70q12 4 15 16M48 70q-12 4-15 16"/><path d="M262 80l5 6 4-5M38 80l-5 6-4-5"/></g>`;
    return {defs, items: [`<rect width="300" height="200" fill="#1f2b52"/>${stars}<ellipse cx="150" cy="194" rx="86" ry="6" fill="#141c38" opacity=".7"/>`,
      {g: 'xa-gb', items: [{clip: `xgc${u}`, cr: [150, 88, 74], items: [inner, ...xcPut(ds, [[[150, 148, 58]], [[126, 148, 54], [176, 150, 50]], [[150, 146, 52], [110, 150, 48], [192, 152, 44]]]), {g: 'xa-sn xi', live: true, items: [fly]}]}, glass, base]},
      {live: true, s: arrows}]};
  }
  if (k === 5){   // 開窗卡：雪地裡的小屋，木窗關著；點一下往外打開，裡面是娃娃圍著暖爐
    const G = '#4f8f5a', GD = '#3a6f46';
    const slats = (x, w, y0, y1) => Array.from({length: Math.floor((y1 - y0) / 8)}, (_, i) => `<path d="M${x} ${y0 + 8 + i * 8}h${w}" stroke="${GD}" stroke-width="1.2"/>`).join('');
    const heart = (cx, cy) => `<path d="M${cx} ${cy + 4}c-6-4-6-9-3-9 1.6 0 2.6 1 3 2 .4-1 1.4-2 3-2 3 0 3 5-3 9z" fill="#2c5236"/>`;
    const room = `<rect x="84" y="98" width="132" height="66" fill="#ffcf72"/><rect x="84" y="98" width="132" height="66" fill="#ffb347" opacity=".35"/>`
      + `<path d="M84 152h132v12H84z" fill="#d98a4e"/><ellipse cx="140" cy="160" rx="44" ry="5" fill="#c9453c" opacity=".55"/>`
      + Array.from({length: 4}, (_, i) => `<path d="M${96 + i * 22} 102v8" stroke="#c98f56" stroke-width="1"/><circle cx="${96 + i * 22}" cy="112" r="2.6" fill="${['#e8564a', '#ffd75e', '#4fa35a', '#5b7fc4'][i]}"/>`).join('')
      + `<rect x="171" y="118" width="38" height="46" fill="#b5563c"/><path d="M171 118h38v4h-38z" fill="#8a5a3a"/><path d="M168 114h44v6h-44z" fill="#8a5a3a"/>`
      + Array.from({length: 5}, (_, i) => `<path d="M171 ${126 + i * 8}h38" stroke="#9c4630" stroke-width=".8"/>`).join('')
      + `<path d="M178 164v-22q12-12 24 0v22z" fill="#3b2420"/>`;
    const fire = `<path d="M182 164c-2-8 4-10 3-16 5 4 4 8 6 10 1-4 3-6 5-7-1 5 4 7 2 13z" fill="#ff8a3d"/><path d="M186 164c0-5 3-6 3-9 3 3 2 5 3 6 1-2 2-3 3-3 0 3 1 4-1 6z" fill="#ffd75e"/>`;
    const sky = `<rect width="300" height="200" fill="#cfe0ee"/>` + xcFlakes(22, '#fff', 4)
      + `<path d="M0 150Q80 136 150 146T300 140V200H0z" fill="#e6f0f8"/>` + xcPine(30, 182, 1.15, '#5c9a6a', 1) + xcPine(272, 184, 1, '#5c9a6a', 1)
      + `<rect x="194" y="30" width="18" height="34" fill="#8f3b33"/><rect x="191" y="26" width="24" height="7" rx="3" fill="#fff"/>`
      + `<path d="M58 80h184v98H58z" fill="#f3e3c3"/>` + Array.from({length: 8}, (_, i) => `<path d="M58 ${90 + i * 12}h184" stroke="#e2cda6" stroke-width="1"/>`).join('')
      + `<path d="M40 84L150 22 260 84z" fill="#c9453c"/><path d="M42 84L150 23 258 84" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`
      + `<path d="M58 84h184" stroke="#b5392f" stroke-width="3"/><circle cx="150" cy="58" r="9" fill="none" stroke="#3f7a4c" stroke-width="5"/><path d="M146 66l4-4 4 4-4 3z" fill="#e8564a"/>`;
    const frame = `<rect x="82" y="96" width="136" height="70" fill="none" stroke="#7a4a2e" stroke-width="4"/><rect x="76" y="164" width="148" height="7" rx="2" fill="#8a5a3a"/><path d="M76 164h148" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
    const openL = `<path d="M82 96L62 100V162L82 166z" fill="${G}"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M62 ${106 + i * 8}L82 ${104 + i * 9}" stroke="${GD}" stroke-width="1"/>`).join('');
    const openR = `<path d="M218 96L238 100V162L218 166z" fill="${G}"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M238 ${106 + i * 8}L218 ${104 + i * 9}" stroke="${GD}" stroke-width="1"/>`).join('');
    const shutL = `<rect x="84" y="98" width="66" height="66" fill="${G}"/>${slats(84, 66, 98, 164)}<rect x="84" y="98" width="66" height="66" fill="none" stroke="${GD}" stroke-width="2"/>${heart(117, 126)}`;
    const shutR = `<rect x="150" y="98" width="66" height="66" fill="${G}"/>${slats(150, 66, 98, 164)}<rect x="150" y="98" width="66" height="66" fill="none" stroke="${GD}" stroke-width="2"/>${heart(183, 126)}`;
    const defs = `<radialGradient id="xwg${u}"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>`;
    return {defs, items: [sky, `<path d="M0 174Q150 164 300 176V200H0z" fill="#fff"/>`, {g: 'xa-gl', items: [`<ellipse cx="150" cy="184" rx="84" ry="12" fill="url(#xwg${u})"/>`]},
      room, ...xcPut(ds, [[[132, 165, 52]], [[110, 165, 46], [152, 165, 46]], [[102, 165, 40], [134, 166, 40], [164, 167, 36]]]), {g: 'xa-fi', items: [fire]}, frame,
      {g: 'xa-so', items: [{g: 'xa-sol', items: [openL]}, {g: 'xa-sor', items: [openR]}]},
      {g: 'xa-sc xi', live: true, items: [{g: 'xa-scl', items: [shutL]}, {g: 'xa-scr', items: [shutR]}]}]};
  }
  if (k === 6){   // 立體卡（1203-95 照 聖誕小遊戲_1210/立體卡重畫.mjs 的草圖重畫；12/11 使用者：「立體卡重改，這個看起來就不是正常的卡片，都變形了」）
    // 90 度立體卡：上半背板直立、下半底板平放，y130 是摺線；中間三層紙片從後到前（雪坡、大樹、雪堆＋娃娃），每片都是正的，右下錯開淡影子、底下一條紙腳。
    // 闔著是紅色封面直立蓋住背板；打開：封面以摺線為軸往前倒變成底板，三層從自己的底線一層一層立起來（css/style.css 的 .xa-k6）
    const paper = (shape, fill, edge, base, x0, x1) => `<g transform="translate(2.5 2.5)" opacity=".13">${shape.replace(/FILL/g, '#12152a').replace(/EDGE/g, 'none')}</g>`
      + shape.replace(/FILL/g, fill).replace(/EDGE/g, edge) + `<rect x="${x0}" y="${base - 1}" width="${x1 - x0}" height="3" fill="#d9c6a6"/>`;
    const pine = (x, y, h, c) => { const w = h * .66; return `<path d="M${x} ${xcF(y - h)}L${xcF(x - w * .34)} ${xcF(y - h * .52)}H${xcF(x - w * .2)}L${xcF(x - w * .5)} ${xcF(y - h * .08)}H${xcF(x + w * .5)}L${xcF(x + w * .2)} ${xcF(y - h * .52)}H${xcF(x + w * .34)}z" fill="${c}"/><rect x="${x - 2}" y="${xcF(y - h * .08)}" width="4" height="${xcF(h * .08)}" fill="#7a5134"/>`; };
    const desk = `<rect width="300" height="200" fill="#eadcc6"/><ellipse cx="150" cy="190" rx="122" ry="6" fill="#bfa98a" opacity=".45"/>`;
    const back = `<rect x="44" y="14" width="216" height="118" fill="#000" opacity=".08"/><rect x="42" y="12" width="216" height="118" fill="#fffaf0" stroke="#e6d6bc" stroke-width="1"/>`
      + `<circle cx="226" cy="40" r="9" fill="#ffe7a0"/>` + xcTx(150, 34, 15, '#c9453c', '聖誕快樂！') + xcTx(150, 46, 7.5, '#8a5a3a', 'Merry Christmas', ' font-style="italic"')
      + `<g transform="translate(70 30)"><circle r="2.6" fill="#e8564a"/><circle cx="4.5" cy="1" r="2.6" fill="#e8564a"/><path d="M-2-2q-7-5-10 0 5 2 10 0zM6-2q7-5 10 0-5 2-10 0z" fill="#4f9a62"/></g>`;
    const floor = `<rect x="42" y="130" width="216" height="56" fill="#f3e9d6" stroke="#e6d6bc" stroke-width="1"/><rect x="42" y="130" width="216" height="5" fill="#d9c6a6" opacity=".35"/>`;
    const crease = `<path d="M42 130H258" stroke="#cdb894" stroke-width="1.2"/>`;
    const L1 = paper(`<path d="M58 138V112Q78 98 100 108Q124 92 150 104Q176 92 200 106Q222 96 242 110V138z" fill="FILL" stroke="EDGE" stroke-width="1.2"/>`, '#fff', '#cfe0ee', 138, 58, 242)
      + pine(86, 112, 26, '#6aa877') + pine(218, 114, 22, '#79b585');
    const tree = `<path d="M150 66L128 96H138L118 124H132L106 156H194L168 124H182L162 96H172z" fill="FILL" stroke="EDGE" stroke-width="1.2" stroke-linejoin="round"/>`;
    const L2 = paper(tree, '#3f8a4c', '#2f6e3a', 156, 128, 172)
      + `<path d="M150 66L138 96H150zM150 96L132 124H150zM150 124L120 156H150z" fill="#4f9a5c" opacity=".55"/>`
      + `<path d="M150 52l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" fill="#ffd75e" stroke="#e0a800" stroke-width=".8"/>`
      + [[144, 88, '#e8564a'], [157, 106, '#ffd75e'], [140, 116, '#6fb8ff'], [162, 136, '#e8564a'], [134, 146, '#ffd75e'], [154, 148, '#ff8fd0']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3" fill="${c}"/><circle cx="${x - .8}" cy="${y - .9}" r=".9" fill="#fff" opacity=".8"/>`).join('');
    const L3 = paper(`<path d="M70 178V166Q92 156 116 163Q146 152 176 162Q206 154 230 166V178z" fill="FILL" stroke="EDGE" stroke-width="1.2"/>`, '#fff', '#cfe0ee', 178, 70, 230);
    const cover = `<rect x="42" y="12" width="216" height="118" fill="#c9453c" stroke="#a5342d" stroke-width="1"/><rect x="52" y="20" width="196" height="102" rx="3" fill="none" stroke="#e9c46a" stroke-width="1.4"/>`
      + `<path d="M150 42l4.4 9 9.9 1.4-7.2 7 1.7 9.8-8.8-4.6-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4z" fill="#e9c46a"/>` + xcTx(150, 92, 12, '#f6dfa0', 'Merry Christmas');
    return {defs: '', items: [desk, back, {g: 'xa-fl', items: [floor]}, crease,
      {g: 'xa-p1', items: [L1]}, {g: 'xa-p2', items: [L2]},
      {g: 'xa-p3', items: [L3, ...xcPut(ds, [[[150, 172, 44]], [[128, 172, 40], [172, 172, 40]], [[112, 170, 38], [150, 174, 42], [190, 171, 38]]])]},
      {g: 'xa-cv xi', live: true, items: [cover]}]};
  }
  if (k === 7){   // 點燈卡：深藍色紙、金線勾的樹；點樹頂的星星，燈從下面一圈一圈亮上去
    const GO = '#e9c46a', cols = ['#ff6b6b', '#ffd75e', '#7fd36b', '#6fb8ff', '#ff8fd0'];
    const stars = Array.from({length: 40}, (_, i) => `<circle cx="${xcF(xcR(i, 21) * 300)}" cy="${xcF(xcR(i, 22) * 160)}" r="${xcF(.5 + xcR(i, 23) * 1.1)}" fill="#fff3c4" opacity="${xcF(.3 + xcR(i, 24) * .55)}"/>`).join('');
    const tree = `<path d="M150 34L94 158H206z" fill="none" stroke="${GO}" stroke-width="1.3" stroke-linejoin="round" opacity=".9"/>`
      + `<path d="M150 34L126 88 168 76 112 128 186 112 100 158" fill="none" stroke="${GO}" stroke-width=".8" stroke-dasharray="2 3" opacity=".55"/><path d="M146 158v12h8v-12" fill="none" stroke="${GO}" stroke-width="1.3"/>`;
    const rings = [146, 122, 98, 74, 54].map((y, i) => {
      const hw = (y - 30) / 128 * 56, A = [150 - hw, y - 5], B = [150 + hw, y - 5], C = [150, y + 9], n = Math.max(3, Math.round(hw / 7));
      const pt = t => [(1 - t) * (1 - t) * A[0] + 2 * (1 - t) * t * C[0] + t * t * B[0], (1 - t) * (1 - t) * A[1] + 2 * (1 - t) * t * C[1] + t * t * B[1]];
      const bulbs = Array.from({length: n}, (_, j) => { const [x, yy] = pt((j + .5) / n), c = cols[(j + i * 2) % cols.length]; return `<circle class="hl" cx="${xcF(x)}" cy="${xcF(yy)}" r="4.4" fill="${c}" opacity=".35"/><circle cx="${xcF(x)}" cy="${xcF(yy)}" r="2" fill="${c}"/><circle cx="${xcF(x - .6)}" cy="${xcF(yy - .7)}" r=".6" fill="#fff" opacity=".8"/>`; }).join('');
      return {g: 'xa-r', st: `--i:${i}`, items: [`<path d="M${xcF(A[0])} ${xcF(A[1])}Q${C[0]} ${C[1]} ${xcF(B[0])} ${xcF(B[1])}" fill="none" stroke="${GO}" stroke-width=".8" opacity=".8"/>${bulbs}`]};
    });
    const star = `<circle cx="150" cy="30" r="15" fill="#ffd75e" opacity=".22"/><path d="${xcStarD(150, 30, 9, 4)}" fill="#ffd75e" stroke="#fff3c4" stroke-width=".8"/>`;
    return {defs: '', items: [`<rect width="300" height="200" fill="#1b2550"/><rect y="120" width="300" height="80" fill="#202d60" opacity=".7"/>${stars}`,
      `<path d="M0 172Q150 158 300 172V200H0z" fill="#26386c"/><path d="M0 178Q150 166 300 178" fill="none" stroke="#3b4f8a" stroke-width="1.4"/>`,
      tree, ...rings, {g: 'xa-st', items: [star]},
      ...xcPut(ds, [[[230, 180, 44]], [[70, 180, 42], [230, 180, 42]], [[64, 180, 40], [236, 180, 40], [204, 184, 32]]]),
      xcTx(150, 195, 8.5, GO, 'MERRY CHRISTMAS', ' letter-spacing="2.4"')]};
  }
  if (k === 8){   // 郵票卡：娃娃變成兩色孔版印刷的聖誕郵票，印得有點錯位，再蓋一個「薯餅的小窩」郵戳
    const defs = [...new Set(ds)].map(d => { const q = xcRisoK(d); return xcRisoF(`xrp${u}${d}`, [.93, .44, .6], q.pk) + xcRisoF(`xrt${u}${d}`, [.12, .45, .47], q.tl); }).join('')
      + `<pattern id="xht${u}" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".95" fill="${XC_INK.pk}" opacity=".75"/></pattern>`;
    const n = Math.max(1, Math.min(3, ds.length)), L = [
      [{x: 86, y: 101, w: 112, h: 144, r: -3}],
      [{x: 66, y: 98, w: 92, h: 118, r: -5}, {x: 152, y: 110, w: 92, h: 118, r: 4}],
      [{x: 54, y: 92, w: 80, h: 102, r: -5}, {x: 136, y: 86, w: 80, h: 102, r: 2}, {x: 218, y: 98, w: 80, h: 102, r: 6}]][n - 1];
    const PAPER = '#f6eddc';
    const stamp = (d, s, i) => {
      const w = s.w, h = s.h, x0 = -w / 2, y0 = -h / 2, dw = Math.min(w - 26, h - 54);
      const perf = [];
      for (let x = x0 + 4; x <= -x0 - 3; x += 7.5) perf.push([x, y0], [x, -y0]);
      for (let y = y0 + 4; y <= -y0 - 3; y += 7.5) perf.push([x0, y], [-x0, y]);
      const hills = `<path d="M${x0 + 7} ${-y0 - 30}q${w * .2} -10 ${w * .42} -2t${w * .44} -4V${-y0 - 7}H${x0 + 7}z" fill="url(#xht${u})"/>`;
      return {g: 'xa-sp', st: `--i:${i}`, items: [{t: [s.x, s.y], r: s.r, items: [
        `<rect x="${x0 + 1.5}" y="${y0 + 2}" width="${w}" height="${h}" fill="#3b2f22" opacity=".12"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#fffdf6"/>`
          + perf.map(([x, y]) => `<circle cx="${xcF(x)}" cy="${xcF(y)}" r="2.5" fill="${PAPER}"/>`).join('')
          + `<rect x="${x0 + 7}" y="${y0 + 7}" width="${w - 14}" height="${h - 14}" fill="#fbf3e3"/>${hills}`
          + `<circle cx="${-x0 - 22}" cy="${y0 + 26}" r="9" fill="url(#xht${u})"/>`
          + `<rect x="${x0 + 10}" y="${y0 + 10}" width="${w - 20}" height="${h - 20}" fill="none" stroke="${XC_INK.tl}" stroke-width=".8"/>`
          + `<text x="${x0 + 14}" y="${y0 + 22}" font-size="${w > 100 ? 10 : 8.5}" fill="${XC_INK.tl}" font-weight="800">${DOLL_NAME[d] || ''}</text>`
          + `<text x="${x0 + 14}" y="${-y0 - 14}" font-size="${w > 100 ? 15 : 12}" fill="${XC_INK.tl}" font-weight="800">${yr}</text>`
          + `<text x="${-x0 - 13}" y="${-y0 - 14}" font-size="${w > 100 ? 7 : 6}" fill="${XC_INK.pk}" font-weight="800" text-anchor="end">薯餅郵便</text>`,
        {d, x: -dw / 2, y: y0 + 22, w: dw, riso: `${u}${d}`}]}]};
    };
    const stamps = ds.slice(0, n).map((d, i) => stamp(d, L[i], i));
    const P = [{x: 226, y: 64, r: 32}, {x: 250, y: 54, r: 27}, {x: 246, y: 40, r: 24}][n - 1];
    const R = P.r, waves = [-9, 0, 9].map(dy => `<path d="M${R + 3} ${dy}q8-6 16 0t16 0 16 0 16 0" fill="none" stroke="${XC_INK.pm}" stroke-width="1.6"/>`).join('');
    const mark = `<g opacity=".86"><circle r="${R}" fill="none" stroke="${XC_INK.pm}" stroke-width="2"/><circle r="${R - 5}" fill="none" stroke="${XC_INK.pm}" stroke-width="1"/>`
      + xcTx(0, xcF(-R * .32), xcF(R * .24), XC_INK.pm, '薯餅的小窩') + xcTx(0, xcF(R * .16), xcF(R * .38), XC_INK.pm, mdt) + xcTx(0, xcF(R * .54), xcF(R * .2), XC_INK.pm, '聖誕市集') + waves + '</g>';
    const merry = n < 3
      ? (x, z) => [`<text x="${x}" y="142" font-size="${z}" font-weight="800" text-anchor="middle">Merry</text>`, `<text x="${x}" y="${142 + z * 1.2}" font-size="${z}" font-weight="800" text-anchor="middle">Christmas</text>`].join('')
      : (x, z) => `<text x="150" y="186" font-size="${z}" font-weight="800" text-anchor="middle">Merry Christmas</text>`;
    const mx = n === 1 ? 232 : 252, mz = n === 1 ? 18 : 15;
    const tri = n < 3 ? [0, 1, 2, 3].map(i => `<path d="M${mx - 30 + i * 20} ${184 - (i % 2) * 3}l4-7 4 7z" fill="${i % 2 ? XC_INK.pk : XC_INK.tl}"/>`).join('') : '';
    return {defs, items: [`<rect width="300" height="200" fill="${PAPER}"/>` + Array.from({length: 60}, (_, i) => `<circle cx="${xcF(xcR(i, 31) * 300)}" cy="${xcF(xcR(i, 32) * 200)}" r=".5" fill="#b9a27f" opacity=".35"/>`).join(''),
      ...stamps, {g: 'xa-pk', items: [`<g fill="${XC_INK.pk}" transform="translate(1.6 1.2)">${merry(mx, mz)}</g>`]}, `<g fill="${XC_INK.tl}" style="mix-blend-mode:multiply">${merry(mx, mz)}</g>${tri}`,
      {g: 'xa-pm', items: [{t: [P.x, P.y], r: -12, items: [mark]}]}]};
  }
  if (k === 9){   // 雪橇拉拉卡：三層剪紙的雪坡，拉右邊的拉環，雪橇載著娃娃滑下山
    const defs = `<linearGradient id="xsk${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4cfbf"/><stop offset="1" stop-color="#fbeee6"/></linearGradient>`;
    const ppine = (x, y, s, c) => `<path d="M${x} ${y - 34 * s}l${11 * s} ${17 * s}h${-5 * s}l${9 * s} ${14 * s}h${-30 * s}l${9 * s} ${-14 * s}h${-5 * s}z" fill="${c}"/><rect x="${x - 2 * s}" y="${y - 3 * s}" width="${4 * s}" height="${6 * s}" fill="#8a5a3a"/>`;
    const S = XC_SLED, tr = Array.from({length: 22}, (_, i) => xcBz(.06 + i * (.5 / 21))).map(([x, y], i) => `${i ? 'L' : 'M'}${xcF(x)} ${xcF(y + 1.4)}`).join('');
    const sled = `<path d="M-40-6V-18q0-4 4-4h4V-6z" fill="#b5392f"/>`;
    const seat = `<rect x="-40" y="-7" width="76" height="8" rx="2" fill="#d9453c"/><path d="M-36-3h68" stroke="#b5392f" stroke-width="1"/>`
      + `<path d="M-30 1v6M-2 1v6M24 1v6" stroke="#8a5a3a" stroke-width="2"/><path d="M-46 7H36Q48 7 48-2q0-5-5-5" fill="none" stroke="#8a5a3a" stroke-width="2.6" stroke-linecap="round"/>`;
    const tab = `<rect x="283" y="104" width="10" height="70" rx="2" fill="#e9d2c7"/><rect x="284.5" y="132" width="7" height="34" rx="2" fill="#d9453c"/><circle cx="288" cy="126" r="6" fill="none" stroke="#d9453c" stroke-width="2.4"/>`
      + `<path d="M288 172v8m-3-3 3 3 3-3" fill="none" stroke="#b5392f" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    return {defs, items: [`<rect width="300" height="200" fill="url(#xsk${u})"/><circle cx="244" cy="44" r="20" fill="#fdf1dc" opacity=".95"/>` + xcFlakes(16, '#fff', 6),
      `<path d="M0 96Q60 70 120 88T240 78T300 86V200H0z" fill="#e9b6a5"/>` + ppine(40, 90, .55, '#c98c7c') + ppine(262, 84, .5, '#c98c7c') + ppine(140, 92, .45, '#c98c7c'),
      `<path d="M0 128Q80 104 160 120T300 112V200H0z" fill="#f3d3c6"/>` + ppine(206, 122, .9, '#5c9a6a') + ppine(232, 126, .7, '#5c9a6a') + ppine(118, 124, .6, '#5c9a6a'),
      `<path d="M0 102C90 108 180 140 300 158V200H0z" fill="#fffaf6"/><path d="M0 102C90 108 180 140 300 158" fill="none" stroke="#ecd6cc" stroke-width="1.6"/>`,
      {g: 'xa-tr', items: [`<path d="${tr}" pathLength="100" fill="none" stroke="#e7cfc5" stroke-width="2.4" stroke-linecap="round"/>`]},
      {g: 'xa-sl', items: [{t: [S.x1, S.y1], r: S.r1, items: [sled, ...xcPut(ds, [[[0, 3, 48]], [[-17, 3, 44], [18, 3, 40]], [[0, 1, 40], [-26, 3, 36], [25, 3, 34]]]), seat]}]},
      `<path d="M0 170Q150 160 300 186V200H0z" fill="#fff" opacity=".7"/>`, {g: 'xa-tb', items: [tab]}]};
  }
  // 大聖誕樹（0）：深藍的夜、星星、雪地，樹上掛滿吊飾、燈亮著、樹頂的星星亮
  const or = {}; for (let i = 0; i < XM_SLOTS; i++) or[i] = XM_ORN[(i * 5 + 2) % XM_ORN.length].id;
  const stars = Array.from({length: 22}, (_, i) => `<circle cx="${(i * 71 + 13) % 296 + 2}" cy="${(i * 29 + 7) % 90 + 4}" r="${(.8 + (i % 3) * .5).toFixed(1)}" fill="#fff3c4" opacity="${(.5 + (i % 4) * .12).toFixed(2)}"/>`).join('');
  const bg = `<rect width="300" height="200" fill="#26315f"/><rect y="90" width="300" height="110" fill="#2f3c72"/>${stars}`
    + `<path d="M0 168c50-12 100-14 150-8 52-8 104-6 150 4v36H0z" fill="#eef4fb"/>`
    + xmTree(XC_C, 150, 22, 176, 64, {o: or, full: 1}, {lit: true, r: 4.6}).svg + xcFlakes(18, '#fff', 3);
  return {defs: '', items: [bg, ...xcPut(ds, [[[242, 192, 54]], [[58, 192, 52], [242, 192, 52]], [[54, 194, 48], [246, 194, 48], [206, 198, 38]]])]};
}
// 五角星的路徑
function xcStarD(cx, cy, R, r){ let d = ''; for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += `${i ? 'L' : 'M'}${xcF(cx + q * Math.cos(a))} ${xcF(cy + q * Math.sin(a))}`; } return d + 'z'; }
// 一隻娃娃（郵票卡的是兩色印：粉紅那一版印得有點錯位，青綠那一版疊上去）
function xcDollSvg(o, live){
  const src = SPR[o.d]; if (!src) return '';
  const at = (dx, dy) => `x="${xcF(o.x + (dx || 0))}" y="${xcF(o.y + (dy || 0))}" width="${xcF(o.w)}" height="${xcF(o.w)}" preserveAspectRatio="none"`;
  if (o.riso !== undefined){
    const pk = `<image href="${src}" ${at(1.6, 1.2)} filter="url(#xrp${o.riso})"/>`;
    return (live ? `<g class="xt xa-pk">${pk}</g>` : pk) + `<image href="${src}" ${at()} filter="url(#xrt${o.riso})" style="mix-blend-mode:multiply"/>`;
  }
  let s = `<image href="${src}" ${at()}/>`;
  if (o.hat){ const h = xcHat(o.x, o.y, o.w, o.d); if (h) s += `<image href="${h.src}" x="${xcF(h.x)}" y="${xcF(h.y)}" width="${xcF(h.w)}" height="${xcF(h.h)}" preserveAspectRatio="none"${h.rot ? ` transform="rotate(${h.rot} ${xcF(h.x + h.w / 2)} ${xcF(h.y + h.h / 2)})"` : ''}/>`; }
  return s;
}
const xcTf = it => (it.t ? `translate(${it.t[0]} ${it.t[1]})` : '') + (it.r ? ` rotate(${it.r})` : '');
const xcGOpen = it => { const tf = xcTf(it), a = (tf ? ` transform="${tf.trim()}"` : '') + (it.clip ? ` clip-path="url(#${it.clip})"` : ''); return a ? `<g${a}>` : ''; };
// items 變成 svg；live：會動的那一份（多畫一開始的樣子，動畫的那幾組加 class）
function xcItems(items, live){
  return items.map(it => {
    if (typeof it === 'string') return it;
    if (it.live && !live) return '';
    if (it.s !== undefined) return it.s;
    if (it.d) return xcDollSvg(it, live);
    const o = xcGOpen(it), inner = xcItems(it.items || [], live), g1 = o ? o + inner + '</g>' : inner;
    return it.g && live ? `<g class="xt ${it.g}"${it.st ? ` style="${it.st}"` : ''}>${g1}</g>` : g1;
  }).join('');
}
// 存成圖片用：攤平成一段一段的 svg 和娃娃（娃娃另外畫在畫布上，帶著外面那幾組的位移、旋轉，還有 cr）
// cr：[圓心 x, 圓心 y, 半徑]，跟同一組的 clip 是同一個圓。clip 只切得到 svg，切不到另外畫的娃娃，有娃娃在裡面就要寫 cr
function xcFlat(items, cx, out){
  items.forEach(it => {
    if (typeof it === 'string') out.push({s: cx.w0 + it + cx.w1});
    else if (it.live) return;
    else if (it.s !== undefined) out.push({s: cx.w0 + it.s + cx.w1});
    else if (it.d) out.push({d: it, tf: cx.tf});
    else { const o = xcGOpen(it); xcFlat(it.items || [], o ? {w0: cx.w0 + o, w1: '</g>' + cx.w1, tf: cx.tf.concat([{t: it.t || [0, 0], r: it.r || 0, cr: it.cr}])} : cx, out); }
  });
  return out;
}
let xcU = 0;
// 卡片上用的日子：郵票上的年份、郵戳的月日
const xcOpt = t => { const s = /^\d{4}-\d{2}-\d{2}$/.test(t || '') ? t : todayStr(); return {yr: s.slice(0, 4), md: `${+s.slice(5, 7)}.${+s.slice(8, 10)}`}; };
// 不會動的一張（攤位的清單、留言串的小圖、紀念冊）：直接是動完的樣子
function xcSvg(n, label, o){
  const x = xcDec(n), u = ++xcU, a = xcArt(x.k, x.ds, Object.assign({u}, o));
  return `<svg class="xc-art" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice"${label === false ? ' aria-hidden="true"' : ` role="img" aria-label="聖誕卡：${XC_KINDS[x.k]}"`}><defs>${a.defs}</defs>${xcItems(a.items, false)}</svg>`;
}
// 白邊的一張（跟旅行明信片同一個框 .tvpc）
const xcCard = (n, label, o) => `<div class="tvpc xc-pc">${xcSvg(n, label, o)}</div>`;
// 會動的一張：一開始的樣子、點了會怎樣寫在 css 的「會動的卡片」
function xcLive(n, o){
  const x = xcDec(n), u = ++xcU, a = xcArt(x.k, x.ds, Object.assign({u}, o)), how = XC_HOW[x.k];
  return `<div class="xa xa-k${x.k}" data-xa="${x.k}"${how ? ` role="button" tabindex="0" aria-label="聖誕卡：${XC_KINDS[x.k]}。${x.k === 4 ? "左右滑一下或搖一搖手機，雪會飄起來" : how}"` : ` role="img" aria-label="聖誕卡：${XC_KINDS[x.k]}"`}><svg class="xc-art" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${a.defs}</defs>${xcItems(a.items, true)}</svg></div>`;
}
// 重新播一次
function xaGo(el){ el.classList.remove('go'); void el.getBoundingClientRect(); el.classList.add('go'); }
function xaAct(el){
  const k = +el.dataset.xa;
  if (k === 5) el.classList.toggle('go');
  else if (k >= 4) xaGo(el);
}
let xaP = null, xaSkip = 0;
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('.xa[data-xa]'); if (!a || Date.now() - xaSkip < 450) return; xaAct(a); });
document.addEventListener('keydown', e => { const a = e.target; if ((e.key === 'Enter' || e.key === ' ') && a && a.matches && a.matches('.xa[data-xa][role="button"]')){ e.preventDefault(); xaAct(a); } });
document.addEventListener('pointerdown', e => { const a = e.target.closest && e.target.closest('.xa-k4,.xa-k9'); xaP = a ? {a, x: e.clientX, y: e.clientY, done: false} : null; });
document.addEventListener('pointermove', e => {
  if (!xaP || xaP.done) return;
  const dx = Math.abs(e.clientX - xaP.x), dy = e.clientY - xaP.y;
  if ((xaP.a.dataset.xa === '4' && dx > 22) || (xaP.a.dataset.xa === '9' && dy > 14)){ xaP.done = true; xaSkip = Date.now(); xaGo(xaP.a); }
});
document.addEventListener('pointerup', () => { xaP = null; });
// 搖手機：水晶球的雪飄起來（iPhone 要另外問權限，不問；Android 直接有）
{ let last = 0, prev = null;
  window.addEventListener('devicemotion', e => {
    const g = e.accelerationIncludingGravity; if (!g || g.x === null) return;
    const v = [g.x, g.y, g.z], d = prev ? Math.hypot(v[0] - prev[0], v[1] - prev[1], v[2] - prev[2]) : 0; prev = v;
    if (d < 14 || Date.now() - last < 1500) return;
    const els = [...document.querySelectorAll('#sheet:not([hidden]) .xa-k4')]; if (!els.length) return;
    last = Date.now(); els.forEach(xaGo);
  }); }

/* ---------- 信封：收到的人先看到信封，點封蠟打開，卡片滑出來 ---------- */
function xcSealSvg(d, cx, cy, r, u, col){
  const sc = Array.from({length: 14}, (_, i) => { const a = i / 14 * Math.PI * 2; return `<circle cx="${xcF(cx + Math.cos(a) * r * .86)}" cy="${xcF(cy + Math.sin(a) * r * .86)}" r="${xcF(r * .26)}" fill="${col}"/>`; }).join('');
  return `${sc}<circle cx="${cx}" cy="${cy}" r="${xcF(r * .9)}" fill="${col}"/><circle cx="${cx}" cy="${cy}" r="${xcF(r * .68)}" fill="#e05a4e" opacity=".55"/>`
    + `<clipPath id="xsl${u}"><circle cx="${cx}" cy="${cy}" r="${xcF(r * .62)}"/></clipPath>`
    + (SPR[d] ? `<image href="${SPR[d]}" x="${xcF(cx - r * .8)}" y="${xcF(cy - r * .66)}" width="${xcF(r * 1.6)}" height="${xcF(r * 1.6)}" clip-path="url(#xsl${u})" preserveAspectRatio="none"/>` : '')
    + `<circle cx="${cx}" cy="${cy}" r="${xcF(r * .62)}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".5"/><path d="M${xcF(cx - r * .5)} ${xcF(cy - r * .5)}q${xcF(r * .3)} ${xcF(-r * .25)} ${xcF(r * .62)} ${xcF(-r * .2)}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`;
}
// 信封分兩半：後面（裡面和打開的蓋子，在卡片後面）、前面（口袋、關著的蓋子、封蠟，在卡片前面）
function xcEnvSvg(e, seal, u){
  const c = XC_ENV[e] || XC_ENV[0];
  const back = `<rect x="30" y="52" width="240" height="144" rx="4" fill="${c.i}"/><g class="xe-fo"><path d="M30 52L150 14 270 52z" fill="${c.f}"/><path d="M44 52L150 22 256 52" fill="none" stroke="${c.l}" stroke-width="1.2" opacity=".5"/></g>`;
  const front = `<path d="M30 52L150 124 30 196z" fill="${c.b}"/><path d="M270 52L150 124 270 196z" fill="${c.b}"/><path d="M30 196L150 110 270 196z" fill="${c.f}"/>`
    + `<path d="M30 52L150 124 270 52M30 196L150 110 270 196" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="1"/>`
    + `<rect x="226" y="166" width="30" height="22" fill="#fffdf6"/><rect x="229" y="169" width="24" height="16" fill="none" stroke="#e8564a" stroke-width=".8" stroke-dasharray="2 1.5"/><path d="M241 172l6 10h-12z" fill="#4fa35a"/>`
    + `<g class="xe-fc"><path d="M30 52L150 136 270 52z" fill="${c.f}"/><path d="M30 52L150 136 270 52" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="1.2"/></g>`
    + `<g class="xe-sl">${xcSealSvg(seal, 150, 128, 20, u, c.w)}</g>`;
  return {back, front};
}
// 小小的信封（寫卡片時預覽信封和封蠟）
function xcEnvMini(e, seal){
  const u = ++xcU, v = xcEnvSvg(e, seal, u);
  return `<svg class="xc-env" viewBox="20 40 260 160" role="img" aria-label="${(XC_ENV[e] || XC_ENV[0]).n}色信封，封蠟是${DOLL_NAME[seal] || ''}">${v.back}${v.front}</svg>`;
}
// 信箱裡的一張：sealed 還沒打開就先是信封（卡片藏在口袋裡）
function xcEnvelope(n, inner, sealed, id){
  const x = xcDec(n), u = ++xcU, v = xcEnvSvg(x.e, x.seal, u);
  return `<div class="xe ${sealed ? '' : 'op out'}" data-xe="${id || ''}"><svg class="xe-bk" viewBox="0 0 300 200" aria-hidden="true">${v.back}</svg><div class="xe-card">${inner}</div>`
    + `<button type="button" class="xe-fr" aria-label="${XC_ENV[x.e].n}色的信封，封蠟是${DOLL_NAME[x.seal] || ''}。點封蠟打開"${sealed ? '' : ' disabled tabindex="-1" aria-hidden="true"'}><svg viewBox="0 0 300 200" aria-hidden="true">${v.front}</svg></button></div>`;
}
const xcSeen = new Set();   // 這次打開過的信封（重畫信箱時不用再拆一次）
function xeOpen(xe){
  if (xe.classList.contains('op')) return;
  if (xe.dataset.xe) xcSeen.add(xe.dataset.xe);
  const red = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fin = () => {
    xe.classList.add('out');
    const fr = xe.querySelector('.xe-fr'); if (fr){ fr.disabled = true; fr.tabIndex = -1; fr.setAttribute('aria-hidden', 'true'); }
    const a = xe.querySelector('.xa');
    if (a && XC_AUTO[+a.dataset.xa] && !red) setTimeout(() => { if (a.isConnected) xaGo(a); }, 420);
    const bd = xe.closest('.ml-bd');
    if (bd){
      const t = bd.querySelector('.xc-tip'); if (t) t.textContent = (a && XC_HOW[+a.dataset.xa]) || '';
      bd.querySelectorAll('[data-xcback],[data-xcsave]').forEach(b => { b.hidden = false; });
    }
  };
  xe.classList.add('op');
  if (red) fin(); else setTimeout(fin, 1250);
}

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
// 攤位裡：一條繩子夾著四張卡片（水晶球、點燈、開窗、雪橇），下面一層放信封
function xcRack(ry, wy, c){
  const dk = c.dk('#9a6431'), y0 = ry + 22, cw = 14, ch = cw * 2 / 3;
  const rope = `<path d="M19 ${y0 - 1}Q50 ${y0 + 2.5} 81 ${y0 - 1}" fill="none" stroke="${dk}" stroke-width=".5"/>`;
  const cards = [4, 7, 5, 9].map((k, i) => {
    const x = 21 + i * 15.4, y = y0 + (i === 1 || i === 2 ? 1.2 : 0), a = xcArt(k, XC_DEF[k], {u: ++xcU});
    return `<rect x="${x - .6}" y="${y - .6}" width="${cw + 1.2}" height="${xcF(ch + 1.2)}" rx=".6" fill="${c.dk('#fff')}"/>`
      + `<svg x="${x}" y="${y}" width="${cw}" height="${xcF(ch)}" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice"><defs>${a.defs}</defs>${xcItems(a.items, false)}</svg>`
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

/* ---------- 攤位的清單：會動的六張在前，平面卡四張在後 ---------- */
function xcPanel(ds){
  const who = ds.length ? `<p class="stw-who">${andJoin(ds.map(d => DOLL_NAME[d]))}在這裡</p>` : '';
  const row = k => `<li class="xc-li"><span class="xc-th">${xcCard(k, false)}</span><span class="xc-nm"><span class="xc-nn"><b>${XC_KINDS[k]}</b><small>${XC_SUB[k]}</small></span><button type="button" class="btn y sm" data-stwbuy="${k}" aria-label="寫一張${XC_KINDS[k]}，${XC_P} 枚幣">${COIN}${XC_P}</button></span></li>`;
  return `${who}<div class="al-sec">會動的卡片</div><ul class="stw-menu xc-menu">${[4, 5, 6, 7, 8, 9].map(row).join('')}</ul>
    <div class="al-sec">平面卡</div><ul class="stw-menu xc-menu">${[0, 1, 2, 3].map(row).join('')}</ul>
    <p class="bk-note">挑一張，配好娃娃和信封，寫一句話，寄給朋友，或送給家裡的一隻娃娃。寄出去才收錢。</p>`;
}
function xcBuy(id){
  const k = +id; if (!xcKindOk(k) || stwIn !== 'xcard' || !xmState) return;   // 沒開市一律買不到
  if (!xmCanBuy(XC_P)) return;
  xcCompose(k);
}

/* ---------- 寫卡片：配娃娃、信封、封蠟，選寄給誰 ---------- */
let xcDraft = null, xcBusy = false;
const xcDolls = () => { const met = (S.album && S.album.met) || {}; return DOLLS.filter(d => DOLL_N[d] && met[d] && SPR[d]); };
const xcCode = d => xcEnc({k: d.k, e: d.e, s: d.s, own: d.own});
function xcCompose(k){
  const net = typeof sNet === 'function' ? sNet() : null;
  xcDraft = {k, msg: '', to: null, doll: null, own: [], e: 0, s: null, friends: net ? null : []};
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
  const ds = xcDolls(), x = xcData(), code = xcCode(d), dc = xcDec(code);
  const chip = (n, attr, on, dis) => `<button type="button" class="ng-chip xc-dc ${on ? 'on' : ''}" ${attr}="${n}" aria-pressed="${on}"${dis ? ' disabled' : ''}><img src="${SPR[n]}" alt="">${DOLL_NAME[n]}</button>`;
  const def = XC_DEF[d.k].length ? `沒選就是原本的${andJoin(XC_DEF[d.k].map(n => DOLL_NAME[n]))}。` : '沒選就照原本的樣子。';
  const on = ds.length
    ? `<div class="ng-chips">${ds.map(n => chip(n, 'data-xcw', d.own.includes(n), !d.own.includes(n) && d.own.length >= 3)).join('')}</div><p class="bk-note xc-nt">最多 3 隻，選了誰就畫誰。${def}</p>`
    : `<p class="bk-note xc-nt">家裡還沒有娃娃。${def}</p>`;
  const env = `<div class="xc-envrow">${xcEnvMini(dc.e, dc.seal)}<div class="xc-envc"><div class="ng-chips">${XC_ENV.map((c, i) => `<button type="button" class="ng-chip xc-sw ${dc.e === i ? 'on' : ''}" data-xce="${i}" aria-pressed="${dc.e === i}"><i style="background:${c.b}"></i>${c.n}</button>`).join('')}</div></div></div>`
    + (ds.length ? `<p class="bk-note xc-nt">封蠟上的娃娃</p><div class="ng-chips">${ds.map(n => chip(n, 'data-xcs', dc.seal === n)).join('')}</div>` : '');
  const dl = ds.length ? `<div class="ng-chips">${ds.map(n => chip(n, 'data-xcd', d.doll === n)).join('')}</div>` : '<p class="bk-note xc-nt">家裡還沒有娃娃。</p>';
  const dn = d.doll ? `<p class="bk-note xc-nt">${x.g[d.doll] ? `${DOLL_NAME[d.doll]}今年收過你的卡片了，這張牠會收下，不會再回信。` : `明天${DOLL_NAME[d.doll]}會回你一封信。`}</p>` : '';
  const ok = !!(d.doll || d.to), how = XC_HOW[d.k];
  const old = $('#sheet .xc-pv .xa'), keep = old && old.dataset.code === String(code) ? old : null;
  openSheet(`<div class="hd">${CARD_ICON}<span>寫聖誕卡片</span><small class="pc-left">${XC_KINDS[d.k]}</small></div><div class="pc-box xc-box">
    <div class="xc-pv"><div class="tvpc xc-pc">${xcLive(code)}</div>${how ? `<p class="tvpc-cap xc-how">${how}</p>` : ''}</div>
    <div class="al-sec">寫一句話</div>
    <input class="tx-in pc-in xc-tx" type="text" maxlength="${CARD_LEN}" placeholder="想說的話" aria-label="卡片上的話，${CARD_LEN} 字以內">
    <div class="al-sec">卡片上站誰</div>${on}
    <div class="al-sec">信封和封蠟</div>${env}
    <div class="al-sec">寄給朋友</div>${fr}
    <div class="al-sec">送給家裡的娃娃</div>${dl}${dn}</div>
    <div class="ml-ft"><button type="button" class="btn" data-xc="back">換一張</button><button type="button" class="btn y" data-xc="send" ${ok && !xcBusy ? '' : 'disabled'} aria-label="寄出，${XC_P} 枚幣">${xcBusy ? '寄出中……' : `寄出（${XC_P} 枚）`}</button></div>`);
  const pv = $('#sheet .xc-pv .xa');
  if (pv){ if (keep) pv.replaceWith(keep); else { pv.dataset.code = String(code); if (XC_AUTO[d.k]) setTimeout(() => { if (pv.isConnected) xaGo(pv); }, 250); } }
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
// 寄給朋友：明信片那一套（一天 3 張共用）。規則擋下來就說寄不出去，不扣幣、不算張數
async function xcPost(d){
  const net = typeof sNet === 'function' ? sNet() : null;
  if (!net || cardMail().pcn.n >= CARD_DAY) return;
  const f = (d.friends || []).find(x => x.uid === d.to);
  if (!f || f.hasMe === false) return;
  xcBusy = true; xcPaint();
  try {
    const msg = sText(d.msg, CARD_LEN), code = xcCode(d);
    const cid = await net.cardSend({to: d.to, xc: code, msg, fromName: net.me.name});
    S.coins -= XC_P; cardMail().pcn.n++;
    if (typeof letterWrote === 'function') letterWrote('pc', d.to, msg, {c: typeof cid === 'string' ? cid : '', xc: code});   // 朋友回這張時，留言串最上面畫這張（js/thread.js）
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
  const d = xcDraft;
  if (b.dataset.xcf !== undefined && d.friends){ const f = d.friends[+b.dataset.xcf]; if (f && f.hasMe !== false){ d.to = f.uid; d.doll = null; xcPaint(); } return; }
  if (b.dataset.xcd !== undefined){ if (DOLL_NAME[b.dataset.xcd]){ d.doll = b.dataset.xcd; d.to = null; xcPaint(); } return; }
  if (b.dataset.xcw !== undefined){
    const n = b.dataset.xcw; if (!DOLL_NAME[n]) return;
    if (d.own.includes(n)) d.own = d.own.filter(v => v !== n); else if (d.own.length < 3) d.own.push(n);
    xcPaint(); return;
  }
  if (b.dataset.xce !== undefined){ d.e = +b.dataset.xce || 0; xcPaint(); return; }
  if (b.dataset.xcs !== undefined){ if (DOLL_NAME[b.dataset.xcs]){ d.s = b.dataset.xcs; xcPaint(); } return; }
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
const xcNum = c => (xcCodeOk(c.xc) ? c.xc : 0);
// 跟旅行明信片一樣在信箱裡點開、收起來（js/mail.js 的 data-mpt）。打開先是信封，點封蠟拿出卡片；卡片下面「看背面」翻到寫的話
function xcMailRow(c, i, tag, old){
  const open = mlOpenPc === c.id, w = txSlot(c.w || '朋友'), n = xcNum(c), k = xcDec(n).k;
  let inner = '';
  if (open){
    const sealed = !xcSeen.has(c.id);
    const card = `<div class="xc-flip"><span class="xc-in"><span class="xc-f">${xcLive(n, xcOpt(c.t))}</span><span class="xc-b" aria-hidden="true"><span class="xc-msg">${c.msg ? txSlot(c.msg) : '這張沒有寫字。'}</span><span class="xc-sg">${w}</span><span class="xc-dt">${xcDate(c)}</span></span></span></div>`;
    inner = xcEnvelope(n, card, sealed, c.id)
      + `<div class="tv-caprow"><p class="tvpc-cap xc-tip">${sealed ? '點封蠟打開信封' : XC_HOW[k]}</p><button type="button" class="btn sm" data-xcback aria-pressed="false"${sealed ? ' hidden' : ''}>看背面</button><button type="button" class="btn sm" data-xcsave="${old ? 'x' : ''}${i}"${sealed ? ' hidden' : ''}>存成圖片</button></div>`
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
const xcThumb = n => (xcCodeOk(n) ? {img: xcCard(n, false), big: xcCard(n), place: '聖誕卡'} : null);
$('#sheet').addEventListener('click', e => {
  const fr = e.target.closest('.xe-fr');
  if (fr){ const xe = fr.closest('.xe'); if (xe) xeOpen(xe); return; }
  const bk = e.target.closest('[data-xcback]');
  if (bk){
    const f = bk.closest('.ml-bd') && bk.closest('.ml-bd').querySelector('.xc-flip'); if (!f) return;
    const on = !f.classList.contains('back');
    f.classList.toggle('back', on); bk.setAttribute('aria-pressed', String(on)); bk.textContent = on ? '看正面' : '看背面';
    const b = f.querySelector('.xc-b'), a = f.querySelector('.xa');
    if (b) b.setAttribute('aria-hidden', String(!on));
    if (a){ a.setAttribute('aria-hidden', String(on)); if (on) a.setAttribute('tabindex', '-1'); else if (a.getAttribute('role') === 'button') a.setAttribute('tabindex', '0'); }
    return;
  }
  const s = e.target.closest('[data-xcsave]');
  if (s){
    const v = s.dataset.xcsave, c = v[0] === 'x' ? (typeof cardOld !== 'undefined' ? cardOld[+v.slice(1)] : null) : mailPcs()[+v];
    if (c) xcSaveClick(s, c);
  }
});

/* ---------- 存成圖片：卡片動完的樣子、背面的字、署名和日期（跟旅行明信片的 tvCardShot 同一個樣子） ---------- */
// 郵票卡的娃娃：兩色印（跟卡片上 svg 的 feColorMatrix 同一組數字），畫布上一個像素一個像素算
function xcRisoDraw(ctx, im, d){
  const N = 224, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0, N, N);
  let src; try { src = g.getImageData(0, 0, N, N).data; } catch (e) { ctx.drawImage(im, d.x, d.y, d.w, d.w); return; }
  const q = xcRisoK(d.d);
  const ink = (rgb, k) => {
    const o = document.createElement('canvas'); o.width = o.height = N;
    const og = o.getContext('2d'), od = og.createImageData(N, N), t = od.data;
    for (let i = 0; i < src.length; i += 4){
      const L = (.3 * src[i] + .59 * src[i + 1] + .11 * src[i + 2]) / 255, A = src[i + 3] / 255;
      t[i] = rgb[0]; t[i + 1] = rgb[1]; t[i + 2] = rgb[2]; t[i + 3] = Math.round(Math.max(0, Math.min(1, k[1] - k[0] * L)) * A * 255);
    }
    og.putImageData(od, 0, 0); return o;
  };
  ctx.drawImage(ink([237, 112, 153], q.pk), d.x + 1.6, d.y + 1.2, d.w, d.w);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(ink([31, 115, 120], q.tl), d.x, d.y, d.w, d.w); ctx.restore();
}
async function xcShot(c, pre){   // pre：畫好的圖和檔名 {a, name}（賀年卡用，js/lncard.js）
  const n = xcNum(c), x = xcDec(n), a = pre ? pre.a : xcArt(x.k, x.ds, Object.assign({u: ++xcU}, xcOpt(c.t)));
  const W = 960, pad = 30, cw = 900, ch = 600, bd = 14, rad = 16, iw = cw - bd * 2, ih = ch - bd * 2;
  const from = typeof tvPlain === 'function' ? tvPlain(c.w || '朋友') : String(c.w || '朋友'), date = xcDate(c), mark = '薯餅的小窩';
  const body = (c.msg ? String(c.msg) : '').split('\n').filter(l => l.trim());
  const sig = [from, date].filter(Boolean).join('　');
  if (typeof cvFonts === 'function') await Promise.all([cvFonts([sig, mark], 'head'), body.length ? cvFonts(body, 'body') : null]);
  const fam = (t, w) => (typeof cvFam === 'function' ? cvFam(t, w) : 'sans-serif');
  const ink = '#23264a', soft = '#5a5c78', fh = (z, t) => `800 ${z}px ${fam(t, 'head')}`, fb = (z, t) => `400 ${z}px ${fam(t, 'body')}`;
  const BZ = 34, BL = 56, tw = cw - 40;
  const m = document.createElement('canvas').getContext('2d'), lines = [];
  body.forEach(l => { m.font = fb(BZ, l); (typeof tvWrap === 'function' ? tvWrap(m, l, tw) : [l]).forEach(v => lines.push([v, l])); });
  const backY = pad + ch + 40, sigY = backY + 48 + lines.length * BL + 28, H = sigY + 72;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fbf6ea'; ctx.fillRect(0, 0, W, H);
  const rr = (x0, y0, w, h, r) => { ctx.beginPath(); ctx.moveTo(x0 + r, y0); ctx.arcTo(x0 + w, y0, x0 + w, y0 + h, r); ctx.arcTo(x0 + w, y0 + h, x0, y0 + h, r); ctx.arcTo(x0, y0 + h, x0, y0, r); ctx.arcTo(x0, y0, x0 + w, y0, r); ctx.closePath(); };
  ctx.save(); ctx.fillStyle = '#fff';
  ctx.shadowColor = 'rgba(35,38,74,.16)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 20; rr(pad, pad, cw, ch, rad); ctx.fill();
  ctx.shadowColor = 'rgba(35,38,74,.2)'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 8; rr(pad, pad, cw, ch, rad); ctx.fill();
  ctx.restore();
  const ix = pad + bd, iy = pad + bd, s = Math.max(iw / 300, ih / 200), ox = ix + (iw - 300 * s) / 2, oy = iy + (ih - 200 * s) / 2;
  ctx.save(); rr(ix, iy, iw, ih, rad - bd / 2); ctx.clip();
  let drew = 0; const skipped = [];
  // 一段一段畫：連在一起的 svg 合成一張圖，娃娃另外畫（svg 當成圖片時讀不到外面的娃娃圖）
  const seq = [];
  xcFlat(a.items, {w0: '', w1: '', tf: []}, []).forEach(f => { const L = seq[seq.length - 1]; if (f.s !== undefined && L && L.s !== undefined) L.s += f.s; else seq.push(Object.assign({}, f)); });
  for (const f of seq){
    if (f.s !== undefined){
      const box = document.createElement('div'); box.innerHTML = `<svg viewBox="0 0 300 200"><defs>${a.defs}</defs>${f.s}</svg>`;
      const im = await svgImg(box.firstChild, 300 * s, 200 * s, '卡片');   // 卡片上的字也在這裡換成畫布的字型（js/photo.js 的 svgWords）
      if (im){ svgPut(ctx, im, ox, oy, 300 * s, 200 * s); if (photoClean(cv)) drew++; else { skipped.push('卡片'); return null; } }
      else skipped.push('卡片');
      continue;
    }
    const d = f.d, im = await loadImg(SPR[d.d]);
    if (!photoImgOk(im)){ skipped.push(DOLL_NAME[d.d]); continue; }
    ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
    f.tf.forEach(t => { ctx.translate(t.t[0], t.t[1]); if (t.r) ctx.rotate(t.r * Math.PI / 180); if (t.cr){ ctx.beginPath(); ctx.arc(...t.cr, 0, Math.PI * 2); ctx.clip(); } });
    if (d.riso !== undefined) xcRisoDraw(ctx, im, d); else ctx.drawImage(im, d.x, d.y, d.w, d.w);
    drew++;
    if (d.hat){
      const h = xcHat(d.x, d.y, d.w, d.d), hm = h && await loadImg(h.src);
      if (h && photoImgOk(hm)){ ctx.translate(h.x + h.w / 2, h.y + h.h / 2); ctx.rotate(h.rot * Math.PI / 180); ctx.drawImage(hm, -h.w / 2, -h.h / 2, h.w, h.h); }
      else skipped.push('聖誕帽');
    }
    ctx.restore();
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
  return {canvas: cv, dolls: [], guests: [], skipped, drew, name: pre ? pre.name : `聖誕卡-${XC_KINDS[x.k]}`};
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
