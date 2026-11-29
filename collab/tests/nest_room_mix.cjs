/* 小窩真實房間混搭測試（Claude B）：不改小窩任何檔案。
   用 Playwright 攔截 index.html，把 collab-moon / collab-dino / collab-hook-furn 插在 furn4 後面、collab-hook-trip 插在 abroad 後面，
   再把聯名家具和土產擺進房間（月亮島 → 臥室，恐龍谷 → 客廳，蜂蜜森林、水族館 → 浴室，麵包店 → 廚房，圖書館、美術教室 → 閣樓），舊風格（?look=old）和新風格（紙片）各截一張，
   另外把每個旅行地點的三張明信片、護照章、土產畫出來，並檢查粉圓字型有沒有缺字。
   用法：先在 shubing-nest 根目錄跑 python3 -m http.server 8765，再 node collab/tests/nest_room_mix.cjs <輸出資料夾> */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = 'http://127.0.0.1:8765/';
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'collab', 'shots'));
fs.mkdirSync(OUT, { recursive: true });
const BATCH = ['collab-moon', 'collab-dino', 'collab-honey', 'collab-bread', 'collab-library', 'collab-art', 'collab-aqua'];
// 擺放：[房間, id, x, y]；中秋月亮燈、龍龍的山洞帳篷放旁邊比大小
const PUT = [['bed', 'egm_moonlamp', 70, 70], ['bed', 'tvs_moonmodel', 52, 66], ['bed', 'tvs_moonbadge', 60, 92], ['bed', 'moonlamp', 90, 70],
  ['living', 'egm_dinoshelf', 30, 70], ['living', 'tvs_dinoeggmodel', 54, 92], ['living', 'tvs_footfossil', 70, 94], ['living', 'cavetent', 84, 74],
  ['bath', 'egm_hivelamp', 20, 74], ['bath', 'tvs_honeyjar', 42, 92], ['bath', 'tvs_honeybox', 86, 92],
  // 第七批水族館也擺浴室，旁邊放小窩海邊系列的貝殼燈比大小
  ['bath', 'egm_jellylamp', 90, 70], ['bath', 'shelllamp', 76, 64], ['bath', 'tvs_oceanmodel', 56, 96], ['bath', 'tvs_aquaticket', 70, 97],
  // 第四批麵包店擺廚房（沒有廚房就照小窩買鑰匙的做法開一間空的），旁邊放小窩原本的爐台、冰箱比大小
  ['kitchen', 'egm_breadoven', 30, 72], ['kitchen', 'stove', 70, 70], ['kitchen', 'fridge', 90, 64], ['kitchen', 'tvs_breadmagnet', 50, 92], ['kitchen', 'tvs_recipecard', 64, 94],
  // 第五批圖書館擺閣樓（一樣沒有就開一間空的），旁邊放小窩原本的櫃子、史努比的寫字桌比大小
  ['attic', 'egm_readchair', 30, 76], ['attic', 'shelf', 70, 64], ['attic', 'writedesk', 84, 84], ['attic', 'tvs_bookend', 50, 92], ['attic', 'tvs_libcard', 62, 94],
  // 第六批美術教室也擺閣樓（閣樓空間大），旁邊是小窩原本的相框（掛牆上）
  ['attic', 'egm_easel', 54, 70], ['attic', 'tvs_crayonbox', 30, 92], ['attic', 'tvs_dollart', 76, 94], ['attic', 'frame', 70, 30]];
const errors = [];
async function page(b, q){
  const ctx = await b.newContext({ viewport: { width: 420, height: 860 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(q + ' pageerror: ' + e.message));
  // 外部網路是故意擋掉的（net::ERR_FAILED），不算錯
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errors.push(q + ' console: ' + m.text()); });
  await p.route('**/index.html*', async r => {
    const res = await r.fetch(); let html = await res.text();
    html = html.replace("'furn4',", `'furn4',${BATCH.map(n => `'${n}'`).join(',')},'collab-hook-furn',`).replace("'abroad',", "'abroad','collab-hook-trip',");
    await r.fulfill({ response: res, body: html, headers: { ...res.headers(), 'content-type': 'text/html; charset=utf-8' } });
  });
  for (const n of [...BATCH, 'collab-hook-furn', 'collab-hook-trip'])
    await p.route(`**/js/${n}.js*`, r => r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body: fs.readFileSync(path.join(ROOT, 'collab', 'nest', n + '.js'), 'utf8') }));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  return p;
}
async function goRoomShot(p, room, file){
  await p.evaluate(r => { if (typeof goRoom === 'function') goRoom(r); else if (typeof switchRoom === 'function') switchRoom(r); }, room);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: path.join(OUT, file) });
}
(async () => {
  const b = await chromium.launch();
  for (const [q, tag] of [['?look=old', 'old'], ['', 'paper']]){
    const p = await page(b, tag);
    await p.goto(BASE + 'index.html' + q, { waitUntil: 'load' });
    await p.waitForTimeout(1500);
    await p.evaluate(put => {
      let u = 9000;
      if (!S.home.kitchen) S.home.kitchen = { wall: 'tile', floor: 'check', items: [] };
      if (!S.home.attic) S.home.attic = { wall: 'stripe', floor: 'wood', items: [] };
      put.forEach(([room, id, x, y]) => { const r = S.home[room]; if (!r.items.some(i => i.id === id)) r.items.push({ uid: u++, kind: 'furn', id, x, y, sit: null, seat: 0 }); FURN_OWN[id] = 1; });
      S.opened = true; writeLocal();
    }, PUT);
    await p.goto(BASE + 'index.html' + q, { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    const info = await p.evaluate(() => ({
      collabFurn: Object.keys(FURN).filter(id => FURN[id].collab),
      missing: Object.keys(EGM_FURN).filter(id => !FURN[id]),
      trays: Object.keys(EGM_FURN).map(id => ROOM_FURN[FURN[id].room].includes(id)),
      clawPool: Object.keys(FURN).filter(id => !FURN[id].season && !FURN[id].gift && FURN[id].collab),
      places: Object.keys(EGM_TRIP).map(p => TV_PLACES[p] && TV_PLACES[p].name),
      // 船票：蛋蛋島的地點是 tier 5、不是出國；一般出門（tier <= 3）和出國（abroad）都不會抽到
      eggTier: Object.keys(EGM_TRIP).map(p => TV_PLACES[p].tier + (TV_PLACES[p].abroad ? 'abroad' : '') + (TV_PLACES[p].egg ? 'egg' : '')),
      inNear: Object.keys(TV_PLACES).filter(x => !tvAb(x) && TV_PLACES[x].tier <= 3).filter(x => EGM_TRIP[x]),
      inAbroad: Object.keys(TV_PLACES).filter(tvAb).filter(x => EGM_TRIP[x]),
      boat: TV_GOODS.boat ? TV_GOODS.boat.name + ' ' + TV_GOODS.boat.price : null, hours5: TV_HOURS[5], tierName5: TV_TIER_NAME[5],
    }));
    console.log(tag, JSON.stringify(info));
    for (const sel of ['#cover button', '.cv-start', '#start']) { const e = await p.$(sel); if (e && await e.isVisible()) { await e.click().catch(() => {}); await p.waitForTimeout(800); } }
    await goRoomShot(p, 'bed', `nest-bedroom-${tag}.png`);
    await goRoomShot(p, 'living', `nest-living-${tag}.png`);
    await goRoomShot(p, 'bath', `nest-bath-${tag}.png`);
    await goRoomShot(p, 'kitchen', `nest-kitchen-${tag}.png`);
    await goRoomShot(p, 'attic', `nest-attic-${tag}.png`);
    if (tag === 'paper'){
      // 每個旅行地點：三張明信片（貼娃娃）、護照章、土產和家具
      for (const [pl, extra] of [['moonisle', ['tvs_moonmodel', 'tvs_moonbadge', 'egm_moonlamp', 'moonlamp']], ['dinovalley', ['tvs_dinoeggmodel', 'tvs_footfossil', 'egm_dinoshelf', 'cavetent']], ['honeywood', ['tvs_honeyjar', 'tvs_honeybox', 'egm_hivelamp', 'planetlamp']], ['bakery', ['tvs_breadmagnet', 'tvs_recipecard', 'egm_breadoven', 'stove']], ['library', ['tvs_bookend', 'tvs_libcard', 'egm_readchair', 'shelf']], ['artclass', ['tvs_crayonbox', 'tvs_dollart', 'egm_easel', 'frame']], ['aquarium', ['tvs_oceanmodel', 'tvs_aquaticket', 'egm_jellylamp', 'shelllamp']]]){
        await p.setViewportSize({ width: 420, height: 860 });
        await p.evaluate(([pl, extra]) => {
          const old = document.getElementById('cbx'); if (old) old.remove();
          const box = document.createElement('div'); box.id = 'cbx';
          box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fbf6ea;padding:10px;overflow:auto;display:flex;flex-direction:column;gap:8px';
          box.innerHTML = [0, 1, 2].map(i => `<div style="width:396px">${tvCardHTML(pl, i, [['sloth'], ['dino', 'sloth'], ['dino']][i])}</div>`).join('')
            + `<div style="display:flex;gap:12px;align-items:flex-end;color:#3f6f93"><svg viewBox="0 0 24 24" width="52" height="52">${TV_PLACES[pl].stamp}</svg>`
            + `<span style="width:52px;display:inline-block">${TV_GOODS.boat ? TV_GOODS.boat.ic : ''}</span>`
            + extra.map(id => `<div style="width:${FURN[id].w * 4.2}px">${furnSVG(id)}</div>`).join('') + '</div>';
          document.body.appendChild(box);
        }, [pl, extra]);
        await p.setViewportSize({ width: 420, height: 1420 });
        await p.waitForTimeout(800);
        await p.screenshot({ path: path.join(OUT, `nest-postcards-${pl}.png`) });
      }
      // 字型：聯名的字粉圓（huninn）有沒有缺；缺的話小窩會整段換成源泉圓體（js/fontfix.js），看得到但字體不一樣
      const miss = await p.evaluate(() => {
        const all = Object.keys(EGM_FURN).map(id => EGM_FURN[id].name);
        Object.keys(EGM_TRIP).forEach(pl => { const t = TV_PLACES[pl], e = window.TV_EGG[pl];
          all.push(t.name, t.country, t.dir, ...t.sv.map(k => TV_SOUV[k].name), ...TV_CARDS[pl].map(c => c.name), ...Object.values(TV_LINES[pl]).flat(),
            ...TV_DUO[pl].flatMap(d => d.slice(2)), ...Object.values(e.diary).flat(), ...Object.values(e.memo).flat()); });
        // 船票、蛋蛋島分類、過關送家具的通知（collab-grant.js 的 giftText）
        if (TV_GOODS.boat) all.push(TV_GOODS.boat.name, TV_GOODS.boat.tip);
        all.push(TV_TIER_NAME[5], '蛋蛋島的恐龍谷過關了，寄來「恐龍谷展示架」！在家具收納架裡。', '蛋蛋島的月亮島過關了，寄來「月亮島夜燈」！在家具收納架裡。', '蛋蛋島的蜂蜜森林過關了，寄來「蜂巢燈」！在家具收納架裡。', '蛋蛋島的麵包店過關了，寄來「麵包窯」！在家具收納架裡。', '蛋蛋島的圖書館過關了，寄來「閱讀椅」！在家具收納架裡。', '蛋蛋島的美術教室過關了，寄來「畫架」！在家具收納架裡。', '蛋蛋島的水族館過關了，寄來「水母燈」！在家具收納架裡。');
        const bad = new Set(); all.forEach(s => [...s].forEach(ch => { if (!huninnHas(ch)) bad.add(ch); }));
        return { strings: all.length, missing: [...bad].join('') };
      });
      console.log('font huninn', JSON.stringify(miss));
    }
    await p.context().close();
  }
  await b.close();
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
  process.exitCode = errors.length ? 1 : 0;
})();
