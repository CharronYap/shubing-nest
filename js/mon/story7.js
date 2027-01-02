/* 夢獸劇情（七）：跑掉的珍珠（2027-01-02）。像寶可夢裡裝成道具的那幾隻：地上的捕夢球撿起來，睜開眼睛，是粉圓仔在裝睡。
   雲朵市賣泡泡茶的家：晚上很冷，粉圓仔跑進溫溫的珍珠鍋裡睡覺，早上一掀鍋蓋全部嚇跑，一路滾到山下。五顆在路上裝成球；第六顆早就被撈進貓咪老師的大杯泡泡茶，怎麼吸都吸不上來（小窩裡的話：最後一顆珍珠吸不上來、珍珠要咬很久、把我的珍珠也吸走了）。
   假的球放在這個檔案最下面（道具那一欄的第六格：tr 第幾顆、f 旗標、if 什麼時候才有），偶爾會偷偷動一下（world.js 畫的時候）。
   旗標：bob0 聽說了；bb1～bb5 找到了（1 自己滾回家、2 跟我走了）；bob3 送過奶茶；bob5 發現少一顆；bob6 看過貓咪老師那一杯；bobc 第六顆（1 回家、2 跟我走了）；bobk 送過吸管和椅子。一天一次：M.did('boba') 熱的那一杯 */
(function(M){
'use strict';
const U = M.ui, F = k => M.F(k), G = () => M.G, W = M.W, ST = M.ST, CAT = 'nyanko', BOBA = 46, CUP = 47;
const OPP = {u: 'd', d: 'u', l: 'r', r: 'l'}, KS = [1, 2, 3, 4, 5], found = () => KS.filter(k => F('bb' + k)).length, home = () => KS.filter(k => F('bb' + k) === 1).length;

/* ================= 地上的球：撿起來才發現不是 ================= */
const PEARL = {
  1: {lv: 38, a: '……溫溫的。還會呼吸。', hint: '【棉花高原】那邊，聽說有一顆球一直在打噴嚏。'},
  2: {lv: 42, a: '……冰冰的。一直在發抖。', hint: '【雪山】的人說，看到一顆球自己在滑雪。滑得還不錯。'},
  3: {lv: 40, a: '……聞起來甜甜的。', hint: '有一顆沒有滾很遠。還在【雲朵市】裡面，假裝在逛街。'},
  4: {lv: 36, a: '……咕嚕。剛剛，是不是有打呼的聲音。', hint: '【曬衣坡】是一條好長的下坡。應該有一顆，滾得很快。'},
  5: {lv: 36, a: '……沾到好多沙子。好像想往後退。', hint: '【泡泡港】的海獺說，沙灘上有一顆球，一直離水遠遠的。'},
};
ST.pearl = async (g, it) => {
  const k = it.tr, q = PEARL[k], left = () => 5 - found(); M.sfx('item'); await g.say('{me}撿到了【捕夢球】！', null, {ic: 'ball'}); U.hideBox(); await g.emote('me', '?'); await g.say(q.a); U.hideBox();
  it.off = 1; const e = g.add(BOBA, it.x, it.y, OPP[W.p.d], {id: 'pearl'}); e.pop = W.t; M.sfx('ballopen'); await g.wait(240); M.sfx('cry:' + BOBA); await g.hop(e); await g.say('捕夢球睜開眼睛了！\n……是【粉圓仔】在裝睡！');
  const r = await M.wild(BOBA, q.lv, {where: 'g'}); it.off = 0;
  if (r === 'catch'){ g.rm(e); g.set(it.f, 2); }
  else if (r === 'win'){ g.set(it.f, 1); for (let i = 0; i < 3; i++) await g.hop(e, .3, 220); await g.say('粉圓仔在地上彈了三下。'); U.hideBox(); M.sfx('roll'); await g.walk(e, W.p.d.repeat(4), {ms: 110, ghost: 1}); g.rm(e); await g.say(F('bob0') ? '（然後咕嚕咕嚕，往雲朵市的方向滾回去了。）' : '（然後咕嚕咕嚕，不知道滾去哪裡了。）'); }
  else { g.rm(e); if (r !== 'lose') await g.say('粉圓仔閉上眼睛，又縮成一顆【捕夢球】。\n……假裝什麼都沒有發生。'); return; }
  if (F('bob0')) await g.say(left() ? `（還有 ${left()} 顆在外面。）` : '（五顆都找到了。去【雲朵市】說一聲吧。）'); M.save(1);
};

/* ================= 賣泡泡茶的家 ================= */
ST.boba = async (g, e) => {
  const s = t => g.say(t, '泡泡茶媽媽', {who: 'mom'}), kid = t => g.say(t, '泡泡茶小弟', {who: 'kid'}), n = found();
  if (!F('bob0')){
    await s('歡迎。……不好意思，今天沒有珍珠。'); await s('晚上太冷了。有幾隻【粉圓仔】，跑進我們家的珍珠鍋裡睡覺。鍋子裡暖暖的嘛。'); await s('早上我一掀鍋蓋。整鍋的珍珠，都在看我。'); await g.emote('me', '!'); await s('我嚇一跳，牠們也嚇一跳。門又沒有關。就這樣滾出去了。滾出去五顆，我有數。');
    await kid('我們家在山上。滾出去，就會一直滾到山下。'); await s('牠們很怕生。有人走過來，就縮成一顆，裝成【捕夢球】。'); await kid('會偷偷動的那種，就是！'); g.set('bob0'); if (n) await s(`……咦，你已經遇到 ${n} 顆了？太好了。`);
    if (n < 5) await s(n ? '剩下的，遇到了幫我說一聲：鍋子還熱著。' : '遇到的話，幫我說一聲：鍋子還熱著。'); await s(n < 5 ? '……沒有要煮牠們喔。是給牠們泡的。' : '……啊，我沒有要煮牠們喔。是給牠們泡的。'); M.save(1); if (n < 5) return;
  }
  if (n < 5){
    if (n > 2 && !F('bob3')){ await s(`已經找到 ${n} 顆了。這個給你。`); await g.give('milktea'); await s('你要自己喝也可以。……不過，【粉圓仔】看到會很想跳進去。'); g.set('bob3'); M.save(1); return; }
    const l = KS.filter(k => !F('bb' + k)); await s(`還有 ${5 - n} 顆在外面。`); return s(PEARL[l[Math.floor(Math.random() * l.length)]].hint);
  }
  if (!F('bob5')){
    await s(home() ? '五顆都找到了！謝謝你。回來的，都在鍋子裡睡覺了。' : '五顆都找到了！謝謝你。都跟著你走了啊。那就好。'); if (!F('bob3')){ await s('這個給你。【粉圓仔】看到，會很想跳進去喔。'); await g.give('milktea'); g.set('bob3'); }
    await g.emote(e, 'dots', 1000); await s('……咦。'); await s('昨天晚上蓋鍋蓋的時候，我也有數。是六顆。'); await kid('媽媽。早上的第一杯，你有撈珍珠。'); await s('……那時候，我眼睛還沒有張開。'); await kid('大杯的。珍珠多一點。送到【小窩鎮】的那一杯。'); await s('訂單上寫……「放在門口。不要按鈴。」名字是……「本大爺」。'); await g.emote('me', '!');
    if (G().lead === CAT){ await g.say('……', 'sloth'); await g.say('……本大爺放在研究所的桌上，還沒喝完。', 'sloth'); } else await g.say('……我知道是誰。', 'sloth'); await s('幫我去看看。拜託了。'); g.set('bob5'); M.save(1); return;
  }
  if (!F('bobc')) return s('第六顆，在【小窩鎮】的那一杯裡。……希望還沒有被吸上來。');
  if (!F('bobk')){
    if (F('bobc') === 1){ await s('牠自己走回來了。……長大了耶。'); await kid('我就說！牠看著奶茶看了好久！一定會跳進去！'); } else { await s('跟你走了啊。那就好。'); await s('有人一起睡，就不用到處找暖的地方了。'); }
    await s('那位客人，今天又訂了。「大杯。珍珠多一點。」'); await s('「不要會動的。」'); await s('這支吸管給你。本來要附給他的。很粗，什麼都吸得上來。'); await g.give('straw', 1, {ds: 1}); await ST.furn(g, 'bobastool', '珍奶凳', ['門口還有一張椅子，是一杯珍珠奶茶的樣子。', '「做招牌的時候多做了一張。你搬回去吧。坐起來，像坐在杯蓋上。」']); g.set('bobk'); M.save(1); return;
  }
  if (!M.did('boba')){ M.done('boba'); await s('來，今天的。剛煮好，還熱熱的。'); G().party.forEach(m => { M.heal(m); M.addFr(m, 2); }); M.sfx('heal'); await g.say('大家輪流喝了一口。手都暖起來了。\n體力回滿了！'); M.save(1); return; }
  for (const t of ['我們家的【珍奶獸】是自己從杯子裡長出來的。', '牠原本是【粉圓仔】。有一天牠看著奶茶，看了好久，就跳進去了。']) await s(t);
};
// 廚房的鍋子
ST.pot = async g => { const n = home(); if (F('bob0') && n){ await g.say(`珍珠鍋。溫溫的。蓋子開了一條縫，裡面有 ${n} 顆在睡覺。`); return g.say('（旁邊貼了一張紙：「撈之前，先問一聲。」）'); } await g.say(F('bob0') ? '珍珠鍋。還熱著。鍋子旁邊放了一條小小的毛巾。' : M.OBJTX.kitchen || '廚房。整理得很乾淨。'); };

/* 杯底的特寫：0 閉著眼睛、1 在看這邊 */
const {O, E, P, L} = M.K;
const cupPic = k => `<div class="m-let">${M.mkSvg(240, 220, () => P('M40 -8h160l-15 196q-2 20 -22 20h-86q-20 0 -22 -20z', '#fffaf2', {s: 5}) + P('M51 118q11 9 23 0t23 0t23 0t23 0t23 0t23 0l-6 68q-2 14 -16 14h-80q-14 0 -16 -14z', '#dcab7c', {s: 0, f: 1}) + P('M178 -12h30l-62 166h-30z', '#ffd9e4', {s: 4.4}) + L('M166 26l32 10M152 64l32 10M138 102l32 10', '#ff8fae', 7) + E(96, 176, 21, 20, '#4a3028', {s: 4}) + E(88, 167, 5, 4, '#8a6a58', {s: 0})
  + (k ? E(90, 176, 5.4, 6.4, '#fff', {s: 0}) + E(106, 176, 5.4, 6.4, '#fff', {s: 0}) + E(92, 175, 3, 4, O, {s: 0}) + E(108, 175, 3, 4, O, {s: 0}) : L('M85 177q5 4 10 0M101 177q5 4 10 0', '#fff3e2', 2.8)) + E(84, 185, 3.6, 2.2, '#ff9cb4', {s: 0}) + E(112, 185, 3.6, 2.2, '#ff9cb4', {s: 0}) + L('M62 20l8 92', '#ffffff', 7))}</div>`;
const look = async (g, k) => { const s = document.querySelector('#adv .m-stage .m-let'); if (s) s.outerHTML = cupPic(k).replace('<svg', '<svg style="animation:none"'); else U.stage(cupPic(k), 'let'); await g.wait(30); };

/* ================= 貓咪老師的那一杯（研究所，ST.prof 先走這裡；回 true＝這次講完了） ================= */
ST.lastPearl = async (g, e) => {
  if (!F('bob5') || F('bobc')) return false; const cat = G().lead === CAT, s = t => g.say(t, cat ? 'sloth' : CAT), suck = async t => { M.sfx('slurp'); await s(t); };   // 主角就是貓咪老師的時候，這些話由牠自己說
  if (!F('bob6')){
    await g.say(cat ? '桌上放著那一杯泡泡茶。好大一杯，只剩底下一點點。' : '貓咪老師抱著一杯好大的泡泡茶。只剩底下一點點。'); await suck('……嘶——。'); await s('別吵。本大爺在專心。'); await s('最後一顆珍珠。吸到現在，吸不上來。本大爺一吸，它就游走。'); U.hideBox(); await look(g, 0); await g.say('（杯子底下，躺著最後一顆珍珠。）'); await look(g, 1); M.sfx('em'); await g.say('（……在看這邊。）'); await look(g, 0); await g.wait(150); await look(g, 1); await g.say('（眨了一下眼睛。）'); U.hideBox(); U.stage(null); await g.emote('me', '!');
    await g.say(cat ? '貓咪老師。那一顆，有眼睛。' : '……老師。那一顆，有眼睛。', cat ? CAT : 'sloth'); await g.emote(cat ? 'me' : e, 'dots', 1000); await s('……本大爺早就知道了。'); await s('是在陪牠玩。'); g.set('bob6');
  } else await s('……牠又坐回杯子裡了。本大爺的桌子，現在是牠的房間。');
  if (!await g.ask('要把蓋子打開，讓牠出來嗎？')){ await s('嗯。再讓本大爺吸一口。'); return true; }
  await s('等等。本大爺再吸最後一口。'); await suck('嘶————————！'); await g.say('咕嚕。咕嚕咕嚕咕嚕。\n杯子裡的奶茶，一下子就沒有了。'); await s('……不是本大爺喝的。'); await g.say('（是那顆珍珠喝的。）'); U.hideBox(); M.sfx('bump'); U.shake(); await g.wait(500); U.flash('#fff3dc', 380); M.sfx('cry:' + CUP); await g.say('杯子晃了一下。……自己站起來了！');
  const r = await M.wild(CUP, 48), x = W.p.x, y = W.p.y;
  if (r !== 'win' && r !== 'catch'){ if (r !== 'lose') await g.say('珍奶獸打了一個呵欠，又坐回杯子裡了。'); return true; }
  if (r === 'win'){ const c = g.add(CUP, x + 1, y, 'l', {id: 'cup'}); c.pop = W.t; await g.wait(260); await g.say('珍奶獸打了一個好長的嗝。'); await g.say('（鞠了一個躬，慢慢走出門了。走路的時候，肚子裡會咕嚕咕嚕響。）'); U.hideBox(); await g.walk(c, 'ddd', {ms: 260, ghost: 1}); g.rm(c); M.sfx('door'); g.set('bobc', 1); await s('……本大爺的奶茶。一口都沒剩。'); await s('……算了。牠在裡面，應該也睡得很好。'); }
  else { g.set('bobc', 2); await s('……連杯子都帶走了。'); await s('算了。跟著你，比較不會有人去吸牠。'); }
  await s('去跟送奶茶的說。……下次，不要會動的。'); M.save(1); return true;
};

/* ================= 放到地圖上 ================= */
const A = M.AREA, put = (o, k, ...l) => { (o[k] = o[k] || []).push(...l); };
[['cotton', 24, 20, 1], ['snow', 22, 8, 2], ['cloud', 30, 28, 3], ['line', 24, 32, 4, 'bob0'], ['port', 16, 25, 5, 'bob0']].forEach(([a, x, y, n, c]) => put(A[a], 'item', ['ball', x, y, 1, 0, {tr: n, f: 'bb' + n, if: c}]));
{
  const R = M.ROOM.cityB, mom = R.npc.find(n => n.k === 'mom'), kid = R.npc.find(n => n.k === 'kid'); delete mom.t; mom.run = (g, e) => ST.boba(g, e); mom.mv = 't';
  kid.t = () => F('bobk') ? ['我幫每一顆都取了名字！', '大珠、二珠、三珠、四珠、五珠。還有，本大爺。'] : F('bob0') ? ['牠們滾得好快！我追到樓梯就追不到了！', '真的球不會偷看你喔。'] : ['媽媽說不可以喝太多，晚上會睡不著。', '反正現在本來就睡不著。'];
  R.obj.find(o => o[0] === 'kitchen')[4] = {run: g => ST.pot(g)};
  put(R, 'npc', {k: BOBA, id: 'bobaA', x: 1, y: 6, d: 'd', mv: 'w', r: 1, if: () => home() > 0 && F('bob0'), run: async (g, e) => { M.sfx('cry:' + BOBA); for (let i = 0; i < 3; i++) await g.hop(e, .3, 220); await g.say('粉圓仔在地上彈了三下。在打招呼。'); }},
    {k: BOBA, id: 'bobaB', x: 8, y: 4, d: 'l', mv: 't', if: () => home() > 2 && F('bob0'), run: async g => { M.sfx('cry:' + BOBA); await g.say('粉圓仔縮成一顆【捕夢球】。……又偷看了一眼。'); }},
    {k: CUP, id: 'bobaC', x: 7, y: 3, d: 'd', mv: 't', if: () => F('bobc') === 1, run: async g => { M.sfx('cry:' + CUP); await g.say('珍奶獸的肚子咕嚕咕嚕響。裡面的珍珠，每一顆都有名字。'); }});
}
})(globalThis.MON = globalThis.MON || {});
