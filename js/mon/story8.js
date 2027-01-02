/* 夢獸劇情（八）：失物招領處（2027-01-02）。小窩沙發的坐墊中間有一條縫，東西掉進去，先卡住；卡不住的就一直掉，掉到被窩地方的被子裡。有人一直在想的東西，摸起來會溫溫的。
   枕頭鎮的公園旁邊有一個小木門，下去就是招領處，刺蝟阿針在管。九隻娃娃都掉過一樣，掀被子（dig.js）找到了拿來，猜是誰的、按一下鈴，掉東西的那隻就會突然想起來，自己走過來領。還沒在冒險裡遇到的那隻，牠的東西先不會出現（if）。
   九樣都還了，櫃子最下面多出一格，寫著「小窩」：自己家門口的被子底下，是拍完大合照以後，又多拍的那一張。
   旗標：lo0 拿到手套了；lo_代號 1 找到了、2 還回去了（note 紙條、slip 拖鞋、key 鑰匙、blan 培根被子、plug 塞子、page 稿紙、card 卡片、coin 硬幣、leaf 葉子、photo 照片）；lo9 第十格出現了；lob 知道鈴是做什麼的。
   娃娃說話照 docs/gpt/0-全部個性和規則.md；史努比第一行的句子、火腿的漏洞、薯餅的「我有在聽，只是比較慢」都是小窩裡本來就會說的。 */
(function(M){
'use strict';
const U = M.ui, F = k => M.F(k), G = () => M.G, W = M.W, ST = M.ST, {O, E, P, L, R, TR, STIT, DOTS} = M.K, N = '阿針', WHO = {who: 'lostf'}, ri = n => Math.floor(Math.random() * n);
const mine = d => G().lead === d, real = d => M.swapDoll(d), nm = d => M.DOLL[d].n, bn = n => (G().badge || []).length >= n;

/* ================= 掉了什麼 =================
   a 在哪一區、d 誰的、if 什麼時候才會出現、see 阿針怎麼看、hi 走進來的時候、l 領東西、gift 謝禮 [道具, 幾個] 或 [0, 鈕扣]、gt 給的時候說的
   每一句：c 阿針、o 掉東西的那隻、n 旁白；後面加 ^ 跳一下、! 嚇一跳、. 想了一下 */
const LOST = M.LOST = {
  slip: {n: '左腳的拖鞋', ic: '=slip', a: 'r1', d: 'dog', if: () => F('rival1'), see: ['拖鞋。左腳的。', '……上面有一排牙齒印。小小的。'], hi: ['o^汪！你叫我！你叫我對不對！'],
    l: ['o!……啊。', 'o那個不是我藏的喔。真的啦。', 'c上面有牙齒印。', 'o.……汪。', 'o我跟你說，我是藏在沙發縫裡，想說等一下再拿出來。然後我就忘記了！', 'o然後主人只穿一隻，用跳的到處找！跳了一個下午！超好笑！', 'o.……可是後來就不好笑了。主人的腳，摸起來冰冰的。', 'o^我要拿回去！現在就拿回去！汪！', 'c在這邊簽名。', 'o汪。', 'c……蓋腳印，也可以。'], gift: ['fast', 5], gt: '這個給你！我撿的！不是藏的喔！'},
  note: {n: '一張紙條', ic: '=memo', a: 'line', d: 'sloth', if: () => 1, see: ['一張紙條。上面寫了四個字：「不要忘記」。', '下面是空白的。……不要忘記什麼，沒有寫。'], hi: ['o……嗯？有人叫我嗎。', 'c叫了三次。', 'o喔。我有在聽，只是比較慢。'],
    l: ['o!啊。這是我的耶。', 'c不要忘記什麼？', 'o.……嗯——。', 'o忘記了。', 'o我跟你說喔，那天我想到一件很重要的事。我怕忘記，就先寫「不要忘記」。', 'o然後想說躺一下，再寫下面。然後……然後就睡著了。', 'c……那怎麼辦。', 'o沒關係啦。它溫溫的，應該是好的事情。', 'o我先收著。想起來了，再寫上去。'], gift: ['dream', 1], gt: '這個給你。我本來要吃的，忘記了。'},
  key: {n: '一把小鑰匙', ic: '=lkey', a: 'mud', d: 'nyanko', if: () => 1, see: ['一把小鑰匙。綁著一塊牌子，寫「誰敢碰」。', '……我碰了。應該沒關係吧。'], hi: ['o喂。叫本大爺來做什麼。本大爺很忙。'],
    l: ['o!……。', 'o那個不是弄丟。是寄放。', 'c寄放在沙發縫裡？', 'o.……通風。', 'c這是哪裡的鑰匙？', 'o本大爺的點心櫃。所以最近都沒有鎖。……怎樣。', 'c沒有鎖，點心不會不見嗎。', () => F('case5') ? 'o有少過一次。……那件事結案了，別再提。' : 'o哼。一塊都沒有少。', 'o而且很奇怪。多了一顆饅頭。', 'c有人放進去的吧。打得開，才放得進去啊。', 'o.……', 'o真是的。也不講一聲。害本大爺那天吃太飽。', 'o鑰匙，本大爺先收著。櫃子……就不鎖了。是懶得鎖。'], gift: ['feast', 2], gt: '這個拿去。不是謝禮，是櫃子放不下了。'},
  blan: {n: '培根被子', ic: '=bacon', a: 'snow', d: 'egg', if: () => bn(1), see: ['一條……培根？', '……不對。軟軟的。是被子。有蛋的味道。'], hi: ['n門開了。……過了很久，才有人走進來。', 'o蛤。……好遠喔。'],
    l: ['o喔。我的被子。', 'c掉了很久了吧。怎麼沒有來找？', 'o我知道在哪裡啊。手伸進縫裡，就拿得到了。', 'c那怎麼沒有拿？', 'o……要伸手啊。', 'c……', 'o後來主人看我沒有蓋，把自己的圍巾給我。也不錯。', 'o.……可是那條是主人的。脖子會冷吧。', 'o好啦。被子給我。圍巾我拿去還。', 'o……明天再還。今天的力氣用完了。', 'c這邊要關門了喔。', 'o那我躺五分鐘。'], gift: ['vdef', 1], gt: '這個給你。吃了殼會變硬。……我懶得咬。'},
  plug: {n: '浴缸的塞子', ic: '=plug', a: 'port', d: 'moodeng', if: () => bn(3), see: ['橡皮塞子。圓圓的，有一條小鍊子。', '是浴缸的吧。……塞子不見了，水都裝不滿喔。'], hi: ['o^誰叫我！！我很忙！！'],
    l: ['o!……！！', 'o^那個不是我拔的！！', 'c我還沒有問。', 'o水流下去的時候會轉圈圈嘛！！很好看嘛！！', 'o我拔起來看一下，手滑滑的，它就飛出去了！！飛好遠！！飛到沙發上！！', 'c很厲害。', 'o^對不對！！', 'o.……然後水就留不住了！！主人用手壓著那個洞，讓我泡！！壓到手都皺皺的！！', 'o哼！！我要拿回去了！！才不是因為那樣！！……好啦就是因為那樣！！'], gift: ['bubb', 5], gt: '這個給你！！不准說出去！！'},
  page: {n: '一張稿紙', ic: '=draft', a: 'cotton', d: 'snoopy', if: () => bn(4), see: ['一張稿紙。只寫了一行：「那是一個風很大的下午。」', '……後面沒有了。是掉了，還是沒有寫？'], hi: ['o咳咳。作家來了。大家坐著就好。', 'c我本來就站著。'],
    l: ['o!啊！這是……我那本書的第一頁！', 'o它不見的那天，作家很難過。那是我寫過最好的一章。', 'c只有一行。', 'o.……後面還沒有想到嘛。', 'o那天寫完這一行，覺得好累，就趴在椅背上睡著了。稿子就滑下去了。', 'o主人走過去，還幫我拍手。以為我寫完了。……好啦，其實我不敢講。', 'c背面也有字。', 'o背面？作家沒有寫背面啊。', 'n翻過來。是另外一個人的字。\n「好看。等第二行。」', 'o.……', 'o咳咳。……作家要回去工作了。有人在等。'], gift: ['ppup', 1], gt: '這個給你。寫稿的時候聞的，提神。……今天不用了。'},
  card: {n: '一張小卡片', ic: '=lcard', a: 'sea', d: 'platy', if: () => bn(2), see: ['一張小卡片。有一點皺，泡過水。', '「謝謝你每天幫我換水。」……沒有寫是誰給的。'], hi: ['n門開了一條縫。……有人在外面，站了很久。', 'o咦。……可以進來嗎。'],
    l: ['o!啊。', 'o那個……不是掉的。是鴨比放的。', 'c放在沙發縫裡？', 'o寫好了，可是不好意思拿給主人。就塞在坐墊旁邊。想說坐下來的時候，會摸到。', 'o.……結果，掉下去了。', 'o等了好幾天，主人都沒有說什麼。鴨比還以為，是寫得不好。', 'c你沒有寫名字。', 'o!……咦。真的耶。', 'c筆在這裡。', 'n牠很慢很慢地寫了兩個字。旁邊還畫了一顆小石頭。', 'o這次，鴨比用手拿給主人。……今天就拿。'], gift: ['pearl', 3], gt: '這個給你。河底撿的。本來要跟卡片放在一起。……還有很多。'},
  coin: {n: '第一枚硬幣', ic: '=coin1', a: 'cloud', d: 'piggy', if: () => F('hqok'), see: ['一枚硬幣。一塊錢。', '貼了一張小小的標籤：「第 1 號」。……有人在幫錢編號。'], hi: ['o欸，誰找我。我下午還有一個會要開。'],
    l: ['o!欸欸欸。', 'o我就說嘛！我數了三遍，就是少一塊！他們還說是我算錯！', 'c一塊錢，要找這麼久？', 'o不是我要講啦。這不是普通的一塊。這是主人丟進來的第一塊。', 'o那時候我肚子裡什麼都沒有。走路的時候，它就在裡面叮、叮、叮。吵得要死。', 'o.……後來越存越多，就聽不到聲音了。', 'c要幫你放回去嗎。', 'o放啊。不然咧。', 'n叮。', 'o……嗯。數目對了。', 'o我跟你講，你這個櫃子的擺法，有三個漏洞。……算了啦。今天不講。'], gift: [0, 3000], gt: '來，利息。一塊錢放到現在，我算過了，三千。……不要問我怎麼算的。'},
  leaf: {n: '最漂亮的葉子', ic: '=pleaf', a: 'yarn', d: 'dino', if: () => F('hof'), see: ['一片葉子。壓得平平的。', '邊邊有很小的字：「最漂亮的一片。不可以丟。」'], hi: ['o^吼——！嚇到了嗎！', 'c沒有。', 'o齁。'],
    l: ['o!啊！我的葉子！', 'o我撿過最漂亮的一片喔！主人在沙發上睡覺，我就放在主人頭上，都沒有被發現！嘿嘿！', 'o然後主人翻身，它就不見了。我找了三天耶！沙發底下我也鑽了！', 'c放在別人頭上的，就是送給人家的吧。', 'o.……啊。對耶。', 'o所以，這是主人的葉子。那我拿去還！', 'o^還的時候，再放一次！嘿嘿！'], gift: ['clover', 1], gt: '這片給你！有四瓣的！這片不用放頭上！'},
  photo: {n: '一張照片', ic: '=photo', a: 'nest', w: 4, if: () => F('lo9')},
};
const KS = ['slip', 'note', 'card', 'key', 'plug', 'page', 'blan', 'coin', 'leaf'], st = k => F('lo_' + k), back = () => KS.filter(k => st(k) === 2).length, hand = () => KS.concat('photo').filter(k => st(k) === 1);
// 這一區的被子底下，有沒有還沒找到的（dig.js）
M.lostAt = a => { if (!F('lo0')) return ''; const k = Object.keys(LOST).find(k => LOST[k].a === a); return k && !st(k) && LOST[k].if() ? k : ''; };
ST.lostGot = async (g, k) => {
  M.sfx('key'); M.setF('lo_' + k, 1); W.refresh(); await g.say(`{me}找到了【${LOST[k].n}】！`, null, {ic: LOST[k].ic}); await g.say(k === 'photo' ? '……好暖。\n比之前找到的那些，全部加起來還要暖。' : '……摸起來，溫溫的。'); if (k !== 'photo' && !F('lo1')){ g.set('lo1'); await g.say('（有人在找的東西。拿去【枕頭鎮】的失物招領處吧。）'); }
  if (mine(LOST[k].d)) { await g.emote('me', '?'); await g.say('……這個，好像在哪裡看過。', 'sloth'); }
};

/* ================= 招領處 ================= */
const s = t => M.g.say(t, N, WHO);
// 拿錯了：被叫來的那隻說一句就走
const NOT = {sloth: '……嗯？不是我的喔。……應該不是。', dog: '汪！不是我的！……可以給我嗎！', nyanko: '不是本大爺的。……有吃的嗎。沒有的話，不要叫我。', egg: '……不是。……走了好遠。好累。', dino: '不是我的喔！也不是我弄的！', snoopy: '這不是作家的。……不過，可以寫進書裡。', moodeng: '才不是我的！！叫我來幹嘛！！', platy: '咦。……不是鴨比的。對不起。', piggy: '這不是我的啦。你們這個分類方法，有漏洞。'};
const come = async (g, d) => { M.sfx('door'); const e = g.add(real(d), 5, 8, 'u', {id: 'own'}); await g.walk(e, 'uruu', {ms: d === 'egg' ? 560 : d === 'sloth' || d === 'platy' ? 400 : d === 'dog' || d === 'moodeng' ? 150 : 230}); g.face(e, 'u'); g.face('me', 'r'); return e; }, leave = async (g, e) => { await g.walk(e, 'ddld', {ms: 190}); M.sfx('door'); g.rm(e); g.face('me', 'u'); };
const lines = async (g, l, d, e) => { for (let t of l){ if (typeof t === 'function') t = t(); const w = t[0], a = t[1], x = '^!.'.includes(a), b = x ? t.slice(2) : t.slice(1), who = mine(d) ? 'me' : e; if (w === 'c') await s(b); else if (w === 'n') await g.say(b); else { if (a === '^') await g.hop(who); else if (a === '!') await g.emote(who, '!'); else if (a === '.') await g.emote(who, 'dots', 800); await g.say(b, mine(d) ? 'sloth' : real(d)); } } };
const MET = {sloth: () => 1, dog: () => F('rival1'), nyanko: () => 1, egg: () => bn(1), platy: () => bn(2), moodeng: () => bn(3), snoopy: () => bn(4), piggy: () => F('hqok'), dino: () => F('hof')};
const claim = async (g, k) => {
  const q = LOST[k], d = q.d, tried = {}; M.sfx('item2'); await g.say(`把【${q.n}】放到桌上。`, null, {ic: q.ic}); for (const t of q.see) await s(t);
  for (;;){
    const ot = Object.keys(MET).filter(x => x !== d && MET[x]() && !tried[x]).sort((a, b) => M.dayR('lo' + k + a) - M.dayR('lo' + k + b)).slice(0, 2 - Object.keys(tried).length), o = [d, ...ot].sort((a, b) => M.dayR('lp' + k + a) - M.dayR('lp' + k + b));
    const i = o.length < 2 ? 0 : await g.pick('標籤上要寫名字。你覺得，是誰的？', o.map(x => ({t: nm(x) + (mine(x) ? '（就是我）' : '')})), N, {who: 'lostf', cancel: false}), x = o[Math.max(0, i)]; U.hideBox();
    if (!F('lob')){ g.set('lob'); await s('好。寫好了。'); await s('這個鈴，按一下，掉東西的人就會突然想起來。很遠也會。'); U.hideBox(); }
    M.sfx('cbell'); await g.wait(500); if (x === d) break; tried[x] = 1;
    if (mine(x)){ await g.emote('me', '?'); await g.say(NOT[x], 'sloth'); } else { const e = await come(g, x); await g.say(NOT[x], real(x)); U.hideBox(); await leave(g, e); } await s('……擦掉，重寫一張。');
  }
  let e = null; if (mine(d)){ await g.emote('me', '!'); } else { e = await come(g, d); await lines(g, q.hi, d, e); }
  await lines(g, q.l, d, e); M.setF('lo_' + k, 2); M.sfx('stamp'); W.refresh(); await g.say(`（蓋章。【${q.n}】，已領回。）`);
  await g.say(mine(d) ? '（阿針從抽屜裡拿了一樣東西出來。）' : q.gt, mine(d) ? null : real(d)); if (mine(d)) await s('這個也在被子裡。應該是一起掉的。你拿著。'); if (q.gift[0]) await g.give(...q.gift, {ds: q.gift[0] === 'clover'}); else await g.money(q.gift[1]);
  U.hideBox(); if (e) await leave(g, e); M.save(1);
};
ST.lost = async (g, e) => {
  if (!F('lo0')){
    await g.emote(e, '!'); await s('……咦。有人。'); await s('不好意思。太久沒有人來，我以為是風。'); await s('這裡是【失物招領處】。掉進【沙發縫】的東西，最後都會到這裡來。'); await g.say('……沙發縫？', 'sloth'); await s('你們小窩，不是有一張沙發嗎。坐墊跟坐墊中間，有一條縫。'); await s('東西掉進去，先卡住。卡不住的，就一直掉、一直掉。掉到我們這邊的被子裡。'); await g.say('……難怪都找不到。', 'sloth');
    await s('被子鼓起來的地方，底下就有東西。掀開來，拿出來，再蓋回去。'); await s('可是我一蹲下去，要很久才站得起來。這雙手套給你，我自己縫的。'); await g.give('mitten'); await s('一個地方，一天掀一次就好。被子也要休息。'); await s('鈕扣、糖果那些，你留著。沒有人在找。'); await s('有人在找的東西，摸得出來。'); await g.emote('me', '?'); await s('溫溫的。'); await s('有人一直在想它，它就不會冷掉。……很奇怪吧。我在這裡做了好久，才發現的。'); await s('那種的，拿來給我。我幫它找主人。'); g.set('lo0'); W.refresh(); M.save(1); return;
  }
  const h = hand(); if (h.includes('photo')) return finale(g, e);
  if (h.length){ for (const k of h){ await claim(g, k); if (!U.root) return; } if (back() < 9){ await s(['格子又蓋掉一個了。', '你看，櫃子。越來越好看了。', '嗯。今天也有人來。真好。'][back() % 3]); return; } }
  if (back() === 9 && !F('lo9')){
    g.face(e, 'u'); await s('九格，都蓋章了。'); await s('……我第一次看到這個櫃子，全部都蓋章。'); await g.emote(e, '?'); await s('……咦。'); await s('最下面，還有一格。'); await s('我只做了九格。這一格，不是我做的。'); await s('上面已經寫好名字了。「小窩」。'); g.face(e, 'me'); await s('你家門口的被子，是不是也鼓起來了。去看看吧。'); g.set('lo9'); W.refresh(); M.save(1); return;
  }
  if (F('lo_photo') === 2) return s(['今天也有東西掉下來。都是鈕扣。小窩最近，很愛掉鈕扣。', '門我都開著。有人回頭找的時候，才有地方可以問。', '照片掛起來了嗎。……那就好。掛歪了也沒關係。', '格子又慢慢滿起來了。有的人還沒發現自己掉了東西。不急。'][ri(4)]);
  if (F('lo9')) return s('【小窩鎮】，你家門口。……我也很想知道，是什麼。');
  const l = KS.filter(k => !st(k) && LOST[k].if() && (G().been || {})[LOST[k].a]), m = KS.filter(k => !st(k) && LOST[k].if()); if (l.length) return s(`【${M.AREA[LOST[l[ri(l.length)]].a].n}】那邊的被子，鼓起來一塊。底下的東西，應該是溫溫的。`); if (m.length) return s(`聽說【${M.AREA[LOST[m[0]].a].n}】那邊也有。你走到那裡，再順便看看。`);
  return s(`還有 ${9 - back()} 格是空的。……不急。時間到了，自己會掉下來。`);
};
// 最後一張：所有娃娃都來
const PH = ['dog', 'piggy', 'snoopy', 'dino', 'nyanko', 'platy', 'sloth', 'egg', 'moodeng'];
const photo = () => `<div class="m-ph"><section><div>${[['dino', 50, 4, 36], ['platy', 73, 19, 30], ['snoopy', 27, 18, 25], ['nyanko', 86, 42, 28], ['piggy', 12, 41, 26], ['sloth', 52, 39, 34], ['egg', 74, 66, 24], ['moodeng', 27, 60, 27]].map(([d, x, y, w]) => `<img class="${d}" src="${M.dollSrc(d, 1)}" alt="" style="left:${x - w / 2}%;top:${y}%;width:${w}%">`).join('')}<img class="dog" src="${M.dollSrc('dog', 1)}" alt="" style="left:38%;top:64%;width:42%"></div><p>掉進沙發縫的那一張</p></section></div>`;
const finale = async (g, e) => {
  const o = d => mine(d) ? 'sloth' : real(d), say = (d, t) => g.say(t, o(d)), ent = {}, at = {dog: [6, 5], egg: [2, 6], moodeng: [3, 5], nyanko: [9, 6], snoopy: [7, 6], platy: [1, 5], piggy: [8, 5], dino: [4, 6], sloth: [6, 6]};
  await Promise.all(Object.keys(at).map(d => M.dollLoad(d))); M.sfx('item2'); await g.say('把【一張照片】放到桌上。', null, {ic: '=photo'}); await s('……等一下。我把眼鏡戴好。'); await s('一、二、三……好多人。全部擠成一團。'); await s('這一張，不用按鈴了。'); U.hideBox(); await g.wait(400); g.face('me', 'd'); g.face(e, 'd'); await g.say('外面有好多腳步聲。'); U.hideBox();
  const me = W.p; if (me.x !== 5 || me.y !== 5) await g.to('me', 5, 5); for (const d of ['dog', 'moodeng', 'dino', 'snoopy', 'piggy', 'nyanko', 'platy', 'egg', 'sloth']){ if (mine(d)) continue; M.sfx('door'); const q = ent[d] = g.add(real(d), 5, 8, 'u', {id: 'f_' + d}); g.to(q, ...at[d]).then(() => { q.d = 'u'; }); await g.wait(d === 'egg' || d === 'sloth' ? 620 : 300); } await g.wait(1100); g.face('me', 'u');
  await say('dog', '汪！是家裡的味道！'); U.hideBox(); await U.fade(true, '#fff', 260); U.stage(photo(), 'let'); M.bgm('rest'); await U.fade(false, '#fff', 320);
  await say('dog', '是那天！全部都在！我在最前面！……又糊掉了！'); await say('piggy', '牆上那張是先拍的。這張是後來又多拍的。我就說有兩張吧。'); await say('moodeng', '那是我！！我有跳起來！！跳太高了，只有拍到一半！！'); await say('nyanko', '本大爺只是剛好路過。……路過兩次。'); await say('egg', '我躺著。……還是有拍到。'); await say('snoopy', '作家的側臉很有氣質。啊就剛好在打噴嚏而已。'); await say('platy', '鴨比……眨眼睛了。'); await say('dino', '我在最後面！我有偷偷放一片葉子在薯餅頭上！嘿嘿！');
  await s('……那，主人呢？'); await s('這上面，沒有主人。'); await say('sloth', '主人在拍照啊。'); await g.say('大家安靜了一下。'); await say('sloth', '所以你看，照片裡面，大家都在看主人。'); U.hideBox(); await g.wait(500); U.stage(null); await g.emote(mine('sloth') ? 'me' : ent.sloth, '!'); await say('sloth', '啊。'); await say('sloth', '……我想起來了。'); await g.say('薯餅把那張紙條拿出來，在「不要忘記」的下面，慢慢地寫。'); U.hideBox(); M.sfx('item2');
  U.stage(`<div class="m-let">${M.mkSvg(260, 190, () => TR('rotate(-3 130 95)', R(38, 26, 184, 138, 5, '#fffdf0', {s: 4}) + R(104, 16, 52, 20, 2, '#ffd9a0', {s: 0}) + `<text x="130" y="84" text-anchor="middle" font-size="25" fill="#4a3550" style="font-family:var(--f-head)">不要忘記</text><text x="130" y="127" text-anchor="middle" font-size="19" fill="#c9607f" style="font-family:var(--f-head)">那天大家都在。</text>`))}</div>`, 'let'); await g.say('「不要忘記　那天大家都在。」'); U.hideBox(); U.stage(null);
  for (const d of ['dog', 'moodeng', 'dino']) if (ent[d]) g.hop(ent[d]); await g.emote(e, 'dots', 900); await s('……'); await s('這張的標籤，早就寫好了。「小窩」。'); await s('所以，請帶回去。掛在看得到的地方。'); M.setF('lo_photo', 2); M.sfx('stamp'); W.refresh(); await g.say('（蓋章。【一張照片】，已領回。）'); await ST.furn(g, 'gapphoto', '掉進沙發縫的合照', []); await M.pinAll(g, 'o');
  await s('格子又會慢慢滿起來的。掉了也沒關係。'); await s('會有人幫你們收著。'); await say('nyanko', '好了。回去吃飯。'); U.hideBox(); await U.fade(true, null, 320); Object.values(ent).forEach(q => g.rm(q)); W.music(); await U.fade(false, null, 320); M.save(1);
};
// 手套：今天哪裡鼓起來了
ST.mitten = async g => {
  const l = M.digToday(), h = hand(), b = h.length ? `口袋裡溫溫的。有 ${h.length} 樣東西，要拿去枕頭鎮的失物招領處。` : ''; U.hideBox(); if (!l.length || M.FAST){ await g.say('戴上手套，摸了摸地上。\n……' + (l.length ? '好幾個地方，鼓鼓的。' : '今天的被子，都是平的。明天再來。')); if (b) await g.say(`（${b}）`); return; }
  await new Promise(ok => { const st = v => U.stage(M.mapSvg(v, l.map(a => ({id: a, room: 0, on: 1}))), 'map'), p = U.push(`<div class="m-hd"><button type="button" class="hb" data-f="back" aria-label="返回">${U.ic('back')}</button><b>今天鼓起來的被子</b><span class="sp"></span><small>${l.length} 個地方</small></div>${b ? `<p class="m-dsc go">${b}</p>` : ''}<div class="m-ch m-sc">${l.map((a, i) => `<button type="button" data-f="a:${a}" ${i ? '' : 'data-1'}>${U.ic(M.AREA[a].town ? 'home' : 'map')}<span>${M.AREA[a].n}</span>${M.lostAt(a) ? '<small>好像溫溫的</small>' : ''}</button>`).join('')}</div>`, {back: () => { U.pop(p); U.stage(null); ok(); }, move: t => { const v = t.dataset.f.split(':'); if (v[0] === 'a') st(v[1]); }, click: (t, k, v) => st(v)}); st(null); });
};
const side0 = M.side; M.side = () => { const l = side0 ? side0() : [], h = hand().length; if (F('lo0') && F('lo_photo') !== 2) l.push('失物招領：' + (h ? `有 ${h} 樣東西要拿去枕頭鎮。` : F('lo9') ? '小窩鎮，自己家門口。' : `還回去 ${back()}／9 樣。`)); return l; };

/* ================= 地方 ================= */
const def = (id, w, h, W0, H0, d, o) => { M.OBJ[id] = Object.assign({w, h, W: W0, H: H0, b: 4, s: 1, d}, o); };
def('hatch', 1, 1, 88, 78, () => TR('scale(.846)', `<ellipse cx="52" cy="84" rx="46" ry="6" fill="rgba(60,40,80,.18)"/>` + P('M8 50h88l4 32q-48 8 -96 0z', '#fff6e6', {s: 3.4}) + STIT('M14 56h76l3 20q-41 6 -82 0z', '#ffb3cc', 2.2) + P('M30 54h44l4 24h-52z', '#2c2038', {s: 3}) + L('M34 62h36M32 70h40', '#c98f55', 4.6) + P('M26 52q-4 -24 2 -44h48q6 20 2 44z', '#d9a066', {s: 3.4}) + L('M40 10v40M64 10v40', '#b07a45', 2.6) + R(33, 17, 38, 18, 3, '#fffdf0', {s: 2.8}) + L('M39 23h26M39 29h17', '#ff7a9a', 2.8) + E(52, 43, 3.4, 3.4, '#ffd35a', {s: 2.4})), {door: 0});
// 櫃子：九格（還回去的蓋章、還沒有的空著），lo9 以後最下面多一格。花樣的號碼＝還了幾個（10 是多一格、11 是那一格也蓋章了）
def('lostsh', 4, 1, 192, 118, v => R(4, 4, 184, 110, 6, '#c98f5c', {s: 3.4}) + Array.from({length: 9}, (_, i) => { const x = 13 + i % 5 * 34 + (i > 4 ? 17 : 0), y = i > 4 ? 46 : 13; return R(x, y, 29, 27, 2, '#8a5a38', {s: 2.2}) + (i < v ? `<rect x="${x + 4.5}" y="${y + 5}" width="20" height="17" rx="2" fill="#fffaf0"/><circle cx="${x + 14.5}" cy="${y + 13.5}" r="6" fill="none" stroke="#e2504f" stroke-width="2"/><path d="M${x + 14.5} ${y + 17}q-3.600 -2.200 -3.200 -4.400q1.200 -1.800 3.200 .4q2 -2.200 3.200 -.4q.4 2.200 -3.200 4.400z" fill="#e2504f"/>` : R(x + 7, y + 16, 15, 6, 1, '#e6cfa8', {s: 1.6})); }).join('') + (v > 9 ? R(70, 80, 52, 29, 3, '#ffe9b0', {s: 2.6}) + P('M96 101q-9 -5 -8 -11q3 -4 8 1q5 -5 8 -1q1 6 -8 11z', v > 10 ? '#ff7a9a' : '#fff', {s: 2.2}) : L('M16 92h160', '#a9743f', 3)), {v: 12});
const A = M.AREA, put = (o, k, ...l) => { (o[k] = o[k] || []).push(...l); };
put(A.pillow, 'obj', ['hatch', 28, 22, 0, {to: {to: 'lost', if: 'clock', no: '小木門上貼著一張紙條。\n「失物招領處。鐘響了才開門。……很久沒有響了。」'}}]);
M.ROOM.lost = {n: '失物招領處', sub: '掉了的東西，都在這裡', w: 11, h: 9, fl: 'wood', wl: '#f3dfe8', wp: 'dot', ex: 5, bgm: 'rest', obj: [['lostsh', 2, 2, () => F('lo_photo') === 2 ? 11 : F('lo9') ? 10 : back(), {run: async g => { const n = back(); await g.say(n ? `櫃子。一格一格的，已經有 ${n} 格蓋章了。` : '櫃子。一格一格的，都是空的。標籤已經準備好了。'); if (F('lo9')) await g.say('最下面那一格，寫著「小窩」。……字很小，可是很清楚。'); }}], ['drawer', 7, 2, 0, {t: '抽屜裡有好多標籤。每一張都是手寫的。'}], ['drawer', 8, 2, 0, {t: '「針」「線」「備用的線」「備用的備用的線」。'}], ['plant', 0, 2, 0],
    ...[2, 3, 4, 5, 6, 7, 8].map(x => ['counter', x, 4]), ['crate', 10, 3, 0, {t: '一箱鈕扣。上面寫：「沒有人在找的。」'}], ['crate', 10, 4, 0, {t: '一箱單隻的襪子。上面寫：「另一隻在找的。」'}], ['sockp', 10, 5, 0, {t: '一隻襪子。標籤寫著：「不急。」'}], ['bench', 0, 6, 0, {t: '給等的人坐的椅子。坐墊還是新的。'}], ['mat', 5, 8, 0]],
  npc: [{k: 'lostf', id: 'lostc', x: 5, y: 3, d: 'd', nm: N, run: (g, e) => ST.lost(g, e)}]};
})(globalThis.MON = globalThis.MON || {});
