/* ================= 出門冒險的入口（2026-12-05，企劃 docs/出門冒險企劃_1205.md） =================
   小窩一打開只載這個小檔：小屋地圖最下面多一張「出門冒險」，點了才去抓 css/adv.css、js/advdata.js、js/adv.js（之後就不用再抓）。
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
  advLoading = Promise.all([css, js('js/advdata.js').then(() => js('js/adv.js'))]).catch(e => { advLoading = null; throw e; });
  return advLoading;
}
function advGo(){
  if (typeof VISIT !== 'undefined' && VISIT) return;
  advLoad().then(() => advOpen()).catch(e => { console.info('[adv] 冒險的檔案沒抓到', e); toast('冒險還沒準備好，等一下再試試'); });
}
// 小屋地圖的卡片（跟「出門逛街」一樣扁）：小路、草叢、一顆灰塵毛球、一架紙飛機
const ADV_CARD_ART = `<svg class="hm-art" viewBox="0 0 430 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="430" height="74" fill="#d9efff"/><rect y="30" width="430" height="44" fill="#bfe3a0"/>
  <path d="M150 74Q196 50 214 30H232Q220 52 236 74Z" fill="#f1e4c6"/>
  <g fill="#6fb35e" stroke="#4d8a42" stroke-width="1.200"><circle cx="24" cy="26" r="16"/><circle cx="56" cy="30" r="11"/><circle cx="392" cy="24" r="17"/><circle cx="360" cy="32" r="10"/></g>
  <g fill="#7cc46a" stroke="#5a9a4a" stroke-width=".800" stroke-linejoin="round"><path d="M84 66l3-12 3 12 3-15 3 15 3-10 3 10z"/><path d="M280 62l3-11 3 11 3-14 3 14 3-9 3 9z"/><path d="M318 70l2-8 2 8 2-10 2 10z"/><path d="M120 50l2-8 2 8 2-10 2 10z"/></g>
  <path d="M262 18L292 8L278 24Z" fill="#fffdf8" stroke="#6b4a5a" stroke-width="1.200" stroke-linejoin="round"/><path d="M276 13l16-5" stroke="#6b4a5a" stroke-width="1"/>
  <path d="M180 66q-13 0-13-11t13-12q4-4 8 0q11 1 11 12t-12 11z" fill="#d9d3e2" stroke="#6b4a5a" stroke-width="1.600"/>
  <g fill="#6b4a5a"><ellipse cx="179" cy="54" rx="1.700" ry="2.200"/><ellipse cx="187" cy="54" rx="1.700" ry="2.200"/></g></svg>`;
{ const prev = mapOpen; mapOpen = function(){
    prev.apply(this, arguments);
    const box = $('#sheet .hm-out'); if (!box || VISIT) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hm-c hm-adv'; b.setAttribute('aria-label', '出門冒險，小窩後面的小路，草叢裡有小怪');
    b.innerHTML = `<span class="hm-pic">${ADV_CARD_ART}</span><span class="hm-nm">${ADV_ICON}出門冒險</span>`;
    b.onclick = () => { $('#sheet').hidden = true; advGo(); };
    box.appendChild(b);
  }; }
