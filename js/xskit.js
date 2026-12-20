/* 開市那天的小劇場（1203-78）
   企劃：聖誕市集企劃_1209.md 第十節（12/10 使用者陸續加的，後面的蓋過前面的）；示意預覽：小劇場預覽_1210/開市小劇場預覽.html 的 SC。
   - 12/11、12/12 兩天排（1203-94 開市提早到 12/11，當天很多人晚上才上線，所以多排一天；看過就不再冒「！」），那兩天一定排進去（不佔每天 3～5 段的名額，js/skit.js 的 skitPlan 照舊抽），錯過不補；相簿看過的可以重看，第一次看完 1 枚幣。
   - 「！」冒在這一間的薯餅頭上；薯餅不在這一間或在睡，冒在這一間另一隻醒著的娃娃頭上；一隻都沒有就冒在門框正上方，點門或「！」都開演（1203-95，xskHost、xskDoorBang）。使用者 12/10：「小劇場強制只有A」——每個人都演〈市集開市了〉，九隻一定都出場，
     玩家還沒有的娃娃這一段也會來（從門口跳進來的「假娃娃」），台詞、蛋黃哥塞進龍龍、「皮蛋揹薯餅」都照九隻都在的版本。
     演完不會多一隻娃娃，也不會留在房間；只有家裡真的有的娃娃之間加好感。原本只有薯餅一隻時演的 B〈出發去市集〉不做了。
   - 新的步驟：enter（從門口進來）、tuck a b（a 塞進 b 裡）、r a b（a 坐到 b 背上，之後 b 走、跳都帶著 a）、
     fade day|night（畫面暗下來約 1 秒，亮起來在市集的大聖誕樹前面；接在後面的 p 會在暗的時候先站好）、p 誰 x y（在市集站哪裡）。
   - 演的時候每隻照個性自己動（彈跳豬一直跳、皮蛋龍龍跑來跑去、薯餅很慢、蛋黃哥幾乎不動），講話那隻身體彈一彈。
     3D 的七隻走動時轉向（js/spin.js 本來就會），史努比、彈跳豬左右翻。
   - 演完：畫面暗下來，大家回原位；XSK_AFTER 決定接著到市集的大聖誕樹前面，還是回房間（使用者選了市集）。
     蛋黃哥（12/11 使用者）：家裡這一間真的同時有蛋黃哥和龍龍時，演完不出來，照 js/duo.js 平常合體的規則在龍龍裡待一陣子（1 分半～3 分半，
     從回到房間看得到的時候才開始算）再自己擠出來；有一隻是借來演的、減少動態、娃娃不亂跑的時候，跟以前一樣直接出來。
   平安夜小劇場〈平安夜點燈〉（1203-91，企劃第十三節 C、劇本照第十五節）：12/24、12/25 兩天都排，看過就不再冒「！」（錯過不補，相簿可以重看）。
     劇裡一直是晚上；九隻都出場、蛋黃哥塞在龍龍裡（照開市那一套）。到大聖誕樹前面，樹上的燈先暗著（吊飾照樹上掛的），
     倒數完燈從樹底一圈一圈亮到樹頂，最後星星亮；接著畫面切回家裡（窗戶的小燈亮著、小松樹一起閃；這一間沒有小松樹就在窗邊畫一棵小的），
     再回到樹前面講完。新的步驟：sky night（天色換晚上）、all 字（大家一起講，每隻頭上一個泡泡）、light（點燈）、home（切回家裡一下）。
     看過以後 12/24、12/25 晚上，市集的大聖誕樹燈一直亮著（js/xmas.js 的 xmEveLit）。
   跟一般小劇場一樣：走到哪裡不存檔；從別間跳進來的是畫面上的「假娃娃」，不進 items、不存檔。 */
const XSK_AFTER = 'market';   // 'market'：演完直接到大聖誕樹前面（可以掛吊飾）；'room'：回房間
const XSK_ORDER = ['sloth', 'egg', 'dog', 'moodeng', 'nyanko', 'dino', 'snoopy', 'piggy', 'platy'];
const XSK_DATE = '12-11';
// 個性：[多常自己動, 怎麼動]
const XSK_MOOD = {sloth: [.22, 'slow'], egg: [.05, 'lazy'], dog: [.8, 'run'], moodeng: [.85, 'jump'], nyanko: [.4, 'walk'], dino: [.6, 'run'], snoopy: [.4, 'walk'], piggy: [.35, 'walk'], platy: [.45, 'walk']};
const XSK_MKT_A1 = ['p dino 21 87', 'p nyanko 62 90', 'p snoopy 82 85', 'p moodeng 12 97', 'p dog 35 95', 'p sloth 51 99', 'p platy 74 97', 'p piggy 88 99', 'p egg 28 89'];
const XSK_MKT_A2 = ['p dino 17 88', 'p nyanko 60 89', 'p snoopy 83 85', 'p moodeng 31 97', 'p dog 47 99', 'p platy 70 96', 'p piggy 88 98', 'p egg 25 90'];
const XSK_MKT_LINES = ['n 聖誕市集到了', 's moodeng 熱可可！！在哪裡！！', 's platy 熱可可，我可以喝兩杯嗎？', 's nyanko 薑餅人歸本大爺。', 's dino 吼～樹好大！', 's egg 這樣就不用走路了。',
  's dog 汪！好多小木屋！', 's sloth 樹上還空空的耶，', 's sloth 我們一起來掛吊飾吧。'];
SKITS.push({id: 'xm-open', xm: 'A', title: '市集開市了', cast: XSK_ORDER.slice(), need: {date: XSK_DATE}, steps: [
  'n 今天是聖誕市集開市的日子', 'enter all', 'a dog jump', 's dog 汪！市集開了！快走！', 's moodeng 熱可可！！我要第一杯！！', 's dino 吼～我要看大樹！',
  's nyanko 有好吃的，本大爺就去。', 's snoopy 我來帶路。跟緊。', 's piggy 市集的行情，我先去看看。', 's platy 我可以先吃東西嗎？',
  's egg 要走路喔……', 's egg 龍龍，我來了。', 'tuck egg dino', 's dino 欸？好、好啊。', 's dino 坐穩了喔！',
  'm dog sloth', 's dog 薯餅，你怎麼還在這裡？', 'a sloth look', 's sloth 我前天就出發了喔，', 's sloth 現在走到門口了。', 's moodeng 才走到門口！！',
  {q: '要怎麼去市集？', o: [
    ['大家一起走', ['m dog sloth', 'm moodeng sloth', 's dog 汪！我們陪你走！', 's sloth 好，那我走慢一點喔。', 'fade day', ...XSK_MKT_A1, ...XSK_MKT_LINES],
      '開市那天，大家陪薯餅慢慢走去市集。'],
    ['皮蛋揹薯餅', ['m dog sloth', 'r sloth dog', 'a dog jump', 's sloth 哇，好快呀，', 'm dog l', 's sloth 風都吹到臉上了。', 's moodeng 等等我！！', 'm moodeng dog',
      'fade day', ...XSK_MKT_A2, ...XSK_MKT_LINES], '開市那天，皮蛋揹著薯餅跑去市集，大家跟在後面。']]}]});

// 平安夜（1203-91）：劇本照企劃第十五節，一字不改。薯餅最後一句看樹上有沒有你自己掛的吊飾（{hung} 那一句是有掛的版本）
const XSK_EVE_HUNG = ['你看，樹上有你掛的吊飾耶，亮起來好漂亮喔！', '燈都亮起來了耶，好漂亮喔！'];
const XSK_EVE_P = ['p dino 22 88', 'p nyanko 62 90', 'p snoopy 80 86', 'p moodeng 12 96', 'p dog 36 95', 'p sloth 50 99', 'p platy 89 92', 'p piggy 72 98'];
SKITS.push({id: 'xm-eve', xm: 'C', eve: 1, title: '平安夜點燈', cast: XSK_ORDER.slice(), need: {date: '12-24'}, end: '平安夜，大家在大聖誕樹前面一起倒數，燈從樹底一圈一圈亮到星星。', steps: [
  'sky night', 'n 平安夜', 'enter all', 'tuck egg dino', 'fade night', ...XSK_EVE_P,
  's dog 天黑了！樹要點燈了嗎？', 's piggy 還沒。大家到齊了才點，這是規矩。', 's nyanko 哼，誰定的規矩？', 's piggy 我。',
  's platy 大家都要站到樹旁邊嗎……我可以站後面一點嗎？', 's sloth 站哪裡都可以啦，看得到燈就好了呀。', 's snoopy 我來倒數。這一段要寫進小說。',
  's moodeng 我也要數！我要數最大聲！', 's dino 吼～蛋黃哥，要醒著喔。', 's egg 好麻煩……燈亮了再叫我。',
  's snoopy 三！', 'all 二！', 'all 一！', 'light', 'home',
  's moodeng 亮了亮了！', 's platy 好漂亮……', 's egg ……好亮。可以關小一點嗎。', 's piggy 燈泡我數過了，一共兩百一十二顆，不用謝。',
  's sloth ' + XSK_EVE_HUNG[0], 's sloth 聖誕快樂喔，明年也一起來看燈吧。']});
// 哪一段排在哪幾天（月-日）
const XSK_DAYS = {'xm-open': [XSK_DATE, '12-12'], 'xm-eve': ['12-24', '12-25']};
const xskTodayIds = () => { const md = todayStr().slice(5); return Object.keys(XSK_DAYS).filter(id => XSK_DAYS[id].includes(md)); };
const xskToday = () => xskTodayIds().length > 0;
// 今年的市集已經看過這一段了（js/skit.js 演完記在 album.skit.xs）：排兩天的（開市 12/11、12/12，平安夜 12/24、12/25）看過就不再排、不再冒「！」。明年照樣再排
const xskWatched = id => { const d = (skitData().xs || {})[id]; return !!d && typeof xmYear === 'function' && xmYear(d, 12) !== null && xmYear(d, 12) === xmYear(); };
// 你自己在大樹上掛過吊飾嗎（娃娃幫忙掛的不算）
const xskHung = () => { const x = typeof xmData === 'function' ? xmData() : null; return !!x && Object.keys(x.o || {}).some(i => !(x.b || {})[i]); };
// 劇本：九隻都在，不用照有哪幾隻改（p egg 在龍龍裡面，跟著龍龍走）
const xskSteps = sc => {
  const hung = sc.eve ? xskHung() : true;
  const walk = L => L.map(x => typeof x === 'string' ? (/^p egg /.test(x) ? null : !hung && x === 's sloth ' + XSK_EVE_HUNG[0] ? 's sloth ' + XSK_EVE_HUNG[1] : x) : {q: x.q, o: x.o.map(o => [o[0], walk(o[1]), o[2]])}).filter(Boolean);
  return walk(sc.steps);
};

/* ---------- 排進今天、冒「！」 ---------- */
{ const prev = skitCan; skitCan = function(sc, t){ return sc.xm ? false : prev(sc, t); }; }   // 一般的抽法不抽這一段
{ const prev = skitPlan; skitPlan = function(){
    prev();
    if (!xskToday()) return;
    const a = skitData(); let ch = 0;
    xskTodayIds().forEach(id => { if (!a.q.includes(id) && !xskWatched(id)){ a.q.push(id); ch = 1; } });
    if (ch) save();
  }; }
// 今天這一段可以演了嗎：薯餅在這一間
function xskReady(){
  if (VISIT || skitOn || !xskToday()) return null;
  const a = skitData(), id = xskTodayIds().find(k => a.q.includes(k) && !a.done.includes(k) && !xskWatched(k));
  if (!id) return null;
  return skitById(id);
}
// 「！」冒在誰頭上（1203-95，企劃：開市第一天薯餅出門逛街、客廳沒娃娃，「！」哪裡都看不到）：
// 這一間的薯餅醒著就是薯餅；不在或在睡，挑這一間另一隻醒著的（客人不算）；一隻都沒有就回 null，改在門口冒。
// 薯餅和其他娃娃不在這一間（逛街、旅行、過夜、冒險、在別間）照樣演：xskPlay 從門口借假娃娃進來，演完收掉，真的娃娃原地不動。
function xskHost(){
  const ok = roamDolls().filter(i => !i.guest && !(typeof asleep === 'function' && asleep(i.id)));
  return ok.find(i => i.id === 'sloth') || XSK_ORDER.map(d => ok.find(i => i.id === d)).find(Boolean) || ok[0] || null;
}
// 門口的「！」（企劃 12/11 看了截圖：原本在門的左下方疊到盆栽，改成門框正上方、跟門水平置中）：
// 客廳是院子那扇門（js/rooms.js 的 .fx-door），其他房間是左邊通隔壁的門口（.fx-pass.l，假娃娃從那邊進來），沒有就右邊的。點門或點「！」都開演。
const xskDoorEl = () => room.querySelector(roomId === 'living' ? '.fx-door' : '.fx-pass.l') || room.querySelector('.fx-pass.r');
function xskDoorBang(sc){
  let b = room.querySelector('.xsk-door');
  if (!sc){ if (b) b.remove(); return; }
  const d = xskDoorEl(); if (!d){ if (b) b.remove(); return; }
  if (!b){
    b = document.createElement('button'); b.type = 'button'; b.className = 'xsk-door';
    b.innerHTML = '<i class="skit-bang xsk-bang">！</i>'; b.setAttribute('aria-label', '有事情發生：' + sc.title);
    b.addEventListener('click', e => { e.stopPropagation(); xskDoorGo(); });
    room.appendChild(b);
  }
  const R = room.getBoundingClientRect(), Q = d.getBoundingClientRect(); if (!R.width || !Q.width) return;
  const l = Math.max(Q.left, R.left), r = Math.min(Q.right, R.right);
  const x = Math.max(28, Math.min(R.width - 28, (l + r) / 2 - R.left)), y = Q.top - R.top - 20;   // 門框上面再高一點，「！」整顆在門框上面
  b.style.left = (x / R.width * 100) + '%'; b.style.top = Math.max(24, y) / R.height * 100 + '%';
}
function xskDoorGo(){ const sc = xskReady(); room.querySelectorAll('.xsk-door').forEach(e => e.remove()); if (sc && !skitOn) skitPlay(sc, false); }
// 門口冒「！」的時候，點門本身也是開演（不是走去花園、隔壁）
room.addEventListener('click', e => {
  if (!room.querySelector('.xsk-door') || skitOn) return;
  const d = xskDoorEl(); if (!d || !d.contains(e.target)) return;
  e.stopImmediatePropagation(); e.preventDefault(); xskDoorGo();
}, true);
{ const prev = skitScan; skitScan = function(){
    const a = skitData(), keep = a.q;
    a.q = keep.filter(id => !/^xm-/.test(id));   // 原本的掃法不看這一段
    // 這一段的「！」先藏起來不給原本的掃法拿掉（同一輪又加回去，跳動的動畫不會每 3 秒重來）
    const mine = [...room.querySelectorAll('.xsk-bang')]; mine.forEach(b => b.classList.remove('skit-bang'));
    try { prev(); } finally { a.q = keep; mine.forEach(b => b.classList.add('skit-bang')); }
    const sc = xskReady(), host = sc && xskHost();
    room.querySelectorAll('.it.doll').forEach(el => {
      const it = items.find(i => String(i.uid) === el.dataset.u), on = !!host && it === host;
      const x = el.querySelector('.xsk-bang'), o = el.querySelector('.skit-bang:not(.xsk-bang)');
      if (on){ if (o) o.remove(); if (!x){ const b = document.createElement('i'); b.className = 'skit-bang xsk-bang'; b.textContent = '！'; b.setAttribute('aria-label', '有事情發生'); el.appendChild(b); } }
      else if (x) x.remove();
    });
    xskDoorBang(sc && !host && page === 'room' ? sc : null);
    if (host) skitReady[host.id] = sc;
  }; }
{ const prev = skitPlay; skitPlay = function(sc, replay){ return sc && sc.xm ? xskPlay(sc, replay) : prev(sc, replay); }; }
// 相簿重看：在房間裡就再演一次（不在這一間的從門口進來）
{ const prev = skitReplay; skitReplay = function(id){
    const sc = skitById(id);
    if (sc && sc.xm && !VISIT && page === 'room' && !(typeof yardOn !== 'undefined' && yardOn)){ $('#sheet').hidden = true; if (typeof alOpen !== 'undefined') alOpen = false; xskPlay(sc, true); return; }
    if (sc && sc.eve){   // 列台詞：「大家一起講」寫成「大家：二！」，薯餅最後那句照樹上有沒有你掛的
      const keep = sc.steps; sc.steps = xskSteps(sc).map(x => typeof x === 'string' && /^all /.test(x) ? 'n 大家：' + x.slice(4) : x);
      try { return prev(id); } finally { sc.steps = keep; }
    }
    return prev(id);
  }; }
// 換房間、跳到一半：收乾淨
{ const prev = skitAbort; skitAbort = function(){ const r = skitOn; if (r && r.xsk){ xskClean(r); room.querySelectorAll('.xsk-blk').forEach(e => e.remove()); } return prev(); }; }
// render() 會把不在 items 裡的 .it 拿掉：從別間進來的假娃娃先拿開、畫完放回去
{ const prev = render; render = function(){
    const keep = [...room.querySelectorAll('.it.xsk-x')]; keep.forEach(e => e.remove());
    try { return prev.apply(this, arguments); } finally { keep.forEach(e => room.appendChild(e)); }
  }; }

/* ---------- 演 ---------- */
const xskAct = (run, d) => run.act[d] || null;
const xskEl = it => it && room.querySelector(`.it[data-u="${it.uid}"]`);
const xskWait = (run, ms) => skitSleep(run.skip ? 0 : ms);
const xskClamp = (v, a, b) => Math.max(a, Math.min(b, v));
function xskPut(it, x, y){
  const st = roamSt(it), el = elFor(it);
  clearTimeout(st.timer); st.busy = false; st.sit = null; st.x = x; st.y = y;
  if (!el) return;
  el.style.transition = 'none'; roamApply(it, el); void el.offsetWidth; el.style.transition = '';
}
function xskHop(run, it, x, y){
  if (REDUCE){ xskPut(it, x, y); return Promise.resolve(); }
  const t = run.tuck, el = xskEl(it);
  if (t && it === xskAct(run, t.b) && el){ const [sx] = roamPos(it); if (Math.abs(x - sx) > 2) el.classList.toggle('flipx', x > sx); }   // 合體照片臉朝左：往右走就翻過來
  return new Promise(res => {
    roamHopTo(it, x, y, res);
    const t0 = Date.now(), iv = setInterval(() => { const st = RS[it.uid]; if (!st || !st.busy || Date.now() - t0 > 6000 || skitOn !== run){ clearInterval(iv); res(); } }, 120);
  });
}
// 站得開一點：跟別隻（和別隻要去的地方）太近就往外挪
function xskFree(run, me, [x, y]){
  const taken = [];
  run.cast.forEach(d => { const o = xskAct(run, d); if (!o || o === me || run.hide.has(d)) return; taken.push(roamPos(o)); if (run.tgt[d]) taken.push(run.tgt[d]); });
  const ok = ([cx, cy]) => taken.every(([px, py]) => Math.abs(px - cx) >= 9 || Math.abs(py - cy) >= 5);
  const b = run.box, dir = x < 50 ? 1 : -1;
  const opts = [0, 9, -9, 17, -17, 25, -25].map(k => [xskClamp(x + dir * k, b.x0, b.x1), xskClamp(y + (k ? 1.5 : 0), b.y0, b.y1)]);
  return opts.find(ok) || opts[0];
}
function xskTarget(run, who, to){
  const me = xskAct(run, who), [x, y] = roamPos(me), b = run.box;
  if (to === 'c') return xskFree(run, me, [50, xskClamp(80, b.y0, b.y1)]);
  if (to === 'l') return [xskClamp(16, b.x0, b.x1), xskClamp(y, b.y0, b.y1)];
  if (to === 'r') return [xskClamp(84, b.x0, b.x1), xskClamp(y, b.y0, b.y1)];
  const o = xskAct(run, to);
  if (o){ const [ox, oy] = roamPos(o); return xskFree(run, me, [xskClamp(ox + (x < ox ? -11 : 11), b.x0, b.x1), xskClamp(oy + 1, b.y0, b.y1)]); }
  return [x, y];
}
// 講話：坐在背上的、塞在裡面的，泡泡冒在載牠的那隻身上
function xskSay(run, who, text){
  const it = xskAct(run, who); if (!it) return null;
  const t = run.tuck, r = run.ride;
  if (t && who === t.a){
    const b = xskAct(run, t.b), bEl = xskEl(b), pic = bEl && bEl.querySelector('.duo-pic'), R = room.getBoundingClientRect();
    if (pic && R.width){
      const c = DUO_TUCK[0], pr = pic.getBoundingClientRect(), fx = bEl.classList.contains('flipx') ? 1 - c.head[0] : c.head[0];
      const hx = (pr.left + pr.width * fx - R.left) / R.width * 100, top = (pr.top + pr.height * c.head[1] - R.top) / R.height * 100;
      const h = sizeOf({kind: 'doll', id: it.id, x: hx, y: roamPos(b)[1], sit: null})[1];
      say({kind: 'doll', id: it.id, x: hx, y: xskClamp(roomV(top + h), 40, 99), sit: null}, text);
      return bEl;
    }
  }
  if (r && who === r.a){
    const h = xskAct(run, r.b), hEl = xskEl(h), aEl = xskEl(it), [x, y] = roamPos(h);
    const tag = aEl && hEl ? Math.max(0, hEl.getBoundingClientRect().top - aEl.getBoundingClientRect().top) : 0;
    say({kind: 'doll', id: h.id, x, y, sit: null, tagH: tag}, text);
    return hEl;
  }
  roamSay(it, text);
  return xskEl(it);
}
// a 塞進 b 裡：跳到 b 旁邊、倒過去縮進去，b 換成合體照片
async function xskTuck(run, a, b){
  const A = xskAct(run, a), B = xskAct(run, b); if (!A || !B) return;
  const [bx, by] = roamPos(B), [ax] = roamPos(A);
  let side = ax < bx ? -1 : 1; if (bx + side * 12 > run.box.x1 || bx + side * 12 < run.box.x0) side = -side;
  run.lock[a] = run.lock[b] = Date.now() + 4000;
  await xskHop(run, A, bx + side * 12, by + .3);
  const aEl = xskEl(A), bEl = xskEl(B), bd = aEl && aEl.querySelector('.body');
  if (bd && !REDUCE){
    const s = duoSps(aEl); if (s){ s.hold = true; spinTo(aEl, 0, {rest: false}); }
    bd.style.transition = 'rotate .7s ease-in, scale .7s ease-in, opacity .7s ease-in, translate .7s ease-in';
    bd.style.rotate = (-side * 80) + 'deg'; bd.style.scale = '.45'; bd.style.translate = `${-side * 40}% 0`; bd.style.opacity = '0';
    await skitSleep(720);
  }
  if (aEl) aEl.style.display = 'none';
  run.hide.add(a); run.tuck = {a, b, side};
  duoCombo(bEl, true, DUO_TUCK[0]);
  const sb = duoSps(bEl); if (sb){ sb.hold = true; sb.turn = null; sb.f = sb.t = 0; spinLive.delete(bEl); try { spinDraw(bEl, sb); } catch (e) {} }
  duoFx(B, 'duo-squish', 600);
  await skitSleep(500);
}
function xskUntuck(run){
  const t = run.tuck; if (!t) return;
  const A = xskAct(run, t.a), B = xskAct(run, t.b), aEl = xskEl(A), bEl = xskEl(B);
  duoCombo(bEl, false);
  if (bEl){ bEl.classList.remove('flipx'); const s = duoSps(bEl); if (s){ s.hold = false; s.f = s.t = 0; try { spinDraw(bEl, s); } catch (e) {} } }
  if (aEl){ aEl.style.display = ''; const bd = aEl.querySelector('.body'); if (bd){ bd.style.transition = ''; bd.style.rotate = bd.style.scale = bd.style.translate = bd.style.opacity = ''; }
    const s = duoSps(aEl); if (s) s.hold = false; }
  if (A && B){ const [bx, by] = roamPos(B); xskPut(A, xskClamp(bx + 13, 10, 90), by); }
  run.hide.delete(t.a); run.tuck = null;
}
// a 坐到 b 的背上：a 的圖放進 b 的身體裡，b 走、跳都帶著
async function xskRide(run, a, b){
  const A = xskAct(run, a), B = xskAct(run, b); if (!A || !B) return;
  run.lock[a] = run.lock[b] = Date.now() + 3000;
  const [bx, by] = roamPos(B);
  await xskHop(run, A, bx, by + .4);
  const aEl = xskEl(A), bEl = xskEl(B), body = bEl && bEl.querySelector('.body'); if (!aEl || !body) return;
  const w = parseFloat(aEl.style.width) / (parseFloat(bEl.style.width) || 1) * 100;
  const st = roamSt(A); clearTimeout(st.timer); st.busy = true;
  aEl.classList.add('xsk-rider'); aEl.style.transition = 'none';
  aEl.style.left = '52%'; aEl.style.top = '46%'; aEl.style.width = Math.min(90, w * .88).toFixed(1) + '%'; aEl.style.zIndex = 3;
  body.appendChild(aEl);
  const s = duoSps(aEl); if (s) spinTo(aEl, 3, {rest: false});   // 側一點點，看得出是坐在背上
  run.ride = {a, b}; run.hide.add(a);
  await skitSleep(300);
}
function xskUnride(run){
  const r = run.ride; if (!r) return;
  const A = xskAct(run, r.a), B = xskAct(run, r.b), aEl = xskEl(A);
  if (aEl){ aEl.classList.remove('xsk-rider'); room.appendChild(aEl); aEl.style.zIndex = ''; }
  if (A && B){ const [bx, by] = roamPos(B); xskPut(A, xskClamp(bx - 12, 10, 90), xskClamp(by + 1, 40, 99)); }
  run.hide.delete(r.a); run.ride = null;
}
// 市集：大聖誕樹前面（跟街上那一站點進去看到的同一張圖），白天或晚上
function xskMarket(run, night){
  const R = room.getBoundingClientRect(), H = 100 * R.height / (R.width || 1), wy = H * WALL;
  // 市集是白天（A）或晚上（B），跟現在幾點無關：整個畫面的天色（js/paper.js 的色票）一起換，演完 xskSky(run, null) 換回來
  xskSky(run, night);
  let sc;
  if (run.sc && run.sc.eve){ const L0 = xmLit; xmLit = () => true; try { sc = xmScene('xtree', stwC(), H, wy); } finally { xmLit = L0; } }
  else sc = xmScene('xtree', stwC(), H, wy);
  let bg = room.querySelector('.xsk-bg'); if (!bg){ bg = document.createElement('div'); bg.className = 'xsk-bg'; room.appendChild(bg); }
  bg.innerHTML = `<svg viewBox="0 0 100 ${H.toFixed(2)}" preserveAspectRatio="none" aria-hidden="true">${sc.bg}</svg>` + (typeof xmSnowFall === 'function' ? xmSnowFall(false, !!night) : '');
  room.querySelectorAll('.xsk-snowf').forEach(e => e.remove());   // 1203-96 下雪：後面那層在背景裡（娃娃後面），前面那層少少幾片在娃娃前面
  if (typeof xmSnowFall === 'function') room.insertAdjacentHTML('beforeend', xmSnowFall(true, !!night).replace('class="xm-snow', 'class="xsk-snowf xm-snow'));
  room.classList.add('xsk-mkt');
  if (run.sc && run.sc.eve) xskEvePrep(bg);
  const tb = (wy + (H - wy) * .42) / H * 100;   // 樹底在畫面的哪裡（%）
  run.mkt = {tb, night};
  run.box = {x0: 10, x1: 90, y0: roomV(Math.min(92, tb + 10)), y1: roomV(98)};
}
function xskSky(run, night){
  if (night === null){ if (!run.sky) return; isNight = run.sky[0]; skyPhase = run.sky[1]; run.sky = null;
    if (run.win){ run.win = 0; const w = $('#win'); if (w) try { w.innerHTML = winSVG(isNight()); } catch (e) {} } }
  else { if (!run.sky) run.sky = [isNight, skyPhase]; isNight = () => night; skyPhase = () => night ? 'night' : 'day'; }
  try { if (window.PAPER) PAPER.retone(); } catch (e) { console.info('[xskit]', e); }
}
// 市集的站位：預覽的 y（84～100）換成樹前面那一塊地上
const xskMktV = (run, py) => roomV(run.mkt.tb + 10 + xskClamp((py - 84) / 16, 0, 1) * (98 - run.mkt.tb - 10));
async function xskFade(run, night, ps){
  const bar = $('#skitBar'), blk = xskBlk();
  if (bar) bar.style.opacity = '0';
  blk.style.opacity = '1'; await skitSleep(1000);
  if (skitOn !== run) return;
  room.querySelectorAll('.say').forEach(e => e.remove());
  Object.values(run.act).forEach(it => { const st = RS[it.uid]; if (st){ clearTimeout(st.timer); st.busy = false; } });
  xskMarket(run, night);
  const placed = new Set();
  ps.forEach(s => { const [, d, x, y] = s.split(' '), it = xskAct(run, d); if (!it) return; xskPut(it, xskClamp(+x, 10, 90), xskMktV(run, +y)); placed.add(d); });
  run.cast.filter(d => !placed.has(d) && !run.hide.has(d)).forEach((d, i) => { const it = xskAct(run, d); xskPut(it, 20 + i * 17 % 60, xskMktV(run, 90 + i * 3 % 8)); });
  if (run.ride) xskPut(xskAct(run, run.ride.b), ...roamPos(xskAct(run, run.ride.b)).slice(0, 2));
  await skitSleep(450);
  blk.style.opacity = '0'; await skitSleep(900);
  if (bar) bar.style.opacity = '';
}
/* ---------- 平安夜：點燈、大家一起講、切回家裡 ---------- */
// 樹上的燈：畫成亮的，再一顆一顆調暗、記是哪一圈（最下面那條是第 0 圈）；樹頂的星星多一圈光（點完才看得到）
function xskEvePrep(bg){
  bg.classList.add('xsk-eve');
  const L = bg.querySelector('.xm-lights'); if (!L) return;
  L.classList.remove('blink');
  const n = L.querySelectorAll('path').length; let li = -1;
  [...L.children].forEach(e => {
    if (e.tagName === 'path'){ li++; return; }
    e.dataset.r = n - 1 - li;
    if (e.getAttribute('opacity')) e.classList.add('xg'); else { e.dataset.c = e.getAttribute('fill'); e.style.fill = ydMix(e.dataset.c, '#2a2438', .62); e.classList.add('xb'); }
  });
  const tree = bg.querySelector('.xm-tree'), star = tree && tree.lastElementChild;
  if (star && star.tagName === 'path'){
    const m = /M\s*([\d.]+)[ ,]([\d.]+)/.exec(star.getAttribute('d') || ''), bb = star.getBBox ? star.getBBox() : null;
    const cx = bb ? bb.x + bb.width / 2 : 50, cy = bb ? bb.y + bb.height * .55 : (m ? +m[2] : 9), r = bb ? bb.width * .5 : 3;
    star.insertAdjacentHTML('beforebegin', `<g class="xsk-sg"><circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(r * 2.4).toFixed(2)}" fill="#ffd75e" opacity=".3"/><circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(r * 1.5).toFixed(2)}" fill="#fff3b0" opacity=".45"/></g>`);
    star.dataset.f = star.getAttribute('fill'); star.dataset.s = star.getAttribute('stroke'); star.classList.add('xsk-st');
  }
}
async function xskLight(run){
  const bg = room.querySelector('.xsk-bg'), L = bg && bg.querySelector('.xm-lights'); if (!L) return;
  const n = L.querySelectorAll('path').length;
  for (let r = 0; r < n; r++){
    if (skitOn !== run) return;
    L.querySelectorAll(`[data-r="${r}"]`).forEach(e => { e.classList.add('on'); if (e.dataset.c) e.style.fill = ''; });
    await xskWait(run, REDUCE ? 0 : 750);
  }
  const g = bg.querySelector('.xsk-sg'), st = bg.querySelector('.xsk-st');
  if (g) g.classList.add('on');
  if (st){ st.setAttribute('fill', '#ffd75e'); st.setAttribute('stroke', '#d99a00'); }
  if (!REDUCE) L.classList.add('blink');
  await xskWait(run, 1300);
}
// 大家一起講：每隻頭上一個泡泡（say() 一次只留一個，這裡自己放）
function xskSayAll(run, text){
  room.querySelectorAll('.say').forEach(e => e.remove());
  run.cast.forEach(d => {
    const it = xskAct(run, d); if (!it) return;
    let o;
    if (run.tuck && d === run.tuck.a){
      const b = xskAct(run, run.tuck.b), bEl = xskEl(b), pic = bEl && bEl.querySelector('.duo-pic'), R = room.getBoundingClientRect(); if (!pic || !R.width) return;
      const c = DUO_TUCK[0], pr = pic.getBoundingClientRect(), fx = bEl.classList.contains('flipx') ? 1 - c.head[0] : c.head[0];
      const hx = (pr.left + pr.width * fx - R.left) / R.width * 100, top = (pr.top + pr.height * c.head[1] - R.top) / R.height * 100;
      o = {kind: 'doll', id: d, x: hx, y: xskClamp(roomV(top + sizeOf({kind: 'doll', id: d, x: hx, y: roamPos(b)[1], sit: null})[1]), 40, 99), sit: null};
    } else {
      if (run.hide.has(d)) return;
      const [x, y] = roamPos(it); o = {kind: 'doll', id: d, x, y, sit: null};
    }
    const h = sizeOf(o)[1], b = document.createElement('div'); b.className = 'say xsk-all'; b.textContent = text;
    b.style.left = xskClamp(o.x, 5, 95) + '%'; b.style.top = Math.max(6, roomY(o.y) - h - 2) + '%';
    room.appendChild(b);
    try { if (window.fontFix) fontFix(b); sayFit(b, o, h); } catch (e) {}
    setTimeout(() => b.classList.add('out'), 1250); setTimeout(() => b.remove(), 1600);
  });
}
// 切回家裡一下：市集的背景收起來、大家先不見（都在市集），窗戶的小燈亮著，小松樹一起閃；沒有小松樹就在窗邊畫一棵小的
async function xskHome(run){
  const bar = $('#skitBar'), blk = xskBlk(), bg = room.querySelector('.xsk-bg');
  if (bar) bar.style.opacity = '0';
  blk.style.opacity = '1'; await skitSleep(REDUCE ? 300 : 1000);
  if (skitOn !== run) return;
  room.querySelectorAll('.say').forEach(e => e.remove());
  const dolls = run.cast.map(d => xskEl(xskAct(run, d))).filter(Boolean);
  dolls.forEach(e => { e.style.visibility = 'hidden'; });
  if (bg) bg.style.display = 'none';
  room.classList.remove('xsk-mkt'); room.classList.add('xsk-home');
  const pines = items.filter(i => i.kind === 'furn' && i.id === 'pine').map(i => elFor(i)).filter(Boolean);
  pines.forEach(e => e.classList.add('cal-blink'));
  const win = $('#win');
  if (win && !pines.length){
    const svg = win.querySelector('svg'), dots = [[66, 40, '#ff5a5a'], [61.6, 45.6, '#ffd75e'], [70.4, 45, '#8fc6ff'], [64, 49.6, '#9be07a'], [69, 50.4, '#ff8fbf']];
    if (svg) svg.insertAdjacentHTML('beforeend', `<g class="xsk-pine"><rect x="64.6" y="51.6" width="2.8" height="3.4" fill="#7a5038"/><path d="M66 35.6l4.4 6.4h-2.2l4 5.8h-2.4l4.2 4.6H58l4.2-4.6h-2.4l4-5.8h-2.2z" fill="#3d9a2a" stroke="#2c6e1e" stroke-width=".5" stroke-linejoin="round"/>`
      + dots.map(([x, y, c], i) => `<circle class="xsk-pb" style="animation-delay:${-i * .4}s" cx="${x}" cy="${y}" r=".9" fill="${c}"/>`).join('') + `<path d="${xmStarD(66, 35.4, 1.5)}" fill="#ffd75e"/></g>`);
  }
  blk.style.opacity = '0'; await skitSleep(REDUCE ? 1800 : 3200);
  if (skitOn !== run) return;
  blk.style.opacity = '1'; await skitSleep(REDUCE ? 300 : 1000);
  room.querySelectorAll('.xsk-pine').forEach(e => e.remove());
  pines.forEach(e => e.classList.remove('cal-blink')); if (typeof calEveSync === 'function') try { calEveSync(); } catch (e) {}
  room.classList.remove('xsk-home');
  if (bg) bg.style.display = ''; room.classList.add('xsk-mkt');
  dolls.forEach(e => { e.style.visibility = ''; });
  await skitSleep(300);
  blk.style.opacity = '0'; await skitSleep(800);
  if (bar) bar.style.opacity = '';
}
function xskBlk(){
  let b = room.querySelector('.xsk-blk');
  if (!b){ b = document.createElement('div'); b.className = 'xsk-blk'; room.appendChild(b); void b.offsetWidth; }
  return b;
}
// 從門口跳進來：客廳從院子那扇門，其他房間從左邊
async function xskEnter(run){
  const ds = run.extra.filter(d => !run.hide.has(d)); if (!ds.length) return;
  const door = roomId === 'living' ? [86, 59] : [-6, 66];
  const spots = [[30, 70], [63, 66], [84, 76], [20, 88], [47, 81], [69, 92], [88, 87], [38, 96], [75, 71], [56, 94], [13, 75], [42, 66]];
  const jobs = [];
  for (const d of ds){
    if (skitOn !== run) return;
    const it = xskAct(run, d), el = elFor(it);
    const sp = spots.find(p => run.cast.every(o => { const x = xskAct(run, o); if (!x || x === it || (run.extra.includes(o) && !run.tgt[o])) return true; const q = run.tgt[o] || roamPos(x); return Math.abs(q[0] - p[0]) >= 10 || Math.abs(q[1] - p[1]) >= 6; })) || [50, 84];
    spots.splice(spots.indexOf(sp), 1); run.tgt[d] = sp;
    xskPut(it, door[0], door[1]); el.style.display = '';
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); setTimeout(() => el.classList.remove('pop'), 500);
    run.lock[d] = Date.now() + 5000;
    jobs.push(xskHop(run, it, sp[0], sp[1]));
    await xskWait(run, 260 + Math.random() * 520);   // 一隻接一隻，間隔不一樣
  }
  await Promise.all(jobs); await xskWait(run, 300);
}
// 自己動來動去（沒在講話、劇本沒叫牠動的）
function xskIdle(run){
  if (skitOn !== run) return;
  const now = Date.now(), b = run.box;
  if (!run.q && !REDUCE) run.cast.forEach(d => {
    const it = xskAct(run, d); if (!it || run.hide.has(d) || (run.lock[d] || 0) > now || d === run.talk) return;
    if (run.ride && d === run.ride.b && run.talk === run.ride.a) return;
    if (run.tuck && d === run.tuck.b && run.talk === run.tuck.a) return;
    const st = RS[it.uid]; if (st && st.busy) return;
    const [p, kind] = XSK_MOOD[d] || [.3, 'walk']; if (Math.random() > p * .5) return;
    const r = Math.random();
    if (kind === 'lazy'){ if (r < .4) roamIdle(it, 'yawn'); return; }
    if (kind === 'jump' && r < .55){ roamIdle(it, 'jump'); return; }
    if (kind !== 'slow' && r < .2){ roamIdle(it, kind === 'run' ? 'jump' : 'look'); return; }
    if (kind === 'slow' && r < .5){ roamIdle(it, 'look'); return; }
    const step = kind === 'run' ? 13 : kind === 'slow' ? 4 : kind === 'jump' ? 9 : 7;
    const [x, y] = roamPos(it), nx = xskClamp(x + (Math.random() * 2 - 1) * step, b.x0, b.x1), ny = xskClamp(y + (Math.random() * 2 - 1) * step * .45, b.y0, b.y1);
    const crowd = run.cast.some(o => { const q = xskAct(run, o); if (!q || q === it || run.hide.has(o)) return false; const [qx, qy] = roamPos(q); return Math.abs(qx - nx) < 7 && Math.abs(qy - ny) < 4; });
    if (crowd) return;
    run.lock[d] = now + 1200; xskHop(run, it, nx, ny);
  });
  run.idleT = setTimeout(() => xskIdle(run), 700 + Math.random() * 800);
}
async function xskRun(run, steps){
  for (let i = 0; i < steps.length; i++){
    const s = steps[i];
    if (run.skip || skitOn !== run) return;
    if (typeof s !== 'string'){
      let pick = s.auto;
      if (pick === undefined) pick = await new Promise(res => {
        const q = document.createElement('div'); q.className = 'skit-q';
        q.innerHTML = `<p></p>${s.o.map((o, k) => `<button class="btn ${k ? '' : 'y'}" data-o="${k}"></button>`).join('')}`;
        q.querySelector('p').textContent = s.q;
        q.querySelectorAll('button').forEach((b, k) => { b.textContent = s.o[k][0]; b.onclick = () => { q.remove(); res(k); }; });
        room.appendChild(q); run.q = q; run.res = res;
      });
      run.q = null;
      if (pick < 0 || run.skip || skitOn !== run) return;
      run.end = pick; run.endText = s.o[pick][2];
      await xskRun(run, s.o[pick][1]);
      continue;
    }
    const p = s.split(' '), t = p[0], who = p[1], arg = p.slice(2).join(' ');
    if (t === 'w'){ await xskWait(run, 900); continue; }
    if (t === 'n'){ skitCap(p.slice(1).join(' ')); await xskWait(run, 1500); continue; }
    if (t === 'enter'){ await xskEnter(run); continue; }
    if (t === 'fade'){
      const ps = []; while (typeof steps[i + 1] === 'string' && steps[i + 1].startsWith('p ')) ps.push(steps[++i]);
      if (!run.skip) await xskFade(run, who === 'night', ps);
      continue;
    }
    if (t === 'p'){ const it = xskAct(run, who); if (it && run.mkt) xskPut(it, xskClamp(+p[2], 10, 90), xskMktV(run, +p[3])); continue; }
    if (t === 'tuck'){ await xskTuck(run, who, p[2]); continue; }
    if (t === 'sky'){ xskSky(run, who === 'night'); const w = $('#win'); if (w){ try { w.innerHTML = winSVG(who === 'night'); run.win = 1; } catch (e) {} } continue; }
    if (t === 'all'){ xskSayAll(run, p.slice(1).join(' ')); await xskWait(run, 1500); continue; }
    if (t === 'light'){ await xskLight(run); continue; }
    if (t === 'home'){ if (!run.skip) await xskHome(run); continue; }
    if (t === 'r'){ await xskRide(run, who, p[2]); continue; }
    const it = xskAct(run, who); if (!it) continue;
    if (t === 's'){
      run.talk = who; const host = xskSay(run, who, arg);
      if (host && !REDUCE) host.classList.add('xsk-talk');
      await xskWait(run, 1250 + [...arg].length * 95);
      if (host) host.classList.remove('xsk-talk');
      run.talk = null; await xskWait(run, 120);
    } else if (t === 'a'){
      if (run.hide.has(who)) continue;
      run.lock[who] = Date.now() + 1200;
      if (!REDUCE) roamIdle(it, arg); await xskWait(run, 900);
    } else if (t === 'm'){
      if (run.hide.has(who)) continue;
      const [x, y] = xskTarget(run, who, arg); run.tgt[who] = [x, y]; run.lock[who] = Date.now() + 5000;
      await xskHop(run, it, x, y); run.lock[who] = Date.now() + 600; await xskWait(run, 200);
    }
  }
}
// 九隻都出場（還沒有的、出門的也來；不在這一間的從門口跳進來）
const xskCast = () => XSK_ORDER.slice();
async function xskPlay(sc, replay){
  if (skitOn || VISIT) return;
  const cast = xskCast(sc, replay); if (!cast.length) return;
  const here = new Map(); roamDolls().forEach(i => { if (!i.guest && !here.has(i.id)) here.set(i.id, i); });   // 同一種有兩隻（重複夾到的）就讓第一隻演，其他的 skitDupHide 先藏起來
  const run = skitOn = {sc, replay, skip: false, end: 0, endText: sc.end, xsk: 1, cast, act: {}, extra: [], hide: new Set(), lock: {}, tgt: {}, tuck: null, ride: null, mkt: null, talk: null,
    box: {x0: 10, x1: 90, y0: 58, y1: 96}};
  $('#sheet').hidden = true;
  room.querySelectorAll('.hide-chip').forEach(c => c.remove());
  if (typeof trayState !== 'undefined' && trayState === 'f') try { trayTo('c'); } catch (e) {}
  room.querySelectorAll('.skit-bang, .xsk-door').forEach(b => b.remove());
  screen.classList.add('skit-on');
  skitBar(sc.title);
  { const bar = $('#skitBar'), R = room.getBoundingClientRect();   // 自己亂動不要跑到上面那一條底下
    if (bar && R.height) run.box.y0 = Math.max(60, Math.min(80, roomV((bar.getBoundingClientRect().bottom - R.top) / R.height * 100 + 16))); }
  cast.forEach(d => {
    const it = here.get(d);
    if (it){ run.act[d] = it; const st = RS[it.uid]; if (st){ clearTimeout(st.timer); st.busy = false; } const el = elFor(it); if (el) el.classList.add('xsk-cast'); return; }
    const x = {kind: 'doll', id: d, x: 50, y: 80, uid: 'xsk-' + d, xsk: 1};
    run.act[d] = x; run.extra.push(d);
    const el = elFor(x); el.classList.add('xsk-cast', 'xsk-x'); el.style.display = 'none';
  });
  skitDupHide(run, cast, d => run.act[d]);
  try { await skitClear(run, cast.filter(d => here.has(d))); } catch (e) { console.info('[xskit]', e); }
  if (skitOn !== run) return;
  run.idleT = setTimeout(() => xskIdle(run), 900);
  await xskRun(run, xskSteps(sc));
  if (skitOn !== run) return;
  await xskWait(run, 700);
  // 演完：暗下來、大家回原位，再看要去市集還是留在房間
  const blk = xskBlk(), bar = $('#skitBar');
  if (bar) bar.style.opacity = '0';
  blk.style.opacity = '1'; await skitSleep(run.skip ? 450 : 1000);
  if (skitOn !== run) return;
  const keep = xskKeepOk(run);
  xskClean(run, keep);
  run.sc = Object.assign({}, sc, {cast: cast.filter(d => DOLL_N[d] > 0)});   // 好感、回家只算家裡真的有的
  const go = XSK_AFTER === 'market' && typeof streetOpen === 'function' && typeof xmState !== 'undefined' && xmState;
  if (go){ try { streetOpen('xtree', {jump: true}); if (typeof stwEnter === 'function') stwEnter('xtree'); } catch (e) { console.info('[xskit]', e); } }
  skitEnd(run);
  if (keep) xskKeepTuck(run, keep);
  blk.style.opacity = '0'; setTimeout(() => blk.remove(), 1000);
}
// 演完蛋黃哥要不要留在龍龍裡：兩隻都是這一間真的娃娃（不是借來演的）、duo.js 平常會塞的情況（娃娃會亂跑、沒有減少動態、不是在朋友家）
function xskKeepOk(run){
  const t = run.tuck; if (!t || typeof DUO_TUCK === 'undefined' || typeof duoT === 'undefined' || duoT) return null;
  if (!roamOn || REDUCE || VISIT || run.extra.includes(t.a) || run.extra.includes(t.b)) return null;
  const c = DUO_TUCK.find(x => x.a === t.a && x.b === t.b), a = xskAct(run, t.a), b = xskAct(run, t.b);
  if (!c || !a || !b || !items.includes(a) || !items.includes(b) || !(DOLL_N[t.a] > 0) || !(DOLL_N[t.b] > 0)) return null;
  return {c, a, b, side: t.side || 1};
}
// 交給 duo.js：跟平常塞好（duoSettle 之後）一樣的狀態；待多久從回到房間看得到的時候才開始算（duoStep 的 late）
function xskKeepTuck(run, k){
  if (duoT || !items.includes(k.a) || !items.includes(k.b)) return;
  const now = Date.now(), stay = rnd(k.c.stay[0], k.c.stay[1]) * 1000, aEl = xskEl(k.a), sa = roamSt(k.a);
  clearTimeout(sa.timer); sa.busy = true;
  if (aEl) aEl.style.display = 'none';
  duoT = {c: k.c, a: k.a, b: k.b, ph: 'on', t0: now, side: k.side, until: now + stay, late: stay, talk: now + rnd(16, 26) * 1000};
  duoCombo(xskEl(k.b), true);
  roamSt(k.b).next = now + rnd(5, 9) * 1000;
  run.tuck = null;
  duoLoop();
}
// 收乾淨：合體分開、背上的下來、假娃娃拿掉、市集的背景拿掉（真的娃娃由 skitEnd 送回家）
function xskClean(run, keep){
  clearTimeout(run.idleT);
  if (keep){   // 蛋黃哥留在龍龍裡：身體的樣子收回來，人先藏著，演完交給 duo.js
    const aEl = xskEl(keep.a), bd = aEl && aEl.querySelector('.body');
    if (bd){ bd.style.transition = ''; bd.style.rotate = bd.style.scale = bd.style.translate = bd.style.opacity = ''; }
  } else try { xskUntuck(run); } catch (e) { console.info('[xskit]', e); }
  try { xskUnride(run); } catch (e) { console.info('[xskit]', e); }
  run.extra.forEach(d => { const it = run.act[d], el = xskEl(it); if (el) el.remove(); if (it) delete RS[it.uid]; });
  room.querySelectorAll('.xsk-bg, .xsk-snowf').forEach(e => e.remove());
  room.querySelectorAll('.xsk-talk').forEach(e => e.classList.remove('xsk-talk'));
  room.querySelectorAll('.xsk-cast').forEach(e => e.classList.remove('xsk-cast'));
  room.classList.remove('xsk-mkt', 'xsk-home');
  room.querySelectorAll('.xsk-pine').forEach(e => e.remove());
  run.cast.forEach(d => { const e = xskEl(xskAct(run, d)); if (e) e.style.visibility = ''; });
  xskSky(run, null);
}
