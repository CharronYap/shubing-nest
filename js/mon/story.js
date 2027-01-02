/* 夢獸劇情（一）：片頭到 1 號小路，還有共用的功能（睡一下回滿、收納箱、剪毛線、泡澡桶、摸摸跟著的夢獸…）。
   每一段都是 async g => {…}，g 是 js/mon/world.js 的小工具。娃娃的口氣照 docs/gpt/0-全部個性和規則.md。 */
(function(M){
'use strict';
const U = M.ui, F = k => M.F(k), G = () => M.G, ST = M.ST = M.ST || {}, ACT = M.ACT = M.ACT || {};
const nm = m => M.nameOf(m), lead = () => M.G.lead, isL = d => M.G.lead === d;

/* ---------- 看得到的東西：沒有特別寫的時候說這些 ---------- */
M.OBJTX = {
  shelf: ['好多書。每一本都很好睡。', '《夢獸不咬人》《其實有時候會咬》……是同一個作者。'], tv: '電視關著。看得到自己睏睏的臉。', fridge: '冰箱裡有布丁。不是我的，不能吃。', kitchen: '廚房整理得很乾淨。', drawer: '抽屜裡都是摺好的襪子。只有一隻一隻的。', plant: '盆栽長得很好。有人每天跟它說晚安。', bed: '床鋪好了。看起來好軟……不行，現在不能睡。', sofa: '沙發的縫裡有一顆鈕扣，摳不出來。', clock: '時鐘走得很慢。剛剛好。', piano: '「咚。」彈了一下。有點走音。',
  crate: '木箱上寫著「輕放」。', barrel: '木桶裡是空的。有回音。', well: '井裡涼涼的。', lamp: '路燈。晚上會自己亮起來。', bench: '坐一下好了……不行，坐了就會睡著。', mailbox: '別人的信箱，不可以看。', laundry: '曬得香香的。', goods: '架子上擺得滿滿的。要買的話跟店員說。', machine: '嗶嗶嗶。聽不懂。', boxes: '搬家用的紙箱。', marble: '一顆好大的彈珠。推不動。', dust: '一團灰塵。它好像也在睡。', stump: '樹樁。坐起來剛剛好。', snowman: '雪人。它看起來不冷。', statue: '館主的雕像。看起來也在睡覺。', locker: '置物櫃鎖著。', tub: '泡澡桶。水溫剛好。', basket: '一籃剛收下來的衣服。', fountain: '噴水池。底下有好多鈕扣。', pilpile: '枕頭疊得比我還高。', screen: '屏風後面是空的。', kiln: '窯裡面熱熱的，正在燒杯子。', pots: '陶罐。裡面沒有夢獸，看過了。', bigclock: '好大的鐘。「滴、答、滴、答。」聽著聽著就想睡。', clockbase: '原本應該有一座大鐘。現在只剩底座。', vending: '販賣機。只賣咖啡。', sacks: '一袋一袋的咖啡豆。', deskpc: '電腦開著。上面是「熬夜排班表」。', boiler: '鍋爐咕嚕咕嚕的。', cage: '空的籠子。', rockb: '一顆好大的石頭。', bedleg: '這根柱子好粗……是床腳！', hole: '一個洞。黑黑的。', win: '窗外的天氣很好。', pic: '一張畫。', board: '黑板上寫了很多字。', mapw: '牆上貼著被窩地方的地圖。', boat: '小船。綁得很牢。', cotton: '棉花樹。摸起來軟軟的。', throne: '好大的椅子。', moonstone: '石頭上刻著月亮。', emblem: '道館的標誌。', balloon: '氣球。綁在那裡的。', cushion: '坐墊。', gatebar: '關著。', elev: '電梯。', altar: '太陽的圖案，摸起來暖暖的。', cityh: '門鎖著。裡面的燈還亮著。', hothouse: '門鎖著。', fan: '電風扇呼呼呼地吹。', crib: '小寶寶在睡覺。小聲一點。', boxpc: '夢獸收納箱。', healer: '牠們睡覺的小床。', sockp: '一隻襪子。', house: '門鎖著。裡面有打呼的聲音。', houseb: '門鎖著。裡面有打呼的聲音。', mudhut: '門關著。門口都是泥巴腳印。',
};

/* ---------- 功能：休息站、收納箱、毛線叢、水、跟著的夢獸 ---------- */
ACT.pet = async g => {
  const f = M.W.fol, m = f && f.m; if (!m) return; g.face('fol', 'me'); const fr = m.fr, n = nm(m); M.sfx('cry:' + m.no);
  const day = new Date().toDateString(); if (M.petD !== day + m.u){ M.petD = day + m.u; M.addFr(m, 3); }
  const L = m.hp * 3 < M.maxHp(m) ? [n + '看起來累了，靠過來想睡覺。', 'sweat'] : m.st ? [n + '不太舒服的樣子。', 'sweat'] : fr >= 220 ? [`${n}一直蹭過來，好像說：再摸一下。`, 'heart'] : fr >= 150 ? [`${n}很開心地跟著你。`, 'heart'] : fr >= 90 ? [`${n}看著你，尾巴動了一下。`, 'note'] : [`${n}還有點害羞，不過有好好跟著。`, 'dots'];
  await g.emote('fol', L[1], 700); if (m.no !== 60 && !M.calm()) await g.hop('fol'); await g.say(L[0]);
};
ACT.cut = async (g, x, y) => {
  if (!M.hasItem('scissors')) return g.say('毛線亂成一團，擋住了路。有【小剪刀】的話就能剪開。'); if (!await g.ask('毛線亂成一團，擋住了路。用【小剪刀】剪開嗎？')) return;
  M.sfx('cut'); M.setF('cut_' + M.W.map.id + x + '_' + y); M.W.fx.push({k: 'leaf', x: x + .5, y: y + .8, t: M.W.t}); await g.wait(260); U.toast('喀嚓！剪開了。');
};
ACT.water = async (g, x, y) => {
  const ar = M.areaNow(); if (ar && ar.water) return ar.water(g, x, y);   // 柚子溫泉：按水就是泡下去
  const tub = M.hasItem('tub'), rod = M.hasItem('rod'); const nw = M.W.map.o && M.W.map.o.nowater; if (nw) return g.say(typeof nw === 'function' ? nw() : nw); if (!tub && !rod) return g.say('水看起來涼涼的。現在過不去。');
  const l = []; if (tub) l.push({t: '坐泡澡桶過去', k: 'tub'}); if (rod) l.push({t: '釣魚', k: 'rod'}); const i = await g.pick('水面晃啊晃的。', l); if (i < 0) return;
  if (l[i].k === 'tub'){ const p = M.W.p, f = M.W.fol; if (f) f.hide = 1; p.surf = 1; M.sfx('splash'); await g.walk('me', p.d, {ms: 260, nof: 1}); M.W.music(); return; }
  await ACT.fish(g);
};
ACT.fish = async g => {
  const a = M.areaNow(), l = M.encTable(a, 'f').length ? M.encTable(a, 'f') : M.encTable(a, 'w'); M.sfx('splash'); const p = U.say('……', {hold: 1}); await p; for (let i = 0; i < 3; i++) await g.wait(420);
  if (!l.length || Math.random() < .22){ U.hideBox(); await g.say('……沒有釣到。可能大家都在睡午覺。'); return; } await g.emote('me', '!'); M.sfx('em'); await g.say('有東西咬住了！'); const r = M.rollEnc(l); await M.wild(r.no, r.lv, {where: 'w'});
};
// 休息站：全部睡一下
ST.rest = async g => {
  await U.fade(true, '#2b2440', 420); M.sfx('heal'); G().party.forEach(M.heal); await g.wait(1500); await U.fade(false, '#2b2440', 420);
};
const COUSIN = ['我是可可！', '我是可可的表妹，也叫可可。', '我是可可的表姊，也叫可可。', '我是可可的表姑，也叫可可。', '我也是可可喔。我們全家都叫可可。'];
ACT.heal = async (g, e) => {
  const o = {who: 'cocoa'}, p = M.W.p, w = M.W.map; if (!F('met_' + w.id)){ g.set('met_' + w.id); await g.say(`歡迎來到休息站。${COUSIN[(w.o && w.o.cou || 0) % COUSIN.length]}`, '可可', o); }
  if (!G().party.length) return g.say('等你有夢獸了再帶牠們來睡喔。', '可可', o);
  if (!await g.ask('要讓夢獸們睡一下嗎？', '可可', o)) return g.say('好的，累了隨時過來。', '可可', o); await g.say('那就先交給我囉。晚安～', '可可', o); G().rest = {map: w.id, x: p.x, y: p.y, b: G().back ? G().back.x + ',' + G().back.y : ''}; e && (e.d = 'u'); await ST.rest(g); if (e) e.d = 'd'; await g.say('睡飽了！大家都精神滿滿。路上小心喔。', '可可', o); if (ST.mailCocoa) await ST.mailCocoa(g, o); M.save(1);
};
ACT.pc = async g => { M.sfx('pc'); await M.menuBox(); };
ACT.shop = async (g, e, n) => { await M.shop(n.stock, n.nm || '店員'); };

/* ================= 片頭 ================= */
M.intro = async g => {
  const W = M.W; W.p.hide = 1; W.hideDraw = 1; M.bgm('intro'); const o = {who: 'nyanko'}, N = '貓咪老師';
  await Promise.race([Promise.all(['nyanko', 'sloth'].map(M.dollLoad)), M.wait(2500)]); const s = U.stage(`<div class="m-in"><div class="stg"><img class="tc" src="${M.dollSrc('nyanko')}" alt=""></div></div>`, 'title'), stg = s.querySelector('.stg'); await U.fade(false, null, 700);
  await g.say('喂。醒了沒。', N, o); await g.say('……算了，沒醒也沒關係。這裡本來就是你睡著以後才會來的地方。', N, o); await g.say('這裡叫【被窩地方】。整片地都是被子縫的，踩起來軟軟的，不要一直踩。', N, o);
  stg.insertAdjacentHTML('beforeend', `<i class="mn1">${M.imgTag(7)}</i>`); M.sfx('ball'); await g.wait(300); M.sfx('cry:7');
  await g.say('這種東西叫【夢獸】。好夢掉下來就會變成牠們。', N, o); await g.say('有人跟牠們一起睡，有人跟牠們一起對戰。本大爺負責研究。順便吃點心。', N, o); await g.say('用【捕夢球】可以讓牠們住進去。牠們自己願意才進得去，所以不要丟得太難看。', N, o);
  stg.querySelector('.mn1').remove(); stg.querySelector('.tc').outerHTML = `<img class="tc" src="${M.dollSrc('sloth')}" alt="">`; await g.wait(200);
  await g.say('……這隻一直在流口水的，是薯餅。今天輪到牠出門。', N, o); await g.say('本大爺在研究所等。麻煩死了，快點起床。', N, o); await U.fade(true, null, 600); U.stage(null); W.hideDraw = 0; W.p.hide = 0; g.put('me', 2, 4, 'd'); g.music(); await U.fade(false, null, 800);
  await g.emote('me', 'zz', 900); await g.say('……嗯？', 'sloth'); await g.say('睡過頭了。……還好，本來就會睡過頭。', 'sloth'); await g.say('（用十字鍵或直接點地圖走路，按 A 看東西、跟人說話。）');
};
ST.note = async g => { if (F('note')) return g.say('小窩主人的紙條。摺好放回去了。'); await g.say('桌上有一張紙條。是小窩主人的字。'); await g.say('「早安。貓咪老師說有東西要給你，去研究所找牠。\n鞋子我找不到，皮蛋好像知道。」'); await g.say('「出去玩要記得回來。累了就睡，沒有關係。」'); await g.say('……喔。', 'sloth'); await g.give('rope', 2, {t: '紙條下面壓著兩捆【棉繩】！'}); g.set('note'); await g.say('在山洞裡迷路的時候拉一下，就會回到入口。', 'sloth'); };
ST.pidanTown = async g => {
  const p = 'dog'; if (F('pidan1')) return g.say('快點快點！研究所在下面！那棟藍色屋頂的！汪！', p); await g.hop('pidan'); await g.say('汪！汪汪！薯餅！薯餅！', p); await g.say('貓咪老師在等！牠說有夢獸！有夢獸要給我們！兩隻都有！兩隻！', p); await g.say('……我的鞋子呢？', 'sloth'); await g.say('鞋子？什麼鞋子？汪？沒有鞋子。我沒有藏。沒有。', p); await g.say('我先去！我先跑過去！你慢慢來！沒關係！', p); g.set('pidan1'); await g.walk('pidan', 'ddddrrrr', {ms: 130}); g.set('pidanlab'); g.rm('pidan');
};
ST.stopNorth = async g => { await g.say('喂。', 'nyanko'); await g.emote('me', '!'); await g.say('草叢裡有夢獸。沒有夥伴就跑進去，會被踩扁。踩扁你還是踩扁牠們，本大爺都不想看到。', 'nyanko'); await g.say('先來研究所。藍色屋頂那棟。……本大爺只是剛好在窗邊看到而已。', 'nyanko'); await g.walk('me', 'd'); };

/* ================= 研究所：選第一隻 ================= */
const SAY3 = ['松芽甲。草屬性。慢吞吞的，很穩。你們兩個應該合得來。', '炭仔熊。火屬性。尾巴會冒煙，晚上不用開燈。', '小星鯨。水屬性。會把牠看到的星星記在背上。'];
ST.prof = async (g, e) => {
  const N = 'nyanko'; if (!F('mine')){ if (!F('prof1')){ g.set('prof1'); await g.say('哼。終於來了。', N); await g.say('皮蛋早就來了，在那邊繞了十七圈。本大爺頭都暈了。', N); } await g.say('桌上有三顆捕夢球。選一隻帶走。慢慢選，牠們也在看你。', N); return; }
  if (M.ST.lastPearl && await M.ST.lastPearl(g, e)) return; await M.ST.bellTalk(g, e); if (M.ST.profLate) return M.ST.profLate(g, e); await g.say('看什麼看。去走走啊。', N);
};
ST.table = async (g, o) => {
  if (F('mine')) return g.say('剩下的捕夢球裡，有小小的打呼聲。'); if (!F('prof1')) return ST.prof(g); let i = o && o.id === 'kball' ? o.v : -1; if (i < 0){ i = await g.pick('要看哪一顆？', M.STARTERS.map(n => ({t: M.DEX[n].n, s: M.DEX[n].t.map(t => U.type(t, 1)).join('')}))); if (i < 0) return; }
  const no = M.STARTERS[i], d = M.DEX[no]; const st = U.stage(`<div class="m-one"><div class="pc">${M.imgTag(no)}</div><b>${d.n}</b><span>${d.t.map(t => U.type(t)).join('')}</span></div>`, 'pick'); M.sfx('cry:' + no); await g.say(SAY3[i], 'nyanko'); const ok = await g.ask(`要跟【${d.n}】一起走嗎？`, 'nyanko', {yes: '就決定是牠', no: '再想一下'}); U.stage(null); if (!ok) return;
  const m = M.make(no, 5, {fr: 120}); m.ball = 'ball'; g.set('sball' + i); g.set('star', i + 1); M.catchMon(m); m.at = '研究所'; M.sfx('get'); await g.say(`【${d.n}】變成夥伴了！`); await ST.nick(g, m);
  g.set('mine'); M.W.follow(); await g.say('嗯。眼光不錯。……本大爺說的是牠的眼光。', 'nyanko'); await g.say('這個也拿去。', 'nyanko'); await g.give('dex'); g.set('dex'); await g.say('【夢獸圖鑑】。看到的、抓到的，都會自己記下來。61 種全部記完，本大爺就承認你沒有在睡覺。', 'nyanko'); await g.give('ball', 5);
  await g.say('捕夢球。遇到想要的就丟。先把牠打累一點，比較容易進去。', 'nyanko'); await g.say('一起走的夥伴會跟在後面。回頭摸摸牠，感情會變好。……這是研究，不是撒嬌。', 'nyanko');
  await g.say('汪！換我！換我！我也要選！', 'dog'); await g.say('皮蛋從桌子底下衝出來，叼走了一顆捕夢球！'); const r = [1, 2, 0][i]; g.set('sball' + r); g.set('riv', r + 1); M.sfx('ball'); await g.say('牠看我了！牠先看我的！就是牠！汪！我先出去等你！', 'dog'); await g.say('……牠跑出去了。去吧，別讓牠等太久，牠會挖洞。', 'nyanko'); M.save(1);
};
ST.nick = async (g, m) => { if (!await g.ask(`要幫${M.DEX[m.no].n}取名字嗎？`, null, {yes: '取一個', no: '就叫這個'})) return; const v = await U.input({title: '牠的名字', ph: M.DEX[m.no].n, max: 8}); if (v && v !== M.DEX[m.no].n){ m.nick = v; await g.say(`從今天開始就叫【${v}】了！`); } };

/* ================= 皮蛋第一戰 ================= */
ST.rivMon = k => M.STARTERS[(F('riv') || 2) - 1] + (k || 0);
ST.rival1 = async g => {
  const p = 'dog', me = M.W.p, e = g.add('dog', me.x + 5, 15, 'l', {id: 'riv'}); M.bgm('rival'); await g.say('汪！等一下！', p); await g.to(e, me.x + 1, me.y, {ms: 130}); g.face('me', 'r'); g.face(e, 'l'); await g.say('薯餅！來比！來比來比！我的跟你的！看誰的比較厲害！', p);
  const no = ST.rivMon(); M.TR.rival1.m = [[no, no === 1 ? 4 : 5, {mv: M.DEX[no].ls.slice(0, 2).map(q => q[1])}]];   // 第一場只會兩招普通的，不然牠的屬性剛好剋你；松芽甲比較硬，低一級才公平
  const w = await M.trainer('rival1', e, {can: 1, noLose: 1}); g.set('t_rival1'); if (w === 'win') await g.say('輸了！輸了可是好好玩！汪！再一次！明天再一次！', p); else await g.say('贏了！我贏了！汪！牠好厲害！你的也好厲害！', p);
  G().party.forEach(M.heal); await g.say('啊。……這個。這個給你。', p); await g.emote(e, 'sweat'); await g.say('皮蛋從背後拖出一雙拖鞋，上面都是口水。'); await g.give('shoes'); await g.say('不是我藏的！是它自己跑進我床底下的！真的！', p); await g.say('……謝謝。還是溫的。', 'sloth');
  await g.say('（穿上【快跑拖鞋】以後會自己用跑的。按住 B 可以慢慢走，設定裡可以改。）'); await g.say('我要去外面！外面好大！聽說星星塔的冠軍超強！我先去！汪！', p); await g.walk(e, 'llllll', {ms: 120, ghost: 1}); g.rm(e); g.set('rival1'); g.music(); M.save(1);
};
/* ================= 貓咪老師示範怎麼抓 ================= */
ST.demo = async g => {
  const e = g.E('profr1'), N = 'nyanko'; if (!e) return; g.face(e, 'me'); await g.say('站住。', N); await g.emote('me', '!'); await g.say('你不知道怎麼抓夢獸吧。……本大爺沒有特地在這裡等，是散步經過。', N); await g.say('看好，只示範一次。', N);
  const x = await M.fight({wild: [10, 3], demo: 1}); await x.back(); M.W.music(); await U.fade(false, null, 240); await g.say('就這樣。先打累，再丟球。睡著的時候最好抓。', N); await g.say('草叢裡看得到的那些，走過去碰到就會對戰。有的正在睡覺，要【放輕腳步】用走的。你用跑的，牠就醒了。', N); await g.say('球剩下的給你。拿著也是佔位子。', N); await g.give('ball', 5);
  if (typeof S !== 'undefined' && S.album && S.album.adv && S.album.adv.p && S.album.adv.p.length && !F('oldgift')){ g.set('oldgift'); await g.say('對了。你以前就常常在外面亂跑，本大爺都有看到。', N); await g.say('那時候的份，折成這些給你。', N); await g.give('good', 5); await g.give('cake', 5); }
  await g.say('往北走是枕頭鎮。那邊有【道館】。哼，不用回頭看，本大爺要回去睡……研究了。', N); g.set('demo'); await U.fade(true, null, 240); g.rm(e); await U.fade(false, null, 240); M.save(1);
};
})(globalThis.MON = globalThis.MON || {});
