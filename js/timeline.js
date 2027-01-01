/* 小窩的時間軸、那年今天（2026-12-25，P2 第四項）。
   使用者的改善計畫：「相簿時間軸、去年的今天、每月回顧看全部」。
   資料用 js/recap.js 的 rcGroups（來到小窩、小事、拍照、旅行、過夜、手作……原本就記著日期的），不另外存東西。
   - 時間軸：相簿最上面、「這個月的小窩」都有入口。新的在上面，一天一段；可以只看一隻娃娃的。點一筆打開那隻的相簿。
   - 那年今天：「這個月的小窩」最上面。有去年（或更早）同一天的就列出來；還沒滿一年的，看上個月的今天。都沒有就不出現。
   - 「看全部」在 js/recap.js。
   沒有獎勵、沒有達成幾項，也不提醒。 */
const TL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4v16"/><circle cx="6" cy="7" r="2.200" fill="currentColor"/><circle cx="6" cy="16" r="2.200" fill="currentColor"/><path d="M12 7h8M12 16h6"/></svg>';
const TL_PAGE = 40;
let tlWho = '', tlN = TL_PAGE;
const tlOk = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d/.test(d) && d.slice(0, 10) <= todayStr();
// 全部排成一列，新的在前面
const tlRows = f => rcGroups(d => tlOk(d) && (!f || f(d.slice(0, 10)))).flatMap(([k, l]) => l.map(r => ({...r, k, d: r.d.slice(0, 10)}))).sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
const tlFace = r => (r.who && r.who.length ? `<span class="fa">${r.who.slice(0, 3).filter(d => SPR[d]).map(d => `<img src="${SPR[d]}" alt="">`).join('')}</span>` : '<span class="fa rc-dot"></span>');
const tlRow = (r, day) => { const d = (r.who || []).find(x => S.album.met[x]); return `<${d ? `button type="button" data-tldoll="${d}"` : 'div'} class="al-cd rc-cd tl-cd">${tlFace(r)}<p>${r.t}</p>${day ? `<small>${day}</small>` : ''}</${d ? 'button' : 'div'}>`; };
// 往前 n 個月的同一天；那個月沒有這一天就回 ''
function tlBack(n){
  const [y, m, d] = todayStr().split('-').map(Number), x = new Date(y, m - 1 - n, d);
  return x.getDate() === d ? `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}` : '';
}
function tlMemory(){
  const t = todayStr(), old = tlRows(d => d.slice(5) === t.slice(5) && d < t);
  if (old.length){ const n = +t.slice(0, 4) - +old[0].d.slice(0, 4); return [n === 1 ? '去年的今天' : `${n} 年前的今天`, old.filter(r => r.d === old[0].d)]; }
  const m = tlBack(1), l = m ? tlRows(d => d === m) : []; return l.length ? ['上個月的今天', l] : null;
}
// 「這個月的小窩」最上面那一塊（js/recap.js 的 rcOpen 會叫）
function tlTop(now){
  const m = now ? tlMemory() : null;
  return `<button type="button" class="btn tl-go" data-tlopen="1">${TL_ICON}<span>看時間軸</span></button>${m ? `<div class="tl-mem"><div class="al-sec">${m[0]}</div>${m[1].slice(0, 3).map(r => tlRow(r, rcMd(r.d))).join('')}${m[1].length > 3 ? `<p class="rc-more">那天一共記下 ${m[1].length} 件</p>` : ''}</div>` : ''}`;
}
function tlOpen(who, n){
  if (VISIT) return;
  tlWho = who && S.album.met[who] ? who : ''; tlN = n || TL_PAGE;
  const all = tlRows().filter(r => !tlWho || (r.who || []).includes(tlWho)), y0 = todayStr().slice(0, 4), days = [];
  all.slice(0, tlN).forEach(r => { let g = days[days.length - 1]; if (!g || g.d !== r.d) days.push(g = {d: r.d, l: []}); g.l.push(r); });
  const tabs = DOLLS.filter(d => S.album.met[d]).map(d => `<button type="button" class="${d === tlWho ? 'on' : ''}" data-tlwho="${d}" aria-label="只看${DOLL_NAME[d]}的" aria-pressed="${d === tlWho}"><img src="${SPR[d]}" alt=""></button>`).join('');
  const old = typeof tvOldMore === 'function' && tvOldMore() && all.length <= tlN ? '<p class="bk-note">更早的旅行收在旅行相簿裡。</p>' : '';
  openSheet(`<div class="hd">${TL_ICON}<span>小窩的時間軸</span></div>
    <div class="al-tabs">${tabs}</div>
    <div class="tl-bd">${all.length ? days.map(g => `<div class="al-sec">${g.d.slice(0, 4) === y0 ? '' : `${g.d.slice(0, 4)}年`}${rcMd(g.d)}</div>${g.l.map(r => tlRow(r)).join('')}`).join('') : '<p class="al-em">還沒有記下什麼。慢慢來，想到再來看。</p>'}
    ${all.length > tlN ? `<button type="button" class="btn sm tl-more" data-tlmore="1">看更早的</button>` : old}</div>`);
  evOpen = false; alOpen = false;
}
{
  const prev = openAlbum;
  openAlbum = function(){
    const r = prev.apply(this, arguments), pg = document.querySelector('#sheet .al-pg');
    if (pg && !VISIT) pg.insertAdjacentHTML('beforebegin', `<button type="button" class="al-ydb tl-alb" data-tlopen="1"><span class="yd-phg">${TL_ICON}</span><span>小窩的時間軸</span></button>`);
    return r;
  };
  document.getElementById('sheet').addEventListener('click', e => {
    const q = s => e.target.closest(s); let b;
    if (q('[data-tlopen]')) tlOpen();
    else if ((b = q('[data-tlwho]'))){ const d = b.dataset.tlwho; tlOpen(d === tlWho ? '' : d); const n = document.querySelector(`#sheet [data-tlwho="${d}"]`); if (n) n.focus({preventScroll: true}); }
    else if (q('[data-tlmore]')) tlOpen(tlWho, tlN + TL_PAGE);
    else if ((b = q('[data-tldoll]'))) openAlbum(b.dataset.tldoll);
  });
}
