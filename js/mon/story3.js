/* 夢獸劇情（三）：失眠團大樓、第一次關燈、冠軍之路、四天王、冠軍、名人堂、片尾，還有通關以後的事。
   娃娃的口氣照 docs/gpt/0-全部個性和規則.md：火腿「不是我要講啦」「我跟你講」、愛評分講錢、最後軟下來；龍龍「欸欸」「我跟你說」「真的不是我」「我有一個計畫」。 */
(function(M){
'use strict';
const U = M.ui, F = k => M.F(k), G = () => M.G, ST = M.ST = M.ST || {}, T = M.TR;
M.STATIC = [1, 4, 7, 59, 60, 61];                       // 送的、傳說的（tools/mon/check.cjs 用）
const img = k => U.face(k);

/* ================= 失眠團大樓 ================= */
ST.elev = async (g, n) => {
  if (!M.hasItem('card')) return g.say('電梯旁邊有一個刷卡的地方。\n「刷【員工證】，直達頂樓。」'); if (!await g.ask(n === 1 ? '刷【員工證】，搭電梯到頂樓嗎？' : '搭電梯回 1 樓嗎？')) return;
  M.sfx('door'); await M.W.go(n === 1 ? 'hq4' : 'hq1', n === 1 ? 1 : 1, 3, 'd', {ms: 420}); M.sfx('m:twinkle'); M.save(1);
};
ST.amer2 = async (g, e) => {
  const N = '美式', o = {who: 'amer'}; g.face(e, 'me');
  if (F('t_amer2')) return g.say('……我在休息。不是睡覺喔。是閉著眼睛上班。', N, o);
  await g.say('……又是你。', N, o); await g.say('今天第二十杯。手一直抖，鈕扣都扣不好。', N, o); await g.say('……上次的澡，好泡嗎。', 'sloth'); await g.emote(e, 'dots', 800); await g.say('……不准問那個！會想睡！', N, o); await g.say('樓梯的門是我管的。要上去，先陪我喝到第二十一杯！', N, o);
  await M.trainer('amer2', e); if (!F('t_amer2')) return; M.W.refresh(); M.sfx('switch'); await g.say('喀啦。擋路的欄杆收起來了。'); await g.say('去吧。……我只是手滑按到的。', N, o); await g.say('上面是【濃縮】。講話很快，聽不懂的話點頭就好。', N, o); M.save(1);
};
ST.espr = async (g, e) => {
  const N = '濃縮', o = {who: 'espr'}; g.face(e, 'me');
  if (F('t_espr')) return g.say(F('hqok') ? '我……現在……講話……變慢了。……好舒服。' : '那塊傳送板會到樓梯前面。……慢慢走。', N, o);
  await g.say('你來了你來了你來了你好慢我等了三天不對五天不對今天是幾號——', N, o); await g.say('我是濃縮濃縮的濃縮一杯抵三杯所以我一天有七十二個小時很厲害吧很厲害吧！', N, o); await g.say('……你要不要坐一下。', 'sloth'); await g.say('坐下會睡著睡著會做夢做夢就輸了來來來快點快點快點！', N, o);
  // 美式又喝一杯追上來：兩個打一個？皮蛋不准（雙打，皮蛋當夥伴）
  const A = '美式', oa = {who: 'amer'}, p = 'dog', sl = F('espr1'); M.W.follow(1); await g.to('me', 15, 13); g.face('me', 'u'); g.face(e, 'd'); await g.cam(14, 12, 420); M.sfx('warp'); const a = g.add('amer', 14, 12, 'u', {id: 'amer3'}); await g.to(a, 14, 11); g.face(a, 'd');
  if (!sl){ await g.say('……等一下。呼。我用跑的上來的。', A, oa); g.face(e, a); await g.say('你不是輸了嗎你不是在休息嗎你走錯間了嗎！', N, o); await g.say('我又喝了一杯。第二十二杯。……兩個一起上，總可以了吧。', A, oa); g.face(e, 'd'); await g.say('……兩個啊。', 'sloth'); await g.say('……我只有一個。', 'sloth'); }
  M.sfx('warp'); const d = g.add(p, 14, 12, 'd', {id: 'riv'}); M.bgm('rival'); await g.hop(d); if (!sl) await g.say('汪！！{me}！找到你了！這個板子好好玩！踩下去就咻——！我踩了九次！', p); await g.to(d, 14, 13); g.face(d, 'u'); await g.emote(d, '!'); await g.say(sl ? '又是兩個打一個！不可以！我來了！汪！' : '……咦？兩個打一個？不可以！那樣不公平！', p);
  if (!sl){ g.set('espr1'); g.face(d, 'me'); await g.say('我跟你一隊！我想跟你一隊想好久了！真的啦！\n（翻譯：想好久了。）', p); await g.say('……好啊。', 'sloth'); } await ST.snack(g, '先吃這個！吃完我們兩個一起衝！'); g.face(d, 'u'); await g.say('好好好兩個對兩個這樣剛好快點快點快點！', N, o);
  await M.trainer('espr', e, {ally: {k: p, m: [[25, 41], [12, 41], [ST.rivMon(1), 42]], ai: 2, iv: 20}}); if (!F('t_espr')){ [a, d].forEach(g.rm); M.W.cam.lock = null; return; } M.W.refresh(); await g.cam(14, 12, 60); g.face(d, 'me'); await g.hop(d); await g.say('贏了！贏了贏了贏了！我們兩個超強的！汪！', p); g.face(d, 'u'); await g.say('……好安靜。', N, o); await g.say('腦袋裡一直有人在講話。現在沒有了。', N, o); await g.say('那個……這個給你。電梯用的。', N, o); await g.give('card');
  await g.say('老大在頂樓。他其實……算了。你自己去看。', N, o); await g.say('……欸。你是不是，也可以跟他說，睡一下沒關係。', N, o);
  await g.say('……我先下去了。不是去睡覺喔。是去把眼睛閉起來上班。', A, oa); await g.to(a, 14, 12); M.sfx('warp'); g.rm(a); g.face(d, 'me'); await g.say('{me}你上去！我在這裡幫你看門！誰都不准過！', p); await g.emote(d, 'dots', 800); await g.say('……可是，我可以再踩一次那個板子嗎！一次就好！', p); await g.to(d, 14, 12); await g.hop(d); M.sfx('warp'); g.rm(d); await g.cam(null, null, 300); await g.say('「咻——！」\n……遠遠的地方，又傳來一聲「咻——！」'); g.music(); M.save(1);
};
/* ---------- 頂樓：邪惡豬排博士 ---------- */
ST.boss = async (g, e) => {
  const p = 'piggy', me = M.W.p; if (F('hqok')) return; e = e || g.E(p); if (!e) return; if (me.y > 7 || me.x !== 7) await g.to('me', 7, 9); g.face('me', 'u'); g.face(e, 'd');
  if (!F('t_piggy')){
    M.bgm('hq2'); if (!F('boss1')){
      g.set('boss1'); await g.say('站住。', p); await g.say('不是我要講啦，你這個腳步聲，七十八分。太輕了，一聽就是有睡飽的人。', p); await g.say('……火腿。', 'sloth'); await g.emote(e, 'sweat'); await g.say('什麼火腿。這裡沒有火腿。', p); await g.say('站在你面前的，是失眠團的老大——【邪惡豬排博士】！', p); await g.say('……披風，穿反了。', 'sloth'); await g.emote(e, 'dots', 800); await g.say('……我跟你講，這叫設計。', p);
      await g.cam(3, 9, 500); await g.say('你看看這些鐘。四座大鐘，一毛都沒花。等一下一起敲下去——噹！', p); await g.cam('me', 300); await g.cam(7, 3, 500); await g.say('籠子裡那隻【無眠獸】，就會整個醒過來。', p); await g.say('牠一醒，全世界都不用睡覺。大家不睡覺，就要買咖啡。一杯三十顆鈕扣，你算算看。', p); await g.cam(null, null, 400);
      await g.say('……可是，你也沒有睡。', 'sloth'); await g.say('……', p); await g.say('你的黑眼圈，比無眠獸還大。', 'sloth'); await g.emote(e, 'mad'); }
    await g.say('好啦好啦！少講廢話！本博士親自幫你打分數！', p); await M.trainer('piggy', e); if (!F('t_piggy')) return;
    M.bgm('hq2'); await g.say('不是我要講啦，你的夢獸養得比我好。', p); await g.say('……牠們的臉，都是有睡飽的臉。', p);
  }
  await ST.beast(g, e);
};
ST.beast = async (g, e) => {
  const p = 'piggy'; M.bgm('spot'); if (!F('cageopen')){ await g.shake(500); await g.say('籠子裡傳來好低好低的聲音。'); await g.emote(e, '!'); await g.say('……糟了。剛剛打得太大聲，牠醒了！', p); M.sfx('m:metal'); await g.shake(600); U.flash('#fff', 300); g.set('cageopen'); M.W.refresh(); } else await g.say('牠還在！牠還醒著！你睡飽了沒！快一點！', p);
  await g.cam(7, 5, 600); let b = M.W.ents.find(q => q.id === 'beast'); if (!b) b = g.add(60, 7, 4, 'd', {id: 'beast', big: 1.75}); M.sfx('cry:60'); await g.hop(b); await g.say('「吼————————！」\n整棟大樓的燈，一起閃了一下。'); await g.say('我跟你講，這個沒有在計畫裡面！誰、誰去叫牠睡覺！', p); await g.say('……我來。', 'sloth');
  const r = await M.wild(60, 45, {legend: 1, noRun: 1, bgm: 'legend', mk: {iv: ST.ivL()}}); M.bgm(null);
  if (r === 'catch'){ g.set('got60'); g.rm(b); await g.say('捕夢球搖了三下，安靜下來。'); await g.say('無眠獸在球裡面，第一次把眼睛閉起來了。'); } else { b.em = {k: 'zz', t: M.W.t}; await g.say('無眠獸晃了兩下，趴下去。'); await g.say('……打呼了。好大聲。'); b.em = null; }
  await g.wait(400); await g.say('……睡著了。', p); await g.say('你也睡一下。', 'sloth'); await g.say('不行。', p); await g.say('我跟你講……我一睡著，鈕扣就會被拿走。小時候就被拿走過。三顆。', p); await g.say('從那天開始，我就沒有好好睡過了。', p); await g.say('……誰拿的。', 'sloth'); await g.emote(e, 'dots', 900); await g.say('……後來發現，是掉到床底下。', p); await g.say('可是那時候，已經不會睡了。', p);
  // 大家上來了
  M.bgm('ending0'); M.sfx('stairs'); const a = g.add('amer', 12, 4, 'd'), c = g.add('espr', 13, 4, 'd'), h = g.add('grunt', 12, 5, 'd', {id: 'hh1'}), i = g.add('gruntf', 13, 5, 'd', {id: 'hh2'}); await Promise.all([g.to(h, 9, 8), g.to(i, 10, 8), g.to(a, 9, 6), g.to(c, 10, 6)]); [a, c, h, i].forEach(q => g.face(q, e)); g.face(e, 'r');
  await g.say('老大。', '美式', {who: 'amer'}); await g.say('……幹嘛。上班時間。', p); await g.say('鈕扣，我們幫你顧。', '美式', {who: 'amer'}); await g.say('一個人兩小時。輪流。我排好班表了。……這次是，睡覺的班表。', '濃縮', {who: 'espr'}); await g.say('一顆都不會少！我每顆都有取名字！', '失眠團手下', {who: 'gruntf'});
  await g.emote(e, 'dots', 1100); await g.say('……你們，一小時收多少。', p); await g.say('不用錢啦。', '失眠團手下', {who: 'grunt'}); await g.say('……不用錢的，最貴了……', p); await g.say('哈啊————', p); e.em = {k: 'zz', t: M.W.t}; await g.wait(900); await g.say('火腿站著睡著了。披風還是反的。'); e.em = null; await g.say('……關燈吧。', 'sloth');
  M.sfx('switch'); await U.fade(true, '#1c1838', 700); await ST.lightsOut(g); await ST.morning(g);
};
ST.ivL = () => { const a = M.STATS.map(() => 8 + Math.floor(M.R() * 24)); for (let n = 0; n < 3;){ const i = Math.floor(M.R() * 6); if (a[i] !== 31){ a[i] = 31; n++; } else if (a.every(v => v === 31)) break; } return a; };
/* 整座城市第一次關燈 */
ST.lightsOut = async g => {
  const B = [[-20, 210, 62], [34, 170, 54], [80, 236, 50], [122, 150, 46], [164, 60, 84], [242, 176, 48], [284, 214, 56], [330, 158, 52], [372, 226, 60]], W = []; let s = '', n = 0; const O = '#241d44';
  for (const [x, y, w] of B){ s += `<path d="M${x} 410V${y + 16}q0 -16 16 -16h${w - 32}q16 0 16 16V410z" fill="#4c4482" stroke="${O}" stroke-width="4"/><path d="M${x + 6} ${y + 12}h${w - 12}" stroke="#7a70b8" stroke-width="3" stroke-dasharray="6 6" fill="none"/>`; const c = Math.max(2, Math.round((w - 16) / 15)), g0 = (w - c * 9) / (c + 1); for (let j = 0; y + 26 + j * 19 < 392; j++) for (let i = 0; i < c; i++) W.push([x + g0 + i * (9 + g0), y + 26 + j * 19]); }
  const order = W.map((_, i) => i).sort((a, b) => M.hash2(a, 3) - M.hash2(b, 3)); const at = []; order.forEach((k, i) => { at[k] = i; }); W.forEach(([x, y], i) => { s += `<rect class="w" style="--i:${at[i]}" x="${x.toFixed(1)}" y="${y}" width="9" height="11" rx="2.500"/>`; n++; });
  const vis = Math.min(400, 400 * U.h / Math.max(1, U.w)), top = 400 - vis;   // 橫的畫面上面會切掉，月亮和星星放低一點
  let st = ''; for (let i = 0; i < 46; i++){ const x = M.hash2(i, 1) * 400, y = top + M.hash2(i, 2) * vis * .58, r = 1.6 + M.hash2(i, 5) * 2.6; st += `<path class="s" style="--i:${i}" d="M${x} ${y - r * 2}l${r * .6} ${r * 1.4} ${r * 1.4} ${r * .6} -${r * 1.4} ${r * .6} -${r * .6} ${r * 1.4} -${r * .6} -${r * 1.4} -${r * 1.4} -${r * .6} ${r * 1.4} -${r * .6}z"/>`; }
  const el = U.stage(`<svg class="m-ct" viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect x="-400" y="-400" width="1200" height="900" fill="#2c2660"/>${st}<circle class="s mo" cx="318" cy="${(top + vis * .17).toFixed(1)}" r="${(vis * .065).toFixed(1)}"/>${s}</svg>`, 'night'); await U.fade(false, '#1c1838', 700);
  await g.say('雲朵市的窗戶，每天晚上都是亮的。'); el.classList.add('off'); M.sfx('switch'); const t0 = performance.now(); await g.say('這天晚上，一盞、兩盞、三盞……'); await g.wait(M.calm() ? 0 : Math.max(0, W.length * 13 + 420 - (performance.now() - t0))); await g.say('……全部都暗了。'); el.classList.add('st'); M.sfx('m:twinkle'); await g.wait(M.calm() ? 0 : 1300); await g.say('然後大家才看到，原來天上有這麼多星星。'); await g.say('整座城市，一起打了一個好大的哈欠。'); await U.fade(true, '#1c1838', 900); U.stage(null);
};
ST.morning = async g => {
  const p = 'piggy', [x, y] = M.loc('cloud', 12, 16); g.set('hqok'); G().party.forEach(M.heal); M.W.enter('out', x, y, 'u', {quiet: 1}); const e = g.add('piggy', x + 2, y, 'l', {id: 'pig'}); await Promise.race([M.W.wait, g.wait(1500)]); await g.wait(500); await U.fade(false, '#1c1838', 700);
  await g.say('隔天早上。'); M.sfx('m:bell'); await g.shake(600); await g.say('「噹————」\n每個鎮的大鐘，在同一個早上，全部都響了。'); g.face('me', e); g.face(e, 'me');
  await g.say('不是我要講啦。', p); await g.say('睡覺這個東西，成本零元，賺的……算不出來。', p); await g.say('一百分。', p); await g.say('鐘都還回去了。運費我出的。你看看，多貴。……好啦好啦，本來就應該還。', p); await g.say('失眠團今天開始改名叫【早睡團】。九點熄燈，遲到的扣鈕扣。', p);
  await g.say('這個給你。不是謝禮，是投資。', p); await g.money(5000); await g.give('honeypot', 3); await g.say('……不用還啦。', p); await g.say('喔對，守【冠軍之路】的人也睡飽了，東邊的路開了。去啦去啦。', p); await M.pinAll(g, 'g', {t: '火腿從口袋裡拿出一把小別針。說是關燈的人，都有份。'}); await ST.lead(g, p, '你要出去玩的話，也可以帶本博士去。我很會殺價。'); await U.fade(true, null, 260); g.rm(e); M.W.refresh(); await U.fade(false, null, 260); g.music(); M.save(1);
};
ST.bossLate = async g => {
  const p = 'piggy'; if (ST.caseTalk && await ST.caseTalk(g, p)) return; if (G().lead === p){ if (F('bk') && await g.ask('桌上放著自己的簿子。要看嗎？')) return ST.bank(g); } else if (!F('bk0')) return ST.bank(g); else if (await g.ask('欸，來了喔。簿子要不要拿出來？', p, {yes: '放鈕扣、拿鈕扣', no: F('hof') ? '不是這個' : '聊聊天'})) return ST.bank(g); if (F('hof') && await g.ask('不是我要講啦，冠軍了喔。再打一場？我出場費算你便宜。', p)){ await g.say('好，計分重新開始！', p); const r = await M.trainer('re_piggy', g.E('piggy'), {again: 1}); if (r === 'win') await g.say('……九十九分。一分是怕你驕傲。', p); return; }
  await g.say('不是我要講啦，你看看這棟樓。關燈以後，電費少一半。賺到了。', p); if (!F('hof')) await g.say('去【冠軍之路】了沒？那邊的草叢九十分，風景九十五分。', p); else await g.say('鈕扣他們還是有幫我顧。……我每天都有數。一顆都沒少。', p);
};
ST.nosleep = async (g, e) => {
  await g.say('無眠獸趴著睡覺。身體比之前小了一點。'); if (!await g.ask('要叫牠起來玩嗎？')) return g.say('……還是讓牠睡吧。'); M.sfx('cry:60'); await g.hop(e); const r = await M.wild(60, 45, {legend: 1, bgm: 'legend', mk: {iv: ST.ivL()}}); if (r === 'catch'){ g.set('got60'); M.W.refresh(); await g.say('牠進去以後，馬上又睡著了。看起來很喜歡裡面。'); } else await g.say('牠打了個哈欠，趴回去繼續睡了。');
};

/* ================= 皮蛋最後一戰 ================= */
ST.rival4 = async g => {
  const me = M.W.p, p = 'dog', e = await ST.rivalIn(g, 0, -6); await g.say('汪！汪汪汪！{me}！', p); await g.to(e, me.x, me.y - 1, {ms: 110}); g.face('me', 'u'); g.face(e, 'd'); await g.say('我就知道你會來！我等了一個小時！跑了四十圈！', p); await g.say('我現在每天都有睡！睡十個小時！我真的變強了！真的！', p); if (F('espr1')) await g.say('上次我們一隊，超好玩的！可是今天要當對手！對手也好玩！', p); await g.say('最後一次！在塔前面比！比完我們就、就……還是好朋友！汪！', p); await ST.snack(g, '先等一下！你爬上來很累對不對！一起吃完再比！這樣才公平！');
  T.rival4.m[4] = [ST.rivMon(2), 47]; await M.trainer('rival4', e); if (!F('t_rival4')){ g.rm(e); return; }
  g.set('rival4'); await g.say('……輸了。', p); await g.emote(e, 'dots', 900); await g.say('可是一點都不難過！為什麼！', p); await g.say('因為你好強！你是我朋友！朋友很強，就是我也很強！汪！', p); await g.say('……嗯。', 'sloth'); await g.give('fullset', 2); await g.say('上面就是【星星塔】！冠軍是龍龍！牠超強！可是牠房間超亂！', p); await g.say('我在下面幫你加油！我會一直叫！塔頂也聽得到！', p); await ST.lead(g, p, '以後也可以換我走前面！我超會走前面！'); await g.walk(e, 'uuuuuuu', {ms: 100, ghost: 1}); g.rm(e); g.music(); M.save(1);
};

/* ================= 四天王 ================= */
const E4 = {
  e4a: {pre: ['哈囉哈囉～歡迎來到星星塔。我是麻糬，四天王的第一個。', '不要看我軟軟的喔。黏上來，就甩不掉了～'], win: ['樓梯開了喔。下一位是栗子。話很少，可是很準時。', '打贏過的房間不用再打，累了就下去睡一下再上來。慢慢來～'], aft: '栗子在樓上。等人的時候會一直看手錶喔～', re: '呀，又來玩了？要再黏一次嗎？', ra: '好開心～明天也來嘛。'},
  e4b: {pre: ['……你遲到三分鐘。', '栗子。白天送信，晚上守這裡。', '收件人：挑戰者。內容物：一場硬仗。請簽收。'], win: ['下一站，雪球。小心地滑。', '……你走路很慢。可是每一步都有到。'], aft: '……再不上去，要算逾期了。', re: '又有你的包裹。要簽收嗎？', ra: '……本件退回。下次再送。'},
  e4c: {pre: ['又見面了。小木屋的熱可可，好喝嗎？', '今天沒有可可，也沒有棉被。', '不過打完會很好睡的。我保證。'], win: ['最後一位是楓。那邊很暖和，去吧。', '等你下山，我再煮一鍋可可。'], aft: '往上走就不冷了。楓的房間很暖和。', re: '回來喝可可嗎？還是……回來打一場？', ra: '還是你比較會保暖。'},
  e4d: {pre: ['你來了。我是楓，四天王的最後一個。', '葉子變紅，不是因為老了。是因為準備好要睡一整個冬天。', '睡之前，要好好燒一次。來吧。'], win: ['上面，就是冠軍的房間。', '……先提醒你，有點亂。小心腳下的彈珠。'], aft: '上去吧。上面有個孩子等你等很久了。', re: '葉子又紅了。再燒一次？', ra: '好暖和。可以睡了。'},
};
ST.e4 = async (g, e, id) => {
  const D = E4[id], X = T[id], N = X.n, o = {who: X.k}, bit = 2 << 'abcd'.indexOf(id[2]); if (F('t_' + id)){ if (F('lgr') && !(F('lgr') & bit)){ await g.say(AGN[id][0], N, o); if (await M.trainer('re_' + id, e, {again: 1}) !== 'win') return; M.setF('lgr', F('lgr') | bit); M.sfx('switch'); await g.say(AGN[id][1], N, o); M.save(1); return; } if (F('hof') && await g.ask(D.re, N, o)){ const r = await M.trainer('re_' + id, e, {again: 1}); if (r === 'win') await g.say(D.ra, N, o); return; } return g.say(F('hof') ? D.ra : D.aft, N, o); }
  for (const s of D.pre) await g.say(s, N, o); await M.trainer(id, e); if (!F('t_' + id)) return; M.W.refresh(); M.sfx('switch'); for (const s of D.win) await g.say(s, N, o); M.save(1);
};
/* ================= 冠軍：龍龍 ================= */
ST.champ = async (g, e) => {
  const p = 'dino'; if (F('t_dino')){ if (ST.leafEnd && await ST.leafEnd(g, e)) return; if (!F('hof') || F('lgr') === 63) return g.say('快去快去！名人堂在樓上！貓咪老師在等你！牠說牠沒有在等！', p); if (F('lgr')) return ST.champ2(g, e); if (await g.ask('嘿嘿！又來了！要不要再打一場？我有新的計畫喔！', p)){ const r = await M.trainer('re_dino', e, {again: 1}); await g.say(r === 'win' ? '計畫三十八也失敗了！沒關係，我還有三十九！' : '嘿嘿嘿！計畫成功！再來再來！', p); } else await g.say('那我繼續想計畫。……窗戶真的不是我弄的。', p); return; }
  if (!F('dino1')){ g.set('dino1'); await g.say('欸欸欸！有人來了！快快快，把紙箱藏起來！', p); await g.hop(e); await g.say('……來不及了！嘿嘿！', p); await g.say('歡迎歡迎！我就是冠軍，龍龍！', p); await g.say('……窗戶破了。', 'sloth'); await g.emote(e, '!'); await g.say('真的不是我！是球自己要出去的！', p); await g.say('我跟你說，我在這裡等了好久喔。大家都爬到一半，就回去睡覺了。', p); await g.say('四天王又叫我不要亂丟紙飛機。好無聊。', p); await g.say('所以！我有一個計畫！第三十七號！', p); await g.say('「打贏我的人，要當我的朋友。打輸的人，也要當我的朋友。」怎麼樣！', p); await g.say('……兩個都一樣。', 'sloth'); }
  await g.say('對啊！吼～～～開始囉！', p); await M.trainer('dino', e); if (!F('t_dino')) return; M.W.refresh();
  await g.say('我跟你說，我一點都不難過喔。', p); await g.emote(e, 'dots', 900); await g.say('……一點點。可是，更多的是開心。', p); await g.say('因為終於有人，陪我玩到最後了。', p); await g.say('後面的樓梯開了！去【名人堂】！你的夢獸要記在裡面！', p); await g.say('然後下來再跟我玩！約好了喔！吼～', p); M.save(1);
};
/* ================= 名人堂 ================= */
/* 再登記一次（通關後）：星星塔大廳的人說好了就開始，四位打完、龍龍打完，換現在這一隊進名人堂。lgr 1＝開始了、2 4 8 16＝四位、32＝龍龍。累了可以下去休息，打過的不用再打 */
const AGN = {
  e4a: ['哈囉哈囉～又要登記呀？這次帶了誰呢？', '黏～不住～。下一位是栗子喔。'], e4b: ['……重複掛號。請簽收。', '……已投遞。下一站，雪球。'],
  e4c: ['又爬上來啦。手冰不冰？先打一場，會暖起來。', '暖和了吧。楓在上面等你。'], e4d: ['葉子又紅了一次。你也又來了一次。', '真好。去吧。那孩子在上面，等得跳來跳去。']};
const lgLeft = () => ['a', 'b', 'c', 'd'].filter((_, i) => !(F('lgr') & 2 << i)).map(k => T['e4' + k].n);
ST.again = async g => {
  const o = {who: 'acef'}, s = t => g.say(t, '塔的人', o); if (!F('hof')){ await s('樓上是四天王的房間，一間接一間。'); return s('打贏的房間會記得你，累了隨時可以下來休息。……我們不想看到有人累倒在樓梯上。'); }
  if (F('lgr')){ const l = lgLeft(); if (F('lgr') === 63) return s('就差最後一步了。名人堂的機器，已經在暖機了。'); await s(l.length ? `還有${l.join('、')}，再來是龍龍。慢慢來，不用趕。` : '四位都打完了！剩下龍龍。聽說他又有新計畫了。'); if (await g.ask('這一次，要先不登記了嗎？', null, {yes: '先不要了', no: '繼續'})){ M.setF('lgr', 0); await s('沒關係。想登記的時候，再來說一聲。'); M.save(1); } return; }
  await s('冠軍，歡迎回來！四天王又睡飽了。'); if (!await g.ask('要從一樓再走一次，把【現在這一隊】登記到名人堂嗎？')) return s('好的。單獨找誰打一場，也可以直接上去。');
  M.setF('lgr', 1); await s('那就從麻糬開始。四位都打贏，再去找龍龍。'); await s('累了可以下來休息，打過的不用重打。'); M.save(1);
};
ST.champ2 = async (g, e) => {
  const p = 'dino', l = lgLeft(); if (l.length) return g.say(`欸欸欸！你漏掉${l.join('、')}了！先去找他們！這個順序是我排的，排了好久！`, p);
  await g.say('又來了！嘿嘿！計畫第四十二號！', p); await g.say('「一直玩，玩到有人想睡覺為止。」開始！', p); if (await M.trainer('re_dino', e, {again: 1}) !== 'win') return g.say('嘿嘿嘿！四十二號成功了！可是你還可以再來！真的！', p);
  M.setF('lgr', 63); M.setF('hofrun'); M.W.refresh(); await g.say('輸了！可是好好玩！', p); await g.say('快上去快上去！那台機器，從早上就一直嗶嗶叫！', p); M.save(1);
};
ST.hall2 = async g => {
  const p = 'nyanko', P = G().party, n = (G().hof || 1) + 1, old = String(G().hofT || '').split('|').map(x => x.split(':')[0]), nw = P.filter(m => !old.includes(String(m.no))).length, me = M.DOLL[M.G.lead];
  M.bgm('hall'); g.face('me', 'u'); await g.say(n === 2 ? '又是你。……本大爺又剛好在附近。' : n === 3 ? '第三次。這裡有幾階樓梯，本大爺已經會背了。' : M.pick(['又來了。本大爺的點心才吃到一半。', '你們再來幾次，機器的按鈕就要磨平了。', '……本大爺只是在這裡睡午覺。這裡很安靜。本來很安靜。']), p);
  await g.say(nw === P.length ? '整隊都換了。這幾個，本大爺也順便記一下。' : nw ? '多了幾張新的臉。站過來一點，機器照不到。' : '還是同一隊。……感情這麼好。哼。', p);
  await U.fade(true, '#fff6da', 420); U.stage(`<div class="m-hf all"><i></i><div class="gp">${P.map(m => `<span>${M.imgTag(m.no, {sh: m.sh})}</span>`).join('')}</div><img class="me" src="${M.dollSrc(M.G.lead)}" alt=""><b>${me.n}和朋友們</b><small>第 ${n} 次　走了 ${G().steps.toLocaleString()} 步　圖鑑 ${M.dexN()} 種</small></div>`, 'hof'); M.sfx('get'); await U.fade(false, '#fff6da', 420); await g.say(`嗶嗶。第 ${n} 次登記完成。\n「恭喜。還是請去睡覺。」`); await U.fade(true, '#fff6da', 300); U.stage(null); await U.fade(false, '#fff6da', 300);
  G().hof = n; G().hofT = P.map(m => [m.no, m.lv, m.sh ? 1 : 0, m.nick || ''].join(':')).join('|'); M.setF('lgr', 0); M.setF('hofrun', 0); await M.pinAll(g, 'c', {t: '機器叮了一聲，又掉出幾枚小小的別針。'}); if (!M.did('t_hall')){ M.done('t_hall'); await g.say('這個拿去。本大爺吃不下了。', p); await g.give(M.dayPick('hall', ['dream', 'ppup', 'honeypot', 'gold'])); }
  await g.say('好了。樓梯很長，本大爺走前面。……不是怕你跌倒。', p); P.forEach(M.heal); await U.fade(true, '#1c1838', 500); M.W.enter('tw1', 9, 5, 'd', {quiet: 1}); await Promise.race([M.W.wait, g.wait(1500)]); M.save(1); await U.fade(false, '#1c1838', 500); g.music();
};
ST.hallIn = async g => { if (F('lgr') === 63 && F('hof')){ await g.walk('me', 'uuuu'); return ST.hall2(g); } if (!F('t_dino') || F('hof')) return; await g.walk('me', 'uuuu'); await ST.hall(g); };
ST.hall = async g => {
  if (F('hof')) return F('lgr') === 63 ? ST.hall2(g) : undefined; const p = 'nyanko', P = G().party, me = M.DOLL[M.G.lead]; M.bgm('hall'); g.face('me', 'u'); await g.say('哼。來了。', p); await g.emote('me', '!'); await g.say('本大爺只是剛好在附近。從研究所走上來，剛好。', p); await g.say('……爬了三百二十一階。麻煩死了。', p); await g.say('站好。夢獸也站好。這台機器會把你們記下來。', p);
  await U.fade(true, '#fff6da', 420); for (const m of P){ const d = M.DEX[m.no]; U.stage(`<div class="m-hf"><i></i><div class="pc">${M.imgTag(m.no, {sh: m.sh})}</div><b>${U.esc(M.nameOf(m))}</b><span>${d.t.map(t => U.type(t)).join('')}</span></div>`, 'hof'); await U.fade(false, '#fff6da', 260); M.sfx('cry:' + m.no); await g.say(`【${M.nameOf(m)}】　Lv.${m.lv}\n在「${m.at || '某個地方'}」成為朋友。`); await U.fade(true, '#fff6da', 220); }
  U.stage(`<div class="m-hf all"><i></i><div class="gp">${P.map(m => `<span>${M.imgTag(m.no, {sh: m.sh})}</span>`).join('')}</div><img class="me" src="${M.dollSrc(M.G.lead)}" alt=""><b>${me.n}和朋友們</b><small>走了 ${G().steps.toLocaleString()} 步　${M.fmtT(G().sec)}　圖鑑 ${M.dexN()} 種</small></div>`, 'hof'); M.sfx('get'); await U.fade(false, '#fff6da', 420); await g.say('嗶嗶。登記完成。\n「恭喜。請去睡覺。」'); await U.fade(true, '#fff6da', 300); U.stage(null); await U.fade(false, '#fff6da', 300);
  G().hof = (G().hof || 0) + 1; G().hofT = P.map(m => [m.no, m.lv, m.sh ? 1 : 0, m.nick || ''].join(':')).join('|'); g.set('hof'); await g.say('……恭喜。', p); await M.pinAll(g, 'c', {t: '機器叮了一聲，掉出幾枚小小的別針。'}); await g.say('說完了。不要一直看本大爺。', p); await g.say('回家吧。你眼睛都快閉起來了。', p); if (!F('hofcoin')){ g.set('hofcoin'); ST.coins(100); } g.set('lead_dino'); g.set('lead_nyanko');
  await U.fade(true, '#1c1838', 900); await ST.credits(g); const b = g.E('prof2'); if (b) g.rm(b); G().party.forEach(M.heal); G().back = {map: 'out', x: 5, y: 8}; G().rest = null; M.W.enter('home2', 2, 4, 'd', {quiet: 1}); await Promise.race([M.W.wait, g.wait(1500)]); M.save(1); await U.fade(false, '#1c1838', 1200); await g.emote('me', 'zz', 900); await g.say('……嗯？', 'sloth'); await g.say('睡過頭了。……還好。', 'sloth'); await g.say('枕頭旁邊有一張新的紙條。是小窩主人的字。'); await g.say('「辛苦了。飯在鍋子裡，先睡沒關係。」'); await g.say('……喔。', 'sloth'); await g.say('（可以換龍龍和貓咪老師當主角了。打贏過的館主和四天王，都可以再打一次。\n貓咪老師好像有話想說，有空去研究所看看。）'); g.music(); M.save(1);
};
/* ================= 片尾 ================= */
const CAST = [['', '被窩地方的大家'], ['nyanko', '「本大爺沒有在等你。剛好醒著而已。」'], ['dog', '在塔下面叫了一整天，聲音啞了。很開心。'], ['egg', '打完那場，睡了三天。現在還在睡。'], ['platy', '今天泡澡：四次。……五次。'], ['moodeng', '「訓練！！」（全身都是泥巴）'], ['snoopy', '新書出版了。一共一頁。賣得很好。'], ['piggy', '九點熄燈。昨天睡了十四個小時。'], ['dino', '計畫第三十八號進行中。請小心窗戶。'],
  ['', '四天王'], ['mochi', '黏在床上，起不來。', '麻糬'], ['chestnut', '今天的信，全部準時送到。', '栗子'], ['snowball', '小木屋又煮好一鍋熱可可。', '雪球'], ['maple', '在數今年掉了幾片葉子。', '楓'], ['', '早睡團（以前叫失眠團）'], ['amer', '改喝熱牛奶了。今天第二杯。', '美式'], ['espr', '講話變慢了。大家終於聽得懂。', '濃縮'], ['grunt', '輪流顧鈕扣。一顆都沒有少。', '團員們'],
  ['', '一路上的人'], ['cocoa', '今天也把棉被鋪好了。', '可可全家'], ['gramps', '被鐘叫醒，然後再睡五分鐘。', '枕頭鎮的鎮長'], ['fisher', '「噓——。……跑掉了。」', '釣魚大叔'], ['mom', '澡堂的水，今天是透明的。', '澡堂老闆娘'], ['cleaner', '燈塔的光，就是在說晚安。', '燈塔的人'], ['kiln', '新的杯子燒好了。有一點歪，很可愛。', '陶藝老師'], ['', '還有'], ['sloth', '……呼。……呼。'], ['', '謝謝你走到這裡。'], ['', '晚安。']];
ST.credits = async g => {
  M.bgm('credits'); const P = G().party, row = ([k, t, n]) => { if (!k) return `<h3>${t}</h3>`; const d = M.isDoll(k) ? M.swapDoll(k) : k; return `<div class="c">${img(d)}<p><b>${n || M.DOLL[d].n}</b>${t}</p></div>`; };
  const el = U.stage(`<div class="m-cre"><div class="rl"><h2>夢獸</h2><h3>被窩地方的冒險</h3><div class="ms">${P.map(m => M.imgTag(m.no, {sh: m.sh})).join('')}</div>${CAST.map(row).join('')}</div></div>`, 'night'), rl = el.querySelector('.rl'), box = el.querySelector('.m-cre'); let y = box.clientHeight, end = false, fast = false; const calm = M.calm();
  const p = U.push(`<div class="m-hd"><b>片尾</b></div><div class="m-ch"><button type="button" data-f="s" data-1>${calm ? '看完了' : '按著快轉'}</button><button type="button" class="bk" data-f="x">跳過</button></div>`, {cls: 'm-choose', click: (t, k) => { if (k === 'x' || calm) end = true; }}); const on = () => { fast = true; }, off = () => { fast = false; }; const bt = p.el.querySelector('[data-f="s"]'); bt.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => bt.addEventListener(k, off));
  if (calm){ box.classList.add('cm'); y = 0; } rl.style.transform = `translateY(${y}px)`; await U.fade(false, '#1c1838', 900);
  if (!M.FAST) await new Promise(ok => { let last = performance.now(); const f = now => { if (!U.root) return ok(); const dt = Math.min(60, now - last); last = now; if (!calm){ y -= dt * box.clientHeight / 9200 * (fast || M.hold.b ? 6 : 1); rl.style.transform = `translateY(${y.toFixed(1)}px)`; if (y < -rl.offsetHeight + box.clientHeight * .52) end = true; } if (end) return ok(); requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await g.wait(calm ? 200 : 1600); U.pop(p); await U.fade(true, '#1c1838', 1200); U.stage(null);
};

/* ================= 通關之後：貓咪老師、月光島、曉光峰 ================= */
const RATE = [[61, ['……61 種。全部。', '本大爺說話算話。你沒有在睡覺。', '……不對。你是一邊睡一邊抓的。更厲害。']], [50, ['只差一點。差哪幾隻，翻圖鑑看空格在哪裡。', '本大爺沒有感動。是打哈欠，流眼淚。']], [40, ['超過一半很多了。', '有些夢獸要晚上才會出來。有些要用釣的。有些要跟你很好，才會長大。']], [30, ['哼。比本大爺上個月睡的時數還多。', '圖鑑裡沒看過的那格，會寫牠大概住在哪裡。']], [20, ['不錯。天上飛的、土裡爬的，都要看。']], [10, ['開始有樣子了。點心吃完了沒，分一個來。']], [0, ['才這樣。草叢又不會咬人。……有時候會。']]];
ST.profLate = async (g, e) => {
  const N = 'nyanko', n = M.dexN(), s = M.seenN();
  if (F('hof') && !F('late1')){
    g.set('late1'); await g.say('來了。冠軍大人。哼。', N); await g.say('本大爺最近觀察到兩件怪事。……躺著觀察的。', N); await g.say('第一件。【泡泡海】東邊有一座【月光島】。半夜會自己發光。', N); await g.say('第二件。【星星塔】旁邊的【曉光峰】。山頂的石頭，一直是熱的。', N); await g.say('古書說，那裡一隻管睡覺，一隻管起床。本大爺想看。可是本大爺不碰水，也不爬山。', N); await g.give('moonbell'); await g.give('sunfan');
    await g.say('還有這兩顆。每天在窗邊排排坐，看你有沒有回來。看得本大爺都不能好好睡。', N); const st = (F('star') || 1) - 1; for (const i of [0, 1, 2]) if (i !== st){ const no = M.STARTERS[i], m = M.make(no, 5, {fr: 120}); m.ball = 'ball'; m.at = '研究所'; g.set('sball' + i); const r = M.catchMon(m); M.sfx('get'); U.stage(`<div class="m-one"><div class="pc">${M.imgTag(no)}</div><b>${M.DEX[no].n}</b></div>`, 'pick'); await g.say(`【${M.DEX[no].n}】也變成夥伴了！${r.box ? '\n（先住到收納箱。）' : ''}`); U.stage(null); } M.W.refresh(); M.W.follow(); await g.say('去吧。……路上小心。不是擔心你，是擔心夢獸。', N); M.save(1); return; }
  if (ST.caseTalk && await ST.caseTalk(g, N)) return; if (F('sailed') && !M.did('t_catd') && await g.ask('……那天吃太飽，不算。要不要再跟本大爺比一場。一天一場，不然會餓。', N)){ const r = await M.trainer('sail_cat', e, {again: 'catd'}); await g.say(r === 'win' ? '……哼。點心吃少了。明天再來。' : '知道厲害了吧。……好了，去吃點心。', N); return; }
  if (!await g.ask(`圖鑑，看過 ${s} 種，抓到 ${n} 種。要本大爺講評嗎？`, N)) return g.say('那就去走走啊。', N); for (const t of RATE.find(r => n >= r[0])[1]) await g.say(t, N);
  if (n >= 61 && !F('dexdone')){ g.set('dexdone'); await g.say('拿去。不准摺到。', N); M.sfx('get'); await g.say('拿到一張手寫的獎狀：\n「夢獸博士（實習）。貓咪老師 印」\n印章是肉球。'); await g.give('gold', 3); ST.coins(100); await g.say('……其實本大爺也沒有全部看過。第 60 號那隻，是看你的才知道的。', N); M.save(1); }
  if (n >= 61 && !M.hasItem('furr')){ await g.say('……等一下。', N); await g.say('貓咪老師抓了抓耳朵。一根毛飄下來，亮亮的。'); await g.say('這個也給你。本大爺的毛。很貴的。', N); await g.give('furr'); M.save(1); }
};
const LG = {
  59: {it: 'moonbell', lv: 50, no: '石頭上刻著一個彎彎的月亮。中間有一個小凹洞，剛好可以掛一個鈴鐺。', ask: '要搖【月光鈴鐺】嗎？', s: 'm:moon', t: ['叮——鈴————', '海面變得好安靜。連浪都不敢翻身。', '月光落在石頭上，慢慢變成一隻動物的樣子……'], back: '眠月麟踩著月光，走回海裡了。\n鈴鐺還在輕輕地響。牠還會再來的。', got: '石頭上的月亮，今天也亮亮的。', place: {k: 'water', ph: 'night', th: 'beach'}, c: '#dfe6ff'},
  61: {it: 'sunfan', lv: 50, no: '檯子上刻著太陽。摸起來暖暖的，好像在等誰搧風。', ask: '要搧【日出扇子】嗎？', s: 'm:fire', t: ['呼————', '山頂的風，忽然有了早餐的味道。', '天邊的雲被燒成橘色。有什麼東西，張開了翅膀……'], back: '曉鳴鳳飛回太陽那邊去了。\n……明天早上，牠還會再來的。', got: '檯子還是暖暖的。遠遠地，聽到一聲「早安」。', place: {k: 'field', ph: 'dawn', th: 'slope'}, c: '#ffe0b0'},
};
const legend = async (g, no) => {
  const L = LG[no], d = M.DEX[no]; if (G().got[no]) return g.say(L.got); if (!M.hasItem(L.it)) return g.say(L.no); await g.say(L.no); if (!await g.ask(L.ask)) return; M.bgm(null); M.sfx(L.s); await g.say(L.t[0]); await g.say(L.t[1]); await U.fade(true, L.c, 900); await U.fade(false, L.c, 700); await g.say(L.t[2]); M.sfx('cry:' + no); await g.shake(500); await g.say(`【${d.n}】出現了！`); const r = await M.wild(no, L.lv, {legend: 1, bgm: 'legend', place: L.place, mk: {iv: ST.ivL()}});
  if (r === 'catch'){ g.set('got' + no); await g.say(no === 59 ? '月光鈴鐺響了一下，然後安靜下來。今天晚上，大家都會睡得很好。' : '扇子上的太陽亮了一下。明天早上，大家都會好好醒來。'); } else await g.say(L.back); M.save(1);
};
ST.moonAltar = g => legend(g, 59); ST.sunAltar = g => legend(g, 61);
const near = (id, x, y, r = 3) => { const p = M.W.p; let q = [x, y]; if (M.AREA[id]){ if (!M.W.map.out) return false; q = M.loc(id, x, y); } else if (M.W.map.id !== id) return false; return Math.abs(p.x - q[0]) <= r && Math.abs(p.y - q[1]) <= r; };
ST.moonbell = async g => { if (near('sea', 28, 7)) return ST.moonAltar(g); M.sfx('m:bell'); await g.say('叮鈴。……很輕、很遠的聲音。'); await g.say('聽說要在【月光島】的石頭前面搖，才會有誰聽見。'); };
ST.sunfan = async g => { if (near('peak', 10, 4)) return ST.sunAltar(g); M.sfx('m:wind'); await g.say('呼。……聞到一點點早上的味道。'); await g.say('聽說要在【曉光峰】的頂端搧，才會有誰醒來。'); };

/* ================= 地圖那一頁的小提示：接下來可以去哪（不催人） ================= */
M.goal = () => {
  const b = G().badge.length; return !F('mine') ? '貓咪老師在研究所等你。藍色屋頂那棟。' : !F('rival1') ? '皮蛋在外面等你。' : !F('demo') ? '往北邊的 1 號小路走走看。' : !F('mayor1') ? '枕頭鎮好像怪怪的。去跟鎮長說話看看。' : !F('clock') ? '去西邊的毛線森林，把大枕頭鐘找回來。' : b < 1 ? '枕頭鎮的道館開了。館主是蛋黃哥。' : !F('rival2') ? '用小剪刀剪開毛線，從毛線森林北邊去曬衣坡。' : !F('platy1') ? '泡泡港的澡堂前面，鴨比好像在煩惱。' : !F('bathok') ? '去澡堂裡面看看，為什麼水變成咖啡色的。' : b < 2 ? '泡泡港的道館可以進去了。館主是鴨比。' : !F('mood1') && b < 3 ? (M.F('lamp') ? '穿過床底洞窟，去泥巴村。' : '床底洞窟很黑。泡泡港燈塔的人好像有燈。') : b < 3 ? '彈跳豬在泥巴村的道館等你。' : !F('plane') ? (F('snp1') ? '在棉花高原找史努比的三張稿紙。' : '從泥巴村往北，去棉花高原。') : !F('rival3') ? '翻過雪山，往東邊走就是雲朵市。' : b < 4 ? '雲朵市的道館。館主是史努比。' : !F('hqok') ? '雲朵市中間那棟失眠團大樓，燈一直沒關。' : !F('rival4') ? '從雲朵市往東，走冠軍之路。' : !F('hof') ? '星星塔。四天王和冠軍在上面。' : !F('late1') ? '貓咪老師好像有話想說。去研究所看看。' : !G().got[59] ? '泡泡海的月光島，晚上會發光。' : !G().got[61] ? '曉光峰的山頂，石頭是熱的。' : !G().got[60] ? '無眠獸還在早睡團大樓的頂樓睡覺。' : M.dexN() < 61 ? `圖鑑還差 ${61 - M.dexN()} 種。慢慢來。` : '全部都走過了。想去哪裡，就去哪裡。';
};
Object.assign(T, {re_piggy: {k: 'piggy', n: '火腿', cl: '', m: [[41, 60], [53, 61], [49, 61], [51, 61], [31, 63, {it: 'crumb', mv: ['quake', 'surf', 'slam', 'amnes']}]], p: 240, big: 1, ai: 3, items: ['fullset'], bgm: 'winboss', last: '最後一隻。九十九分，留一分給你。', end: '好啦好啦，你贏你贏。'}});
})(globalThis.MON = globalThis.MON || {});
