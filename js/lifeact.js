/* 娃娃的生活小動作（1224）
   使用者 12/24：「讓不同角色依照個性、所在房間、附近家具、天氣、時間及其他娃娃的位置，選擇合適的活動」
   「建立或擴充家具互動點及角色行為設定，使娃娃可以自然使用家具」。
   原本娃娃自己動（js/roam.js）只有：亂走、找位子坐、去專屬家具、跟著別人、躲起來、原地小動作、自言自語，家具只是拿來坐。
   這裡在 roamAct 外面再包一層：輪到一隻娃娃做事時，有三成機會改做一件「生活小動作」——
   走到某件家具旁邊（或窗邊、門邊、另一隻娃娃旁邊），手上拿個東西、頭上冒個符號、說一句話，家具有的會跟著動（電視亮、爐子冒煙、望遠鏡閃）。
   - 做哪一件看 LIFE_ACTS：這一間要有那件家具、是不是晚上、有沒有下雨，還有每隻的喜好（who 的數字越大越常做）。
   - 晚上（19 點以後、還沒睡的）安靜的事變多（看星星、賞月、看書），跑步、惡作劇變少。
   - 同一件家具一次只有一隻在用；同一隻不會連做同一件事；做完隔一陣子才會再做下一件。
   - 只動畫面，不存檔、不給幣、不碰存檔裡娃娃的位置。被玩家拖走、換房間、演小劇場時，手上的東西和家具的效果都會收掉。
   - 動畫關閉（REDUCE）、去朋友家、來過夜的客人：不做。
   台詞全部自己寫的，照 docs/gpt 的個性；一句一行，文楷沒有的字不用。 */
Object.assign(SKFX_PROP, {
  can: ['<svg viewBox="0 0 34 26"><path d="M9 9h14v13a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z" fill="#7fb8c9"/><path d="M23 12l8-6" stroke="#7fb8c9" stroke-width="3" stroke-linecap="round"/><circle cx="31.500" cy="5.500" r="2.400" fill="#5f9bb0"/><path d="M9 12Q2 12 3 18q1 4 6 3" fill="none" stroke="#5f9bb0" stroke-width="2.400" stroke-linecap="round"/><path d="M12 13h8" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".7"/></svg>', 'hand'],
  book: ['<svg viewBox="0 0 32 24"><path d="M2 4q7-3 14 1v17q-7-4-14-1z" fill="#fffaf0"/><path d="M30 4q-7-3-14 1v17q7-4 14-1z" fill="#fffaf0"/><path d="M2 4q7-3 14 1q7-4 14-1v17q-7-3-14 1q-7-4-14-1z" fill="none" stroke="#ff8a66" stroke-width="2.200" stroke-linejoin="round"/><g stroke="#c9b6a0" stroke-width="1.400" stroke-linecap="round"><path d="M5.500 9q4-1 7 .500M5.500 13q4-1 7 .500M19.500 9.500q3-1.500 7-.500M19.500 13.500q3-1.500 7-.500"/></g></svg>', 'hand'],
  cookie: ['<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#e0a45c"/><path d="M12 2a10 10 0 0 1 9.500 7q-3 1-4-2-3 1-3-2.500-2 0-2.500-2.500z" fill="#fffaf0" opacity="0"/><g fill="#7a4a2a"><circle cx="8" cy="9" r="1.700"/><circle cx="14.500" cy="7.500" r="1.500"/><circle cx="15.500" cy="14.500" r="1.800"/><circle cx="9" cy="15.500" r="1.500"/><circle cx="12" cy="12" r="1.200"/></g></svg>', 'hand'],
  duster: ['<svg viewBox="0 0 34 28"><path d="M4 25L17 12" stroke="#8a5a45" stroke-width="3" stroke-linecap="round"/><path d="M15 14q-2-8 6-11 3 0 4 3 4-1 5 3 3 2 1 6-1 4-6 3-2 3-6 1-3-1-4-5z" fill="#ffd36e"/><path d="M19 8q2 3 1 7M24 7q0 4-2 7M28 11q-2 2-5 4" stroke="#e6a92a" stroke-width="1.500" fill="none" stroke-linecap="round"/></svg>', 'hand'],
  gift: ['<svg viewBox="0 0 26 26"><rect x="3" y="10" width="20" height="13" rx="2" fill="#ff8a66"/><rect x="2" y="7" width="22" height="5" rx="1.500" fill="#ffa98c"/><path d="M13 7v16" stroke="#fffaf0" stroke-width="3"/><path d="M13 7q-6-6-8-2 0 3 8 2zM13 7q6-6 8-2 0 3-8 2z" fill="#fffaf0"/></svg>', 'hand'],
});
/* 每一件：
   furn 這一間要有其中一件（走到它旁邊）；at:'win' 走到窗邊；at:'door' 走到門邊；pal:1 走到另一隻醒著的娃娃旁邊；都沒寫就在原地
   night:1 晚上才做｜day:1 白天才做｜rain:1 下雨才做｜dry:1 沒下雨才做｜loud:1 吵的事，晚上少做
   prop 手上拿的｜mark 到了頭上冒的｜fx 家具上的效果（js/combofx.js 的 steam、fire、tv、twinkle）｜hold 做幾秒
   who 哪幾隻會做、多常做｜L 每隻說的話（到了說一句） */
const LIFE_ACTS = [
  {id: 'water', furn: ['plant', 'flowerpot', 'potrack', 'coffeetree'], day: 1, prop: 'can', mark: 'spark', hold: 10, who: {sloth: 3, platy: 3},
    L: {sloth: ['喝水囉，慢慢長大喔。', '今天的葉子比昨天多一片耶。'], platy: ['水分你一點，我還有很多。', '你也喜歡水嗎？我也是。']}},
  {id: 'read', furn: ['shelf', 'tallshelf'], prop: 'book', hold: 13, quiet: 1, who: {snoopy: 3, piggy: 2, sloth: 1, nyanko: 1, platy: 1},
    L: {snoopy: ['這本的作者沒有我厲害。', '參考一下別人怎麼寫開頭。'], piggy: ['這本我早就看過了，再看一次。', '書上說存錢要趁早。'], sloth: ['這一頁我看三天了，好好看喔。'], nyanko: ['哼，有沒有寫點心的書。'], platy: ['這本有畫水裡的魚耶。']}},
  {id: 'tv', furn: ['tv'], fx: 'tv', mark: 'note', hold: 13, who: {egg: 3, dog: 2, moodeng: 2, dino: 2, nyanko: 1, sloth: 1},
    L: {egg: ['轉到哪台都好，我不想按。', '電視真好，躺著就能看。'], dog: ['汪！裡面那隻狗跑好快！', '電視裡的人可以出來玩嗎？'], moodeng: ['這個我也會！！看我！！'], dino: ['嘿嘿，恐龍片最好看了。'], nyanko: ['哼，演妖怪的都沒我像。'], sloth: ['這一集我好像看過，再看一次。']}},
  {id: 'star', furn: ['telescope'], night: 1, dry: 1, fx: 'twinkle', mark: 'spark', hold: 13, quiet: 1, who: {nyanko: 3, snoopy: 2, sloth: 2, dino: 1, platy: 1},
    L: {nyanko: ['今晚的月亮，還算圓。', '那顆星星長得像饅頭。'], snoopy: ['報告塔台，發現一顆新星星。'], sloth: ['星星好多喔，我慢慢數。'], dino: ['那顆是我先看到的！'], platy: ['星星會不會掉進池塘裡呀？']}},
  {id: 'coffee', furn: ['espresso', 'cafebar'], day: 1, prop: 'cocoa', fx: 'steam', hold: 11, who: {sloth: 3, snoopy: 2, piggy: 1},
    L: {sloth: ['我泡一杯，大家慢慢喝喔。', '咖啡好香喔，聞一下就飽了。'], snoopy: ['作家需要一杯咖啡。兩杯也行。'], piggy: ['自己泡，一杯省三枚幣。']}},
  {id: 'snack', furn: ['table', 'puddingtable', 'dinetable', 'stumptable', 'snackcab', 'cakecab'], prop: 'cookie', mark: 'heart', hold: 10, who: {nyanko: 4, dog: 2, moodeng: 2, egg: 1, dino: 1},
    L: {nyanko: ['這塊點心，本大爺先檢查。', '哼，只剩一塊，那就歸我。'], dog: ['汪！有餅乾的味道！', '我只吃一口！真的一口！'], moodeng: ['我的！！這塊是我的！！'], egg: ['可以餵我嗎。手好遠。'], dino: ['嘿嘿，偷吃一塊沒人知道。']}},
  {id: 'count', furn: ['podium', 'trunk', 'crate', 'capsulecab', 'traincab'], prop: 'coin', hold: 11, who: {piggy: 4},
    L: {piggy: ['一枚、兩枚，今天沒有少。', '這枚要存起來，那枚也是。', '帳要每天記，懂嗎。']}},
  {id: 'invent', furn: ['popcorn', 'espresso', 'fridge', 'stove'], mark: 'idea', hold: 11, who: {piggy: 2},
    L: {piggy: ['這台機器，我可以改得更好。', '等我研究完，你們就知道了。']}},
  {id: 'write', furn: ['studydesk'], prop: 'paper', hold: 13, quiet: 1, who: {snoopy: 3, piggy: 1},
    L: {snoopy: ['第二章，從晚餐開始寫。', '這一句改了七次，還是第一次的好。'], piggy: ['今天的帳，一筆都不能漏。']}},
  {id: 'tidy', wallOk: 1, furn: ['closet', 'sliprack', 'mittenrack', 'raincoatrack', 'capsulecab', 'traincab', 'shelf', 'tallshelf'], day: 1, prop: 'duster', mark: 'spark', hold: 10, who: {sloth: 3, platy: 1},
    L: {sloth: ['我幫大家擦一擦，慢慢擦喔。', '這裡整理好了，那邊明天再說。', '皮蛋的拖鞋又跑來這裡了耶。'], platy: ['我幫忙擦，這樣可以嗎？']}},
  {id: 'fridge', furn: ['fridge'], hold: 8, who: {nyanko: 3, dog: 2, moodeng: 2, egg: 1},
    L: {nyanko: ['冰箱裡有沒有饅頭。看一下而已。'], dog: ['汪！冰箱裡面好涼！'], moodeng: ['裡面有水嗎！！'], egg: ['冰箱打開，涼涼的，不錯。']}},
  {id: 'cook', furn: ['stove'], day: 1, prop: 'ladle', fx: 'steam', hold: 12, who: {sloth: 3},
    L: {sloth: ['今天煮湯，大家都有份喔。', '湯要慢慢滾才好喝耶。']}},
  {id: 'fish', furn: ['fishtank'], hold: 10, who: {nyanko: 3, platy: 3, dog: 2, dino: 1},
    L: {nyanko: ['哼，本大爺只是看看，不會吃。'], platy: ['你們好，我也住在水裡喔。'], dog: ['汪！牠們游好快！'], dino: ['嘿嘿，魚被我嚇到了。']}},
  {id: 'warm', furn: ['campfire', 'snowstove'], fx: 'fire', hold: 12, quiet: 1, who: {egg: 2, sloth: 2, nyanko: 2, dog: 1, platy: 1},
    L: {egg: ['這裡暖，我不走了。'], sloth: ['火好暖喔，烤一下手。'], nyanko: ['哼，這個位置歸我。'], dog: ['汪！好暖！尾巴也要烤！'], platy: ['暖暖的，嘴巴都軟了。']}},
  {id: 'nap', furn: ['rug', 'wafflerug', 'rainbowrug', 'pawrug', 'picnicmat', 'floorpad'], on: 1, mark: 'zzz', hold: 14, quiet: 1, who: {egg: 4},
    L: {egg: ['這塊地毯軟，躺一下。', '找到今天最好躺的地方了。']}},
  {id: 'rainwatch', at: 'win', rain: 1, mark: 'note', hold: 12, quiet: 1, who: {platy: 3, sloth: 2, snoopy: 2, egg: 1},
    L: {platy: ['下雨了，外面的池塘一定很開心。'], sloth: ['雨下得好慢喔，跟我一樣。'], snoopy: ['那是一個下雨的下午。很好的開頭。'], egg: ['下雨天，躺著最合理。']}},
  {id: 'moon', at: 'win', night: 1, dry: 1, hold: 12, quiet: 1, who: {nyanko: 3, sloth: 1, snoopy: 1},
    L: {nyanko: ['今晚的月色，配饅頭剛好。'], sloth: ['月亮今天也慢慢走耶。'], snoopy: ['王牌飛行員，今晚飛向月亮。']}},
  {id: 'run', at: 'lap', loud: 1, hold: 3, who: {dog: 3, moodeng: 2},
    L: {dog: ['汪！再一圈！', '跑步最棒了！'], moodeng: ['看我衝！！']}},
  {id: 'explore', at: 'door', loud: 1, mark: 'q', hold: 7, who: {dog: 2, dino: 2, snoopy: 1},
    L: {dog: ['這邊有沒聞過的味道！'], dino: ['門後面一定有秘密。'], snoopy: ['偵察兵回報，前方安全。']}},
  {id: 'prank', pal: 1, loud: 1, give: 'leaf', hold: 6, who: {dino: 2},
    L: {dino: ['嘿嘿，葉子送你。', '不要動，你頭上有東西。']}},
  {id: 'care', pal: 1, mark: 'heart', hold: 7, who: {sloth: 2},
    L: {sloth: ['你今天有喝水嗎？', '我幫你拍一拍，灰塵跑掉了。']}},
  {id: 'gift', prop: 'gift', hold: 8, who: {sloth: .6},
    L: {sloth: ['這個先包起來，還不能說喔。']}},
];
const LIFE_P = .3, LIFE_GAP = [28, 55];   // 輪到做事時有幾成改做生活小動作；同一隻做完隔幾秒才會再做
const lifeUse = {};   // 哪一件家具有人在用：家具 uid → 用到什麼時候
let lifeFxEls = [];
function lifeFxOff(uid){ lifeFxEls = lifeFxEls.filter(o => { if (uid == null || o.u === uid){ o.e.remove(); clearTimeout(o.t); return false; } return true; }); }
function lifeCands(it, st){
  const now = Date.now(), night = isNight(), rain = typeof skyWeather === 'function' && skyWeather() === 'rain', out = [];
  LIFE_ACTS.forEach(a => {
    let w = a.who[it.id]; if (!w || (!a.steps && !a.L[it.id])) return;
    if ((a.am && !lifeAm()) || (a.night && !night) || (a.day && night) || (a.rain && !rain) || (a.dry && rain)) return;
    if (night || (typeof lifeFocus !== 'undefined' && lifeFocus)) w *= a.loud ? .25 : a.quiet ? 1.8 : 1;   // 晚上、陪伴的時候：安靜的事多一點
    if (st.lifeLast === a.id) w *= .2;
    if (a.steps){ const p = lifePlan(it, a); if (p) out.push([w, a, null, null, p]); return; }
    let f = null, pal = null;
    if (a.furn){ const l = items.filter(o => o.kind === 'furn' && a.furn.includes(o.id) && !(lifeUse[o.uid] > now) && (a.on || a.wallOk || !FURN[o.id].wall)); if (!l.length) return; f = l[Math.floor(Math.random() * l.length)]; }
    if (a.pal){ const l = roamDolls().filter(o => o !== it && !o.guest && !asleep(o.id) && !(RS[o.uid] && RS[o.uid].busy)); if (!l.length) return; pal = l.length > 1 && typeof palPick === 'function' ? palPick(it, l) : l[Math.floor(Math.random() * l.length)]; }
    out.push([w, a, f, pal]);
  });
  return out;
}
function lifeTry(it, st, canMove){
  if (!canMove || REDUCE || it.guest || (typeof VISIT !== 'undefined' && VISIT) || window.PIC_LOCK) return false;
  if ((typeof skitOn !== 'undefined' && skitOn) || (typeof cbRun !== 'undefined' && cbRun) || (typeof duoT !== 'undefined' && duoT && (it === duoT.a || it === duoT.b))) return false;
  if (typeof roamOwnStay === 'function' && roamOwnStay(it, st)) return false;
  const now = Date.now();
  if (now < (st.lifeNext || 0) || Math.random() > LIFE_P) return false;
  const c = lifeCands(it, st); if (!c.length) return false;
  let r = Math.random() * c.reduce((s, x) => s + x[0], 0), pick = c[0];
  for (const x of c){ r -= x[0]; if (r <= 0){ pick = x; break; } }
  const [, a, f, pal, plan] = pick, hold = (a.hold || 10) * 1000;
  if (plan) return lifeChain(it, st, a, plan);
  st.lifeLast = a.id; st.lifeNext = now + hold + rnd(LIFE_GAP[0], LIFE_GAP[1]) * 1000; st.lastAct = 'life'; st.trips++;
  if (f) lifeUse[f.uid] = now + hold + 6000;
  const arrive = () => lifeArrive(it, st, a, f, pal, hold);
  const [x, y] = roamPos(it);
  let to = null;
  if (f && !a.on && FURN[f.id].wall) to = [Math.max(12, Math.min(88, f.x + rnd(-3, 3))), rnd(61, 65)];   // 掛在牆上的：站到它下面
  else if (f) to = a.on ? [Math.max(12, Math.min(88, f.x + rnd(-3, 3))), Math.max(60, Math.min(94, f.y - 2))] : cbSpot(it, f, x < f.x ? -1 : 1);
  else if (pal){ const [px, py] = roamPos(pal); to = [Math.max(10, Math.min(90, px + (x < px ? -10 : 10))), Math.max(60, Math.min(94, py + 1))]; }
  else if (a.at === 'win') to = [rnd(40, 60), rnd(60, 64)];
  else if (a.at === 'door') to = [Math.random() < .5 ? 9 : 91, rnd(74, 84)];
  else if (a.at === 'lap'){   // 跑一圈：左邊、右邊、回原地，中間不停
    const y2 = Math.max(70, Math.min(92, y)), ends = x < 50 ? [14, 86] : [86, 14];
    roamHopTo(it, ends[0], y2, () => { if (RS[it.uid] !== st || roamPaused()) return; roamHopTo(it, ends[1], y2, () => { if (RS[it.uid] !== st) return; arrive(); }); });
    st.next = Math.max(st.next, now + 9000); return true;
  }
  st.next = Math.max(st.next, now + hold + 5000);
  if (!to){ arrive(); return true; }
  roamFree = !!f; try { roamHopTo(it, to[0], to[1], arrive); } finally { roamFree = false; }
  return true;
}
function lifeArrive(it, st, a, f, pal, hold){
  if (RS[it.uid] !== st || !roamHas(it) || (f && !items.includes(f))) return;
  if ((typeof skitOn !== 'undefined' && skitOn) || (typeof cbRun !== 'undefined' && cbRun)) return;   // 走過去的路上開演了：不做了
  const el = elFor(it); if (!el) return;
  const lines = (a.L && a.L[it.id]) || [], s = lines[Math.floor(Math.random() * lines.length)];
  st.next = Math.max(st.next, Date.now() + hold); st.life = a.id; st.lifeW = [pal, a];
  if (a.prop) skfxProp(it.id, a.prop);
  if (a.give && pal && roamHas(pal)) skfxProp(pal.id, a.give);
  if (a.mark) skfxMark(it.id, a.mark);
  if (a.id === 'care' && pal && roamHas(pal)){ setTimeout(() => { if (roamHas(pal)) skfxMark(pal.id, 'heart'); }, 900); if (typeof palBump === 'function') try { palBump(it.id, pal.id, 1); } catch (e) {} }
  if (a.fx && f && typeof cbFx === 'function'){ try { const e = cbFx(f, a.fx); e.classList.add('lf-fx'); const o = {e, u: it.uid}; o.t = setTimeout(() => lifeFxOff(it.uid), hold); lifeFxEls.push(o); } catch (e) {} }
  if (a.fu && f){ const fe = elFor(f); if (fe){ fe.classList.add('lf-u-' + a.fu); st.lifeFu = fe; } }
  if (s) roamSay(it, s);
  // 說完話轉過去看著那件家具
  if (f && !a.on && !a.sit && typeof spinFace === 'function' && typeof spinHost === 'function') setTimeout(() => { if (RS[it.uid] === st && st.life === a.id && !st.busy) try { spinFace(spinHost(it), it.id, f.x - roamPos(it)[0], 0, {soft: true}); } catch (e) {} }, 1700);
  el.classList.add('lf-busy', 'lf-' + a.id);
  // 做到一半再動一下，不會整段站著不動
  const mid = setTimeout(() => { if (RS[it.uid] === st && st.life === a.id && !roamPaused() && a.mark && a.mark !== 'zzz') skfxMark(it.id, a.mark); }, hold * .55);
  st.lifeT = setTimeout(() => { clearTimeout(mid); const ch = st.chain; if (!ch){ lifeEnd(it, st, pal, a); return; } lifeOff(it, st, pal, a); chainNext(it, st, ch); }, hold);
}
// 開演、組合表演要用到這一隻：正在做的事先收掉（手上的東西、家具上的效果）
function lifeStop(it){ const st = it && RS[it.uid]; if (st && (st.life || st.chain)) lifeEnd(it, st); }
function lifeEnd(it, st, pal, a){
  if (st.trio && typeof plEnd === 'function') plEnd(st.trio);   // 幾隻一起的（js/pallife.js）：整組一起收
  const ch = st.chain; st.chain = null;
  if (ch){ clearTimeout(ch.wd); ch.plan.forEach(p => { if (p.f) delete lifeUse[p.f.uid]; }); if (st.rest === ch.rest) st.rest = Date.now(); }
  lifeOff(it, st, pal, a);
}
// 只收畫面上的：手上的東西、家具的效果
function lifeOff(it, st, pal, a){
  if (!a && st.lifeW) [pal, a] = st.lifeW;
  st.lifeW = null;
  if (st.lifeFu){ [...st.lifeFu.classList].forEach(c => { if (c.startsWith('lf-u-')) st.lifeFu.classList.remove(c); }); st.lifeFu = null; }
  clearTimeout(st.lifeT); st.life = null;
  const el = elFor(it);
  if (el){ el.querySelectorAll('.skfx-prop').forEach(e => e.remove()); [...el.classList].forEach(c => { if (c.startsWith('lf-')) el.classList.remove(c); }); }
  if (a && a.give && pal){ const pe = elFor(pal); if (pe) pe.querySelectorAll('.skfx-prop.' + a.give).forEach(e => e.remove()); }
  lifeFxOff(it.uid);
}
/* ---------- 一步接一步（內容在 js/lifechain.js） ----------
   st.chain = {a 哪一件事, plan 每一步和挑好的家具, i 第幾步, rest 讓別隻先別來找的時間, wait 等了幾次, wd 看門的計時}。
   一步做完（lifeArrive 的計時到）才走下一步；任何一個地方收掉都走 lifeEnd，它把 chain 清掉，後面的計時醒來看到不是自己的就停。 */
const lifeAm = () => { const h = new Date().getHours(); return h >= WAKE_AT && h < 10; };
const lifeBlock = it => REDUCE || (typeof VISIT !== 'undefined' && VISIT) || window.PIC_LOCK || (typeof skitOn !== 'undefined' && skitOn) || (typeof cbRun !== 'undefined' && cbRun)
  || (typeof duoT !== 'undefined' && duoT && (it === duoT.a || it === duoT.b)) || (typeof asleep === 'function' && asleep(it.id));
const lifePals = it => roamDolls().filter(o => o !== it && !o.guest && !asleep(o.id) && !(RS[o.uid] && (RS[o.uid].busy || RS[o.uid].life || RS[o.uid].chain || RS[o.uid].morn || roamOwnStay(o, RS[o.uid]))));
// 每一步先挑好家具；少了一定要有的就回 null，這件事這次不做
function lifePlan(it, a){
  const now = Date.now(), out = [], used = new Set(), one = l => l[Math.floor(Math.random() * l.length)];
  for (const s of a.steps){
    let f = null, k = 0;
    if (s.call && !lifePals(it).length) return null;
    if (s.same) f = out.length ? out[out.length - 1].f : null;
    else if (s.furn || s.any){
      const fit = o => (s.any ? !LIFE_NOSIT.includes(o.id) && (!FURN[o.id].own || FURN[o.id].own === it.id) : s.furn.includes(o.id)) && !(lifeUse[o.uid] > now) && !used.has(o.uid);
      const l = s.sit ? roamSeats(it, fit) : items.filter(o => o.kind === 'furn' && FURN[o.id] && fit(o) && (s.on || s.wallOk || !FURN[o.id].wall)).map(o => [o, 0]);
      if (l.length) [f, k] = one(l); else if (s.opt) continue; else if (!s.here) return null;
    }
    if (f) used.add(f.uid);
    out.push({s, f, k});
  }
  return out.length ? out : null;
}
function lifeChain(it, st, a, plan){
  const now = Date.now(), ch = st.chain = {a, plan, i: -1, rest: 0, wait: 0, wd: 0};
  st.lifeLast = a.id; st.lifeNext = now + rnd(LIFE_GAP[0], LIFE_GAP[1]) * 1000; st.lastAct = 'life'; st.trips++;   // 中途被打斷也隔一陣子再做
  plan.forEach(p => { if (p.f) lifeUse[p.f.uid] = now + 150000; });
  chainNext(it, st, ch); return true;
}
// 這段時間不找牠做別的（roamTick 看 next，js/roam2.js 挑朋友看 rest）
function chainHold(st, ch, ms){ const end = Date.now() + ms; st.next = Math.max(st.next, end); ch.rest = st.rest = Math.max(st.rest, end); }
function chainNext(it, st, ch){
  const mine = () => RS[it.uid] === st && st.chain === ch;
  if (!mine()) return;
  clearTimeout(ch.wd);
  if (!roamHas(it) || lifeBlock(it)){ lifeEnd(it, st); return; }
  // 開著面板、正在拖東西、剛好被挪開：等一下再接；等太久就算了
  if (roamPaused() || st.busy){ if (++ch.wait > 25){ lifeEnd(it, st); return; } chainHold(st, ch, 3000); st.lifeT = setTimeout(() => chainNext(it, st, ch), 1500); return; }
  const p = ch.plan[++ch.i]; ch.wait = 0;
  if (!p){ st.lifeNext = Date.now() + rnd(LIFE_GAP[0], LIFE_GAP[1]) * 1000; lifeEnd(it, st); return; }
  const {s, f, k} = p, hold = (s.hold || 8) * 1000;
  if (f && !items.includes(f)){ lifeEnd(it, st); return; }   // 家具剛被收走
  if (s.out){ st.lifeNext = Date.now() + rnd(LIFE_GAP[0], LIFE_GAP[1]) * 1000; lifeEnd(it, st); roamVisit(it); return; }
  chainHold(st, ch, hold + 9000);
  let done = false;
  const arrive = () => {
    if (!mine()) return; done = true;
    if (lifeBlock(it) || (f && !items.includes(f))){ lifeEnd(it, st); return; }   // 走過來的路上家具被收走：不要替它再畫一次
    chainHold(st, ch, hold + 1500);
    lifeArrive(it, st, Object.assign({}, s, {id: ch.a.id}), f, null, hold);
    if (st.life !== ch.a.id){ lifeEnd(it, st); return; }
    if (s.idle) roamIdle(it, s.idle);
    if (s.call) chainCall(it, st, ch, hold);
  };
  // 走到一半被打斷（重畫、被挪走）就不會到：過了時間還沒到就收掉
  const look = n => { ch.wd = setTimeout(() => { if (!mine() || done) return; if (st.busy && n < 3) look(n + 1); else lifeEnd(it, st); }, n ? 5000 : 12000); };
  look(0);
  if (s.carry) skfxProp(it.id, s.carry);
  const go = (x, y) => { roamFree = !!f; try { roamHopTo(it, x, y, arrive); } finally { roamFree = false; } };
  if (f && s.sit){
    const [x, y] = seatPos(f, k); roamFree = true;
    try { roamHopTo(it, x, Math.max(56, Math.min(95, y)), () => { if (!mine()) return; if (!items.includes(f) || roamSeatTaken(f, k, it.uid)){ lifeEnd(it, st); return; } st.x = null; st.y = null; st.sit = f.uid; st.seat = k; roamApply(it, elFor(it)); arrive(); }); } finally { roamFree = false; }
  }
  else if (f && FURN[f.id].floor) go(Math.max(12, Math.min(88, f.x + rnd(-3, 3))), Math.max(60, Math.min(94, f.y - 2)));
  else if (f && FURN[f.id].wall) go(Math.max(12, Math.min(88, f.x + rnd(-3, 3))), rnd(61, 65));
  else if (f) go(...cbSpot(it, f, s.side || (roamPos(it)[0] < f.x ? -1 : 1)));
  else if (s.at === 'win') go(rnd(42, 52), rnd(60, 64));
  else arrive();
}
// 叫一隻過來站旁邊，走到了回一句；中間誰先走開都沒關係
function chainCall(it, st, ch, hold){
  const l = lifePals(it); if (!l.length) return;
  const o = typeof palPick === 'function' ? palPick(it, l) : l[Math.floor(Math.random() * l.length)], os = roamSt(o), [x, y] = roamPos(it);
  os.next = Math.max(os.next, Date.now() + hold + 4000);
  setTimeout(() => {
    if (st.chain !== ch || RS[o.uid] !== os || os.busy || roamPaused() || lifeBlock(o) || !roamHas(o)) return;
    roamHopTo(o, x > 60 ? x - 12 : x + 12, Math.max(60, Math.min(94, y + 1)), () => {
      if (RS[o.uid] !== os || roamPaused() || lifeBlock(o)) return;
      const c = LIFE_COME[o.id]; if (c) roamSay(o, c[Math.floor(Math.random() * c.length)]);
      if (typeof palBump === 'function') try { palBump(it.id, o.id, 1); } catch (e) {}
    });
  }, 1800);
}
{
  const prev = roamAct;
  roamAct = function(it, st, canMove){ try { if (lifeTry(it, st, canMove)) return; } catch (e) { console.info('[lifeact]', e); } return prev(it, st, canMove); };
  // 被玩家抓起來：手上的東西放下
  if (typeof roamDropped !== 'undefined' && Array.isArray(roamDropped)) roamDropped.push(it => lifeStop(it));
  // 換房間、重畫這一間：家具上的效果收掉（娃娃身上的會跟著元素一起不見）
  const prevLoad = load;
  load = function(){ lifeFxOff(); Object.keys(lifeUse).forEach(k => delete lifeUse[k]); return prevLoad.apply(this, arguments); };
}
