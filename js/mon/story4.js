/* 夢獸劇情（四）：信箱裡的信、龍龍的葉子、秘密花園、好夢試睡員、點心櫃失竊案、浴缸號出航（2027-01-02）。
   人、地方、東西都是小窩本來就有的：史努比的《浴缸號出航》在 js/mail.js，點心櫃那件事在 js/skitdata.js，「最好睡的是你旁邊」也是。口氣照 docs/gpt/0-全部個性和規則.md。
   地方和人站在哪裡寫在 map6.js。旗標：ml_信 看過的信；lf1～7 葉子；gdn 知道假樹、gdopen 推倒了；bd_床 睡過的床；case0～5 點心櫃；sail0 收到邀請、sl1 到沙發島、sl2 有枕頭帆、sl3 到點心盒島、sl4 打開點心盒、sailed 回家了。 */
(function(M){
'use strict';
const U = M.ui, F = k => M.F(k), G = () => M.G, W = M.W, ST = M.ST = M.ST || {}, ACT = M.ACT = M.ACT || {}, K = M.K, {E, P, L, TR, FLUFF, DOTS, mix, O} = K;
const nOf = (p, n) => Array.from({length: n}, (_, i) => F(p + (i + 1))).filter(Boolean).length;
M.objSvg = (id, v = 0) => { const d = M.OBJ[id]; return M.mkSvg(d.W, d.H, () => d.d(v)); };

/* ================= 信 =================
   M.MAIL：{id, if 什麼時候寄到, who 誰寫的（娃娃）或 n＋p（名字＋長相）, env 信封的樣子, see 看到信封時的旁白, t 信的內容, gift [道具, 幾個], run 看完之後}
   家門口的信箱可以看，休息站的可可也會幫忙轉（一次最多兩封）。 */
const sh = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2a1f3a" opacity=".16"/>`, R = (...a) => K.R(...a);
const env = (c, x = 0, y = 0) => R(22 + x, 34 + y, 216, 136, 12, c, {s: 4, f: 1}) + P(`M${26 + x} ${150 + y}q104 14 208 0v8q0 8 -8 8h-192q-8 0 -8 -8z`, mix(c, -.07), {s: 0, f: 1}) + L(`M${28 + x} ${42 + y}L${130 + x} ${116 + y}L${232 + x} ${42 + y}`, mix(c, -.18), 4);
const stamp = (r, c) => TR(`rotate(${r} 206 66)`, R(188, 44, 36, 42, 3, '#fff', {s: 3, f: 1}) + E(206, 65, 10, 10, c, {s: 2.4}));
const paw = (x, y, s, c) => TR(`translate(${x} ${y}) scale(${s})`, E(0, 6, 10, 8, c, {s: 0, f: 1}) + [[-12, -4], [-4, -11], [5, -11], [13, -4]].map(a => E(a[0], a[1], 4, 5, c, {s: 0, f: 1})).join(''));
const ENV = {
  egg: () => env('#fff6d6') + stamp(24, '#ffc83a'),
  dog: () => env('#ffe8d2') + stamp(-4, '#ff9cc2') + L('M34 150q7 -9 14 0q7 -9 14 0q7 -9 14 0', O, 3.4) + L('M36 136q6 8 12 0q6 8 12 0q6 8 12 0', O, 3.4) + paw(150, 140, 1, '#c98f5c'),
  kuri: () => env('#ffffff') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => L(`M${34 + i * 23} 166h11`, i & 1 ? '#7ab8f0' : '#f07a8a', 6)).join('') + stamp(0, '#b9784a') + L('M44 140h62M44 150h40', '#8a7aa8', 3),
  platy: () => env('#d8ecfb') + stamp(6, '#7ab8f0') + [[60, 140, 15], [92, 152, 8], [180, 128, 11], [132, 138, 6]].map(a => E(a[0], a[1], a[2], a[2] * .8, '#a8d3f2', {s: 0, f: 1})).join('') + L('M52 132q10 5 20 0M104 144q12 5 24 0', '#7aa8cc', 3),
  leaf: () => TR('translate(36 4) scale(4.300)', M.OBJ.leafn.d(0)),
  mood: () => env('#f5e6d4') + stamp(-10, '#9a8aa8') + [[60, 142, 1], [96, 126, 1], [132, 148, 1.7], [182, 134, 1]].map(a => TR(`translate(${a[0]} ${a[1]}) scale(${a[2]})`, E(-4, 0, 5, 8, '#8f6a4a', {s: 0, f: 1, r: -12}) + E(5, 0, 5, 8, '#8f6a4a', {s: 0, f: 1, r: 12}))).join(''),
  inn: () => FLUFF(40, 48, 17, '#fffdf8', 7) + FLUFF(222, 158, 19, '#fffdf8', 7) + FLUFF(36, 156, 14, '#fff6fa', 7) + env('#ffdfe9') + FLUFF(130, 40, 15, '#fffdf8', 7) + stamp(3, '#ff9cc2'),
  snoopy: () => env('#f2ecdd', 10, -16) + env('#f7f2e6', 5, -8) + env('#fffdf6') + stamp(-6, '#f07a6a') + L('M44 138h74M44 149h58M44 160h66', '#9a92ac', 3),
  snow: () => env('#e4f1fd') + stamp(9, '#9fd0f5') + [[56, 140], [96, 152], [176, 142], [140, 156]].map(([x, y]) => [0, 60, 120].map(a => TR(`rotate(${a} ${x} ${y})`, L(`M${x - 8} ${y}h16`, '#fff', 3.4))).join('')).join(''),
  piggy: () => env('#dcb487') + stamp(0, '#ffd95a') + L('M130 34v136M22 104h216', '#a97c4c', 4) + E(130, 104, 15, 15, '#ffd24a', {s: 3}) + L('M130 97v14M124 104h12', '#b98a2a', 3),
  bell: () => env('#fdf1dc') + stamp(5, '#ffd35a') + TR('translate(106 88) scale(1.150)', M.IC.catbell()) + L('M92 116q-7 7 0 14M84 112q-11 11 0 22M170 116q7 7 0 14M178 112q11 11 0 22', '#e0a02e', 3.4),
  cat: () => env('#fffdf8') + paw(130, 138, 2.3, '#8a8296'),
  note: () => TR('rotate(-5 130 100)', R(76, 56, 108, 88, 4, '#fffdf0', {s: 4}) + L('M76 100h108M130 56v88', '#e0d4b8', 3)),
  bundle: () => P('M46 82q84 -34 168 0l10 74q-94 30 -188 0z', '#fff6ee', {s: 4}) + K.CL(P('M46 82q84 -34 168 0l10 74q-94 30 -188 0z', '#fff'), [0, 1, 2, 3, 4, 5].map(i => `<rect x="${40 + i * 34}" y="40" width="17" height="150" fill="#ff9cb8" opacity=".5"/>`).join('') + [0, 1, 2, 3].map(i => `<rect x="20" y="${62 + i * 32}" width="220" height="16" fill="#ff9cb8" opacity=".5"/>`).join('')) + P('M46 82q84 -34 168 0l10 74q-94 30 -188 0z', 'none', {s: 4}) + L('M130 62v112M38 122q92 22 184 0', O, 11) + L('M130 62v112M38 122q92 22 184 0', '#8fc6f5', 5.500) + P('M130 66q-34 -34 -44 -10q2 20 44 10q34 -34 44 -10q-2 20 -44 10z', 'none', {s: 11}) + `<path d="M130 66q-34 -34 -44 -10q2 20 44 10q34 -34 44 -10q-2 20 -44 10z" fill="none" stroke="#8fc6f5" stroke-width="5.5"/>` + TR('rotate(8 176 112)', R(150, 92, 54, 38, 3, '#fffdf0', {s: 3}) + L('M158 103h36M158 112h28M158 121h32', '#c9b9a4', 2.6)),
  tub: () => env('#e3f1fd') + stamp(-3, '#7ab8f0') + TR('translate(84 66) scale(.58)', M.OBJ.tubs.d(0)),
};
const MAIL = M.MAIL = [
  {id: 'egg', if: 'b1', who: 'egg', env: 'egg', see: '一個很普通的信封。郵票貼歪了。', t: ['蛤。要寫什麼。', '上次你贏了，我就躺回去了。現在還躺著。', '可可我喝不完。給你。……好累喔，寫到這裡。'], gift: ['cocoa', 3]},
  {id: 'pic', if: 'b1', n: '紙條', env: 'bundle', see: '一個軟軟的包裹，用毛線綁著。紙條是小窩主人的字。', t: ['「聽說你走得很遠。」', '「這床小棉被有點舊，破了九個洞。我還沒補。」', '「天氣好的時候，找個地方坐下來，煮點東西吃。食譜跟冰箱上貼的一樣。」'], gift: ['picnic', 1], run: async g => { await g.say('（在外面用，就可以鋪開來野餐。放到快捷鍵更快喔。）'); }},
  {id: 'dog', if: 'rival2', who: 'dog', env: 'dog', see: '信封上有牙印。', t: ['汪！我跟你說！我到海邊了！海好大！真的很大！', '我撿到球！是掉在地上的！不是我藏的！真的啦！分你！', '下次見面再比一次！我會變很強！對不對！\n（翻譯：對。）'], gift: ['good', 3]},
  {id: 'bell', if: () => !!(G().been || {}).line, n: '助手的信', p: 'aide', env: 'bell', see: '信封裡有東西，一直在響。', t: ['老師換了一顆不會響的鈴鐺。舊的這顆，叫我拿去丟掉。', '牠說，舊的一靠近點心就會響，害牠不能好好「巡邏」。', '我試過了。旁邊有藏起來的東西，它就會響。丟掉好可惜，所以給你。', '老師如果問起來，就說我丟很遠了。'], gift: ['catbell', 1], run: async g => { await g.say('（從包包的「重要」可以搖一搖。放到快捷鍵更快喔。）'); }},
  {id: 'lost', if: () => F('clock') && !F('lo0') && !!(G().been || {}).yarn, n: '招領處的通知', p: 'lostf', env: 'note', see: '一張摺得很整齊的紙。上面別了一根針。', t: ['您好。這裡是【枕頭鎮】的失物招領處。公園旁邊，有一個小木門。', '最近被子一直鼓起來。底下的東西，有幾樣摸起來，很像是你們家的。', '有空來一下。不急。東西不會跑。……以上。阿針。']},
  {id: 'kuri', if: 'b2', n: '栗子的信', p: 'chestnut', env: 'kuri', see: '一個非常工整的信封。右下角寫著：「準時送達。」', t: ['您好。我是郵差栗子。', '車換新的了。舊的給你。煞車、鈴鐺、輪子，都檢查過。', '騎車請看前面。屋子裡不能騎。以上。'], gift: ['trike', 1], run: async g => { await g.say('（從包包的「重要」可以騎。放到快捷鍵更快喔。）'); }},
  {id: 'platy', if: 'b2&lamp', who: 'platy', env: 'platy', see: '信封有點濕。字糊掉了一點。', t: ['咦。信紙掉進水裡了。……還有，筆也是。', '澡堂的水現在很乾淨。老闆娘說，你來的話不用錢。', '這個是河底撿到的，會發光。鴨比有兩顆，給你一顆。', '……道館沒有人的時候，就是漂走了。不用擔心。'], gift: ['pearl', 1]},
  {id: 'tree', if: () => !!(G().been || {}).mud, n: '葉子上的字', env: 'leaf', see: '信封裡沒有信，只有一片葉子。葉子背面有字。', t: ['嘿嘿。你猜我是誰。', '我跟你說，小窩鎮最南邊那排樹，中間有兩棵是假的。推一下就倒了。', '是我弄的。……不要生氣嘛。裡面很漂亮喔。'], run: async g => { g.set('gdn'); await g.say('……小窩鎮的最南邊。', 'sloth'); }},
  {id: 'mood', if: 'b3', who: 'moodeng', env: 'mood', see: '信封上全是泥巴腳印。有一個特別大。', t: ['看我看我！！這封信是我自己踩的！！', '我今天跳到門框了！！沒有人看到！！所以寫信告訴你！！', '才沒有想你咧！！是郵票太多！！……好啦這個給你啦！！', '下一次要跳天花板！！你要來看！！'], gift: ['dream', 1]},
  {id: 'egg2', if: () => M.G.badge.length >= 2 && !F('etr0'), who: 'egg', env: 'egg', see: '又是那個信封。郵票還是歪的。', t: ['蛤。又是我。', '我要完成一件大事。要好幾天。一個人做不完。', '有空來一下。……沒空也沒關係。反正我不會跑。']},
  {id: 'inn', if: 'b3', n: '枕頭旅館的信', p: 'sheepf', env: 'inn', see: '信封軟軟的，裡面塞了棉花。', t: ['枕頭旅館在找【好夢試睡員】。條件只有一個：很會睡。', '問了一圈，大家講的都是你的名字。', '有空來一下。沒空的話，睡飽再來也可以。'], run: async g => { g.set('bed0'); }},
  {id: 'snp1', if: 'plane&b3', who: 'snoopy', env: 'snoopy', see: '一個很厚的信封。上面寫著：「給讀者。請慢慢看。」', t: ['咳咳。最新連載，《浴缸號出航》第一回。', '「浴缸號是一艘白色的船。船長是一隻很勇敢的狗。」', '「前面是一片深藍色的地毯海。船長大喊：出發！」', '……好啦其實寫到這裡，作家就睡著了。下回待續。'], run: async g => { await g.say('信封裡還夾了稿費。……好像寄反了。'); await g.money(500); }},
  {id: 'dog2', if: 'rival3', who: 'dog', env: 'snow', see: '信封冰冰的。角落有牙印。', t: ['汪！雪是冰的！我吃了！', '我在雪裡面挖到這個！本來以為是拖鞋！不是拖鞋！好可惜！', '可是很暖！給你蓋！我有毛！我不用！'], gift: ['quilt', 1]},
  {id: 'piggy', if: 'hqok', who: 'piggy', env: 'piggy', see: '一個牛皮紙袋。裡面夾了一張收據。', t: ['欸，不是我要講啦。那三顆鈕扣的事，我回去算過了。', '找回來要算一筆，保管費要算一筆，感情另外算。……利息一顆純金的，夠意思了吧。', '公司現在九點關燈。算了啦，其實八點半就沒人了。……不錯嘛。', '對了，口袋重的話，來頂樓找我。我這裡可以放。'], gift: ['gold', 1]},
  {id: 'cat', if: 'hqok', n: '沒有寫名字的信', env: 'cat', see: '信封上沒有字，只有一個肉球印。有饅頭的味道。', t: ['喂。出大事了。', '研究所的點心櫃，少了一塊。本大爺最喜歡的那一塊。', '找一個會查案的來。快點。……不是在求你，是讓你表現。'], run: async g => { g.set('case0'); await g.say('……是誰寫的，一點都看不出來。', 'sloth'); }},
  {id: 'snp2', if: 'rival4', who: 'snoopy', env: 'snoopy', see: '比上次更厚的信封。摸起來有一半是空白的紙。', t: ['咳咳。《浴缸號出航》第二回。', '「船長發現，他需要一位助手。條件：會看地圖。」', '「不會看也可以。船長也不會。」', '……編輯說這一回太短。作家說，短才有餘韻。好啦其實是肚子餓了。'], gift: ['night', 3]},
  {id: 'home', if: 'hof', n: '紙條', env: 'note', see: '一張摺得很小的紙條。是小窩主人的字。', t: ['「聽說你贏了。」', '「冰箱裡有布丁。有寫名字。」', '「不用急著回來。布丁不會跑。」'], run: async g => { g.set('pud'); await g.emote('me', 'heart', 800); }},
  {id: 'snp3', if: 'late1', who: 'snoopy', env: 'tub', see: '信封上畫了一艘浴缸。畫得很認真，還有影子。', t: ['各位讀者。……啊，就你一個。', '第三回寫不出來。因為還沒有發生。', '泡泡港的碼頭，浴缸號。作家缺一位助手。', '會不會游泳都可以。作家不會。'], run: async g => { g.set('sail0'); W.refresh(); }},
];
M.mailNow = () => F('dex') ? MAIL.filter(m => !F('ml_' + m.id) && M.cond(m.if)) : [];
const letter = async (g, m) => {
  const n = m.who ? M.DOLL[M.swapDoll(m.who)].n + '的信' : m.n, o = m.who || m.p ? {who: m.who || m.p} : undefined; U.hideBox(); M.sfx('item2'); U.stage(`<div class="m-let">${M.mkSvg(260, 190, () => sh(130, 180, 96, 7) + ENV[m.env]())}</div>`, 'let');
  await g.say(m.see); for (const s of m.t) await g.say(s, n, o); g.set('ml_' + m.id); U.hideBox(); U.stage(null); if (m.gift) await g.give(...m.gift, {find: 0}); if (m.run) await m.run(g); M.save(1);
};
ST.letter = letter;
ST.mail = async g => {
  let l = M.mailNow(); if (!l.length){ if (!F('lf1')) return ST.leaf(g, 1); return g.say(['信箱是空的。風在裡面睡覺。', '信箱是空的。……有一隻小蟲在裡面打呼。', '今天沒有信。打開又關上，聲音很好聽。'][M.dayN() % 3]); }
  for (;;){ await letter(g, l[0]); l = M.mailNow(); if (!l.length || !await g.ask(`還有 ${l.length} 封信。要看下一封嗎？`)) break; }
};
// 休息站補體力以後，可可會轉交（三輪車那封先給）
ST.mailCocoa = async (g, o) => { const l = M.mailNow().sort((a, b) => (b.id === 'kuri') - (a.id === 'kuri')); if (!l.length) return; await g.say(F('mlc') ? '對了，有你的信喔。' : '對了，有你的信喔。栗子說找不到你，就先放我這裡了。', '可可', o); g.set('mlc'); for (const m of l.slice(0, 2)) await letter(g, m); const k = M.mailNow().length; if (k) await g.say(`還有 ${k} 封，我先幫你收著。下次來再看，不急。`, '可可', o); };
ST.fridge = async g => {
  if (!F('pud') || F('pudg')) return g.say('冰箱上貼了一張便條：「布丁是蛋黃哥的（字很醜）」。'); await g.say('冰箱裡有一個布丁。蓋子上貼了一張小紙條。'); await g.say('「{me}的。」'); await g.say('……是我的。', 'sloth'); g.set('pudg'); await g.give('pudding'); await g.say('旁邊還有一個小盤子，跟一支小湯匙。都洗好了。'); M.save(1);
};

/* ================= 龍龍的葉子（七片，不分先後；葉子上不寫是誰） ================= */
const LEAF = [, {t: ['嘿嘿。來找我。']}, {t: ['我躲在樹後面。這裡每一棵都長一樣。', '齁。現在我自己也找不到我了。'], it: ['honey', 1]}, {t: ['海邊不好躲。葉子一直飛走。', '我追葉子，追到忘記躲。'], it: ['bubb', 2]}, {t: ['泥巴會留腳印。所以我把腳印也藏起來了。', '用屁股。'], it: ['mint', 2]}, {t: ['躲在棉花裡，只有葉子露出來。', '蝴蝶停在上面，害我打噴嚏。'], it: ['clover', 1]}, {t: ['雪好冰。我有一個計畫。', '……計畫是回去喝熱的。'], it: ['lemon', 2]}, {t: ['你走好遠喔。我在最上面。', '真的不是在等你。……好啦是。'], it: ['quilt', 1]}];
ST.leaf = async (g, n) => {
  const l = LEAF[n]; if (F('lf' + n)) return; if (n === 7){ await g.emote('me', '!'); await g.say('腳底黏黏的。……翻過來看，是一片葉子。'); } else await g.say(n === 1 ? '信箱裡沒有信，只有一片葉子。葉子背面有字。' : '地上有一片葉子。葉子背面有字。');
  U.stage(`<div class="m-let">${M.mkSvg(260, 190, ENV.leaf)}</div>`, 'let'); for (const s of l.t) await g.say(`「${s}」`); U.stage(null); g.set('lf' + n); W.refresh(); const k = nOf('lf', 7); M.sfx('get'); await g.say(`把葉子收好了。（葉子 ${k}／7）`); if (k === 1) await g.say('……是誰呢。', 'sloth'); if (l.it) await g.give(l.it[0], l.it[1], {t: `葉子下面壓著【${M.ITEMS[l.it[0]].n}】${l.it[1] > 1 ? ` ${l.it[1]} 個` : ''}！`}); if (k === 7 && !F('lfdone')) await g.say('七片都撿到了。……寫字的人，應該在很高的地方。'); M.save(1);
};
// 七片都撿到，跟龍龍說話的時候（story3.js 的 ST.champ 會先問這裡）
ST.leafEnd = async (g, e) => {
  if (F('lfdone') || nOf('lf', 7) < 7 || !F('t_dino')) return false; const p = 'dino'; await g.hop(e); await g.say('齁——！七片都撿到了！你好會找！', p); await g.say('最後一片黏在你腳底下，對不對！我有看到！我一直憋笑，憋到肚子痛！', p); await g.say('……原來是你。', 'sloth');
  if (F('case2')) await g.say('研究所那片也是我的！我只是路過！紅豆餅真的不是我吃的喔！這次是真的真的不是我！', p); await g.say('這一片是我最好的葉子。拿這個躲起來，誰都看不到。給你！', p); g.set('lfdone'); await g.give('leaf'); await g.say('下次換你躲，我來找！我會數到一百！……可是我數到二十就會忘記。', p); M.save(1); return true;
};

/* ================= 咕嚕嚕秘密花園 ================= */
ST.fakeTree = async g => {
  await g.say('這棵樹怪怪的。……是紙板做的。'); await g.say('上面的葉子，是用膠帶貼上去的。'); if (!await g.ask('推一下嗎？')) return; U.hideBox(); await g.hop('me'); M.sfx('bump'); g.set('gdopen'); W.refresh(); M.sfx('ballland'); await g.shake(300); await g.say('咚。兩棵一起倒了。'); await g.say('後面有一條小路，聞起來有花的味道。'); M.save(1);
};
ST.gardener = async (g, e) => {
  const N = '種花爺爺', o = {who: 'gramps'}, say = s => g.say(s, N, o), ready = async () => { g.set('ing', 1); g.set('gb', 30); M.sfx('item2'); await g.say('借到 30 顆【花園球】！', null, {ic: 'gball'}); };
  if (!F('gd1')){ if (e){ await g.emote(e, '!'); g.face('me', e); g.face(e, 'me'); } await say('你怎麼進來的？……哦，那兩棵假樹又倒了。'); await say('這裡是【咕嚕嚕秘密花園】。一開始只有石頭和草。搬一搬、種一種，就變成這樣了。'); await say('花開了以後，小客人就來了。牠們很害羞，所以這裡不能對戰。'); await say('要交朋友的話，就輕輕丟這個。丟點心，牠會留久一點。靠近一點，比較丟得到。'); g.set('gd1'); M.done('gd'); await ready(); return say('今天這些不用錢。走的時候，球記得還我。'); }
  if (F('ing') && F('gb')){ await say(`還有 ${F('gb')} 顆。慢慢來，草叢又不會跑。`); return; }
  if (!M.did('gd')){ await say(F('ing') ? '丟完啦？來，今天的還沒拿吧。' : '今天的花開得很好。小客人也很多。'); M.done('gd'); return ready(); }
  if (!await g.ask('今天的已經給過你了。再拿的話，一份 300 顆鈕扣，買肥料用的。要嗎？', N, o)) return say('那就坐一下。這裡的椅子很好睡。'); if (G().money < 300) return say('鈕扣不夠啊。沒關係，明天又有了。'); G().money -= 300; M.sfx('coin'); await ready();
};

/* ================= 雲朵百貨的電梯、每天都想比一場的皮蛋 ================= */
ST.dlift = async (g, n) => { if (!await g.ask(n ? '電梯。2 樓是遊樂場。要上去嗎？' : '要坐電梯回 1 樓嗎？')) return; U.hideBox(); M.sfx('door'); await W.go(n ? 'arcade' : 'dept', n ? 1 : 11, 3, 'd', {ms: 420}); M.sfx('m:twinkle'); M.save(1); };
const PD = ['汪！今天也要比！昨天的不算！今天的才算！', '我跟你說！我昨天晚上想到一個超厲害的！真的啦！', '汪！你來了！我沒有在等！是剛好站在這裡！站了一個早上！', '拖鞋？什麼拖鞋？不知道！先比一場再說！汪！'];
ST.pidanDaily = async (g, e) => {
  const p = 'dog'; if (!F('pdd')){ g.set('pdd'); await g.say('汪！冠軍！冠軍回來了！', p); await g.say('我跟你說！我決定了！我每天都要在這裡等你……不是！是每天剛好路過！', p); await g.say('每天比一場！對不對！', p); } else if (M.did('t_dogd')) return g.say('今天比過了！明天再來！我現在要去……沒有要去藏東西！', p); else await g.say(PD[M.dayN() % PD.length], p);
  if (!await g.ask('要跟皮蛋比一場嗎？'.replace('皮蛋', M.DOLL[M.swapDoll(p)].n))) return g.say('那我在這裡跑圈圈！跑完再問你一次！', p); await ST.snack(g, '等一下！你們看起來累累的！先吃這個！'); const r = await M.trainer('re_dog', e, {again: 'dogd'}); if (r === 'win') await g.say('汪嗚……又輸了！可是好好玩！明天也要喔！\n（翻譯：明天也要喔。）', p);
};

/* ================= 好夢試睡員 ================= */
const BED = {
  nestA: ['夢到自己變成一朵雲。飄得很慢，沒有人催。', '……雲的床單是天空。涼涼的。'], pilA: ['夢到星期一。可是誰都不用出門。', '……星期一也可以這麼好睡。'], pilC: ['夢到一張床。旁邊還有一張床。再旁邊還有一張床。', '……選不出來。選一選就睡著了。'], portA: ['夢到河底的石頭會發光。有人借我看最亮的那一顆。', '……枕頭有一點海的味道。'], light: ['夢到一間狗屋，慢慢飛過三朵雲。', '……燈塔的燈會轉。數到第三圈就睡著了。'],
  seahut: ['夢到一個比房間還大的浴缸。有人在旁邊一直跳。', '……海浪一直說「噓——」。所以很安靜。'], mudA: ['夢到一個院子，裡面全部都是左腳的拖鞋。', '……起來找不到拖鞋。夢裡的也找不到。'], lodge: ['夢到一整櫃的點心。每一盒都有寫名字，可是都不是我的。', '……被子很厚。翻身要先想一下。'], cityA: ['夢到大家都在找我。我躲得很好。', '……躲到一半就睡著了。沒有人找到，很好睡。'], cityC: ['夢到有一群羊在數我。一隻{me}。……一隻{me}。', '……只有一隻，所以一下就數完了。'], hq4: ['夢到邪惡豬排博士終於贏了一次。基地裡好安靜。', '……床很大。一個人睡，有一點太大。'],
};
M.bedN = () => Object.keys(BED).filter(k => F('bd_' + k)).length;
// 回 true＝有處理，false＝照原本的話說
ST.bed = async (g, id) => {
  if (!F('bedbk') || F('bd_' + id) || F('beddone')) return false; if (!await g.ask('這張床，要試睡看看嗎？')) return true; U.hideBox(); await U.fade(true, '#2b2440', 420); M.sfx('heal'); G().party.forEach(M.heal); await g.say(BED[id][0]); await g.wait(300); await U.fade(false, '#2b2440', 520); await g.say(BED[id][1], 'sloth'); g.set('bd_' + id); M.sfx('get'); const n = M.bedN();
  await g.say(`【試睡手冊】蓋了一個章！（${n}／10）\n夢獸們也睡得飽飽的。`); if (n === 10) await g.say('十張都蓋滿了。……最後還有一頁是空的。回枕頭旅館問問看。'); M.save(1); return true;
};
ST.bedbook = async g => { const n = M.bedN(); await g.say(`《試睡手冊》　蓋了 ${n} 個章。`); for (const k of Object.keys(BED).filter(k => F('bd_' + k))) await g.say(`【${M.ROOM[k].n}】\n「${BED[k][1].replace(/^……/, '')}」`); await g.say(F('beddone') ? '【最好睡的床】\n「你旁邊。」' : '還有空白的格子。看到床，就躺躺看。'); };
ST.inn = async (g, e) => {
  const N = '旅館老闆', o = {who: 'sheepf'}, say = s => g.say(s, N, o);
  if (F('bed0') && !F('bedbk')){ await say('啊，你來了！……站著也快睡著了，果然是你。'); await say('我們旅館想知道，全世界最好睡的床是哪一張。可是員工都不行，一躺下去就不寫心得了。'); g.set('bedbk'); await g.give('bedbook'); await say('看到別人家的床，就躺躺看。躺一次，蓋一個章。蓋滿十個再回來找我。'); await say('不急。本來就是睡覺的工作。'); M.save(1); return; }
  if (F('clock') && !F('innsub') && !(F('bedbk') && !F('beddone') && M.bedN() >= 10)){ await say('對了。上禮拜那位客人，我今天去叫他起床。'); await say('被子掀開來……裡面是一顆枕頭。人早就走了。'); await say('枕頭有付錢。很有禮貌。'); await say('旁邊還留了一本這個。拿去用吧。'); await g.give('tm_sub'); g.set('innsub'); await say('讓枕頭代替自己躺著。……我也想學。'); M.save(1); if (!F('hof')) return; }
  if (F('bedbk') && !F('beddone')){
    const n = M.bedN(); if (n < 10) return say(n ? `蓋了 ${n} 個章啦。心得寫得好短。……可是看了會想睡，很專業。` : '我們家樓上……就是這一層，也有床喔。可以從這裡開始。');
    await say('十張！你真的都睡過了！'); await say('那最後一頁。這一格要寫「最好睡的床」。……是哪一張呢？'); await g.emote('me', 'dots', 1000); await g.say('{me}想了很久。'); await g.say('每一張都很好睡。可是每一張，旁邊都沒有人打呼。'); await g.say('……你旁邊。', 'sloth'); await say('我旁邊？'); await g.say('不是。……是「你旁邊」。', 'sloth'); await g.emote(e, 'dots', 900); await say('……喔。我懂了。是家裡的那一個「你」，對不對。'); await g.say('老闆在最後一格寫下：\n「最好睡的床：你旁邊。」'); await say('沒有寫是哪一家、哪一張。不過大家應該都看得懂。'); g.set('beddone'); await g.give('softpil'); await g.give('dream', 3); await M.pinAll(g, 't', {t: '老闆從櫃台下面，拿出幾枚小小的別針。'}); ST.coins(50); M.save(1); return;
  }
  if (F('hof')){ await say(F('dsb') ? `上次你連做了 ${F('dsb')} 場夢。隔壁的客人說，你會說夢話。` : '對了，最裡面那張床有點特別。躺下去，夢會一場接著一場，很長。'); if (await g.ask('要睡睡看嗎？夢裡也可以對戰喔。醒來什麼都不會少。', N, o)) return M.dreamRun(g); return say('好的。床會一直在。'); }
  await say('歡迎光臨枕頭旅館。客人都還沒起床。'); await say('……上禮拜的客人也還沒起床。');
};

/* ================= 點心櫃失竊案 ================= */
const CAT = 'nyanko', SNP = 'snoopy';
const CLUE = [['地上的碎屑', '碎屑從櫃子前面開始，繞了研究所一圈，又繞回來。\n……走的人，好像沒有在看路。'], ['一小灘水', '一滴、一滴、一滴。從櫃子旁邊，滴到門口。'], ['一片葉子', '正面是葉子。翻過來，背面也是葉子。'], ['一顆鈕扣', '很亮的鈕扣。有人常常擦。']];
const snoop = async g => {                                // 研究所：看完四個線索
  await g.say('……少了一塊。', 'sloth'); await g.say('地上好像有什麼。'); const seen = new Set(); while (seen.size < 4){ const i = await g.pick(seen.size ? '還要看哪裡？' : '先看哪裡？', CLUE.map((c, j) => ({t: c[0], s: seen.has(j) ? '看過了' : '', dis: seen.has(j)})), null, {cancel: false}); U.hideBox(); const j = i < 0 ? [0, 1, 2, 3].find(k => !seen.has(k)) : i; seen.add(j); await g.say(CLUE[j][1]); }
  await g.say('……好多線索。頭有點重。', 'sloth'); await g.say('查案的話，那隻愛寫小說的狗說牠會。牠說牠當過什麼偵探。……吹牛的吧。', CAT); await g.say('去問問看。本大爺在這裡守著剩下的兩塊。', CAT); g.set('case1'); M.save(1);
};
const dimOn = on => { const a = U.root && U.root.querySelector('.m-dim'); if (!on){ if (a) a.remove(); return; } if (a || !U.root) return; const d = document.createElement('div'); d.className = 'm-dim'; U.root.querySelector('.m-stage').before(d); };
const night = async g => {                                // 研究所的晚上
  await U.fade(true, '#1d1838', 500); U.hideBox(); const me = W.p, c = g.E('prof'); if (W.fol) W.fol.hide = 1; ['aide', 'aide2'].forEach(k => { const e = g.E(k); if (e) g.rm(e); }); g.put('me', 9, 5, 'l'); me.z = -1; if (c) g.put(c, 4, 9, 'd'); W.cam.lock = null; dimOn(1); M.bgm('cave'); await g.wait(300); await U.fade(false, '#1d1838', 700);
  try {
    await g.say('半夜。研究所裡黑黑的。'); await g.say('……呼……呼……', CAT); await g.say('躲在桌子底下。桌子底下也很好睡。'); await g.emote('me', 'zz', 900); await g.emote('me', '!'); await g.say('有人在走路！'); if (c){ await g.emote(c, 'zz', 800); await g.to(c, 2, 6, {ms: 420}); await g.to(c, 6, 6, {ms: 420}); await g.to(c, 7, 3, {ms: 420}); g.face(c, 'u'); }
    M.sfx('door'); await g.say('櫃子的門，「咿——」地打開了。'); if (M.hasItem('catbell')) await g.say('……脖子上的鈴鐺，一聲都沒有響。難怪要換。', 'sloth'); await g.say('……呼……這塊……怪怪的……', CAT); await g.say('……試毒……本大爺來……試毒……', CAT); M.sfx('eat'); await g.say('喀滋。'); await g.say('……沒有毒……為了安全……再一塊……', CAT); M.sfx('eat'); if (c) await g.emote(c, 'heart', 900); await g.say('……是老師。', 'sloth'); await g.say('……眼睛閉著。', 'sloth'); if (c){ await g.to(c, 6, 6, {ms: 420}); await g.emote(c, 'zz', 800); }
  } finally { await U.fade(true, '#1d1838', 600); dimOn(0); me.z = 0; if (c && W.ents.includes(c)) g.put(c, 6, 4, 'd'); }
  g.set('case4'); M.save(1); await g.wait(600); W.enter('lab', 6, 5, 'u', {quiet: 1}); await Promise.race([W.wait, M.wait(1200)]); M.sfx('m:twinkle'); await U.fade(false, '#fff6da', 600); await g.say('天亮了。'); await morning(g);
};
const morning = async g => {                              // 隔天：要怎麼跟牠說
  const e = g.E('prof'); await g.say('喂。剩一塊了。又少一塊。', CAT); await g.say('昨天晚上你在吧。看到了沒。……是誰。', CAT); const i = await g.pick('要怎麼說呢。', [{t: '是老師自己'}, {t: '一隻胖胖的貓'}, {t: '沒看到，睡著了'}], null, {cancel: false}); U.hideBox();
  if (i === 0){ await g.say('……是老師自己。', 'sloth'); await g.emote(e, '!'); await g.say('胡說。本大爺睡覺的時候，是在睡覺。', CAT); await g.say('……嘴巴旁邊有紅豆。', 'sloth'); await g.emote(e, 'sweat', 900); await g.say('……這是痣。', CAT); } else if (i === 1){ await g.say('……一隻胖胖的貓。', 'sloth'); await g.emote(e, 'dots', 900); await g.say('哼。那隻貓一定很有品味。一挑就挑到最大塊的。', CAT); await g.say('……也不是胖。是毛多。', CAT); } else { await g.say('……沒看到。我睡著了。', 'sloth'); await g.emote(e, 'dots', 900); await g.say('……是喔。', CAT); await g.say('那就算了。不管是誰，本大爺原諒牠。心胸寬大。', CAT); }
  await g.say('好了好了，結案。說好的，櫃子開一次給你看。', CAT); g.set('ccopen'); W.refresh(); M.sfx('door'); await g.say('可以拿一樣。……一樣喔。本大爺有在數。', CAT); const P = [['crumb', 1, '每回合回一點體力，讓夢獸帶著'], ['dream', 5, '吃了會升 1 級'], ['gold', 2, '可以賣很多鈕扣'], ['ppup', 4, '招式可以用更多次']], j = await g.pick('要拿哪一樣？', P.map(q => ({t: M.ITEMS[q[0]].n + (q[1] > 1 ? ` ×${q[1]}` : ''), s: q[2]})), null, {cancel: false}); U.hideBox(); const q = P[Math.max(0, j)]; await g.give(q[0], q[1]);
  g.set('ccopen', 0); W.refresh(); g.set('case5'); M.done('cc'); M.sfx('door'); await g.say('……以後一天可以來拿一個。小的。只有你可以。', CAT); await g.say('不是謝禮。是封口費。', CAT); M.save(1);
};
ST.snackCase = async g => {
  if (!F('case0')) return g.say('貓咪老師的點心櫃。門上貼了一張紙條：「誰敢碰」。字很大。'); if (!F('case1')) return F('caseh') ? snoop(g) : ST.caseTalk(g, CAT); if (F('case3') && !F('case4')){ if (!await g.ask('今天晚上，要躲在桌子底下看看嗎？')) return; return night(g); } if (!F('case5')) return F('case4') ? morning(g) : g.say('【紅豆餅】還有兩塊。老師的眼睛一直看著這邊。');
  if (M.did('cc')) return g.say('換了新的紙條：「一天一個。本大爺有數。」'); M.done('cc'); await g.say('換了新的紙條：「一天一個。本大爺有數。」'); g.set('ccopen'); W.refresh(); M.sfx('door'); const it = M.dayPick('cc', ['cake', 'honey', 'cocoa', 'mint', 'candy', 'nut', 'peach', 'berry']); await g.give(it, 1, {t: `從櫃子裡拿了【${M.ITEMS[it].n}】！`}); g.set('ccopen', 0); W.refresh();
};
// 每隻娃娃被問話的時候。回 true＝有講，不用再講平常的話
const ASK = {
  platy: [1, ['咦。點心櫃？', '水是鴨比滴的。鴨比去還老師的毛巾。剛洗好，還沒有很乾。', '那時候【紅豆餅】有三塊。鴨比有數。因為毛巾也是三條。']],
  piggy: [2, ['欸欸欸，先說好，不是我喔。', '鈕扣？喔，那顆我掉的。去跟老師收飯錢的時候掉的。算了啦，送你。', '不是我要講啦，我是撲滿。肚子裡都是鈕扣，哪裡有地方放紅豆餅。……不准搖！']],
  egg: [3, ['蛤。', '從這裡走到研究所，要三天吧。', '為了一塊餅……算了啦。……你有順路的話，幫我帶一塊。']],
  moodeng: [4, ['才沒有偷咧！！我只是在窗戶外面練跳！！', '剛好看到的！！半夜有一個胖胖的影子！！走得超慢！！', '眼睛是閉著的！！……我才沒有嚇到咧！！是我自己想回家的！！']],
};
ST.caseTalk = async (g, d) => {
  if (d === CAT){
    if (!F('case0') || F('case5')) return false; if (F('case4')){ await morning(g); return true; } if (F('case3')){ await g.say('怎麼樣，查到了沒。……想躲在櫃子旁邊看？隨便你。本大爺晚上都在睡覺，不會吵到你。', CAT); return false; } if (F('case1')){ await g.say('去找那隻會查案的啊。本大爺在守著。……沒有在流口水。', CAT); return false; }
    if (!F('caseh')){ g.set('caseh'); await g.say('來了啊。……才沒有在等你。是櫃子在等你。', CAT); await g.say('本大爺昨天晚上數過。【紅豆餅】，三塊。', CAT); await g.say('今天早上，兩塊。', CAT); await g.say('……少一塊。', 'sloth'); await g.say('而且是最大的那一塊。……本大爺連早餐都吃不下。只吃了四顆饅頭。', CAT); await g.say('去查。查出來的話，櫃子就開一次給你看。從來沒有給別人看過喔。', CAT); } await snoop(g); return true;
  }
  if (d === SNP){
    if (!F('case1') || F('case3')) return false; if (!F('case2')){
      await g.say('失竊案？咳咳。讀者，你找對人了。', SNP); await g.say('本作家寫過推理小說。……好啦其實只畫了封面。封面上是我，拿放大鏡。很帥。', SNP); await g.say('一個好偵探，第一件事是喝茶。第二件事，是叫助手去問話。', SNP); await g.say('你就是助手。', SNP); await g.say('……喔。', 'sloth'); await g.say('水、鈕扣、碎屑。把可疑的都問一遍：鴨比、火腿、蛋黃哥、彈跳豬。', SNP); await g.say('葉子？葉子先不管。葉子到處都有。', SNP); g.set('case2'); await g.say('問完再回來。我負責最後那段，很帥的那段。', SNP); M.save(1); return true; }
    const n = nOf('cq', 4); if (n < 4){ await g.say(n ? `問了 ${n} 個。還差 ${4 - n} 個。偵探在這裡喝茶等你。` : M.drift() && !F('cq1') ? '火腿、蛋黃哥、彈跳豬在牠們平常的地方。鴨比……聽說又漂走了。去海上找。去吧，助手。' : '鴨比、火腿、蛋黃哥、彈跳豬。都在牠們平常的地方。去吧，助手。', SNP); return false; }
    await g.say('都問完了？好。咳咳。', SNP); await g.say('燈光慢慢暗下來。所有人都不敢呼吸。', SNP); await g.say('……這裡只有我們兩個。', 'sloth'); const X = ['鴨比的話，牠會先把餅泡軟。現場沒有泡軟的餅。', '火腿的話，牠會留收據。現場沒有收據。', '三天的路程。等牠走到，餅早就過期了。', '牠進去的話，櫃子會倒。櫃子沒有倒。'], Q = [...['platy', 'piggy', 'egg', 'moodeng'].map(k => ({t: M.DOLL[M.swapDoll(k)].n})), {t: '一個胖胖的影子'}];
    for (;;){ const i = await g.pick('助手，你說。拿走紅豆餅的，是誰！', Q, SNP, {cancel: false}); U.hideBox(); if (i === 4 || i < 0) break; await g.say(X[i], SNP); await g.say('再想想。偵探不急，偵探在喝茶。', SNP); Q[i].dis = 1; }
    await g.say('胖胖的影子。眼睛閉著。走得很慢。', SNP); await g.say('……有道理。本偵探剛剛也想到了。', SNP); await g.say('可是沒有名字，這一章就不能結束。助手，今天晚上，你躲在點心櫃旁邊看。', SNP); await g.say('……你呢。', 'sloth'); await g.say('我要留在這裡，寫下一章。絕對不是怕黑。', SNP); g.set('case3'); M.save(1); return true;
  }
  const a = ASK[d]; if (!a || !F('case2') || F('case3') || F('cq' + a[0])) return false; for (const s of a[1]) await g.say(s, d); if (d === 'piggy') await g.money(1); g.set('cq' + a[0]); M.sfx('item2'); const n = nOf('cq', 4); await g.say(`把牠說的話記下來了。（問話 ${n}／4）`); if (n === 4) await g.say('都問完了。回去找史努比。'.replace('史努比', M.DOLL[M.swapDoll(SNP)].n)); M.save(1); return true;
};

/* ================= 浴缸號出航 ================= */
// 在海上的畫面：cls＝白天 day、晚上 nt、傍晚 dk；sl＝拖鞋船漂過來
const STAR = () => { const r = M.seed(77), q = Array.from({length: 46}, () => `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 300).toFixed(0)}" r="${(1 + r() * 1.5).toFixed(1)}" fill="#fff" opacity="${(.35 + r() * .5).toFixed(2)}"/>`).join(''), c = Array.from({length: 13}, (_, i) => { const a = i / 13 * Math.PI * 2, k = i === 2 || i === 3 ? 44 : 68; return [200 + Math.cos(a - .9) * k, 142 + Math.sin(a - .9) * k]; }), in5 = [[178, 120], [214, 112], [232, 146], [196, 158], [170, 166]]; return `<svg class="sk" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">${q}<path d="M${c.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}z" fill="rgba(255,233,168,.12)" stroke="#ffe9a8" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>${c.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.600" fill="#fff3c0"/>`).join('')}${in5.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#ffd27a"/>`).join('')}</svg>`; };
const crew = (c, k) => `<b class="${c}"><img src="${M.dollSrc(M.swapDoll(k), 1)}" alt=""></b>`;
const voy = (cls, sl) => U.stage(`<div class="m-sea ${cls}">${cls === 'nt' ? STAR() : ''}<div class="wv b"></div><i class="sh">${M.objSvg('tubs', F('sl2') ? 1 : 0)}${crew('me', 'sloth')}${crew('cp', SNP)}</i>${sl ? `<i class="sl">${M.objSvg('slipb', 1)}${crew('dg', 'dog')}</i>` : ''}<div class="wv"></div></div>`, 'sea');
const cap = s => [s, SNP];
ST.pier = async (g, e) => {
  if (await ST.caseTalk(g, SNP)) return; if (!F('sl0')){ await g.say('讀者！你真的來了！', SNP); await g.say('咳咳。……我是說，船長早就知道你會來。', SNP); await g.say('這一艘，就是【浴缸號】。跟鴨比借的。洗好要還。', SNP); await g.say('目的地，地毯海的另一邊。聽說那裡有寶藏。', SNP); await g.say('……浴缸會浮在地毯上嗎。', 'sloth'); await g.say('好問題。船長不知道。', SNP); g.set('sl0'); } else await g.say(F('sl4') ? '助手！寶藏呢！上船說！' : F('sl1') ? '補給好了嗎？船長也補給好了。吃了兩份。' : '準備好了嗎？帶可可、帶點心、帶一條毯子。', SNP);
  if (!await g.ask('要上船嗎？', SNP)) return g.say('沒關係。船長可以先演一下出航。', SNP); M.sfx('stairs'); const [x, y] = M.loc('port', 34, 23); await W.go('deck', 10, 13, 'u'); G().back = {map: 'out', x, y}; M.save(1);
};
ST.gang = async g => {
  const back = async () => { G().back = null; M.sfx('stairs'); const [x, y] = M.loc('port', 34, 23); await W.go('out', x, y, 'd'); M.save(1); }, land = async id => { M.sfx('stairs'); await W.go(id, 16, 33, 'u'); M.save(1); }, isl = F('sailed') ? null : F('sl3') ? 'box' : F('sl1') ? 'sofa' : null;
  const l = [...(isl ? [{t: isl === 'box' ? '下船，到點心盒島' : '下船，到沙發島', k: isl}] : []), {t: F('sailed') || !isl ? '下船，回泡泡港' : '先回泡泡港一趟', s: isl ? '船長會在碼頭等你' : '', k: 'port'}], i = await g.pick('船邊的木板。要下船嗎？', l, null, {no: '留在船上'}); U.hideBox(); if (i < 0){ await g.walk('me', 'u'); return; } l[i].k === 'port' ? await back() : await land(l[i].k);
};
ST.board = async g => { if (F('sailed')){ if (!await g.ask('爺爺的船在這裡等。要回泡泡港嗎？')) return; M.sfx('stairs'); const [x, y] = M.loc('port', 34, 23); await W.go('out', x, y, 'd'); M.save(1); return; } if (!await g.ask('要回浴缸號上面嗎？')) return; M.sfx('stairs'); await W.go('deck', 10, 13, 'u'); M.save(1); };
ST.ferry = async g => {
  const N = '顧船的爺爺', o = {who: 'gramps'}; if (!F('fry')){ g.set('fry'); await g.say('船長回去寫稿了。說第二本要更厚。', N, o); await g.say('船讓我顧。我以前也開船，不過沒開過這麼滑的。', N, o); } const l = [{t: '沙發島', k: 'sofa'}, {t: '點心盒島', k: 'box'}, {t: '上船坐坐', k: 'deck'}], i = await g.pick('要去哪裡？慢慢開，慢慢到。', l, N, {who: 'gramps', no: '沒有要去'}); U.hideBox(); if (i < 0) return g.say('好。那我繼續曬太陽。', N, o);
  const k = l[i].k; M.sfx('stairs'); const [x, y] = M.loc('port', 34, 23); await (k === 'deck' ? W.go(k, 10, 13, 'u') : W.go(k, 16, 33, 'u')); G().back = {map: 'out', x, y}; M.save(1);
};
ST.captain = async (g, e) => {
  const say = s => g.say(s, SNP); if (await ST.caseTalk(g, SNP)) return;
  if (F('sl4')) return home(g, e);
  if (F('sl3')) return say('叉叉就在這座島上。船長顧船，助手去挖。……分工很重要。');
  if (F('sl2')) return night2(g, e);
  if (F('pilw')){ await g.say('……借到了。', 'sloth'); await g.say('把大大的枕頭抱到船上。'); await say('這個……就是這個！助手，幫我綁在桅杆上！'); await U.fade(true, '#fff', 300); g.set('sl2'); W.refresh(); M.sfx('m:wing'); await g.wait(300); await U.fade(false, '#fff', 400); await say('枕頭帆！'); await g.say('風一吹，枕頭鼓起來了。看起來好好睡。'); return night2(g, e); }
  if (F('sl1')) return say(F('isl1') ? '枕頭掉進沙發縫裡了？……咳咳。船長在這裡幫你加油。縫裡很黑，小夜燈記得帶。' : '船帆是一隻襪子。風吹過來，襪子動了，船沒有動。助手，去島上借一個大一點的。比如說……枕頭。');
  await say('歡迎登船，助手。這裡是船頭，那裡是船尾。'); await say('水龍頭是大砲。……好啦其實只是水龍頭。'); if (!await g.ask('要出發了嗎？路上可能會遇到大浪喔。', SNP)) return say('好。那船長先練習喊「出發」。……出發。……出發！不對，這個太大聲。');
  await say('咳咳。'); U.hideBox(); await U.fade(true, '#bfe3fb', 300); voy('day'); M.bgm('sail'); await U.fade(false, '#bfe3fb', 300); await g.hop('me'); await say('出發！'); M.sfx('splash'); await g.say('浴缸號開出去了。前面是一片深藍色的地毯海。'); await g.say('很慢。……比走路還慢。剛剛好。'); await g.wait(500);
  await g.shake(600); await g.say('船突然晃了一下。'); await g.shake(800); await g.say('又晃了一下。這次比較大。'); await say('大浪！船長抓緊船舵！助手抓緊船長！'); await g.say('看我看我！！我在跳！！這裡好軟！！', 'moodeng'); await g.say('……浪會講話。', 'sloth'); await g.say('誰擋路！！……喔是你喔！！那就來比啊！！', 'moodeng'); U.stage(null);
  const r = await M.trainer('sail_moo', null, {place: {k: 'field', th: 'deck', ph: 'day'}}); if (r !== 'win') return; voy('day'); await g.say('才沒有輸咧！！是地毯太滑！！', 'moodeng'); await g.say('那邊有一座島！！我跳起來的時候看到的！！……順便告訴你而已！！', 'moodeng'); await g.say('地毯海慢慢平下來了。'); await say('船長要對海浪敬禮。這是禮貌。'); await g.wait(300); M.sfx('bump'); await g.shake(300); await g.say('咚。船撞到一個軟軟的東西。'); await U.fade(true, '#bfe3fb', 300); U.stage(null); g.set('sl1'); W.refresh(); W.music(); await U.fade(false, '#bfe3fb', 400);
  await say('航海日記，第一天。我們撞到一座沙發。……我是說，發現。'); await say('你看，船帆是一隻襪子。風吹過來，襪子動了，船沒有動。'); await say('助手，島上有人的話，去跟他借一個大一點的。比如說……枕頭。'); await g.say('（從甲板下面的木板可以下船。船艙裡有床可以睡。）'); M.save(1);
};
const night2 = async (g, e) => {                          // 枕頭帆掛好：星星、拖鞋、地圖
  const say = s => g.say(s, SNP); if (!F('sl2n')){
    await say('航海日記，第二天。船終於比走路快了。'); U.hideBox(); await U.fade(true, '#262255', 600); voy('nt'); M.bgm('dream'); await U.fade(false, '#262255', 700); await g.say('天黑了。地毯海上面，全部都是星星。'); await say('助手，你看那邊。那幾顆排在一起，像不像一塊餅乾。'); await g.say('……像。有人咬過的。', 'sloth'); await say('這個要寫下來。……手電筒呢。好啦其實我會記得。'); g.set('sl2n'); } else { await U.fade(true, '#262255', 300); voy('nt'); await U.fade(false, '#262255', 300); }
  await g.wait(400); voy('nt', 1); M.sfx('splash'); await g.say('遠遠的地方，漂來一隻拖鞋。'); await g.say('拖鞋裡面，露出兩隻耳朵。'); await g.say('汪！', 'dog'); await g.say('我在找寶藏！我跟你說，我有地圖喔！是撿到的！不是藏的！……這次真的是撿到的！', 'dog'); await say('寶藏？地圖？……咳咳。船長也剛好在找那個。'); await g.say('那比一場！贏的人先看！對不對！汪！', 'dog'); await ST.snack(g, '等一下！打之前要先吃點心！規定！');
  U.stage(null); const r = await M.trainer('sail_dog', null, {place: {k: 'field', th: 'deck', ph: 'night'}}); if (r !== 'win') return; voy('nt', 1); await g.say('汪嗚……給你看啦！可是要一起找喔！', 'dog'); await g.say('地圖上有一個大大的叉叉。叉叉畫在……一盒點心上面。'); await say('點心。……全速前進。'); await g.say('我先去！先找到的是第一名！汪！', 'dog'); { const s = U.root && U.root.querySelector('.m-sea .sl'); if (s) s.classList.add('go'); } M.sfx('splash'); await g.say('拖鞋划得好快，一下就不見了。'); await U.fade(true, '#ffe3b8', 700); voy('dk'); await U.fade(false, '#ffe3b8', 600); await g.say('天慢慢亮了。風裡面有甜甜的味道。'); M.sfx('bump'); await g.shake(300); await g.say('咚。這次撞到的地方，掉下來一塊餅乾屑。'); await U.fade(true, '#ffe3b8', 300); g.set('sl3'); U.stage(null); W.refresh(); W.music(); await U.fade(false, '#ffe3b8', 400); await say('【點心盒島】。叉叉一定在最高的地方。寶藏都放在最高的地方。'); await say('船長留下來顧船。……不是怕走路。是顧船。'); M.save(1);
};
ST.isle = async (g, e) => {
  const N = '島民', o = {who: 'koalaf'}, say = s => g.say(s, N, o); if (F('sailed')) return say('喔，你們回家啦。……枕頭不用還。我已經習慣沒有枕頭了。好啦，有一點點不習慣。');
  if (F('pilw')) return say('拿到了喔。……那顆很大吧。我小時候可以整個人躺在上面。借你們，慢慢用。');
  if (!F('isl1')){ await g.emote(e, 'zz', 900); await say('……嗯？……有人嗎？還是我在做夢？'); await g.say('……可以借枕頭嗎。', 'sloth'); await say('枕頭喔。可以啊。'); await say('可是它掉下去了。掉到沙發縫裡面。……三年前。'); await say('我有想過要去撿。想著想著，就睡著了。'); await say('縫在我後面那兩個坐墊中間。裡面彈簧很多，踩到會被彈走。你們小心。'); g.set('isl1'); M.save(1); return; }
  await say('縫在後面。遙控器、襪子、餅乾，什麼都在裡面。……有看到我的枕頭，跟它說我還記得它。');
};
ST.pillow = async g => {
  await g.say('找到了。一顆好大的枕頭。'); await g.say('上面捲著一條黑黑的布。……布在呼吸。'); if (!await g.ask('要把枕頭拿過來嗎？')) return; M.sfx('cry:53'); await g.shake(300); await g.say('布張開眼睛了！'); const r = await M.wild(53, 60, {legend: 1, bgm: 'legend', mk: {iv: ST.ivL ? ST.ivL() : undefined}}); if (r === 'run') return g.say('牠又把枕頭捲起來了。看起來真的很好睡。'); g.set('pilw'); W.refresh(); if (r !== 'catch') await g.say('牠打了一個哈欠，飄到更裡面去睡了。'); M.sfx('key'); await g.say('抱到了一顆好大的枕頭！比自己還大。'); await g.say('……好軟。不能在這裡睡。', 'sloth'); await g.say('回船上，拿給船長。'); M.save(1);
};
ST.tin = async g => {
  const p = CAT; if (F('sailed')) return g.say('空空的點心盒。裡面多了一張新的紙條：\n「下次早點來。」'); if (F('sl4')) return g.say('空空的點心盒。有人在裡面睡過，凹了一個圓圓的洞。');
  if (!F('tinop')){ await g.say('一個好大好大的點心盒。蓋子上畫著一隻圓圓的貓。'); if (!await g.ask('要打開嗎？')) return; M.sfx('door'); g.set('tinop'); W.refresh(); await g.wait(400); await g.say('裡面……是空的。'); await g.say('只有一張紙條：\n「貓咪老師到此一遊」'); await g.emote('me', 'dots', 900); } else await g.say('「貓咪老師到此一遊」');
  const me = W.p, e = g.add(p, me.x, me.y + 3, 'u', {id: 'cat'}); await g.say('喂。慢吞吞的。', p); g.face('me', 'd'); await g.emote('me', '!'); await g.walk(e, 'u'); await g.say('本大爺先到的。先到的先吃，這是海上的規矩。', p); await g.say('……那是騙人的規矩。', 'sloth'); await g.say('哼。你也會頂嘴了。', p); await g.say('剛好。吃太飽，要動一動。不要以為本大爺只會躺著。', p);
  if (!await g.ask('……要打嗎。本大爺很強喔。是真的很強。', p)){ await g.say('那就先去睡一覺再來。本大爺不會跑。跑不動。', p); await U.fade(true, null, 240); g.rm(e); await U.fade(false, null, 240); return; } const r = await M.trainer('sail_cat', e); if (r !== 'win') return;
  await g.emote(e, 'dots', 900); await g.say('……喂。盒子底下，還有一層。', p); g.face('me', 'u'); await g.say('把盒子的底掀起來。下面放著三塊餅乾。'); await g.say('才不是特地留的。是吃不下了。', p); await g.say('一塊那隻愛寫的，一塊那隻愛藏的。……一塊你的。剛好三塊，巧合。', p); g.set('sl4'); M.sfx('key'); await g.say('拿到三塊餅乾。'); await g.say('本大爺要回去了。這裡太甜，睡不著。', p); await U.fade(true, null, 300); g.rm(e); W.refresh(); await U.fade(false, null, 400); await g.say('貓咪老師坐在點心盒的蓋子上，慢慢漂走了。'.replace('貓咪老師', M.DOLL[M.swapDoll(p)].n)); M.save(1);
};
const home = async (g, e) => {
  const say = s => g.say(s, SNP); await say('助手！寶藏呢！'); await g.say('……被吃掉了。', 'sloth'); await g.emote(e, 'dots', 1100); await g.say('……剩三塊。', 'sloth'); await g.say('把餅乾分給船長一塊。'); await g.say('旁邊漂來一隻拖鞋。也分給裡面的小狗一塊。'); await g.say('汪！這個就是寶藏嗎！好小！好好吃！', 'dog'); await say('……'); await g.emote(e, 'sweat', 900); await say('……好啦其實是沙子跑進眼睛。'); await g.say('船上沒有沙子。'); await say('航海日記，最後一天。「船長發現，真正的寶藏是……」'); await g.emote(e, 'dots', 1000); await say('不對。這樣寫，讀者會睡著。'); await g.say('牠把那一行劃掉，重新寫：'); await g.say('「點心很好吃。」'); await say('……這樣就好。'); await say('回家吧。船長要泡澡。');
  U.hideBox(); await U.fade(true, '#ffe3b8', 500); voy('dk'); M.bgm('ending0'); await U.fade(false, '#ffe3b8', 500); await g.say('浴缸號慢慢開回泡泡港。'); await g.say('船長泡了一個很長的澡。小狗在旁邊幫忙搓背。……搓到一半，拖鞋不見了。'); await U.fade(true, '#ffe3b8', 600); U.stage(null); g.set('sailed'); G().back = null; const [x, y] = M.loc('port', 34, 23); W.enter('out', x, y, 'u', {quiet: 1}); await Promise.race([W.wait, M.wait(1500)]); const c = g.add(SNP, x, y - 1, 'd', {id: 'bye'}); const old = W.ents.find(q => q.n && q.n.id === 'oldcap'); if (old) old.hide = 1; await U.fade(false, '#ffe3b8', 600);
  await say('這個給你。第一本。還熱熱的。'); await g.give('novel'); await say('最後一頁有你的名字。……字有點小。前面寫太多字了。'); await say('還有這個。浴缸號的救生艇，一次都沒有用到。'); await say('它叫浴缸號二號。放在浴室，看起來就像浴缸。……其實就是浴缸。'); await ST.furn(g, 'tubboat', '浴缸號二號', []); await say('那麼，船長……作家要回道館了。有人排隊要挑戰我。好啦其實只有一個。'); await U.fade(true, null, 300); g.rm(c); if (old) old.hide = 0; W.refresh(); ST.coins(100); await U.fade(false, null, 300); await M.pinAll(g, 's', {t: '書裡面夾著幾枚小小的別針。每一枚都畫了一艘浴缸。'}); M.save(1);
};
ST.log = async g => {
  await g.say('航海日記。字很大，行距很寬。'); const l = ['「第零天。船長在碼頭練習喊出發。喊了四十次。」', F('sl1') && '「第一天。大浪。船長對海浪敬禮。海浪說：看我看我。」', F('sl1') && '「發現一座沙發。住著一位很愛睡的島民。」', F('sl2') && '「第二天。掛上枕頭帆。船長看了一眼，就睡著了。」', F('sl2n') && '「晚上，星星排成一塊餅乾。有人咬過的。」', F('sl3') && '「遇到一隻拖鞋。裡面有一隻小狗，和一張地圖。」', F('sl4') && '「點心盒打開了。」下面空了很多行。', F('sailed') && '「點心很好吃。」'].filter(Boolean); for (const s of l) await g.say(s); if (!F('sl1')) await g.say('後面都還是空白的。');
};
const BOOK = [['第一回　出發', '浴缸號是一艘白色的船。船長是一隻很勇敢的狗，他今天決定出海。', '船開出碼頭，前面是一片深藍色的地毯海。船長戴上帽子，大喊：「出發！」'], ['第二回　大浪', '地毯海上起了大浪。原來是有人在跳。', '船長抓緊船舵，對著海浪敬禮。海浪說：「看我看我！！」'], ['第三回　沙發島', '船停在沙發島。島上住著一位很愛睡覺的島民。', '船長跟他借了一顆枕頭當帆。枕頭是助手從縫裡抱出來的。這一段船長不在場。'], ['第四回　星星', '夜裡，船長看見天上的星星，排成一塊餅乾的形狀。', '他把這件事寫進航海日記。字寫得很醜，因為很暗。'], ['第五回　拖鞋', '海上漂來一隻拖鞋，裡面坐著一隻小狗。小狗說他在找寶藏。', '地圖上的叉叉，畫在一盒點心上。'], ['最後一回　點心盒', '打開點心盒，裡面只剩一張紙條：「貓咪老師到此一遊」。', '船長沒有生氣。點心很好吃。他泡了一個很長的澡，決定明天寫續集。']];
ST.novel = async g => { const i = await g.pick('《浴缸號出航》。要翻開哪一回？', [...BOOK.map(b => ({t: b[0]})), {t: '最後一頁'}], null, {no: '闔起來'}); U.hideBox(); if (i < 0) return; M.sfx('item2'); if (i < BOOK.length){ for (const s of BOOK[i].slice(1)) await g.say(s); return; } await g.say('「本書的船長：史努比。」'); await g.say('「助手：{me}。」'); await g.say('字很小。下面畫了一隻在睡覺的{me}。'); };

/* 地圖頁主要目標下面的小字：正在做的小事情（沒開始的不會寫） */
M.side = () => {
  const l = [], n = M.mailNow().length, lf = nOf('lf', 7); if (n) l.push(`信箱裡有 ${n} 封信。`); if (F('gdn') && !F('gdopen')) l.push('小窩鎮最南邊，有兩棵假的樹。'); if (F('pud') && !F('pudg')) l.push('家裡的冰箱有布丁。');
  if (F('case0') && !F('case5')) l.push('點心櫃：' + (F('case4') ? '跟貓咪老師說是誰。' : F('case3') ? '晚上躲在研究所看。' : F('case2') ? (nOf('cq', 4) < 4 ? `問話 ${nOf('cq', 4)}／4。` : '回去找史努比。') : F('case1') ? '找會查案的史努比。' : '研究所的貓咪老師在等。')); if (F('sail0') && !F('sailed')) l.push('浴缸號：' + (F('sl4') ? '把餅乾拿給船長。' : F('sl3') ? '叉叉在點心盒島最高的地方。' : F('sl2') || F('pilw') ? '枕頭拿給船長了就出發。' : F('isl1') ? '枕頭掉在沙發縫裡。' : F('sl1') ? '去沙發島借枕頭。' : '停在泡泡港的碼頭。'));
  if (F('ml_pic') && !F('pqdone') && M.picN) l.push(!F('pic1') ? '小棉被：在外面找個地方鋪開。' : M.picN() > 7 ? '小棉被：只剩中間的洞。' : `小棉被：補好 ${M.picN()}／9 個洞。洞的旁邊有畫菜。`);
  if (F('etr0') && F('etr') < 4) l.push(`蛋黃哥翻身：翻好 ${F('etr') || 0}／4 邊。一天一邊。`); if (M.drift && M.drift() && (F('pdrs') || F('pdr'))) l.push('鴨比漂走了，應該在海上。');
  if (F('hog0') && !F('hogok')) l.push('泥巴村的東邊：' + (F('hogy') ? '牠醒了，還坐在路中間。' : M.hasItem('yuzu') ? '把柚子放到牠背上的溫泉裡。' : '泡泡港的澡堂，冬天都會放柚子。')); if (F('fosw')) l.push('研究所的助手在叫石頭起床。'); else if (M.hasItem('fossa') || M.hasItem('fossb')) l.push('洞窟挖到的石頭，可以拿去研究所問問。');
  if (F('knit0') && !F('rlg')) l.push(F('rlc') ? '床底洞窟的阿嬤，在等毛線球的消息。' : '滾下去的毛線球：床底洞窟，阿嬤旁邊的梯子。');
  if (F('bedbk') && !F('beddone')) l.push(M.bedN() < 10 ? `試睡過 ${M.bedN()}／10 張床。` : '回枕頭旅館寫最後一頁。'); if (F('hof') && !F('sw8')) l.push(F('sw0') ? `蹺蹺板：跟 ${M.ST.sawN()}／8 隻一起玩過。` : '雲朵百貨 2 樓的蹺蹺板，要兩個人才玩得起來。'); if (lf && !F('lfdone')) l.push(`撿到 ${lf}／7 片葉子。`); if (F('bob0') && !F('bobk')) l.push('跑掉的珍珠：' + (F('bobc') ? '回去跟泡泡茶媽媽說。' : F('bob5') ? '第六顆在貓咪老師的杯子裡。' : nOf('bb', 5) < 5 ? `找到 ${nOf('bb', 5)}／5 顆。會偷偷動的球就是。` : '回去雲朵市說一聲。')); return l;
};
})(globalThis.MON = globalThis.MON || {});
