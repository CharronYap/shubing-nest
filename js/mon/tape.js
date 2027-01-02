/* 夢獸：夢話錄音機（2027-01-02）。跟朋友的隊伍比一場（寶可夢的連線對戰）。
   每個休息站的收納箱旁邊有一台（map1.js 的 mkRest，物件 tapem，act:'tape'）。是貓咪老師寄來的，裡面還有一捲他自己的。
   - 錄我們隊伍的夢話：把隊伍變成一段夢話（六隻是 59 個字，小窩的聊天一則放得下），複製了貼給朋友。
   - 放朋友的夢話：貼上朋友給的，就夢到朋友的隊伍。兩邊都是複製的：都變 50 級、底子一樣、體力補滿，不能用包包；輸贏不影響真的隊伍，也不登記圖鑑。
   - 今天的帶子：每天錄到一隻娃娃的夢話（隊伍只放你看過的夢獸，看過三種以上才有），每天第一次打贏有一顆夢夢糖。
   不連網路、不碰 Firestore。聽過的夢話留最近五段（G.rv，字串陣列，main.js 的 packG）。
   夢話的格式：一個字 6 個位元，是 AB 的第幾個字。
     版本 6｜娃娃 4（DL 的第幾個）｜幾隻減一 3｜每一隻 54：編號 7、性格 5、特性 2、閃亮 1、道具 7（IT 的第幾個加一，0＝沒有）、四招各 8（MOVE_IDS 的第幾個加一，0＝沒有）｜補零｜檢查碼兩個字
     AB、DL、IT、MOVE_IDS 的順序不能改，新的都加在最後面（tools/mon/check.cjs 會檢查）；格式真的要改就把 VER 加一，版本和檢查碼的位置不要動，舊的錄音機才看得出來「這是新的」。
   旗標：tape0 聽過貓咪老師那一捲、tpn 跟朋友比過幾場、tpw 贏過幾場；每天 M.did('tape')＝今天的帶子打贏了。 */
(function(M){
'use strict';
const U = M.ui, W = M.W, F = k => M.F(k), G = () => M.G, ACT = M.ACT = M.ACT || {}, {E, P, L, R} = M.K, esc = s => U.esc(s);
const VER = 1, LV = 50, IV = [20, 20, 20, 20, 20, 20], KEEP = 5;
const AB = [...'呼嚕咕嘟啾喵汪嗚嗯哼哈嘻嘿唷喔哦啊呀哇耶欸咦唔噗啵嘶嗡咚叮噹鈴沙滴答嘩啦砰咻咩哞嘓呱吱喳嘰軟綿暖甜餅糰球枕被羊雲月星糖奶茶魚泡飽'], AI = {}; AB.forEach((c, i) => { AI[c] = i; });
const DL = ['sloth', 'egg', 'dino', 'dog', 'nyanko', 'piggy', 'platy', 'snoopy', 'moodeng'];
const IT = 'crumb nut lemon band clover glove marble muscle glasses shell vest smoke bellh pencil leaf scarf softpil apron eggcap balloon bathslip straw tie otglass otshoe purse eternal pil_no pil_fi pil_wa pil_gr pil_el pil_ic pil_fg pil_po pil_gd pil_fl pil_ps pil_bu pil_ro pil_gh pil_dr pil_da pil_st pil_fa'.split(' ');
M.TAPE = {AB, DL, IT, MV: [205, 'mh9p04']};

/* ================= 隊伍 ⇄ 夢話 ================= */
const sum = a => { let h = 5; for (const v of a) h = (h * 33 + v + 1) % 4096; return [h >> 6, h & 63]; }, len = n => Math.ceil((13 + 54 * n) / 6) + 2;
M.tapeEnc = (l, k) => {
  const b = [], put = (v, n) => { for (let i = n - 1; i >= 0; i--) b.push(v >> i & 1); }; put(VER, 6); put(Math.max(0, DL.indexOf(k)), 4); put(l.length - 1, 3);
  for (const m of l){ put(m.no, 7); put(m.na, 5); put(m.ab, 2); put(m.sh ? 1 : 0, 1); put(IT.indexOf(m.it) + 1, 7); for (let i = 0; i < 4; i++) put(m.mv[i] ? M.MOVE_IDS.indexOf(m.mv[i].id) + 1 : 0, 8); }
  while (b.length % 6) b.push(0); const a = []; for (let i = 0; i < b.length; i += 6) a.push(b.slice(i, i + 6).reduce((s, v) => s * 2 + v, 0)); return a.concat(sum(a)).map(i => AB[i]).join('');
};
/* 前後有別的字、中間斷行都沒關係：從每一段、每一個字開始找，檢查碼對了才算。
   回傳 {k 誰的, l:[{no, na, ab, sh, it, mv:[招式]}], code 整理過的那一段}，聽不懂是 {e: 'none' 沒有夢話｜'short' 少了一段｜'new' 比較新的錄音機錄的｜'bad' 不對} */
M.tapeDec = s => {
  const S = []; let c = []; for (const ch of String(s || '').slice(0, 2000)){ if (/\s/.test(ch)) continue; if (AI[ch] != null) c.push(AI[ch]); else if (c.length){ S.push(c); c = []; } } if (c.length) S.push(c);
  let e = 'none'; const rank = {none: 0, bad: 1, short: 2, new: 3}, up = x => { if (rank[x] > rank[e]) e = x; };
  for (const a of S){
    if (a.length > 11 && a[0] > VER && sum(a.slice(0, -2)).join() === a.slice(-2).join()) up('new'); if (a.length > 5) up('bad');
    for (let o = 0; o + 5 <= a.length; o++){
      if (a[o] !== VER) continue; const k = a[o + 1] >> 2, n = ((a[o + 1] & 3) << 1 | a[o + 2] >> 5) + 1, N = len(n); if (k >= DL.length || n > 6) continue; const q = a.slice(o, o + N); if (q.length < N){ if (!o) up('short'); continue; }
      const d = q.slice(0, -2); if (sum(d).join() !== q.slice(-2).join()) continue; const b = d.flatMap(v => [32, 16, 8, 4, 2, 1].map(x => v & x ? 1 : 0)); let i = 13; const get = n => { let v = 0; while (n--) v = v * 2 + b[i++]; return v; };
      const l = Array.from({length: n}, () => ({no: get(7), na: get(5), ab: get(2), sh: get(1), it: get(7), mv: [get(8), get(8), get(8), get(8)]}));
      if (l.some(m => !M.DEX[m.no] || m.mv.some(v => v > M.MOVE_IDS.length) || m.it > IT.length)){ up('new'); continue; } if (l.some(m => m.na > 24 || !m.mv.some(Boolean))) continue;
      for (const m of l){ m.ab = Math.min(m.ab, M.DEX[m.no].ab.length - 1); m.it = m.it ? IT[m.it - 1] : ''; m.mv = [...new Set(m.mv.filter(Boolean).map(v => M.MOVE_IDS[v - 1]))]; } return {k: DL[k], l, code: q.map(v => AB[v]).join('')};
    }
  }
  return {e};
};
const WHY = {none: '……沒有聽到夢話。呼嚕咕嚕的那一段，要整段貼上喔。', short: '……好像少了一段。再從頭複製一次看看。', new: '這一段是比較新的錄音機錄的。把小窩重新整理，再放一次看看。', bad: '……聽不清楚。中間好像有字不見了。'};
// 複製一隻進夢裡：50 級、底子一樣、滿的
const dup = q => M.make(q.no, LV, {iv: IV, na: q.na, ab: q.ab, sh: q.sh ? 1 : 0, it: IT.includes(q.it) ? q.it : '', mv: q.mv.map(v => v.id || v), fr: 120}), cpy = m => { const c = dup(m); c.nick = m.nick; return c; };

/* ================= 娃娃的夢話 ================= */
/* 娃娃：[夢話, 打贏之後（在夢裡被吵醒）, 隊伍 編號:道具] */
const TAPE = {
  sloth: ['……呼……慢慢來……還有一片樹葉……等我一下下……呼……', '……我睡到一半，好像跟人比了一場耶。', '43:crumb 14:softpil 37: 57:lemon 31: 3:pil_gr'],
  egg: ['……呼嚕……再五分鐘……那個鬧鐘……不是我的……呼嚕……', '……做了一個很忙的夢。好累。', '54:eggcap 14: 53: 45:crumb 47: 29:lemon'],
  dino: ['……嘿嘿……找不到我吧……我在……衣櫃裡……啊……說出來了……', '齁！你怎麼知道我在這裡！', '21:leaf 17: 3: 57:pil_dr 29: 58:lemon'],
  dog: ['……汪……嗚……拖鞋……不是我……是它自己跑掉的……汪……', '汪！你怎麼會在我的夢裡！再來一次！', '23:bathslip 51: 25:pil_el 35: 19: 6:lemon'],
  nyanko: ['……哼……誰在吃……放下……那是本大爺的……呼嚕……紅豆的……', '……你剛剛聽到的，全部忘掉。', '47:straw 45: 49: 41: 31:crumb 53:pil_gh'],
  piggy: ['……三百二十顆……三百二十一顆……欸……怎麼少一顆……從頭數……一顆……', '不是我要講啦，在夢裡花掉的，也是錢喔。', '37:purse 14:crumb 19: 39: 33: 3:lemon'],
  platy: ['……咦……水溫溫的……有人在嗎……咕嘟……有耶……', '咦，我剛剛是不是說夢話了……你有聽到嗎？', '27:pil_wa 47: 33: 49: 31:crumb 9:lemon'],
  snoopy: ['……那是一個……下著大雨的晚上……（打字機的聲音）……然後……肚子餓了……', '咳咳。這一段，我要寫進下一章。', '12:pil_fl 54: 17: 55: 57: 41:lemon'],
  moodeng: ['……呼……看我……看我跳……三……二……一……咚！！！……', '我在夢裡也跳得最高！！對不對！！', '31:balloon 25: 35: 33: 51: 6:lemon'],
};
// 今天錄到誰：不會是主角自己；沒看過的夢獸不放，剩不到三隻就沒有
const today = () => { const k = M.dayPick('tapek', DL.filter(d => d !== G().lead)), T = TAPE[k], l = T[2].split(' ').map(q => q.split(':')).filter(q => G().seen[+q[0]]); return l.length < 3 ? null : {k, doll: 1, l: l.map(([no, it]) => { const m = M.make(+no, LV, {iv: IV, na: +no % 25, ab: 0, sh: 0, it}); return {no: +no, na: m.na, ab: 0, sh: 0, it, mv: m.mv.map(q => q.id)}; })}; };

/* ================= 畫面 ================= */
// 一捲帶子：標籤上是誰
const cass = k => `<div class="cs">${M.mkSvg(220, 132, () => R(4, 4, 212, 124, 16, '#ffb3c9', {s: 5}) + R(20, 18, 180, 66, 10, '#fffaf2', {s: 4}) + L('M30 62h26M164 62h26', '#ffc4d4', 5) + R(66, 47, 88, 30, 15, '#5a4a78', {s: 4}) + P('M50 128l10 -28h100l10 28z', '#ff8fae', {s: 4}) + [[18, 116], [202, 116]].map(([x, y]) => E(x, y, 4, 4, '#fffaf2', {s: 2.4})).join(''))}<i class="re"></i><i class="re r"></i>${k ? `<b>${esc(k)}</b>` : ''}</div>`;
const pic = (m, c) => `<i class="${c || ''}">${M.imgTag(m.no, {sh: m.sh})}</i>`;
const stRec = (l, t, d) => U.stage(`<div class="m-tp rec${l.length ? ' full' : ' one'}">${cass(t)}${d ? `<span class="dl"><img src="${M.dollSrc(d, 0)}" alt=""></span>` : ''}<div class="ms">${l.map(m => pic(m)).join('')}</div></div>`, 'tape');
const stVs = (t, n, mine) => U.stage(`<div class="m-tp vs">${[[t.k, n, t.l, 1], [G().lead, '我們', mine, 0]].map(([k, n, l, f]) => `<div class="tm2 ${f ? 'f' : 'p'}"><span class="d">${U.face(k)}<b>${esc(n)}</b></span><span class="ms">${l.map(m => pic(m, f && !G().seen[m.no] ? 'q' : '')).join('')}</span></div>`).join('<em>夢裡見</em>')}</div>`, 'tape');
const copy = async (el, tx) => { try { await navigator.clipboard.writeText(tx); return true; } catch (e) {} try { el.focus(); el.select(); el.setSelectionRange(0, 999); return document.execCommand('copy'); } catch (e) { return false; } };
const box = (t, b, ds, bt, hb) => `<div class="m-hd"><b>${t}</b>${hb || ''}</div>${b}<p class="m-dsc">${ds}</p><div class="m-ch two">${bt}</div>`, btn = (f, ic, t, c) => `<button type="button" class="${c || ''}" data-f="${f}" ${c === 'go' ? 'data-1' : ''}>${U.ic(ic)}<span>${t}</span></button>`;
// 我們的夢話，給人複製
const showTape = code => new Promise(ok => {
  const tx = '夢話：' + code; if (M.FAST){ M.tapeOut = tx; ok(); return; } let p; const end = () => { U.pop(p); ok(); };
  p = U.push(box('我們隊伍的夢話', `<textarea class="m-tpx" readonly rows="4" aria-label="我們隊伍的夢話">${tx}</textarea>`, '貼給朋友（小窩的聊天也可以）。朋友在休息站的錄音機選「放朋友的夢話」，就會夢到你們。', btn('cp', 'ok', '複製', 'go') + btn('back', 'back', '好了', 'bk')), {cls: 'm-choose', back: end, click: async (t, k) => { if (k !== 'cp') return; const r = await copy(p.el.querySelector('textarea'), tx), d = p.el.querySelector('.m-dsc'); d.innerHTML = r ? '<em>複製好了。</em>貼給朋友就可以了。' : '<em>這裡沒辦法幫你複製。</em>請長按上面的字，選起來複製。'; M.sfx(r ? 'item2' : 'no'); }});
});
// 貼上朋友的夢話。回傳看得懂的那一段；不放了回 null
const askTape = () => new Promise(ok => {
  if (M.FAST){ const t = M.tapeDec(M.tapeIn); ok(t.l ? t : null); return; } let p; const end = v => { U.pop(p); ok(v); }, ds = h => { p.el.querySelector('.m-dsc').innerHTML = h; }, rd = !!(navigator.clipboard && navigator.clipboard.readText);
  p = U.push(box('放朋友的夢話', '<textarea class="m-tpx" rows="4" maxlength="2000" placeholder="把朋友給的夢話貼在這裡" autocomplete="off" spellcheck="false" aria-label="朋友的夢話"></textarea>', '呼嚕咕嚕的那一段，整段貼上就好。', btn('go', 'ok', '放給它聽', 'go') + btn('back', 'back', '先不要', 'bk'), rd ? '<button type="button" class="hbt" data-f="pt">貼上</button>' : ''), {cls: 'm-choose', back: () => end(null), click: async (t, k) => {
    const x = p.el.querySelector('textarea'); if (k === 'pt'){ try { x.value = await navigator.clipboard.readText(); if (!x.value.trim()) ds('沒有東西可以貼。先去複製朋友給的夢話。'); } catch (e){ ds('這裡沒辦法幫你貼。請長按上面的格子，選「貼上」。'); } return; }
    if (k === 'go'){ const r = M.tapeDec(x.value); if (r.l) end(r); else { M.sfx('no'); ds(`<em>${WHY[r.e]}</em>`); } } }});
});
// 從六隻裡面排三隻。回傳 [第幾隻, …]
const trio = l => new Promise(ok => {
  if (M.FAST){ ok([0, 1, 2]); return; } const sel = []; let p; const nx = ['誰先上場？', '第二隻是誰？', '最後一隻是誰？', '就這三隻嗎？'], html = () => `<div class="m-hd"><b>${nx[sel.length]}</b><button type="button" class="hbt" data-f="ok" ${sel.length < 3 ? 'disabled' : ''}>就這樣</button></div>` + M.teamGrid(l, (m, i) => sel.includes(i) ? 'on' : ''), re = () => U.set(p, html());
  p = U.push(html(), {init: el => sel.forEach((i, n) => { const e = el.querySelector(`[data-f="m:${i}"]`); if (e) e.insertAdjacentHTML('beforeend', `<span class="nb">${n + 1}</span>`); }), back: () => { if (sel.length){ sel.pop(); re(); } else { U.pop(p); ok(null); } }, click: (t, k, v) => { if (k === 'ok'){ U.pop(p); ok(sel); return; } const i = +v, a = sel.indexOf(i); if (a >= 0) sel.splice(a, 1); else if (sel.length < 3) sel.push(i); else { M.sfx('no'); return; } re(); if (sel.length === 3) U.focus(p.el.querySelector('.hbt')); }});
});

/* ================= 在夢裡比一場 ================= */
const PLACE = {k: 'field', th: 'star', ph: 'night'};
const match = async (g, t) => {
  const P0 = G().party, D = M.DOLL[t.k].n, self = !t.doll && t.code === M.tapeEnc(P0, G().lead), n = self ? '夢裡的自己' : t.doll ? `夢裡的${D}` : `朋友的${D}`, mine = P0.map(cpy); M.sfx('item2'); stVs(t, n, mine);
  let ix = P0.map((_, i) => i), foe = t.l; const big = P0.length > 3 || t.l.length > 3, l = big ? [{t: '各派三隻', s: '快一點'}, {t: '全部一起', s: `${P0.length} 對 ${t.l.length}`}] : [{t: '來比吧'}], i = await g.pick(self ? '……這是我們自己的夢話。' : `${n}帶著 ${t.l.length} 隻夢獸，在夢裡等你。`, l, null, {no: '先不要'}); U.hideBox(); if (i < 0){ U.stage(null); return; }
  if (big && !i){ if (P0.length > 3){ ix = await trio(mine); if (!ix){ U.stage(null); return; } } foe = t.l.slice(0, 3); }
  U.stage('<div class="m-tp"></div>', 'tape'); await g.say('閉上眼睛。……聽得到呼嚕聲。'); U.hideBox(); U.stage(null); const T = {k: t.k, full: n, tag: t.doll ? '正在做夢' : self ? '呼嚕呼嚕' : '夢裡的對手', n: '', big: 1, ai: 3, bgm: t.doll ? 'leader' : 'rival', m: foe.map(dup), end: t.doll ? TAPE[t.k][1] : []};
  const x = await M.fight({tr: T, k: t.k, mine: ix.map(i => mine[i]), fair: 1, give: 1, place: PLACE}), win = x.res === 'win'; await x.back(); U.stage(null); await U.fade(false, '#2b2440', 420); W.music(); W.follow(1);
  await g.say(x.res === 'quit' ? '……先醒來了。剛剛夢到哪裡了呢。' : '（喀嚓。帶子播完了。）'); if (x.res !== 'quit') await g.say(win ? (t.doll || self ? '在夢裡打贏了！' : '打贏了！……醒來以後，記得跟朋友說一聲。') : '輸了。……可是醒來一看，大家都好好的。', 'sloth');
  if (t.doll){ if (win && !M.did('tape')){ M.done('tape'); await g.give('dream', 1, {t: '帶子的盒子裡，夾著一顆【夢夢糖】。'}); } M.save(1); return; }
  if (!self && x.res !== 'quit'){ M.setF('tpn', F('tpn') + 1); if (win) M.setF('tpw', F('tpw') + 1); await M.pinAll(g, 'z', {l: ix.map(i => P0[i]), t: '……咦。枕頭旁邊，多了幾枚小小的別針。'}); } M.save(1);
};

/* ================= 錄音機 ================= */
const keep = t => { G().rv = [t.code, ...(G().rv || []).filter(c => c !== t.code)].slice(0, KEEP); };
const snore = async l => { if (M.FAST || M.calm()) return; const q = [...document.querySelectorAll('#adv .m-tp.rec .ms i')]; for (const [i, m] of l.entries()){ if (q[i]) q[i].classList.add('on'); M.sfx('cry:' + m.no + ':low'); await M.wait(330); } };
// 第一次：裡面還有一捲貓咪老師的
const first = async g => {
  const o = {who: 'cocoa'}, s = t => g.say(t, '可可', o), cat = G().lead === 'nyanko'; await s('那台是【夢話錄音機】。小窩鎮的貓咪老師寄來的，每一間休息站都有。'); await s('夢獸睡著的時候，會說夢話。把夢話錄下來，給朋友的錄音機聽……'); await s('朋友就會夢到你們的隊伍，可以在夢裡比一場。'); await s('是夢，所以輸了也沒關係。醒來的時候，什麼都不會少。');
  await g.say('（……裡面還有一捲帶子。）'); stRec([], '（沒有寫名字）'); M.sfx('click'); await g.say('（喀嚓。）'); await g.say('「……呼嚕……紅豆餅……那是本大爺的……呼嚕……再一個……小的就好……」'); U.stage(null); await s('啊。那一捲，他說要洗掉的。'); if (cat){ await g.say('……洗掉。現在就洗掉。', 'sloth'); await s('好的。……可是這台，不知道怎麼洗。'); } else { await g.say('……我們再聽一次。', 'sloth'); } g.set('tape0');
};
ACT.tape = async g => {
  M.sfx('pc'); if (!F('tape0')) await first(g); if (!G().party.length) return g.say('（現在沒有誰在睡覺。等有夢獸了，再來錄。）');
  const d = today(), old = (G().rv || []).map(M.tapeDec).filter(t => t.l), l = [{t: '錄我們隊伍的夢話', k: 'r'}, {t: '放朋友的夢話', k: 'p'}]; if (old.length) l.push({t: '聽過的夢話', s: `${old.length} 段`, k: 'o'}); if (d) l.push({t: `今天的帶子：${M.DOLL[d.k].n}`, s: M.did('tape') ? '聽過了' : '', k: 'd'});
  const i = await g.pick('夢話錄音機。小小的燈亮著。', l, null, {no: '不用了'}); U.hideBox(); if (i < 0) return; const k = l[i].k;
  if (k === 'r'){ const P0 = G().party; stRec(P0, '我們的夢話'); await snore(P0); await showTape(M.tapeEnc(P0, G().lead)); U.stage(null); }
  else if (k === 'p'){ const t = await askTape(); if (!t) return; keep(t); M.save(1); await match(g, t); }
  else if (k === 'o'){ const j = await g.pick('要聽哪一段？', old.map(t => ({t: `朋友的${M.DOLL[t.k].n}`, s: t.l.slice(0, 2).map(m => G().seen[m.no] ? M.DEX[m.no].n : '？？？').join('、') + (t.l.length > 2 ? '…' : '')})), null, {no: '先不要'}); U.hideBox(); if (j >= 0) await match(g, old[j]); }
  else { stRec([], M.DOLL[d.k].n, d.k); M.sfx('click'); await g.say(`（喀嚓。今天的帶子，錄到的是${M.DOLL[d.k].n}。）`); await g.say(`「${TAPE[d.k][0]}」`); await match(g, d); }
};
})(globalThis.MON = globalThis.MON || {});
