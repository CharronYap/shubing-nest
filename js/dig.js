/* ================= 花園挖挖土（2026-12-22） =================
   企劃：花園挖坑種花企劃_1222.md。使用者 12/22 玩過試玩版後說「做成正式版」，第九節的七題沒有一題一題回，全部照建議。
   玩法借自 4388.fun 收錄的《貓咪填坑》（挖坑、有人來填、等開花）；畫面、程式、角色都是小窩自己的。
   排在 NEST_JS 最後面，把 ydPaint、yardBookOpen 包一層，js/yard.js 不用改。
   存檔：S.yard.hole 三塊土（null 平的；{s:1} 有坑；{s:2} 土包，到時間就開花）、S.yard.wild 收過的野花、S.yard.fill 每隻娃娃填過幾次、S.yard.pk 最近收過的 40 朵（'第幾塊|填土時間|幾枚'）。
     只在自己的存檔裡，朋友家不畫、不上公開房間。皮蛋自己挖洞（S.yard.dig）不動。
   收齊 8 種送戶外家具「野花小花環」（ydwreath，定義在 js/yard.js 的戶外家具那一段，gift:1 所以不進扭蛋、小店不賣）。
   聲音：借 js/homefx.js 已經有的四種（window.hfxPlay），沒有新的檔：挖坑＝走進花園的草聲、填好＝放下娃娃、開花＝做完小事、收花＝撿小東西；幣的聲音 renderHud 本來就有。
   雲端：四欄都在 S.yard 裡，自己的存檔照 okNestExtra（200 項以內）收得下，規則不用改；公開房間（waterPublic）不帶。換裝置合併存檔在最下面包 yardMerge。
   測試用：網址加 ?dig=fast，開花從 4 小時變成 20 秒（記在這個分頁，關掉分頁就恢復）；digDebug。
   沒做：舊風格的畫法、去朋友家幫忙填、小客人來填、小心願。 */
(() => {
  if (typeof ydPaint !== 'function') return;
  if (/[?&]dig=fast/.test(location.search)) try { sessionStorage.setItem('digFast', '1'); } catch (e) {}
  const FAST = (() => { try { return sessionStorage.getItem('digFast') === '1'; } catch (e) { return false; } })();
  const DIG_H = FAST ? 20 / 3600 : 4, DIG_WET_H = FAST ? 15 / 3600 : 3;
  // 三塊土在房間裡的位置（跟娃娃同一套座標）：樹和野餐墊之間、花圃前面、池塘前面
  let DIG_POS = [[26, 73], [60, 72], [81, 83]];
  const WILD = {
    clover:  {name: '幸運草'},
    foxtail: {name: '狗尾草'},
    forget:  {name: '勿忘我'},
    pansy:   {name: '貓臉花'},   // pansy 的另一個名字；原本的中文名有一個字不在切好的字型裡
    mush:    {name: '小蘑菇'},
    berry:   {name: '野草莓'},
    mimosa:  {name: '含羞草'},
    clover4: {name: '四葉幸運草', rare: 1},
  };
  const WILD_KEYS = Object.keys(WILD);
  // 每隻娃娃填土的動作（act）和說的話：fill 填好時說，pat 土包還沒開、再點時說。台詞照各隻原本的語氣寫（js/roamdata.js、薯餅語氣改版_1209.md），每句 14 個字以內；12/22 整理成「花園挖挖土_台詞初稿_1222.md」等使用者看。
  const DIG_DOLL = {
    sloth:   {act: 'pat',   fill: ['拍一拍，拍平了喔。', '土軟軟的，好想躺下去耶。'], pat: ['還沒開耶，慢慢來沒關係。', '我陪它一起等喔。']},
    dog:     {act: 'kick',  fill: ['我先挖大一點！再踢回去！', '汪！填好了！再挖一次嘛！'], pat: ['下面有東西在長！我聞到了！', '快點長！快點長！']},
    moodeng: {act: 'stomp', fill: ['踩！！踩！！踩！！', '踩平了！！這塊是我的！！'], pat: ['再踩一下！！', '快點長出來！！']},
    dino:    {act: 'sweep', fill: ['嘿嘿，用尾巴掃一掃。', '藏好了，沒有人看得出來。'], pat: ['噓，它躲在裡面。', '我也躲過土裡喔，嘿嘿。']},
    snoopy:  {act: 'pat',   fill: ['插一根樹枝，當作第一章。', '那是種子被埋起來的下午。'], pat: ['第二章還沒寫到開花。', '好故事都要等。']},
    egg:     {act: 'roll',  fill: ['滾過去就平了。好累。', '壓好了。可以躺了嗎。'], pat: ['還沒開喔。再躺五分鐘。', '等花也很累耶。']},
    nyanko:  {act: 'paw',   fill: ['本大爺只是順便。', '哼，撥兩下就好了。'], pat: ['我才沒有在等它開。', '剛好路過而已，別誤會。']},
    piggy:   {act: 'push',  fill: ['挖得不太圓，我幫你修好了。', '這種事還是要我來。'], pat: ['還沒開，催也沒有用。', '土我檢查過了，沒問題。']},
    platy:   {act: 'stomp', fill: ['啪啪啪……這樣可以嗎？', '我踩得很輕，怕踩到種子。'], pat: ['它會不會想喝水呀？', '我在旁邊陪它等。']},
  };
  const ACT = {
    pat:   [{transform: 'translateY(0) scaleY(1)'}, {transform: 'translateY(6%) scaleY(.9)'}, {transform: 'translateY(0) scaleY(1)'}, {transform: 'translateY(6%) scaleY(.9)'}, {transform: 'translateY(0) scaleY(1)'}],
    stomp: [{transform: 'translateY(0)'}, {transform: 'translateY(-32%)'}, {transform: 'translateY(0) scaleY(.88)'}, {transform: 'translateY(-32%)'}, {transform: 'translateY(0) scaleY(.88)'}, {transform: 'translateY(-32%)'}, {transform: 'translateY(0)'}],
    kick:  [{transform: 'rotate(0)'}, {transform: 'rotate(-10deg) translateY(4%)'}, {transform: 'rotate(8deg)'}, {transform: 'rotate(-10deg) translateY(4%)'}, {transform: 'rotate(8deg)'}, {transform: 'rotate(0)'}],
    sweep: [{transform: 'rotate(0)'}, {transform: 'rotate(12deg)'}, {transform: 'rotate(-12deg)'}, {transform: 'rotate(12deg)'}, {transform: 'rotate(-12deg)'}, {transform: 'rotate(0)'}],
    roll:  [{transform: 'rotate(0)'}, {transform: 'rotate(360deg)'}],
    paw:   [{transform: 'rotate(0)'}, {transform: 'rotate(-7deg) translateX(-4%)'}, {transform: 'rotate(0)'}, {transform: 'rotate(-7deg) translateX(-4%)'}, {transform: 'rotate(0)'}],
    push:  [{transform: 'translateX(0)'}, {transform: 'translateX(-7%) scaleX(.94)'}, {transform: 'translateX(0)'}, {transform: 'translateX(-7%) scaleX(.94)'}, {transform: 'translateX(0)'}],
  };
  const st = () => { const y = S.yard; if (!Array.isArray(y.hole) || y.hole.length !== 3) y.hole = [null, null, null]; if (!y.wild) y.wild = {}; if (!y.fill) y.fill = {}; return y; };
  const bloomAt = h => h.t + (h.d || DIG_H) * YD_H;
  const stage = h => (!h ? 0 : h.s === 1 ? 1 : ydNow() >= bloomAt(h) ? 4 : ydNow() >= h.t + (h.d || DIG_H) * YD_H / 2 ? 3 : 2);   // 0 平 1 坑 2 土包 3 冒芽 4 開花
  const left = h => { const m = Math.max(1, Math.ceil((bloomAt(h) - ydNow()) / 6e4)); return FAST ? '再等幾秒' : m >= 60 ? `大約 ${Math.round(m / 60)} 小時後` : `大約 ${m} 分鐘後`; };
  const snd = (k, o) => { try { if (typeof hfxPlay === 'function') hfxPlay(k, o); } catch (e) {} };
  const WREATH = 'ydwreath';
  let busy = -1, cur = null;   // cur：正在走過來的那一隻
  const moving = () => typeof goingTo !== 'undefined' && goingTo != null;   // 正在換房間（js/room.js 的 goRoom）：這時候叫娃娃，牠走到一半畫面就換了   // 哪一塊土正在等娃娃過來填（-1 沒有）

  /* ---------- 畫：土（50×30）和野花（30×36，根在 15,34） ---------- */
  function soilSVG(g, c){
    const crumbs = `<circle cx="9" cy="17" r="1.5" fill="${c.soil3}"/><circle cx="41" cy="18" r="1.3" fill="${c.soil3}"/><circle cx="30" cy="25" r="1.2" fill="${c.soil3}"/>`;
    let s;
    if (g === 0) s = ydSh('<ellipse cx="25" cy="21" rx="19" ry="6"/>', c.soil, 1) + `<ellipse cx="25" cy="20" rx="13" ry="3.4" fill="${c.soil3}" opacity=".55"/>` + crumbs;
    else if (g === 1) s = ydSh('<ellipse cx="25" cy="21" rx="21" ry="7"/>', c.soil3, 1) + `<ellipse cx="25" cy="21" rx="15" ry="4.6" fill="${c.soil2}"/><ellipse cx="25" cy="22.4" rx="11" ry="2.8" fill="${c.ink}" opacity=".35"/>`
      + `<ellipse cx="25" cy="22" rx="2.2" ry="1.6" fill="${c.sun || '#ffd36e'}"/>` + ydSh('<ellipse cx="6" cy="16" rx="5" ry="3"/>', c.soil, .8) + ydSh('<ellipse cx="45" cy="17" rx="4.5" ry="2.8"/>', c.soil, .8);
    else s = ydSh('<ellipse cx="25" cy="23" rx="19" ry="5.5"/>', c.soil2, 1) + ydSh('<path d="M9 23c1-9 8-13 16-13s15 4 16 13z"/>', c.soil, 1) + `<path d="M15 17c3-3 6-4 10-4" fill="none" stroke="${c.soil3}" stroke-width="1.6" stroke-linecap="round"/>` + crumbs
      + (g === 3 ? `<rect x="24.2" y="4" width="1.6" height="8" fill="#4c9a78"/>` + ydSh('<path d="M25 7c-4 0-5.5-2.2-5.5-4.6 3.2 0 5.5 1.6 5.5 4.6z"/>', '#7dbb96', .6) + ydSh('<path d="M25 6c4 0 5.5-2.4 5.5-5-3.2 0-5.5 2-5.5 5z"/>', '#4c9a78', .6) : '');
    return `<svg viewBox="0 0 50 30">${s}</svg>`;
  }
  function wildSVG(k){
    const g = '#4c9a78', g2 = '#7dbb96', stem = (top, x = 15) => `<rect x="${x - .8}" y="${top}" width="1.6" height="${34 - top}" fill="${g}"/>`;
    const heart = (deg, col) => ydSh(`<path d="M15 20c-5-3-7-7-4.5-9.5 1.8-1.8 3.8-.9 4.5.9.7-1.8 2.7-2.7 4.5-.9C22 13 20 17 15 20z" transform="rotate(${deg} 15 20)"/>`, col, .7);
    let s;
    if (k === 'clover') s = stem(20) + heart(-55, g2) + heart(55, g2) + heart(0, g);
    else if (k === 'clover4') s = stem(20) + heart(-90, g2) + heart(90, g2) + heart(180, g) + heart(0, g) + `<circle cx="15" cy="20" r="1.6" fill="#ffd36e"/>`;
    else if (k === 'foxtail') s = `<path d="M15 34C15 24 17 17 22 11" fill="none" stroke="${g}" stroke-width="1.5"/><path d="M15 34c-1-5-4-8-7-9" fill="none" stroke="${g2}" stroke-width="1.5"/>`
      + ydSh('<path d="M19 15c1-6 4-10 8-11 1 4-1 9-5 12z"/>', '#e3cf8f', .8) + `<path d="M21 13l4-5M22.5 14l3.5-4" stroke="#c7ad62" stroke-width=".8" fill="none"/>`;
    else if (k === 'forget') s = stem(16, 12) + stem(13, 18) + ydSh('<path d="M15 30c-5 0-7-2.5-7-5.5 4 0 7 2 7 5.5z"/>', g2, .7)
      + [[12, 13], [19, 9], [20, 17]].map(([x, y]) => Array.from({length: 5}, (_, i) => `<circle cx="${x}" cy="${y - 2.6}" r="2" transform="rotate(${i * 72} ${x} ${y})" fill="#8fb8f0"/>`).join('') + `<circle cx="${x}" cy="${y}" r="1.3" fill="#ffd36e"/>`).join('');
    else if (k === 'pansy') s = stem(18) + ydSh('<path d="M15 31c5 0 7-2.5 7-5.5-4 0-7 2-7 5.5z"/>', g, .7)
      + ydSh('<circle cx="10.5" cy="9" r="5"/>', '#7a5cc4', .8) + ydSh('<circle cx="19.5" cy="9" r="5"/>', '#7a5cc4', .8) + ydSh('<circle cx="9.5" cy="15.5" r="4.6"/>', '#ffd36e', .7) + ydSh('<circle cx="20.5" cy="15.5" r="4.6"/>', '#ffd36e', .7) + ydSh('<circle cx="15" cy="18.5" r="4.8"/>', '#f6a6c1', .7) + `<circle cx="15" cy="13.5" r="1.8" fill="#23264a"/>`;
    else if (k === 'mush') s = ydSh('<path d="M12 34c0-5 .5-9 1-12h4c.5 3 1 7 1 12z"/>', '#fbf6ea', .7) + ydSh('<path d="M4 22c0-8 5-13 11-13s11 5 11 13z"/>', '#e8647a', 1)
      + `<circle cx="10" cy="17" r="2" fill="#fbf6ea"/><circle cx="17" cy="13.5" r="2.4" fill="#fbf6ea"/><circle cx="22" cy="19" r="1.5" fill="#fbf6ea"/>`;
    else if (k === 'berry') s = `<path d="M15 34V22M15 26c-4-1-6-3-7-6M15 24c4-1 6-3 7-7" fill="none" stroke="${g}" stroke-width="1.4"/>` + ydSh('<path d="M15 22c-5-1-8-4-8-7 4-1 8 2 8 7z"/>', g2, .7) + ydSh('<path d="M15 22c5-1 8-4 8-7-4-1-8 2-8 7z"/>', g, .7)
      + [[8, 24], [22, 20]].map(([x, y]) => ydSh(`<path d="M${x - 3.4} ${y}c0-2.6 1.6-3.6 3.4-3.6s3.4 1 3.4 3.6c0 3-1.8 5.4-3.4 5.4s-3.4-2.4-3.4-5.4z"/>`, '#e8475a', .7) + `<circle cx="${x - 1.2}" cy="${y + 1}" r=".55" fill="#fbf6ea"/><circle cx="${x + 1.3}" cy="${y + .2}" r=".55" fill="#fbf6ea"/><circle cx="${x}" cy="${y + 3}" r=".55" fill="#fbf6ea"/>`).join('');
    else s = `<path d="M15 34V16" stroke="${g}" stroke-width="1.5"/>` + [[-1, 30], [1, 26], [-1, 22]].map(([d, y]) => ydSh(`<path d="M15 ${y}c${d * 4} -1 ${d * 8} -3 ${d * 10} -6c${-d * 4} 0 ${-d * 8} 2 ${-d * 10} 6z"/>`, d < 0 ? g2 : g, .6)).join('')
      + `<circle cx="15" cy="11.2" r="7.4" fill="#12152a" opacity=".13"/>` + Array.from({length: 14}, (_, i) => `<path d="M15 10V3.4" stroke="#f08fc0" stroke-width="1.1" stroke-linecap="round" transform="rotate(${i * 25.7} 15 10)"/>`).join('') + `<circle cx="15" cy="10" r="3.4" fill="#f6a6c1"/>`;
    return `<svg viewBox="0 0 30 36">${s}</svg>`;
  }

  /* ---------- 畫到花園裡 ---------- */
  function digPaint(){
    if (roomId !== 'yard' || VISIT || !S.yard || S.yard.v !== 2) return;
    const y = st(), c = ydC();
    y.hole.forEach((h, i) => {
      const g = stage(h), [x, yy] = DIG_POS[i];
      const el = document.createElement('button');
      el.className = `fx ydx yd-dig g${g}`;
      el.innerHTML = soilSVG(g === 4 ? 2 : g, c) + (g === 4 ? `<span class="yd-wild">${wildSVG(h.k)}</span><i class="yd-ready"></i>` : '');
      el.setAttribute('style', `left:${x}%;width:13%;top:${roomY(yy)}%`);
      el.setAttribute('aria-label', ['鬆鬆的土，點一下挖坑', '挖好的坑', '土包，還沒開花', '土包，冒芽了', `${h && WILD[h.k] ? WILD[h.k].name : '野花'}開了，點一下收下來`][g]);
      el.dataset.i = i;
      el.onclick = () => digTap(i);
      room.appendChild(el);
    });
  }
  const yp = ydPaint;
  ydPaint = function(){ yp.apply(this, arguments); try { digPaint(); } catch (e) { console.error('dig', e); } };

  function puff(i, n = 7){
    if (REDUCE) return;
    const el = room.querySelector(`.yd-dig[data-i="${i}"]`); if (!el) return;
    for (let j = 0; j < n; j++){
      const p = document.createElement('i'); p.className = 'yd-crumb';
      p.style.left = el.style.left; p.style.top = el.style.top;
      room.appendChild(p);
      const dx = (Math.random() - .5) * 90, up = 26 + Math.random() * 34;
      p.animate([{transform: 'translate(-50%,-140%)', opacity: 1}, {transform: `translate(calc(-50% + ${dx * .6}px), calc(-140% - ${up}px))`, opacity: 1, offset: .45}, {transform: `translate(calc(-50% + ${dx}px), -60%)`, opacity: 0}], {duration: 520 + Math.random() * 180, easing: 'ease-out'}).onfinish = () => p.remove();
    }
  }

  /* ---------- 挑哪一隻來填：在花園、醒著、沒被拿著的；照填過的次數少的先，讓每隻都輪得到 ---------- */
  // ready：真的要叫牠過來的時候。正在走路的、早上還沒起床的先不叫（兩段路會疊在一起，下一輪再叫）；閒著的先，都在忙才打斷正在做生活小動作的（call 會先收掉）
  const rs = it => (typeof RS !== 'undefined' && RS[it.uid]) || {};
  function helper(ready){
    const y = st();
    let ds = items.filter(it => it.kind === 'doll' && !it.guest && DIG_DOLL[it.id] && !(typeof asleep === 'function' && asleep(it.id)) && elFor(it));
    if (ready){ ds = ds.filter(it => !rs(it).busy && !rs(it).morn); const fr = ds.filter(it => { const s = rs(it); return !(s.life || s.chain || s.trio); }); if (fr.length) ds = fr; }
    if (!ds.length) return null;
    ds.sort((a, b) => (y.fill[a.id] || 0) - (y.fill[b.id] || 0) || (a.sit ? 1 : 0) - (b.sit ? 1 : 0));
    const least = ds.filter(d => (y.fill[d.id] || 0) === (y.fill[ds[0].id] || 0));
    return least[Math.floor(Math.random() * least.length)];
  }
  const pickLine = a => a[Math.floor(Math.random() * a.length)];
  function act(it, done){
    const el = elFor(it), b = el && el.querySelector('.body'), D = DIG_DOLL[it.id];
    if (!b || REDUCE){ setTimeout(done, REDUCE ? 200 : 0); return; }
    const a = b.animate(ACT[D.act] || ACT.pat, {duration: D.act === 'roll' ? 800 : 950, easing: 'ease-in-out'});
    a.onfinish = done; a.oncancel = done;
  }
  // 叫一隻娃娃走到第 i 塊土旁邊做動作；then 在動作做完、人還在花園時跑
  function call(i, then){
    if (busy >= 0 || roomId !== 'yard' || moving() || (typeof drag !== 'undefined' && drag) || (typeof skitOn !== 'undefined' && skitOn) || (typeof cbRun !== 'undefined' && cbRun)) return false;
    const it = helper(true); if (!it || typeof roamHopTo !== 'function') return false;
    if (typeof lifeStop === 'function') lifeStop(it);   // 手上還拿著東西的先放下（js/lifeact.js，2026-12-25 合併時補）
    const [x, yy] = DIG_POS[i], side = roamPos(it)[0] < x ? -7 : 7;
    busy = i; cur = {it, acting: false};
    const free = setTimeout(() => { if (busy === i) busy = -1; }, 9000);   // 娃娃半路被拿走、換房間：不要卡住
    try {
      roamHopTo(it, Math.max(8, Math.min(92, x + side)), Math.max(58, Math.min(95, yy + 1)), () => {
        if (roomId !== 'yard'){ clearTimeout(free); busy = -1; return; }
        puff(i, 5); cur.acting = true;
        { const s = rs(it); s.next = Math.max(s.next || 0, Date.now() + 4000); }   // 填土的時候別被叫去做別的（js/roam.js 照 next 排下一件事）
        act(it, () => { clearTimeout(free); busy = -1; if (roomId === 'yard') then(it); });
      });
    } catch (e) { clearTimeout(free); busy = -1; return false; }
    return true;
  }
  function fill(i){
    const y = st();
    return call(i, it => {
      const h = y.hole[i]; if (!h || h.s !== 1) return;
      h.s = 2; h.t = ydNow(); h.by = it.id; y.fill[it.id] = (y.fill[it.id] || 0) + 1;
      save(); ydPaint(); puff(i, 4); snd('putD');
      if (typeof roamSay === 'function') roamSay(it, pickLine(DIG_DOLL[it.id].fill));
    });
  }
  function kind(wet){
    if (Math.random() < .05) return 'clover4';
    if (wet && Math.random() < .4) return 'mush';
    const ks = WILD_KEYS.filter(k => !WILD[k].rare);
    return ks[Math.floor(Math.random() * ks.length)];
  }
  function digTap(i){
    if (VISIT) return;
    const y = st(), h = y.hole[i], g = stage(h);
    if (g === 0){
      const wet = typeof ydWet === 'function' && ydWet();
      y.hole[i] = {s: 1, t: ydNow(), k: kind(wet), d: wet ? DIG_WET_H : DIG_H};
      save(); ydPaint(); puff(i); snd('walk', {v: 'yard'});
      if (!fill(i) && !helper()) toast('挖好了。拖一隻娃娃進來，牠會幫忙填');
    } else if (g === 1){
      if (busy === i) return;
      if (!fill(i)) toast(helper() ? '等一下，牠正在忙' : '拖一隻娃娃進來，牠會幫忙填');
    } else if (g === 4){
      const w = WILD[h.k] || WILD.clover, first = !y.wild[h.k], n = 1 + (first ? 3 : 0);
      y.wild[h.k] = (y.wild[h.k] || 0) + 1; S.coins += n;
      y.pk = [...(Array.isArray(y.pk) ? y.pk : []), `${i}|${h.t}|${n}`].slice(-40); y.hole[i] = null;   // 收過哪一朵、拿幾枚：兩台合併時同一朵不會再長回來、幣只算一次（下面的 yardMerge、js/ledger.js）
      snd('pluck');
      // 8 種都收過：送野花小花環（只送一次；另一台裝置已經有就不再送）
      const all = WILD_KEYS.every(k => y.wild[k]), gift = all && FURN[WREATH] && !FURN_OWN[WREATH];
      if (gift){ FURN_OWN[WREATH] = 1; if (typeof newFurnAdd === 'function') newFurnAdd(WREATH); if (typeof renderTray === 'function') renderTray(); }
      if (typeof renderHud === 'function') renderHud();
      save(); ydPaint();
      toast(gift ? `8 種野花都收過了！送你${FURN[WREATH].name}，放在收納架` : first ? `第一次看到${w.name}！收進本子，拿到 ${n} 枚幣` : `收了一朵${w.name}，拿到 1 枚幣`);
    } else {
      toast(`${g === 3 ? '冒芽了' : '種子在土裡'}，${left(h)}開花`);
      if (busy < 0) call(i, it => { if (typeof roamSay === 'function') roamSay(it, pickLine(DIG_DOLL[it.id].pat)); });
    }
  }
  // 有坑沒人填（剛把娃娃拖進來、剛走進花園）：過幾秒自己去填；土包到時間了，人在花園就換成花
  setInterval(() => {
    if (roomId !== 'yard' || moving()) busy = -1;   // 離開花園：正在等的那一隻不算了，回來再叫
    // 牠走到一半被打斷（被拿起來、房間重畫）：不用等 9 秒，下一輪就重叫
    if (busy >= 0 && cur && !cur.acting && typeof RS !== 'undefined' && !(RS[cur.it.uid] && RS[cur.it.uid].busy)) busy = -1;
    if (roomId !== 'yard' || moving() || VISIT || document.hidden || !S.yard || S.yard.v !== 2 || (typeof page !== 'undefined' && page !== 'room') || !$('#sheet').hidden) return;
    const y = st();
    let ch = false, bloom = false;
    y.hole.forEach((h, i) => { const el = room.querySelector(`.yd-dig[data-i="${i}"]`), g = stage(h); if (el && !el.classList.contains('g' + g)){ ch = true; if (g === 4) bloom = true; } });
    if (ch) ydPaint();
    if (bloom) snd('done', {vol: .7});
    if (busy < 0){ const i = y.hole.findIndex(h => h && h.s === 1); if (i >= 0) fill(i); }
  }, FAST ? 2000 : 5000);

  /* ---------- 本子多一段「野花」 ---------- */
  const yb = yardBookOpen;
  yardBookOpen = function(){
    yb.apply(this, arguments);
    const box = $('#sheet .yd-book'); if (!box || !S.yard || S.yard.v !== 2) return;
    const y = st(), got = WILD_KEYS.filter(k => y.wild[k]).length;
    const tiles = WILD_KEYS.map(k => (y.wild[k]
      ? `<span class="tile yd-kind">${wildSVG(k)}<small>${WILD[k].name}</small><i>收過 ${y.wild[k]} 朵</i></span>`
      : `<span class="tile yd-kind no"><span class="yd-sil">${wildSVG(k)}</span><small>？</small></span>`)).join('');
    const who = Object.keys(DIG_DOLL).filter(d => y.fill[d]).map(d => `${DOLL_NAME[d]} ${y.fill[d]} 次`).join('、');
    const note = box.querySelector('.bk-note');
    const html = `<div class="al-sec">野花<small>${got} / ${WILD_KEYS.length} 種</small></div><div class="yd-grid">${tiles}</div>
      <p class="bk-note">點花園裡鬆鬆的土挖一個坑，娃娃會來幫忙填，過一陣子開出野花。8 種都收過送${FURN[WREATH] ? FURN[WREATH].name : '一件戶外家具'}${FURN_OWN[WREATH] ? '（送過了）' : ''}。${who ? `幫忙填過土的：${who}。` : ''}</p>`;
    if (note) note.insertAdjacentHTML('afterend', html); else box.insertAdjacentHTML('beforeend', html);
  };

  /* ---------- 換裝置、登入時合併存檔（js/account.js 會叫 yardMerge）：野花和填土次數取多的；三塊土各自留比較新的那一個 ---------- */
  if (typeof yardMerge === 'function'){
    const ym = yardMerge;
    yardMerge = function(m, g){
      const pm = m && m.pk, hm = m && m.hole, wm = m && m.wild, fm = m && m.fill;
      const r = ym.apply(this, arguments);
      try {
        const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), arr = x => (Array.isArray(x) ? x : []);
        ['wild', 'fill'].forEach(k => { const a = obj(k === 'wild' ? wm : fm), b = obj(g[k]), o = {}; [...Object.keys(a), ...Object.keys(b)].forEach(id => { o[id] = Math.max(a[id] | 0, b[id] | 0); }); if (Object.keys(o).length) m[k] = o; });
        const a = arr(hm), b = arr(g.hole);
        if (a.length || b.length) m.hole = [0, 1, 2].map(i => { const x = a[i] || null, z = b[i] || null; return x && z ? (z.t > x.t ? z : x) : x || z; });
        const pk = [...new Set([...arr(pm), ...arr(g.pk)])].filter(s => typeof s === 'string').sort((s, t) => s.split('|')[1] - t.split('|')[1]).slice(-40);
        if (pk.length){ m.pk = pk; const gone = new Set(pk.map(s => s.split('|').slice(0, 2).join('|'))); if (Array.isArray(m.hole)) m.hole = m.hole.map((h, i) => (h && gone.has(i + '|' + h.t) ? null : h)); }   // 有一台收走了：不要長回來
      } catch (e) { console.info('[dig] 合併', e); }
      return r;
    };
  }
  // 野花小花環：收納架和家具收藏寫怎麼拿（來源照 gift 算「集齊」）
  if (typeof trayHow === 'function'){ const prev = trayHow; trayHow = function(kind, id){ return kind === 'furn' && id === WREATH ? ['野花', '花園挖挖土的 8 種野花都收過一次送的'] : prev.apply(this, arguments); }; }

  window.digDebug = {kind, pos: p => { if (p) DIG_POS = p; ydPaint(); return DIG_POS; }, st: () => JSON.parse(JSON.stringify(st().hole)), fast: FAST, all: () => { WILD_KEYS.forEach(k => { st().wild[k] = st().wild[k] || 1; }); save(); }, bloom: () => { st().hole.forEach(h => { if (h && h.s === 2) h.t = ydNow() - (h.d || DIG_H) * YD_H; }); save(); ydPaint(); }};
  if (roomId === 'yard') ydPaint();
})();
