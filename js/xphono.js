/* ================= 旋轉音樂盒（1203-99，原本是木頭留聲機 1203-92） =================
   2026-12-12 使用者的改版需求〈聖誕市集與音樂盒改版〉第二節：留聲機的造型跟其他家具不一致，整個改成「掀蓋式的古典旋轉音樂盒」，
   打開以後盒子裡有一隻迷你娃娃站在圓形底座上，沿著身體的直軸慢慢轉一圈。
   家具的編號還是 phono（存檔、收納架、朋友家、季節家具的紀錄都不用換），名字改叫「旋轉音樂盒」。
   - 樣子（1203-103 照使用者 12/13 給的參考圖重畫）：暖咖啡色的圓角木盒、有厚度的上蓋（上面三顆鵝黃圓釘）、正面奶油色扣環、
     盒身正面一塊奶油色面板（中間一顆鵝黃星星、兩邊咖啡色小圓鈕、一個小音符）、底下兩隻圓圓的深咖啡木腳、右邊一支手搖把手（奶油色柄、咖啡色握把）；
     盒子裡面是玫瑰色絨布、奶油色轉台。1203-99～102 是奶油原木色＋霧金、正面幾顆星星和雪花，使用者覺得不好看。
     盒蓋裡面是一層一層的紙雕（星空、雪地、松樹、亮著窗的小木屋），盒子裡面中間一個圓形轉台。
     跟沙發、電視同一套畫法（js/paper.js）：色紙剪的色塊、不描邊、每一層下面一塊往下錯開的影子；從前面稍微往下看（跟桌子、彈簧床一樣的角度），
     看得到盒蓋上面和盒子正面，左右兩邊看不到。
   - 盒蓋是照立體算的：上蓋繞著後面的鉸鏈轉，每一面（上面、正面、裡面）各自是一張紙，照角度算出壓扁多少、位置在哪（mbLid）。
     關著的時候只看得到盒蓋上面和正面；打開到 104 度，盒蓋立在盒子後面，看得到裡面的紙雕。
   - 家具的框（大小、拖曳、點擊範圍、收納架的小圖）只有關著的盒子那麼大；打開的盒蓋和小娃娃畫在框的上面（svg overflow），
     打開的時候盒蓋、小娃娃也點得到（等於點盒子）。
   - 迷你娃娃：用 js/spin.js 同一張 24 格的旋轉圖（img/spin/*.webp，一格 15 度），不另外畫、不用平面的 rotate。
     能選的是有旋轉圖的七隻（薯餅、蛋黃哥、皮蛋、貓咪老師、龍龍、火腿、鴨比），而且要家裡有那一隻。選哪一隻記在 S.album.mbox.f。
     旋轉圖是 3D 模型固定鏡頭算的，七隻的轉軸都在格子正中間，腳底的高低是透視本來就會變的，不用一格一格對齊；
     每一隻只要一個「轉軸踩在地上的點」（MB_FIG 的 ay）和一個量大小用的數字（m），放到轉台中間、縮成差不多的高度。
     一圈 7 秒（一格 292 毫秒）；兩張圖疊著，下一格淡進來（一格的六成時間），轉起來比較順、不會一格一格跳。
     轉台上的小星星跟著同一個角度繞（前面往右走）。
   - 只有「打開、正在放歌、這一間看得到、畫面在前景」才轉；停一下、蓋上、換到別的頁、切到別的分頁都停，計時器整個關掉。
     「減少動態效果」或「家具的小動畫」關掉：小娃娃面向前面不轉、發條不轉；「減少動態效果」連盒蓋都直接打開、合上。
   - 點盒子：盒蓋慢慢掀開（0.9 秒）→ 小娃娃從轉台上冒出來 → 下面跳出音樂盒的面板（不是 #sheet，開著的時候娃娃照樣會自己走、會過來聽）。
     面板：播放／停一下、上一首、下一首、曲目、音量、換小娃娃、蓋上蓋子。蓋上蓋子：歌慢慢變小聲、小娃娃停下來縮回去、盒蓋合上，圍過來的娃娃散開。
     面板會擋到盒子的話改放到上面。
   - 放歌時盒子裡亮一點暖黃色的光、發條慢慢轉、偶爾冒一個淡金色的音符。
   - 一年到頭都能放（1203-98 以前收市就不唱歌）：拿到音樂盒就有十首聖誕歌，市集收了照樣放。
     曲目分組（MB_SETS），之後加日常的歌、別的節日的歌，加一組、寫什麼時候拿到（has）就好，面板會自己分段。
   - 市集期間第一次進遊戲送一個、直接擺在客廳（跟 1203-95 一樣，S.season 記 'xphono'、'xphono-put'）。
   - 娃娃靠過來聽：照舊（放歌時這一間醒著、站著的娃娃圍成半圈輕輕搖），盒子變寬了，站的位置往外一點。停一下也算沒在放，會散開。
   - 拍照：打開的盒蓋和小娃娃在家具的框外面，照片另外畫（phSnapAll 包一層）。
   - 開著蓋子只在記憶體，重新打開遊戲是關著的（跟原本「音樂盒那首不記」一樣）。 */
const PH_ID = 'phono', PH_KEY = 'xphono';
const PH_GOT = '送你一個旋轉音樂盒，放在客廳了';
const PH_PUT = 'xphono-put';   // 1203-95：已經自動擺過客廳一次（新送的、舊存檔補擺的都記），之後玩家收回去就不再擺
// 曲目：每一首屬於一組（set），那一組拿到了才能放。1203-97 的十首是使用者自己做的木頭音樂盒錄音（頭尾淡入淡出）。
// 一首 1～3 MB，十首約 23 MB：只在點了那一首才載入（js/music.js 換 src），不預先抓
const MB_SETS = [
  {k: 'xmas', nm: '聖誕歌', has: () => !!FURN_OWN[PH_ID]},   // 拿到音樂盒就有，市集收了也能放
];
const PH_SONGS = [
  {k: 'white', src: 'audio/mbox_white_christmas.m4a', nm: '白色聖誕節', set: 'xmas'},
  {k: 'jingle', src: 'audio/mbox_jingle_bells.m4a', nm: '鈴兒響叮噹', set: 'xmas'},
  {k: 'rudolph', src: 'audio/mbox_rudolph.m4a', nm: '紅鼻子馴鹿', set: 'xmas'},
  {k: 'wonder', src: 'audio/mbox_winter_wonderland.m4a', nm: '冬季仙境', set: 'xmas'},
  {k: 'joy', src: 'audio/mbox_joy_to_the_world.m4a', nm: '普世歡騰', set: 'xmas'},
  {k: 'merry', src: 'audio/mbox_merry_little_christmas.m4a', nm: '祝你有個快樂的聖誕節', set: 'xmas'},
  {k: 'time', src: 'audio/mbox_christmas_time_is_here.m4a', nm: '聖誕時光到了', set: 'xmas'},
  {k: 'tree', src: 'audio/mbox_christmas_tree.m4a', nm: '聖誕樹', set: 'xmas'},
  {k: 'santa', src: 'audio/mbox_santa_claus.m4a', nm: '聖誕老人進城來', set: 'xmas'},
  {k: 'angels', src: 'audio/mbox_angels_on_high.m4a', nm: '天使歌唱在高天', set: 'xmas'}];
const mbSetHas = k => { const s = MB_SETS.find(x => x.k === k); try { return !!s && s.has(); } catch (e) { return false; } };
const mbSongs = () => PH_SONGS.filter(m => mbSetHas(m.set));
const phSeason = () => typeof xmOn === 'function' && xmOn();
const phNow = () => { const s = typeof music !== 'undefined' && music.boxNow ? music.boxNow() : null; return s && PH_SONGS.some(m => m.src === s) ? s : null; };
const mbPaused = () => !!(typeof music !== 'undefined' && music.boxPaused && music.boxPaused());
const mbPlaying = () => !!phNow() && !mbPaused() && !(typeof music !== 'undefined' && music.isOn && !music.isOn());   // 封面把音樂關掉了也算沒在放

/* ---------- 存檔：S.album.mbox = {f: 盒子裡的小娃娃, s: 上次放的那一首}（album 本來就上雲端，不用改規則） ---------- */
// 有旋轉圖的七隻。ay：轉軸踩在地上的點（一格 384 像素裡的 y，各格最低點減 3），m：量大小用的（最高的那一格、最寬的那一格×0.8，取大的）
// 數字是用 img/spin/*.webp 量出來的（每一格不透明的範圍），換旋轉圖的話要重量
const MB_FIG = {
  sloth: {ay: 313, m: 271}, egg: {ay: 339, m: 340}, dog: {ay: 290, m: 282}, nyanko: {ay: 351, m: 355},
  dino: {ay: 295, m: 292}, piggy: {ay: 298, m: 275}, platy: {ay: 251, m: 258}};   // 鴨比又長又矮，正面看太小：照最寬那一格算的 287 放大到 258
const mbFigList = () => DOLLS.filter(d => MB_FIG[d] && typeof SPIN !== 'undefined' && SPIN[d] && (DOLL_N[d] || 0) > 0);
function mbData(){
  const a = S.album; let m = a.mbox;
  if (!m || typeof m !== 'object' || Array.isArray(m)) m = a.mbox = {};
  return m;
}
// 現在盒子裡是哪一隻：選過的那隻還在家就用牠，不然薯餅，再不然有旋轉圖的第一隻
function mbFig(){
  const L = mbFigList(), f = mbData().f;
  return L.includes(f) ? f : L.includes('sloth') ? 'sloth' : (L[0] || 'sloth');
}

/* ---------- 樣子 ---------- */
// 盒子的尺寸（viewBox 的單位）。從前面往下看 19 度左右：S = sin、K = cos（跟桌子、彈簧床的橢圓扁的程度差不多）。
// 盒身 x 12～72、深 27、高 3～22（底下 0～3 是腳；1203-103 從 19 加高到 22，矮矮胖胖一點，跟參考圖的木盒比例接近），盒蓋厚 6、比盒身左右前面各多出一點；鉸鏈在盒身後面上緣。
const MB = {W: 84, H: 40, Y0: 38, S: .33, K: .944, D: 27, hb: 22, lt: 6, lx0: 11, lx1: 73, dl: 27.8, open: 104};
const mbY = (y, z) => MB.Y0 - y * MB.K + z * MB.S;          // 立體的高度 y、前後 z（0 是正面，往後是負的）→ 畫面上的 y
const MB_HY = mbY(MB.hb, -MB.D);                              // 鉸鏈在畫面上的 y
const MB_CX = 42, MB_TR = 12.5, MB_TY = mbY(MB.hb + 3.6, -MB.D / 2), MB_TRY = MB_TR * MB.S;   // 轉台：中心、半徑、上面的中心、上面的橢圓扁成多少
const MB_FH = 28;          // 小娃娃大概多高（同一個單位）
const MB_UP = 25;          // 打開時盒蓋、小娃娃比框高出多少（拍照用；1203-103 盒子加高 3，跟著加 3）
const MB_N = 24, MB_STEP = 292, MB_FADE = 175;   // 24 格、一格 292 毫秒（一圈 7 秒）、下一格淡進來的時間
const mbHex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mbMix = (a, b, t) => { const x = mbHex(a), y = mbHex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
// 顏色：1203-103 照使用者 12/13 給的參考圖重新配色——深一點的暖咖啡木頭（正面 #9A6440、上面 #B47F58、下緣和腳更深）、
// 奶油色面板（#F8EAD2，邊 #E6C99A）、鵝黃的星星（#F6D77A）、咖啡色的小圓鈕。往色票（js/paper.js）靠一點，天色換了跟著變。
// gold／goldD／goldL 這三個名字留著（盒蓋裡的紙雕、轉台的小星星、市集的大音樂盒都用），現在是星星的鵝黃、深一點的焦糖、淡鵝黃。
// 1203-99～102 的第一版是奶油原木色＋霧金（使用者給的參考色 #EDCFAC、#AA7F5C、#D8BA7D），使用者 12/13 看了覺得不好看，要跟參考圖一樣的畫風
function mbTone(){
  const P = window.PAPER && typeof PAPER.tone === 'function' ? PAPER.tone() : null;
  const C = P && P.paper ? P : {paper: '#fbf6ea', ink: '#23264a', wood: '#8a5a45', wood2: '#623f30', sun: '#ffd36e', leaf: '#4c9a78', rug: '#b9bde0', sky: '#a9c8ea', a1: '#ff8a66'};
  const body = mbMix('#9a6440', C.wood, .2), top = mbMix('#b47f58', C.wood, .14), edge = mbMix('#7a4b31', C.wood2, .2);
  const gold = mbMix('#f6d77a', C.sun, .22), pine = mbMix('#8ea28b', C.leaf, .14);
  const sky = mbMix('#4a5884', C.rug, .18), snow = mbMix('#ffffff', C.paper, .4), panel = mbMix('#f8ead2', C.paper, .3);
  return {C, ink: C.ink, body, top, inLid: mbMix(body, edge, .3), edge, edgeD: mbMix(edge, C.ink, .2), foot: mbMix('#6e4129', C.wood2, .25),
    gold, goldD: mbMix('#d49a55', C.wood, .12), goldL: mbMix('#fbeab0', C.paper, .3), pine, pineL: mbMix(pine, snow, .3), pineD: mbMix(pine, C.ink, .2),
    panel, panelB: mbMix('#e6c99a', C.paper, .1), knob: mbMix('#76472c', C.wood2, .25), cream: mbMix('#ecd6ae', C.paper, .25),
    panelL: mbMix('#fdf6e8', C.paper, .3),
    inner: mbMix('#e3a08b', C.a1, .14), innerD: mbMix('#e3a08b', edge, .3),   // 盒子裡面：玫瑰色的絨布（參考圖的珊瑚色禮物盒那個顏色，淡一點） sky, skyL: mbMix(sky, snow, .16),
    snow, snowF: mbMix(snow, sky, .26), warm: mbMix('#ffd98a', C.sun, .3), moon: mbMix('#fff1bf', C.sun, .2), wood: mbMix(edge, C.wood2, .3),
    note: C.dark ? mbMix('#f4e6c8', C.paper, .3) : mbMix('#d49a55', C.wood, .12)};   // 冒出來的音符：晚上奶油色、白天焦糖色（白天的牆是淺的）
}
// 小工具：f 是「給顏色、回傳形狀」；L 先畫一塊往下錯開的影子再畫本體（跟 js/paper.js 一樣）。k：這一面被壓扁了多少，影子在這一面上要拉長多少才跟別的一樣
const mbR = (x, y, w, h, rx = 0, ry) => c => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"${ry !== undefined ? ` ry="${ry}"` : ''} fill="${c}"/>`;
const mbP = d => c => `<path d="${d}" fill="${c}"/>`;
const mbE = (cx, cy, rx, ry) => c => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const mbC = (cx, cy, r) => c => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`;
const mbBoth = (...fs) => c => fs.map(f => f(c)).join('');
const mbStar = (cx, cy, R, r) => mbP('M' + Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return (cx + q * Math.cos(a)).toFixed(2) + ' ' + (cy + q * Math.sin(a)).toFixed(2); }).join('L') + 'z');
const mbSpark = (cx, cy, r) => mbP(`M${cx} ${cy - r}Q${cx + r * .22} ${cy - r * .22} ${cx + r} ${cy}Q${cx + r * .22} ${cy + r * .22} ${cx} ${cy + r}Q${cx - r * .22} ${cy + r * .22} ${cx - r} ${cy}Q${cx - r * .22} ${cy - r * .22} ${cx} ${cy - r}z`);
function mbKit(T){
  const sh = (f, d = 1, k = 1) => `<g opacity="${(.17 + .05 * d).toFixed(2)}" transform="translate(0 ${(1.15 * d * k).toFixed(2)})">${f(T.ink)}</g>`;
  return {sh, L: (f, col, d = 1, k = 1) => sh(f, d, k) + f(col)};
}
// 松樹：三層三角形（底的中心 cx、底 by、高 h）
const mbPine = (cx, by, h) => mbP([[1, .45, .28], [.72, .16, .38], [.45, 0, .48]].map(([a, b, w]) => `M${cx} ${(by - h * a).toFixed(2)}L${(cx + h * w).toFixed(2)} ${(by - h * b).toFixed(2)}H${(cx - h * w).toFixed(2)}z`).join(''));
// 雪花（六條線）
const mbFlake = (cx, cy, r, c, w = .5) => `<g stroke="${c}" stroke-width="${w}" stroke-linecap="round">${[0, 60, 120].map(a => { const t = a * Math.PI / 180, dx = Math.sin(t) * r, dy = Math.cos(t) * r; return `<path d="M${(cx - dx).toFixed(2)} ${(cy - dy).toFixed(2)}L${(cx + dx).toFixed(2)} ${(cy + dy).toFixed(2)}"/>`; }).join('')}</g>`;

/* 盒蓋的三面：照角度 th（0 關著～104 打開）算出每一面在畫面上的樣子。每一面都在自己的座標裡畫好，這裡只給一個 matrix：
   左右不變，上下壓扁、搬到該在的高度。背對我們的那一面不畫（null）。
   - 上面：自己的 y 從鉸鏈 0 到前緣 dl；正面：y 0 是上緣、lt 是下緣；裡面（紙雕）：y 0 是前緣（打開時在最上面）、dl 是鉸鏈 */
function mbLid(th){
  const t = th * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), S = MB.S, K = MB.K, Dl = MB.dl, Lt = MB.lt;
  const bt = S * c - K * s, ct = MB_HY - K * Lt * c - S * Lt * s;
  const bf = K * c + S * s, cf = MB_HY - K * Dl * s + S * Dl * c - Lt * bf;
  const m = (b, f) => `matrix(1 0 0 ${b.toFixed(4)} 0 ${f.toFixed(3)})`;
  return {top: bt > .004 ? m(bt, ct) : null, fr: bf > .004 ? m(bf, cf) : null, inn: bt < -.004 ? m(-bt, MB_HY + Dl * bt) : null};
}
// 盒蓋：三面各自一組（mb-fin 裡面、mb-ftop 上面、mb-ffr 正面），動畫時只換 transform
function mbLidSVG(T, th){
  const {sh, L} = mbKit(T), lt = mbLid(th), x0 = MB.lx0, w = MB.lx1 - MB.lx0, Dl = MB.dl;
  // 裡面：木框裡一張星空，前面一層一層：遠的雪坡、小松樹、亮著窗的小木屋、近的雪坡、大松樹（都在框裡，不用裁）
  // 紙雕是照 25 高的框畫的，盒子改淺以後框剩 22：整張往上下壓一點（.88）
  const inner = L(mbR(x0, 0, w, Dl, 3), T.inLid, .8) + '<g transform="translate(0 .36) scale(1 .88)">'
    + mbR(14.5, 3, 55, 25, 1.8)(T.sky)
    + `<path d="M14.5 3h55v1.6H16.1V28h-1.6z" fill="${T.ink}" opacity=".26"/>`
    + [[20, 7.2, .55], [27.5, 11, .45], [36, 5.8, .5], [47, 8.6, .4], [54.5, 5.6, .5], [66, 12.2, .45], [40.5, 12.4, .35], [24, 4.8, .35]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${T.snow}" opacity=".9"/>`).join('')
    + L(mbStar(31, 8, 1.7, .75), T.goldL, .3)
    + L(mbC(61, 9, 3.3), T.moon, .4) + mbC(62.6, 7.9, 2.9)(T.sky)
    + L(mbP('M14.5 21.2Q23 16.6 33 19.6T53.5 18.4T69.5 19.4V28H14.5z'), T.snowF, .6)
    + L(mbBoth(mbPine(36.5, 19.8, 4.4), mbPine(50, 18.9, 3.8), mbPine(67, 19.6, 4.6)), T.pineL, .4)
    + L(mbR(21.6, 20.4, 8.6, 4.8, .5), T.wood, .5) + mbR(24.6, 21.5, 2.6, 2.2, .4)(T.warm) + mbR(28.4, 16.6, 1.4, 2.6)(T.wood)
    + L(mbP('M20.4 20.9L25.9 16.7L31.4 20.9z'), T.edgeD, .5) + mbP('M20 21.2L25.9 16.4L31.8 21.2L30.8 21.6L25.9 17.7L21 21.6z')(T.snow)
    + L(mbP('M14.5 25.4Q29 21.6 45 24.6T69.5 23.4V28H14.5z'), T.snow, .9)
    + L(mbBoth(mbPine(18.8, 26.6, 7.6), mbPine(64.6, 26.8, 8.8), mbPine(58.6, 26.2, 6)), T.pine, .8)
    + [[45, 15.8], [33.6, 14], [57, 14.6], [23.4, 13.2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".38" fill="${T.snow}"/>`).join('') + '</g>';
  // 上面：關著時壓扁成三分之一，影子、圓角在這一面要拉長三倍（k=3）才跟別的一樣；中間鑲一顆金星
  const mid = Dl / 2;
  const top = mbR(x0, 0, w, Dl, 4, 11)(T.top)
    + sh(mbR(16, 4, 52, Dl - 8, 3, 8), .5, 3) + mbR(16, 4, 52, Dl - 8, 3, 8)(T.body)
    // 1203-103：上面那顆壓扁的大星星拿掉（從前面看扁扁的不好看），換成三顆圓圓的鵝黃小釘（壓扁了還是圓的）
    + [[42, 2.2], [30, 1.5], [54, 1.5]].map(([x, r]) => sh(mbE(x, mid, r, r * 2.6), .3, 3) + mbE(x, mid, r, r * 2.6)(T.gold)).join('');
  // 正面：盒蓋的厚度，下緣一條深一點的縫；正中間的金扣往下垂，關著的時候扣在盒身的扣座上
  const fr = mbR(x0, 0, w, MB.lt, 2.4)(T.body) + mbR(x0 + 1, MB.lt - .7, w - 2, .7, .35)(T.edge)
    + L(mbR(40, 2.6, 4, 5.8, 1.2), T.cream, .5) + mbC(42, 6.6, .6)(T.knob);
  const g = (cls, tf, body) => `<g class="${cls}"${tf ? ` transform="${tf}"` : ' display="none"'}>${body}</g>`;
  return `<g class="mb-lid">${g('mb-fin', lt.inn, inner)}${g('mb-ftop', lt.top, top)}${g('mb-ffr', lt.fr, fr)}</g>`;
}
// 整個盒子（關著）。房間裡的開蓋、小娃娃、轉台的星星由下面的 mbApply／mbFig 接手
function mbSVG(){
  const T = mbTone(), {sh, L} = mbKit(T);
  const rimTop = mbY(MB.hb, 0), rimBack = mbY(MB.hb, -MB.D), inT = mbY(MB.hb, -MB.D + 2.5), inB = mbY(MB.hb, -2.5);
  const tSide = mbY(MB.hb, -MB.D / 2) + .5;
  const stars = Array.from({length: 5}, (_, i) => { const [x, y, k] = mbStarAt(i, 0); return `<g class="mb-s" style="transform:translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${k.toFixed(2)})">${mbSpark(0, 0, 1.25)(T.goldD)}</g>`; }).join('');
  return `<ellipse cx="42" cy="37.9" rx="31" ry="1.8" fill="${T.ink}" opacity=".1"/>`
    + L(mbR(16, 33.2, 7, 4.6, 2.2), T.foot, .5) + L(mbR(61, 33.2, 7, 4.6, 2.2), T.foot, .5)
    + '<g class="mb-lidb"></g>'
    // 盒身上緣和裡面（盒蓋打開才看得到）：割開的洞，上緣、左緣有一點厚度的影子
    + mbR(12, rimBack, 60, rimTop - rimBack, 3, 1.4)(T.top)
    + mbR(14.5, inT, 55, inB - inT, 1, .6)(T.inner)
    + `<path d="M14.5 ${inT.toFixed(2)}h55v1.5H15.9V${inB.toFixed(2)}h-1.4z" fill="${T.ink}" opacity=".18"/>`
    + `<g class="mb-glow"><ellipse cx="42" cy="${(inT + 3.4).toFixed(2)}" rx="24" ry="4.6" fill="${T.warm}" opacity=".45"/><ellipse cx="42" cy="${(inT + 3.6).toFixed(2)}" rx="15" ry="3.2" fill="${T.warm}" opacity=".55"/></g>`
    // 轉台：奶油色面板那個顏色的邊、奶油色的面，面上一圈淺一點；小娃娃的影子、跟著轉的小星星
    + sh(mbP(`M${MB_CX - MB_TR} ${MB_TY.toFixed(2)}V${tSide.toFixed(2)}A${MB_TR} ${MB_TRY.toFixed(2)} 0 0 0 ${MB_CX + MB_TR} ${tSide.toFixed(2)}V${MB_TY.toFixed(2)}z`), .6)
    + mbP(`M${MB_CX - MB_TR} ${MB_TY.toFixed(2)}V${tSide.toFixed(2)}A${MB_TR} ${MB_TRY.toFixed(2)} 0 0 0 ${MB_CX + MB_TR} ${tSide.toFixed(2)}V${MB_TY.toFixed(2)}z`)(T.panelB)
    + mbE(MB_CX, MB_TY, MB_TR, MB_TRY)(T.panel) + mbE(MB_CX, MB_TY, MB_TR - 2.2, MB_TRY - .72)(T.panelL)
    + `<ellipse class="mb-fsh" cx="${MB_CX}" cy="${(MB_TY + .3).toFixed(2)}" rx="6.4" ry="1.6" fill="${T.ink}" opacity="0"/>`
    + `<g class="mb-st">${stars}</g>`
    // 盒身前緣（蓋在轉台下面那一截上）、盒身正面
    + mbR(12, inB, 60, rimTop - inB + .2)(T.top)
    + sh(mbR(12, rimTop, 60, MB.Y0 - 2.8 - rimTop, 2.8), 1.3) + mbR(12, rimTop, 60, MB.Y0 - 2.8 - rimTop, 2.8)(T.body)
    + mbP('M12 32.4H72A2.8 2.8 0 0 1 69.2 35.2H14.8A2.8 2.8 0 0 1 12 32.4z')(T.edge)
    // 正面：奶油色的面板（淺焦糖色的邊），中間一顆鵝黃的星星、兩邊兩個咖啡色小圓鈕、星星右上一個小音符（參考圖的樣子）
    + L(mbR(17.5, 20.6, 49, 10.6, 3), T.panelB, .5) + mbR(18.6, 21.5, 46.8, 8.8, 2.4)(T.panel)
    + L(mbStar(42, 26, 3.3, 1.42), T.gold, .3)
    + mbC(24.6, 25.9, 1.4)(T.knob) + mbC(59.4, 25.9, 1.4)(T.knob)
    + `<g transform="translate(47.4 24.6) scale(.42)" fill="${T.goldD}"><ellipse rx="1.7" ry="1.25" transform="rotate(-22)"/><path d="M1.35-.4V-6.4Q3.4-5.6 4.2-3.9Q3.5-4.7 2.3-4.8V-.4z"/></g>`
    // 右邊的手搖把手：短短的軸、奶油色的柄、咖啡色的握把。放歌時繞著軸轉（從正面看是上下翻，css 的 mbKey；轉軸在這裡寫死）
    + L(mbR(71.4, 25, 3.8, 1.8, .7), T.knob, .3)
    + `<g class="mb-key" style="transform-box:view-box;transform-origin:74.6px 25.9px">${L(mbR(73.7, 17.6, 1.9, 9.2, .95), T.cream, .4)}${L(mbR(74.4, 16.2, 6.6, 2.7, 1.35), T.knob, .4)}</g>`
    + `<g class="mb-lidf">${mbLidSVG(T, 0)}</g>`;
}
// 轉台上第 i 顆星星在第 f 格時的位置和大小（前面往右走，跟娃娃轉的方向一樣；後面的小一點）
function mbStarAt(i, f){
  const a = (i * 72 + f * 15) * Math.PI / 180, cz = Math.cos(a);
  return [MB_CX + (MB_TR - 2.2) * Math.sin(a), MB_TY + (MB_TRY - .72) * cz, .62 + .38 * (cz + 1) / 2];
}

Object.assign(FURN, {
  phono: {room: 'living', season: 'xphono', name: '旋轉音樂盒', vb: [MB.W, MB.H], w: 26, svg: mbSVG}
});
if (typeof TRAY_SEASON !== 'undefined') TRAY_SEASON.xphono = '聖誕市集';
if (typeof SEASON_FURN !== 'undefined' && !SEASON_FURN.includes(PH_ID)) SEASON_FURN.push(PH_ID);
// 音樂盒（還有 js/xgame.js 的蓋章本）比 js/main.js 晚定義，開始時擺在房間的被當成不認得的東西收著：現在放回去（js/room.js）
if (typeof roomUnquarantine === 'function') try { roomUnquarantine(); } catch (e) { console.info('[xphono]', e); }
// 1203-99：盒子比留聲機寬（20 → 26），以前靠邊擺的往裡面挪一點，不超出房間（拖曳時的範圍跟 js/room.js 的 limits 一樣）
(function mbFit(){
  try {
    let n = 0;
    Object.keys(home).forEach(r => { const rm = home[r]; if (!rm || !Array.isArray(rm.items)) return;
      rm.items.forEach(it => {
        if (!it || it.kind !== 'furn' || it.id !== PH_ID) return;
        const w = FURN[PH_ID].w * depth(it.y), x0 = Math.max(4, w / 2 - 2), x1 = Math.min(96, 100 - w / 2 + 2);
        const x = Math.max(x0, Math.min(x1, it.x)); if (x !== it.x){ it.x = x; n++; }
      }); });
    if (n){ save(); if (typeof render === 'function') render(); }
  } catch (e) { console.info('[xphono] 位置沒挪', e); }
})();

/* ---------- 開市那天送一個，直接擺在客廳 ---------- */
// 1203-95（使用者：「我沒有收到音樂盒」——其實送到了，在收納架季節那一排，提示一閃就過）：
// 第一次送就擺在客廳窗戶左邊的地上（書櫃和電視中間，不擋門、不擋沙發）；那裡被擋住就找客廳空的地上。收納架照樣看得到、能收回去。
// 已經送過但每一間都沒擺的舊存檔：上線後第一次進來補擺一次（S.season 記 PH_PUT），之後玩家自己收回去就不再擺。去朋友家（VISIT）不動。
const PH_SPOTS = [[31, 66], [29, 68], [33, 64], [26, 72], [50, 92], [34, 94], [20, 90], [80, 90], [30, 82], [70, 82], [50, 80]];
function phHomeSpot(L){
  const box = (it) => { const [w] = sizeOf(it); return [it.x - w / 2, it.x + w / 2]; };
  for (const [x, y] of PH_SPOTS){
    const me = {kind: 'furn', id: PH_ID, x, y}, [a0, a1] = box(me);
    const hit = L.some(o => {
      if (o.sit) return false;
      if (o.kind === 'furn'){ const f = FURN[o.id]; if (!f || f.wall || f.floor) return false; }
      const [b0, b1] = o.kind === 'doll' ? [o.x - 5, o.x + 5] : box(o);
      return a0 < b1 - 1 && b0 < a1 - 1 && Math.abs(o.y - y) < (o.kind === 'doll' ? 6 : 9);
    });
    if (!hit) return [x, y];
  }
  return PH_SPOTS[0];
}
const phPlaced = () => RIDS.some(r => home[r] && home[r].items.some(i => i.kind === 'furn' && i.id === PH_ID));
function phPut(){
  const L = home.living && home.living.items; if (!L || L.length >= 300 || phPlaced()) return false;
  const [x, y] = phHomeSpot(L);
  const it = {uid: uid++, kind: 'furn', id: PH_ID, x, y, sit: null, seat: 0};
  L.push(it);
  if (typeof newFurnDel === 'function') newFurnDel(PH_ID);
  if (roomId === 'living' && typeof render === 'function') render();
  return true;
}
// 提示停久一點（平常的 toast 1.4 秒就收）：封面還開著就等封面收起來；停的這 4.5 秒裡別的提示（里程碑、季節）排在後面，一則一則接著出
// 玩家自己點了東西（真的手指、滑鼠、鍵盤）就不再擋：那是玩家做的事的回應，要馬上看到
let phHold = 0, phQ = [];
const phRawToast = toast;
toast = function(m){ if (Date.now() < phHold){ phQ.push(m); return; } return phRawToast.apply(this, arguments); };
['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, e => { if (e.isTrusted && phHold) phHold = 0; }, true));
function phToast(msg){
  const go = () => {
    const c = $('#cover'); if (c && !c.hidden){ setTimeout(go, 700); return; }
    phHold = Date.now() + 4500;
    phRawToast(msg); clearTimeout(toastT); toastT = setTimeout(() => $('#toast').classList.remove('on'), 4500);
    setTimeout(function next(){ if (Date.now() < phHold) return; const m = phQ.shift(); if (m === undefined) return; phRawToast(m); if (phQ.length) setTimeout(next, 1900); }, 4600);
  };
  go();
}
function phGrant(){
  try {
    if (VISIT || !phSeason() || !Array.isArray(S.season)) return;
    if (!S.season.includes(PH_KEY)){
      S.season.push(PH_KEY);
      const got = !FURN_OWN[PH_ID];
      if (got){ FURN_OWN[PH_ID] = 1; if (typeof newFurnAdd === 'function') newFurnAdd(PH_ID); }
      if (!S.season.includes(PH_PUT)){ phPut(); S.season.push(PH_PUT); }
      save();
      if (got){
        if (typeof renderTray === 'function') renderTray();
        phToast(PH_GOT);
      }
      return;
    }
    // 舊存檔：送過、沒擺過（1203-92～94 只放進收納架）
    if (!S.season.includes(PH_PUT) && FURN_OWN[PH_ID]){
      const put = phPut();
      S.season.push(PH_PUT);
      save();
      if (put){ if (typeof renderTray === 'function') renderTray(); phToast('旋轉音樂盒放在客廳了，點一下就會打開'); }
    }
  } catch (e) { console.info('[xphono] 這次沒送', e); }
}

/* ---------- 房間裡的音樂盒：盒蓋、小娃娃、轉台 ---------- */
// 全部只在記憶體：th 盒蓋現在幾度、open 要打開還是合上、up 小娃娃出來了沒、f 轉到第幾格、seq 每次開關加一（舊的動畫看到不一樣就停）
const mb = {th: 0, open: false, up: false, f: 0, seq: 0, raf: 0, d: ''};
const mbImg = {};   // 旋轉圖先載好（拍照也用）
const mbEls = () => (VISIT ? [] : [...room.querySelectorAll('.it:not(.doll)')].filter(el => { const it = items.find(i => String(i.uid) === el.dataset.u); return it && it.kind === 'furn' && it.id === PH_ID; }));
const mbHere = () => (typeof items !== 'undefined' && !VISIT ? items.find(i => i.kind === 'furn' && i.id === PH_ID) : null);
const mbCalm = () => REDUCE || (typeof fmvOn !== 'undefined' && !fmvOn);   // 不轉的時候：小娃娃面向前面
function mbLoad(d){
  if (!SPIN[d] || mbImg[d]) return;
  const im = new Image(); im.src = SPIN[d].src; mbImg[d] = im;
  if (typeof spinLoad === 'function') try { spinLoad(d); } catch (e) {}
}
// 這一格在旋轉圖上的位置（6×4 格）
const mbPos = f => `${(f % 6) * 20}% ${Math.floor(f / 6) * 100 / 3}%`;
function mbFigBox(d){
  const g = MB_FIG[d] || MB_FIG.sloth, s = MB_FH / g.m, cs = 384 * s;
  return {x: MB_CX - 192 * s, y: MB_TY - g.ay * s, s: cs};
}
// 小娃娃：兩張圖疊著（下一格淡進來）。換了娃娃就換圖、換位置
function mbFigMount(el, dd){   // dd：指定哪一隻（市集的大音樂盒用，js/xlife.js）；沒給就是家裡選的那隻
  const d = dd || mbFig();
  let fig = el.querySelector(':scope>.mb-fig');
  if (!fig){
    fig = document.createElement('span'); fig.className = 'mb-fig'; fig.setAttribute('aria-hidden', 'true');
    fig.innerHTML = '<i></i><i></i>';
    el.appendChild(fig);
    el._mbTop = 0;
  }
  if (fig.dataset.d !== d){
    fig.dataset.d = d; mbLoad(d);
    const b = mbFigBox(d);
    Object.assign(fig.style, {left: (b.x / MB.W * 100) + '%', top: (b.y / MB.H * 100) + '%', width: (b.s / MB.W * 100) + '%', height: (b.s / MB.H * 100) + '%'});
    fig.querySelectorAll('i').forEach(i => { i.style.backgroundImage = `url("${SPIN[d].src}")`; });
    mbFigSet(el, false, el._mbF);
  }
  return fig;
}
// 換到 mb.f 那一格：fade 是下一格淡進來，不然直接換
function mbFigSet(el, fade, ff){   // ff：指定第幾格（市集的大音樂盒自己轉，js/xlife.js）；沒給就是家裡的音樂盒現在那一格
  const L = el.querySelectorAll(':scope>.mb-fig>i'); if (L.length < 2) return;
  const f = ff !== undefined ? ff : mb.calm ? 0 : mb.f, top = el._mbTop || 0;
  if (!fade){
    L[top].style.transition = 'none'; L[top].style.backgroundPosition = mbPos(f); L[top].style.opacity = 1; L[top].style.zIndex = 2;
    L[1 - top].style.transition = 'none'; L[1 - top].style.opacity = 0; L[1 - top].style.zIndex = 1;
  } else {
    const nx = L[1 - top], old = L[top];
    nx.style.transition = 'none'; nx.style.backgroundPosition = mbPos(f); nx.style.opacity = 0; nx.style.zIndex = 2; old.style.zIndex = 1;
    void nx.offsetWidth;   // 先讓 0 生效，再淡進來
    nx.style.transition = `opacity ${MB_FADE}ms linear`; nx.style.opacity = 1;
    el._mbTop = 1 - top;
  }
  el.querySelectorAll('.mb-st>.mb-s').forEach((s, i) => {
    const [x, y, k] = mbStarAt(i, f);
    s.style.transition = fade ? `transform ${MB_STEP}ms linear` : 'none';
    s.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${k.toFixed(2)})`;
  });
}
// 盒蓋轉到 th 度：換三面的 transform；過了 90 度整個搬到盒身後面（不然會蓋在小娃娃前面）
function mbApply(el, th){
  const lid = el.querySelector('.mb-lid'); if (!lid) return;
  if (lid._th === th) return;   // 記在盒蓋那一組上：家具整個重畫（天色換了）就是新的一組，會重新套
  lid._th = th;
  const lt = mbLid(th);
  [['mb-fin', lt.inn], ['mb-ftop', lt.top], ['mb-ffr', lt.fr]].forEach(([c, tf]) => {
    const g = lid.querySelector('.' + c); if (!g) return;
    if (tf){ g.setAttribute('transform', tf); g.removeAttribute('display'); } else g.setAttribute('display', 'none');
  });
  const slot = el.querySelector(th >= 90 ? '.mb-lidb' : '.mb-lidf');
  if (slot && lid.parentNode !== slot) slot.appendChild(lid);
}
// 把房間裡每一個音樂盒畫成現在的樣子（換房間、重畫、天色換了家具重畫都會叫）
function mbPaint(){
  const play = mbPlaying(), els = mbEls();
  mb.calm = mbCalm();
  els.forEach(el => {
    if (!el.querySelector('.mb-lid')) return;
    mbApply(el, mb.th);
    if (mb.th > 0 || mb.up) mbFigMount(el);
    const fig = el.querySelector(':scope>.mb-fig'); if (fig && fig.dataset.f !== String(mb.calm ? 0 : mb.f)){ fig.dataset.f = mb.calm ? 0 : mb.f; mbFigSet(el, false); }
    el.classList.toggle('mb-open', mb.th > 0);
    el.classList.toggle('mb-up', mb.up);
    el.classList.toggle('mb-play', play && mb.up);
  });
  // 朋友家的音樂盒：一律關著
  if (VISIT) room.querySelectorAll('.it.mb-open,.it.mb-up').forEach(el => el.classList.remove('mb-open', 'mb-up', 'mb-play'));
  mbSpinKick(); mbNoteKick();
}
/* 盒蓋動畫：從現在的角度轉到 to，requestAnimationFrame 一格一格算（0.9 秒，慢慢開始、慢慢停）。中途反過來也是從現在的角度接著轉 */
function mbLidTo(to, done){
  cancelAnimationFrame(mb.raf); mb.raf = 0;
  const from = mb.th, me = mb.seq;
  const fin = () => { mb.th = to; mbEls().forEach(el => mbApply(el, to)); mbPaint(); if (done) done(); };
  if (REDUCE || from === to || !mbEls().length){ fin(); return; }
  const dur = 900 * Math.max(.35, Math.abs(to - from) / MB.open), t0 = performance.now();
  const ease = k => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const step = now => {
    if (me !== mb.seq) return;
    const k = Math.min(1, (now - t0) / dur);
    mb.th = from + (to - from) * ease(k);
    mbEls().forEach(el => { mbApply(el, mb.th); el.classList.toggle('mb-open', mb.th > 0); });
    if (k < 1) mb.raf = requestAnimationFrame(step); else { mb.raf = 0; fin(); }
  };
  mb.raf = requestAnimationFrame(step);
}
// 打開：盒蓋掀開 → 小娃娃冒出來
function mbOpenBox(){
  if (mb.open && mb.th >= MB.open) return;
  mb.open = true; const me = ++mb.seq;
  mbLoad(mbFig());
  mbLidTo(MB.open, () => { if (me !== mb.seq) return; mb.up = true; mb.f = 0; mbPaint(); });
}
// 蓋上：歌慢慢變小聲停掉、小娃娃縮回去、盒蓋合上；圍過來的娃娃散開（phSync）
function mbCloseBox(quiet){
  mbPanelHide();
  mb.open = false; const me = ++mb.seq;
  if (typeof music !== 'undefined' && music.boxStop && phNow()) music.boxStop({fade: !quiet});
  mb.up = false; mbPaint(); phSync();
  setTimeout(() => { if (me === mb.seq) mbLidTo(0); }, REDUCE || quiet ? 0 : 420);
}

/* ---------- 轉：只有打開、放歌、這一間有、畫面在前景才跑，其他時候計時器整個停掉 ---------- */
let mbSpinT = 0;
const mbSpinOn = () => mb.up && !mb.calm && mbPlaying() && !document.hidden && mbEls().length > 0;
function mbSpinKick(){
  if (!mbSpinOn()){ clearTimeout(mbSpinT); mbSpinT = 0; return; }
  if (!mbSpinT) mbSpinT = setTimeout(mbSpinTick, MB_STEP);
}
function mbSpinTick(){
  mbSpinT = 0;
  if (!mbSpinOn()) return;
  mb.f = (mb.f + 1) % MB_N;
  mbEls().forEach(el => { const fig = el.querySelector(':scope>.mb-fig'); if (!fig) return; fig.dataset.f = mb.f; mbFigSet(el, true); });
  mbSpinT = setTimeout(mbSpinTick, MB_STEP);
}
document.addEventListener('visibilitychange', () => { mbSpinKick(); mbNoteKick(); });
// 偶爾冒一個淡金色的音符（放歌時，一次一個，3.5～6.5 秒一個）
let mbNoteT = 0;
const MB_NOTE = c => `<svg viewBox="-1 -6 8 10"><g fill="${c}"><rect x="1.1" y="-4.2" width="1" height="6.6" rx=".4"/><rect x="4.4" y="-5.2" width="1" height="6.4" rx=".4"/><path d="M1.1-4.2l4.3-1.3v1.8l-4.3 1.3z"/><ellipse cx="1" cy="2.4" rx="1.5" ry="1.1"/><ellipse cx="4.3" cy="1.3" rx="1.5" ry="1.1"/></g></svg>`;
function mbNoteKick(){
  const on = mb.up && mbPlaying() && !document.hidden && mbEls().length > 0;
  if (!on){ clearTimeout(mbNoteT); mbNoteT = 0; return; }
  if (mbNoteT) return;
  mbNoteT = setTimeout(() => {
    mbNoteT = 0;
    if (!(mb.up && mbPlaying() && !document.hidden)) return;
    mbEls().forEach(el => {
      if (el.querySelector('.mb-note')) return;
      const n = document.createElement('span'); n.className = 'mb-note' + (Math.random() < .5 ? ' r' : ''); n.setAttribute('aria-hidden', 'true');
      n.innerHTML = MB_NOTE(mbTone().note);
      el.appendChild(n); setTimeout(() => n.remove(), 2800);
    });
    mbNoteKick();
  }, 3500 + Math.random() * 3000);
}

/* ---------- 音樂盒的面板：放在畫面下面（擋到盒子就放上面）。不用 #sheet，開著的時候娃娃照樣會走、會過來聽 ---------- */
const MB_IC = {
  prev: '<svg viewBox="0 0 24 24"><rect x="4.5" y="5.5" width="3" height="13" rx="1.3" fill="currentColor"/><path d="M19 6.4v11.2a1 1 0 0 1-1.55.84L9.6 13.1a1.3 1.3 0 0 1 0-2.2l7.85-5.34A1 1 0 0 1 19 6.4z" fill="currentColor"/></svg>',
  next: '<svg viewBox="0 0 24 24"><rect x="16.5" y="5.5" width="3" height="13" rx="1.3" fill="currentColor"/><path d="M5 6.4v11.2a1 1 0 0 0 1.55.84l7.85-5.34a1.3 1.3 0 0 0 0-2.2L6.55 5.56A1 1 0 0 0 5 6.4z" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l10.8-6.8a1 1 0 0 0 0-1.72L9.5 4.34A1 1 0 0 0 8 5.2z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" rx="1.6" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.6" fill="currentColor"/></svg>',
  // 1203-104 循環：兩支箭頭繞一圈；單曲循環中間多一個「1」
  rep: '<svg viewBox="0 0 24 24"><path d="M4.6 12.4v-2.2A3.2 3.2 0 0 1 7.8 7h8.6M19.4 11.6v2.2a3.2 3.2 0 0 1-3.2 3.2H7.6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><path d="M15.4 3.9l4 3.1-4 3.1zM8.6 13.9l-4 3.1 4 3.1z" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/></svg>',
  rep1: '<svg viewBox="0 0 24 24"><path d="M4.6 12.4v-2.2A3.2 3.2 0 0 1 7.8 7h8.6M19.4 11.6v2.2a3.2 3.2 0 0 1-3.2 3.2H7.6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><path d="M15.4 3.9l4 3.1-4 3.1zM8.6 13.9l-4 3.1 4 3.1z" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/><path d="M11 10.6l1.5-1v5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  vol: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z" fill="currentColor"/><path d="M15.4 9.2a4 4 0 0 1 0 5.6M17.8 6.8a7.4 7.4 0 0 1 0 10.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
};
const mbSheet = (() => {
  const s = document.createElement('div'); s.className = 'sheet mb-sheet'; s.id = 'mbSheet'; s.hidden = true;
  s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', '旋轉音樂盒');
  $('#screen').appendChild(s);
  return s;
})();
// 1203-104 循環：'one' 單曲循環（同一首一直重複，預設、原本的樣子）、'all' 全部循環（放完接下一首，最後一首接回第一首）。記在 S.album.mbox.r
const MB_REP = {one: '單曲循環', all: '全部循環'};
const mbRep = () => (mbData().r === 'all' ? 'all' : 'one');
const mbRepSet = () => { try { if (typeof music !== 'undefined' && music.boxRepeat) music.boxRepeat(mbRep()); } catch (e) {} };
function mbPanelHTML(){
  const now = phNow(), m0 = PH_SONGS.find(m => m.src === now), play = mbPlaying(), d = mbFig(), figs = mbFigList(), r = mbRep();
  const st = m0 ? `${play ? '正在放' : '停一下'}・${MB_REP[r]}` : '選一首歌，小娃娃就會開始轉';
  const sets = MB_SETS.filter(x => mbSetHas(x.k)), multi = sets.length > 1;
  const songs = sets.map(set => `${multi ? `<small class="mb-set">${set.nm}</small>` : ''}${PH_SONGS.filter(m => m.set === set.k).map(m => `<button type="button" class="ng-chip${now === m.src ? ' on' : ''}" data-mbs="${m.k}" aria-pressed="${now === m.src}">${now === m.src && play ? '♪ ' : ''}${m.nm}</button>`).join('')}`).join('');
  const vol = typeof music !== 'undefined' && music.volOk
    ? `<label class="mb-vol">${MB_IC.vol}<input type="range" min="0" max="100" step="5" value="${Math.round((music.boxVol ? music.boxVol() : .5) * 100)}" aria-label="音量"></label>`
    : '<p class="mb-vnote">iPhone 請用手機旁邊的音量鍵調大小聲</p>';
  return `${X}<div class="hd"><span>旋轉音樂盒</span><button type="button" class="btn sm mb-shut" data-mb="close">蓋上蓋子</button></div><div class="mb-box">
    <div class="mb-ctl" role="group" aria-label="播放">
      <button type="button" class="mb-b" data-mb="prev" aria-label="上一首">${MB_IC.prev}</button>
      <button type="button" class="mb-b big" data-mb="play" aria-label="${play ? '停一下' : '播放'}">${play ? MB_IC.pause : MB_IC.play}</button>
      <button type="button" class="mb-b" data-mb="next" aria-label="下一首">${MB_IC.next}</button>
      <button type="button" class="mb-b rep${r === 'all' ? ' all' : ''}" data-mb="rep" aria-label="${MB_REP[r]}（按一下換成${MB_REP[r === 'all' ? 'one' : 'all']}）" title="${MB_REP[r]}">${r === 'all' ? MB_IC.rep : MB_IC.rep1}</button>
      <div class="mb-nt" aria-live="polite"><b>${m0 ? m0.nm : '還沒選歌'}</b><small>${st}</small></div>
    </div>
    ${vol}
    <div class="mb-songs" role="group" aria-label="曲目">${songs}</div>
    <div class="mb-figs" role="group" aria-label="盒子裡的小娃娃"><small class="mb-fl">盒子裡的<br>小娃娃</small>${figs.map(k => `<button type="button" class="mb-fg${k === d ? ' on' : ''}" data-mbf="${k}" aria-pressed="${k === d}" aria-label="${DOLL_NAME[k]}"><img src="${SPR[k]}" alt=""><small>${DOLL_NAME[k]}</small></button>`).join('')}</div>
  </div>`;
}
function mbPanel(){
  const sc = mbSheet.querySelector('.mb-songs'), sl = sc ? sc.scrollLeft : 0, fg = mbSheet.querySelector('.mb-figs'), fl = fg ? fg.scrollLeft : 0;
  mbSheet.innerHTML = mbPanelHTML();
  const sc2 = mbSheet.querySelector('.mb-songs'), fg2 = mbSheet.querySelector('.mb-figs');
  if (sc2) sc2.scrollLeft = sl; if (fg2) fg2.scrollLeft = fl;
  const was = mbSheet.hidden;
  mbSheet.hidden = false;
  if (was){ mbPlace(); const y = mbSheet.querySelector('.mb-songs .on'); if (y && y.scrollIntoView) try { y.scrollIntoView({block: 'nearest', inline: 'nearest'}); } catch (e) {} }
}
// 放下面會擋到盒子（連打開的盒蓋和小娃娃）就放上面；兩邊都擋到就挑擋得少的那邊
function mbPlace(){
  const el = mbEls()[0];
  mbSheet.classList.add('mb-bot'); mbSheet.classList.remove('mb-topd');
  if (!el) return;
  const r = el.getBoundingClientRect(), top = r.top - r.height * (MB_UP / MB.H), bot = r.bottom;
  const over = () => { const p = mbSheet.getBoundingClientRect(); return Math.max(0, Math.min(bot, p.bottom) - Math.max(top, p.top)); };
  const a = over();
  if (!a) return;
  mbSheet.classList.remove('mb-bot'); mbSheet.classList.add('mb-topd');
  if (over() > a){ mbSheet.classList.add('mb-bot'); mbSheet.classList.remove('mb-topd'); }
}
function mbPanelHide(){ mbSheet.hidden = true; }
function mbTap(){
  if (typeof music === 'undefined' || !music.boxPlay) return;
  mbRepSet(); mbOpenBox(); mbPanel(); mbPaint();
}
function mbPlaySong(m){
  if (!m) return;
  mbData().s = m.k; save(); mbRepSet();
  if (phNow() === m.src && mbPaused()) music.boxResume(); else if (phNow() !== m.src) music.boxPlay(m.src);
  if (!mb.open) mbOpenBox();
}
function mbStep(dir){
  const L = mbSongs(); if (!L.length) return;
  const i = L.findIndex(m => m.src === phNow());
  mbPlaySong(L[i < 0 ? (dir > 0 ? 0 : L.length - 1) : (i + dir + L.length) % L.length]);
}
mbSheet.addEventListener('click', e => {
  if (e.target.closest('.x')){ mbPanelHide(); return; }
  const b = e.target.closest('[data-mb],[data-mbs],[data-mbf]'); if (!b || typeof music === 'undefined') return;
  if (b.dataset.mbs) mbPlaySong(mbSongs().find(m => m.k === b.dataset.mbs));
  else if (b.dataset.mbf){
    if (!mbFigList().includes(b.dataset.mbf)) return;
    mbData().f = b.dataset.mbf; save(); mbLoad(b.dataset.mbf);
  } else {
    const k = b.dataset.mb;
    if (k === 'close'){ mbCloseBox(); return; }
    if (k === 'prev') mbStep(-1);
    else if (k === 'next') mbStep(1);
    else if (k === 'rep'){
      const n = mbRep() === 'all' ? 'one' : 'all';
      if (n === 'all') mbData().r = 'all'; else delete mbData().r;
      save(); mbRepSet();
      toast(n === 'all' ? '全部循環：一首放完接下一首' : '單曲循環：同一首一直重複');
    }
    else if (k === 'play'){
      if (mbPlaying()) music.boxPause();
      else if (phNow()) music.boxResume();
      else { const L = mbSongs(); mbPlaySong(L.find(m => m.k === mbData().s) || L[0]); }
    }
  }
  phSync(); mbPaint(); if (!mbSheet.hidden) mbPanel();
});
// 全部循環：一首放完（js/music.js 的 onBoxEnd）就換下一首，跟按「下一首」一樣（換房間、面板收著也照樣接）
if (typeof music !== 'undefined' && music.onBoxEnd){
  music.onBoxEnd(() => { mbStep(1); try { phSync(); } catch (e) {} mbPaint(); if (!mbSheet.hidden) mbPanel(); });
  mbRepSet();
}
mbSheet.addEventListener('input', e => {
  const r = e.target.closest('.mb-vol input'); if (!r || typeof music === 'undefined' || !music.setBoxVol) return;
  music.setBoxVol(r.value / 100);
});
// 別的面板打開了、離開房間那一頁、去朋友家、這一間沒有音樂盒了：面板先收起來（音樂照放）
new MutationObserver(() => { if (!$('#sheet').hidden) mbPanelHide(); }).observe($('#sheet'), {attributes: true, attributeFilter: ['hidden']});
function mbPanelCheck(){
  if (mbSheet.hidden) return;
  const away = VISIT || (typeof page !== 'undefined' && page !== 'room') || !$('#cover').hidden || (typeof yardOn !== 'undefined' && yardOn) || !mbHere();
  if (away) mbPanelHide();
}
{ const prev = typeof onFurnTap === 'function' ? onFurnTap : null;
  onFurnTap = function(it){
    if (it && it.id === PH_ID && !VISIT){ mbTap(it); return true; }
    return prev ? prev(it) : false;
  }; }

/* ---------- 放歌的樣子：娃娃靠過去聽（1203-100 每一隻有自己的樣子；改版需求 2.6） ----------
   放歌時娃娃照舊會走過來，但每一隻聽歌的樣子不一樣。只用晃、跳、歪頭、轉頭看、打瞌睡的 z，不拉伸、不扭曲娃娃的圖：
   薯餅 慢慢左右晃、蛋黃哥 待在旁邊不動，過一陣子常常打瞌睡、皮蛋 歪著頭看轉圈的小娃娃、貓咪老師 轉過去盯著音樂盒，偶爾往前湊、
   龍龍 開心地晃，偶爾換個位置、彈跳豬 跟著音樂輕輕跳、史努比 旁邊有空座位就坐著安靜聽，沒有就站著不動、
   火腿 旁邊有空座位就去坐著休息，沒有就待著、鴨比 左右搖擺。
   有 3D 旋轉圖的轉過去看音樂盒；彈跳豬、史努比左右翻面朝著音樂盒。
   不是每次都全部圍過來：每次放歌，每一隻照個性抽一次要不要來（PH_HOW 的 join），沒來的過 40～80 秒再抽一次（機會減半），還是不來就這一首不來了。
   來了待一陣子（stay 秒）就自己走開（這一首不再來）；偶爾說一句、偶爾兩隻講兩句；蛋黃哥、薯餅這種待久了可能打瞌睡（點一下就醒）。
   沒在放的時候：很少的機會有一隻自己走到音樂盒旁邊說「今天想聽歌」，等一下沒人放就走開（整間 20～35 分鐘最多一次）。
   都只在記憶體（js/roam.js 的 RS），不存檔；裝置開了「減少動態效果」的話娃娃不移動（跟平常一樣）。 */
let phSess = 0, phWas = false, phPairT = 0, phWishT = Date.now() + 5 * 60000;
const phOn = () => !VISIT && mbPlaying();
const phHere = mbHere;
const phEl = it => (it.guest ? elFor(it) : room.querySelector(`.it[data-u="${it.uid}"]`));
const phPick = a => a[Math.floor(Math.random() * a.length)];
// 圍成半圈的位置：音樂盒左右兩邊、斜前、斜後，正前面留給玩家看（九隻才排到正前面外圈）；角度 0 是右邊、90 是前面；x、y 跟家具一樣是地板上的百分比
// 1203-99：盒子比留聲機寬，站遠一點（23 → 26）
const PH_SLOT = [[180, 1], [0, 1], [156, 1], [24, 1], [206, 1], [-26, 1], [166, 1.6], [14, 1.6], [90, 1.75]];
function phSpot(f, k){
  const [a, r] = PH_SLOT[k % PH_SLOT.length], t = a * Math.PI / 180;
  return [Math.max(8, Math.min(92, f.x + Math.cos(t) * 26 * r)), Math.max(60, Math.min(94, f.y + Math.sin(t) * 9 * r + 1))];
}
// 每一隻聽歌的樣子：r 搖法（css 的 data-phr）、join 會不會來、stay 待幾秒、doze 待久了打瞌睡的機會、seat 先找旁邊的座位坐、wander 偶爾換位置
const PH_HOW = {
  sloth:   {r: 'slow', join: .8, stay: [90, 180], doze: .35},
  egg:     {r: 'still', join: .55, stay: [120, 240], doze: .85},
  dog:     {r: 'tilt', join: .9, stay: [40, 90]},
  nyanko:  {r: 'stare', join: .7, stay: [60, 120]},
  dino:    {r: 'bob', join: .85, stay: [40, 80], wander: .3},
  moodeng: {r: 'bounce', join: .75, stay: [40, 90]},
  snoopy:  {r: 'still', join: .65, stay: [80, 160], seat: 1, doze: .15},
  piggy:   {r: 'still', join: .6, stay: [70, 150], seat: 1, doze: .3},
  platy:   {r: 'waddle', join: .8, stay: [50, 110], doze: .1},
};
const PH_HOW0 = {r: '', join: .7, stay: [50, 110]};   // 沒寫到的（之後的新娃娃）：原本的輕輕搖
const phHow = it => PH_HOW[it.id] || PH_HOW0;
// 聽歌時偶爾說的一句（照每一隻的個性寫，使用者還沒看過）
const PH_SAY = {
  sloth: ['小小的我在轉圈耶', '這首聽了好想睡……'], egg: ['聽歌可以躺著聽吧', '好麻煩……不過好聽'], dog: ['牠怎麼一直轉？', '汪！我也想轉'],
  moodeng: ['跳！跳！', '再大聲一點！'], nyanko: ['哼，轉得還不錯', '盒子裡有吃的嗎'], dino: ['嘿嘿，跟著轉', '我也會轉圈喔'],
  snoopy: ['這首可以寫進小說', '噓，在聽'], piggy: ['發條是這樣轉的，我知道', '坐著聽最舒服'], platy: ['好像水的聲音', '我可以搖搖嗎'],
};
const PH_PAIR = [['這首好好聽', '嗯，再聽一遍'], ['你也來聽歌？', '對啊，這裡最舒服'], ['小娃娃轉好久喔', '不會暈嗎'], ['好安靜喔', '噓']];
const PH_WISH = '今天想聽歌';
function phLeave(it, st){
  st.ph = null; st.phK = null; st.phDoze = false;
  const el = phEl(it); if (el){ el.classList.remove('ph-sway', 'ph-doze'); delete el.dataset.phr; }
}
// 轉過去看音樂盒：3D 的轉（最多 75 度，看得到臉），沒有 3D 的左右翻面；--phd 是音樂盒在左邊（-1）還是右邊（1），歪頭、往前湊的方向
function phFace(it, f){
  const el = phEl(it); if (!el || !f) return;
  const [x, y] = roamPos(it);
  el.style.setProperty('--phd', f.x >= x ? 1 : -1);
  if (typeof spinFace === 'function') try { spinFace(el, it.id, f.x - x, f.y - y, {soft: true, rest: false}); } catch (e) {}
}
function phPose(it, st, f){
  const el = phEl(it); if (!el) return;
  el.classList.add('ph-sway');
  const r = phHow(it).r; if (r) el.dataset.phr = r; else delete el.dataset.phr;
  el.classList.toggle('ph-doze', !!st.phDoze);
  phFace(it, f);
}
// 到了：開始算待多久
function phArrive(it, st, f, how){
  st.phAt = Date.now(); st.phStay = rnd(how.stay[0], how.stay[1]) * 1000; st.phDoze = false;
  phPose(it, st, f);
}
// 不放歌了（停一下、蓋上蓋子）：搖的停下來，下一個動作是回家（js/roam.js 的 trips），照平常散開
function phScatter(){
  const now = Date.now();
  roamDolls().forEach(it => { const st = RS[it.uid]; if (!st || !st.ph || st.ph === 'wish' || st.ph === 'wishgo') return; phLeave(it, st); st.trips = st.tripMax || 3; st.next = now + rnd(.6, 3.5) * 1000; });
}
function phSync(){
  // 1203-97：音樂盒放的不是現在這幾首（舊版的〈平安夜〉〈聖母頌〉檔案拿掉了）：當作沒在放，換回主要音樂
  try { const b = typeof music !== 'undefined' && music.boxNow ? music.boxNow() : null; if (b && !PH_SONGS.some(m => m.src === b)) music.boxStop(); } catch (e) {}
  // 音樂盒收進收納架、哪一間都沒擺了：歌停掉、盒子當作關上
  if ((mb.open || phNow()) && !phPlaced() && !VISIT) mbCloseBox(true);
  const on = phOn();
  if (on && !phWas) phSess++;
  if (!on && phWas) phScatter();
  phWas = on;
}
const phNoteUp = el => {
  if (!el || el.querySelector('.ph-pop')) return;
  const n = document.createElement('span'); n.className = 'ph-pop'; n.setAttribute('aria-hidden', 'true');
  n.innerHTML = MB_NOTE(Math.random() < .5 ? '#c9a45e' : '#e8a04a');
  el.appendChild(n); setTimeout(() => n.remove(), 2200);
};
const phSlotFree = (it, f) => {
  const used = new Set(roamDolls().filter(o => o !== it && RS[o.uid] && RS[o.uid].phK !== null && RS[o.uid].phK !== undefined).map(o => RS[o.uid].phK));
  let k = 0; while (used.has(k) && k < PH_SLOT.length * 2) k++;
  return k;
};
// 跳到音樂盒旁邊第 k 個位置；mode 到了以後變成什麼（'at' 聽歌、'wish' 想聽歌）
function phGo(it, st, f, k, mode, done){
  const [x, y] = phSpot(f, k), me = phSess;
  st.ph = mode === 'wish' ? 'wishgo' : 'go'; st.phK = k; st.trips = 0;
  roamFree = true;
  try { roamHopTo(it, x, y, () => {
    const ok = mode === 'wish' ? st.ph === 'wishgo' && !phOn() : st.ph === 'go' && phSess === me && phOn();
    if (ok){ st.ph = mode; if (done) done(); } else phLeave(it, st);
  }); }
  finally { roamFree = false; }
  if (!st.busy && (st.ph === 'go' || st.ph === 'wishgo')) phLeave(it, st);   // 沒跳成（客人還沒畫出來）
}
// 在旁邊聽的時候每一輪做什麼：待夠了走開、打瞌睡、龍龍換位置、說一句、兩隻講兩句、冒音符
function phStayAct(it, st, f, canMove){
  const how = phHow(it), el = phEl(it), now = Date.now();
  if (now > st.phAt + st.phStay){ phLeave(it, st); st.phNo = phSess; st.trips = st.tripMax || 3; return false; }   // 聽夠了：交給平常的動作（下一步回家）
  phPose(it, st, f);
  if (st.phDoze) return true;
  if (how.doze && now > st.phAt + 25000 && Math.random() < how.doze * .25){ st.phDoze = true; phPose(it, st, f); return true; }
  if (how.wander && st.ph === 'at' && canMove && Math.random() < how.wander * .4){
    const k = phSlotFree(it, f); if (k !== st.phK && k < PH_SLOT.length){ phGo(it, st, f, k, 'at', () => phPose(it, st, f)); return true; }
  }
  const r = Math.random();
  if (r < .08 && PH_SAY[it.id]) roamSay(it, phPick(PH_SAY[it.id]));
  else if (r < .14 && now > phPairT){
    const o = roamDolls().find(x => x !== it && RS[x.uid] && (RS[x.uid].ph === 'at' || RS[x.uid].ph === 'seat') && !RS[x.uid].phDoze && !RS[x.uid].busy);
    if (o){
      phPairT = now + rnd(60, 120) * 1000;
      const L = phPick(PH_PAIR);
      if (typeof spinFacePal === 'function') try { spinFacePal(it, o); } catch (e) {}
      roamSay(it, L[0]);
      setTimeout(() => { const so = RS[o.uid]; if (so && (so.ph === 'at' || so.ph === 'seat') && phOn()) roamSay(o, L[1]); }, 2000);
    }
  } else if (r < .45) phNoteUp(el);
  return true;
}
// 沒在放的時候：很少的機會走到音樂盒旁邊說「今天想聽歌」
function phWishAct(it, st, canMove, f){
  const now = Date.now();
  if (!f || REDUCE || it.guest || !canMove || st.busy || now < phWishT) return false;
  if (it.sit || st.sit !== null) return false;
  if (typeof duoT !== 'undefined' && duoT && (duoT.a === it || duoT.b === it)) return false;
  if (typeof skitOn !== 'undefined' && skitOn) return false;
  if (Math.random() > .012) return false;
  phWishT = now + rnd(20, 35) * 60000;
  phGo(it, st, f, phSlotFree(it, f), 'wish', () => { st.phUntil = Date.now() + rnd(18, 30) * 1000; phFace(it, f); roamSay(it, PH_WISH); });
  return true;
}
// 這一隻現在要不要去音樂盒旁邊：回 true 就是這一輪由這裡決定（js/roam.js 的 roamAct 前面接一層）
function phAct(it, st, canMove){
  const f = phHere(), now = Date.now();
  if (!phOn()){
    if (st.ph === 'wishgo' && st.busy) return true;
    if (st.ph === 'wish' && f && now < st.phUntil){ phFace(it, f); return true; }   // 想聽歌：在旁邊等一下
    if (st.ph){ const w = st.ph === 'wish'; phLeave(it, st); if (w) st.trips = st.tripMax || 3; }
    return phWishAct(it, st, canMove, f);
  }
  if (!f || REDUCE) return false;
  if (st.ph === 'wish' || st.ph === 'wishgo'){   // 說想聽歌的那一隻，剛好有人放了：就留下來聽
    if (st.ph === 'wishgo' && st.busy) return true;
    st.ph = 'at'; st.phOk = phSess; phArrive(it, st, f, phHow(it)); return true;
  }
  if (st.phNo === phSess) return false;                        // 這一首被拖走了、聽夠了、不想來：待在原地
  if (st.ph === 'seatgo'){                                     // 火腿、史努比：走去旁邊的座位
    if (st.busy) return true;
    if (st.sit !== null){ st.ph = 'seat'; phArrive(it, st, f, phHow(it)); return true; }
    st.ph = null;
  }
  if (st.ph === 'seat'){ if (st.sit !== null) return phStayAct(it, st, f, canMove); phLeave(it, st); }
  if (it.sit || st.sit !== null) return false;                  // 本來就坐在家具上的不動
  if (typeof duoT !== 'undefined' && duoT && (duoT.a === it || duoT.b === it)) return false;   // js/duo.js 正在塞的那兩隻
  if (typeof skitOn !== 'undefined' && skitOn) return false;
  if (st.ph === 'at'){
    // 還在音樂盒旁邊才算（被叫回家、音樂盒被搬走了，就重新排）
    const [px, py] = roamPos(it), [sx, sy] = phSpot(f, st.phK || 0);
    if (Math.hypot(px - sx, py - sy) < 3) return phStayAct(it, st, f, canMove);
    phLeave(it, st);
  }
  if (st.ph === 'go'){ if (st.busy) return true; phLeave(it, st); }   // 半路被打斷：重新排
  // 要不要來：每次放歌抽一次；沒來的過一陣子再抽一次（機會減半），還是不來就這一首不來了
  if (st.phOk !== phSess){
    if (st.phRoll !== phSess){ st.phRoll = phSess; st.phTry = 0; st.phRetry = 0; }
    if (now < st.phRetry) return false;
    const how = phHow(it), p = how.join * (st.phTry ? .5 : 1);
    st.phTry++;
    if (Math.random() >= p){ if (st.phTry >= 2) st.phNo = phSess; else st.phRetry = now + rnd(40, 80) * 1000; return false; }
    st.phOk = phSess;
  }
  if (!canMove) return true;                                    // 同時在跳的滿了：等一下再過去，先不做別的
  const how = phHow(it);
  if (how.seat){
    const near = roamSeats(it, s => s.id !== PH_ID && !FURN[s.id].own && Math.abs(s.x - f.x) < 32 && Math.abs(s.y - f.y) < 18)
      .sort((a, b) => Math.hypot(a[0].x - f.x, a[0].y - f.y) - Math.hypot(b[0].x - f.x, b[0].y - f.y));
    if (near.length){ st.ph = 'seatgo'; st.phK = null; st.trips = 0; roamSitOn(it, near[0][0], near[0][1]); if (!st.busy) st.ph = null; else return true; }
  }
  phGo(it, st, f, phSlotFree(it, f), 'at', () => phArrive(it, st, f, how));
  return true;
}
{ const prev = roamAct; roamAct = function(it, st, canMove){
    try { if (phAct(it, st, canMove)) return; } catch (e) { console.info('[xphono] 娃娃這次沒過去', e); }
    return prev.apply(this, arguments);
  }; }
// 放歌的時候被玩家拖走：待在放下的地方，這次不再過去
roamDropped.push(it => { const st = RS[it.uid]; if (phOn() && st){ st.phNo = phSess; phLeave(it, st); } else if (st && st.ph) phLeave(it, st); });
// 點打瞌睡的那一隻：醒過來（照平常說一句話）
room.addEventListener('pointerdown', e => {
  const el = e.target.closest && e.target.closest('.doll.ph-doze'); if (!el) return;
  el.classList.remove('ph-doze');
  const it = roamDolls().find(i => phEl(i) === el), st = it && RS[it.uid]; if (st) st.phDoze = false;
}, true);
// 房間重畫（換房間、擺家具）：音樂盒照現在的樣子畫回去；聽歌的那幾隻照記憶體裡的樣子畫回去
{ const prev = render; render = function(){ const r = prev.apply(this, arguments); try { mbPaint(); mbPanelCheck(); const f = phHere(); roamDolls().forEach(it => { const st = RS[it.uid], el = phEl(it); if (!el) return; if (st && f && ['at', 'seat', 'wish'].includes(st.ph)) phPose(it, st, f); else { el.classList.remove('ph-sway', 'ph-doze'); delete el.dataset.phr; } }); } catch (e) {} return r; }; }
// 天色換了，js/paper.js 會把家具整個重畫（盒蓋回到關著的樣子、小娃娃不見）：畫完再補回去
if (typeof paintRoom === 'function'){ const prev = paintRoom; paintRoom = function(){ const r = prev.apply(this, arguments); try { mbPaint(); } catch (e) {} return r; }; }

/* ---------- 拍照：打開的盒蓋和小娃娃在家具的框外面，照片照按下快門那一刻另外畫 ---------- */
if (typeof phSnapAll === 'function'){ const prev = phSnapAll; phSnapAll = function(R){
  const L = prev(R);
  try {
    if (!(mb.th > 0)) return L;
    L.forEach(o => {
      if (!o || !o.svg || o.name !== PH_ID) return;
      const host = o.svg.closest('.it'); if (!host) return;
      const c = o.svg.cloneNode(true);
      c.setAttribute('viewBox', `0 ${-MB_UP} ${MB.W} ${MB.H + MB_UP}`);
      const d = (host.querySelector(':scope>.mb-fig') || {dataset: {}}).dataset.d, im = d && mbImg[d];
      if (mb.up && im && im.complete && im.naturalWidth){
        const f = mb.calm ? 0 : mb.f, cw = im.naturalWidth / 6, chh = im.naturalHeight / 4, cv = document.createElement('canvas');
        cv.width = cv.height = 256;
        cv.getContext('2d').drawImage(im, (f % 6) * cw, Math.floor(f / 6) * chh, cw, chh, 0, 0, 256, 256);
        const b = mbFigBox(d), ns = 'http://www.w3.org/2000/svg', g = document.createElementNS(ns, 'image');
        g.setAttribute('x', b.x.toFixed(2)); g.setAttribute('y', b.y.toFixed(2)); g.setAttribute('width', b.s.toFixed(2)); g.setAttribute('height', b.s.toFixed(2));
        g.setAttribute('preserveAspectRatio', 'none'); g.setAttribute('href', cv.toDataURL('image/png'));
        c.appendChild(g);
      }
      const k = o.b.h / MB.H;
      o.b = {x: o.b.x, y: o.b.y - MB_UP * k, w: o.b.w, h: o.b.h + MB_UP * k}; o.svg = c;
    });
  } catch (e) { console.info('[xphono] 拍照時音樂盒照關著的樣子畫', e); }
  return L;
}; }

setInterval(() => { phSync(); phGrant(); mbPaint(); mbPanelCheck(); }, 1000);
phGrant(); phSync(); mbPaint();
