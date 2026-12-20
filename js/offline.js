/* 離線快取的開關（2026-12-20，sw.js 是做事的那一個）
   - 正式網站：打開幾秒後註冊 sw.js?v=版本號，再把這次已經載入的檔案清單傳過去補進快取，下次打開不用再下載。
   - 本機開發（localhost、127.0.0.1）預設不開，改了程式沒換版本號也不會拿到舊的；網址加 ?sw=1 才開。
     本機沒加 ?sw=1 打開時，之前裝過的會自己拿掉。
   - 網址加 ?sw=0：拿掉離線快取、清空存的檔案（出問題時用）。 */
(function () {
  if (!('serviceWorker' in navigator)) return;
  const q = new URLSearchParams(location.search).get('sw');
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const clear = async () => { if (window.caches) { const ns = await caches.keys(); await Promise.all(ns.filter(n => n.startsWith('nest-')).map(n => caches.delete(n))); } };
  const off = async () => {
    try {
      const rs = await navigator.serviceWorker.getRegistrations();
      if (!rs.length && !(window.caches && (await caches.keys()).some(n => n.startsWith('nest-')))) return;
      await Promise.all(rs.map(r => r.unregister()));
      await clear();
      setTimeout(() => clear().catch(() => {}), 2500);   // 這一頁打開時，舊的那個還在存網頁本身，晚一點再清一次
    } catch (e) {}
  };
  if (q === '0' || (local && q !== '1')) { off(); return; }
  // 補快取要等最新的那一個接手後再叫它做；叫到舊的那一個，它忙著補的時候新版本會一直卡在等待
  const newest = reg => new Promise(res => {
    const w = reg.installing || reg.waiting || reg.active; if (!w) { res(null); return; }
    if (w.state === 'activated') { res(w); return; }
    w.addEventListener('statechange', () => { if (w.state === 'activated') res(w); else if (w.state === 'redundant') res(null); });
    setTimeout(() => res(null), 30000);
  });
  const warm = w => {
    if (!w) return;
    const urls = performance.getEntriesByType('resource').map(e => e.name)
      .filter(s => !/\/audio\//.test(s) && (s.startsWith(location.origin) || s.startsWith('https://www.gstatic.com/firebasejs/')));
    w.postMessage({ t: 'warm', urls });
  };
  const go = () => setTimeout(() => {
    navigator.serviceWorker.register('sw.js?v=' + encodeURIComponent(NEST_V))
      .then(newest)
      .then(warm)
      .catch(e => console.info('[offline]', e));
  }, 3000);
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
