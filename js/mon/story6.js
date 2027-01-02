/* 夢獸劇情（六）：貓鈴鐺、蛋黃哥翻身、彈跳豬跳天花板、鴨比漂走了、鈕扣放在火腿那裡（2027-01-02）。
   每一隻做完都會送一樣對戰用得到的東西。平常跟館主說話的時候，會先走 ST.side（回 true＝這次講完了）。
   旗標：bellk 貓咪老師聽到鈴鐺了；etr0 聽過要翻身、etr 翻好幾邊（4＝翻完）、etr5 翻完以後又來過；mhj 一起練過幾輪、mhok 碰到天花板了、mhg 氣球給過了；pdr 找到漂走的鴨比幾次（3＝不漂了）、pdrs 道館的人講過；
   bk0 聽過可以放、bk 放了幾顆、bkd 算到哪一天的利息、bkg 送過幾樣、bkn 存過幾次。一天一次的用 M.did：etr、pdr。 */
(function(M){
'use strict';
const U = M.ui, F = k => M.F(k), G = () => M.G, W = M.W, ST = M.ST, K = M.K, {E, P, L, TR, mix, O} = K;
const self = d => G().lead === d;                          // 主角就是牠的時候（位子上是薯餅代班），牠自己的小故事先不演
const nm = m => m.nick || M.DEX[m.no].n, ri = n => Math.floor(Math.random() * n), CAT = 'nyanko', N0 = n => n.toLocaleString();

/* ================= 貓鈴鐺：附近有藏起來的東西就會響 ================= */
const near = (rx, ry) => { const p = W.p; let b = null; for (const i of W.map.item || []){ if (!i.hid || F(i.f)) continue; const dx = i.x - p.x, dy = i.y - p.y, d = Math.abs(dx) + Math.abs(dy); if (Math.abs(dx) <= rx && Math.abs(dy) <= ry && (!b || d < b.d)) b = {f: i.f, dx, dy, d}; } return b; };
const noteOn = ms => { const p = W.p, q = p.em = {k: 'note', t: W.t}; setTimeout(() => { if (p.em === q) p.em = null; }, ms); };
let rung = '';                                            // 走近的時候自己響一聲，同一個只響一次（走遠了再回來才會再響）
M.bellStep = () => { if (!M.hasItem('catbell')) return; const b = near(9, 10); if (!b){ rung = ''; return; } if (b.d > 3 || b.f === rung) return; rung = b.f; M.sfx('cbell'); noteOn(900); };
ST.catbell = async g => {
  const ring = async n => { noteOn(n * 230 + 500); for (let i = 0; i < n; i++){ M.sfx('cbell'); await g.wait(230); } }, b = near(9, 10); U.hideBox();
  if (!b){
    const e = W.map.id === 'lab' && W.ents.find(q => q.id === 'prof'); if (!e) return g.say(['搖了搖。……沒有響。', '搖了搖，貼在耳朵旁邊聽。……什麼都沒有。', '沒有響。附近沒有藏東西。'][ri(3)]);
    await ring(3); await g.say('叮鈴叮鈴叮鈴！\n鈴鐺對著點心櫃，響個不停。'); g.face(e, 'me'); await g.emote(e, '!'); await g.say('喂。拿遠一點。', CAT); return g.say('不是怕被發現。……是會吵到植物。', CAT);
  }
  const k = Math.abs(b.dx) > Math.abs(b.dy) ? (b.dx < 0 ? 'l' : 'r') : b.dy < 0 ? 'u' : 'd', w = {u: '上面', d: '下面', l: '左邊', r: '右邊'}[k]; if (b.d) g.face('me', k); rung = b.f;
  await ring(b.d < 2 ? 3 : b.d < 6 ? 2 : 1); await g.say(!b.d ? '叮鈴叮鈴叮鈴！\n……就在腳底下！' : b.d < 2 ? '叮鈴叮鈴叮鈴！\n……就在前面！' : b.d < 6 ? `叮鈴叮鈴！\n很近了。好像在${w}。` : `叮鈴。\n……好像在${w}，還有一點遠。`);
};
// 帶著舊鈴鐺去找貓咪老師
ST.bellTalk = async (g, e) => {
  if (F('bellk') || !M.hasItem('catbell') || !F('mine')) return false; const s = t => g.say(t, CAT); g.set('bellk'); M.sfx('cbell'); await g.say('（口袋裡響了一聲。）'); await g.emote(e, '!'); const i = await g.pick('……你口袋裡，是不是有東西在響。', [{t: '沒有啊'}, {t: '是鈴鐺'}], CAT, {cancel: false}); U.hideBox();
  if (i === 1){ await s('助手說，丟很遠了。'); await g.emote(e, 'dots', 900); await s('從研究所，到你的口袋。……嗯。是滿遠的。'); } else { M.sfx('cbell'); await g.say('叮鈴。'); await g.emote(e, 'dots', 900); await s('……本大爺什麼都沒聽到。你也沒有。'); }
  await s('脖子上這顆是新的。裡面沒有珠子，很安靜，適合巡邏。'); await s('跟點心沒有關係。'); return true;
};

/* ================= 蛋黃哥：今天的大事（翻身，一天翻一邊） ================= */
M.eggD = () => self('egg') ? 'd' : 'druld'[F('etr') || 0];                    // 翻到哪一邊（map2.js 站的方向）
const TURN = [
  {ask: ['第一邊，要靠輕的。重的會把我壓扁。', '十公斤以下就好。圖鑑裡有寫。我沒看過，聽說的。'], ok: d => d.kg <= 10, no: '……這個會把我壓扁。', none: '……沒有輕的。那明天再說。後天也可以。',
    go: ['（{n}輕輕地靠在旁邊。）', '……嘿。', '……咻。'], fin: ['（翻了四分之一圈。花了三分鐘。）', '收工。明天再翻下一邊。']},
  {ask: ['第二邊，要靠暖的。', '會冒煙的，或是要插電的，都可以。'], ok: d => d.t.some(t => t === 'fi' || t === 'el'), no: '……涼涼的。會想睡。……不對，我本來就想睡。', none: '……沒有暖的。那我先蓋被子。',
    go: ['（{n}靠過來。旁邊暖烘烘的。）', '……會熟。', '……沒關係。半熟剛剛好。'], fin: ['……咦。人呢。', '（在後面。）', '喔。……那就這樣講吧。收工。']},
  {ask: ['第三邊。這一邊最難。', '要靠重的，不會被我擠走的那種。四十公斤以上。'], ok: d => d.kg >= 40, no: '……太輕。我一翻，牠會飛出去。', none: '……沒有重的。沒關係。不急。我最不急。',
    go: ['（{n}坐下來。地板晃了一下。）', '……好穩。像床頭櫃。', '……嘿。……咻。'], fin: ['（差一點就滾下去了。還好有{n}擋著。）', '剩一邊。明天。……明天很重要。']},
];
const roll = async (g, e, d) => { e.tms = M.calm() || M.FAST ? 14 : 230; e.d = d; M.sfx('roll'); await g.wait(1500); e.tms = 0; };   // 慢慢翻
ST.side = async (g, e, d) => self(d) ? false : d === 'egg' ? eggTurn(g, e) : d === 'moodeng' ? moodJump(g, e) : false;
const eggTurn = async (g, e) => {
  const s = t => g.say(t, 'egg'), n = F('etr') || 0;
  if (n > 3){ if (!F('etr5') && !M.did('etr')){ g.set('etr5'); await s('……今天沒有大事。'); await s('下一次翻身，是三年後。你要來喔。'); } return false; }
  if (M.did('etr')){ await s('今天翻過了。……一天只能翻一邊。會累。'); return false; }
  if (!F('etr0')){ g.set('etr0'); await s('……你來了。剛好。'); await s('我要完成一件大事。'); await g.emote('me', '?'); await s('翻身。'); await s('這一面，已經躺三年了。有點麻。'); await s('一次翻完太累。分四天。……旁邊要有東西靠著，才翻得動。'); }
  else await s(['', '大事，繼續。', '大事，翻到一半了。', '最後一天了。'][n] || '……大事，還沒開始。');
  if (n < 3){
    const T = TURN[n]; for (const t of T.ask) await s(t); if (!G().party.some(m => T.ok(M.DEX[m.no]))){ await s(T.none); return false; }
    await g.say('要請誰過去給牠靠？'); const i = await M.pickMon({title: '要請誰給牠靠？', can: m => T.ok(M.DEX[m.no]), why: () => T.no}); U.hideBox(); if (i < 0){ await s('……喔。那我再躺一下。'); return true; }
    const m = G().party[i], x = W.p.x > e.x ? e.x - 1 : e.x + 1, c = g.add(m.no, x, e.y, x < e.x ? 'r' : 'l', {id: 'lean', sh: m.sh}), f = W.fol; if (f) f.hide = 1; c.pop = W.t; M.sfx('ballopen'); await g.wait(260); M.sfx('cry:' + m.no); await g.hop(c); const q = t => t.replace('{n}', nm(m)), say = t => t[0] === '（' ? g.say(q(t)) : s(q(t));
    for (const t of T.go) await say(t); U.hideBox(); await roll(g, e, 'rul'[n]); g.set('etr', n + 1); M.done('etr'); M.addFr(m, 8); for (const t of T.fin) await say(t); g.rm(c); if (f) f.hide = 0; M.sfx('ball'); M.save(1); return true;
  }
  await s('最後一邊。'); await s('……不用找了。'); await g.emote('me', '?'); await s('你。過來。'); await s('靠著就好，不用動。……這個你最會。'); if (!await g.ask('要過去靠著牠嗎？', null, {yes: '靠過去', no: '等一下'})){ await s('……喔。我等你。反正我不會跑。'); return true; }
  const f = W.fol, me = W.p, zz = on => { e.em = on ? {k: 'zz', t: W.t} : null; me.em = on ? {k: 'zz', t: W.t} : null; }; U.hideBox(); await U.fade(true, '#fff3c9', 350); if (f) f.hide = 1; g.put('me', e.x - 1, e.y, 'd'); await U.fade(false, '#fff3c9', 350);
  await g.say('靠過去。軟軟的，暖暖的。'); await g.say('……靠著靠著，兩個都不動了。'); U.hideBox(); zz(1); await g.wait(1500); await U.fade(true, '#fff3c9', 900); zz(0); await g.wait(700); e.d = 'd'; e.ang = 0; G().party.forEach(M.heal); M.sfx('m:twinkle'); await U.fade(false, '#fff3c9', 900);
  await g.say('不知道睡了多久。大家的體力都回滿了。'); await s('……翻完了。'); await g.emote(e, 'dots', 1200); await s('……等一下。'); await s('我翻了四天。……怎麼還是看前面。'); await g.say('（剛剛好，翻了一整圈。）'); await g.emote(e, 'sweat', 900); await s('……好累喔。'); await s('算了啦。回到原來的地方，也不錯。'); await s('這個給你。我以前住的殼。'); await g.give('eggcap'); g.set('etr', 4); M.done('etr'); await M.pinAll(g, 'r', {t: '牠翻過的地方，床單上掉了幾枚小小的別針。'}); await s('很硬。別人撞過來，會痛的是他。'); await s('我不用了。外面……還可以。'); G().party.forEach(m => M.addFr(m, 5)); if (f) f.hide = 0; M.save(1); return true;
};

/* ================= 彈跳豬：跳到天花板（跟著牠做，記順序，不限時間） ================= */
const ARW = ['u', 'd', 'l', 'r'], AN = {u: '上', d: '下', l: '左', r: '右'};
const mkSeq = n => { const l = []; while (l.length < n){ const k = ARW[ri(4)]; if (l.length > 1 && l[l.length - 1] === k && l[l.length - 2] === k) continue; l.push(k); } return l; };
/* 輪到你：照順序按。on(方向, 對不對)。回傳有沒有全部做對 */
const follow = (q, on) => new Promise(ok => {
  if (M.FAST){ ok(true); return; } let i = 0, busy = 0, p; const dot = () => p.el.querySelectorAll('.dt i').forEach((x, j) => x.classList.toggle('on', j < i));
  const hit = async k => { if (busy) return; busy = 1; const good = k === q[i]; if (good){ i++; dot(); } await on(k, good); busy = 0; if (!good || i === q.length){ U.pop(p); ok(good); } };
  p = U.push(`<div class="m-hd"><b>跟著牠做</b><span class="dt">${q.map(() => '<i></i>').join('')}</span></div><div class="m-dir">${ARW.map(k => `<button type="button" class="${k}" data-f="d:${k}" data-q="1" aria-label="${AN[k]}"></button>`).join('')}</div>`, {cls: 'm-dirp', key: k => { if (ARW.includes(k)) hit(k); return true; }, click: (t, f, v) => { hit(v); }});
});
const JUMP = [['先暖身！！三下！！看好！！', 1.1, 560], ['這次四下！！會比較難喔！！', 1.7, 680], ['最後一次！！五下！！要很大力！！', 2.3, 820]];
const moodJump = async (g, e) => {
  const s = t => g.say(t, 'moodeng'); if (F('mhg')) return false; const f = W.fol; let up = 0;
  if (!F('mhok')){
  if (!F('mhj0')){ g.set('mhj0'); await s('看我看我！！我今天要跳到天花板！！'); await s('上次差一點！！天花板太高了！！不公平！！'); await s('一個人數拍子，跳不高！！你來跟我一起跳！！'); } else await s('天花板！！今天一定要碰到！！');
  if (!await g.ask('要陪牠練習嗎？', null, {yes: '一起跳', no: '等一下再說'})){ await s('……才沒有很想要你陪咧！！……等一下是多久！！'); return false; }
  if (f) f.hide = 1; await s('你站那邊！！我站後面一點！！不然會撞到你！！'); U.hideBox(); await g.walk(e, 'u'); e.d = 'd'; up = 1;
  for (let r = F('mhj') || 0; r < 3; r++){
    const q = mkSeq(3 + r); await s(JUMP[r][0]);
    for (let t = 0;; t++){
      U.hideBox(); await g.wait(250); for (const k of q){ e.d = k; e.em = {k, t: W.t}; M.sfx('dn' + ARW.indexOf(k)); await g.hop(e); await g.wait(260); e.em = null; await g.wait(70); } e.d = 'd'; await g.wait(160);
      await U.say('換你了！！', {n: M.DOLL[e.k] ? M.DOLL[e.k].n : '', who: e.k, hold: 1}); const ok = await follow(q, async (k, good) => { W.p.d = k; W.p.em = {k, t: W.t}; if (good){ M.sfx('dn' + ARW.indexOf(k)); await g.hop('me', .4, 240); } else { M.sfx('no'); await g.wait(420); } W.p.em = null; }); U.hideBox(); g.face('me', e); if (ok) break; await s(['不對啦！！再一次！！看我！！', '差一點！！再來！！我可以做一百次！！', '沒關係！！我也會跳錯！！……才沒有咧！！'][t % 3]);
    }
    await s(['很好！！那我要跳了喔！！', '好！！跳！！', '嘿————！！！'][r]); U.hideBox(); e.d = 'd'; await g.wait(200);
    if (r < 2){ await g.hop(e, JUMP[r][1], JUMP[r][2]); M.sfx('bump'); await s(r ? '……差一點點！！真的只差一點點！！你有看到對不對！！' : '碰到旗子了！！還不夠高！！再來！！'); } else { const h = g.hop(e, JUMP[2][1], JUMP[2][2]); await g.wait(JUMP[2][2] * .46); g.set('mhok'); W.refresh(); await Promise.all([g.shake(420), h]); await g.say('咚！！！'); await g.say('……灰塵慢慢地飄下來。'); }
    g.set('mhj', r + 1); M.save(1);
  } }
  await s('碰到了！！！碰到了！！！'); await s('天花板上有我的腳印！！你看！！你看！！'); await g.emote('me', 'heart', 900);
  await g.say('（彈跳豬的尾巴上，綁著一顆氣球。）'); await g.emote(e, 'sweat', 1000); await s('……這不是！！這是別人的！！'); await s('……只有用一點點！！最後那一下，是我自己跳的！！'); await s('送你啦！！我不需要了！！我本來就跳得到！！'); await g.give('balloon'); g.set('mhg'); await s('下一次，要跳到屋頂！！你也要來喔！！……是你想來我才說的！！'); U.hideBox(); if (up) await g.walk(e, 'd'); if (f) f.hide = 0; M.save(1); return true;
};

/* ================= 鴨比漂走了（拿到泡澡桶的隔天開始，三次） ================= */
M.drift = () => !self('platy') && G().badge.includes(1) && G().bag.tub && F('pdr') < 3 && !M.did('pdr') ? (F('pdr') || 0) + 1 : 0;   // 今天漂到第幾個地方（0＝在道館）
ST.drift = async (g, e) => {
  const s = t => g.say(t, 'platy'), n = F('pdr') || 0;
  if (!n){ await s('……呼……呼……'); await g.emote(e, '!'); await s('咦。'); await s('這裡是哪裡。'); await s('鴨比在桶子裡泡澡。然後睡著了。然後……就在這裡了。'); }
  else if (n === 1){ await s('咦。又是你。'); await s('鴨比這次有先綁繩子。'); await g.emote('me', '?'); await s('綁在浴巾上。……浴巾也一起漂走了。'); }
  else { await s('咦。你來了。'); await s('這次綁在碼頭上。這樣就不會漂走了。你看。'); await g.say('（繩子的另一頭，綁著一小塊碼頭。）'); await g.emote(e, 'dots', 1000); await s('……碼頭也會漂。'); }
  const i = await g.pick('要怎麼辦呢。', [{t: '一起划回去'}, {t: '再漂一下下'}], null, {cancel: false}); U.hideBox();
  if (i === 1){ await s('好的。那就再漂一下下。'); U.hideBox(); e.em = {k: 'zz', t: W.t}; W.p.em = {k: 'zz', t: W.t}; await g.wait(1600); e.em = W.p.em = null; await g.say('兩個桶子碰在一起，「叩」了一聲。'); await s('……太陽有動。差不多了。'); }
  if (n < 2){ await s(n ? '鴨比知道路了。左邊，左邊，直直走。……應該吧。' : '謝謝你來找鴨比。鴨比自己划回去就好了。'); await s(n ? '這個分你。浴巾裡面包著的。沒有很濕。' : '這個分你。放在桶子裡的。……有一點濕。還是可以吃。'); await g.give(n ? 'honeypot' : 'cake', 2); }
  else { await s('鴨比想過了。漂走也沒有關係。'); await s('每次醒來，都有人來找鴨比。'); await g.emote(e, 'heart', 1000); await s('這個給你。澡堂的拖鞋。地上有東西，也不會踩到。'); await g.give('bathslip'); await s('鴨比有很多隻。……可是都是左腳。'); }
  g.set('pdr', n + 1); M.done('pdr'); await ST.caseTalk(g, 'platy'); await s(n < 2 ? '那，鴨比走了。掰掰。……那邊是左邊嗎？' : '今天一起回去吧。你在前面，鴨比跟著。'); U.hideBox(); await g.fade(1, null, 350); W.refresh(); M.sfx('splash'); await g.fade(0, null, 350); if (n < 2) await g.say('鴨比慢慢地划走了。……方向好像反了。'); else await g.say('兩個桶子，慢慢地划回去了。'); M.save(1);
};
ST.driftAsk = g => { M.setF('pdrs'); return F('pdr') ? ['館主又漂走了。對，又。', '這次牠說有綁繩子。……繩子也不見了。'] : ['館主漂走了。', '牠在桶子裡泡澡，泡到睡著，桶子就自己出門了。', '應該在海上。牠說不用擔心，會漂回來。……可是拖鞋還在這裡。']; };

/* ================= 火腿：鈕扣放他那裡（撲滿，專業的） ================= */
const BK = [
  [5000, 'tie', 1, ['欸，五千了。不錯嘛。', '這條領帶給你。我以前加班打的。'], ['打上去，力氣會變很大。可是一整天，只會做同一件事。', '……我就是這樣過了好幾年。換別隻上場，休息一下，就會忘記了。']],
  [10000, 'otglass', 1, ['一萬。我跟你講，我開公司的時候，都沒有存到一萬。', '這副眼鏡也給你。看報表用的。'], ['戴久了，眼睛裡只剩報表。……連窗戶外面有月亮，都沒有發現。']],
  [20000, 'otshoe', 1, ['兩萬。你這個人，看起來很會睡。沒想到也很會存。', '皮鞋。趕末班車穿的，跑得超快。'], ['可是它只會往公司跑。我現在都穿拖鞋，用不到了。']],
  [50000, 'dream', 10, null, null],
];
const note5 = async (g, e) => {                           // 五萬：簿子旁邊的小字
  const s = t => g.say(t, 'piggy'); await s('五萬。……欸。'); await s('你等一下。我坐一下。'); await g.say('火腿翻開簿子，翻到第一頁。數字旁邊，寫著很小很小的字。'); await g.say('「第一筆。鞋子濕濕的。外面應該在下雨。」'); await g.say('「第二筆。頭上有一片葉子。沒有跟他講。」'); await g.say('「今天沒有來。沒有在等。」'); await g.say('「今天有來。站著睡著了。利息多算一顆。」'); await g.emote(e, 'sweat', 1000); await s('……那個是備註！會計都要寫備註的！');
  await s('不是我要講啦。……以前，我每天都在怕有人來拿。'); await s('你是第一個，拿來放的。'); await s('放著放著，我就忘記要怕了。現在晚上睡得比你還熟。'); await s('這個給你。不是利息。……是什麼你自己想。');
};
ST.bank = async g => {
  const own = self('piggy'), p = own ? null : 'piggy', s = t => own ? null : g.say(t, p), e = W.ents.find(q => q.k === M.swapDoll('piggy')), sh = () => `簿子上：${N0(F('bk') || 0)} 顆\n口袋裡：${N0(G().money)} 顆`;
  if (own) await g.say('翻開簿子。……自己記。'); else if (!F('bk0')){ g.set('bk0'); await s('欸，你等一下。口袋叮叮噹噹的，我在樓下就聽到了。'); await s('我跟你講，鈕扣放口袋，走一走就掉了。我掉過，我知道。'); await s('放我這裡。我是撲滿，專業的。一天算你一分利，手續費……算了啦，不收。'); await s('想拿就來拿。買什麼我不會問。……我會看，但是不會問。'); }
  const d = M.dayN(), b0 = F('bk') || 0, n = F('bkd') ? Math.min(30, d - F('bkd')) : 0;
  if (b0 && n > 0){ const k = n * Math.max(1, Math.min(200, Math.floor(b0 / 100))); g.set('bk', b0 + k); M.sfx('coin'); await s(n > 1 ? `你 ${n} 天沒來。利息一共 ${N0(k)} 顆，記上去了。……我沒有在數日子，是簿子上有寫。` : `利息 ${N0(k)} 顆，記上去了。我算過兩次，沒有錯。`); } g.set('bkd', d);
  for (;;){
    const bk = F('bk') || 0, i = await g.pick(sh(), [{t: '放鈕扣', dis: !G().money}, {t: '拿鈕扣', dis: !bk}], p, {no: '這樣就好'}); if (i < 0) break;
    const mx = i ? bk : G().money, l = [100, 1000, 5000, 10000].filter(v => v < mx).slice(-3), j = await g.pick(i ? '要拿多少？' : '要放多少？', [...l.map(v => ({t: N0(v) + ' 顆'})), {t: `全部（${N0(mx)} 顆）`}], p); if (j < 0) continue; const v = j < l.length ? l[j] : mx; U.hideBox();
    if (i){ g.set('bk', bk - v); G().money += v; M.sfx('coin'); await s(v === bk ? '全部喔。……好啦，本來就是你的。點一下。' : '拿去。點一下。……不用點啦，我點過三次了。'); }
    else { g.set('bk', bk + v); G().money -= v; M.sfx('coin'); g.set('bkn', (F('bkn') || 0) + 1); await s(F('bkn') === 1 ? '收到。我記一下。' : ['收到。叮叮噹噹的，好聽。', '收到。今天的分數，九十三分。', '收到。一顆都不會少。'][F('bkn') % 3]); if (F('bkn') === 1 && !own) await g.say('火腿在數字旁邊，又寫了一行很小的字。太小了，看不到。'); }
    M.save(1); for (let q; !own && (q = BK[F('bkg') || 0]) && (F('bk') || 0) >= q[0];){ if (q[3]) for (const t of q[3]) await s(t); else await note5(g, e); await g.give(q[1], q[2]); g.set('bkg', (F('bkg') || 0) + 1); if (q[4]) for (const t of q[4]) await s(t); M.save(1); }
  }
  U.hideBox(); M.save(1);
};
})(globalThis.MON = globalThis.MON || {});
