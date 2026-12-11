/* ================= 街上的路人（1203-98，2026-12-11 使用者：「現在的街上太冷清了，你可以設計幾個路人娃娃嗎，要先給我看」） =================
   草圖：~/Desktop/GitHub收藏/薯餅小窩/聖誕小遊戲_1210/街上路人_草圖.py（使用者看過、改過兩次，回「可以，交給開發」）。
   下面每一隻的畫法是從草圖搬過來的（座標一樣：腳底中心 (0,0)，往上是負的；紙雕色塊、不描邊、往右下錯開的影子）。
   - 五隻：刺蝟郵差栗子、小白兔麻糬、小熊可可、北極熊雪球、小狐狸楓。市集期間（js/xmas.js 的 xmOn）拿聖誕節的東西，平常換成平常的東西，台詞跟著換。
   - 只在店外面的街景（.stw-strip）走，店裡不出現；開市時市集那一段也會走過去。同時最多兩隻，從街的一頭走到另一頭（每秒 12 個 STW_W 單位），
     走完隔 4～12 秒隨機換一隻出來（同一隻不連續出現兩次）。往左走整隻左右翻。兩隻同時在街上的話一前一後差 2.4，前面那隻蓋住後面。
   - 走路整隻上下輕輕彈、左右微微晃；雪球拉的雪橇跟在後面不彈；可可杯子的煙一直飄。
   - 點一下：停下來、轉回正面（草圖畫的方向，不翻面），頭上冒一句台詞，2.5 秒後繼續走。
   - 「減少動態效果」或小窩的「家具的小動畫」關掉：不走，街上固定站兩隻，點了還是會說話。
   - 不在街上（進店裡、回小窩、切到別的分頁）就停，不在背景跑。不存檔，全部只在記憶體。去朋友家沒有街，看不到路人。
   - 晚上跟家具和店一樣變暗（stwC 的 dk）。下雨（.stw-rain）蓋在牠們前面。 */
const PP_INK = '#2a1d18';
const PP = [
  {id: 'chestnut', nm: '栗子', kind: '刺蝟郵差', say: ['今天的信好多，包包好重。', '今天也有你的信嗎？']},
  {id: 'mochi', nm: '麻糬', kind: '小白兔', say: ['麵包還是熱的喔。', '麵包店的菠蘿麵包最好吃。']},
  {id: 'cocoa', nm: '可可', kind: '小熊', say: ['呼……好燙，可是好好喝。', '冰淇淋要趕快吃完。']},
  {id: 'snowball', nm: '雪球', kind: '北極熊', say: ['禮物要趕快送到才行。', '這盆花要送給朋友。']},
  {id: 'maple', nm: '楓', kind: '小狐狸', say: ['這棵是我自己挑的。', '今天天氣真好。']},
];
const PP_S = .048;                  // 草圖約 250 高 → 街上約 12 單位（店員娃娃差不多高，比照片娃娃矮一點點）
const PP_VB = [-200, -275, 400, 290];   // 每一隻共用的取景（腳底在 (0,0)）
const PP_SPEED = 12, PP_LANE = [85.6, 88], PP_HOP = 1.5;

/* ---------- 畫法（從草圖搬過來，k 是顏色換算：晚上變暗） ---------- */
function ppDraw(id, xm, k){
  const f = v => +(+v).toFixed(2);
  const paper = (...els) => { const body = els.join(''); const sh = body.replace(/fill="#[0-9a-fA-F]{3,6}"/g, `fill="${PP_INK}"`).replace(/stroke="#[0-9a-fA-F]{3,6}"/g, `stroke="${PP_INK}"`); return `<g transform="translate(4 5)" opacity=".2">${sh}</g>${body}`; };
  const E = (cx, cy, rx, ry, c, rot) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${k(c)}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
  const C = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${k(c)}"/>`;
  const P = (d, c) => `<path d="${d}" fill="${k(c)}"/>`;
  const L = (d, c, w) => `<path d="${d}" fill="none" stroke="${k(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const R = (x, y, w, h, rx, c, rot) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${k(c)}"${rot ? ` transform="rotate(${rot} ${f(x + w / 2)} ${f(y + h / 2)})"` : ''}/>`;
  const eye = (x, y, s = 1) => E(x, y, f(6.5 * s), f(8.5 * s), '#1a1210') + C(f(x - 2 * s), f(y - 3 * s), f(2.6 * s), '#ffffff');
  const blush = (x, y) => E(x, y, 9, 5, '#f19a8e').replace('/>', ' opacity=".7"/>');
  const happy = (x, y) => L(`M${x - 7} ${y + 2}Q${x} ${y - 7} ${x + 7} ${y + 2}`, '#1a1210', 3.5);
  let s = '', drag = '';
  if (id === 'chestnut'){   // 刺蝟郵差：揹郵差包；市集期間包裡露出聖誕卡，平常是一般的信封
    const SK = '#7a5236', FACE = '#ecc9a2', DK = '#5a3a26';
    const spikes = (cx, cy, r0, r1, a0, a1, n) => { const pts = []; for (let i = 0; i <= n * 2; i++){ const a = (a0 + (a1 - a0) * i / (n * 2)) * Math.PI / 180, r = i % 2 ? r1 : r0; pts.push(`${f(cx + r * Math.cos(a))},${f(cy - r * Math.sin(a))}`); } pts.push(`${cx},${cy}`); return `<polygon points="${pts.join(' ')}" fill="${k(SK)}"/>`; };
    s = paper(E(-14, -6, 14, 9, DK), E(16, -6, 14, 9, DK));
    s += paper(spikes(-6, -60, 46, 64, 70, 250, 6)) + paper(E(2, -56, 42, 46, FACE)) + E(10, -50, 26, 32, '#f6dcbc');
    s += paper(spikes(-2, -128, 44, 66, 40, 220, 6)) + paper(C(6, -126, 44, FACE));
    s += paper(P('M30 -142Q62 -136 74 -124Q62 -110 30 -112Z', FACE)) + C(75, -124, 7, '#2a1a12');
    s += eye(14, -134) + eye(40, -132, .9) + blush(8, -114) + L('M46 -112q6 5 12 0', '#5a3524', 3);
    s += paper(C(-18, -160, 10, FACE)) + C(-18, -160, 5, '#d9a983');
    s += paper(P('M-24 -158Q4 -196 46 -164Z', '#3f6fb0'), E(44, -162, 22, 6, '#2f5590', -8)) + C(10, -172, 5.5, '#f2c14e');
    s += L('M-40 -64L-22 -100', '#6b4024', 7);
    s += paper(R(-62, -70, 48, 40, 8, '#a8703f'), P('M-62 -62q24 16 48 0v-6h-48z', '#8c5a30'));
    s += xm ? R(-54, -84, 28, 17, 2, '#ffffff', -12) + P('M-53 -82l13 8 13-11', '#e0564c')
      : R(-54, -84, 28, 17, 2, '#f3e6c8', -12) + L('M-52 -81l12 7 13-10', '#b89a6a', 1.6) + R(-33, -86, 6, 6, 1, '#7fb8e0', -12);
    s += C(-38, -52, 4, '#f2c14e') + paper(E(36, -54, 11, 15, FACE, -20));
    s = `<g transform="scale(1.25)">${s}</g>`;   // 草圖裡放大 1.25 倍，跟其他隻差不多高
  } else if (id === 'mochi'){   // 小白兔：紅圍巾往後飄，提麵包店紙袋；市集期間是法國麵包，平常是菠蘿麵包
    s = paper(E(-14, -6, 16, 9, '#efe7dd'), E(18, -6, 16, 9, '#efe7dd')) + paper(E(0, -64, 44, 52, '#fbf7f2'));
    s += paper(E(-18, -214, 14, 46, '#fbf7f2', -12), E(22, -206, 14, 44, '#fbf7f2', 28)) + E(-18, -210, 6, 32, '#f6b8c0', -12) + E(22, -203, 6, 30, '#f6b8c0', 28);
    s += paper(C(4, -142, 52, '#fbf7f2')) + eye(-8, -146) + eye(24, -146) + blush(-20, -124) + blush(38, -124);
    s += P('M6 -130l5 4 5-4z', '#ef8fa0') + L('M11 -126q-5 6-10 2M11 -126q5 6 10 2', '#a0605a', 2.4);
    s += paper(R(-40, -102, 88, 20, 10, '#d9443b'), P('M-30 -96C-60 -100 -70 -80 -96 -88L-92 -70C-70 -62 -52 -78 -26 -78Z', '#d9443b'));
    s += L('M-96 -86l-8 2M-94 -78l-9 1M-92 -71l-8 3', '#d9443b', 3) + L('M-24 -100v16M-8 -100v16M8 -100v16M24 -100v16', '#b83630', 2);
    s += xm ? paper(R(50, -128, 16, 56, 8, '#e0a45a', 14)) + L('M53 -118l8 4M51 -106l8 4M50 -94l8 4', '#b87a38', 2.5)
      : paper(E(61, -98, 21, 13, '#f0b850')) + L('M46 -104l10 8M54 -109l13 11M65 -109l11 9M48 -95l13-11M58 -93l14-13M70 -96l8-7', '#c98a2e', 1.8);
    s += paper(R(36, -96, 50, 56, 4, '#d8b27c')) + L('M46 -96q15-22 30 0', '#a8824e', 4) + R(42, -76, 38, 10, 2, '#c49a62');
    s += paper(E(42, -84, 12, 15, '#fbf7f2', 15));
  } else if (id === 'cocoa'){   // 小熊：市集期間戴綠色毛線帽、捧熱可可（煙一直飄）；平常不戴帽子、拿冰淇淋甜筒
    s = paper(E(-18, -6, 17, 10, '#7d5234'), E(18, -6, 17, 10, '#7d5234')) + paper(E(0, -70, 52, 58, '#9a6a45')) + E(4, -60, 32, 38, '#c99b72');
    s += paper(C(-36, -186, 17, '#9a6a45'), C(38, -188, 17, '#9a6a45')) + C(-36, -186, 8, '#c99b72') + C(38, -188, 8, '#c99b72');
    s += paper(E(0, -148, 56, 50, '#9a6a45'));
    s += E(10, -132, 25, 18, '#e3c39f') + E(14, -140, 9, 6, '#2a1a12') + L('M14 -134v6M8 -126q6 4 12 0', '#2a1a12', 2.6);
    s += eye(-12, -156) + eye(30, -156) + blush(-26, -136) + blush(44, -136);
    if (xm){
      s += paper(P('M-50 -168Q0 -230 52 -170Z', '#4f9a62'), R(-54, -176, 108, 16, 8, '#3e8050'), C(2, -212, 13, '#fbf7f2'));
      s += L('M-30 -172v-10M-14 -172v-12M2 -172v-12M18 -172v-12M34 -172v-10', '#367046', 2.5);
      s += `<g class="pp-steam">${L('M8 -120q-6-10 0-18q6-8 0-16M24 -122q-6-10 0-18q6-8 0-16', '#d8cdc4', 3.5)}</g>`;
      s += paper(R(0, -112, 36, 40, 7, '#ffffff'), R(0, -100, 36, 10, 0, '#d9443b')) + L('M36 -104q12 2 10 14q-2 8-10 6', '#ffffff', 5);
    } else {
      s += paper(P('M3 -100H33L18 -58Z', '#e0a85a')) + L('M8 -96l16 26M16 -100l12 20M28 -98l-14 24M20 -100l-10 16', '#b87a38', 1.8);
      s += paper(C(18, -108, 16, '#f6b6c8')) + P('M4 -104q4 8 8 2q4 7 8 0q5 7 9 0q4 6 4-2', '#f6b6c8') + C(12, -114, 2, '#ffffff') + C(22, -118, 1.6, '#ffe08a') + C(26, -108, 1.6, '#9be07a');
    }
    s += paper(E(-6, -88, 13, 15, '#9a6a45', 20), E(40, -84, 13, 15, '#9a6a45', -20));
  } else if (id === 'snowball'){   // 北極熊：淡藍色圍巾，拉紅色小雪橇（不彈）；市集期間雪橇上是大禮物，平常是一盆花
    const W1 = '#f7f4ee', W2 = '#e2e8ee';
    drag = L('M38 -92Q-30 -70 -96 -34', '#8a5a3a', 4);
    drag += paper(`<path d="M-182 -8H-86Q-70 -8 -70 -24" fill="none" stroke="${k('#c93e3e')}" stroke-width="7" stroke-linecap="round"/>`, R(-180, -34, 96, 14, 4, '#e0564c'));
    drag += L('M-166 -20v12M-100 -20v12', '#c93e3e', 6);
    if (xm){
      drag += paper(R(-166, -88, 66, 54, 6, '#4fa3a5')) + R(-140, -88, 14, 54, 0, '#f2c14e') + R(-166, -66, 66, 12, 0, '#f2c14e');
      drag += P('M-133 -90c-16-20-34-6-20 2zM-133 -90c16-20 34-6 20 2z', '#f2c14e');
    } else {
      drag += L('M-140 -66q-4-22-14-34M-130 -66q2-26 6-40M-122 -66q6-18 16-28', '#4f9a5c', 3.4);
      drag += E(-150, -84, 7, 4, '#5fae6a', -40) + E(-112, -80, 7, 4, '#5fae6a', 40);
      drag += C(-155, -102, 9, '#f19ab0') + C(-124, -108, 9, '#f2c14e') + C(-104, -96, 9, '#e0564c') + C(-155, -102, 3.4, '#fff4c2') + C(-124, -108, 3.4, '#fff4c2') + C(-104, -96, 3.4, '#fff4c2');
      drag += paper(R(-159, -70, 52, 9, 3, '#b5603c'), P('M-155 -62H-111L-118 -34H-148Z', '#c9714a'));
    }
    s = paper(E(-18, -6, 18, 10, W2), E(20, -6, 18, 10, W2)) + paper(E(0, -72, 54, 60, W1)) + E(10, -60, 32, 40, '#fffdf9');
    s += paper(C(-34, -184, 15, W1), C(34, -188, 15, W1)) + C(-34, -184, 7, W2) + C(34, -188, 7, W2) + paper(E(2, -148, 56, 50, W1));
    s += paper(E(40, -136, 28, 20, '#fffdf9')) + E(60, -142, 9, 7, '#2a1a12') + L('M58 -134q-6 8-14 4', '#5a4a44', 3);
    s += eye(-6, -158) + eye(24, -160) + blush(-20, -136) + blush(26, -128);
    s += paper(R(-44, -110, 90, 20, 10, '#7fb8e0'), P('M-30 -100C-48 -96 -54 -76 -50 -56L-34 -58C-36 -74 -30 -86 -18 -92Z', '#7fb8e0'));
    s += L('M-50 -56l-2 8M-42 -57v8M-35 -58l2 8', '#7fb8e0', 3) + L('M-26 -108v16M-8 -108v16M10 -108v16M28 -108v16', '#5f9cc8', 2);
    s += paper(E(40, -88, 13, 16, W1, -30));
  } else {   // 小狐狸：市集期間扶著一棵小聖誕樹，平常抱一束花
    if (xm){
      const tree = R(-6, -12, 12, 34, 2, '#7a5134') + P('M0 -92L-30 -46H-16L-38 -8H38L16 -46H30Z', '#3f8a4c') + P('M0 -92L-14 -46H0ZM0 -46L-20 -8H0Z', '#4f9a5c')
        + C(-12, -30, 4, '#e0564c') + C(14, -56, 4, '#f2c14e') + C(10, -20, 4, '#6fb8ff') + P('M0 -104l3.5 7 7.6 1.1-5.5 5.4 1.3 7.6-6.9-3.6-6.9 3.6 1.3-7.6-5.5-5.4 7.6-1.1z', '#f2c14e');
      s = `<g transform="translate(88 -31) rotate(4) scale(1.25)">${paper(tree)}</g>`;
    }
    s += paper(E(-82, -86, 34, 66, '#e07a3a', -48)) + E(-118, -122, 18, 22, '#fbf7f2', -48);
    s += paper(E(-14, -6, 14, 9, '#4a2a1c'), E(18, -6, 14, 9, '#4a2a1c')) + paper(R(-24, -40, 14, 34, 7, '#4a2a1c'), R(10, -40, 14, 34, 7, '#4a2a1c'));
    s += paper(E(0, -76, 42, 50, '#e07a3a')) + E(12, -80, 22, 30, '#fbf7f2');
    s += paper(P('M-30 -176L-40 -224L-2 -190Z', '#e07a3a'), P('M34 -184L42 -232L8 -196Z', '#e07a3a')) + P('M-28 -184L-34 -214L-10 -192Z', '#4a2a1c') + P('M30 -192L36 -222L14 -200Z', '#4a2a1c');
    s += paper(E(4, -150, 54, 46, '#e07a3a')) + P('M-10 -140Q20 -118 62 -146Q50 -110 20 -108Q-6 -110 -10 -140Z', '#fbf7f2') + C(62, -146, 7, '#2a1a12');
    s += happy(-4, -158) + happy(30, -160) + blush(-16, -134) + blush(46, -138) + L('M30 -122q6 5 12 0', '#5a3524', 3);
    if (!xm){
      s += L('M62 -66l-6-34M64 -66l8-38M66 -64l20-30', '#4f9a5c', 3) + E(52, -88, 7, 3.6, '#5fae6a', -60) + E(80, -86, 7, 3.6, '#5fae6a', 50);
      s += C(56, -104, 9, '#e0564c') + C(74, -108, 9, '#f2c14e') + C(88, -94, 9, '#f19ab0') + C(56, -104, 3.4, '#fff4c2') + C(74, -108, 3.4, '#fff4c2') + C(88, -94, 3.4, '#fff4c2');
      s += paper(P('M46 -88L82 -84L66 -50Z', '#f3e6c8')) + L('M56 -86l8 30', '#e0cfa8', 1.6);
    }
    s += paper(E(62, -62, 12, 15, '#e07a3a', -20));
  }
  return {body: s, drag};
}
const ppVB = () => PP_VB.join(' ');
// 一隻的樣子：拉的東西（不彈）在後面、身體在前面
function ppHTML(id, xm, c){
  const k = v => (c && c.dark ? c.dk(v) : v), d = ppDraw(id, xm, k);
  return `<span class="pp-in">${d.drag ? `<svg class="pp-drag" viewBox="${ppVB()}" aria-hidden="true"><g class="pp-hit">${d.drag}</g></svg>` : ''}<svg class="pp-body" viewBox="${ppVB()}" aria-hidden="true"><g class="pp-hit">${d.body}</g></svg></span>`;
}

/* ---------- 在街上走 ---------- */
const pp = {on: false, raf: 0, t0: 0, list: [], next: [0, 0], last: '', still: false, key: ''};
const ppStill = () => REDUCE || (typeof fmvOn !== 'undefined' && !fmvOn);
const ppStrip = () => $('#stw .stw-strip');
const ppVisible = () => typeof stwOpenNow === 'function' && stwOpenNow() && !stwIn && !VISIT && !document.hidden && !!ppStrip();
const ppXm = () => typeof xmOn === 'function' && xmOn();
const ppRnd = (a, b) => a + Math.random() * (b - a);
function ppEl(w){
  const o = PP.find(x => x.id === w.id), b = document.createElement('button');
  b.type = 'button'; b.className = 'stw-pp'; b.dataset.pp = w.id;
  b.setAttribute('aria-label', `${o.nm}，${o.kind}`);
  w.el = b; ppSkin(w);
  return b;
}
function ppSkin(w){
  const xm = ppXm(); w.xm = xm;
  w.el.innerHTML = ppHTML(w.id, xm, stwC());
  w.el.style.width = (PP_VB[2] * PP_S / STW_W * 100).toFixed(3) + '%';
  ppPlace(w);
}
// 放在街上：x、y 是腳底（STW_W 單位、街高的百分比）；左右用 transform（不動排版，比較順）
function ppPlace(w){
  const st = ppStrip(); if (!st || !w.el) return;
  const u = st.clientWidth / STW_W;
  w.el.style.top = (w.y + PP_VB[1] * PP_S).toFixed(2) + '%';
  w.el.style.zIndex = w.y > 86.8 ? 2 : 1;
  w.el.style.transform = `translate3d(${((w.x + PP_VB[0] * PP_S) * u).toFixed(1)}px,0,0)`;
  w.el.classList.toggle('l', w.dir < 0 && !w.stop);
  w.el.classList.toggle('walk', !pp.still && !w.stop);
}
function ppPick(){
  const busy = pp.list.map(w => w.id), ok = PP.filter(o => !busy.includes(o.id) && o.id !== pp.last);
  const o = ok[Math.floor(Math.random() * ok.length)] || PP.find(x => !busy.includes(x.id));
  if (o) pp.last = o.id;
  return o;
}
function ppSpawn(mid){
  const o = ppPick(); if (!o) return;
  const other = pp.list[0], lane = other ? (other.y === PP_LANE[0] ? 1 : 0) : Math.random() < .5 ? 0 : 1;
  const dir = Math.random() < .5 ? 1 : -1, edge = 14;
  const w = {id: o.id, dir, y: PP_LANE[lane], x: mid ? ppRnd(30, STW_W - 30) : dir > 0 ? -edge : STW_W + edge, stop: 0};
  pp.list.push(w);
  const st = ppStrip(); if (st) st.appendChild(ppEl(w));
}
function ppTick(now){
  pp.raf = 0;
  if (!pp.on) return;
  if (!ppVisible()){ ppStop(); return; }
  const dt = Math.min(.1, (now - (pp.t0 || now)) / 1000); pp.t0 = now;
  const ms = Date.now();
  for (let i = pp.list.length - 1; i >= 0; i--){
    const w = pp.list[i];
    if (w.stop && ms >= w.stop){ w.stop = 0; }
    if (!w.stop) w.x += w.dir * PP_SPEED * dt;
    if (w.x < -16 || w.x > STW_W + 16){
      if (w.el) w.el.remove();
      pp.list.splice(i, 1);
      const free = pp.next.findIndex(t => !t); pp.next[free < 0 ? 0 : free] = ms + ppRnd(4, 12) * 1000;
      continue;
    }
    ppPlace(w);
  }
  // 空出來的位置：時間到了換一隻出來（同時最多兩隻）
  pp.next = pp.next.map(t => { if (t && ms >= t && pp.list.length < 2){ ppSpawn(false); return 0; } return t; });
  pp.raf = requestAnimationFrame(ppTick);
}
// 減少動態、家具的小動畫關掉：固定站兩隻（日期當種子，同一天是同樣兩隻）
function ppStillSet(){
  pp.list.forEach(w => w.el && w.el.remove());
  const t = todayStr(); let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  const a = PP[h % PP.length], b = PP[(h + 2) % PP.length];
  pp.list = [{id: a.id, dir: 1, y: PP_LANE[0], x: 110, stop: 0}, {id: b.id, dir: 1, y: PP_LANE[1], x: 206, stop: 0}];
  const st = ppStrip(); pp.list.forEach(w => st && st.appendChild(ppEl(w)));
}
function ppStart(){
  if (!ppVisible()) return;
  const still = ppStill();
  if (still !== pp.still){ pp.list.forEach(w => w.el && w.el.remove()); pp.list = []; pp.next = [0, 0]; pp.still = still; }
  if (pp.still){ if (!pp.list.length) ppStillSet(); pp.on = false; return; }
  if (pp.on) return;
  pp.on = true; pp.t0 = 0;
  if (!pp.list.length && !pp.next.some(Boolean)){ ppSpawn(true); pp.next = [0, Date.now() + ppRnd(4, 12) * 1000]; }
  if (!pp.raf) pp.raf = requestAnimationFrame(ppTick);
}
function ppStop(){
  pp.on = false;
  if (pp.raf){ cancelAnimationFrame(pp.raf); pp.raf = 0; }
  // 停著的時候計時也停：回來再接著算（還沒出場的那一隻，剩下的時間照留）
  pp.pausedAt = pp.pausedAt || Date.now();
}
function ppSync(){
  if (ppVisible()){
    if (pp.pausedAt){ const d = Date.now() - pp.pausedAt; pp.next = pp.next.map(t => (t ? t + d : 0)); pp.list.forEach(w => { if (w.stop) w.stop += d; }); pp.pausedAt = 0; }
    ppStart();
  } else ppStop();
}
// 街重畫（天色變了、換季、市集開收）：把牠們放回新的街上，顏色和手上的東西跟著換
function ppRepaint(){
  const st = ppStrip(); if (!st) return;
  pp.list.forEach(w => { if (!w.el) ppEl(w); st.appendChild(w.el); ppSkin(w); });
}
let ppSayT = 0;
function ppTap(id){
  const w = pp.list.find(z => z.id === id), o = PP.find(z => z.id === id); if (!w || !o) return;
  const st = ppStrip(); if (!st) return;
  w.stop = Date.now() + 2500;
  ppPlace(w);
  st.querySelectorAll('.pp-say').forEach(z => z.remove());
  const b = document.createElement('span'); b.className = 'stw-say pp-say';
  b.textContent = o.say[w.xm ? 0 : 1];
  b.style.left = (w.x / STW_W * 100).toFixed(2) + '%';
  b.style.top = (w.y - 12.6 - (pp.still ? 0 : 0)).toFixed(2) + '%';
  st.appendChild(b);
  clearTimeout(ppSayT); ppSayT = setTimeout(() => { b.remove(); if (pp.still) ppPlace(w); }, 2500);
  if (pp.still) setTimeout(() => { w.stop = 0; ppPlace(w); }, 2500);
}

/* ---------- 接到街上 ---------- */
{ const prev = stwPaint; stwPaint = function(){ const r = prev.apply(this, arguments); try { ppRepaint(); ppSync(); } catch (e) { console.info('[stwpp]', e); } return r; }; }
['stwEnter', 'stwLeave', 'stwClose', 'streetOpen'].forEach(n => {
  const prev = window[n]; if (typeof prev !== 'function') return;
  window[n] = function(){ const r = prev.apply(this, arguments); try { ppSync(); } catch (e) {} return r; };
});
document.addEventListener('visibilitychange', () => { try { ppSync(); } catch (e) {} });
addEventListener('resize', () => { if (pp.list.length) pp.list.forEach(ppPlace); });
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.stw-pp'); if (!b || !b.closest('#stw')) return;
  e.stopPropagation(); ppTap(b.dataset.pp);
}, true);
