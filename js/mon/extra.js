/* 夢獸：寶可夢有、原本沒做的那些（2027-01-02）。
   每天的記號、跟訓練家再比一次、小三輪車、果子樹、電視的夢報、信、夢蛋、跟路人交換、夾娃娃機、連勝的夢。
   在哪裡、誰站在旁邊寫在 js/mon/map6.js；信和劇情的字在 js/mon/story4.js；花園裡抓夢獸的畫面在 fight.js（M.safari）。
   存檔：fl.rd 哪一天、fl.rl 那天做過的事（用點連起來）；fl.fr_編號 哪一天摘的；fl.swd／fl.sw 夢報；fl.ride 騎著車；
        G.care 托兒所的夢獸（最多兩隻）、G.cs 走了幾步、G.ew 生好還沒拿的蛋、G.egg 抱著的蛋 {m, n 還要幾步}（main.js 的 packG 會轉成字串）。 */
(function(M){
'use strict';
const U = M.ui, W = M.W, F = k => M.F(k), G = () => M.G, nm = m => M.nameOf(m), ri = n => Math.floor(Math.random() * n), ACT = M.ACT = M.ACT || {};

/* ================= 每天 =================
   M.dayN() 今天是第幾天（看手機的時間）；M.did(k) 今天做過沒；M.done(k) 記成做過；M.dayPick(k, 清單) 今天輪到哪一個（同一天都一樣） */
M.dayN = () => { if (M.testDay) return M.testDay; const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };
const roll = () => { const f = G().fl, d = M.dayN(); if (f.rd !== d){ f.rd = d; delete f.rl; } return f; };
M.did = k => ('.' + (roll().rl || '') + '.').includes('.' + k + '.');
M.done = k => { const f = roll(); if (!M.did(k)) f.rl = f.rl ? f.rl + '.' + k : k; };
const sid = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
M.dayR = k => M.seed((M.dayN() * 265443 + sid(k) + (G().t0 || 0) % 9973) >>> 0)();
M.dayPick = (k, l) => l[Math.floor(M.dayR(k) * l.length)];
// 遇到顏色不一樣的夢獸，機會是平常的幾倍（貓咪老師的毛）
M.shk = () => M.G && M.G.bag && M.G.bag.furr ? 3 : 1;
const today = () => new Date().toISOString().slice(2, 10).replace(/-/g, '/');

/* ================= 跟打贏過的訓練家再比一次 =================
   隔一天就可以再比，一天一次。牠們的夢獸也會跟著你長大，到等級了會進化。館主、失眠團那種有劇情的另外算。 */
const AGAIN = ['睡飽了。要不要再比一次？', '我昨天夢到贏你了。要不要試試看是不是真的？', '牠們今天精神很好，一直看你。來一場嗎？', '你又長大了一點。我們也是喔。要比嗎？', '剛好！我正想說有沒有人要比一場。', '上次輸了以後我們睡了好幾覺。來吧？', '今天的我不一樣。……大概啦。要比比看嗎？', '牠說想再跟你玩一次。一場就好，可以嗎？', '路過的都不理我。你會理我吧？來比？', '我把早餐吃完了，力氣很多。要比一場嗎？'];
const BYE = ['好好玩。明天再來找我！', '又輸了。不過牠們好像很開心。', '你們真的睡很飽耶。明天見。', '好，今天到這裡。我要回去躺了。', '下次一定贏。……我上次也這樣說。', '謝謝你陪牠們玩。'];
M.canRe = id => { const T = M.TR[id]; return !!T && !T.big && !T.team && !T.nore && !M.isDoll(T.k) && !!F('t_' + id) && !M.did('t_' + id); };
// 長到這個等級會變成誰（用道具、看感情進化的，38 級以後才換）
M.grown = (no, lv) => { for (let i = 0; i < 3; i++){ const to = M.DEX[no].to; if (!to || lv < (to[1] === 'lv' ? to[2] : 38)) break; no = to[0]; } return no; };
M.reLv = () => F('hof') ? 72 : F('hqok') ? 56 : [16, 24, 32, 42, 52][Math.min(4, G().badge.length)];
M.reTeam = (id, up = 0) => { const T = M.TR[id], hi = Math.max(...T.m.map(q => q[1])), my = Math.max(5, ...G().party.map(m => m.lv)), lv = Math.max(hi + 1, Math.min(my - 1 + up, M.reLv())); return T.m.map(([no, l, x]) => { const L = Math.max(l + 1, lv - Math.min(6, hi - l)); return [M.grown(no, L), L, x && x.it ? {it: x.it} : {}]; }); };
// 回 true＝有比（或輸了），false＝今天先不要，繼續講平常的話
M.rematch = async (g, e) => {
  const id = e.n.tr, T = M.TR[id], n = (T.cl2 === '' ? '' : T.cl != null ? T.cl : M.TCLASS[T.k] || '') + T.n, w = {who: T.k}; if (!await g.ask(AGAIN[sid(id + M.dayN()) % AGAIN.length], n, Object.assign({yes: '好啊，來比', no: '今天先不要'}, w))) return false;
  M.TR.again = Object.assign({}, T, {m: M.reTeam(id), pre: null, end: T.end}); if (await M.trainer('again', e, {again: id}) === 'win') await g.say(BYE[sid(id + 'b' + M.dayN()) % BYE.length], n, w); return true;
};

/* ================= 小三輪車 =================
   在外面和山洞裡才能騎；進屋子自己下車，出門自己繼續騎。圖是 obj.js 的 trikeb／trikef（0 正面、1 背面、2 側面） */
W.riding = () => !!F('ride') && !!W.map && !!(W.map.out || W.map.cave && !W.map.o.walk) && !W.p.surf;
M.ride = async () => {
  const p = W.p; if (F('ride')){ M.setF('ride', 0); M.sfx('bike0'); W.music(); return; } const no = W.map.o && W.map.o.walk ? '棉被旁邊不能騎車。先收起來。' : !W.map.out && !W.map.cave ? '在屋子裡不能騎車。' : p.surf ? '在水上不能騎車。' : '';
  if (no){ U.toast(no); M.sfx('no'); return; } M.setF('ride'); p.hop = W.t; M.sfx('bike1'); W.music();
};

/* ================= 果子樹 =================
   M.FRUIT[編號] = [在哪一區, x, y, 第幾種]（map6.js）；摘了以後兩天再長一次，跟小窩的花園一樣 */
M.FRK = [['berry', '小紅果'], ['nut', '開心果'], ['lemon', '檸檬'], ['peach', '水蜜桃']]; M.FRUIT = {};
M.frOk = id => Math.abs(M.dayN() - (F('fr_' + id) || 0)) >= 2;
M.frV = id => M.FRUIT[id][3] * 2 + (M.frOk(id) ? 1 : 0);
M.fruit = async (g, id) => {
  const [it, n] = M.FRK[M.FRUIT[id][3]], p = W.p; if (!M.frOk(id)) return g.say(['果子還是小小的、綠綠的。過兩天再來看看。', '樹說……沒有說話。還在長。'][M.dayN() & 1]);
  if (!await g.ask(`樹上長了好多【${n}】。要摘嗎？`)) return; M.setF('fr_' + id, M.dayN()); const [dx, dy] = M.DV[p.d]; M.sfx('grass'); W.fx.push({k: 'leaf', x: p.x + dx + .5, y: p.y + dy + .5, t: W.t}); await g.wait(260); await g.give(it, 1 + (M.dayR(id) < .5 ? 1 : 0));
};

/* ================= 電視：夢報 =================
   每天有一個去過的地方，草叢裡會冒出好多平常不住在那裡的夢獸。看電視、看地圖就知道。 */
const SW = {r1: [18, 20, 24, 46], yarn: [46, 34, 50, 32], line: [36, 30, 42, 20], mud: [48, 38, 20, 52], cotton: [56, 44, 24, 18], snow: [56, 52, 48, 30], vroad: [56, 46, 18, 42], tower: [56, 50, 34, 36]};
M.SWARM = SW;
M.swarm = () => { const f = G().fl, d = M.dayN(); if (f.swd !== d){ const l = Object.keys(SW).filter(a => (G().been || {})[a] && M.AREA[a]); if (!l.length) return null; const a = M.dayPick('sw', l); f.swd = d; f.sw = a + ':' + M.dayPick('sw' + a, SW[a]); } const [a, no] = String(f.sw || '').split(':'); return M.AREA[a] && M.DEX[+no] ? {a, no: +no} : null; };
// 在草叢裡遇到的時候：那一區有四成是牠，而且比較容易閃亮（八十分之一）
M.swRoll = (k, a, l) => { if (k !== 'g' || !a || !SW[a.id]) return null; const s = M.swarm(); if (!s || s.a !== a.id || Math.random() > .4) return null; return {no: s.no, lv: M.rollEnc(l).lv, mk: Math.random() < M.shk() / 80 ? {sh: 1} : undefined}; };
M.swText = () => { const s = M.swarm(); return s ? `今天【${M.AREA[s.a].n}】的草叢裡，有好多【${M.DEX[s.no].n}】。` : ''; };
/* 夢報後面的節目，一天一集。[誰, 說什麼]，沒有誰＝旁白 */
const SHOW = [
  ['邪惡豬排博士', [['piggy', '欸，不是我要講啦。今天一定要征服世界。'], ['piggy', '……先吃飯。吃飽再征服。'], ['', '這一集演了三十分鐘的吃飯。']]],
  ['王牌飛行員', [['snoopy', '咳咳。各位讀者……觀眾朋友。今天，王牌飛行員要飛過三朵雲。'], ['snoopy', '第二朵太軟了。飛行員決定在上面稍微調查一下。'], ['', '畫面上，一隻狗在雲上睡著了。']]],
  ['拖鞋在哪裡', [['dog', '汪！今天要找拖鞋！左腳的！右腳的也要！'], ['dog', '不是我藏的！我跟你說，真的不是！汪！'], ['', '主持人的屁股下面，露出一隻拖鞋。']]],
  ['跳高直播', [['moodeng', '看我看我！！今天要跳得比屋頂高！！'], ['', '咚。'], ['moodeng', '……才沒有跌倒咧！！是地板自己上來的！！']]],
  ['點心評鑑', [['nyanko', '本大爺今天要評三種饅頭。'], ['nyanko', '……'], ['nyanko', '吃完了。下一個節目。']]],
  ['早操時間', [['egg', '一……二……'], ['egg', '好累喔。躺著做也可以啦。'], ['', '大家都躺下了。沒有人起來。']]],
  ['捉迷藏大賽', [['', '螢幕上只有一片葉子。'], ['', '葉子抖了一下。'], ['dino', '齁——！不可以一直看啦！']]],
  ['今天的水溫', [['platy', '咦。開始了嗎。'], ['platy', '今天的水溫，剛剛好。還有……'], ['platy', '可以先讓我泡一下水嗎？'], ['', '十分鐘以後，牠還在水裡。']]],
  ['睡前故事', [['', '「很久很久以前，有一張床。」'], ['', '「床很軟。」'], ['', '「……呼……」講故事的人睡著了。']]],
  ['可可泡可可', [['', '「先放可可。再放熱熱的牛奶。」'], ['', '「攪拌的人是我，可可。」'], ['', '「喝的人也是可可。這是我表妹。」']]],
  ['栗子報時', [['', '「現在時間，剛好。」'], ['', '「信件，三十七封，都送到了。」'], ['', '「以上。」節目結束。一共十秒。']]],
  ['數羊頻道', [['', '「一隻……兩隻……三隻……」'], ['', '「四隻……」'], ['', '第五隻羊跳到一半，掛在柵欄上睡著了。']]],
  ['葉子教室', [['', '「這一片是紅的。這一片也是紅的。」'], ['', '「這一片……是我剛剛坐到的。也是紅的喔。」'], ['', '楓老師很滿意。']]],
  ['旅行頻道', [['', '「今天介紹的床，位在海邊。」'], ['', '「聽著海浪，很快就——」'], ['', '外景主持人沒有回來。']]],
];
M.tv = async g => {
  const s = M.swText(), [n, l] = SHOW[M.dayN() % SHOW.length]; M.sfx('switch'); if (s){ await g.say('「夢報時間。」'); await g.say(s.replace('。', '。') + '要去的話，記得帶捕夢球。'); M.setF('swt', M.dayN()); }
  if (M.did('tv')) return g.say(`接下來是《${n}》重播。剛剛看過了。`); M.done('tv'); await g.say(`接下來是《${n}》。`); for (const [w, t] of l) await g.say(t, w || null);
};

/* ================= 夢蛋 =================
   曬衣坡的被窩托兒所：寄兩隻，走路的時候會多一顆蛋。蛋抱在手上（一次一顆，不佔隊伍），走夠了就孵出來。
   孵出來的是先寄的那隻的最小的樣子，5 級；爸媽的天分隨便挑三樣、牠自己學得會的招最多兩招；帶著「不想長大石」的會把個性傳下去。 */
const {E, P, L, DOTS, O, mix} = M.K, root = no => { while (M.DEX[no].from) no = M.DEX[no].from; return no; };
const noEgg = m => M.DEX[m.no].leg || m.no === 60 || (M.LEGEND || []).includes(m.no);
// 兩隻處得怎麼樣：[每 200 步生蛋的機會, 奶奶怎麼說]
M.careK = () => { const [a, b] = G().care; if (!a || !b) return null; if (noEgg(a) || noEgg(b)) return [0, '有一隻好像只想自己睡。不勉強牠。']; if (root(a.no) === root(b.no)) return [.7, '牠們兩個擠在同一條被子裡。感情很好。']; return M.DEX[a.no].t.some(t => M.DEX[b.no].t.includes(t)) ? [.5, '牠們兩個會一起吃點心，一起搶被子。'] : [.35, '牠們兩個各睡各的。不過有偷偷看對方。']; };
M.breed = (a, b) => {
  const no = root(a.no), D = M.DEX[no], iv = M.STATS.map(() => ri(32)), at = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5).slice(0, 3); at.forEach(i => { iv[i] = (ri(2) ? a : b).iv[i]; }); const ev = [a, b].find(m => m.it === 'eternal');
  const m = M.make(no, 5, {iv, na: ev ? ev.na : undefined, sh: Math.random() < M.shk() / 200 ? 1 : 0, fr: 130}), know = new Set([...a.mv, ...b.mv].map(q => q.id)), can = [...know].filter(id => !m.mv.some(q => q.id === id) && (D.tms.includes(id) || D.ls.some(q => q[1] === id))).sort(() => Math.random() - .5).slice(0, 2);
  for (const id of can){ if (m.mv.length < 4) m.mv.push(M.mkMove(id)); else m.mv[can.indexOf(id)] = M.mkMove(id); } m.ball = 'ball'; m.at = '被窩托兒所'; return m;
};
const eggN = no => Math.round((600 + M.STATS.reduce((a, k) => a + M.DEX[no].bs[k], 0) * 2) / 10) * 10;
M.onStep = () => {
  if (M.bellStep) M.bellStep();                           // 貓鈴鐺（story6.js）
  const g = G(); if (g.care.length === 2 && !g.ew && ++g.cs >= 200){ g.cs = 0; const k = M.careK(); if (k && Math.random() < k[0]) g.ew = M.breed(g.care[0], g.care[1]); }
  if (g.egg && --g.egg.n <= 0){ if (M.boxFull()){ g.egg.n = 60; U.toast('蛋動了一下。可是收納箱滿了，牠沒有地方住。'); return false; } W.path = null; M.run(M.hatch); return true; } return false;
};
M.eggTx = () => { const e = G().egg; return !e ? '' : '抱著一顆蛋：' + (e.n > 900 ? '睡得很熟。還要很久很久。' : e.n > 400 ? '偶爾會動一下。' : e.n > 100 ? '貼著聽，裡面有聲音。' : '一直在動。快要醒了！'); };
const EGG = c => M.mkSvg(120, 140, () => E(60, 76, 45, 56, '#fff8e6', {s: 4}) + [[40, 56, 11], [76, 48, 8], [84, 88, 12], [50, 100, 9], [30, 86, 6], [64, 74, 5]].map(([x, y, r]) => E(x, y, r, r * .9, c, {s: 0})).join('') + E(44, 42, 9, 13, '#fff', {s: 0, f: 1}));
const eggStage = no => U.stage(`<div class="m-egg">${EGG(M.TYPES[M.DEX[no].t[0]].c)}</div>`, 'pick').querySelector('svg');
M.hatch = async g => {
  const m = G().egg.m; G().egg = null; await g.emote('me', '!'); await g.say('手上的蛋動了一下。……又動了一下。'); await U.fade(true, '#fff6da', 260); const el = eggStage(m.no); M.bgm('evo'); await U.fade(false, '#fff6da', 260);
  if (!M.FAST && !M.calm()) for (const k of [5, 8, 12]){ M.sfx('shake'); await el.animate([{transform: 'rotate(0)'}, {transform: `rotate(${-k}deg)`}, {transform: `rotate(${k}deg)`}, {transform: 'rotate(0)'}], {duration: 420, easing: 'ease-in-out'}).finished.catch(() => {}); await g.wait(360); }
  M.sfx('evo2'); U.flash('#fff', 500); U.stage(`<div class="m-one"><div class="pc">${M.imgTag(m.no, {sh: m.sh})}</div><b>${M.DEX[m.no].n}</b></div>`, 'pick'); M.bgm('caught'); M.sfx('cry:' + m.no); await g.say(`【${M.DEX[m.no].n}】孵出來了！`); await M.ST.nick(g, m); m.d = today(); await M.pinAll(g, 'e', {l: [m], once: 1, t: '有一小片蛋殼，黏在牠身上。看起來好像一枚別針。'}); const r = M.catchMon(m); if (r.first) await g.say(`${M.DEX[m.no].n}記到圖鑑裡了！`); if (r.box) await M.boxed(m); U.stage(null); W.music(); W.follow(1); M.save(1);
};
ACT.nurse = async (g, e) => {
  const o = {who: 'granny'}, n = '毯子奶奶', A = G().care, say = s => g.say(s, n, o);
  if (!F('nurs')){ g.set('nurs'); await say('這裡是【被窩托兒所】。白天大家出去玩，晚上回來擠在一起睡。'); await say('你的夢獸也可以寄在這裡。最多兩隻。不用錢，牠們會幫忙暖被窩。'); await say('……有時候早上起來，被子裡會多一顆蛋。我也不知道是誰放的。'); }
  if (G().ew){ await say('對了。早上疊被子的時候，多了這一顆。是牠們的吧。'); if (G().egg) await say('你手上已經抱著一顆了。先孵好再來，這顆我幫你溫著。'); else if (await g.ask('要把蛋抱走嗎？', n, o)){ const m = G().ew; G().ew = null; G().cs = 0; G().egg = {m, n: eggN(m.no)}; eggStage(m.no); M.sfx('key'); await g.say('抱到一顆溫溫的蛋！'); U.stage(null); await say('抱著走一走，牠就會醒。不急，慢慢走。'); M.save(1); return; } else await say('那我先幫你溫著。'); }
  for (;;){
    const k = M.careK(), l = [{t: '寄一隻', k: 'in', dis: A.length >= 2}, {t: '接回來', k: 'out', dis: !A.length}, {t: '牠們過得怎麼樣', k: 'see', dis: !A.length}], i = await g.pick(A.length ? `現在有${A.map(m => nm(m)).join('和')}住在這裡。` : '今天的被窩還空著。要寄誰嗎？', l, n, {who: 'granny', no: '沒事'}); U.hideBox(); if (i < 0) break;
    if (l[i].k === 'see'){ await say(k ? k[1] : `${nm(A[0])}睡得很好。一隻佔了整條被子。`); continue; }
    if (l[i].k === 'in'){ const q = G().party, j = await M.pickMon({title: '要寄誰？', can: m => q.filter(x => x !== m && x.hp > 0).length > 0, why: () => '只剩牠能走了，要留一隻在身邊。'}); if (j < 0) continue; const m = q.splice(j, 1)[0]; M.heal(m); A.push(m); G().cs = 0; W.follow(1); ST2(g); M.sfx('cry:' + m.no); await say(`${nm(m)}就交給我囉。被子已經鋪好了。`); M.save(1); continue; }
    const j = A.length > 1 ? await g.pick('要接誰回去？', A.map(m => ({t: `${nm(m)}　${m.lv} 級`})), n, {who: 'granny'}) : 0; U.hideBox(); if (j < 0) continue; if (G().party.length >= 6){ await say('你身邊已經有六隻了。先去收納箱放一隻再來。'); continue; }
    const m = A.splice(j, 1)[0]; M.heal(m); G().party.push(m); G().cs = 0; W.follow(1); ST2(g); M.sfx('cry:' + m.no); await say(`${nm(m)}睡得飽飽的。路上小心喔。`); M.save(1);
  }
  await say('累了就回來。被窩都是暖的。');
};
// 托兒所裡面看得到寄放的夢獸
const ST2 = M.careShow = g => { W.ents.filter(e => /^care\d$/.test(e.id)).forEach(e => M.g.rm(e)); if (!W.map || W.map.id !== 'nurs') return; G().care.forEach((m, i) => { M.g.add(m.no, [2, 6][i], [5, 6][i], 'd', {id: 'care' + i, n: {id: 'care' + i, k: m.no, run: async q => { M.sfx('cry:' + m.no); await q.say(`${nm(m)}在被子裡滾來滾去。`); }}}); }); };

/* ================= 跟路人交換 ================= */
M.trade = async (g, o) => {
  const w = {who: o.who}, D = M.DEX, A = D[o.want].n, B = D[o.no].n, P = G().party; if (F('tr_' + o.id)) return g.say(o.bye, o.n, w); for (const s of o.hi) await g.say(s, o.n, w);
  if (!await g.ask(`用我的【${B}】，換你的【${A}】。好不好？`, o.n, w)) return g.say('沒關係。想換的時候再來。', o.n, w); if (!P.some(m => m.no === o.want)) return g.say(`你身邊沒有${A}耶。${o.hint || ''}不急，我都在這裡。`, o.n, w);
  const i = await M.pickMon({title: `要換哪一隻${A}？`, can: m => m.no === o.want, why: () => `這隻不是${A}。`}); if (i < 0) return g.say('沒關係。想換的時候再來。', o.n, w);
  const a = P[i]; if (a.it){ M.addItem(a.it, 1); U.toast(`把${M.ITEMS[a.it].n}收進包包了。`); a.it = ''; } const b = M.make(o.no, a.lv, {iv: [24, 26, 24, 26, 24, 26], fr: 120, sh: 0}); b.nick = o.nick; b.it = o.it || ''; b.ball = 'good'; b.at = '跟' + o.n + '交換'; b.d = today();
  U.hideBox(); await U.fade(true, '#d9ecff', 300); const s = U.stage(`<div class="m-trd"><i class="a">${M.imgTag(a.no, {sh: a.sh, b: 1})}</i><i class="b">${M.imgTag(b.no)}</i></div>`, 'pick'), [x, y] = ['.a', '.b'].map(k => s.querySelector(k)); y.style.opacity = 0; await U.fade(false, '#d9ecff', 300); M.sfx('cry:' + a.no); await g.say(`${nm(a)}，要好好睡喔。`); M.sfx('warp');
  if (!M.FAST && !M.calm()){ await x.animate([{transform: 'none', opacity: 1}, {transform: 'translate(120%,-90%) scale(.3)', opacity: 0}], {duration: 900, easing: 'ease-in', fill: 'forwards'}).finished.catch(() => {}); y.style.opacity = 1; await y.animate([{transform: 'translate(-120%,-90%) scale(.3)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 900, easing: 'ease-out'}).finished.catch(() => {}); } else { x.style.opacity = 0; y.style.opacity = 1; }
  P[i] = b; const first = !G().got[b.no]; M.see(b.no); G().got[b.no] = 1; M.setF('tr_' + o.id); M.sfx('get'); M.sfx('cry:' + b.no); await g.say(`${B}【${nm(b)}】來了！`); if (first) await g.say(`${B}記到圖鑑裡了！`); await U.fade(true, '#d9ecff', 240); U.stage(null); W.follow(1); await U.fade(false, '#d9ecff', 240); for (const t of o.ok) await g.say(t, o.n, w); await M.pinAll(g, 'x', {l: [b], once: 1, t: '牠身上別著一枚小小的別針。是出門之前，別上去的。'}); M.save(1);
};

/* ================= 夾娃娃機 =================
   爪子自己左右跑，按一下就下去。一台裡面今天有四樣東西，夾到就沒了，明天再補。最右邊那隻是真的在睡覺。 */
const CLP = ['candy', 'candy', 'cocoa', 'cocoa', 'good', 'good', 'good', 'sweet', 'night', 'mint', 'honey', 'nut', 'lemon', 'spray2', 'sequin', 'sequin', 'pearl', 'clover', 'dream', 'ppup', 'quilt'], CX = [.15, .33, .51, .69, .87];
const CLAW = () => M.mkSvg(72, 66, () => L('M14 58L8 36L26 20M58 58L64 36L46 20M36 54V24', O, 9) + L('M14 58L8 36L26 20M58 58L64 36L46 20M36 54V24', '#b9b2d6', 4) + E(36, 15, 17, 12, '#ff8fae', {s: 3}) + E(31, 11, 4, 2.6, '#fff', {s: 0, f: 1}));
const clawGo = (P, left, mon) => new Promise(ok => {
  const s = U.stage(`<div class="m-clw"><div class="gl"><i class="rl"></i><div class="cw"><i class="rp"></i><div class="hd">${CLAW()}</div></div><div class="pz">${P.map((id, i) => `<span style="left:${CX[i] * 100}%" class="${left(i) ? '' : 'go'}">${M.icon(id)}</span>`).join('')}<span style="left:${CX[4] * 100}%" class="mn ${mon ? '' : 'go'}">${M.imgTag(56)}</span></div></div></div>`, 'claw'), q = k => s.querySelector(k), gl = q('.gl'), cw = q('.cw'), rp = q('.rp'), hd = q('.hd'), pz = [...s.querySelectorAll('.pz span')]; let on = 1, x = .5; const t0 = performance.now();
  const draw = (X, y) => { cw.style.transform = `translateX(${(X * gl.clientWidth).toFixed(1)}px)`; rp.style.height = (14 + y).toFixed(1) + 'px'; hd.style.transform = `translateY(${y.toFixed(1)}px)`; }; const f = () => { if (!on || !U.root) return; x = .5 + .41 * Math.sin((performance.now() - t0) / 820); draw(x, 0); requestAnimationFrame(f); }; f();
  const end = async () => {
    if (!on) return; on = 0; U.pop(p); M.sfx('switch'); const H = Math.max(40, gl.clientHeight - 168), mv = (a, b, ms, it) => new Promise(r => { const t = performance.now(), k = () => { const z = Math.min(1, (performance.now() - t) / ms), y = a + (b - a) * (z < .5 ? 2 * z * z : 1 - Math.pow(-2 * z + 2, 2) / 2); draw(x, y); if (it) it.style.transform = `translateY(${(y - H).toFixed(1)}px)`; if (z < 1 && U.root) requestAnimationFrame(k); else r(); }; k(); });
    let j = -1, d = 9; CX.forEach((c, i) => { if (i < 4 ? !left(i) : !mon) return; if (Math.abs(c - x) < d){ d = Math.abs(c - x); j = i; } }); const hit = j >= 0 && Math.random() < (d < .035 ? .96 : d < .06 ? .72 : d < .085 ? .3 : 0), it = j >= 0 && d < .1 ? pz[j] : null;
    await mv(0, H, 700); M.sfx('ballland'); await M.wait(260); if (hit) await mv(H, 0, 1100, it); else { if (it){ await mv(H, H * .55, 420, it); M.sfx('dodge'); it.style.transition = 'transform .25s ease-in'; it.style.transform = ''; await mv(H * .55, 0, 500); } else await mv(H, 0, 800); } await M.wait(200); ok(hit ? j : -1);
  };
  const p = U.push('<div class="m-evb"><button type="button" data-f="go" data-1>放下去</button></div>', {click: end}); if (M.FAST) setTimeout(end, 0);
});
M.claw = async g => {
  const P = [0, 1, 2, 3].map(i => M.dayPick('cl' + i, CLP)), left = i => !M.did('cl' + i), mon = () => !F('clmon'); if (!left(0) && !left(1) && !left(2) && !left(3) && !mon()) return g.say('今天的都夾完了。機器裡空空的。明天會再放新的。'); if (!F('claw1')){ g.set('claw1'); await g.say('夾娃娃機。爪子自己會左右跑，按一下就放下去。一次 100 顆鈕扣。'); }
  for (;;){
    if (!await g.ask(`投 100 顆鈕扣，玩一次嗎？\n（現在有 ${G().money.toLocaleString()} 顆）`)) break; if (G().money < 100){ await g.say('鈕扣不夠。裡面的東西在看你。'); break; } G().money -= 100; M.sfx('coin'); U.hideBox(); const i = await clawGo(P, left, mon());
    if (i < 0) await g.say(['滑掉了。', '夾到了！……又掉下去了。', '差一點點。爪子好像在打瞌睡。'][ri(3)]); else if (i < 4){ M.done('cl' + i); M.sfx('get'); await g.give(P[i], 1, {t: `夾到了！是【${M.ITEMS[P[i]].n}】！`}); }
    else { M.setF('clmon'); M.sfx('cry:56'); await g.say('夾到了！……咦。娃娃在打呼。'); await g.say('這隻不是娃娃。是真的【棉棉龍】，睡在裡面不知道多久了。'); const m = M.make(56, Math.max(20, Math.min(40, 16 + G().badge.length * 6)), {fr: 120}); m.ball = 'sweet'; m.at = '夾娃娃機'; U.stage(null); await M.caught(m); W.follow(1); await g.say('抱起來的時候，牠還是沒有醒。'); }
    U.stage(null); M.save(1); if (!left(0) && !left(1) && !left(2) && !left(3) && !mon()){ await g.say('機器裡空了。明天會再放新的。'); break; }
  }
  U.stage(null); U.hideBox();
};

/* ================= 連勝的夢（通關後，枕頭旅館） =================
   一場接一場，打完就補滿，隨時可以醒來、下次接著打。每三場有點心，每七場會走進一隻娃娃的夢（js/data.js 的夢卡）。輸了只是醒來。 */
const DL = ['bunnyf', 'bunnym', 'bearm', 'catm', 'catf', 'mousek', 'sheepf', 'koalaf', 'otterm', 'pilgirl', 'lazy', 'gent', 'lady', 'ace', 'acef', 'vet', 'astro', 'baker', 'cloud', 'music', 'swimf', 'hiker', 'knitter'];
const DS = ['我也在做夢。你也在做夢。所以是誰的夢？', '這裡不用排隊。直接來。', '我醒著的時候沒有這麼強。', '夢裡的夢獸不會累。好好喔。', '剛剛有一隻羊跑過去。你有看到嗎？', '趁還沒醒，打一場。', '我在夢裡練習了一百年。……大概三分鐘。', '噓。太大聲會醒。', '這朵雲是我的位子。打贏就讓你坐。'];
const DD = [['egg', '星期一。可是誰都不用出門。蛋黃哥躺在日曆上面。', '……在夢裡也要打喔。好累。'], ['dog', '院子裡全部都是拖鞋。皮蛋坐在正中間，笑得很開心。', '汪！這裡每一隻都可以藏！先打一場再藏！'], ['platy', '河底的石頭會發光。鴨比把最亮的那一顆抱在懷裡。', '咦。你也在鴨比的夢裡。……要比嗎。'], ['moodeng', '一個比房間還大的浴缸。彈跳豬從這一頭跳到那一頭。', '看我看我！！我在夢裡跳到雲上面了！！彈三下！！'], ['snoopy', '狗屋飛過三朵雲。史努比的圍巾拉得好長。', '咳咳。飛行途中，請不要把頭伸出窗外。'], ['piggy', '邪惡豬排博士終於贏了一次。基地裡只有他一個人，飯還熱著。', '欸，你來得剛好。不是我要講啦，先打一場，再一起吃。'], ['nyanko', '一整櫃點心，每一盒都寫著同一個名字。貓咪老師坐在最上面。', '哼。這些醒來就沒有了。所以不准打擾本大爺。'], ['dino', '大家都在找龍龍。龍龍躲在一片葉子後面，肩膀一直抖。', '找到我了！齁！那現在換我找你！']];
const DP = [3, 6, 9, 12, 14, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 43, 45, 47, 49, 51, 53, 54, 55, 58];
const dreamT = n => {
  const my = Math.max(...G().party.map(m => m.lv)), lv = Math.min(100, Math.max(50, my)), iv = Math.min(31, 10 + n), ai = n < 4 ? 1 : n < 10 ? 2 : 3, k = (n + 1) % 7 === 0 ? DD[((n + 1) / 7 - 1) % DD.length] : null;
  if (k){ const d = M.swapDoll(k[0]), S = M.TR['re_' + k[0]] || M.TR.sail_cat || M.TR.re_dino, hi = Math.max(...S.m.map(q => q[1])), m = S.m.slice(-4).map(([no, l, x]) => [no, Math.max(1, lv - (hi - l)), x || {}]); return {k: d, n: M.DOLL[d].n, m, p: 0, big: 1, iv, ai: 3, bgm: n > 20 ? 'champ' : 'leader', pre: [k[2]], end: '……啊，鬧鐘響了。', dream: k[1]}; }
  const pool = DP.slice(), m = Array.from({length: n < 7 ? 3 : 4}, () => [pool.splice(ri(pool.length), 1)[0], lv - (n < 3 ? 2 : 0), {}]); return {k: M.pick(DL), n: M.pick(['阿夢', '小眠', '睏睏', '小枕', '阿寐', '小夜', '飄飄', '呼呼']), m, p: 0, iv, ai, pre: M.pick(DS), end: M.pick(['啊。要醒了。', '好夢。', '明天再夢到你。', '被子掉了……'])};
};
M.dreamRun = async g => {
  const n0 = F('dsn'); await U.fade(true, '#2b2440', 500); M.sfx('heal'); G().party.forEach(M.heal); await g.say(n0 ? `閉上眼睛。……從第 ${n0 + 1} 場的地方，接著做夢。` : '閉上眼睛。……地板變成雲了。'); M.bgm('dream');
  const bp = {k: 'field', th: 'star', ph: 'night'}; for (;;){
    const n = F('dsn'), T = M.TR.dreamt = dreamT(n); U.stage('<div class="m-in"></div>', 'title'); await U.fade(false, '#2b2440', 300); await g.say(`第 ${n + 1} 場。`); if (T.dream) await g.say(T.dream); U.stage(null);
    const r = await M.trainer('dreamt', null, {again: 'dreamt', noLose: 1, place: bp, run: 0}); G().party.forEach(M.heal); await U.fade(true, '#2b2440', 200);
    if (r !== 'win'){ const b = F('dsn'); M.setF('dsn', 0); await g.say('……啊。醒了。'); await U.fade(false, '#2b2440', 500); W.music(); W.follow(1); await g.say(`這次連贏 ${b} 場。最長的一次是 ${F('dsb') || 0} 場。`); break; }
    const k = n + 1; M.setF('dsn', k); if (k > F('dsb')) M.setF('dsb', k); M.save(1); M.bgm('dream');
    if (k % 7 === 0){ await g.give('gold', 1, {t: '夢裡的地上，有一顆【純金鈕扣】。'}); await g.give('ppup', 1); if (k >= 14) await M.pinAll(g, 'd', {t: '枕頭下面，有幾枚小小的別針。摸起來還有一點涼。'}); } else if (k % 3 === 0) await g.give(k % 2 ? 'dream' : 'quilt', 1, {t: k % 2 ? '雲裡面掉出一顆【夢夢糖】！' : '雲摺一摺，變成一條【大棉被】！'});
    if (!await g.ask(`連贏 ${k} 場了。還要繼續做夢嗎？`, null, {yes: '再一場', no: '先醒來'})){ await U.fade(false, '#2b2440', 500); W.music(); W.follow(1); await g.say('醒來了。下次睡著，會從這裡接著做夢。'); break; }
  }
  M.save(1);
};

/* 換地方的時候：離開秘密花園，球要還給爺爺 */
M.onArea = a => { if (F('ing') && a.id !== 'garden'){ M.setF('ing', 0); M.setF('gb', 0); U.toast('把花園球還給爺爺了。'); } };

})(globalThis.MON = globalThis.MON || {});
