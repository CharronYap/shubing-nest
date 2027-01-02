/* ================= 出門冒險的入口（2026-12-05；2026-12-26 整個換成「夢獸」，企劃 docs/夢獸企劃_1227.md） =================
   小窩一打開只載這個小檔：出門地圖點「冒險小路」（js/outmap.js 叫 advGo），點了才去抓 css/mon.css、js/mon/ 那一疊和兩個小字型（合起來約 680 KB），抓過一次就不用再抓。
   夢獸自己是一個地方（window.MON，全部的東西都掛在上面），小窩這邊不多別的按鈕；存檔在 S.album.mon（js/mon/main.js）。去朋友家（VISIT）的時候不開。
   街上的店門口會站抓到的夢獸（js/stwlife.js），那邊只要圖，用 advPics() 抓前面五個檔就好（約 60 KB）。
   以前那一套冒險（js/adv.js、advdata.js、advface.js、advmud.js、advfx.js、css/adv.css）還留著，已經不載了；它的存檔 S.album.adv 也不動。 */
// 捕夢球
const ADV_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a9 9 0 0 1 9 8.300c-3 1.200-5.600 1.700-6.200 1.700a3 3 0 0 0-5.600 0c-.6 0-3.200-.5-6.200-1.700A9 9 0 0 1 12 3z"/><path d="M3.100 13.300c2.400.8 4.600 1.300 6 1.400a3 3 0 0 0 5.800 0c1.400-.1 3.600-.6 6-1.400a9 9 0 0 1-17.800 0z" opacity=".5"/><circle cx="12" cy="13.900" r="1.700"/><circle cx="8.600" cy="7.500" r="1.200" fill="#fff" opacity=".85"/></svg>';
// 載入的順序：後面的會用到前面的（data 資料 → dex 圖鑑 → core 算數值 → 戰鬥 → 圖 → 畫面 → 地圖 → 劇情 → 聲音 → 對戰畫面、選單）
const ADV_JS = ['data', 'dex', 'core', 'battle', 'duo', 'pics', 'art', 'obj', 'icons', 'people', 'tiles', 'ui', 'world', 'main', 'extra', 'map1', 'map2', 'map3', 'map4', 'map5', 'map6', 'map7', 'story', 'story2', 'story3', 'story4', 'story5', 'story6', 'story7', 'pins', 'picnic', 'tape', 'roam', 'dig', 'story8', 'sound', 'songs', 'scene', 'fight', 'menu'];
const ADV_PIC_JS = ['data', 'dex', 'core', 'pics', 'art'];   // 只畫夢獸的圖要的
const ADV_IN = {};   // 檔名 → 抓好的 Promise
const advV = () => '?v=' + (typeof NEST_V !== 'undefined' ? NEST_V : '');
// 一起抓、照順序跑（async=false）。中間有一個沒抓到：從那個開始的都不算，下次再抓一次
function advJs(names){
  const todo = names.filter(n => !ADV_IN[n]);
  todo.forEach(n => {
    ADV_IN[n] = new Promise((res, rej) => {
      const s = document.createElement('script'); s.async = false; s.src = 'js/mon/' + n + '.js' + advV();
      s.onload = () => res(); s.onerror = () => { s.remove(); rej(new Error(n)); }; document.body.appendChild(s);
    });
  });
  return Promise.all(names.map(n => ADV_IN[n].then(() => 1, () => 0))).then(ok => {
    const i = ok.indexOf(0); if (i < 0) return;
    names.slice(i).forEach(n => { delete ADV_IN[n]; }); throw new Error('js/mon/' + names[i] + '.js');
  });
}
let advCssIn = null, advLoading = null;
const advCss = () => advCssIn || (advCssIn = new Promise((res, rej) => {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/mon.css' + advV();
  l.onload = res; l.onerror = () => { l.remove(); advCssIn = null; rej(new Error('css/mon.css')); }; document.head.appendChild(l);
}));
// 只要圖：MON.imgTag(編號)、MON.DEX
const advPics = () => advJs(ADV_PIC_JS);
// 夢獸多用到的字另外有兩個小檔（tools/mon/fonts.py，寫在 css/mon.css 最前面）：先抓好，對話才不會一個字一個字冒出來。太慢就不等
// （同一個字舊的那一段也有；document.fonts.load 會連舊的一起抓，所以直接拿最後寫進來的那一個檔來載）
function advFont(){
  if (!document.fonts) return null;
  const L = [...document.fonts], last = n => L.filter(f => f.family.replace(/["']/g, '') === n).pop();
  return Promise.race([Promise.all(['Huninn', 'GenSenRounded'].map(n => { const f = last(n); return f && f.load(); })), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
}
function advLoad(){
  if (!advLoading) advLoading = Promise.all([advCss().then(advFont), advPics().then(() => advJs(ADV_JS))]).catch(e => { advLoading = null; throw e; });
  return advLoading;
}
// 抓比較久的時候蓋一層「準備出門」，不會看起來像沒反應，也不會點到兩次
function advWait(on){
  const old = document.getElementById('advWait'); if (old) old.remove(); if (!on) return;
  const d = document.createElement('div'); d.id = 'advWait'; d.setAttribute('role', 'status');
  d.style.cssText = 'position:absolute;inset:0;z-index:606;display:grid;place-content:center;justify-items:center;gap:14px;background:#2b2440;color:#fff6e4;font-family:var(--f-body);font-size:17px';
  d.innerHTML = '<svg viewBox="0 0 48 48" width="64" height="64" aria-hidden="true"><g stroke="#3b2a3c" stroke-width="3" stroke-linejoin="round"><circle cx="24" cy="24" r="18" fill="#a78be0"/><path d="M6 24a18 18 0 0 0 36 0q-18 6-36 0z" fill="#fff4e0"/><circle cx="24" cy="26" r="5" fill="#fff"/></g><circle cx="17" cy="14" r="3" fill="#fff" opacity=".8"/></svg><span>準備出門……</span>';
  (document.getElementById('screen') || document.body).appendChild(d);
  if (typeof REDUCE === 'undefined' || !REDUCE) d.firstChild.animate([{transform: 'rotate(-14deg)'}, {transform: 'rotate(14deg)'}, {transform: 'rotate(-14deg)'}], {duration: 1100, iterations: Infinity, easing: 'ease-in-out'});
}
let advGoing = false;
function advGo(){
  if (typeof VISIT !== 'undefined' && VISIT || advGoing) return;
  advGoing = true;
  const t = setTimeout(() => advWait(1), 300);
  advLoad().then(() => {
    if (typeof trayDone === 'function') try { trayDone(); } catch (e) {}   // 收納架開著的話先收起來
    const sh = document.getElementById('sheet'); if (sh) sh.hidden = true;
    return advOpen();
  }).catch(e => { console.info('[adv] 冒險的檔案沒抓到', e); toast('冒險還沒準備好，等一下再試試'); })
    .finally(() => { clearTimeout(t); advWait(0); advGoing = false; });
}
