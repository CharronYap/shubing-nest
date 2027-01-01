/* ================= 出門冒險的入口（2026-12-05，企劃 docs/出門冒險企劃_1205.md） =================
   小窩一打開只載這個小檔：出門地圖點「冒險小路」（1203-73 起；以前是小屋地圖最下面的「出門冒險」卡），點了才去抓 css/adv.css、js/advdata.js、js/adv.js、js/advface.js（小怪的臉，1203-130）、js/advmud.js（溪邊的泥巴地，1203-130）、js/advfx.js（音效和打擊感，1203-118）（之後就不用再抓）。
   冒險自己是一個地方，小窩這邊不多別的按鈕；存檔在 S.album.adv（js/adv.js）。去朋友家（VISIT）的時候不出現。 */
const ADV_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 21l2.6-7.200 1.700 3.400L10 11l2 6 1.800-4 1.500 3 1.800-5L21 21z" opacity=".55"/><circle cx="12" cy="8" r="4.600"/><g fill="#fff"><circle cx="10.400" cy="7.600" r="1"/><circle cx="13.600" cy="7.600" r="1"/></g><path d="M7.600 6.400l-1.800-1.300M16.400 6.400l1.800-1.300M8 10.200l-2 .600M16 10.200l2 .600" stroke="currentColor" stroke-width="1.300" stroke-linecap="round"/></svg>';
let advLoading = null;
function advLoad(){
  if (typeof advOpen === 'function') return Promise.resolve();
  if (advLoading) return advLoading;
  const v = '?v=' + (typeof NEST_V !== 'undefined' ? NEST_V : '');
  const css = new Promise(res => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/adv.css' + v;
    l.onload = res; l.onerror = res; document.head.appendChild(l);
  });
  const js = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src + v; s.onload = res; s.onerror = rej; document.body.appendChild(s); });
  advLoading = Promise.all([css, js('js/advdata.js').then(() => js('js/advdata2.js')).then(() => js('js/adv.js')).then(() => js('js/advface.js')).then(() => js('js/advmud.js')).then(() => js('js/advmons.js')).then(() => js('js/advfx.js'))]).catch(e => { advLoading = null; throw e; });
  return advLoading;
}
function advGo(){
  if (typeof VISIT !== 'undefined' && VISIT) return;
  advLoad().then(() => advOpen()).catch(e => { console.info('[adv] 冒險的檔案沒抓到', e); toast('冒險還沒準備好，等一下再試試'); });
}
// 小屋地圖最下面的「出門冒險」卡：1203-73 拿掉（使用者 12/10）。冒險從出門地圖的「冒險小路」進去（js/outmap.js 呼叫 advGo）
