/* 夢獸劇情（五）：路中間放空的溫泉豚仙、柚子溫泉、挖到的兩個化石、毛線洞、蹺蹺板（2027-01-02）。
   地方和人站在哪裡寫在 map7.js。旗標：hog0 看過牠擋路、hogyz 拿到柚子、hogy 柚子放上去了、hogok 路通了、hogspa 牠自己去泡溫泉了（沒抓到）；fosg 化石拿了（1 石頭、2 陶片）、fosw 交給助手（第幾隻）、fosr 出去走過一圈、fosd 醒了。
   蹺蹺板（雲朵百貨 2 樓，通關後）：sw0 看過那張紙；sw_娃娃 跟牠一起贏過、sw8 八隻都蓋滿了。毛線洞：knit0 聽過阿嬤說；rl1～3 第幾間填平了；rlc 看到貓咪老師在「巡邏」；rlg 拿到小小圍巾。 */
(function(M){
'use strict';
const U = M.ui, F = k => M.F(k), G = () => M.G, W = M.W, ST = M.ST, K = M.K, {E, L, R, TR, FLUFF, DOTS, mix, O} = K;
const nm = m => m.nick || M.DEX[m.no].n;

Object.assign(M.OBJTX, {yuzut: '柚子樹。熟了的柚子會自己跳進溫泉裡。', pail: '木桶。裡面的水是熱的。', bamb: '竹籬笆。風吹過來，會輕輕地敲。'});

/* ================= 泡澡：畫面（in＝澡堂裡面，不然就是外面的溫泉） ================= */
const WAVE = (y, a, c, w) => L(`M-200 ${y}` + Array.from({length: 40}, (_, i) => `q10 ${i % 2 ? a : -a} 20 0`).join(''), c, w);
const spaSvg = inn => {
  const P0 = G().party.filter(m => m.hp > 0).concat(G().party)[0], nt = !inn && M.night(), dk = !inn && /dusk|dawn/.test(M.sky()), wa = nt ? '#5f9fb0' : inn ? '#9adcf5' : '#a6e3dd', wl = mix(wa, .45);
  const back = () => inn ? R(-200, -60, 800, 330, 0, '#e3f4fd', {s: 0, f: 1}) + Array.from({length: 21}, (_, i) => L(`M${-200 + i * 40} -60v330`, '#c4e2f2', 2)).join('') + Array.from({length: 9}, (_, i) => L(`M-200 ${-60 + i * 40}h800`, '#c4e2f2', 2)).join('') + R(40, 34, 320, 150, 8, '#a8d8f5', {s: 4, f: 1}) + FLUFF(96, 74, 17, '#fff', 8) + FLUFF(322, 62, 14, '#fff', 7) + K.P('M70 182q60 -14 92 -84q18 -30 36 -30t36 30q32 70 92 84z', '#7ea6d8', {s: 3.4, f: 1}) + K.P('M162 98q18 -30 36 -30t36 30q-9 12 -18 2q-9 12 -18 0q-9 12 -18 -1q-9 10 -18 -1z', '#fff', {s: 3, f: 1}) + L('M178 132q7 6 14 0M206 132q7 6 14 0', O, 3.4) + R(40, 34, 320, 150, 8, 'none', {s: 4, f: 1})
    : `<rect x="-200" y="-60" width="800" height="330" fill="${nt ? '#332f6b' : dk ? '#ffd9c2' : '#dcf1ee'}"/>` + (nt ? Array.from({length: 26}, (_, i) => `<circle cx="${(i * 97) % 720 - 160}" cy="${(i * 53) % 110 - 40}" r="${1.4 + i % 3 * .7}" fill="#fff3c0"/>`).join('') + E(318, 26, 22, 22, '#ffe9a0', {s: 0, f: 1}) : '') + Array.from({length: 38}, (_, i) => R(-200 + i * 21, 74 + (i % 3) * 7, 18, 190, 6, nt ? ['#6f7f6a', '#7c8d74'][i % 2] : ['#c9da80', '#d8e492'][i % 2], {s: 3, f: 1})).join('') + L('M-200 108h800M-200 170h800', O, 11) + L('M-200 108h800M-200 170h800', nt ? '#6d5870' : '#b5834c', 6);
  const rocks = () => [[-150, 40], [-78, 52], [-6, 44], [66, 38], [336, 40], [404, 50], [478, 44], [552, 50]].map(([x, r], i) => E(x, 246, r, r * .74, nt ? ['#77719a', '#847ea6'][i % 2] : ['#b9b2c6', '#c9c3d2'][i % 2], {s: 3.4}) + DOTS([[x - 7, 232], [x + 7, 232], [x - 7, 245], [x + 7, 245]], '#6a6280', 2.6)).join('');
  const yz = (x, y, r) => E(x, y, r, r * .9, '#ffd84a', {s: 3}) + L(`M${x - r * .5} ${y - r * .3}q${r * .3} ${-r * .4} ${r * .7} ${-r * .3}`, '#fff6c8', 2.8) + L(`M${x - r - 5} ${y + r * .62}q${r + 5} ${r * .7} ${(r + 5) * 2} 0`, '#ffffffcc', 2.6);
  const img = (src, x, y, w, c) => `<image class="${c}" href="${src.replace(/"/g, '&quot;')}" x="${x}" y="${y}" width="${w}" height="${w}" preserveAspectRatio="xMidYMax meet"/>`;
  // 閃亮的用轉好色的畫布（SVG 裡的圖不能靠 css 轉色，iPhone 不吃）
  let src = P0 && M.pic(P0.no, 0, P0.sh); const im = P0 && P0.sh && M.img(P0.no, 0, 1); if (im && im.c.toDataURL) try { src = im.c.toDataURL('image/webp', .9); } catch (e) {}
  return M.mkSvg(400, 400, () => back() + (inn ? '' : rocks()) + `<rect x="-200" y="258" width="800" height="260" fill="${wa}"/>` + WAVE(266, 5, wl, 5) + img(M.dollSrc(G().lead, 1), 92, 166, 148, 'd1') + (P0 ? img(src, 212, 170, 144, 'd2') : '')
    + `<path d="M-200 262q40 -9 80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0V520H-200z" fill="${wa}" opacity=".9"/>` + WAVE(284, 5, '#ffffffaa', 3.4) + WAVE(330, 6, '#ffffff66', 3.4) + (inn ? R(60, 306, 62, 20, 9, '#fff', {s: 3, f: 1}) + L('M74 316h34', '#ffb3c6', 4) : yz(64, 300, 17) + yz(338, 306, 20) + yz(196, 334, 15))
    + [[60, 250, 46], [160, 236, 60], [262, 244, 52], [344, 232, 44], [210, 262, 40]].map(([x, y, r], i) => `<ellipse class="st" style="animation-delay:${-i * 1.3}s" cx="${x}" cy="${y}" rx="${r * 1.5}" ry="${r * .9}" fill="url(#m-stm)" opacity=".8"/>`).join('') + '<radialGradient id="m-stm"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".55" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>', 1).replace('<svg ', '<svg class="m-spa" preserveAspectRatio="xMidYMid slice" aria-hidden="true" ');
};
const SOAK = ['水熱熱的。腳趾頭一根一根醒過來。', '頭上放一顆柚子。掉下來了。再放一次。……又掉下來了。', '數到一百就起來。……數到七十三的時候，忘記數到哪裡了。', '旁邊的人也在放空。沒有人說話。很舒服。', '煙慢慢飄上去，變成雲。', '手指皺皺的了。跟果乾一樣。', '閉上眼睛。水的聲音，好像有人在很遠的地方打呼。'];
/* 泡下去：全部回滿；一天一次感情變好、抱著的蛋也會快一點醒 */
ST.bathe = async (g, inn) => {
  const c = inn ? '#bfe6f7' : '#e6f7f3', first = !M.did('soak'), P = G().party; await U.fade(true, c, 420); M.sfx('splash'); U.stage(spaSvg(inn), 'spa'); M.bgm('rest'); await U.fade(false, c, 420); P.forEach(M.heal); M.sfx('heal'); await g.wait(500);
  await g.say(SOAK[(M.dayN() + (first ? 0 : 1 + (Math.random() * (SOAK.length - 1) | 0))) % SOAK.length]);
  if (first){ M.done('soak'); P.forEach(m => M.addFr(m, 8)); await g.say(P.length > 1 ? '大家靠在一起泡。好像又更熟了一點。' : `${nm(P[0])}靠過來一起泡。好像又更熟了一點。`); if (G().egg && G().egg.n > 1){ G().egg.n = Math.max(1, G().egg.n - 250); await g.say('抱著的蛋也一起泡。……裡面動了一下。'); } }
  U.hideBox(); await U.fade(true, c, 380); U.stage(null); W.music(); await U.fade(false, c, 380); await g.say('全身熱呼呼的。夢獸們的精神也全滿了！'); M.save(1);
};
ST.soak = async g => { if (await g.ask('熱熱的水，冒著白白的煙。要泡一下嗎？')) await ST.bathe(g); };

/* ================= 路中間的大夢獸 ================= */
const HOG = 31, hogFight = async (g, lv) => M.wild(HOG, lv, {legend: 1, bgm: 'legend', place: {k: 'field', th: 'mud', ph: M.sky()}, mk: {iv: ST.ivL(), it: 'crumb'}});
const open = async (g, r) => {
  g.set('hogok'); const e = g.E('hog'); if (r !== 'catch' && e){ await g.emote('hog', 'dots', 800); await g.say('溫泉豚仙打了一個好大的哈欠。'); M.sfx('cry:' + HOG); await g.say('慢慢站起來，往溫泉那邊走過去了。'); g.set('hogspa'); await U.fade(true, '#f4ead8', 380); W.refresh(); await U.fade(false, '#f4ead8', 380); } else W.refresh();
  await g.say('路通了。風吹過來，有柚子的味道。'); M.save(1);
};
ST.hog = async g => {
  const first = !F('hog0'); if (first) g.set('hog0');
  if (F('hogy')){ await g.say('溫泉豚仙頂著柚子，看著你。好像還想再玩一次。'); if (!await g.ask('要跟牠比一場嗎？')) return; M.sfx('cry:' + HOG); const r = await hogFight(g, 30); if (r === 'catch' || r === 'win') await open(g, r); else if (r !== 'lose') await g.say('牠又坐回去了。頭上的柚子還在。'); return; }
  if (!M.hasItem('yuzu')){
    if (first){ await g.say('一隻好大的夢獸，坐在路中間放空。背上的溫泉咕嚕咕嚕地冒泡。'); await g.say('推一下。……再用力推一下。'); await g.shake(300); await g.say('推不動。牠連眼睛都沒有眨。'); await g.emote('me', 'sweat', 700); return; }
    return g.say(['還在放空。眼睛看著很遠的地方。', '背上的溫泉冒著煙。水面空空的，好像少了什麼。', '在牠前面揮揮手。……沒有反應。'][(W.hogT = (W.hogT || 0) + 1) % 3]);
  }
  if (!await g.ask('溫泉豚仙還在放空。要把【柚子】放到牠背上的溫泉裡嗎？')) return; M.addItem('yuzu', -1); M.sfx('splash'); await g.say('咚。柚子浮起來了。轉了一圈。'); await g.wait(500); await g.emote('hog', 'dots', 900); await g.say('……'); await g.say('牠的鼻子動了一下。又動了一下。'); M.bgm(null); await g.emote('hog', '!', 800); g.set('hogy'); M.sfx('cry:' + HOG); await g.shake(420); await g.say('溫泉豚仙回過神來了！牠想活動一下！');
  const r = await hogFight(g, 30); if (r === 'catch' || r === 'win') await open(g, r); else if (r !== 'lose') await g.say('牠又坐回去了。這次有看你一眼。');
};
ST.hogFan = async g => {
  const o = {who: 'bather'}, N = '想泡澡的人', s = t => g.say(t, N, o); if (F('hogok')) return s(F('hogspa') ? '牠現在泡在裡面，水都滿出來了。……沒關係，很溫暖。' : '終於可以泡了！……我的毛巾放在哪裡？喔，在頭上。');
  if (F('hogy')) return s('牠醒了！醒了但是沒有要走的意思！'); if (M.hasItem('yuzu')) return s('柚子！就是這個味道！快，放進牠背上的溫泉！');
  g.set('hog0'); await s('前面就是溫泉。我毛巾都帶了。……結果牠坐在這裡，坐了四天。'); await s('牠背上的溫泉，本來有一顆柚子。上個禮拜被風吹走了。從那天開始，牠就一直在放空。'); await s('柚子的話……泡泡港的澡堂，冬天都會放柚子。你去問問看老闆娘？');
};
// 澡堂老闆娘：看過擋路的那隻才會給；有給東西就不問要不要泡了
ST.yuzu = async (g, N, o) => {
  if (!F('hog0') || F('hogyz')) return 0; const s = t => g.say(t, N, o); await s('泥巴村的路中間？坐著放空？背上有溫泉？'); await s('哎呀，那是我們家的常客。每年冬天都會來。今年沒看到牠，我還在想牠去哪裡了。'); await s('牠的溫泉啊，沒有柚子就不算開始。這一顆最大，你拿去給牠。'); g.set('hogyz'); await g.give('yuzu'); await s('跟牠說，位置有幫牠留著。'); return 1;
};
// 沒抓到的話，牠會在溫泉裡泡著，隨時可以再比
ST.hogIn = async (g, e) => {
  M.sfx('cry:' + HOG); await g.say('溫泉豚仙泡在溫泉裡。牠自己背上的溫泉，也泡在溫泉裡。'); if (!await g.ask('牠看了你一眼。要跟牠比一場嗎？')) return g.say('牠慢慢閉上眼睛。……水滿出來了。'); const r = await hogFight(g, Math.max(30, Math.min(50, M.gdLv())));
  if (r === 'catch'){ M.setF('hogspa', 0); W.refresh(); await g.say('溫泉的水，一下子少了一半。'); M.save(1); } else if (r !== 'lose') await g.say('牠又泡回去了。水滿出來了。');
};

/* ================= 化石 ================= */
const FOS = {fossa: [1, 34, '捲捲的石頭', '一圈一圈的，像貝殼，又像羊的角。'], fossb: [2, 36, '舊舊的陶片', '上面有一個小小的手印。是有人捏的，還是它自己長的？']};
ST.digger = async (g, e) => {
  const o = {who: 'mudman'}, N = '阿鏟', s = t => g.say(t, N, o); if (!F('t_dig1')){ if (!F('fosn')){ g.set('fosn'); await s('噓，我在挖寶。挖了三天，挖到兩個！一個捲捲的，一個破破的。'); } return M.trainer('dig1', e); }
  if (!F('fosg')) return s('一人一個，你先選。我數到三。一、……慢慢選沒關係。'); if (F('fosd')) return s(`牠醒了？真的？……我的那個還在睡。我每天跟它說早安。`); await s('小窩鎮的【夢獸研究所】，有一台會嗡嗡叫的機器。聽說可以把石頭叫醒。'); await s('我的這個，我想先抱著睡幾天再說。');
};
ST.fossil = async (g, id) => {
  const o = {who: 'mudman'}, N = '阿鏟', [n, , t, d] = FOS[id], e = g.E('digger'); if (!F('t_dig1')){ g.face(e, 'me'); await M.trainer('dig1', e); if (!F('t_dig1')) return; await g.say('一人一個吧。你先選。', N, o); return; }
  await g.say(d); if (!await g.ask(`要拿【${t}】嗎？`)) return; g.set('fosg', n); W.refresh(); await g.give(id); await g.to(e, 23, 13); g.face(e, 'd'); await g.say('那另一個就是我的了！……好重。', N, o); await g.say('對了，小窩鎮的【夢獸研究所】有一台會嗡嗡叫的機器。聽說可以把石頭叫醒。你去問問看。', N, o); await g.to(e, 24, 12); g.face(e, 'l'); M.save(1);
};
const ROCKPIC = (id, c) => `<div class="m-egg fos ${c || ''}"><img src="${M.iconUrl(id)}" alt=""></div>`;
ST.wake = async (g, e) => {
  const o = {who: 'aide'}, N = '助手', s = t => g.say(t, N, o), id = M.hasItem('fossa') ? 'fossa' : M.hasItem('fossb') ? 'fossb' : '';
  if (F('fosw')){
    if (!F('fosr')) { await s('還在叫。不可以吼，要慢慢叫。'); await s('起床囉——。……起床囉——。'); await s('你去外面走一走再回來嘛。它會不好意思。'); return 1; }
    const no = F('fosw'), key = no === 34 ? 'fossa' : 'fossb', lv = Math.max(20, Math.min(50, M.gdLv())), m = M.make(no, lv, {iv: ST.ivL(), sh: 1, fr: 140}); if (!m.mv.some(q => q.id === 'anci')){ if (m.mv.length < 4) m.mv.push(M.mkMove('anci')); else m.mv[0] = M.mkMove('anci'); }
    await s('你回來得正好！它剛剛翻身了！'); U.hideBox(); await U.fade(true, '#e6e0fb', 260); let st = U.stage(ROCKPIC(key), 'pick'); M.bgm('evo'); await U.fade(false, '#e6e0fb', 260); const im = st.querySelector('img'); await g.say('機器嗡嗡地叫。很小聲，像在哄誰。');
    if (!M.FAST && !M.calm()) for (const k of [4, 7, 11]){ M.sfx('shake'); await im.animate([{transform: 'rotate(0)'}, {transform: `rotate(${-k}deg)`}, {transform: `rotate(${k}deg)`}, {transform: 'rotate(0)'}], {duration: 440, easing: 'ease-in-out'}).finished.catch(() => {}); await g.wait(340); }
    await s('起床囉——。一億年了喔——。'); M.sfx('evo2'); U.flash('#fff', 560); U.stage(`<div class="m-one"><div class="pc">${M.imgTag(no, {sh: 1})}</div><b>${M.DEX[no].n}</b></div>`, 'pick'); M.bgm('caught'); M.sfx('cry:' + no); await g.say(`【${M.DEX[no].n}】睡了一億年，醒過來了！`); await s('你看，顏色跟現在的不一樣！這是一億年前的顏色！'); await s('……牠打了一個好長的哈欠。一億年份的。'); await ST.nick(g, m); m.at = '睡了一億年'; const r = M.catchMon(m); if (r.first) await g.say(`${M.DEX[no].n}記到圖鑑裡了！`); if (r.box) await M.boxed(m); U.hideBox(); U.stage(null); W.music(); W.follow(1); M.setF('fosw', 0); M.setF('fosr', 0); g.set('fosd'); M.save(1);
    const p = W.ents.find(q => q.id === 'prof'); if (p){ await g.wait(300); g.face(p, 'me'); await g.say('才一億年？……本大爺睡過更久的。', 'nyanko'); } return 1;
  }
  if (!id) return 0; if (F('fosd')) await s('咦，又一個！……嗯，這個也是睡著的。'); else { await s('咦，這個……！這個不是石頭喔。'); await s('這個是睡著了。睡了……大概一億年吧。'); } if (!await g.ask('我可以叫醒它。要交給我嗎？', N, o)){ await s('好。想叫醒它的時候再來。它不急。都睡這麼久了。'); return 1; }
  M.addItem(id, -1); g.set('fosw', FOS[id][1]); M.sfx('item2'); await g.say(`把【${FOS[id][2]}】交給了助手。`); await s('要等一下下。你去外面走一走再回來。'); await s('（小聲）起床囉——。'); M.save(1); return 1;
};

/* ================= 研究所助手：抓到幾種就有獎勵 =================
   [幾種, 道具, 幾個, 給之前說的, 給之後說的]；dxg＝拿到第幾種的份了、dxt＝提醒到第幾種。61 種那份是貓咪老師自己給（story3.js）。 */
const DXG = [
  [5, 'good', 5, ['五種了！老師說，抓到五種要給獎勵。', '……說完就睡著了。所以是我來給。']],
  [10, 'tm_gentle', 1, ['十種！這本是老師的枕頭。……啊，是招式本。被拿去當枕頭。', '有一點口水。我擦過了。'], ['用【手下留情】，對方一定會剩下一點點體力。想抓牠的時候很好用。']],
  [15, 'shell', 1, ['十五種。這個貝殼，貼在耳朵旁邊，聽得到海。', '我聽到的是打呼。……好像是老師的。']],
  [20, 'tm_twave', 1, ['二十種！這本【麻麻】，是老師腳麻的時候寫的。', '字歪歪的。可是寫得很清楚，真的很麻。']],
  [30, 'gold', 1, ['三十種，快一半了！老師買了蛋糕要慶祝。', '……蛋糕被老師吃掉了。上面的裝飾還在，給你。']],
  [40, 'tm_dpuls', 1, ['四十種！這本壓在老師的肚子下面，壓了三年。', '今天老師翻身，我才拿到。還熱熱的。']],
  [50, 'dream', 5, ['五十種！我今天沒有去買饅頭，一直在抄你的紀錄。', '老師醒來找不到饅頭，生氣了三分鐘。然後又睡著了。']],
];
const dxDue = () => { const n = M.dexN(); return F('dex') ? DXG.filter(q => q[0] <= n && q[0] > F('dxg')) : []; };
M.dexTell = () => { const l = dxDue(); if (!l.length || l[l.length - 1][0] <= F('dxt')) return; M.setF('dxt', l[l.length - 1][0]); U.toast('研究所的助手好像有東西要給你。', 2600); };
ST.dexGift = async g => {
  const l = dxDue(), s = t => g.say(t, '助手', {who: 'aide'}); if (!l.length) return false; if (l.length > 3) await s('你來了！獎勵我都有幫你留著。可是我一次只搬得動三樣。');
  for (const [n, it, k, a, b] of l.slice(0, 3)){ for (const t of a) await s(t); g.set('dxg', n); await g.give(it, k); for (const t of b || []) await s(t); } M.setF('dxt', F('dxg')); M.save(1); if (l.length > 3) await s('剩下的，你再跟我說一次話，我再去搬。'); return true;
};
ST.dexHint = async g => { if (!F('dex')) return; const n = M.dexN(), q = DXG.find(q => q[0] > n), s = t => g.say(t, '助手', {who: 'aide'}); if (q) await s(`你抓到 ${n} 種了。抓到 ${q[0]} 種的時候，來找我一下。有東西。`); else if (!F('dexdone')) await s(`你抓到 ${n} 種了。六十一種的那份獎勵，老師說要自己給。`); };

/* ================= 其他幾本招式本是誰給的 ================= */
ST.bulkGift = async (g, o) => { const s = t => g.say(t, '武術爺爺', o); await s('拿到徽章了啊。館主又「泥巴跑進眼睛」了吧。我知道。'); await s('那這本也給你。我每天早上做的操。做完，再回去睡。'); await g.give('tm_bulk'); g.set('mudgift2'); await s('肌肉是睡覺的時候長的。所以睡覺也算練習。'); };
ST.earlyGift = async g => { const s = t => g.say(t, '早睡團', {who: 'grunt'}); await s('我們現在改成【早睡團】了。'); await s('老大說，睡飽的人才算得準鈕扣。'); if (F('dpgift')) return; await s('你看，我的黑眼圈不見了。……那這招我就用不到了。給你。'); await g.give('tm_dpulse'); g.set('dpgift'); };
ST.sockLock = async g => { if (F('sockl')) return g.say('置物櫃。裡面空空的。……味道還在。'); await g.say('置物櫃沒有鎖。打開來……'); M.sfx('door'); await g.emote('me', '!'); await g.say('……好臭。'); await g.say('裡面有一雙襪子，看起來穿了一個月。襪子下面壓著一本招式本。'); await g.give('tm_sbomb'); g.set('sockl'); };
ST.offMan = async g => { const s = t => g.say(t, '關燈的人', {who: 'cleaner'}); if (F('voltgift')) return s('現在每天九點，我來關燈。關完，我也回家睡。'); await s('那天晚上，整棟大樓的燈，是我關的。'); await s('啪、啪、啪。一個開關、一個開關。關了四個小時。'); await s('關到最後一個，外面的人都在拍手。……然後大家都睡著了。'); await s('這本給你。【跳電】。啪一下，就換別人上場，自己回去休息。'); await g.give('tm_volt'); g.set('voltgift'); };
ST.earKid = async g => { const s = t => g.say(t, '小老鼠', {who: 'mousek'}); await s('我在數牠們睡覺的時候會動幾下耳朵。'); await s('三百二十下。……我有睡著，所以可能少算。'); if (F('eargift')) return s('奶奶說，寄放的兩隻，有一隻帶著【不想長大石】，小朋友的個性就會跟牠一樣。'); await s('這顆石頭給你。帶著它睡覺，就不會長大。我也有一顆。所以我還是小小的。'); await g.give('eternal'); g.set('eargift'); };

/* ================= 推毛線球（床底洞窟再下去的毛線洞） ================= */
const again = async () => { const q = W.map.o.in; M.sfx('roll'); await W.go(W.map.id, q[0], q[1], q[2], {quiet: 1}); };
ST.pullr = async g => { if (F(W.map.roll)) return g.say('繩子。拉一下，掉下來一點灰塵。'); if (await g.ask('木牌上寫：「拉一下，球會滾回去。」\n要拉拉看嗎？')) await again(); };
ST.stuck = async g => { await g.say('推不動了。'); if (await g.ask('要讓毛線球滾回原來的地方嗎？')) await again(); };
ST.rolled = async g => { await g.say('毛線球剛剛好卡在洞裡。'); await g.say('踩上去軟軟的，像床。'); };
ST.ypile = g => g.say(F('rlc') ? '一整堆毛線球。每一顆上面，都有小小的牙齒印。' : '一整堆毛線球。有人把它們排得很整齊，又全部弄亂。');
ST.ybig = async g => { await g.say('好大一顆毛線球。上面有牙齒印。……比昨天多。'); const e = W.ents.find(q => q.id === 'prof'); if (!e) return; g.face(e, 'me'); await g.say('不准碰。那是證物。', 'nyanko'); };
ST.knit = async (g, e) => {
  const N = '阿嬤', s = t => g.say(t, N, {who: 'granny'});
  if (!F('knit0')){ g.set('knit0'); await s('哎呀，有人來了。年輕人，你有沒有看到我的毛線球？'); await s('圍巾織到一半，球就滾走了。一路滾，一路滾，滾到床底下來了。'); await s('下面那個梯子，阿嬤下不去。你幫我看一看好不好？'); return s('球很大，用推的，拉不回來喔。推歪了也沒關係，旁邊有繩子，拉一下就會滾回去。'); }
  if (!F('rlc')) return s('你聽，咕嚕嚕的。……下面好像有人玩得很開心。');
  if (!F('rlg')){ await s('找到了嗎？……咦，球呢？'); await g.say('（跟阿嬤說了一半。另外一半，是封口費。）'); await s('喔，是貓啊。那就好。毛線球本來就是要給貓玩的。'); await s('剩下的線，阿嬤織了一條小的。本來要給孫子，結果他一轉眼，就戴不下了。'); await s('你帶的那些孩子，也有還會再長大的吧。給他們戴，才不會冷。'); await g.give('scarf'); g.set('rlg'); await M.pinAll(g, 'k', {t: '剩下的一小段線，阿嬤打成了幾個小小的結，縫在別針上。'}); M.save(1); return; }
  return s('圍巾織好了。孫子說，上面有貓的味道。');
};
// 最裡面：貓咪老師在「巡邏」
ST.rollCat = async g => {
  const e = W.ents.find(q => q.id === 'rollcat'); if (F('rlc') || !e) return; const N = 'nyanko', s = t => g.say(t, N), b = W.ents.find(q => q.ball) || M.ball(5, 6, 3, {id: 'bigball', big: 1.5}), roll = ds => M.rollBall(b, ds, 250); let p = W.p;
  W.music(); await g.cam(5, 5, 500); e.d = 'r'; await roll('rr'); await g.walk(e, 'rr'); await g.hop(e); await g.walk(e, 'urrd'); e.d = 'l'; await g.wait(160); await Promise.all([roll('lll'), (async () => { await g.wait(150); await g.walk(e, 'lll'); })()]); await g.hop(e); await g.hop(e); await g.wait(300);
  await g.emote('me', '?'); g.face(e, 'me'); await g.emote(e, '!'); await g.wait(500); await s('……。');
  const i = await g.pick('……你什麼時候來的。', [{t: '剛剛才到'}, {t: '從頭看到尾'}], N, {cancel: false}); if (i === 1){ await s('……。'); await s('那你看到的是巡邏。這顆球很可疑，本大爺在審問它。'); } else await s('哼，那就好。本大爺在巡邏。這裡有一顆可疑的球，本大爺在審問它。');
  await roll('l'); await g.wait(200); e.d = 'l'; await g.walk(e, 'l'); await g.hop(e); await g.say('（球滾了一下。老師的手，也跟著過去了。）'); g.face(e, 'me'); await s('……手自己動的。'); await s(M.G.lead === 'dog' ? '喂，這件事不准說出去。你知道了，全鎮都會知道。所以這個，封口費。' : '喂，這件事不准說出去。尤其是皮蛋。牠知道了，全鎮都會知道。'); await s('拿去。本大爺就給這一次喔。'); await g.give('dream', 3); await s('好了，本大爺要回去了。這顆要帶回去，慢慢審。');
  await g.say('貓咪老師把球頂在頭上，爬上梯子。爬到一半，球掉下來。又撿回去。'); await g.fade(1); M.sfx('stairs'); W.ents = W.ents.filter(q => q !== b); g.set('rlc'); W.refresh(); W.cam.lock = null; W.camSnap(); await g.fade(0); M.save(1);
};

/* ================= 蹺蹺板（雙打；通關後，雲朵百貨 2 樓） =================
   選一隻娃娃當夥伴，對面是另外兩隻。輸了不扣東西。跟每一隻都一起贏過一次，紙上會蓋滿八個腳印。 */
// 每隻四句：當夥伴、一起贏、當對手、輸給你
const SW = {
  egg: ['蛤，要站起來喔。……你出力，我坐著就好。', '贏了喔。……那可以躺了吧。', '好麻煩。要打快點打。', '好累。'],
  platy: ['咦。選鴨比嗎。……鴨比坐這一邊，你坐那一邊。', '咦，贏了。鴨比的石頭，借你摸一下。', '鴨比帶了三顆石頭來。重的那邊會贏，對嗎。', '……翹起來了。好高喔。'],
  moodeng: ['哼！！是你說要的喔！！我才沒有在等！！', '看到沒有！！我們跳得最高！！', '我要一屁股坐下去！！你會飛起來！！', '再一次！！剛剛那次不算！！'],
  snoopy: ['王牌飛行員，需要一個副駕駛。就是你。', '任務完成。……沒有人鼓掌嗎。', '那是一個風很大的下午。蹺蹺板的另一頭，坐著我們的敵人。', '這一章寫得不好。回去重寫。'],
  dog: ['汪！選我！我就知道你會選我！', '贏了！再一次！再一次再一次再一次！', '汪！今天我在對面！看我看我！', '汪嗚……可是好好玩！'],
  piggy: ['不是我要講啦，選我，你的眼光九十分。', '我早就說了吧。點心一人一半。……好啦，你六我四。', '我跟你講，蹺蹺板就是比誰重。我不會輸。', '……這個蹺蹺板，是不是沒有上油。'],
  nyanko: ['本大爺只是路過。……坐一下而已。有沒有饅頭。', '哼。本大爺一隻手就夠了。', '這個位置歸本大爺。那個位置也是。', '今天就放你們一馬。'],
  dino: ['嘿嘿，我有一個計畫。等一下你就知道了。', '吼～！計畫成功！……其實沒有計畫啦。', '欸欸，你那邊有一片葉子喔。真的不是我放的。', '被發現了，快跑！'],
  sloth: ['……好啊。我坐好了，再叫你。', '……贏了嗎。我剛剛好像睡著了一下。', '……我會慢慢打喔。', '……好高喔。看得到雲。'],
};
const SWK = Object.keys(SW).filter(k => k !== 'sloth'), PAW = '<svg viewBox="0 0 24 24"><g fill="#ff7a9a"><ellipse cx="12" cy="16" rx="6" ry="5"/><circle cx="4.500" cy="10" r="2.600"/><circle cx="9.500" cy="6" r="2.800"/><circle cx="14.500" cy="6" r="2.800"/><circle cx="19.500" cy="10" r="2.600"/></g></svg>';
// 把娃娃旁邊的空白切掉，才坐得到板子上
const tight = src => new Promise(ok => { const i = new Image(); i.onerror = () => ok(src); i.onload = () => { try { const c = document.createElement('canvas'), x = c.getContext('2d'), w = c.width = i.naturalWidth, h = c.height = i.naturalHeight; x.drawImage(i, 0, 0); const a = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0; for (let k = 3, n = 0; k < a.length; k += 4, n++) if (a[k] > 40){ const u = n % w, v = n / w | 0; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; } const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0); ok(o.toDataURL('image/webp', .92)); } catch (e) { ok(src); } }; i.src = src; });
ST.sawN = () => SWK.filter(k => F('sw_' + k)).length;
const swTeam = (k, lv, n) => { const S = M.TR['re_' + k] || (k === 'nyanko' ? M.TR.sail_cat : M.TR.re_dino), hi = Math.max(...S.m.map(q => q[1])); return S.m.slice(-n).map(([no, l, x]) => [no, Math.max(1, lv - Math.min(3, hi - l)), x || {}]); };
// 選一隻娃娃（八張臉）
const pickDoll = () => new Promise(ok => {
  if (M.FAST){ ok(SWK.find(k => !F('sw_' + k)) || SWK[0]); return; }   // 自動玩家
  const end = k => { U.pop(p); U.hideBox(); ok(k); };
  const p = U.push(`<div class="m-dls">${SWK.map((k, i) => { const d = M.swapDoll(k); return `<button type="button" data-f="d:${k}" ${i ? '' : 'data-1'} ${F('sw_' + k) ? 'class="on"' : ''}><img src="${M.dollSrc(d, 1)}" alt=""><b>${M.DOLL[d].n}</b>${F('sw_' + k) ? `<i>${PAW}</i>` : ''}</button>`; }).join('')}</div><div class="m-mvb"><button type="button" class="bk" data-f="back">${U.ic('back')}<span>返回</span></button></div>`, {cls: 'm-dlp', back: () => end(null), click: (t, k, v) => end(k === 'd' ? v : null)});
});
ST.seesaw = async g => {
  if (!F('hof')) return g.say('蹺蹺板。一個人坐，就只是一張斜斜的椅子。');
  if (!F('sw0')){ g.set('sw0'); await g.say('蹺蹺板的旁邊，貼了一張紙。'); await g.say('「兩個人一組。先掉下來的那一組輸。\n不可以生氣。輸的人先選點心。」'); await g.say('下面有八個空空的格子，旁邊放著一盒印泥。'); }
  await U.say('要跟誰一組？', {hold: 1}); const k = await pickDoll(); if (!k) return; const d = M.swapDoll(k), rest = SWK.filter(q => q !== k), a = rest.splice(Math.floor(M.R() * rest.length), 1)[0], b = M.pick(rest), A = M.swapDoll(a), B = M.swapDoll(b), lv = Math.min(100, Math.max(50, ...G().party.map(m => m.lv))), day = !M.did('t_saw');
  await U.fade(true, '#fff0f4', 260); G().party.forEach(M.heal); const [ia, ib] = await Promise.all([tight(M.dollSrc(d, 1)), tight(M.dollSrc(G().lead, 1))]); U.stage(`<div class="m-ssw"><div class="pk"><div class="rd"><img src="${ia}" alt=""><img src="${ib}" alt=""></div><svg viewBox="0 0 300 40"><path d="M6 12h288v16H6z" fill="#ff9ab8" stroke="#4a3550" stroke-width="5" stroke-linejoin="round"/><path d="M14 20h272" stroke="#fff" stroke-width="3" stroke-dasharray="9 8"/></svg></div><svg class="bs" viewBox="0 0 90 70"><path d="M45 6l36 58H9z" fill="#8fc6f5" stroke="#4a3550" stroke-width="5" stroke-linejoin="round"/></svg></div>`, 'pick'); M.bgm('ride'); await U.fade(false, '#fff0f4', 260); M.sfx('jump');
  await g.say(SW[d][0], d); U.stage(null);
  M.TR.saw = {k: A, n: M.DOLL[A].n, k2: B, n2: M.DOLL[B].n, dbl: 1, m: swTeam(a, lv, 3), m2: swTeam(b, lv, 3), p: day ? 60 : 15, iv: 20, ai: 3, nore: 1, bgm: 'leader', pre: [SW[A][2], '2:' + SW[B][2]], end: [SW[A][3], '2:' + SW[B][3]]};
  const r = await M.trainer('saw', null, {again: 'saw', noLose: 1, ally: {k, m: swTeam(k, lv, 3), ai: 3, iv: 20}}); G().party.forEach(M.heal); M.sawV = M.sawV ? 0 : 1; W.refresh(); g.music();
  if (r !== 'win'){ M.sfx('bump'); await g.say('砰。屁股有一點痛。\n可是四個人都在笑。'); return M.save(1); }
  await g.say(SW[d][1], d); if (day) await g.give(M.dayPick('saw', ['dream', 'quilt', 'feast', 'ppup', 'honeypot']), 1, {t: null});
  if (!F('sw_' + k)){ g.set('sw_' + k); M.sfx('get'); await g.say(`${M.DOLL[d].n}在紙上蓋了一個腳印。\n（${ST.sawN()}／8）`); if (ST.sawN() === 8 && !F('sw8')){ g.set('sw8'); await g.say('八個格子，都蓋滿了。'); await g.say('紙的最下面，多了一行歪歪的字：\n「下次八個人一起坐。」'); await g.give('sweet'); await g.say('……坐得下嗎。', 'sloth'); await M.pinAll(g, 'b', {t: '印泥盒的底下，還有幾枚小小的別針。'}); } }
  M.save(1);
};
})(globalThis.MON = globalThis.MON || {});
