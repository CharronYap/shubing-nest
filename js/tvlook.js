/* 旅行明信片的全家福和衣服（2026-12-04）
   使用者：「我的全家去旅遊的明信片沒有全家福，為什麼只有一隻娃娃。」另外回報明信片上的娃娃都沒有穿牠們的衣服。
   「以前的明信片就維持，之後的都放目前的服裝就可以了。」

   1. 衣服：出門那一刻記下每一隻穿什麼（旅程的 o.lk）。一隻三個字：第幾隻娃娃（DOLLS 的順序）、帽子、衣服，都是 36 進位，
      照下面兩排的順序（只能往後加，不能改順序，不然以前記的會對錯）。什麼都沒穿的那一隻不寫，全部沒穿就是空的。
      這一趟寄的明信片、回家的紀念合照，信的代號多一格 o=（上面那幾隻穿什麼），合照（pics）多一格 lk。
      寄副本給朋友時 o= 跟著故事（q）一起帶過去，朋友那邊也畫得出衣服，規則不用改。
      以前寄到的沒有 o=，照舊不穿。
   2. 全家福：以前每一隻的相簿只記「收過哪幾張」（dc），沒記那一張上面還有誰，所以相簿只畫牠自己。
      現在多記 dw：t.dw[娃娃][地方] = 'c,誰+誰,姿勢,時間,衣服|…'，一份就是信箱裡那一張的樣子。
      - 同一張、同一組娃娃只留最新的那一次；一隻收到的、全家一起收到的算兩份，兩份都留，不互相蓋掉。
      - 只加不減。兩台合併時兩邊的都收，同一組娃娃取比較新的（時間一樣就比字串），兩台算出來一樣。
      - 以前的明信片：從信箱裡的信（f= 全家、u= 兩隻那句、w= 跟誰）、who（每一張最後一次是誰寄的）、旅行紀錄找回來（js/travel.js 的 tvRepair）。
        找不到的照舊只畫那一隻，不猜。 */
const TVLK_H0 = ['none', 'bow', 'blush', 'clip', 'shades', 'bunny', 'beret', 'heartglasses', 'crown', 'tophat', 'chef', 'flowers', 'halo', 'eggshell', 'santa', 'scarf'];
const TVLK_O0 = ['none', 'sailor', 'night', 'party', 'berry', 'snow', 'painter', 'detective', 'chef', 'pumpkin', 'dino', 'wizard', 'king', 'space'];
// 衣櫃以後多的，接在後面（照衣櫃那一排的順序）
const tvlkList = (base, all) => base.concat((all || []).map(x => x[0]).filter(id => !base.includes(id))).slice(0, 36);
const TVLK_HAT = tvlkList(TVLK_H0, typeof HATS !== 'undefined' ? HATS : []);
const TVLK_OUT = tvlkList(TVLK_O0, typeof OUTFIT_LIST !== 'undefined' ? OUTFIT_LIST : []);
const TVLK_RE = /^(?:[0-9a-z]{3}){1,8}$/;
// 這幾隻穿什麼 → 'xyz…'。lookFn(d) 回 {hat, outfit}
function tvLkEnc(ds, lookFn){
  return (ds || []).slice(0, 8).map(d => {
    const i = DOLLS.indexOf(d), l = (lookFn && lookFn(d)) || {};
    if (i < 0) return '';
    const h = Math.max(0, TVLK_HAT.indexOf(l.hat || 'none')), o = Math.max(0, TVLK_OUT.indexOf(l.outfit || 'none'));
    return h || o ? i.toString(36) + h.toString(36) + o.toString(36) : '';
  }).join('');
}
// 'xyz…' → {娃娃: {hat, outfit}}
function tvLkDec(s){
  const out = {};
  if (typeof s !== 'string' || !TVLK_RE.test(s)) return out;
  for (let k = 0; k < s.length; k += 3){
    const d = DOLLS[parseInt(s[k], 36)], h = TVLK_HAT[parseInt(s[k + 1], 36)], o = TVLK_OUT[parseInt(s[k + 2], 36)];
    if (!d) continue;
    const l = {};
    if (h && h !== 'none') l.hat = h;
    if (o && o !== 'none') l.outfit = o;
    if (l.hat || l.outfit) out[d] = l;
  }
  return out;
}
// 只留這幾隻的（照 ds 的順序）
const tvLkPick = (s, ds) => { const m = tvLkDec(s); return tvLkEnc((ds || []).filter(d => m[d]), d => m[d]); };
// 朋友的副本：故事 q 裡的 o=
const tvLkOfQ = q => { const m = /(?:^|;)o=([0-9a-z]{3,24})(?:;|$)/.exec(typeof q === 'string' ? q : ''); return m && TVLK_RE.test(m[1]) ? m[1] : ''; };
const tvLkOk = s => (typeof s === 'string' && TVLK_RE.test(s) ? s : '');

/* ---------- 畫：穿著衣服的姿勢 ----------
   穿了衣服的那一隻，明信片上一律用正面那張圖（可以左右翻、歪、跳、躺），不用旋轉圖：
   衣服、帽子是照正面的圖對的，轉到側面、背面會對不上。原本抽到背對的（看風景）改成正面站著 */
function tvzDress(ps, look){
  if (!ps || !look || !(look.hat || look.outfit) || ps.fr === null) return ps;
  const o = Object.assign({}, ps), f = ps.fr;
  o.fr = null;
  if (o.k === 'b') o.k = 'f';
  else o.mir = f > 12;
  return o;
}
// 帽子、衣服的圖層：照 dollPic 畫出來的那一份（js/wardrobe.js），位置是佔娃娃圖的 %。z：-1 在娃娃後面、1 在前面
function tvLkLayers(d, look){
  if (!look || typeof dollPic !== 'function') return [];
  const h = dollPic(d, look); if (!/^<span class="dz">/.test(h)) return [];
  const out = []; let base = false;
  h.replace(/<img\b([^>]*)>/g, (all, a) => {
    const cls = (/class="([^"]*)"/.exec(a) || [])[1] || '';
    if (!cls){ base = true; return all; }
    const src = (/src="([^"]*)"/.exec(a) || [])[1], st = (/style="([^"]*)"/.exec(a) || [])[1] || '';
    const n = k => { const m = new RegExp('(?:^|;)' + k + ':(-?[\\d.]+)%').exec(st); return m ? +m[1] / 100 : 0; };
    const rot = (/rotate\((-?[\d.]+)deg\)/.exec(st) || [])[1];
    if (src) out.push({src: src.replace(/&amp;/g, '&'), x: n('left'), y: n('top'), w: n('width'), h: n('height'), rot: rot ? +rot : 0, z: base ? 1 : -1});
    return all;
  });
  return out;
}

/* ---------- 每一隻的相簿：這一張上面有誰（dw） ---------- */
const tvDwSet = ds => ds.slice().sort().join('+');
function tvDwParse(s){
  if (typeof s !== 'string' || !s) return [];
  return s.split('|').map(v => {
    const [c, w, z, at, lk] = v.split(','), ds = String(w || '').split('+').filter(d => DOLL_NAME[d]);
    if (!/^\d{1,2}$/.test(c || '') || !ds.length) return null;
    return {c: +c, ds, z: parseInt(z, 10) > 0 ? parseInt(z, 10) : 0, at: (parseInt(at, 36) || 0) * 1000, lk: tvLkOk(lk || '')};
  }).filter(Boolean);
}
const tvDwStr = v => `${v.c},${v.ds.join('+')},${v.z | 0},${v.at > 0 ? Math.round(v.at / 1000).toString(36) : '0'},${v.lk || ''}`;
const tvDwNewer = (a, b) => a.at > b.at || (a.at === b.at && tvDwStr(a) > tvDwStr(b));
// 一隻娃娃在一個地方收到的每一份（新的在前面）
function tvDwOf(t, d, p){
  const m = t && t.dw && t.dw[d] && typeof t.dw[d] === 'object' ? t.dw[d][p] : '';
  return tvDwParse(m).sort((a, b) => (tvDwNewer(a, b) ? -1 : 1));
}
// 記一份給上面的每一隻。回加了幾份（新的一組娃娃才算；同一組娃娃換成比較新的不算）
function tvDwAdd(t, ds, p, c, z, at, lk){
  const ok = x => x && typeof x === 'object' && !Array.isArray(x);
  ds = (ds || []).filter((d, i, a) => DOLL_NAME[d] && a.indexOf(d) === i).slice(0, 8);
  if (!t || !ds.length || !TV_PLACES[p] || !(TV_CARDS[p] && TV_CARDS[p][c])) return 0;
  if (!ok(t.dw)) t.dw = {};
  const v = {c: c | 0, ds, z: z > 0 ? z | 0 : 0, at: at > 0 ? Math.round(at / 1000) * 1000 : 0, lk: tvLkPick(tvLkOk(lk), ds)}, key = tvDwSet(ds);
  let n = 0;
  ds.forEach(d => {
    const m = t.dw[d] = ok(t.dw[d]) ? t.dw[d] : {}, L = tvDwParse(m[p]);
    const i = L.findIndex(x => x.c === v.c && tvDwSet(x.ds) === key);
    if (i < 0){ L.push(v); n++; }
    else if (tvDwNewer(v, L[i])) L[i] = v;
    else return;
    m[p] = L.map(tvDwStr).join('|');
  });
  return n;
}
// 兩台合併：另一台的每一份都收進來
function tvDwMerge(t, g){
  const ok = x => x && typeof x === 'object' && !Array.isArray(x);
  if (!ok(g)) return;
  Object.entries(g).forEach(([d, m]) => { if (DOLL_NAME[d] && ok(m)) Object.entries(m).forEach(([p, s]) => tvDwParse(s).forEach(v => { if (v.ds.includes(d)) tvDwAdd(t, v.ds, p, v.c, v.z, v.at, v.lk); })); });
}
// 一封旅行明信片的信（mailParse 之後的 x.d、x.p）上面是誰，跟信箱畫的一樣（tvMailText）
function tvLetterDolls(d, a){
  if (!a) return [];
  if (a.g) return String(a.g).split('-').filter(x => DOLL_NAME[x]);
  if (a.f) return String(a.f).split('-').filter(x => DOLL_NAME[x]);
  const duo = a.u !== undefined && TV_DUO[a.p] ? TV_DUO[a.p][+a.u] : null;
  if (duo) return [duo[0], duo[1]];
  return [d, a.w].filter(x => DOLL_NAME[x]);
}
// 旅行紀錄：一隻娃娃去一個地方的每一趟都是同一組娃娃，這一隻在那裡收到、還沒記是誰的那幾張就是那一組娃娃。
// 紀錄要齊（去過那裡的每一隻，紀錄的趟數都跟 cnt 一樣，沒有搬到雲端的），全家那一趟要有這一趟的 id（2026-11-27 以後）才算得出是哪幾隻。
// 有一趟對不上（一隻去、兩隻去、全家去混在一起）就不猜。回補了幾份
function tvDwFromLog(t){
  const ok = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const log = ok(t.log), cnt = ok(t.cnt), rows = {}, byId = {};
  DOLLS.forEach(d => { rows[d] = (Array.isArray(log[d]) ? log[d] : []).map(x => String(x).split('|')); rows[d].forEach(f => { if (f[7]) (byId[f[7]] = byId[f[7]] || new Set()).add(d); }); });
  let n = 0;
  Object.keys(TV_PLACES).forEach(p => {
    const full = DOLLS.every(d => (ok(cnt[d])[p] | 0) === rows[d].filter(f => f[1] === p).length);
    if (!full) return;
    DOLLS.forEach(d => {
      const fs = rows[d].filter(f => f[1] === p); if (!fs.length) return;
      const sets = fs.map(f => (f[2] === 'fam' ? (f[7] && byId[f[7]] && byId[f[7]].size > 1 ? [...byId[f[7]]] : null) : DOLL_NAME[f[2]] ? [d, f[2]] : f[2] ? null : [d]));
      if (sets.some(s => !s) || new Set(sets.map(tvDwSet)).size !== 1) return;
      const ds = DOLLS.filter(x => sets[0].includes(x)), got = typeof tvDcGot === 'function' ? tvDcGot(t, d, p) : 0, have = tvDwOf(t, d, p);
      [0, 1, 2].forEach(c => { if ((got & (1 << c)) && !have.some(v => v.c === c)) n += tvDwAdd(t, ds, p, c, 0, 0, ''); });
    });
  });
  return n;
}
// 信箱裡那一封（地方、第幾張、哪一組娃娃；z 有給就找姿勢一樣的那封）。回 {x: mailParse 的結果, r: tvMailText 的結果}，找不到回 null
function tvLetterFind(p, c, ds, z){
  if (typeof mailParse !== 'function' || typeof tvMailText !== 'function') return null;
  const key = tvDwSet(ds || []), L = (S.mail && Array.isArray(S.mail.l)) ? S.mail.l : [];
  let best = null;
  for (const o of L){
    let x = null; try { x = mailParse(o.k); } catch (e) {}
    if (!x || x.type !== 'pc' || !x.p || x.p.p !== p || (+x.p.c || 0) !== c || x.p.g) continue;
    if (tvDwSet(tvLetterDolls(x.d, x.p)) !== key) continue;
    if (z > 0 && (parseInt(x.p.pz, 10) || 0) === z) return {x, r: tvMailText(x.d, x.p)};
    if (!best) best = x;
  }
  return best ? {x: best, r: tvMailText(best.d, best.p)} : null;
}
