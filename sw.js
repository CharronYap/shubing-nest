/* 離線快取（2026-12-20）：第二次打開幾乎馬上進家，沒網路也能玩。
   index.html 用 sw.js?v=NEST_V 註冊，所以每次改版本號，這個檔就算一個新版本，會自己裝起來換掉舊的。
   一個版本一個快取（nest-<版本>），只留這一版和上一版，其他刪掉。

   怎麼拿檔案：
   - 網頁本身（index.html）：先問網路，拿到就用新的（版本號跟著換）；沒網路、或等超過 NAV_WAIT 才用存著的那份，網路回來後照樣更新。
   - 有版本號的（?v=、字型的 ?h=）：網址一樣內容就一樣，存著的直接用；這一版沒有就看上一版有沒有同一個網址，再沒有才下載。
   - 沒有版本號的（圖片、聲音）：這一版拿過就直接用；這一版還沒拿過就問網路（瀏覽器自己的快取會幫忙，多半只是確認沒變），
     沒網路才用上一版存的。所以改了圖片不換檔名，改版後第一次打開還是會拿到新的。
   - 別的網站只管 Firebase 的程式（網址裡有版本，不會變）；登入、存檔、雲端這些一律不碰。
   - 播聲音分段抓（Range）的不存，照原本直接下載。 */
const V = new URL(self.location).searchParams.get('v') || '0';
const CACHE = 'nest-' + V;
const NAV_WAIT = 3500;
const PAGE = new URL('./', self.location).href;   // 網頁本身一律存成這個網址（不管後面帶什麼參數）
const isVer = u => u.searchParams.has('v') || u.searchParams.has('h');
const isFirebase = u => u.origin === 'https://www.gstatic.com' && u.pathname.startsWith('/firebasejs/');

self.addEventListener('install', () => self.skipWaiting());
// 留這一版和最近的上一版（caches.keys 照建立的順序）。換版那一下，上一版可能還在補存東西，所以補完快取（warm）後再清一次
async function prune() {
  const names = (await caches.keys()).filter(n => n.startsWith('nest-'));
  const prev = names.filter(n => n !== CACHE).pop();
  await Promise.all(names.filter(n => n !== CACHE && n !== prev).map(n => caches.delete(n)));
}
self.addEventListener('activate', e => e.waitUntil(prune().then(() => self.clients.claim())));

async function prevCache() {
  const names = (await caches.keys()).filter(n => n.startsWith('nest-') && n !== CACHE);
  return names.length ? caches.open(names[names.length - 1]) : null;
}
const okToKeep = r => r && r.status === 200 && (r.type === 'basic' || r.type === 'cors');
async function put(req, res) {
  if (!okToKeep(res)) return;
  try { await (await caches.open(CACHE)).put(req, res); } catch (e) {}   // 空間不夠就算了，下次再存
}

function page(e) {
  const net = fetch(e.request).then(r => { if (r.ok) return put(PAGE, r.clone()).then(() => r); return r; });
  e.waitUntil(net.catch(() => {}));
  return pageOr(net);
}
async function pageOr(net) {
  const c = await caches.open(CACHE);
  let kept = await c.match(PAGE);
  if (!kept) { const p = await prevCache(); kept = p && await p.match(PAGE); }
  if (!kept) return net;
  // 有存著的：網路 NAV_WAIT 內回來就用網路的，不然先用存著的
  return Promise.race([
    net.catch(() => kept),
    new Promise(res => setTimeout(() => res(kept), NAV_WAIT)),
  ]);
}

async function versioned(req) {
  const c = await caches.open(CACHE);
  let r = await c.match(req);
  if (r) return r;
  const p = await prevCache();
  r = p && await p.match(req);
  if (r) { put(req, r.clone()); return r; }
  r = await fetch(req);
  put(req, r.clone());
  return r;
}

async function plain(req) {
  const c = await caches.open(CACHE);
  let r = await c.match(req);
  if (r) return r;
  try { r = await fetch(req); put(req, r.clone()); return r; }
  catch (err) {
    const p = await prevCache();
    const old = p && await p.match(req);
    if (old) return old;
    throw err;
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const u = new URL(req.url);
  if (req.mode === 'navigate') {
    if (u.origin === self.location.origin) e.respondWith(page(e));
    return;
  }
  if (isFirebase(u)) { e.respondWith(versioned(req)); return; }
  if (u.origin !== self.location.origin) return;
  if (u.pathname.endsWith('/sw.js')) return;
  e.respondWith(isVer(u) ? versioned(req) : plain(req));
});

// 第一次打開時這個檔還沒接手，頁面會把已經載入的檔案清單傳過來，補進快取（多半從瀏覽器自己的快取拿，不用重新下載）
self.addEventListener('message', e => {
  const d = e.data;
  if (!d || d.t !== 'warm' || !Array.isArray(d.urls)) return;
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const list = d.urls.slice(0, 600);
    const one = async s => {
      try {
        const u = new URL(s, self.location);
        const fb = isFirebase(u);
        if (u.origin !== self.location.origin && !fb) return;
        if (await c.match(s)) return;
        const r = await fetch(s, fb ? { mode: 'cors' } : {});
        if (okToKeep(r)) await c.put(s, r);
      } catch (err) {}
    };
    for (let i = 0; i < list.length; i += 6) await Promise.all(list.slice(i, i + 6).map(one));   // 一次 6 個
    if (!(await c.match(PAGE))) { try { const r = await fetch(PAGE); if (r.ok) await c.put(PAGE, r); } catch (err) {} }
    await prune();
  })());
});
