/* 夢獸劇情（五）：路中間放空的溫泉豚仙、柚子溫泉、挖到的兩個化石（2027-01-02）。
   地方和人站在哪裡寫在 map7.js。旗標：hog0 看過牠擋路、hogyz 拿到柚子、hogy 柚子放上去了、hogok 路通了、hogspa 牠自己去泡溫泉了（沒抓到）；fosg 化石拿了（1 石頭、2 陶片）、fosw 交給助手（第幾隻）、fosr 出去走過一圈、fosd 醒了。 */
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
    await s('起床囉——。一億年了喔——。'); M.sfx('evo2'); U.flash('#fff', 560); U.stage(`<div class="m-one"><div class="pc">${M.imgTag(no, {sh: 1})}</div><b>${M.DEX[no].n}</b></div>`, 'pick'); M.bgm('caught'); M.sfx('cry:' + no); await g.say(`【${M.DEX[no].n}】睡了一億年，醒過來了！`); await s('你看，顏色跟現在的不一樣！這是一億年前的顏色！'); await s('……牠打了一個好長的哈欠。一億年份的。'); await ST.nick(g, m); m.at = '睡了一億年'; const r = M.catchMon(m); if (r.first) await g.say(`${M.DEX[no].n}記到圖鑑裡了！`); if (r.box) await g.say(`隊伍滿了，${nm(m)}先住到收納箱。`); U.hideBox(); U.stage(null); W.music(); W.follow(1); M.setF('fosw', 0); M.setF('fosr', 0); g.set('fosd'); M.save(1);
    const p = g.E('prof'); if (p){ await g.wait(300); g.face(p, 'me'); await g.say('才一億年？……本大爺睡過更久的。', 'nyanko'); } return 1;
  }
  if (!id) return 0; await s('咦，這個……！這個不是石頭喔。'); await s('這個是睡著了。睡了……大概一億年吧。'); if (!await g.ask('我可以叫醒它。要交給我嗎？', N, o)){ await s('好。想叫醒它的時候再來。它不急。都睡這麼久了。'); return 1; }
  M.addItem(id, -1); g.set('fosw', FOS[id][1]); M.sfx('item2'); await g.say(`把【${FOS[id][2]}】交給了助手。`); await s('要等一下下。你去外面走一走再回來。'); await s('（小聲）起床囉——。'); M.save(1); return 1;
};
})(globalThis.MON = globalThis.MON || {});
