/* 夢獸劇情（二）：枕頭鎮的大鐘、道館、皮蛋第二、三戰、泡泡港澡堂、泥巴村、棉花高原、雪山。
   娃娃的口氣照 docs/gpt/0-全部個性和規則.md：蛋黃哥極短、不用驚嘆號；鴨比慢半拍、有禮貌；彈跳豬每句「！！」；史努比自稱作家。 */
(function(M){
'use strict';
const U = M.ui, F = k => M.F(k), G = () => M.G, ST = M.ST = M.ST || {}, T = M.TR;
const has = (k, d) => typeof globalThis[k] !== 'undefined' ? globalThis[k] : d;

/* ---------- 小窩的幣、家具、徽章、解鎖主角 ---------- */
ST.coins = n => { if (typeof S === 'undefined' || S.coins == null) return 0; S.coins += n; G().cn = (G().cn || 0) + n; if (typeof save === 'function') save(); M.sfx('coin'); U.toast(`小窩的幣多了 ${n} 枚！`); return n; };
/* 冒險才有的家具（js/advfurn.js）：以前拿過的不會再給一次 */
ST.furn = async (g, id, name, lines) => {
  if (F('f_' + id)) return false; g.set('f_' + id); let got = false;
  if (typeof FURN !== 'undefined' && FURN[id] && typeof FURN_OWN !== 'undefined' && !FURN_OWN[id] && !(typeof VISIT !== 'undefined' && VISIT)){ FURN_OWN[id] = 1; got = true; if (typeof newFurnAdd === 'function') try { newFurnAdd(id); } catch (e) {} if (typeof renderTray === 'function') try { renderTray(); } catch (e) {} if (typeof save === 'function') save(); }
  for (const s of lines) await g.say(s); M.sfx('get'); await g.say(got ? `拿到小窩的家具【${name}】了！\n回小窩以後在收納架裡。` : `【${name}】……小窩裡已經有一個了。摸一摸，還是很喜歡。`); return got;
};
ST.badge = async (g, i) => {
  G().badge.push(i); U.hideBox(); M.sfx('get'); U.stage(`<div class="m-bg1"><i></i><img src="${M.badgeUrl(i, 1)}" alt=""><b>${M.BADGE[i]}</b></div>`, 'pick'); await g.say(`{me}拿到【${M.BADGE[i]}】了！`); U.stage(null); if (!M.hasItem('badges')) M.addItem('badges', 1); ST.coins([20, 30, 40, 50][i] || 20);
};
ST.lead = async (g, d, t) => { if (F('lead_' + d) || M.G.lead === d) return g.set('lead_' + d); g.set('lead_' + d); if (t) await g.say(t, d); M.sfx('key'); await g.say(`（可以換${M.DOLL[d].n}當主角了！在「徽章」那一頁換。）`); };

/* ================= 道館：四間共用 ================= */
const GYM = [
  {d: 'egg', pre: ['……蛤。', '你來了喔。鐘一響我就知道今天要動了。……好麻煩。', '我的夢獸跟我一樣，不想動。可是很難推倒。', '快點打完。快點躺回去。'],
    win: ['這個給你。【蛋黃徽章】。', '有徽章，商店會賣你更多東西。……我沒去過，聽說的。'], tm: 'tm_friend', tmt: '還有這個。【好朋友撞】。感情越好越痛。……我教不動，你自己教。',
    key: 'scissors', keyt: ['還有這把。本來是剪指甲的。', '毛線森林擋路的毛線，用它剪。好了，我要睡了。'], ld: '……你走累了可以換我走。開玩笑的。……也不是不行。', aft: ['……又是你。', '毛線森林北邊剪開，就是曬衣坡。好遠。你去就好。'], re: ['……蛤。還要打。', '好啦。打完我要睡三天。'], ra: '……好累。下次不要叫我。'},
  {d: 'platy', pre: ['咦。你來了。', '水變回來了。鴨比已經泡了四次。……五次。', '那個，謝謝你。可是，比賽還是要比喔。鴨比會認真的。', '……啊，這個餅乾是放在櫃台的。不是鴨比拿的。'],
    win: ['咦……輸了。', '好厲害。鴨比的夢獸也說好厲害。這個，【水花徽章】，請收下。'], tm: 'tm_scald', tmt: '還有【燙洗澡水】。有時候會讓對方燒起來。水也可以燒起來喔，很奇怪吧。',
    key: 'tub', keyt: ['然後，這個【泡澡桶】也給你。鴨比有很多個。', '坐在裡面，就可以在水上走。……不可以在裡面睡著。會漂走。鴨比有漂走過。'], ld: '那個……鴨比也想去外面玩水。可以的話，請找鴨比。', aft: ['咦，你好。', '北邊的【床底洞窟】裡面很黑，要有燈才行。燈塔的人好像有多的小夜燈。', '東邊的海也可以去了喔。'], re: ['咦。要再比一次嗎。', '好的。鴨比把餅乾吃完就開始。'], ra: '咦……又輸了。餅乾分你一半。'},
  {d: 'moodeng', pre: ['來了！！終於來了！！我等超久！！', '我剛剛是在訓練！！不是在玩！！泥巴是訓練用的！！', '我的夢獸也訓練了！！每隻都很髒！！代表很強！！', '不准放水！！我也不會！！來！！！'],
    win: ['輸了！！！沒有哭！！是泥巴跑進眼睛！！', '……給你！！【泥巴徽章】！！我自己捏的！！很圓吧！！'], tm: 'tm_dig', tmt: '這個也給你！！【挖地洞】！！躲進去再衝出來！！超帥！！',
    key: '', keyt: ['北邊那坨泥巴是我堆的！！本來要做成山！！', '……擋到你了喔？！我去踩平！！現在就去！！'], ld: '還有！！你要去更遠的地方的話……也不是不能帶我！！是你求我我才去！！', aft: ['路通了吧！！我踩的！！', '上面是【棉花高原】！！風很大！！會飛走！！……我只飛走過一次！！'], re: ['又來了！！我就知道你會想念我！！', '這次不一樣！！我訓練了！！真的那種！！'], ra: '……又輸了！！下次！！下次一定！！'},
  {d: 'snoopy', pre: ['咳咳。讀者，你來了。', '本作家的稿子裡寫著：「第十七章，主角在雲上輸給了王牌飛行員。」', '……好啦其實第十七章還沒寫。你贏了我就要改大綱，很麻煩的。', '那麼，起飛。'],
    win: ['……被打下來了。', '沒關係，王牌飛行員也有迫降的時候。你看過的。'], tm: 'tm_aerial', tmt: '這本【一閃而過】也給你。絕對不會打偏。跟我的截稿日不一樣。',
    key: '', keyt: ['拿去吧，【白雲徽章】是最後一個。四個都齊了，就能走【冠軍之路】。', '……不過編輯，窗外那棟大樓你看到了吧。燈從來沒關過的那棟。', '整個雲朵市都睡不著，就是因為它。……我不敢去。我是作家，不是英雄。', '好啦其實我有一點想去。可是腳在抖。你先去。'], ld: '如果下一章需要一位飛行員……我是說，如果。可以找我。', aft: ['那棟大樓在市中心，叫【失眠團大樓】。門口有保全。', '你要是贏了，我就把你寫進書裡。不用付我錢。……付一點也可以。'], re: ['咳咳。續集要開始了。', '通常續集都比較難看。我會努力讓它好看一點。'], ra: '好，第二集也是你贏。讀者會抗議的。'},
];
ST.GYM = GYM;
ST.gym = async (g, e, i) => {
  const D = GYM[i], d = D.d, on = G().badge.includes(i); if (ST.caseTalk && await ST.caseTalk(g, d)) return;
  if (on){ if (F('hof') && await (async () => { for (const s of [D.re[0]]) await g.say(s, d); return g.ask(`要再跟${M.DOLL[M.swapDoll(d)].n}打一場嗎？`); })()){ await g.say(D.re[1], d); const w = await M.trainer('re_' + d, e, {again: 1}); if (w === 'win') await g.say(D.ra, d); return; } if (!F('hof')) for (const s of D.aft) await g.say(s, d); else await g.say(D.ra, d); return; }
  for (const s of D.pre) await g.say(s, d); await M.trainer(d, e); if (!F('t_' + d)) return;
  for (const s of D.win) await g.say(s, d); await ST.badge(g, i); await g.say(D.tmt, d); await g.give(D.tm);
  for (const [k, s] of D.keyt.entries()){ await g.say(s, d); if (!k && D.key) await g.give(D.key); } await ST.lead(g, d, D.ld); if (ST['gymEnd' + i]) await ST['gymEnd' + i](g, e); M.save(1);
};
ST.gymEnd2 = async g => { g.set('mudclear'); await g.shake(500); await g.say('外面傳來「噗嘰、噗嘰、噗嘰」的聲音。'); await ST.furn(g, 'mudtub', '水牛泡澡桶', ['道館的人推來一個木頭澡盆：「館主說這個也要送你。牠害羞，不敢自己講。」']); };

/* ================= 枕頭鎮：大枕頭鐘 ================= */
ST.pil1 = async g => { g.set('pil1'); await g.say('……好安靜。', 'sloth'); await g.say('整個鎮上，都是打呼的聲音。'); const [x, y] = M.loc('pillow', 15, 13); await g.cam(x + .5, y, 700); await g.say('廣場中間有一個底座。上面什麼都沒有。'); await g.cam(null, null, 500); };
ST.clockbase = async g => { await g.say('底座上刻著：「大枕頭鐘」。'); await g.say('上面只剩下灰塵，圓圓的一圈。鐘不見了。'); };
ST.mayor = async g => {
  const N = '鎮長', o = {who: 'gramps'};
  if (F('clock')){ await g.say('鐘響了，大家就會起床。起床了，才能再睡回去。', N, o); return g.say(G().badge.includes(0) ? '剪刀拿到了？那毛線森林北邊的路就能走了。【曬衣坡】風很大喔。' : '道館也開了。館主看起來不想動，可是很強。去試試看吧。', N, o); }
  if (F('mayor1')) return g.say('西邊就是【毛線森林】。拜託你了，年輕人。……呼……', N, o);
  g.set('mayor1'); await g.say('……呼……呼……喔！醒了醒了。我沒有睡。', N, o); await g.say('年輕人，出大事了。我們鎮的【大枕頭鐘】被偷走了。', N, o); await g.say('沒有鐘聲，大家都不知道什麼時候該起床。你看，全鎮一起睡過頭。', N, o); await g.say('……睡過頭不好嗎。', 'sloth'); await g.say('好是好。可是沒有「該起床了」，就沒有「再睡五分鐘」啊！', N, o); await g.emote('me', '!'); await g.say('……那就糟了。', 'sloth');
  await g.say('半夜有人看到穿黑衣服的人，扛著鐘往西邊的【毛線森林】走。你去幫我們看一下好不好？', N, o); await g.say('館主蛋黃哥也還沒起床，所以道館也沒開。……呼……', N, o);
};

/* ================= 毛線森林：失眠團 ================= */
ST.yarnA = async g => {
  if (F('yclock')) return; const a = g.E('yga'), b = g.E('ygb'); if (!a || !b) return; const A = '失眠團手下', oa = {who: 'grunt'}, ob = {who: 'gruntf'}, [cx, cy] = M.loc('yarn', 9, 27);
  if (!F('yg1')){ g.set('yg1'); M.bgm('team'); await g.cam(cx, cy, 600); await g.say('學長，鐘好重喔。我們可不可以放在這裡就好？', A, ob); await g.say('不行！老大說要，就是要！這座鐘不能再響了！', A, oa); await g.say('只要它不響，就沒有人會起床……咦，那大家不就一直睡嗎？', A, ob); await g.emote(a, 'dots', 900); await g.say('……對耶。', A, oa); await g.cam(null, null, 400); }
  M.bgm('team'); g.face(a, 'me'); g.face(b, 'me'); await g.emote(a, '!'); await g.say('喂！那邊的！看什麼看！', A, oa); await g.say('……那個鐘，是大家的。', 'sloth');
  if (!F('t_yga')){ await g.say('我們是【失眠團】！已經三天沒睡了！什麼都不怕！', A, oa); await M.trainer('yga', a); } if (!F('t_ygb')){ await g.say('換、換我……我打完可以下班嗎？', A, ob); await M.trainer('ygb', b); }
  M.bgm('team'); await g.say('可惡……老大會扣我們鈕扣的……', A, oa); await g.say('學長，我們回家睡覺好不好。', A, ob); await g.say('失眠團不睡覺！走啦！', A, oa); g.set('yclock'); await Promise.all([g.walk(a, 'uuullllll', {ms: 120, ghost: 1}), g.walk(b, 'dllllll', {ms: 120, ghost: 1})]); g.rm(a); g.rm(b); g.music();
  await g.say('他們掉了一張紙條，上面有油漬，聞起來香香的。'); await g.say('「把每個鎮的大鐘都拿來。聲音夠大，就能叫醒【那一隻】。\n——邪惡豬排博士」'); await g.say('……豬排。', 'sloth'); await g.say('這時候，鎮上的人跑過來了。'); await g.say('喔喔！是大枕頭鐘！年輕人，你一個人把他們打跑的？', '鎮長', {who: 'gramps'}); await g.say('來，大家一起推回去。一、二、三——！', '鎮長', {who: 'gramps'});
  await U.fade(true, null, 500); const [x, y] = M.loc('pillow', 15, 15); g.set('clock'); g.set('mayor1'); g.set('pil1'); M.W.enter('out', x, y, 'u', {quiet: 1}); M.W.ents.forEach(e => { if (e.n && e.n.id === 'mayor'){ e.x = e.fx = x - 2; e.d = 'r'; } }); await Promise.race([M.W.wait, g.wait(1500)]); await U.fade(false, null, 500);
  await g.say('大枕頭鐘放回去了！'); M.sfx('m:bell'); await g.shake(700); await g.say('「噹————」'); for (const e of M.W.ents) if (e.n && Math.abs(e.x - x) < 10 && Math.abs(e.y - y) < 9) g.hop(e); await g.wait(500); await g.say('「早安——」「早安！」「……再睡五分鐘。」\n整個鎮都醒了。然後有一半又睡回去了。');
  await g.say('從道館裡傳來一個聲音。「……蛤。早上了喔。」'); await g.say('真是太感謝你了。這是一點心意。', '鎮長', {who: 'gramps'}); await g.give('good', 3); await g.money(800); await g.say('館主也醒了，道館開門了。去跟牠比一場吧。', '鎮長', {who: 'gramps'}); M.save(1);
};
ST.stump = async g => {
  if (F('f_stumptable')) return g.say('樹樁。坐起來剛剛好。旁邊有一圈小小的蘑菇。');
  await ST.furn(g, 'stumptable', '樹墩小桌', ['好漂亮的樹樁。年輪一圈一圈的，像睡午覺的漩渦。', '旁邊躺著一塊已經切好的，上面刻著：「給走累的人。請自己搬回家。」']);
};

/* ================= 皮蛋第二戰（曬衣坡） ================= */
ST.rivalIn = async (g, dx, dy) => { const me = M.W.p, e = g.add('dog', me.x + dx, me.y + dy, dx < 0 ? 'r' : dx > 0 ? 'l' : dy < 0 ? 'd' : 'u', {id: 'riv'}); M.bgm('rival'); return e; };
ST.snack = async (g, t) => { if (G().party.every(m => m.hp >= M.maxHp(m) && !m.st)) return; await g.say(t, 'dog'); G().party.forEach(M.heal); M.sfx('heal'); await g.say('皮蛋把點心分給大家。夢獸們的精神全滿了！'); };
ST.rival2 = async g => {
  const me = M.W.p, e = await ST.rivalIn(g, 7, 0), p = 'dog'; await g.say('汪！汪汪！{me}——！', p); await g.to(e, me.x + 1, me.y, {ms: 120}); g.face('me', 'r'); g.face(e, 'l');
  await g.say('你有徽章了！我也有徽章了！我們一樣！汪！', p); await g.say('我抓到會麻麻的了！我被麻了三次！三次都好好玩！', p); await g.say('比！現在比！在這裡比！襪子當觀眾！', p); await ST.snack(g, '等一下！你的夢獸累累的！先吃這個！我藏的！……有一點口水！'); T.rival2.m[2] = [ST.rivMon(1), 16]; await M.trainer('rival2', e); if (!F('t_rival2')){ g.rm(e); return; }
  g.set('rival2'); await g.say('輸了——！汪！你好強！你什麼時候練的！你不是都在睡覺嗎！', p); await g.say('……有時候沒有睡。', 'sloth'); await g.say('這個給你！我挖洞挖到的！還有一點土！', p); await g.give('honey', 2); await g.say('前面是【泡泡港】！可以泡澡！可以玩水！我要去玩水！先走了！汪！', p); await g.walk(e, 'rrrrrrrr', {ms: 110, ghost: 1}); g.rm(e); g.music(); M.save(1);
};

/* ================= 泡泡港：澡堂的水變成咖啡 ================= */
ST.platyOut = async g => {
  const p = 'platy'; if (F('platy1')) return g.say(F('bathin') ? '門口的人睡著了。現在可以進去了。……鴨比在這裡幫你加油。' : '裡面的人，好像都很想睡，可是不睡。好奇怪喔。', p);
  g.set('platy1'); await g.say('咦。……你好。', p); await g.say('那個，水的顏色怪怪的。鴨比喝了一口，苦苦的。', p); await g.say('然後鴨比就睡不著了。已經兩天了。', p); await g.say('道館的水也變成這樣。夢獸不肯下去，所以不能比賽。……對不起喔。', p); await g.say('裡面有穿黑衣服的人，他們說不可以進去。可是，那是大家的澡堂。', p); await g.say('……我去看看。', 'sloth'); await g.emote('platy', '!'); await g.say('咦。真的嗎。', p);
};
ST.bathGuard = async (g, e) => {
  const N = '失眠團手下', o = {who: 'grunt'}; await g.say('站住！澡堂現在……', N, o); await g.say('……現在……是我們的……', N, o); await g.emote(e, 'zz', 900); await g.say('……呼……', N, o); await g.say('睡著了。站著睡著了。'); await g.say('……晚安。', 'sloth'); await g.say('{me}輕輕把他推到旁邊。'); await U.fade(true, null, 240); g.set('bathin'); M.W.refresh(); await U.fade(false, null, 240);
};
ST.amer1 = async (g, e) => {
  if (F('bathok') || !e) return; const N = '美式', o = {who: 'amer'}; g.face(e, 'me'); g.face('me', e);
  if (!F('t_amer1')){
    if (!F('am1')){ g.set('am1'); await g.say('……誰。', N, o); await g.say('等一下，我先喝完這杯。……今天第十一杯。', N, o); await g.say('我是失眠團的幹部，【美式】。名字是老大取的，他說苦苦的很適合我。', N, o); await g.say('為什麼要把洗澡水變成咖啡。', 'sloth'); await g.say('大家越睡不著，【那一隻】就會長得越大。等牠醒了，全世界都不用睡覺。多好。', N, o); await g.say('……不好。', 'sloth'); }
    await g.say('你看你，眼睛都快閉起來了。來，我幫你提神！', N, o); await M.trainer('amer1', e); if (!F('t_amer1')) return;
  }
  M.bgm('team'); await g.say('……隨便你。反正，我也好想泡一次普通的澡。', N, o); await g.emote(e, 'sweat'); await g.say('不對，剛剛那句不算。', N, o); await g.say('老大在【雲朵市】那棟大樓的最上面。我可沒有告訴你喔。撤退！', N, o); await U.fade(true, null, 300); g.rm(e); g.put('me', 8, 4, 'u'); await U.fade(false, null, 300);
  await g.say('{me}把鍋爐從「咖啡」轉回「熱水」。'); M.sfx('switch'); await g.wait(200); g.set('bathok'); M.W.refresh(); M.W.redraw(); await g.shake(600); await g.say('咕嚕咕嚕咕嚕……\n咖啡色的水，慢慢變回透明的了！'); g.music(); const d = g.add('platy', 6, 8, 'r', {id: 'pl2'}); await g.walk(d, 'ruru', {ms: 280}); g.face('me', d); g.face(d, 'me');
  await g.say('咦。……水回來了。', 'platy'); await g.say('可以泡了。真的可以泡了。', 'platy'); await g.hop(d); await g.say('鴨比要先去道館放水。等一下，請來跟鴨比比賽。', 'platy'); await g.say('……比完可以一起泡嗎。', 'platy'); await U.fade(true, null, 260); g.rm(d); await U.fade(false, null, 260); ST.coins(20); M.save(1);
};
ST.boiler = async g => { if (F('bathok')) return g.say('鍋爐咕嚕咕嚕的。溫度剛剛好。'); await g.say('鍋爐的旋鈕上寫著：「冷水／溫水／熱水／咖啡」。'); await g.say('……還有這種選項喔。', 'sloth'); };
ST.bathMom = async g => {
  const N = '澡堂老闆娘', o = {who: 'mom'}; if (!F('bathok')) return g.say('客人對不起，今天只有咖啡……裡面那些人把水都換掉了。', N, o);
  if (!F('bathgift')){ g.set('bathgift'); await g.say('水回來了！是你幫忙的吧？哎呀，謝謝你！', N, o); await g.give('cake', 3); await g.say('以後來這裡泡澡都不用錢。夢獸也一起進來。', N, o); }
  if (!await g.ask('要不要泡一下再走？', N, o)) return g.say('好，路上小心，頭髮要吹乾。', N, o); await U.fade(true, '#bfe6f7', 420); M.sfx('splash'); G().party.forEach(M.heal); await g.wait(500); M.sfx('heal'); await g.wait(900); await U.fade(false, '#bfe6f7', 420); await g.say('全身熱呼呼的。夢獸們的精神也全滿了！');
};
ST.rodman = async g => {
  const N = '釣魚大叔', o = {who: 'fisher'}; if (M.hasItem('rod')) return g.say(M.G.got[29] ? '……那是，翻身龍王！我就說牠會醒的！我就說嘛！' : '站在水邊按 A，選「釣魚」就可以了。【鹹魚】要是釣到了，好好養牠。牠會醒的。', N, o);
  await g.say('噓——。', N, o); await g.wait(500); await g.say('……跑掉了。', N, o); if (!await g.ask('你也想釣釣看嗎？', N, o)) return g.say('釣魚很像睡覺喔。不動，等就好了。你應該很會。', N, o); await g.say('好！我有很多支，這支給你。', N, o); await g.give('rod'); await g.say('站在水邊按 A，選「釣魚」。釣到什麼要看牠們的心情。', N, o);
};
ST.lightman = async g => {
  const N = '燈塔的人', o = {who: 'cleaner'}; if (F('lamp')) return g.say('晚上看到燈塔的光，就是我在跟你說晚安。', N, o); await g.say('歡迎。……哈啊——。', N, o); await g.say('晚上要有人醒著看燈。我看了十二年了。', N, o); await g.say('……都不睡嗎。', 'sloth'); await g.say('睡啊，白天睡。窗簾拉起來就是晚上了。', N, o); await g.say('你要走【床底洞窟】吧？每天都有人在裡面撞到頭。這個你拿去。', N, o); await g.give('lamp'); await g.say('半夜起來上廁所也可以用。', N, o);
};

/* ================= 泥巴村：找到在「訓練」的彈跳豬 ================= */
ST.moodOut = async (g, e) => {
  const p = 'moodeng'; await g.say('啪嗒、啪嗒、啪嗒、啪嗒——'); await g.hop(e); await g.hop(e); g.face(e, 'me'); await g.emote(e, '!'); await g.say('你！！你看到什麼了！！', p); await g.say('……玩泥巴。', 'sloth'); await g.say('這是訓練！！！訓練！！！', p); await g.say('泥巴很重！！在裡面跑會變強！！科學的！！', p); await g.say('……臉上也有。', 'sloth'); await g.say('臉也要訓練！！', p); await g.emote(e, 'dots', 700);
  await g.say('等等！！你後面那隻！！你是來挑戰道館的對不對！！', p); await g.say('早說嘛！！我去準備！！你慢慢走！！不准看我擦腳！！', p); M.sfx('m:mud'); g.set('mood1'); await g.walk(e, 'uuuuuuull', {ms: 110, ghost: 1}); g.rm(e); await g.say('泥巴腳印一路延伸到道館。');
};
/* ================= 棉花高原：史努比的稿紙 ================= */
ST.planeWreck = async g => { await g.say('一台長得很像狗屋的飛機。螺旋槳上黏滿了棉花。'); await g.say('門口有一個碗，上面寫著：「編輯請勿餵食。」\n……把整條路都擋住了。'); };
const pages = () => (F('pg1') ? 1 : 0) + (F('pg2') ? 1 : 0) + (F('pg3') ? 1 : 0);
ST.snoopyOut = async (g, e) => {
  const p = 'snoopy', n = pages(); if (!F('snp1')){
    g.set('snp1'); await g.say('咳咳。這位讀者，請小心，不要踩到稿紙。', p); await g.say('……已經沒有稿紙了。', p); await g.say('本作家正在寫一本鉅作：《在那個又黑又有暴風雨的夜晚，狗屋飛了起來》。', p); await g.say('寫到一半，真的來了一陣風。狗屋掉下來，稿紙飛走三張。', p); await g.say('……怎麼不去撿。', 'sloth'); await g.say('作家是不能離開書桌的。這是規定。', p); await g.emote(e, 'sweat'); await g.say('……好啦其實是我剛剛迫降，腳還在抖。', p); await g.say('三張都在這片高原上。白白的，亂飛的就是。拜託你了，讀者。', p); M.W.refresh(); return; }
  if (n < 3) return g.say(n ? `還差 ${3 - n} 張。沒有它們，讀者就不知道暴風雨有沒有停。` : '還沒有找到嗎。沒關係，靈感也常常不見。', p);
  await g.say('三張都在！讓我檢查一下……', p); await g.say('第一頁：「在那個又黑又有暴風雨的夜晚」。第二頁：空白。第三頁：畫了一根骨頭。', p); await g.say('……傑作。', p); M.addItem('page', -3); await g.say('謝謝你，讀者。本作家把第二頁摺成這個送你。反正是空白的。', p); await g.give('plane'); await g.say('去過的鎮，丟出去它就會帶你去。打開【地圖】就可以用。', p);
  await g.say('那麼，王牌飛行員要回【雲朵市】的道館了。……對，我也是館主。兼差的。', p); await g.say('山上很冷，圍巾要繞兩圈。再會，讀者。', p); M.sfx('fly'); await U.fade(true, '#ffffff', 420); g.set('plane'); g.rm(e); M.W.refresh(); await U.fade(false, '#ffffff', 420); await g.say('狗屋搖搖晃晃地飛起來，往北邊去了。……路通了。'); M.save(1);
};
ST.page = async (g, i) => {
  if (i === 3){ await g.say('一隻【數數羊】把稿紙墊在屁股下面，睡著了。'); if (!await g.ask('要把牠叫醒嗎？')) return; M.sfx('cry:42'); await g.say('數數羊醒了！牠從一開始重新數！'); await M.wild(42, 30, {where: 'g', noRun: 1}); }
  g.set('pg' + i); M.addItem('page', 1); M.W.refresh(); M.sfx('item'); await g.say(['', '一張稿紙。「在那個又黑又有暴風雨的夜晚，」……沒有下面了。', '一張稿紙。空白的。角落有一個淺淺的腳印。', '一張稿紙，溫溫的。上面畫了一根骨頭，畫得很認真。'][i], null, {ic: 'page'}); const n = pages(); await g.say(n < 3 ? `找到第 ${n} 張稿紙了！還有 ${3 - n} 張。` : '三張稿紙都找到了！拿回去給史努比吧。');
};
/* ================= 雪山：皮蛋第三戰、雪球小木屋 ================= */
ST.rival3 = async g => {
  const me = M.W.p, e = await ST.rivalIn(g, -7, 0), p = 'dog'; await g.say('汪！{me}！等我！等我！', p); await g.to(e, me.x - 1, me.y, {ms: 120}); g.face('me', 'l'); g.face(e, 'r'); await g.say('雪！你看！全部都是雪！我吃了好多！沒有味道！', p); await g.say('我現在超強！我每天都在練！一直練一直練！比！現在比！', p); await ST.snack(g, '這個給你的夢獸吃！我不用！我一點都不累！');
  T.rival3.m[3] = [ST.rivMon(1), 35]; await M.trainer('rival3', e); if (!F('t_rival3')){ g.rm(e); return; }
  g.set('rival3'); await g.say('又輸了……為什麼……我明明一直練……', p); await g.say('都沒有睡覺……汪……', p); await g.say('……沒有睡？', 'sloth'); await g.say('失眠團的人跟我說，不睡覺就會變強……所以我三天沒睡了……', p); await g.say('可是我現在看你有三隻……', p); await g.emote('me', 'dots', 800); await g.say('……睡一下。', 'sloth'); await g.say('不行……我睡著的話，你會先跑掉……', p); await g.say('不會。我也要睡。', 'sloth');
  await U.fade(true, '#2b2440', 700); g.put(e, me.x, me.y + 1, 'u'); M.sfx('heal'); await g.wait(500); await g.say('……呼。……呼。……呼。'); G().party.forEach(M.heal); await U.fade(false, '#2b2440', 700); g.face('me', e);
  await g.hop(e); await g.hop(e); await g.say('汪——！睡飽了！全部都變亮了！我現在才是超強！', p); await g.say('原來睡覺比較強！失眠團騙人！我要去跟他們說！', p); await g.say('這個給你！你一直都知道對不對！睡覺比較強！你最強！', p); await g.give('tm_uturn'); await g.say('我先去那棟很高的大樓！汪！', p); await g.walk(e, 'rrrrrrrr', {ms: 100, ghost: 1}); g.rm(e); g.music(); M.save(1);
};
ST.lodge = async (g, e) => {
  const sb = !F('hqok'), N = sb ? '雪球' : '管家', o = {who: sb ? 'snowball' : 'bearm'}, w = M.W.map, p = M.W.p; if (!F('met_lodge')){ g.set('met_lodge'); await g.say('歡迎。外面很冷吧？先進來，門關一下。', N, o); await g.say('我叫雪球。上班的地方很高、很遠，放假就躲在這裡發呆。', N, o); }
  if (!await g.ask(sb ? '熱可可有，棉被也有。要睡一下嗎？' : '雪球上班去了。交代我要讓客人睡飽。要睡一下嗎？', N, o)) return g.say('好。火爐旁邊的位子留給你。', N, o); G().rest = {map: w.id, x: p.x, y: p.y, b: G().back ? G().back.x + ',' + G().back.y : ''}; await ST.rest(g); await g.say('睡得好嗎？路上小心，不要用滾的下山。', N, o); M.save(1);
};
})(globalThis.MON = globalThis.MON || {});
