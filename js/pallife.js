/* 互相找朋友（2026-12-25，P1 第四項）。使用者的改善計畫：「依個性、交情……」「上午準備禮物下午送」「三至四隻的小型事件」。
   一、看交情挑朋友 palPick：去找誰、跟著誰、叫誰過來（js/roam.js、roam2.js、lifeact.js 都改叫這個）。交情越好越常挑到，不熟的也有機會，剛找過的先換別隻。
   二、三隻一起 TRIO：一隻起頭，找兩隻過來圍在一起，輪流說話。一次只有一組，隔幾分鐘才會再有。
   三、上午準備、下午送：上午有一隻替同一間的朋友準備一樣小東西，中午以後拿去給牠。只是兩隻之間的事，不給玩家東西、不給幣。
       記在 localStorage（跟帳號分開）shubingNest.palGift = {d 哪天準備的, a 誰, b 給誰, k 什麼, g 哪天送到}。不進存檔、不上雲端。
       交到對方手上才記 g；半路被打斷就還沒送，之後再送。隔天還沒送到也照樣送，超過 3 天就算了。
   中途有一隻被點、被拖、開演、換房間：整組從 plEnd 收掉（js/lifeact.js 的 lifeEnd 會叫）。存檔只有交情加一點（palBump）。 */
/* ---------- 看交情挑朋友 ---------- */
const PAL_W = [1, 1.6, 2.6, 4];   // 還不熟、認識了、變熟了、好朋友
const palLvOf = (a, b) => palLv(+(((S.album && S.album.pals) || {})[palKey(a, b)]) || 0);
const palMad = (a, b) => typeof fightOf === 'function' && !!fightOf(a.id, b.id);   // 正在吵架的：不湊在一起、先不送，和好了再說
const palLast = {};   // 上次找的是誰
function palPick(it, list){
  if (!list.length) return null;
  const w = list.map(o => (o.guest || it.guest || o.id === it.id ? 1.6 : PAL_W[palLvOf(it.id, o.id)]) * (list.length > 1 && palLast[it.uid] === o.uid ? .4 : 1));
  let r = Math.random() * w.reduce((a, b) => a + b, 0), o = list[list.length - 1];
  for (let i = 0; i < list.length; i++){ r -= w[i]; if (r <= 0){ o = list[i]; break; } }
  palLast[it.uid] = o.uid;
  return o;
}
/* ---------- 幾隻一起做一件事 ----------
   T = {m:[{it, st, to 站哪裡, ok 到了沒}], f 用到的家具, tm 計時, rest 讓別隻先別來找的時間, over}
   beats = [[隔幾毫秒, 做什麼], …]，全部到齊才開始，一個接一個；開著面板時停著等。 */
let plOn = null, plNext = Date.now() + 45000;
const plFree = it => !it.guest && roamHas(it) && !lifeBlock(it) && !(RS[it.uid] && (RS[it.uid].busy || RS[it.uid].life || RS[it.uid].chain || RS[it.uid].morn || roamOwnStay(it, RS[it.uid])));
const plOk = T => { if (T.over) return false; if (T.m.every(({it, st}) => RS[it.uid] === st && st.trio === T && roamHas(it) && !lifeBlock(it)) && (!T.f || items.includes(T.f))) return true; plEnd(T); return false; };
function plHold(T, ms){ const end = Date.now() + ms; T.rest = Math.max(T.rest, end); T.m.forEach(({st}) => { st.next = Math.max(st.next, T.rest); st.rest = T.rest; }); }
function plStart(who, spots, f, beats){
  const T = plOn = {m: who.map((it, i) => ({it, st: roamSt(it), to: spots[i], ok: false})), f, tm: 0, wd: 0, rest: 0, wait: 0, over: false};
  if (f) lifeUse[f.uid] = Date.now() + 60000;
  T.m.forEach(({st}) => { st.trio = T; st.life = 'pal'; st.lifeW = [null, {}]; st.lastAct = 'life'; st.trips++; st.lifeNext = Date.now() + rnd(LIFE_GAP[0], LIFE_GAP[1]) * 1000; });
  plHold(T, 20000);
  const go = m => { if (!plOk(T)) return; roamFree = !!f; try { roamHopTo(m.it, m.to[0], m.to[1], () => { m.ok = true; if (plOk(T) && T.m.every(x => x.ok)){ clearTimeout(T.wd); plRun(T, beats, 0); } }); } finally { roamFree = false; } };
  // 走到一半被打斷就不會到齊：等一下還沒到就收掉
  T.wd = setTimeout(() => { if (!T.over && !T.m.every(x => x.ok)) plEnd(T); }, 16000);
  T.m.forEach((m, i) => (i ? setTimeout(() => go(m), i * 600) : go(m)));
  return true;
}
function plRun(T, beats, i){
  if (i >= beats.length){ plEnd(T); return; }
  plHold(T, beats[i][0] + 4000);
  const run = () => {
    if (!plOk(T)) return;
    if (roamPaused()){ if (++T.wait > 25){ plEnd(T); return; } plHold(T, 4000); T.tm = setTimeout(run, 1500); return; }
    T.wait = 0;
    try { beats[i][1](); } catch (e) { console.info('[pallife]', e); plEnd(T); return; }
    if (!T.over) plRun(T, beats, i + 1);
  };
  T.tm = setTimeout(run, beats[i][0]);
}
function plEnd(T){
  if (!T || T.over) return;
  T.over = true; if (plOn === T) plOn = null;
  clearTimeout(T.tm); clearTimeout(T.wd);
  if (T.f) delete lifeUse[T.f.uid];
  T.m.forEach(({it, st}) => {
    const mine = st.trio === T; if (mine) st.trio = null;
    if (!mine || RS[it.uid] !== st) return;   // 已經換房間、重新載入：畫面和狀態都是新的
    if (st.rest === T.rest) st.rest = Date.now();
    if (roamHas(it)) lifeOff(it, st, null, {}); else { st.life = null; st.lifeW = null; }
  });
}
const plOne = l => l[Math.floor(Math.random() * l.length)];
const plLook = (a, b) => { try { spinFace(spinHost(a), a.id, roamPos(b)[0] - roamPos(a)[0], 0, {soft: true}); } catch (e) {} };
/* ---------- 三隻一起 ----------
   furn 圍在其中一件旁邊｜at:'win' 窗邊｜都沒寫：在起頭那隻附近
   day、night、rain、dry、loud 跟 LIFE_ACTS 一樣｜prop 起頭的拿什麼、p2 另外兩隻拿什麼｜mark 頭上冒什麼｜jump:1 最後一起跳
   lead 誰會起頭、說什麼｜join 被找來的說什麼（九隻都要有） */
const TRIO_GAP = [240, 420], TRIO_P = .22;
const TRIO = [
  {id: 'tea', furn: LIFE_TABLE, prop: 'plate', p2: 'tea', mark: 'heart',
    lead: {sloth: ['點心端好了，大家一起吃喔。'], nyanko: ['本大爺今天心情好，分你們。'], piggy: ['一人一份，不要搶。'], dog: ['汪！來吃點心！一起吃！'], platy: ['我多拿了兩份，要不要一起？']},
    join: {sloth: ['謝謝喔，我慢慢吃。'], egg: ['有得吃。那我坐一下。'], dog: ['汪！我聞到就跑來了！'], moodeng: ['大塊的給我！！'], nyanko: ['哼，勉強陪你們吃一點。'], dino: ['嘿嘿，我只拿一塊。大概。'], snoopy: ['下午茶，是靈感的來源。'], piggy: ['有人請客，我一定到。'], platy: ['大家一起吃，比較好吃耶。']}},
  {id: 'story', quiet: 1, prop: 'book', mark: 'note',
    lead: {snoopy: ['都過來，今天念我的新作。'], piggy: ['我講一個存錢的故事。'], dino: ['嘿嘿，要聽可怕的故事嗎。'], sloth: ['我念故事給你們聽喔，很慢的。']},
    join: {sloth: ['我有在聽喔，後來呢？'], egg: ['聽故事可以躺著聽吧。'], dog: ['裡面有沒有狗！有嗎有嗎！'], moodeng: ['主角是我對不對！！'], nyanko: ['哼，結局我早就猜到了。'], dino: ['壞蛋那個角色，我來演。'], snoopy: ['這個開頭，還算不錯。'], piggy: ['這個故事有三個漏洞。'], platy: ['等一下，前面那段再說一次好嗎？']}},
  {id: 'rain', at: 'win', rain: 1, quiet: 1, mark: 'dots',
    lead: {platy: ['下雨了，我們一起看好不好？'], sloth: ['來窗邊坐，一起聽雨聲喔。'], dog: ['汪！快來看！好多水！']},
    join: {sloth: ['雨聲慢慢的，跟我好像耶。'], egg: ['看雨不用動，我可以。'], dog: ['那一滴跑最快！追它！'], moodeng: ['我要出去踩水！！'], nyanko: ['哼，還好本大爺在屋子裡。'], dino: ['打雷的話，我才不會怕。'], snoopy: ['三個主角，一扇下雨的窗。'], piggy: ['衣服收了沒，我只是提醒。'], platy: ['大家一起看，雨也變熱鬧了。']}},
  {id: 'star', at: 'win', night: 1, dry: 1, quiet: 1, mark: 'spark',
    lead: {nyanko: ['今晚的天空，准你們一起看。'], snoopy: ['機組員集合，觀測星空。'], sloth: ['一起看星星吧，慢慢數喔。'], platy: ['那邊亮亮的，你們也來看。']},
    join: {sloth: ['我數到七，又忘記了耶。'], egg: ['躺著看比較清楚吧。'], dog: ['星星會掉下來嗎！我去接！'], moodeng: ['最亮的那顆是我！！'], nyanko: ['哼，那顆像饅頭。'], dino: ['那幾顆連起來，是一條龍。'], snoopy: ['我的飛機，停在那顆旁邊。'], piggy: ['看星星不用門票，很好。'], platy: ['好安靜喔，我喜歡這樣。']}},
  {id: 'dance', loud: 1, day: 1, mark: 'note', jump: 1,
    lead: {moodeng: ['都過來！！一起跳！！'], dog: ['汪！來玩來玩！三個一起！'], dino: ['比賽誰跳得高，我先。']},
    join: {sloth: ['我跳一下下就好喔。'], egg: ['我負責看。好吧，跳一下。'], dog: ['我會我會！我跳！'], moodeng: ['我跳得最高！！看我！！'], nyanko: ['本大爺只跳這一次。'], dino: ['嘿嘿，看誰先坐下。'], snoopy: ['這段舞，我練過的。'], piggy: ['運動可以，不要踩到我。'], platy: ['我跟著你們跳，可以嗎？']}},
];
const trioLen = it => roamDolls().filter(o => o !== it && plFree(o) && !palMad(it, o));
function trioCands(it){
  const now = Date.now(), night = isNight(), rain = typeof skyWeather === 'function' && skyWeather() === 'rain', calm = typeof lifeFocus !== 'undefined' && lifeFocus;
  return TRIO.map(a => {
    if (!a.lead[it.id] || (a.night && !night) || (a.day && night) || (a.rain && !rain) || (a.dry && rain) || (a.loud && calm)) return null;
    if (!a.furn) return [a, null];
    const l = items.filter(o => o.kind === 'furn' && a.furn.includes(o.id) && !(lifeUse[o.uid] > now)); return l.length ? [a, plOne(l)] : null;
  }).filter(Boolean);
}
function trioSpots(it, a, f, two){
  if (f) return [cbSpot(it, f, -1), cbSpot(it, f, 1), [Math.max(14, Math.min(86, f.x)), Math.min(94, f.y + 11)]];
  if (a.at === 'win') return [[50, 63], [33, 65], [67, 65]];
  // 起頭的在後面，兩旁的往前：說話的框才不會蓋到後面那隻的臉。大隻的框比較高，要再往前一點
  const u = room.clientHeight * (roomY(80) - roomY(70)) / 1000 || 8, gap = o => { const e = elFor(o); return Math.max(11, Math.min(20, ((e ? e.offsetHeight : 40) + 44) / u)); }, g = two.map(gap);
  const [x, y] = roamPos(it), cx = Math.max(32, Math.min(68, x)), cy = Math.max(66, Math.min(94 - Math.max(...g), y)); return [[cx, cy], [cx - 19, cy + g[0]], [cx + 19, cy + g[1]]];
}
function trioStart(it, a, f, two){
  const who = [it, ...two];
  plNext = Date.now() + rnd(TRIO_GAP[0], TRIO_GAP[1]) * 1000;
  return plStart(who, trioSpots(it, a, f, two), f, [
    [300, () => { if (a.prop){ skfxProp(it.id, a.prop); atSfx(AT_PROP[a.prop]); } roamSay(it, plOne(a.lead[it.id])); two.forEach(o => { if (a.at !== 'win') plLook(o, it); }); }],
    [2600, () => { if (a.p2) skfxProp(two[0].id, a.p2); roamSay(two[0], plOne(a.join[two[0].id])); }],
    [2600, () => { if (a.p2) skfxProp(two[1].id, a.p2); roamSay(two[1], plOne(a.join[two[1].id])); }],
    [2600, () => who.forEach(o => { skfxMark(o.id, a.mark); if (a.jump) roamIdle(o, 'jump'); })],
    [1800, () => { if (a.jump) who.forEach(o => roamIdle(o, 'jump')); }],
    [2600, () => { if (typeof palBump === 'function') [[0, 1], [0, 2], [1, 2]].forEach(([x, y]) => palBump(who[x].id, who[y].id, 1)); }],
  ]);
}
function trioTry(it){
  if (Date.now() < plNext || Math.random() > TRIO_P) return false;
  const l = trioLen(it); if (l.length < 2) return false;
  const c = trioCands(it); if (!c.length) return false;
  const [a, f] = plOne(c), x = palPick(it, l), y = palPick(it, l.filter(o => o !== x && !palMad(x, o))); if (!y) return false;
  return trioStart(it, a, f, [x, y]);
}
/* ---------- 上午準備、下午送 ---------- */
Object.assign(SKFX_PROP, {
  flower: ['<svg viewBox="0 0 24 30"><path d="M12 14v14" stroke="#5fae7a" stroke-width="2.600" stroke-linecap="round"/><path d="M12 23q5-5 8-2-3 4-8 2z" fill="#5fae7a"/><g fill="#ff8aa3"><circle cx="12" cy="4.500" r="3.800"/><circle cx="17.500" cy="8.500" r="3.800"/><circle cx="15.400" cy="14.500" r="3.800"/><circle cx="8.600" cy="14.500" r="3.800"/><circle cx="6.500" cy="8.500" r="3.800"/></g><circle cx="12" cy="10" r="3.400" fill="#ffd34d"/></svg>', 'hand'],
});
const PG_KIND = {flower: '一朵花', cookie: '一塊餅乾', paper: '一張畫'};
const PG_BY = {sloth: ['flower', 'cookie'], egg: ['cookie'], dog: ['cookie', 'flower'], moodeng: ['flower'], nyanko: ['cookie'], dino: ['paper', 'flower'], snoopy: ['paper'], piggy: ['cookie'], platy: ['flower', 'paper']};
const PG_L = {   // make 準備的時候｜give 送的時候｜take 收到的時候｜got 之後想起來（收到的那隻，js/ctxline.js 的話題）。{o} 對方、{k} 什麼
  sloth:   {make: '準備{k}給{o}，慢慢來喔。', give: '{o}，這個給你喔。', take: '哇，謝謝喔，我會收好的。', got: '{o}送我{k}耶，好開心喔。'},
  egg:     {make: '{k}，要給{o}的。先放著。', give: '{o}，給你。不用回禮。', take: '給我的喔。你人真好。', got: '{o}送我{k}。我什麼都沒做耶。'},
  dog:     {make: '這個要給{o}！不可以偷吃！', give: '汪！{o}！這個給你！', take: '給我的嗎！汪！最喜歡你了！', got: '汪！{o}送我{k}！'},
  moodeng: {make: '{k}！！要給{o}的！！', give: '{o}！！給你！！快收下！！', take: '我的！！是我的！！謝謝！！', got: '{o}送我{k}！！厲不厲害！！'},
  nyanko:  {make: '{k}，才不是特地給{o}的。', give: '{o}，拿去。剛好多一個。', take: '哼，本大爺就收下了。', got: '{o}送的{k}，還算有心。'},
  dino:    {make: '嘿嘿，{o}一定猜不到。', give: '{o}，手伸出來。嘿嘿。', take: '真的給我？不是惡作劇吧？', got: '{o}送我{k}，不是我偷的喔。'},
  snoopy:  {make: '一份給{o}的禮物，情節不錯。', give: '{o}，請收下作者的心意。', take: '這一段，我要寫進書裡。', got: '{o}送我{k}，感人的一章。'},
  piggy:   {make: '{k}，給{o}的，不收錢。', give: '{o}，拿去，不用找。', take: '免費的？那我不客氣了。', got: '{o}送我{k}，這個無價。'},
  platy:   {make: '想給{o}{k}，牠會喜歡嗎？', give: '{o}，那個……給你的。', take: '給我的嗎？我會一直留著。', got: '{o}送我{k}，我記著呢。'},
};
const pgKey = () => 'shubingNest.palGift' + (typeof acctUid === 'function' && acctUid() ? '.u.' + acctUid() : '');
// 讀出來的不對（壞掉、娃娃不在了、日期在未來）一律當作沒有
function pgGet(){
  try {
    const g = JSON.parse(localStorage.getItem(pgKey()) || 'null');
    if (!g || typeof g !== 'object' || !PG_L[g.a] || !PG_L[g.b] || g.a === g.b || !PG_KIND[g.k] || ctxAgo(g.d) < 0 || !DOLL_N[g.a] || !DOLL_N[g.b]) return null;
    return g;
  } catch (e) { return null; }
}
const pgSet = g => { try { localStorage.setItem(pgKey(), JSON.stringify(g)); } catch (e) {} };
const pgText = (s, o, k) => s.replace('{o}', DOLL_NAME[o]).replace('{k}', PG_KIND[k]);
const pgWait = () => { const g = pgGet(); return g && !g.g && ctxAgo(g.d) <= 3 ? g : null; };   // 準備好了、還沒送到的
function pgMake(it){
  const h = new Date().getHours(), g = pgGet(); if (h < WAKE_AT || h >= 12 || pgWait() || (g && g.d === todayStr()) || Math.random() > .3) return false;   // 一天準備一次
  const l = roamDolls().filter(o => o !== it && !o.guest && items.includes(o) && o.id !== it.id && palLvOf(it.id, o.id) >= 2 && !palMad(it, o)); if (!l.length) return false;   // 變熟了以上、同一間的
  const o = palPick(it, l), k = plOne(PG_BY[it.id] || ['flower']), [x, y] = roamPos(it), d = todayStr();
  return plStart([it], [[Math.max(14, Math.min(86, x + (x > 50 ? -8 : 8))), Math.max(62, Math.min(92, y))]], null, [
    [300, () => { skfxProp(it.id, k); roamSay(it, pgText(PG_L[it.id].make, o.id, k)); }],
    [3600, () => { skfxProp(it.id, 'gift'); skfxMark(it.id, 'spark'); atSfx('paper'); pgSet({d, a: it.id, b: o.id, k}); }],   // 包好了才算準備好
    [3000, () => {}],
  ]);
}
function pgGive(it){
  const g = pgWait(); if (!g || g.a !== it.id || new Date().getHours() < 12 && ctxAgo(g.d) === 0 || Math.random() > .5) return false;
  const o = items.find(i => i.kind === 'doll' && i.id === g.b); if (!o || !roamDolls().includes(o) || !plFree(o) || palMad(it, o)) return false;
  const [ox, oy] = roamPos(o), x = Math.max(26, Math.min(74, ox)), y = Math.max(62, Math.min(92, oy)), side = roamPos(it)[0] < x ? -1 : 1;
  const ok = plStart([it, o], [[x + side * 15, Math.min(94, y + 1)], [x, y]], null, [
    [300, () => { plLook(it, o); plLook(o, it); roamSay(it, pgText(PG_L[it.id].give, o.id, g.k)); }],
    [2600, () => { const e = elFor(it); if (e) e.querySelectorAll('.skfx-prop').forEach(q => q.remove()); skfxProp(o.id, g.k); skfxMark(o.id, 'heart'); atSfx('paper'); roamSay(o, PG_L[o.id].take); pgSet({...g, g: todayStr()}); if (typeof palBump === 'function') palBump(it.id, o.id, 3); }],
    [2800, () => skfxMark(it.id, 'heart')],
    [3200, () => {}],
  ]);
  skfxProp(it.id, 'gift');   // 一路拿著走過去
  return ok;
}
// 收到禮物的那隻，之後兩天會想起來
CTX.got = {w: 4, h: 8, f: d => { const g = pgGet(); return g && g.g && g.b === d && ctxAgo(g.g) >= 0 && ctxAgo(g.g) <= 2 ? {o: DOLL_NAME[g.a], k: PG_KIND[g.k]} : null; }};
Object.keys(PG_L).forEach(d => { if (CTX_LINES[d]) CTX_LINES[d].got = [PG_L[d].got]; });
{
  const prev = roamAct;
  roamAct = function(it, st, canMove){
    try { if (canMove && !plOn && !window.PIC_LOCK && plFree(it) && PG_L[it.id] && (pgGive(it) || pgMake(it) || trioTry(it))) return; } catch (e) { console.info('[pallife]', e); if (plOn) plEnd(plOn); }
    return prev(it, st, canMove);
  };
}
