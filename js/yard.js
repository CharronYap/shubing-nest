/* 門外的花園（2026-11-26 重做，企劃「花園重做」；2026-11-28 改名咕嚕嚕秘密花園，畫面上寫「花園」）。原本是斜 45 度的 12 塊地，使用者說不好看、玩法看不懂，整個換掉。
   現在的花園是「第六個房間」：跟房間同一種看法（正面），可以拖娃娃進來、擺戶外家具，娃娃會自己走動、演小劇場。
   畫面是紙雕畫法手畫的：一層層紙雲、浮在上面的一塊草地（邊緣看得到土的層次）、遠山和天空跟著時間換、後面一條小路通往遠方。
   草地上固定四樣：左邊大樹、中間一排 6 格花圃、右邊小池塘、前面野餐墊和點心盤。晚上樹上的小燈會亮。
   玩法只有三件事，都是點一下：
   - 種花：點空位選花種下去，照真的時間長（芽 4 小時 → 花苞 → 12 小時開花），不會枯；一天可以澆一次水快 2 小時；開花點一下收成。
     一開始 3 種，一共 12 種（小客人會帶新的來）。
   - 搖樹：樹每天結 3 顆果子，點樹掉下來、再點撿起來；偶爾掉別的小東西。
   - 招待小客人：點心盤放一份點心，過一陣子有小客人來（23 種，有的看季節、下雨天、晚上），走的時候留小東西；不在的時候也會來。
   不懲罰、不催人：沒有任何東西會枯掉、過期、變回去。
   存檔：全部在 S.yard（規則本來就收這一欄，內容不限），所以不用等規則發布。
     yard = {v:2, rm:{wall,floor,items}（花園這間房間的擺設）, bed:[null 或 {k:花, t:種下的時間, w:'澆水那天'}×6], kinds:[有哪幾種花],
             fl:{花:收過幾朵}, tree:{d:'日期', n:樹上幾顆}, drop:[{k,x,y}]（地上的東西）, plate:{k:點心, g:客人, at, till, gift}, left:[{g,gift}]（客人留的）,
             gs:{客人:來過幾次}, dig:'皮蛋挖到幣那天', rec:{…舊的事蹟}, ws:[{p,n}]（朋友澆水的牌子）, wd, wn}
     花園的擺設照理要放 home.yard，但規則的 home 只收五間，放進去整份存檔會被擋。所以實際存在 yard.rm，
     跑的時候掛在 home.yard（不會被存進 home），房間的程式照常用 home[房間]。公開給朋友看的那份才需要改規則（firestore.rules）。
   舊進度：打開時轉一次（yardMigrate）。整好的草地、花圃、樹每塊 2 枚幣，花圃另外在新花圃種好一朵開的花；
     三種裝飾變成戶外家具；種子每顆 1 枚幣；薯餅寫一封信附上幣。 */
const YARD_ICON = ICON.yard;
let yardOn = false;   // 以前花園是另外一頁，別的檔案會看這個；現在是房間，一直是 false
const YD_H = 36e5, YD_SPROUT_H = 4, YD_BLOOM_H = 12, YD_WATER_H = 2, YD_FRIEND_H = 3, YD_FRUIT = 3, YD_LEFT_MAX = 3;
const ydNow = () => Date.now() + (typeof tvSkew === 'number' ? tvSkew : 0);   // 測試時跟旅行一起把時間往後撥

/* ---------- 顏色：新風格用色票，舊風格用同一組的白天／晚上 ---------- */
const ydHex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const ydMix = (a, b, t) => { const x = ydHex(a), y = ydHex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const YD_TONE = {
  day: {sky: '#a9c8ea', hill: '#3f6f93', hill2: '#6f9fc0', sun: '#ffd36e', cloud: '#ffffff', wood: '#8a5a45', wood2: '#623f30', a1: '#ff8a66', a2: '#3f9aa5', leaf: '#4c9a78', ink: '#23264a', paper: '#fbf6ea', sand: '#e9dccb'},
  night: {sky: '#1f2a4a', hill: '#16324a', hill2: '#24486a', sun: '#ffe9a8', cloud: '#3b4a78', wood: '#8a5a45', wood2: '#623f30', a1: '#ff8a66', a2: '#4fb0b8', leaf: '#4c9a78', ink: '#12152a', paper: '#f7f0df', sand: '#6f6890'},
};
/* 花園下雨（2026-12-03 使用者：「花園下雨的時候不會下雨」）：別的房間窗外下雨（js/sky.js 的 skyWeather，照日期算，大家同一天一樣）的那一天，花園也下雨。
   天空變灰、看不到太陽月亮、雲變深，整片花園有雨滴落下（減少動態效果時雨滴停著不動）；晚上一樣下，雨滴淡一點。
   來訪照（js/ydpic.js）記客人到的那一天有沒有下雨（r），照片照那時候畫；明信片、合照這類不是花園的，照舊不下雨。 */
const ydWet = () => VISIT && VISIT.card ? !!(VISIT.yard && VISIT.yard.pic && VISIT.yard.pic.r) : typeof skyWeather === 'function' && skyWeather() === 'rain';
function ydC(){
  const night = (VISIT && typeof VISIT.night === 'boolean') ? VISIT.night : isNight();
  const c = window.PAPER ? window.PAPER.tone() : Object.assign({}, night ? YD_TONE.night : YD_TONE.day);
  const dark = typeof c.dark === 'boolean' ? c.dark : night, k = dark ? .42 : 0;
  c.dark = dark;
  c.grass = ydMix(ydMix(c.leaf, c.paper, .18), c.ink, k); c.grass2 = ydMix(ydMix(c.leaf, c.paper, .36), c.ink, k); c.grassd = ydMix(c.leaf, c.ink, .2 + k * .6);
  c.soil = ydMix(c.wood, c.ink, k * .5); c.soil2 = ydMix(c.wood2, c.ink, k * .5); c.soil3 = ydMix(ydMix(c.wood, c.paper, .25), c.ink, k * .5);
  c.cl = dark ? ydMix(c.cloud, c.paper, .12) : c.cloud; c.cl2 = ydMix(c.cl, c.sky, .35);
  c.water = ydMix(c.a2, c.ink, k * .6); c.water2 = ydMix(ydMix(c.a2, c.paper, .45), c.ink, k * .6);
  c.stone = ydMix(ydMix(c.ink, c.paper, .55), c.ink, k * .5);
  c.path = ydMix(c.sand, c.ink, dark ? .1 : 0);
  c.wet = ydWet();
  if (c.wet){ const g = ydMix(c.ink, c.paper, .62); c.sky = ydMix(c.sky, g, dark ? .3 : .5); c.cl = ydMix(c.cl, c.ink, dark ? .15 : .28); c.cl2 = ydMix(c.cl, c.sky, .35); }
  return c;
}
// 一片色紙：下面先畫一塊往下錯開的影子
const ydSh = (shape, fill, dy = 1.2, op = .22) => shape.replace('/>', ` fill="#12152a" opacity="${op}" transform="translate(0 ${dy})"/>`) + shape.replace('/>', ` fill="${fill}"/>`);
const ydCloud = (x, y, k, c) => ydSh(`<path d="M${x} ${y}a${5 * k} ${5 * k} 0 0 1 ${9 * k} ${-2 * k} ${6 * k} ${6 * k} 0 0 1 ${11 * k} ${1 * k} ${4 * k} ${4 * k} 0 0 1 ${2 * k} ${7 * k}h${-24 * k}a${3.5 * k} ${3.5 * k} 0 0 1 ${2 * k} ${-6 * k}z"/>`, c, .8 * k, .16);

/* ---------- 12 種花 ---------- */
const YD_FLOWERS = {
  daisy:  {name: '雛菊', c: '#fbf6ea', c2: '#ffd36e', sh: 'ray'},
  tulip:  {name: '鬱金香', c: '#ff8a66', c2: '#d96f50', sh: 'cup'},
  sunf:   {name: '向日葵', c: '#ffd36e', c2: '#8a5a45', sh: 'ray', big: 1},
  rose:   {name: '玫瑰', c: '#e8647a', c2: '#c94a62', sh: 'swirl'},
  hydr:   {name: '繡球花', c: '#9fb4ea', c2: '#c9b5e6', sh: 'ball'},
  lav:    {name: '薰衣草', c: '#a48ad6', c2: '#8a70c0', sh: 'spike'},
  lily:   {name: '鈴蘭', c: '#fbf6ea', c2: '#dfe9d6', sh: 'bell'},
  cosmos: {name: '波斯菊', c: '#f6a6c1', c2: '#ffd36e', sh: 'ray'},
  bellf:  {name: '風鈴草', c: '#7fa8e8', c2: '#5f88c8', sh: 'bell'},
  glory:  {name: '牽牛花', c: '#6f7fd6', c2: '#fbf6ea', sh: 'star'},
  dand:   {name: '蒲公英', c: '#ffe27a', c2: '#f2c84a', sh: 'ball'},
  camel:  {name: '山茶花', c: '#f0707a', c2: '#ffd36e', sh: 'swirl'},
};
const YD_KINDS0 = ['daisy', 'tulip', 'sunf'];
const YD_STAGE = ['', '冒芽了', '長花苞了', '開花了'];
// stage：1 芽、2 花苞、3 開花。30×44，莖從最下面長上來
function ydFlowerSVG(k, stage){
  const f = YD_FLOWERS[k] || YD_FLOWERS.daisy, g = '#4c9a78', g2 = '#7dbb96';
  let s;
  if (stage <= 1) s = `<rect x="14" y="36" width="2" height="8" fill="${g}"/>` + ydSh('<path d="M15 38c-5 0-7-3-7-6 4 0 7 2 7 6z"/>', g2, .8) + ydSh('<path d="M15 37c5 0 7-3 7-7-4 0-7 3-7 7z"/>', g, .8);
  else {
    const top = stage === 2 ? 24 : 15;
    s = `<rect x="14" y="${top}" width="2" height="${44 - top}" fill="${g}"/>` + ydSh('<path d="M15 36c-6 0-8-3-8-7 5 0 8 3 8 7z"/>', g2, .8) + ydSh('<path d="M15 33c6 0 8-3 8-7-5 0-8 3-8 7z"/>', g, .8);
    if (stage === 2) s += ydSh('<path d="M15 14c4 3 5 7 4 11h-8c-1-4 0-8 4-11z"/>', f.c, 1) + `<path d="M11 25c0-3 1.5-4.5 4-4.5s4 1.5 4 4.5z" fill="${g}"/>`;
    else {
      const cx = 15, cy = 13, R = f.big ? 1.2 : 1;
      if (f.sh === 'ray') s += `<circle cx="${cx}" cy="${cy + 1.2}" r="${10.6 * R}" fill="#12152a" opacity=".13"/>`
        + Array.from({length: 8}, (_, i) => `<ellipse cx="${cx}" cy="${cy - 6.5 * R}" rx="${2.6 * R}" ry="${4.8 * R}" transform="rotate(${i * 45} ${cx} ${cy})" fill="${f.c}"/>`).join('') + `<circle cx="${cx}" cy="${cy}" r="${3.8 * R}" fill="${f.c2}"/>`;
      else if (f.sh === 'cup') s += ydSh('<path d="M7 9c2 2 3 2 4 0 1.5-3 2.5-4 4-4s2.5 1 4 4c1 2 2 2 4 0 0 8-2 13-8 13S7 17 7 9z"/>', f.c, 1) + `<path d="M11 9c1.5-3 2.5-4 4-4s2.5 1 4 4c0 6-1 10-4 12-3-2-4-6-4-12z" fill="${f.c2}"/>`;
      else if (f.sh === 'swirl') s += ydSh(`<circle cx="${cx}" cy="${cy}" r="9"/>`, f.c, 1) + `<path d="M15 6a7 7 0 1 0 7 7 5 5 0 1 1-5-5 3 3 0 1 0 3 3" fill="none" stroke="${f.c2}" stroke-width="1.8" stroke-linecap="round"/>`;
      else if (f.sh === 'ball') s += [[15, 7], [9, 10], [21, 10], [11, 16], [19, 16], [15, 12]].map(([x, y], i) => ydSh(`<circle cx="${x}" cy="${y}" r="4.4"/>`, i % 2 ? f.c2 : f.c, .8)).join('');
      else if (f.sh === 'spike') s += [[15, 3], [12, 7], [18, 8], [13, 12], [17, 13], [14, 17], [16.5, 18.5], [15, 22]].map(([x, y], i) => ydSh(`<ellipse cx="${x}" cy="${y}" rx="2.7" ry="3.2"/>`, i % 2 ? f.c2 : f.c, .6)).join('');
      else if (f.sh === 'bell') s += `<path d="M15 16c0-8 6-10 9-6M15 20c0-6-5-9-9-6" fill="none" stroke="${g}" stroke-width="1.6"/>` + [[24, 12], [6, 16], [17, 8]].map(([x, y]) => ydSh(`<path d="M${x - 4} ${y + 5}c0-6 1.5-8 4-8s4 2 4 8z"/>`, f.c, .8) + `<circle cx="${x}" cy="${y + 5.5}" r="1.3" fill="${f.c2}"/>`).join('');
      else s += ydSh('<path d="M15 3l3.5 6 6.5 1-4.5 5 1 6.5-6.5-3-6.5 3 1-6.5-4.5-5 6.5-1z"/>', f.c, 1) + `<path d="M15 8l1.6 3.4 3.6.5-2.6 2.6.6 3.7-3.2-1.7-3.2 1.7.6-3.7-2.6-2.6 3.6-.5z" fill="${f.c2}"/>`;
    }
  }
  return `<svg viewBox="0 0 30 44">${s}</svg>`;
}

/* ---------- 小客人（40×32；麻雀 12/5 跟著街上的麵包店來）。like：喜歡哪種點心；night、se、rain：只在晚上、那個季節、下雨天來 ---------- */
const ydG = body => `<svg viewBox="0 0 40 32">${body}</svg>`;
const ydEye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#23264a"/><circle cx="${x + r * .35}" cy="${y - r * .38}" r="${r * .36}" fill="#fff"/>`;   // 有亮點的眼睛
const YD_GUESTS = {
  butterfly: {name: '蝴蝶', like: ['flower'], say: '在盤子上停了一下，翅膀一開一合。', svg: () => ydG(ydSh('<path d="M20 16C12 2 2 6 5 14c1 4 6 5 15 2zM20 16c8-14 18-10 15-2-1 4-6 5-15 2z"/>', '#ff8a66') + ydSh('<path d="M20 17c-7 2-10 7-7 10 3 2 6-2 7-10zM20 17c7 2 10 7 7 10-3 2-6-2-7-10z"/>', '#ffd36e', .8) + '<rect x="19" y="10" width="2" height="16" rx="1" fill="#23264a"/>')},
  bee:       {name: '蜜蜂', like: ['flower'], say: '繞著盤子飛了三圈，才肯停下來。', svg: () => ydG('<ellipse cx="15" cy="9" rx="7" ry="4.5" fill="#fbf6ea" opacity=".85"/><ellipse cx="24" cy="8" rx="7" ry="4.5" fill="#fbf6ea" opacity=".85"/>' + ydSh('<ellipse cx="20" cy="18" rx="11" ry="8"/>', '#ffd36e') + '<path d="M15 11.5v13M21 10v16M27 12v12" stroke="#23264a" stroke-width="3"/><circle cx="12" cy="17" r="1.3" fill="#23264a"/>')},
  ladybug:   {name: '瓢蟲', like: ['flower', 'fruit'], say: '慢慢爬上盤子，背上有幾個黑點。', svg: () => ydG(ydSh('<path d="M6 22a14 12 0 0 1 28 0z"/>', '#e8564a') + '<path d="M20 10v12" stroke="#23264a" stroke-width="1.6"/><circle cx="13" cy="16" r="2.2" fill="#23264a"/><circle cx="26" cy="15" r="2.2" fill="#23264a"/><circle cx="15" cy="20.5" r="1.6" fill="#23264a"/><circle cx="25" cy="20.5" r="1.6" fill="#23264a"/><path d="M4 22a4 4 0 0 1 4-5v5z" fill="#23264a"/>')},
  bird:      {name: '小鳥', like: ['fruit', 'cookie'], say: '跳了兩下，啄一口就抬頭看一次。', svg: () => ydG(ydSh('<path d="M8 20c0-8 6-13 13-13 6 0 10 4 10 9 0 7-6 11-13 11-6 0-10-3-10-7z"/>', '#6fa9d2') + '<path d="M31 14l6 2-6 2z" fill="#ffd36e"/><path d="M12 20c3 3 8 3 12 0-2-4-9-5-12 0z" fill="#3f86b8"/><circle cx="26" cy="13" r="1.4" fill="#23264a"/><path d="M8 20l-6 3 6 1z" fill="#3f86b8"/>')},
  squirrel:  {name: '松鼠', like: ['fruit'], say: '把點心塞進嘴巴，臉鼓得圓圓的。', svg: () => ydG(ydSh('<path d="M6 26c-5-8-2-18 5-18 5 0 6 5 3 9 3 0 4 4 2 9z"/>', '#c98a5a') + ydSh('<path d="M15 27c-1-8 3-14 9-14 5 0 8 4 8 8 0 4-3 6-7 6z"/>', '#a9735c') + '<path d="M27 9l2 5h-5z" fill="#a9735c"/><circle cx="28" cy="18" r="1.3" fill="#23264a"/><ellipse cx="22" cy="23" rx="3" ry="3.5" fill="#f2dcc4"/>')},
  snail:     {name: '蝸牛', like: ['fruit', 'flower', 'cookie'], say: '花了很久才走到盤子旁邊。牠不急。', svg: () => ydG(ydSh('<path d="M3 26h28c4 0 6-3 6-7l-3-1c0 3-1 4-3 4H6c-2 0-3 2-3 4z"/>', '#f2dcc4') + ydSh('<circle cx="17" cy="15" r="10"/>', '#c98a5a') + '<path d="M17 9a6 6 0 1 0 6 6 3.5 3.5 0 1 1-3.5-3.5" fill="none" stroke="#8a5a45" stroke-width="1.8" stroke-linecap="round"/><path d="M34 19V12M36 19l2-6" stroke="#f2dcc4" stroke-width="1.6" stroke-linecap="round"/>')},
  frog:      {name: '青蛙', like: ['fruit', 'cookie'], say: '從池塘那邊跳過來，一口吞掉。', svg: () => ydG(ydSh('<path d="M5 24c0-8 6-13 15-13s15 5 15 13c0 3-3 4-6 4H11c-3 0-6-1-6-4z"/>', '#6fbf7a') + ydSh('<circle cx="13" cy="10" r="4.5"/>', '#6fbf7a', .8) + ydSh('<circle cx="27" cy="10" r="4.5"/>', '#6fbf7a', .8) + '<circle cx="13" cy="10" r="2" fill="#23264a"/><circle cx="27" cy="10" r="2" fill="#23264a"/><path d="M13 21c4 3 10 3 14 0" fill="none" stroke="#23264a" stroke-width="1.6" stroke-linecap="round"/>')},
  dragonfly: {name: '蜻蜓', like: ['flower', 'cookie'], say: '停在盤子邊上，尾巴翹得高高的。', svg: () => ydG('<path d="M20 14C12 6 4 6 4 10s8 6 16 4zM20 14c8-8 16-8 16-4s-8 6-16 4z" fill="#d4f0ec" opacity=".9"/><path d="M20 16c-6 0-10 2-10 4s5 1 10-2zM20 16c6 0 10 2 10 4s-5 1-10-2z" fill="#d4f0ec" opacity=".8"/>' + ydSh('<rect x="18.5" y="12" width="3" height="18" rx="1.5"/>', '#3f9aa5', .8) + '<circle cx="20" cy="11" r="3.2" fill="#3f9aa5"/>')},
  firefly:   {name: '螢火蟲', like: ['fruit', 'flower', 'cookie'], night: 1, say: '屁股一閃一閃的，把盤子照得黃黃的。', svg: () => ydG('<circle cx="26" cy="19" r="11" fill="#ffe9a8" opacity=".3"/>' + ydSh('<ellipse cx="17" cy="17" rx="8" ry="5"/>', '#4f5674') + '<circle cx="26" cy="19" r="5" fill="#ffe27a"/><path d="M14 13c0-6 6-8 9-4" fill="none" stroke="#d4f0ec" stroke-width="3" stroke-linecap="round" opacity=".8"/><circle cx="11" cy="16" r="1.2" fill="#fbf6ea"/>')},
  hedgehog:  {name: '刺蝟', like: ['fruit'], night: 1, say: '把點心頂在背上的刺，搖搖晃晃地走了。', svg: () => ydG(ydSh('<path d="M4 25c0-3 1-5 3-6l-2-3 4 1 0-4 3 3 2-5 2 4 3-4 1 5 4-3 0 4 4-1-1 4c2 1 3 3 3 5z"/>', '#8a5a45') + ydSh('<path d="M24 25c0-5 3-8 7-8 4 0 6 3 7 6l-3 2z"/>', '#f2dcc4', .8) + '<circle cx="32" cy="21" r="1.2" fill="#23264a"/><circle cx="37.5" cy="23" r="1.3" fill="#23264a"/>')},
  rabbit:    {name: '兔子', like: ['flower', 'cookie'], say: '耳朵先從草裡冒出來，然後才是臉。', svg: () => ydG(ydSh('<path d="M12 14C10 4 12 1 14.5 1S18 5 17 14zM22 14c-1-9 0-13 2.5-13S28 4 26 14z"/>', '#fbf6ea', .8) + ydSh('<ellipse cx="19" cy="21" rx="12" ry="9"/>', '#fbf6ea') + '<circle cx="15" cy="19" r="1.3" fill="#23264a"/><circle cx="23" cy="19" r="1.3" fill="#23264a"/><ellipse cx="19" cy="23" rx="1.8" ry="1.2" fill="#f6a6c1"/>')},
  turtle:    {name: '烏龜', like: ['cookie', 'fruit'], say: '從池塘爬上來，脖子伸得好長。', svg: () => ydG('<ellipse cx="8" cy="25" rx="4" ry="2.5" fill="#7dbb96"/><ellipse cx="28" cy="25" rx="4" ry="2.5" fill="#7dbb96"/>' + ydSh('<path d="M30 19c3-3 8-2 8 2 0 3-4 4-8 2z"/>', '#7dbb96', .8) + ydSh('<path d="M4 23a14 12 0 0 1 28 0z"/>', '#4c9a78') + '<path d="M11 14l5 9M25 14l-5 9M14 12h8" fill="none" stroke="#3a7a5e" stroke-width="1.6"/><circle cx="35" cy="19.5" r="1.1" fill="#23264a"/>')},
  sparrow:   {name: '麻雀', like: ['bread', 'xbread', 'fagao'], say: '跳過來啄了兩口，又跳開，再跳回來。', svg: () => ydG(ydSh('<path d="M30 15l8-4-3 7z"/>', '#8a5a45', .8) + ydSh('<ellipse cx="19" cy="18" rx="12" ry="9"/>', '#b07a52') + '<ellipse cx="17" cy="21.500" rx="8" ry="5" fill="#f3dcc0"/>' + ydSh('<circle cx="11" cy="12" r="6.500"/>', '#8a5a45', .8) + '<path d="M19 14q6 1 9 6" fill="none" stroke="#623f30" stroke-width="1.600" stroke-linecap="round"/><path d="M4.500 12.500l-3.500 1.500 3.500 1.200z" fill="#ffb02e"/><circle cx="9" cy="11" r="1.300" fill="#23264a"/><path d="M15 27v3M21 27v3" stroke="#d98e00" stroke-width="1.300" stroke-linecap="round"/>')},
  // 12/25 新客人：看季節（se）、下雨天（rain）、晚上（night）才來。季節每年都會輪到，沒遇到明年再來；條件在 ydGuestCan
  swallow:   {name: '燕子', like: ['fruit', 'bread', 'cookie'], se: 'spring', say: '在樹上面繞了一圈，才停下來吃一口。', svg: () => ydG(ydSh('<path d="M13 18L1 9l5 8-6 1 13 6z"/>', '#2f3c68', .8) + ydSh('<path d="M9 21c1-7 7-10 13-11 2-5 6-7 10-6 4 1 6 5 5 9-1 8-8 14-16 14-6 0-12-2-12-6z"/>', '#3f5088') + '<path d="M17 25.500c7 1 14-3 17-11l-5-1c-2 6-7 9-13 9.500z" fill="#fbf6ea"/><path d="M36.500 9.500c.6 3-.4 5.200-2.700 6.200-2.600-.4-4-2-4.300-4.700z" fill="#e0704f"/>' + ydSh('<path d="M8 20c4-6 11-7 17-5-2 6-9 9-17 5z"/>', '#2f3c68', .7) + '<path d="M36.600 7.500l3.200 1.300-3 1.300z" fill="#ffd36e"/>' + ydEye(32.4, 8, 1.7) + '<path d="M19 27v3M24 26.500v3.500" stroke="#c98a5a" stroke-width="1.300" stroke-linecap="round"/>')},
  worm:      {name: '毛毛蟲', like: ['flower', 'fruit'], se: 'spring', say: '一拱一拱地爬過來，在葉子上咬了一個洞。', svg: () => ydG([[5, 25, 4], [10.5, 20.5, 5], [17, 17.5, 5.6], [23.5, 20.5, 5.4]].map(([x, y, r], i) => ydSh(`<circle cx="${x}" cy="${y}" r="${r}"/>`, i % 2 ? '#a9cf6a' : '#8bbd5c', .9)).join('') + '<path d="M29 9c-1-4-3-5-5-5M33.500 9c1-4 3-5 4.500-4" fill="none" stroke="#5f8a45" stroke-width="1.400" stroke-linecap="round"/><circle cx="24" cy="4" r="1.500" fill="#ff8a66"/><circle cx="38" cy="5" r="1.500" fill="#ff8a66"/>' + ydSh('<circle cx="31" cy="16.500" r="7.600"/>', '#a9cf6a') + ydEye(28.6, 15.6, 1.9) + ydEye(34.6, 15.6, 1.9) + '<path d="M30 19.500q1.600 1.500 3.200 0" fill="none" stroke="#23264a" stroke-width="1.200" stroke-linecap="round"/><circle cx="26" cy="19" r="1.500" fill="#f6a6c1" opacity=".8"/><circle cx="36.600" cy="19" r="1.500" fill="#f6a6c1" opacity=".8"/>')},
  beetle:    {name: '獨角仙', like: ['fruit'], se: 'summer', night: 1, say: '用角把果子推來推去，推到滿意才開始吃。', svg: () => ydG('<path d="M10 24l-4 5M17 26l-2 5M24 25l2 5M29 23l4 5" stroke="#4a2c22" stroke-width="1.800" stroke-linecap="round"/>' + ydSh('<path d="M31 15c1-5 2-8 4-9l-2.500-3 1.500-1 2.300 2.500L39 2l1 1.500-2 3c-1 4-2 7-3 10z"/>', '#5a3528', .8) + ydSh('<path d="M3 21C3 12 10 7 18 7c5 0 9 3 10 7l-1 10c-3 3-8 4-13 3-6 0-11-2-11-6z"/>', '#8a5038') + '<path d="M4 20c7-2 15-3 24-3" fill="none" stroke="#5a3528" stroke-width="1.300"/><path d="M9 12c3-2.500 6-3 9-3" fill="none" stroke="#c98a6a" stroke-width="1.800" stroke-linecap="round"/>' + ydSh('<path d="M25 11c5-1 9 2 10 6 0 4-3 7-8 7-3-3-4-9-2-13z"/>', '#6e402e', .8) + ydEye(31, 17, 1.8) + '<path d="M29 21q2 1.200 3.600 0" fill="none" stroke="#2a1812" stroke-width="1.100" stroke-linecap="round"/>')},
  egret:     {name: '白鷺鷥', like: ['cookie', 'bread'], se: 'summer', say: '單腳站在盤子旁邊，站了好久才低頭吃一口。', svg: () => ydG('<path d="M18 23v8M18 31h3.500M23 23l2 3.500-3 1.500" fill="none" stroke="#3a3f5c" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"/>' + ydSh('<path d="M3 21c5-7 11-10 17-9 1-2 4-3 4-5 0-4 3-6 6-5.500 3 .5 4.500 3 4 5.500-.6 3-5 4-5.500 7-.5 6-5 10-12 10-5 0-9-1-13.500-3z"/>', '#fbf6ea') + '<path d="M6 20.500c5-5 11-6 17-4-3 5-10 7-17 4z" fill="#dfe3f0"/><path d="M27.500 3c-3-1-6-.4-8 1.800M27 4.500c-2.500-.4-4.600.4-6 2.200" fill="none" stroke="#dfe3f0" stroke-width="1.100" stroke-linecap="round"/><path d="M34 5l6 2.300-6.200.9z" fill="#ffb02e"/>' + ydEye(30.8, 5.6, 1.5))},
  owl:       {name: '貓頭鷹', like: ['cookie', 'bread'], night: 1, say: '從樹上飛下來，頭轉了半圈看看後面，才開始吃。', svg: () => ydG(ydSh('<path d="M8 4c3 0 5 1 7 2.500h10C27 5 29 4 32 4c-.5 3 0 5 1 8 2 9-3 17-13 17S5 21 7 12c1-3 1.500-5 1-8z"/>', '#a9735c') + '<path d="M13 19c2-2 12-2 14 0 1 5-2 9-7 9s-8-4-7-9z" fill="#f2dcc4"/><path d="M16 21.500l1.500 1.500 1.500-1.500M21 21.500l1.500 1.500 1.500-1.500M18.500 25l1.500 1.500 1.500-1.500" fill="none" stroke="#a9735c" stroke-width="1.100" stroke-linecap="round" stroke-linejoin="round"/>' + ydSh('<path d="M7 14c-3 5-2 10 2 13 2-4 1-9-2-13zM33 14c3 5 2 10-2 13-2-4-1-9 2-13z"/>', '#8a5a45', .7) + '<circle cx="14.500" cy="13" r="5.600" fill="#fbf6ea"/><circle cx="25.500" cy="13" r="5.600" fill="#fbf6ea"/>' + ydEye(15, 13, 3.1) + ydEye(25, 13, 3.1) + '<path d="M18.400 15.500h3.200L20 18.600z" fill="#ffb02e"/><path d="M16 29.500v1.500M18 29.500v1.500M22 29.500v1.500M24 29.500v1.500" stroke="#d98e00" stroke-width="1.300" stroke-linecap="round"/>')},
  leopardcat: {name: '石虎', like: ['bread', 'cookie'], se: 'autumn', say: '從草叢裡探出頭，看了好久才走過來。', svg: () => ydG(ydSh('<path d="M7 27C0 25 0 15 5 12c2-1 4 1 2.500 3C5 18 7 21 11 22z"/>', '#c98a5a', .8) + ydSh('<path d="M7 26c0-7 5-10 12-10 7 0 11 4 10 11 .3 2.600-1 3.400-3 3.400h-3c-1 0-1.600-.6-2-1.600h-5c-.4 1-1 1.600-2 1.600h-4c-2 0-3-1.400-3-4.400z"/>', '#d9a066') + '<path d="M11 21l2 1.500M16 18.500l1.500 2M11.500 26l2 .4M17 24l1.500 1.500" stroke="#7a4a35" stroke-width="2" stroke-linecap="round"/>' + ydSh('<path d="M18 11c-.6-4 0-7 1.400-8 2 .4 3.600 1.600 4.600 3h5c1-1.400 2.600-2.600 4.600-3 1.400 1 2 4 1.400 8 .6 6-3 9.500-8.500 9.500S17.400 17 18 11z"/>', '#d9a066') + '<path d="M24.700 6.500l.6 4.500M28.300 6.500l-.6 4.500" stroke="#7a4a35" stroke-width="1.500" stroke-linecap="round"/><path d="M23.600 7l.4 4M29.400 7l-.4 4" stroke="#fbf6ea" stroke-width=".9" stroke-linecap="round"/><ellipse cx="26.500" cy="16.700" rx="4.200" ry="2.900" fill="#fbf6ea"/>' + ydEye(22.6, 13, 1.9) + ydEye(30.4, 13, 1.9) + '<path d="M25.500 15.400h2l-1 1.200z" fill="#c25a4a"/><path d="M25 17.800q1.500.9 3 0" fill="none" stroke="#7a4a35" stroke-width=".9" stroke-linecap="round"/>')},
  tit:       {name: '長尾山雀', like: ['fruit', 'bread', 'xbread', 'fagao', 'cookie'], se: 'winter', say: '圓得像一顆雪球，吃一口就把自己蓬得更圓。', svg: () => ydG(ydSh('<path d="M12 17L0 5l2.500-1.500L16 13z"/>', '#4a4f6a', .8) + ydSh('<circle cx="24" cy="17" r="12"/>', '#fdfbf4') + '<path d="M12.300 18c1-6 5-8 9-6 1 4-2 9-7.500 10.500-1-1.300-1.600-2.800-1.500-4.500z" fill="#c9a9a0"/><path d="M13 20.500c2-4 5-6 8-6" fill="none" stroke="#4a4f6a" stroke-width="1.600" stroke-linecap="round"/>' + ydEye(25.5, 14.5, 1.6) + ydEye(32.5, 14.5, 1.6) + '<path d="M28 16.300h2.400L29.200 18.200z" fill="#3a3f5c"/><circle cx="23.600" cy="18" r="1.500" fill="#f6a6c1" opacity=".7"/><circle cx="33.800" cy="18" r="1.300" fill="#f6a6c1" opacity=".7"/><path d="M22 28.500v2.500M26 28.500v2.500" stroke="#4a4f6a" stroke-width="1.200" stroke-linecap="round"/>')},
  spoonbill: {name: '黑面琵鷺', like: ['cookie', 'fruit', 'xbread', 'fagao'], se: 'winter', say: '嘴巴像一支湯匙，左邊撈一下，右邊撈一下。', svg: () => ydG('<path d="M14 24v7M14 31h3M20 24v7M20 31h3" fill="none" stroke="#3a3f5c" stroke-width="1.400" stroke-linecap="round"/>' + ydSh('<path d="M2 18c6-6 12-8 18-6 2-1 2-4 3-6 1.500-3 5-4 7.500-2.500C33 5 33 9 31 11c-2 2-3 3-3.500 6-1 6-6 9-13 8.500C8 25 4 22 2 18z"/>', '#fbf6ea') + '<path d="M5 18.500c6-4 11-5 17-3-3 5-11 7-17 3z" fill="#dfe3f0"/><path d="M23.500 3.500c-3 0-4.500 1.500-5 3.500M24.500 2.500c-3-1-5-.4-6.500 1.200" fill="none" stroke="#ffd98a" stroke-width="1.300" stroke-linecap="round"/><path d="M28 3.400c3-.6 5 1.200 5 3.800 0 2-.6 3-1.500 4.200l4.500 6.800c2.200.4 3 2 2.300 3.500-1 1.700-3.600 1.400-4.300-.4-.4-1-.2-1.600.2-2.300L28.500 11c-1.500-2-2-5.500-.5-7.600z" fill="#33374f"/><circle cx="29.800" cy="6.600" r="1.700" fill="#fbf6ea"/><circle cx="30" cy="6.700" r="1.100" fill="#23264a"/><circle cx="36.300" cy="20" r=".8" fill="#6f7594"/>')},
  duckling:  {name: '小鴨', like: ['bread', 'cookie', 'xbread', 'fagao'], rain: 1, say: '踩著水窪過來，吃完又踩著水窪回去。', svg: () => ydG('<ellipse cx="20" cy="29" rx="15" ry="2.400" fill="#a9d6e4" opacity=".75"/><path d="M15 26v3l-2.500.6M22 26v3l-2.500.6" fill="none" stroke="#e8902e" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/>' + ydSh('<path d="M4 16c1.500 1 3 1.400 5 1 5-2 12-2 15 2 2 4-2 8-9 8-7 0-11-5-11-11z"/>', '#ffdf73') + ydSh('<circle cx="25" cy="12" r="8"/>', '#ffe48a') + '<path d="M24 4.500c-.4-2 .4-3 1.800-3.400M26 4.300c.2-1.300 1-2 2-2" fill="none" stroke="#f2c84a" stroke-width="1.400" stroke-linecap="round"/><path d="M10 20c3-1.600 7-1.300 9 .8-2 2.700-7 2.700-9-.8z" fill="#f2c84a"/>' + ydSh('<path d="M30 12.500c3-1.400 6-1 7.500.6-1.500 2-5 2.600-7.500 1.400z"/>', '#ff9d3d', .6) + ydEye(27, 10.5, 1.9) + '<circle cx="24" cy="14.500" r="1.600" fill="#f6a6c1" opacity=".8"/>')},
  pangolin:  {name: '穿山甲', like: ['fruit', 'flower'], se: 'autumn', night: 1, say: '捲成一顆球滾過來，到盤子旁邊才打開。', svg: () => ydG(ydSh('<path d="M10 27C4 27 0 23 1 18c3 3 6 4 10 3z"/>', '#a9805c', .8) + ydSh('<path d="M6 26C5 14 12 6 20 6c7 0 11 6 11 13l-2 8H9z"/>', '#b98d66') + [[11, 13], [17, 9.5], [23, 10], [9, 19], [15, 16], [21, 16], [27, 16.5], [12, 23], [18.5, 22.5], [25, 23]].map(([x, y]) => `<path d="M${x - 3} ${y - 1.5}q3-2 6 0q-.4 4-3 5.200q-2.600-1.200-3-5.200z" fill="#8f6646"/><path d="M${x - 2.2} ${y - 1.2}q2.200-1.300 4.400 0" fill="none" stroke="#d8b48c" stroke-width=".9" stroke-linecap="round"/>`).join('') + ydSh('<path d="M27 16c4-1 7 1.500 9 5l3.500 3.500c.4 1-.4 1.800-1.500 1.700-4 .3-8 .2-11-1.200-2-3-2-7 0-9z"/>', '#f2dcc4', .8) + ydEye(32, 20.5, 1.7) + '<circle cx="39" cy="25" r="1" fill="#23264a"/><circle cx="30" cy="23.500" r="1.400" fill="#f6a6c1" opacity=".7"/><path d="M13 27v2.500M22 27v2.500M27 26.500v3" stroke="#f2dcc4" stroke-width="2.400" stroke-linecap="round"/>')},
};
const YD_SNACKS = {
  fruit:  {name: '果子', cost: '用 1 顆果子'},
  flower: {name: '花蜜', cost: '用 1 朵花'},
  cookie: {name: '餅乾', cost: '2 枚幣'},
  bread:  {name: '小餐包', cost: '用 1 個小餐包'},   // 街上的麵包店買的（js/street.js 的 S.album.street.bread）
  fagao:  {name: '發糕', cost: '用 1 個發糕'},   // 年貨大街期間麵包店買的（js/lnmkt.js，S.album.street.fg）；手上有才列出來
  xbread: {name: '聖誕麵包', cost: '用 1 個聖誕麵包'},   // 聖誕市集期間麵包店買的（js/xmas.js，S.album.street.xb）；手上有才列出來
};
const YD_COOKIE = 2;
// 發糕：紙杯裡蒸到裂成三瓣的粉紅色小蛋糕，頂上點一顆紅點（新畫，2026-12-25）
const YD_FAGAO = '<path d="M14.6 11.2h10.8l-1.3 4.1q-.2.7-1 .7h-6.2q-.8 0-1-.7z" fill="#fff6e6"/><path d="M16.8 11.3l.7 4.5M20 11.3v4.7M23.2 11.3l-.7 4.5" stroke="#e8cfa8" stroke-width=".5"/>'
  + '<path d="M13.6 11.4q-1.2-3.6 2-4.8 1-3.4 4.4-3.6 3.4.2 4.4 3.6 3.2 1.2 2 4.8z" fill="#f28f9f"/><path d="M15.2 10.6q-.4-2 1.5-2.7M24.8 10.6q.4-2-1.5-2.7" fill="none" stroke="#fbc4cc" stroke-width=".8" stroke-linecap="round"/>'
  + '<path d="M20 9.9L17.7 6.8M20 9.9l2.3-3.1M20 9.9v1.5" fill="none" stroke="#fff1ee" stroke-width="1.5" stroke-linecap="round"/><circle cx="20" cy="5.3" r=".95" fill="#d8362f"/>';
const ydSnackSVG = (k, c) => (k === 'fruit' ? `<circle cx="20" cy="9" r="5" fill="${c.a1}"/><path d="M20 4c0-2 1-3 3-3" fill="none" stroke="${c.wood2}" stroke-width="1.4"/>` : k === 'flower' ? `${[0, 72, 144, 216, 288].map(a => `<ellipse cx="20" cy="5" rx="2.2" ry="3.4" transform="rotate(${a} 20 9)" fill="#f6a6c1"/>`).join('')}<circle cx="20" cy="9" r="2" fill="${c.sun}"/>` : k === 'fagao' ? YD_FAGAO : k === 'xbread' ? `<path d="M13 12.5c0-4.6 3.2-7 7-7s7 2.4 7 7z" fill="#d99a52"/><path d="M14 9.5c2-2.6 10-2.6 12 0" fill="none" stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round"/><circle cx="17.6" cy="10.8" r=".9" fill="#e8564a"/><circle cx="20.6" cy="11.4" r=".9" fill="#6cc36a"/><circle cx="23.2" cy="10.6" r=".9" fill="#e8564a"/>` : k === 'bread' ? `<ellipse cx="20" cy="10" rx="6.4" ry="4.6" fill="#e0a85a"/><ellipse cx="20" cy="9" rx="5.2" ry="3.4" fill="#f2c27a"/><path d="M17.400 7.600l1.200 2M20 7.200l1.200 2M22.600 7.600l1 1.800" stroke="#fbe7c8" stroke-width=".8" stroke-linecap="round"/>` : `<circle cx="20" cy="9" r="5.5" fill="#e9c28a"/><circle cx="18" cy="8" r="1" fill="${c.wood2}"/><circle cx="22" cy="10" r="1" fill="${c.wood2}"/><circle cx="20.5" cy="6.5" r=".8" fill="${c.wood2}"/>`);

/* ---------- 戶外家具：原本長在地上的三種裝飾（蘑菇燈、雲朵長椅、小木牌），現在可以自己擺。小店也買得到 ---------- */
Object.assign(FURN, {
  ydlamp:  {room: 'yard', name: '蘑菇燈', vb: [40, 54], w: 11, svg: () => '<ellipse cx="20" cy="51" rx="11" ry="2.5" fill="#12152a" opacity=".18"/>' + ydSh('<rect x="15" y="24" width="10" height="26" rx="4"/>', '#fbf6ea', 1.4) + ydSh('<path d="M2 26C2 12 10 4 20 4s18 8 18 22z"/>', '#ff8a66', 1.6) + '<circle cx="12" cy="16" r="3" fill="#fbf6ea"/><circle cx="24" cy="11" r="2.4" fill="#fbf6ea"/><circle cx="28" cy="20" r="2.6" fill="#fbf6ea"/>'},
  ydbench: {room: 'yard', name: '雲朵長椅', vb: [90, 46], w: 26, seats: [[.3, .5], [.7, .5]], svg: () => '<rect x="14" y="30" width="6" height="14" rx="2.5" fill="#8a5a45"/><rect x="70" y="30" width="6" height="14" rx="2.5" fill="#8a5a45"/>' + ydSh('<path d="M8 22a8 8 0 0 1 10-9 11 11 0 0 1 20-3 12 12 0 0 1 22 1 10 10 0 0 1 18 5 8 8 0 0 1 4 6z"/>', '#fbf6ea', 1.6) + ydSh('<rect x="4" y="22" width="82" height="11" rx="5.5"/>', '#dfe3f0', 1.6)},
  ydsign:  {room: 'yard', name: '小木牌', vb: [40, 46], w: 11, svg: () => '<rect x="18" y="20" width="4" height="24" rx="1.5" fill="#623f30"/>' + ydSh('<path d="M4 6h26l7 8-7 8H4z"/>', '#c98a5a', 1.4) + '<rect x="9" y="11" width="16" height="2" rx="1" fill="#fbf6ea"/><rect x="9" y="15" width="11" height="2" rx="1" fill="#fbf6ea"/>'},
  // 野花小花環（2026-12-22，js/dig.js）：花園挖挖土的 8 種野花都收過送的。gift:1 所以不進扭蛋、小店不賣，也不放進 ROOM_FURN.yard
  ydwreath: {room: 'yard', name: '野花小花環', gift: 1, vb: [44, 60], w: 12, svg: () => '<ellipse cx="22" cy="57" rx="10" ry="2.4" fill="#12152a" opacity=".18"/>' + ydSh('<rect x="20" y="30" width="4" height="27" rx="1.6"/>', '#8a5a45', 1.2) + ydSh('<rect x="12" y="6" width="20" height="3.4" rx="1.7"/>', '#623f30', 1)
    + '<path d="M22 9v4" stroke="#fbf6ea" stroke-width="1.2"/>' + ydSh('<path d="M22 12a13 13 0 1 0 .01 0zm0 6.5a6.5 6.5 0 1 1-.01 0z" fill-rule="evenodd"/>', '#4c9a78', 1.4)
    + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<ellipse cx="22" cy="14" rx="2.2" ry="3.6" fill="#7dbb96" transform="rotate(${i * 45 + 22} 22 25)"/>`).join('')
    + [['#8fb8f0', 0], ['#f6a6c1', 60], ['#ffd36e', 120], ['#7a5cc4', 180], ['#e8647a', 240], ['#fbf6ea', 300]].map(([c, a]) => `<g transform="rotate(${a} 22 25)"><circle cx="22" cy="15.2" r="3" fill="#12152a" opacity=".2" transform="translate(0 .8)"/><circle cx="22" cy="15.2" r="3" fill="${c}"/><circle cx="22" cy="15.2" r="1.1" fill="${c === '#ffd36e' ? '#c98a5a' : '#ffd36e'}"/></g>`).join('')},
});
ROOM_FURN.yard = ['ydlamp', 'ydbench', 'ydsign'];
// 舊信裡還沒領的種子附件：現在沒有種子了，領的時候換成 1 枚幣（js/mail.js）
const YARD_SEED = {grass: {name: '草的種子（現在換成 1 枚幣）'}, flower: {name: '花的種子（現在換成 1 枚幣）'}, tree: {name: '樹苗（現在換成 1 枚幣）'}};
const yardAtt = a => (a && a.startsWith('seed-') && YARD_SEED[a.slice(5)] ? {name: YARD_SEED[a.slice(5)].name, svg: ydFlowerSVG('daisy', 1)} : null);
const yardPickSeed = () => 'flower';   // 留著給舊的呼叫用；現在信裡不會再附種子（要 S.yard.day，新的存檔沒有）

/* ---------- 存檔 ---------- */
function yardFresh(){ return {v: 2, rm: {wall: 'yard', floor: 'yard', items: []}, bed: [null, null, null, null, null, null], kinds: YD_KINDS0.slice(), fl: {}, tree: {d: '', n: 0}, drop: [], plate: null, left: [], gs: {}}; }
// 舊的 12 塊地轉成新的：只做一次
function yardMigrate(o){
  const y = yardFresh(), P = Array.isArray(o.p) ? o.p : [];
  let coins = 0, fl = 0;
  P.forEach(p => {
    if (!p) return;
    if (['grass', 'flower', 'tree'].includes(p.s)) coins += 2;
    if (p.s === 'flower' && fl < 6){ y.bed[fl] = {k: YD_KINDS0[fl % YD_KINDS0.length], t: Date.now() - (YD_BLOOM_H + 1) * YD_H, w: ''}; fl++; }
    if (p.s === 'deco' && FURN['yd' + p.k]) FURN_OWN['yd' + p.k] = 1;
  });
  Object.values(o.seeds || {}).forEach(n => { coins += Math.max(0, n | 0); });
  // 在花園「放一晚」的娃娃：回到原本的房間
  Object.keys(o.stay || {}).forEach(d => {
    if (!DOLL_N[d] || RIDS.some(r => home[r] && home[r].items.some(i => i.kind === 'doll' && i.id === d))) return;
    const st = o.stay[d] || {}, r = home[st.from] ? st.from : 'living';
    home[r].items.push({uid: uid++, kind: 'doll', id: d, x: 50, y: 92, sit: null, seat: 0});
  });
  ['rec', 'ws', 'wd', 'wn'].forEach(k => { if (o[k]) y[k] = o[k]; });
  y.ws = [];   // 舊的牌子對不上新的花圃
  if (o.day && !P.some(p => p && (p.s === 'rock' || p.s === 'bush'))) y.old12 = 1;   // 以前 12 塊地都整好了：里程碑照樣算
  y.mig = {c: coins, d: todayStr()};   // 等信箱載好了，薯餅寄一封信附上幣（yardMigMail）
  return y;
}
function yardInit(){
  let y = S.yard;
  if (!y || typeof y !== 'object' || Array.isArray(y)) y = S.yard = yardFresh();
  else if (y.v !== 2) y = S.yard = (Array.isArray(y.p) ? yardMigrate(y) : Object.assign(yardFresh(), {rec: y.rec || {}}));
  if (!y.rm || typeof y.rm !== 'object' || !Array.isArray(y.rm.items)) y.rm = {wall: 'yard', floor: 'yard', items: []};
  y.rm.wall = 'yard'; y.rm.floor = 'yard';
  if (!Array.isArray(y.bed)) y.bed = [];
  for (let i = 0; i < 6; i++){ const b = y.bed[i]; y.bed[i] = b && YD_FLOWERS[b.k] && typeof b.t === 'number' ? b : null; }
  y.bed.length = 6;
  y.kinds = (Array.isArray(y.kinds) ? y.kinds : []).filter(k => YD_FLOWERS[k]); YD_KINDS0.forEach(k => { if (!y.kinds.includes(k)) y.kinds.push(k); });
  ['fl', 'gs', 'rec'].forEach(k => { if (!y[k] || typeof y[k] !== 'object' || Array.isArray(y[k])) y[k] = {}; });
  if (!y.tree || typeof y.tree !== 'object') y.tree = {d: '', n: 0};
  if (!Array.isArray(y.drop)) y.drop = [];
  if (!Array.isArray(y.left)) y.left = [];
  if (!Array.isArray(y.ws)) y.ws = [];
  if (y.plate && !(YD_SNACKS[y.plate.k] && YD_GUESTS[y.plate.g])) y.plate = null;
  return y;
}
yardInit();
// 花園這間房間：掛在 home.yard，但不會被存進 home（存在 S.yard.rm）
function yardHook(){ Object.defineProperty(home, 'yard', {value: S.yard.rm, enumerable: false, configurable: true, writable: true}); }
yardHook();
if (!RIDS.includes('yard')) RIDS.push('yard');
const yardHas = s => !s || ['tree', 'pond', 'grass', 'flower'].includes(s);   // 花園的小事（js/data.js）：新的花園一開始就有樹、池塘、草地
function yardRec(d, line){ const r = S.yard.rec[d] = S.yard.rec[d] || []; r.push(`${todayStr()}|${line}`); if (r.length > 12) r.splice(0, r.length - 12); }
function yardRows(d){
  const r = ((S.yard || {}).rec || {})[d] || []; if (!r.length) return '';
  return `<div class="al-sec">花園</div><ul class="al-ln al-st">${r.slice().reverse().slice(0, 6).map(x => `<li>${md(x.slice(0, 10))}　${x.slice(11)}</li>`).join('')}</ul>`;
}
/* 兩台裝置的花園合在一起（js/account.js 的 mergeSave 會叫；m 是雲端那份，g 是這台的，都是純資料）。
   擺設（rm）跟其他房間一樣用雲端的。花的種類、收過幾朵、來過的客人：兩邊合起來。
   花圃每一格：只有一邊有就用那一邊；兩邊都有，用比較晚種的。樹、地上的東西、點心盤、客人留的東西：用這台的（玩家剛剛看到的是這台）。 */
function yardMerge(m, g){
  const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), arr = x => (Array.isArray(x) ? x : []);
  m.kinds = [...new Set([...arr(m.kinds), ...arr(g.kinds)])];
  ['fl', 'gs'].forEach(k => { m[k] = obj(m[k]); Object.entries(obj(g[k])).forEach(([id, n]) => { m[k][id] = Math.max(m[k][id] || 0, n | 0); }); });
  if (g.old12) m.old12 = 1;
  const mb = arr(m.bed), gb = arr(g.bed); m.bed = [0, 1, 2, 3, 4, 5].map(i => { const a = mb[i] || null, b = gb[i] || null; return a && b ? (b.t > a.t ? b : a) : a || b; });
  ['tree', 'drop', 'plate', 'left', 'dig', 'ws'].forEach(k => { if (k in g) m[k] = g[k]; });
  m.wd = [...new Set([...arr(m.wd), ...arr(g.wd)])].slice(-30);
  // 小客人來訪照（FIX-06，js/ydpic.js）：兩邊都留，同一張（id）只留一份，照來的時間排
  { const seen = new Set(), ph = [...arr(m.ph), ...arr(g.ph)].filter(e => e && typeof e.id === 'string' && !seen.has(e.id) && seen.add(e.id)).sort((a, b) => a.at - b.at);
    if (ph.length) m.ph = ph.slice(-(typeof YD_PH_MAX === 'number' ? YD_PH_MAX : 80)); }
  m.rec = obj(m.rec); Object.entries(obj(g.rec)).forEach(([d, l]) => { m.rec[d] = [...new Set([...arr(m.rec[d]), ...arr(l)])].sort().slice(-12); });
  return m;
}
// 別的檔案還會叫的舊名字
function yardOpen(){ if (roomId !== 'yard') goRoom('yard'); }
function yardClose(){}
function yardRecall(){}
function yardPaint(){ if (roomId === 'yard' && (typeof page === 'undefined' || page === 'room')) ydPaint(); }

/* ---------- 花圃 ---------- */
const ydStage = b => { if (!b) return 0; const h = (ydNow() - b.t) / YD_H; return h >= YD_BLOOM_H ? 3 : h >= YD_SPROUT_H ? 2 : 1; };
function ydBloomWhen(b){
  const ms = b.t + YD_BLOOM_H * YD_H, d = new Date(ms), n = new Date(ydNow());
  const day0 = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), diff = Math.round((day0(d) - day0(n)) / 864e5), h = d.getHours();
  return (diff <= 0 ? '今天' : diff === 1 ? '明天' : '後天') + (h < 5 ? '半夜' : h < 11 ? '早上' : h < 13 ? '中午' : h < 17 ? '下午' : h < 19 ? '傍晚' : '晚上');
}
function ydBedTap(i){
  const y = S.yard, b = y.bed[i];
  const sign = y.ws.find(w => w.p === i);
  if (sign){ y.ws = y.ws.filter(w => w !== sign); save(); ydPaint(); toast(`${sText(sign.n, 12) || '朋友'}來澆過水，這朵長得比較快`); return; }
  if (!b){ ydPick(i); return; }
  if (ydWaterBusy && ydWaterSlot === i) return;   // 這朵正在澆：連點不重播、也不會在播的時候被收走
  const st = ydStage(b), f = YD_FLOWERS[b.k];
  if (st === 3){
    y.bed[i] = null; y.fl[b.k] = (y.fl[b.k] || 0) + 1;
    if (typeof earnData === 'function') earnData().bag.flower++;
    save(); ydPaint();
    toast(`收了一朵${f.name}，可以拿去火腿的小店換幣`);
    return;
  }
  if (b.w !== todayStr()){
    if (ydWaterBusy) return;   // 正在澆別朵：連點不重播、不重複澆
    b.w = todayStr(); b.t -= YD_WATER_H * YD_H;
    save();
    const msg = ydStage(b) === 3 ? `澆了水，${f.name}開了` : `澆了水，${f.name}會長快一點`;
    ydWaterAnim(i, () => { ydPaint(); toast(msg); });   // 先播澆水壺，播完花才長大、跳原本的提示
  } else toast(`${f.name}${YD_STAGE[st]}，大概${ydBloomWhen(b)}開花。今天澆過水了`);
}
/* ---------- 澆水的動畫（2026-12-05 使用者：「澆花沒有互動的感覺，可以點了之後有一個長嘴澆水壺澆水出來的動畫」） ----------
   點一朵要澆的花：花的右上方出現一個長嘴澆水壺，壺身往前斜、壺嘴對著那朵花，水滴一顆一顆落下，花輕輕晃一下、土變深一點，
   一共約 1.3 秒，播完再接原本的提示。去朋友家幫忙澆水（js/water.js 的 waterTap）用同一個。
   今天澆過的、開了的不播（照舊跳提示）；收成、種花、看牌子不會被擋。減少動態效果（REDUCE）時壺只淡入淡出一下，不晃、不滴。
   壺和水滴不放進 .ydx，花園重畫（ydPaint）時不會被收掉，播完自己拿掉 */
let ydWaterBusy = false, ydWaterSlot = -1;
const YD_CAN_TIP = [3.5, 9], YD_CAN_VB = [60, 40], YD_CAN_O = [.72, .92], YD_CAN_TILT = -30;   // 壺嘴尖端、畫布大小、轉的中心（比例）、斜幾度
function ydCanSVG(c){
  const body = ydMix(c.a2, c.paper, .12), trim = ydMix(c.a2, c.ink, .28);
  return `<svg viewBox="0 0 ${YD_CAN_VB[0]} ${YD_CAN_VB[1]}" aria-hidden="true">
    <path d="M33 17q8-15 17 0" fill="none" stroke="${trim}" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M32 29L7 11" stroke="#12152a" stroke-opacity=".2" stroke-width="4.6" stroke-linecap="round" transform="translate(0 1.2)"/>
    <path d="M32 29L7 11" stroke="${trim}" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M32 29L7 11" stroke="${body}" stroke-width="2" stroke-linecap="round"/>
    ${ydSh('<path d="M29 18h24l-2 18a3 3 0 0 1-3 2.6H34a3 3 0 0 1-3-2.6z"/>', body)}
    <rect x="28" y="16" width="26" height="4.400" rx="2.200" fill="${trim}"/>
    <path d="M33 24h16" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="5" cy="9.500" rx="2.600" ry="4.200" transform="rotate(-36 5 9.500)" fill="${c.sun}" stroke="${ydMix(c.sun, c.ink, .3)}" stroke-width="1"/>
  </svg>`;
}
// 盒子 r 在房間裡的位置換成百分比（房間有縮放時也對）
function ydWaterAnim(i, done){
  let fin = false; const end = () => { if (fin) return; fin = true; ydWaterBusy = false; ydWaterSlot = -1; done && done(); };
  const el = room.querySelector(`.yd-slot[data-i="${i}"]`);
  if (!el){ end(); return; }
  ydWaterBusy = true; ydWaterSlot = i;
  const R = room.getBoundingClientRect(), S0 = el.getBoundingClientRect();
  if (!R.width || !S0.width){ end(); return; }
  const c = ydC(), W = Math.max(S0.width * 1.9, 46), H = W * YD_CAN_VB[1] / YD_CAN_VB[0];
  // 壺嘴尖端斜下去之後在哪：照轉的中心轉 YD_CAN_TILT 度
  const a = YD_CAN_TILT * Math.PI / 180, ox = YD_CAN_O[0] * W, oy = YD_CAN_O[1] * H, tx = YD_CAN_TIP[0] / YD_CAN_VB[0] * W, ty = YD_CAN_TIP[1] / YD_CAN_VB[1] * H;
  const rx = ox + (tx - ox) * Math.cos(a) - (ty - oy) * Math.sin(a), ry = oy + (tx - ox) * Math.sin(a) + (ty - oy) * Math.cos(a);
  const gx = S0.left + S0.width * .62, gy = S0.top - S0.height * .12;   // 壺嘴要對到的地方：花的右上
  const left = gx - rx - R.left, top = gy - ry - R.top;
  const can = document.createElement('div');
  can.className = 'yd-can'; can.setAttribute('aria-hidden', 'true');
  can.style.cssText = `left:${left / R.width * 100}%;top:${top / R.height * 100}%;width:${W / R.width * 100}%;transform-origin:${YD_CAN_O[0] * 100}% ${YD_CAN_O[1] * 100}%`;
  can.innerHTML = ydCanSVG(c);
  room.appendChild(can);
  if (REDUCE){
    can.style.transform = `rotate(${YD_CAN_TILT}deg)`;
    can.animate([{opacity: 0}, {opacity: 1, offset: .35}, {opacity: 1, offset: .65}, {opacity: 0}], {duration: 420, easing: 'ease-in-out'}).onfinish = () => { can.remove(); end(); };
    el.classList.add('soak');
    setTimeout(() => { if (can.isConnected){ can.remove(); end(); } }, 900);   // onfinish 沒來（分頁在背景）也一定收尾
    return;
  }
  can.animate([
    {opacity: 0, transform: 'translateY(-14%) rotate(0deg)'},
    {opacity: 1, transform: 'translateY(0) rotate(0deg)', offset: .14},
    {opacity: 1, transform: `rotate(${YD_CAN_TILT}deg)`, offset: .3},
    {opacity: 1, transform: `rotate(${YD_CAN_TILT}deg)`, offset: .82},
    {opacity: 0, transform: 'translateY(-10%) rotate(-6deg)'},
  ], {duration: 1350, easing: 'ease-in-out', fill: 'forwards'});
  // 水滴：從壺嘴尖端落到花上，一顆一顆
  const x0 = gx - R.left, y0 = gy - R.top, y1 = S0.top + S0.height * .55 - R.top, dw = Math.max(5, S0.width * .16);
  for (let k = 0; k < 7; k++){
    const d = document.createElement('i');
    d.className = 'yd-wdrop'; d.setAttribute('aria-hidden', 'true');
    const jx = (k % 3 - 1) * S0.width * .14 + (k % 2 ? 2 : -2);
    d.style.cssText = `left:${x0 / R.width * 100}%;top:${y0 / R.height * 100}%;width:${dw}px;opacity:0;background:${ydMix(c.a2, c.paper, .35)}`;
    room.appendChild(d);
    d.animate([{opacity: 0, transform: 'translate(-50%,-50%) scale(.6)'}, {opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .15}, {opacity: 1, offset: .85, transform: `translate(calc(-50% + ${jx}px),calc(-50% + ${(y1 - y0) * .9}px)) scale(1)`}, {opacity: 0, transform: `translate(calc(-50% + ${jx}px),calc(-50% + ${y1 - y0}px)) scale(1.3,.5)`}],
      {duration: 420, delay: 420 + k * 95, easing: 'ease-in', fill: 'forwards'}).onfinish = () => d.remove();
  }
  // 花晃一下、土變深
  setTimeout(() => {
    const e2 = room.querySelector(`.yd-slot[data-i="${i}"]`) || el;
    e2.classList.add('soak', 'soak-in');
    e2.animate([{transform: 'translateX(-50%) rotate(0deg)'}, {transform: 'translateX(-50%) rotate(-6deg)'}, {transform: 'translateX(-50%) rotate(5deg)'}, {transform: 'translateX(-50%) rotate(-2deg)'}, {transform: 'translateX(-50%) rotate(0deg)'}],
      {duration: 600, easing: 'ease-in-out'});
  }, 650);
  setTimeout(() => { can.remove(); room.querySelectorAll('.yd-wdrop').forEach(d => d.remove()); end(); }, 1400);
}
function ydPick(i){
  const y = S.yard;
  openSheet(`<div class="hd">${YARD_ICON}<span>種一朵花</span></div>
    <div class="yd-box"><p class="st-hi">選一種種下去。大約半天開花，不會枯，放多久都在。</p>
      <div class="yd-grid">${y.kinds.map(k => `<button class="tile yd-kind" data-ydk="${k}:${i}" aria-label="${YD_FLOWERS[k].name}">${ydFlowerSVG(k, 3)}<small>${YD_FLOWERS[k].name}</small></button>`).join('')}</div>
      <p class="bk-note">現在有 ${y.kinds.length} 種，一共 12 種。小客人有時候會帶新的花來。</p></div>`);
  evOpen = false; alOpen = false;
}
function ydPlant(k, i){
  const y = S.yard; if (!YD_FLOWERS[k] || !y.kinds.includes(k) || y.bed[i]) return;
  y.bed[i] = {k, t: ydNow(), w: ''};
  $('#sheet').hidden = true; save(); ydPaint();
  toast(`種了${YD_FLOWERS[k].name}，大概${ydBloomWhen(y.bed[i])}開花`);
}
// 下雨天：全部的花都算澆過了（js/sky.js）
function yardRain(){
  const y = S.yard, t = todayStr(); let n = 0;
  y.bed.forEach(b => { if (b && ydStage(b) < 3 && b.w !== t){ b.w = t; b.t -= YD_WATER_H * YD_H; n++; } });
  if (n){ save(); yardPaint(); }
}

/* ---------- 樹 ---------- */
function ydTreeDay(){ const tr = S.yard.tree, t = todayStr(); if (tr.d !== t){ tr.d = t; tr.n = YD_FRUIT; } return tr; }
function ydTreeTap(){
  const y = S.yard, tr = ydTreeDay();
  const el = room.querySelector('.yd-tree');
  if (el && !REDUCE) el.animate([{transform: 'translateX(-50%) rotate(0)'}, {transform: 'translateX(-50%) rotate(-2.5deg)'}, {transform: 'translateX(-50%) rotate(2deg)'}, {transform: 'translateX(-50%) rotate(-1deg)'}, {transform: 'translateX(-50%) rotate(0)'}], {duration: 520, easing: 'ease-out'});
  if (!tr.n){ toast('今天的果子都搖下來了，明天還會結'); return; }
  const spots = [[14, 68], [24, 72], [31, 66], [19, 78], [28, 80]];
  for (let i = 0; i < tr.n && y.drop.length < 8; i++){ const s = spots[y.drop.length % spots.length]; y.drop.push({k: 'fruit', x: s[0] + Math.round(Math.random() * 3), y: s[1]}); }
  tr.n = 0;
  // 偶爾掉別的：一片葉子、一隻睡著的小蟲，或龍龍藏的東西
  if (Math.random() < .3 && y.drop.length < 8){ const r = Math.random(); y.drop.push({k: r < .45 ? 'leaf' : r < .8 || !DOLL_N.dino ? 'bug' : 'toy', x: 35, y: 76}); }
  save(); setTimeout(ydPaint, REDUCE ? 0 : 260);
}
function ydDropTap(j){
  const y = S.yard, d = y.drop[j]; if (!d) return;
  y.drop.splice(j, 1);
  if (d.k === 'fruit'){ if (typeof earnData === 'function') earnData().bag.fruit++; toast('撿到一顆果子，可以換幣，也可以放在點心盤'); }
  else if (d.k === 'leaf'){ S.coins += 1; toast('一片很漂亮的葉子。火腿說值 1 枚幣'); }
  else if (d.k === 'coin'){ S.coins += 1; toast('皮蛋挖出來的 1 枚幣'); }
  else if (d.k === 'toy'){ S.coins += 3; toast('找到龍龍藏在樹上的 3 枚幣，牠說找到就是你的'); }
  else toast('一隻睡著的小蟲。把牠放回樹上了');
  if (typeof renderHud === 'function') renderHud();
  save(); ydPaint();
}

/* ---------- 點心盤和小客人 ---------- */
const YD_SEASON = {spring: '春天', summer: '夏天', autumn: '秋天', winter: '冬天'};
const ydSeason = at => ['winter', 'spring', 'summer', 'autumn'][Math.floor(((new Date(at).getMonth() + 1) % 12) / 3)];   // 3～5 月春天、6～8 夏天、9～11 秋天、12～2 冬天
const ydDateStr = at => { const d = new Date(at), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const ydGuestCan = (g, at) => { const G = YD_GUESTS[g], h = new Date(at).getHours();   // 客人到的那個時間，牠會不會來（季節、下雨、晚上）
  return (!G.night || h >= 19 || h < 5) && (!G.se || G.se === ydSeason(at)) && (!G.rain || (typeof skyWeather === 'function' && skyWeather(ydDateStr(at)) === 'rain')); };
// 本子裡還沒來過的那一格寫的提示：冬天會來／夏天晚上／下雨天
const ydGuestWhen = g => { const G = YD_GUESTS[g], w = [G.se && YD_SEASON[G.se], G.rain && '下雨天', G.night && '晚上'].filter(Boolean).join(''); return w && w.length < 3 ? w + '會來' : w; };
const ydInYard = d => S.yard.rm.items.some(i => i.kind === 'doll' && i.id === d);
function ydGuestPick(snack, at){
  const y = S.yard, h = new Date(at).getHours(), night = h >= 19 || h < 5;
  const rain = typeof skyWeather === 'function' && skyWeather(ydDateStr(at)) === 'rain', bloom = y.bed.some(b => ydStage(b) === 3);
  const ids = Object.keys(YD_GUESTS).filter(g => YD_GUESTS[g].like.includes(snack) && ydGuestCan(g, at));
  const w = g => (y.gs[g] ? 1 : 1.6)   // 還沒來過的機會高一點
    * (night && YD_GUESTS[g].night ? 3 : 1) * (YD_GUESTS[g].se ? 2 : 1) * (YD_GUESTS[g].rain ? 2.5 : 1) * (bloom && (g === 'butterfly' || g === 'bee') ? 2 : 1)
    * (ydInYard('moodeng') && (g === 'frog' || g === 'dragonfly') ? 2.5 : 1) * (rain && (g === 'snail' || g === 'frog') ? 2.5 : 1);
  const ws = ids.map(w), sum = ws.reduce((a, b) => a + b, 0); let r = Math.random() * sum;
  for (let i = 0; i < ids.length; i++){ r -= ws[i]; if (r <= 0) return ids[i]; }
  return ids[0] || 'snail';
}
function ydPlateSet(k){
  const y = S.yard; if (y.plate || !YD_SNACKS[k]) return;
  const e = typeof earnData === 'function' ? earnData() : null;
  if (k === 'cookie'){ if (S.coins < YD_COOKIE){ toast(`還差 ${YD_COOKIE - S.coins} 枚幣`); return; } S.coins -= YD_COOKIE; }
  else if (k === 'bread'){ const st = typeof stwData === 'function' ? stwData() : null; if (!st || !(st.bread > 0)){ toast('手上沒有小餐包。街上的麵包店有賣'); return; } st.bread--; }
  else if (k === 'xbread'){ const st = typeof stwData === 'function' ? stwData() : null; if (!st || !(st.xb > 0)){ toast('手上沒有聖誕麵包'); return; } st.xb--; }
  else if (k === 'fagao'){ const st = typeof stwData === 'function' ? stwData() : null; if (!st || !(st.fg > 0)){ toast('手上沒有發糕'); return; } st.fg--; }
  else { if (!e || !(e.bag[k] > 0)){ toast(k === 'fruit' ? '手上沒有果子。搖一搖樹就有' : '手上沒有花。花圃開花了點一下就收得到'); return; } e.bag[k]--; }
  const now = ydNow(), wait = (10 + Math.random() * 30) * (ydInYard('nyanko') ? .5 : 1) * 60000;   // 貓咪老師在花園的時候，客人來得比較快
  const g = ydGuestPick(k, now + wait), locked = Object.keys(YD_FLOWERS).filter(f => !y.kinds.includes(f) && !y.left.some(l => l.gift === 'kind-' + f));
  const r = Math.random();
  const gift = r < .28 && locked.length ? 'kind-' + locked[Math.floor(Math.random() * locked.length)] : 'coin-' + (r > .88 ? 5 : 2 + Math.floor(Math.random() * 3));
  y.plate = {k, g, at: Math.round(now + wait), till: Math.round(now + wait + (20 + Math.random() * 20) * 60000), gift};
  $('#sheet').hidden = true;
  if (typeof renderHud === 'function') renderHud();
  save(); ydPaint();
  toast('點心放好了。過一陣子會有小客人來，不用等');
}
// 客人來過、走了：留下的東西放在盤子旁邊
function ydGuestTick(){
  const y = S.yard, p = y.plate; if (!p || ydNow() < p.till) return false;
  y.left.push({g: p.g, gift: p.gift, at: p.at, till: p.till});   // FIX-03：來和走的時間（UTC 毫秒）跟著留下的東西
  // 原本這裡最多留 YD_LEFT_MAX 份，但那一段被寫進註解、從來沒有作用；現在補回去會讓還沒撿的東西消失，所以改成只擋不合理的量（12/25）
  if (y.left.length > YD_LEFT_MAX * 10) y.left.splice(0, y.left.length - YD_LEFT_MAX * 10);
  y.gs[p.g] = (y.gs[p.g] || 0) + 1;
  if (typeof ydPicMake === 'function') try { ydPicMake(p); } catch (e) { console.info('[ydpic] 沒收成照片', e); }   // FIX-06：來訪照（js/ydpic.js）
  y.plate = null;
  return true;
}
function ydPlateTap(){
  const y = S.yard;
  if (y.left.length){ ydLeftTake(); return; }
  const p = y.plate;
  if (p){ toast(ydNow() >= p.at ? `${YD_GUESTS[p.g].name}正在吃` : '點心放著了。過一陣子會有小客人來，不用等'); return; }
  const e = typeof earnData === 'function' ? earnData().bag : {fruit: 0, flower: 0};
  const have = {fruit: e.fruit || 0, flower: e.flower || 0, cookie: Math.floor(S.coins / YD_COOKIE), bread: typeof stwData === 'function' ? stwData().bread : 0, xbread: typeof stwData === 'function' ? stwData().xb || 0 : 0, fagao: typeof stwData === 'function' ? stwData().fg || 0 : 0};
  const sn = Object.keys(YD_SNACKS).filter(k => (k !== 'xbread' && k !== 'fagao') || have[k] > 0);   // 聖誕麵包、發糕手上有才列出來
  const c = ydC();
  openSheet(`<div class="hd">${YARD_ICON}<span>放一份點心</span></div>
    <div class="yd-box"><p class="st-hi">放好之後過一陣子，會有小客人來。你不在的時候牠也會來，走的時候留一個小東西。</p>
      <div class="yd-grid${sn.length === 3 ? ' three' : ''}">${sn.map(k => `<button class="tile yd-kind ${have[k] ? '' : 'dim'}" data-ydsn="${k}" aria-label="${YD_SNACKS[k].name}，${YD_SNACKS[k].cost}"><svg viewBox="8 0 24 18">${ydSnackSVG(k, c)}</svg><small>${YD_SNACKS[k].name}</small><i>${YD_SNACKS[k].cost}${k === 'cookie' ? '' : `，有 ${have[k]}`}</i></button>`).join('')}</div>
      <p class="bk-note">放的點心不一樣，來的客人也不一樣。有幾種只在晚上、下雨天，或某個季節來。</p></div>
    <div class="ml-ft"><button class="btn" data-yd="book">花和小客人</button></div>`);
  evOpen = false; alOpen = false;
}
function ydLeftTake(){
  const y = S.yard, out = [];
  y.left.forEach(l => {
    const g = (YD_GUESTS[l.g] ? YD_GUESTS[l.g].name : '小客人') + `來過（${whenText(l.at)}）`;   // FIX-03：哪時候來的；以前留下的沒記，寫時間不明
    if (l.gift.startsWith('kind-')){
      const k = l.gift.slice(5);
      if (YD_FLOWERS[k] && !y.kinds.includes(k)){ y.kinds.push(k); out.push(`${g}，留了一種新的花：${YD_FLOWERS[k].name}`); }
      else { S.coins += 2; out.push(`${g}，留了 2 枚幣`); }
    } else { const n = Math.max(1, Math.min(9, +l.gift.slice(5) || 2)); S.coins += n; out.push(`${g}，留了 ${n} 枚幣`); }
  });
  // FIX-06：客人留下的照片（js/ydpic.js）。收東西的時候直接打開最新那張；全部都在花園的本子裡
  const ph = typeof ydPh === 'function' ? ydPh() : [], pid = y.left.map(l => 'yp' + Math.round(l.at || 0).toString(36) + l.g).reverse().find(id => ph.some(e => e && e.id === id));
  y.left = [];
  if (typeof renderHud === 'function') renderHud();
  save(); ydPaint();
  toast((out.length > 1 ? `${out[0]}。還有 ${out.length - 1} 樣也收下了` : out[0] || '收下了') + (pid ? '。還留了一張照片' : ''));
  if (pid) setTimeout(() => ydPicOpen(pid), 700);
}
function ydGuestTap(){
  const p = S.yard.plate; if (!p) return;
  const el = room.querySelector('.yd-guest');
  if (el && !REDUCE) el.animate([{transform: 'translateX(-50%) translateY(0)'}, {transform: 'translateX(-50%) translateY(-18%)'}, {transform: 'translateX(-50%) translateY(0)'}], {duration: 380, easing: 'ease-out'});
  toast(`${YD_GUESTS[p.g].name}${YD_GUESTS[p.g].say}`);
}

/* ---------- 圖鑑：花和小客人 ---------- */
let ydBookPlate = false;   // 這一次是從點心盤面板點「花和小客人」進來的：返回回點心盤面板；從主畫面的本子進來就直接關掉
function yardBookOpen(from){
  ydBookPlate = from === 'plate';
  const y = S.yard;
  const fl = Object.keys(YD_FLOWERS).map(k => (y.kinds.includes(k)
    ? `<span class="tile yd-kind">${ydFlowerSVG(k, 3)}<small>${YD_FLOWERS[k].name}</small><i>${y.fl[k] ? `收過 ${y.fl[k]} 朵` : '還沒收過'}</i></span>`
    : `<span class="tile yd-kind no"><span class="yd-sil">${ydFlowerSVG(k, 3)}</span><small>？</small></span>`)).join('');
  const gs = Object.keys(YD_GUESTS).map(g => (y.gs[g]
    ? `<span class="tile yd-kind">${YD_GUESTS[g].svg()}<small>${YD_GUESTS[g].name}</small><i>來過 ${y.gs[g]} 次</i></span>`
    : `<span class="tile yd-kind no"><span class="yd-sil">${YD_GUESTS[g].svg()}</span><small>？</small>${ydGuestWhen(g) ? `<i>${ydGuestWhen(g)}</i>` : ''}</span>`)).join('');
  openSheet(`<div class="hd">${YARD_ICON}<span>花園</span></div>
    <div class="yd-box yd-book"><div class="al-sec">花<small>${y.kinds.length} / 12 種</small></div><div class="yd-grid">${fl}</div>
      <div class="al-sec">小客人<small>${Object.keys(y.gs).filter(g => YD_GUESTS[g]).length} / ${Object.keys(YD_GUESTS).length} 種</small></div><div class="yd-grid">${gs}</div>
      <p class="bk-note">新的花是小客人帶來的。點心盤放不一樣的點心，來的客人也不一樣；有幾種只在晚上、下雨天，或某個季節來，季節每年都會再輪到。</p>${typeof ydPicSec === 'function' ? ydPicSec() : ''}</div>
    <div class="ml-ft"><button class="btn" data-yd="go">去花園</button><button class="btn" data-yd="album">返回</button></div>`);
  evOpen = false; alOpen = false;
}

/* ---------- 畫 ---------- */
// 天空那一半（100×60，下緣對齊地平線）：天空、太陽月亮、遠山、通往遠方的小路、後面的紙雲
function ydSkySVG(c){
  const stars = c.dark && !c.wet ? Array.from({length: 16}, (_, i) => `<circle cx="${(i * 37 + 7) % 100}" cy="${(i * 23 + 5) % 34}" r="${i % 3 ? .35 : .55}" fill="${c.sun}"/>`).join('') : '';
  const sun = c.wet ? `${ydCloud(64, 8, .9, c.cl)}${ydCloud(24, 4, .7, c.cl)}` : c.dark ? `<circle cx="78" cy="13" r="5" fill="${c.sun}"/><circle cx="75.8" cy="11.8" r="4.3" fill="${c.sky}"/>` : `<circle cx="78" cy="14" r="6" fill="${c.sun}"/>`;   // 下雨：沒有太陽月亮，多兩朵雲
  return `<svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax slice"><rect width="100" height="60" fill="${c.sky}"/>${stars}${sun}
    ${ydCloud(8, 18, .8, c.cl)}${ydCloud(46, 10, .6, c.cl)}
    ${ydSh('<path d="M0 46c14-12 26-14 40-4 12-12 30-14 44-2 6-4 12-4 16-2v22H0z"/>', c.hill2, 1)}
    ${ydSh('<path d="M0 52c16-8 34-8 50-2 16-8 34-8 50 0v10H0z"/>', c.hill, 1)}
    <path d="M56 60c-1-4 2-6 1-9-1-2-3-3-2-5h1.6c-.5 2 2 3 3 5 1 3-1 5 1 9z" fill="${c.path}"/>
    ${ydCloud(-6, 50, 1.3, c.cl2)}${ydCloud(74, 52, 1.2, c.cl2)}</svg>`;
}
// 地面那一半（100×50，會拉伸）：浮在雲上的一塊草地，邊緣看得到一層一層的土
function ydGroundSVG(c){
  return `<svg viewBox="0 0 100 50" preserveAspectRatio="none"><rect width="100" height="50" fill="${c.sky}"/>
    ${ydCloud(-10, 30, 2.2, c.cl2)}${ydCloud(62, 34, 2.4, c.cl2)}
    <path d="M3 0h94v36c0 8-6 13-14 13H17C9 49 3 44 3 36z" fill="${c.soil2}"/>
    <path d="M2 0h96v34c0 7-6 12-13 12H15C8 46 2 41 2 34z" fill="${c.soil}"/>
    <path d="M1 0h98v32c0 6-5 11-12 11H13C6 43 1 38 1 32z" fill="${c.soil3}"/>
    ${ydSh('<path d="M0 0h100v29c0 6-5 11-12 11H12C5 40 0 35 0 29z"/>', c.grass, .9, .2)}
    <path d="M52 0h9c1 5-3 8-2 13 1 4 5 6 4 10h-9c1-4-3-6-4-10-1-5 3-8 2-13z" fill="${c.path}" opacity=".85"/>
    ${[[8, 8], [22, 30], [40, 20], [70, 12], [88, 26], [78, 34], [14, 20], [94, 10]].map(([x, y]) => `<path d="M${x} ${y}q1.5-3.5 3 0zM${x + 2.5} ${y + .4}q1.2-2.6 2.4 0z" fill="${c.grass2}"/>`).join('')}
    ${[[30, 9], [66, 30], [84, 15], [6, 30], [46, 34]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r=".8" fill="${i % 2 ? c.paper : c.sun}"/>`).join('')}
    </svg>`;
}
// 最前面的幾朵雲：另外一張，貼在最下面、不拉伸（收納架收起來時房間變高，雲才不會被拉長）
const ydFrontSVG = c => `<svg viewBox="0 0 100 13" preserveAspectRatio="xMidYMax meet">${ydCloud(-7, 5, 1.5, c.cl)}${ydCloud(77, 6, 1.4, c.cl)}${ydCloud(36, 8, 1.1, c.cl)}</svg>`;
function ydTreeSVG(c, n, lights){
  const fr = [[18, 30], [40, 24], [30, 40]].slice(0, n).map(([x, y]) => ydSh(`<circle cx="${x}" cy="${y}" r="3.2"/>`, c.a1, .7, .25)).join('');
  const li = lights ? [[10, 34], [18, 44], [30, 47], [42, 44], [50, 34], [24, 16], [38, 14]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${c.sun}" opacity=".28"/><circle cx="${x}" cy="${y}" r="1.7" fill="${i % 2 ? c.sun : c.paper}"/>`).join('') : '';
  return `<svg viewBox="0 0 60 84"><ellipse cx="30" cy="80" rx="20" ry="3.5" fill="#12152a" opacity=".18"/>
    ${ydSh('<path d="M25 80c1-12 1-22-1-34h12c-2 12-2 22-1 34z"/>', c.soil, 1)}<path d="M30 52l8-8" stroke="${c.soil}" stroke-width="3.4" stroke-linecap="round"/>
    ${ydSh('<circle cx="30" cy="30" r="24"/>', c.grassd, 2)}${ydSh('<circle cx="16" cy="36" r="14"/>', ydMix(c.grassd, c.grass, .5), 1.6)}${ydSh('<circle cx="44" cy="34" r="13"/>', ydMix(c.grassd, c.grass, .5), 1.6)}
    ${ydSh('<circle cx="27" cy="19" r="14"/>', c.grass, 1.6)}${ydSh('<circle cx="40" cy="15" r="9"/>', c.grass2, 1.2)}${fr}${li}</svg>`;
}
const ydBedSVG = c => `<svg viewBox="0 0 120 14" preserveAspectRatio="none">${ydSh('<rect x="1" y="3" width="118" height="10" rx="5"/>', c.soil2, 1)}<rect x="3" y="2" width="114" height="8" rx="4" fill="${c.soil}"/>${[0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="${12 + i * 19.2}" cy="6" rx="7" ry="2.6" fill="${c.soil3}"/>`).join('')}</svg>`;
const ydPondSVG = c => `<svg viewBox="0 0 60 32">${ydSh('<ellipse cx="30" cy="17" rx="28" ry="13"/>', c.stone, 1.4)}<ellipse cx="30" cy="16" rx="24" ry="10" fill="${c.water}"/><ellipse cx="26" cy="14" rx="14" ry="4.5" fill="${c.water2}" opacity=".6"/>
  <path d="M38 19m-5 0a5 2.6 0 1 0 10 0a5 2.6 0 1 0-10 0M38 19l5-1.5" fill="${c.grass}"/><circle cx="40" cy="17.8" r="1.3" fill="${c.a1}"/>
  ${[[5, 22, 4], [54, 21, 4.5], [14, 28, 3.5], [45, 28, 3.8]].map(([x, y, r]) => ydSh(`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .7}"/>`, ydMix(c.stone, c.ink, .25), 1)).join('')}</svg>`;
function ydMatSVG(c, plate){
  const sq = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [0, 1, 2].map(j => ((i + j) % 2 ? '' : `<rect x="${6 + i * 11}" y="${5 + j * 8}" width="11" height="8" fill="${c.paper}"/>`)).join('')).join('');
  return `<svg viewBox="0 0 100 34">${ydSh('<rect x="6" y="5" width="88" height="24" rx="3"/>', c.a1, 1.4)}<g opacity=".9">${sq}</g>
    ${ydSh('<ellipse cx="66" cy="16" rx="13" ry="5.5"/>', c.paper, 1)}<ellipse cx="66" cy="15.5" rx="9" ry="3.4" fill="${ydMix(c.paper, c.ink, .1)}"/>
    ${plate ? `<g transform="translate(46 4)">${ydSnackSVG(plate, c)}</g>` : ''}</svg>`;
}
const YD_ICON_DROP = {
  fruit: c => `<svg viewBox="0 0 20 20">${ydSh('<circle cx="10" cy="12" r="6.5"/>', c.a1, 1)}<path d="M10 6c0-3 1.5-4 3.5-4" fill="none" stroke="${c.wood2}" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  leaf: c => `<svg viewBox="0 0 20 20">${ydSh('<path d="M3 15C3 7 9 3 17 4c1 8-4 13-11 12z"/>', c.sun, 1)}<path d="M5 15c4-4 7-6 11-9" fill="none" stroke="${c.wood}" stroke-width="1.2"/></svg>`,
  bug: c => `<svg viewBox="0 0 20 20">${ydSh('<ellipse cx="10" cy="13" rx="7" ry="4.5"/>', c.grass2, 1)}<circle cx="15" cy="12" r="2.4" fill="${c.grass}"/><path d="M4 8h3M6 6l2 2" stroke="${c.paper}" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  toy: c => `<svg viewBox="0 0 20 20">${ydSh('<rect x="4" y="7" width="12" height="10" rx="2"/>', c.a2, 1)}<path d="M4 11h12M10 7v10" stroke="${c.sun}" stroke-width="1.8"/><path d="M10 7c-3-4-6-1-3 0zM10 7c3-4 6-1 3 0z" fill="${c.sun}"/></svg>`,
  coin: c => `<svg viewBox="0 0 20 20">${ydSh('<circle cx="10" cy="11" r="6.5"/>', c.sun, 1)}<circle cx="10" cy="11" r="3.6" fill="none" stroke="${ydMix(c.sun, c.ink, .3)}" stroke-width="1.4"/></svg>`,
  gift: c => `<svg viewBox="0 0 20 20">${ydSh('<path d="M4 9h12v8H4z"/>', c.paper, 1)}<rect x="3" y="6" width="14" height="4" rx="1" fill="${c.a1}"/><rect x="9" y="6" width="2" height="11" fill="${c.a1}"/></svg>`,
};
function ydPaint(){
  room.querySelectorAll('.ydx').forEach(e => e.remove());
  if (roomId !== 'yard') return;
  const own = !VISIT, y = own ? S.yard : null, vy = VISIT ? VISIT.yard : null, c = ydC();
  if (own){ ydTreeDay(); const a = typeof ydPicArrive === 'function' && ydPicArrive(); if (ydGuestTick() || a) save(); }
  const vp = VISIT && VISIT.yard && VISIT.yard.pic;   // 畫來訪照（js/ydpic.js 經過 js/pic.js 的 photoScene）：那時候的樹、點心、客人
  const add = (cls, html, style, fn, label) => {
    const el = document.createElement(fn ? 'button' : 'div');
    el.className = 'fx ydx ' + cls; el.innerHTML = html; el.setAttribute('style', style);
    if (fn){ el.onclick = fn; el.setAttribute('aria-label', label || ''); } else el.setAttribute('aria-hidden', 'true');
    room.appendChild(el); return el;
  };
  const base = n => `bottom:calc(100% - var(--wh,52%) - ${n}%)`;
  add('yd-bg yd-sky', ydSkySVG(c), 'left:50%;width:100%;top:0;height:var(--wh,52%)');
  add('yd-bg yd-ground', ydGroundSVG(c), 'left:50%;width:100%;top:var(--wh,52%);bottom:0');
  add('yd-bg yd-front', ydFrontSVG(c), 'left:50%;width:100%;bottom:0');
  const gb = n => `bottom:calc((100% - var(--wh,52%)) * ${n})`;   // 從下面算起、照地面的高度（野餐墊要留在草地上）
  add('yd-tree', ydTreeSVG(c, own ? y.tree.n : vp ? vp.tn : 0, c.dark), `left:21%;width:30%;${base(8)}`, own ? ydTreeTap : null, own && y.tree.n ? '搖一搖樹' : '樹');
  add('yd-bedbg', ydBedSVG(c), `left:53.5%;width:47%;height:3.2%;${base(10.5)}`);
  const bed = own ? y.bed.map(b => (b ? {k: b.k, g: ydStage(b)} : null)) : (vy ? vy.bed : [null, null, null, null, null, null]);
  bed.forEach((b, i) => {
    const sign = own ? y.ws.some(w => w.p === i) : !!(vy && vy.done === i);
    const html = (b ? ydFlowerSVG(b.k, b.g) : '<svg viewBox="0 0 30 44"></svg>') + (sign ? '<i class="yd-sign"></i>' : '') + (own && b && b.g === 3 ? '<i class="yd-ready"></i>' : '');
    // 今天澆過水的（自己的：今天澆過、還沒開；朋友家：自己剛澆的那一朵）土的顏色深一點
    const soak = b && b.g < 3 && (own ? y.bed[i].w === todayStr() : !!(vy && vy.done === i));
    const el = add(`yd-slot ${b ? 'g' + b.g : 'empty'}${soak ? ' soak' : ''}`, html, `left:${33.9 + i * 7.85}%;width:7.6%;${base(9.2)}`,
      own ? () => ydBedTap(i) : (typeof waterTap === 'function' ? () => waterTap(i) : null), b ? `${YD_FLOWERS[b.k].name}，${YD_STAGE[b.g]}` : '空的花圃');
    el.dataset.i = i;
  });
  add('yd-pond', ydPondSVG(c), `left:85%;width:26%;${base(24)}`);
  if (c.wet) add('yd-rain' + (c.dark ? ' dk' : ''), '', 'left:50%;width:100%;top:0;bottom:0');   // 整片花園下雨，蓋在家具和娃娃上面、晚上的暗色下面，點得穿
  const pl = own ? y.plate : null;
  add('yd-mat', ydMatSVG(c, pl ? pl.k : vp ? vp.k : ''), `left:50%;width:44%;${gb(.25)}`, own ? ydPlateTap : null, pl ? '點心盤（有點心）' : '點心盤');
  if (own && pl && ydNow() >= pl.at) add('yd-guest', YD_GUESTS[pl.g].svg(), `left:44%;width:13%;${gb(.37)}`, ydGuestTap, YD_GUESTS[pl.g].name);
  if (vp && YD_GUESTS[vp.g]) add('yd-guest', YD_GUESTS[vp.g].svg(), `left:44%;width:13%;${gb(.37)}`);
  if (own && y.left.length) add('yd-left', YD_ICON_DROP.gift(c) + (y.left.length > 1 ? `<b>${y.left.length}</b>` : ''), `left:71%;width:8%;${gb(.36)}`, ydLeftTake, '小客人留下的東西');
  if (own) y.drop.forEach((d, j) => {
    const el = add('yd-drop', (YD_ICON_DROP[d.k] || YD_ICON_DROP.fruit)(c), `left:${d.x}%;width:6.5%;top:${roomY(d.y)}%`, () => ydDropTap(j), d.k === 'fruit' ? '果子' : '掉在地上的東西');
    el.style.transform = 'translate(-50%,-100%)';
  });
}
// 房間固定的構造重畫時（換房間、換天色）一起畫；收納架的牆和地板那一頁在花園不用
if (typeof fixPaint === 'function'){ const fp = fixPaint; fixPaint = function(){ fp.apply(this, arguments); ydPaint(); }; }
{
  const prev = renderTray;
  renderTray = function(){
    prev.apply(this, arguments);
    if (roomId === 'yard' && tab === 'deco') $('#items').innerHTML = '<p class="al-em yd-nodeco">花園的天空和草地跟著時間換，不用貼壁紙。</p>';
  };
}

/* ---------- 娃娃在花園裡自己會做的事（照個性，不用派）。開著「讓娃娃自己玩」才會動 ---------- */
const YD_SPOT = {
  sloth: [26, 66, ['樹下的影子剛剛好耶。', '噓，我在聽葉子的聲音。']],
  dog: [36, 72, ['我在挖洞！', '這裡的土很好挖！']],
  moodeng: [80, 80, ['踩水！', '池塘的水是我的！']],
  dino: [11, 62, ['你看不到我。', '嘿嘿，樹後面最好躲。']],
  snoopy: [42, 86, ['那朵雲很像下一章的開頭。', '躺著看天空，故事會自己掉下來。']],
  egg: [58, 86, ['墊子軟軟的。不想動。', '躺在外面跟躺在裡面一樣累。']],
  nyanko: [68, 85, ['點心是給客人的。本大爺知道。', '本大爺只是幫忙顧盤子。']],
  piggy: [60, 70, null],
};
function ydPiggyLine(){
  const b = S.yard.bed, n = b.filter(Boolean).length, bloom = b.filter(x => ydStage(x) === 3).length;
  if (!n) return '花圃是空的。空的東西沒什麼好評論的。';
  if (bloom) return bloom > 1 ? '開了這麼多還不收，是要辦花展嗎？' : '這朵開了。再不收我要幫它取名字了。';
  if (n < 6) return '還有空位。空著也是空著。';
  return '種滿了。排得不太整齊，但我可以接受。';
}
function ydAct(){
  if (roomId !== 'yard' || VISIT || document.hidden || (typeof page !== 'undefined' && page !== 'room')) return;
  if (typeof roamOn === 'undefined' || !roamOn || (typeof drag !== 'undefined' && drag) || !$('#sheet').hidden) return;
  if (typeof skitOn !== 'undefined' && skitOn) return;
  const ds = items.filter(i => i.kind === 'doll' && YD_SPOT[i.id] && !i.sit && !(typeof asleep === 'function' && asleep(i.id)));
  if (!ds.length || typeof roamHopTo !== 'function') return;
  const it = ds[Math.floor(Math.random() * ds.length)], [x, y, lines] = YD_SPOT[it.id];
  const line = lines ? lines[Math.floor(Math.random() * lines.length)] : ydPiggyLine();
  try {
    roamHopTo(it, x, y, () => {
      if (roomId !== 'yard') return;
      if (typeof roamSay === 'function') roamSay(it, line);
      // 皮蛋挖洞：一天最多挖出一枚幣
      if (it.id === 'dog' && S.yard.dig !== todayStr() && Math.random() < .5 && S.yard.drop.length < 8){ S.yard.dig = todayStr(); S.yard.drop.push({k: 'coin', x: 40, y: 76}); save(); ydPaint(); }
    });
  } catch (e) {}
}
setInterval(() => {
  ydAct();
  // 客人來了、走了：人在花園的時候畫面要跟著換
  if (roomId === 'yard' && !VISIT && !document.hidden){ const p = S.yard.plate, had = !!room.querySelector('.yd-guest'); if (p && ((ydNow() >= p.at) !== had || ydNow() >= p.till)) ydPaint(); }
}, 28000);

/* ---------- 按鈕 ---------- */
$('#sheet').addEventListener('click', e => {
  const k = e.target.closest('[data-ydk]'); if (k){ const [kind, i] = k.dataset.ydk.split(':'); ydPlant(kind, +i); return; }
  const sn = e.target.closest('[data-ydsn]'); if (sn){ ydPlateSet(sn.dataset.ydsn); return; }
  const b = e.target.closest('[data-yd]'); if (!b) return;
  if (b.dataset.yd === 'book') yardBookOpen('plate');   // 只剩點心盤面板有這顆
  else if (b.dataset.yd === 'go'){ $('#sheet').hidden = true; setPage('room'); goRoom('yard'); }
  else if (b.dataset.yd === 'album'){ if (ydBookPlate){ ydPlateTap(); if ($('#sheet .yd-book')) $('#sheet').hidden = true; } else $('#sheet').hidden = true; }   // 返回
});
// 賺幣清單用（js/earn.js）：花園現在有沒有東西可以收
const yardReady = () => { const y = S.yard; if (!y || y.v !== 2) return false; return y.bed.some(b => ydStage(b) === 3) || y.tree.d !== todayStr() || y.tree.n > 0 || y.drop.length > 0 || y.left.length > 0; };
// 舊進度換算的幣：薯餅寫一封信附上（信箱載好之後由 js/mail.js 的 mailCheck 叫）
function yardMigMail(){
  const y = S.yard, g = y && y.mig; if (!g || typeof mailInit !== 'function') return false;
  if (!(g.c > 0)){ delete y.mig; return false; }   // 沒有東西可以換：收大家都有的那一封（yard2n）
  const m = mailInit();
  if (!m.s['news-yard2']){ m.s['news-yard2'] = g.d; m.l.unshift({k: 'sloth.news.0#id=yard2', t: g.d, r: 0, a: g.c > 0 ? 'coin-' + Math.min(999, g.c) : null, g: 0}); }
  delete y.mig;
  return true;
}
