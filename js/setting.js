/* 音量面板（2026-12-22 使用者：「在主頁做一個設置，我想要調整背景音樂跟音效的聲量大小」「可以跟左上的音樂icon結合一起」）
   按封面左上角的音樂圖示打開（以前按一下是直接開關音樂）；小屋地圖最下面也有一顆，在房間裡不用回封面就能調。
   兩排：背景音樂、音效，各有開關和音量條。1224 第二批多一排「環境音」（js/ambient.js）：下面三顆小鈕分別開關雨聲、風聲、蟲鳴，打開時試聽幾秒。音量和開關都在 js/music.js，只記在這台裝置，不進存檔。
   - 關著的時候去拉音量條，會順便打開（拉了就是想聽）。
   - 音效放開手試聽一聲（js/homefx.js 的 sfxTry）；音樂本來就在放，拉的時候馬上聽得到。 */
(() => {
  const cover = document.getElementById('cover');
  if (!cover || typeof music === 'undefined' || !music.setMusicVol) return;
  const ln = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  // 齒輪：八個齒，中間一個洞
  const TEETH = Array.from({length: 8}, (_, i) => `<path d="M12 5.600V2.800" transform="rotate(${i * 45} 12 12)" stroke-width="3.600"/>`).join('');
  const GEAR = ln(`${TEETH}<circle cx="12" cy="12" r="5.400" stroke-width="3"/>`);
  const IC = {
    music: ln('<path d="M9 17.500V6.500l10-2.300v11"/><circle cx="6.600" cy="17.600" r="2.500"/><circle cx="16.600" cy="15.400" r="2.500"/>'),
    sfx: ln('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9.200a4 4 0 0 1 0 5.600M18 6.600a7.600 7.600 0 0 1 0 10.800"/>'),
    amb: ln('<path d="M7.500 14.500a4 4 0 0 1 .400-8 5 5 0 0 1 9.400 1.300 3.400 3.400 0 0 1-.300 6.700z"/><path d="M8.500 18v2M12 18v2.500M15.500 18v2"/>'),
  };
  const X = '<button class="ac-x" aria-label="關閉"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 3l8 8M11 3l-8 8"/></svg></button>';
  const ROWS = {
    music: {nm: '背景音樂', on: () => music.isOn(), set: v => music.setOn(v), vol: () => music.musicVol(), setVol: v => music.setMusicVol(v)},
    sfx: {nm: '音效', on: () => music.sfxOn(), set: v => music.setSfx(v), vol: () => music.sfxVol(), setVol: v => music.setSfxVol(v)},
  };
  // 環境音（js/ambient.js 排在後面才載入，打開面板時才去看有沒有）：多三顆小鈕，雨聲、風聲、蟲鳴各自開關
  const hasAmb = () => typeof amb !== 'undefined' && !!amb.setVol;
  ROWS.amb = {nm: '環境音', on: () => amb.isOn(), set: v => amb.setOn(v), vol: () => amb.vol(), setVol: v => amb.setVol(v)};
  const pct = r => Math.round(r.vol() * 100);

  const box = document.createElement('div');
  box.className = 'acct sett'; box.hidden = true;
  (document.getElementById('acct') || cover).insertAdjacentElement('afterend', box);
  let from = null;
  const row = k => {
    const r = ROWS[k];
    return `<div class="set-row" data-k="${k}"><div class="set-h">${IC[k]}<b>${r.nm}</b><button type="button" class="roam-tg" role="switch" aria-label="${r.nm}"></button></div>
      <div class="set-v"><input type="range" min="0" max="100" step="5" value="${pct(r)}" aria-label="${r.nm}音量"><output></output></div>${k === 'amb' ? `<div class="set-k">${amb.kinds().map(([id, n]) => `<button type="button" class="set-kb" data-kind="${id}" aria-pressed="false">${n}</button>`).join('')}</div><p class="set-n">下雨天有雨聲，晚上有蟲鳴，花園和陽台有風聲，廚房和浴室也有自己的聲音。咖啡店裡有店裡的聲音，娃娃在屋子裡走路有腳步聲。</p>` : ''}</div>`;
  };
  const paint = () => box.querySelectorAll('.set-row').forEach(e => {
    const r = ROWS[e.dataset.k], on = r.on(), t = e.querySelector('.roam-tg');
    t.classList.toggle('on', on); t.textContent = on ? '開' : '關'; t.setAttribute('aria-checked', on);
    e.classList.toggle('off', !on); e.querySelector('output').textContent = pct(r);
    if (e.dataset.k === 'amb'){ const ks = Object.fromEntries(amb.kinds().map(a => [a[0], a[2]])); e.querySelectorAll('.set-kb').forEach(b => { b.classList.toggle('on', !!ks[b.dataset.kind]); b.setAttribute('aria-pressed', !!ks[b.dataset.kind]); }); }
    const p = pct(r); e.querySelector('input').style.setProperty('--v', `calc(${p}% + ${(12 - p * .24).toFixed(1)}px)`);   // 有顏色的那一段停在鈕的中間
  });
  function open(){
    from = document.activeElement;
    box.innerHTML = `<div class="ac-card" role="dialog" aria-modal="true" aria-label="音樂和音效">${X}<div class="ac-hd">${GEAR}<b>音樂和音效</b></div>${row('music')}${row('sfx')}${hasAmb() ? row('amb') : ''}</div>`;
    box.hidden = false; paint();
    const x = box.querySelector('.ac-x'); x.onclick = close; x.focus({preventScroll: true});
  }
  function close(){
    box.hidden = true; box.innerHTML = '';
    // 從小屋地圖開的：地圖上那顆「音效」可能變了，重畫一次
    if (document.querySelector('#sheet:not([hidden]) [data-sfx]') && typeof mapOpen === 'function') mapOpen();
    else if (from && from.isConnected) from.focus({preventScroll: true});
  }
  box.addEventListener('pointerdown', e => { if (e.target === box) close(); });
  box.addEventListener('keydown', e => { if (e.key === 'Escape'){ e.stopPropagation(); close(); } });
  box.addEventListener('click', e => {
    const kb = e.target.closest('.set-kb');
    if (kb){ const now = kb.classList.contains('on'); amb.setKind(kb.dataset.kind, !now); if (!now && !amb.isOn()) amb.setOn(true); if (!now) amb.setKind(kb.dataset.kind, true); paint(); return; }
    const t = e.target.closest('.roam-tg'); if (!t) return;
    const k = t.closest('.set-row').dataset.k, r = ROWS[k];
    r.set(!r.on()); paint();
    if (k === 'sfx' && r.on() && window.sfxTry) sfxTry();
  });
  box.addEventListener('input', e => {
    const w = e.target.closest('.set-row'); if (!w) return;
    const r = ROWS[w.dataset.k], v = e.target.value / 100;
    r.setVol(v); if (v > 0 && !r.on()) r.set(true);
    paint();
  });
  box.addEventListener('change', e => { const w = e.target.closest('.set-row'); if (w && w.dataset.k === 'sfx' && window.sfxTry) sfxTry(); if (w && w.dataset.k === 'amb' && amb.isOn()) amb.try(); });

  // 音樂圖示右下角疊一個小齒輪，看得出按了可以調
  const b = document.getElementById('coverMusic');
  if (b){
    b.setAttribute('aria-label', '音樂和音效'); b.removeAttribute('aria-pressed'); b.setAttribute('aria-haspopup', 'dialog');
    b.insertAdjacentHTML('beforeend', `<i class="set-gear" aria-hidden="true">${GEAR}</i>`);
    b.addEventListener('click', open);
  }
  // 小屋地圖最下面，排在「小窩指南」上面
  if (typeof mapOpen === 'function'){
    const prev = mapOpen;
    mapOpen = function(){
      const r = prev.apply(this, arguments);
      const hm = document.querySelector('#sheet .hm');
      if (hm && !VISIT && !hm.querySelector('[data-setopen]')){
        const h = `<button type="button" class="btn gd-in" data-setopen="1">${GEAR}<span>音樂和音效</span></button>`, g = hm.querySelector('[data-gdopen]');
        if (g) g.insertAdjacentHTML('beforebegin', h); else hm.insertAdjacentHTML('beforeend', h);
      }
      return r;
    };
    document.getElementById('sheet').addEventListener('click', e => { if (e.target.closest('[data-setopen]')) open(); });
  }
})();
