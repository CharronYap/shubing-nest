/* 陪伴的情境（2026-12-25，P2 第二項）：看書、畫畫、午睡、喝茶。
   使用者的改善計畫：「陪伴情境：看書、畫畫、午睡、喝茶」；12/24：「不要將專注功能設計成有壓力的打卡或排名制度」。
   陪伴（js/life.js 的 lifeFocus）原本只有時間，現在可以先挑一件事，再按時間：
   - 這一間醒著的娃娃最多 CO_N 隻找位子坐下（沒有位子就在原地），跟你做一樣的事；做一段、停一下、再做。
   - 每隻這一次只在第一輪說一句話，之後安靜。其他隻照過自己的日子，吵的事少做（原本就有）。
   - 午睡：房間暗一點，娃娃閉起來冒 z，三隻的聚會先不開。
   - 機制用連續動作（js/lifeact.js 的 lifeChain）：點、拖、換房間、開演都從原本的地方收掉。做完會留下東西（js/trace.js）。
   - 時間到或按結束：正在做的先收掉，再由一隻說一句。
   選了哪一種只記在這台裝置（localStorage），不進存檔；不記次數、不給幣。隨意＝原本的陪伴。 */
Object.assign(SKFX_PROP, {
  sketch: ['<svg viewBox="0 0 34 28"><path d="M3 5l22-3 3 20-22 3z" fill="#fffaf0"/><path d="M3 5l22-3 .700 4.500-22 3z" fill="#7fb8c9"/><path d="M8 19q3-7 6-4t6-5" fill="none" stroke="#ff8a66" stroke-width="2" stroke-linecap="round"/><path d="M21 16l9-9 2.600 2.600-9 9-3.600 1z" fill="#ffd34d"/></svg>', 'hand'],
});
const CO_KEY = 'shubingNest.focusSc', CO_N = 3, CO_REST = [7, 16];   // 做完一輪停幾秒
/* t 名字｜go 開始時上面那行字｜end 時間到那行字｜prop 手上拿的｜hold 一輪幾秒｜L 第一輪說的 */
const CO = {
  read: {t: '看書', go: '一起看書', end: '看到這裡。起來動一動，看看遠的地方', prop: 'book', hold: 46, L: {
    sloth: '你看你的，我看我的，慢慢來喔。', egg: '我看封面就好。看完了。', dog: '我會安靜！翻頁也小小聲！', moodeng: '我在看書！！很認真！！', nyanko: '本大爺要看書，不要吵。',
    dino: '嘿嘿，我先翻到最後一頁。', snoopy: '安靜的房間，適合讀一章。', piggy: '看完一本，就賺到一本。', platy: '我坐這裡看，不會吵到你。'}},
  draw: {t: '畫畫', go: '一起畫畫', end: '先畫到這裡。手也休息一下', prop: 'sketch', hold: 42, L: {
    sloth: '我畫一片葉子，畫一個下午喔。', egg: '畫一個圓，就是我了。', dog: '我要畫你！你先不要動！', moodeng: '畫好大一張！！塗滿！！', nyanko: '哼，本大爺的畫不隨便給看。',
    dino: '嘿嘿，猜猜看我在畫誰。', snoopy: '今天幫小說畫一張插圖。', piggy: '顏料省著用，畫小一點。', platy: '我想畫水，要用哪一種藍呢？'}},
  nap: {t: '午睡', go: '一起午睡', end: '睡飽了嗎？慢慢起來，喝口水', nap: 1, L: {
    sloth: '眼睛閉起來，慢慢呼吸喔。', egg: '終於等到這個了。', dog: '我睡這邊，可以陪你！', moodeng: '我才不累……呼……', nyanko: '午睡時間，誰都不准叫我。',
    dino: '我先假裝睡著喔。', snoopy: '夢裡見，記得帶筆。', piggy: '睡覺不用錢，多睡一點。', platy: '你先睡，我等一下就睡著了。'}},
  tea: {t: '喝茶', go: '一起喝茶', end: '茶喝完了。起來走一走', prop: 'tea', mark: 'heart', hold: 34, L: {
    sloth: '茶泡好了，等涼一點再喝喔。', egg: '杯子好暖，抱著就好。', dog: '我用聞的！好香！', moodeng: '我要大杯的！！', nyanko: '配一塊點心，本大爺就坐著。',
    dino: '嘿嘿，我吹一口，是火喔。', snoopy: '一杯茶，一個安靜的下午。', piggy: '自己泡的茶，最划算。', platy: '熱熱的，我陪你慢慢喝。'}},
};
// 午睡、喝茶結束時說的（看書、畫畫用原本 LIFE_FOCUS_END 那一組）
const CO_END = {sloth: '休息夠了嗎，慢慢起來喔。', egg: '這麼快。再五分鐘好了。', dog: '汪！有精神了！去玩！', moodeng: '充好電了！！出發！！', nyanko: '哼，休息得還不錯。', dino: '嘿嘿，你剛剛在發呆。', snoopy: '中場休息結束，下一章。', piggy: '休息也是本錢，記得。', platy: '剛剛好安靜，我很喜歡。'};
let coSel = '';
try { const v = localStorage.getItem(CO_KEY); if (CO[v]) coSel = v; } catch (e) {}
const coNow = () => (typeof lifeFocus !== 'undefined' && lifeFocus && CO[lifeFocus.sc]) || null;
const coDoing = it => { const s = RS[it.uid]; return !!s && typeof s.life === 'string' && s.life.startsWith('co-') || !!(s && s.chain && String(s.chain.a.id).startsWith('co-')); };
const coBusy = () => roamDolls().filter(coDoing);
const coFree = (it, st) => !it.guest && !st.busy && !st.life && !st.chain && !st.trio && !st.morn && !lifeBlock(it) && CO.read.L[it.id] && Date.now() >= (st.coNext || 0);
/* ---------- 小卡上挑情境 ---------- */
function coChips(){ return `<span class="md-sc" role="radiogroup" aria-label="一起做什麼">${[['', '隨意'], ...Object.entries(CO).map(([k, c]) => [k, c.t])].map(([k, t]) => `<button type="button" role="radio" data-sc="${k}" aria-checked="${k === coSel}" class="${k === coSel ? 'on' : ''}">${t}</button>`).join('')}</span>`; }
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.md-sc [data-sc]'); if (!b) return;
  coSel = CO[b.dataset.sc] ? b.dataset.sc : ''; try { localStorage.setItem(CO_KEY, coSel); } catch (x) {}
  b.parentNode.querySelectorAll('[data-sc]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
});
/* ---------- 娃娃跟著做 ---------- */
// 這一輪的步驟：午睡分幾段，中間冒 z；其他一段到底。第一輪才說話
function coAct(it){
  const k = lifeFocus.sc, c = CO[k], first = !lifeFocus.said[it.id], L = first ? {[it.id]: [c.L[it.id]]} : {}, seat = {any: 1, sit: 1, here: 1, L};
  lifeFocus.said[it.id] = 1;
  return {id: 'co-' + k, quiet: 1, L: {}, who: {}, steps: c.nap ? [{...seat, mark: 'zzz', hold: 24}, {mark: 'zzz', hold: 26, L: {}}, {mark: 'zzz', hold: 26, L: {}}] : [{...seat, carry: c.prop, prop: c.prop, mark: c.mark, hold: c.hold + Math.random() * 12}]};
}
function coGo(it){
  const st = roamSt(it), a = coAct(it), plan = lifePlan(it, a); if (!plan) return false;
  // 已經坐著的就在原位做，不要特地換位子
  if (roamPos(it)[2]){ plan[0].f = null; plan[0].s = {...plan[0].s, any: 0, sit: 0}; }
  lifeChain(it, st, a, plan); return true;
}
// 不會動的時候（減少動態效果、關掉「讓娃娃自己玩」）：不走過去，在原地拿著就好
const coStill = () => REDUCE || !roamOn;
function coKick(){
  const c = coNow(); if (!c || document.hidden || page !== 'room') return 0;
  const l = roamDolls().filter(it => coFree(it, roamSt(it))).sort(() => Math.random() - .5).slice(0, Math.max(0, CO_N - coBusy().length));
  if (REDUCE || !roamOn){ if (c.prop) roamDolls().filter(i => !i.guest && !asleep(i.id)).slice(0, CO_N).forEach(it => skfxProp(it.id, c.prop)); return 0; }
  const f = lifeFocus; l.forEach((it, i) => setTimeout(() => { if (lifeFocus === f && coNow() === c && !roamPaused() && roamHas(it) && coFree(it, roamSt(it)) && coBusy().length < CO_N) try { coGo(it); } catch (e) { console.info('[company]', e); } }, 500 + i * 1500));
  return l.length;
}
// 收掉：手上的東西、睡著的樣子
function coOff(){
  room.classList.remove('co-nap');
  coBusy().forEach(it => lifeStop(it)); roamDolls().forEach(it => { if (RS[it.uid]) RS[it.uid].coNext = 0; });
  if (coStill()) skfxPropsOff();
  paintSleep();
}
{
  // 輪到一隻娃娃做事：有情境、人還不夠的時候，多半跟著做
  const prevT = lifeTry;
  lifeTry = function(it, st, canMove){
    const c = coNow();
    if (c && canMove && !coStill() && coFree(it, st) && !roamOwnStay(it, st) && coBusy().length < CO_N && Math.random() < .8 && coGo(it)) return true;
    return prevT.apply(this, arguments);
  };
  // 做完一輪：停一下再來，不要馬上接；不用等平常那麼久
  const prevE = lifeEnd;
  lifeEnd = function(it, st){
    const was = !!st && ((st.chain && String(st.chain.a.id).startsWith('co-')) || String(st.life || '').startsWith('co-'));
    const r = prevE.apply(this, arguments);
    if (was){ st.coNext = Date.now() + rnd(CO_REST[0], CO_REST[1]) * 1000; st.lifeNext = Math.max(st.lifeNext || 0, st.coNext); if (st.next > st.coNext) st.next = st.coNext; paintSleep(); }
    return r;
  };
  // 午睡的那幾隻看起來是睡著的；點一下會醒（lifeStop），再停一下才又睡
  const prevP = paintSleep;
  paintSleep = function(){
    prevP.apply(this, arguments);
    if (coNow() && coNow().nap) roamDolls().forEach(it => { const s = RS[it.uid]; if (s && s.life === 'co-nap'){ const el = elFor(it); if (el) el.classList.add('sleep'); } });
  };
  const prevA = lifeArrive;
  lifeArrive = function(it, st, a){ const r = prevA.apply(this, arguments); if (a.id === 'co-nap') paintSleep(); return r; };
  // 午睡時不開三隻的聚會
  const prevTr = trioTry;
  trioTry = function(){ const c = coNow(); return c && c.nap ? false : prevTr.apply(this, arguments); };
  // 換到別間、重畫：那一間的娃娃接著陪
  const prevL = load;
  load = function(){ const r = prevL.apply(this, arguments); if (coNow()) setTimeout(coKick, 1600); return r; };
}
/* ---------- 開始、結束（js/life.js 的 lifeFocusStart、lifeFocusOff、時間到） ---------- */
function coStart(min){
  const c = coNow(); if (!c) return false;
  if (c.nap) room.classList.add('co-nap');
  const up = roamDolls().some(i => !i.guest && !asleep(i.id));
  toast(up ? c.go + (min ? `，${min} 分鐘` : '，想結束再按「結束」') : '大家都睡了，安靜陪著你');
  coKick(); return true;
}
