/* 存檔備份（2026-12-20）：封面右上角「備份」，沒網路、沒登入也能用。
   - 存一份備份：把現在用的這份存檔（訪客或帳號的都可以）存成一個 .json 檔。手機上叫出分享選單（存到「檔案」、傳 LINE、AirDrop），
     電腦直接下載。也可以複製成一段文字。
   - 從備份拿回來：選那個檔案，或貼上那段文字。先給玩家看備份是哪一天的、有多少幣，按「換成這份」才換。
     換之前，現在的進度先放在 BK_UNDO 這個鍵，同一個視窗可以「換回剛剛的進度」。
   - 有登入帳號：換好的存檔標成「比雲端新」（t 是現在、base 照舊），重新整理後 js/account.js 會照平常的規則傳上雲端。
   - 訪客另外有一包「全部都留」的舊紀錄（js/keep.js 的 KEEP_KEY），也一起放進備份、一起拿回來；帳號的那一包本來就在雲端，不用帶。 */
(function () {
  const btnHost = document.getElementById('cover'); if (!btnHost) return;
  const BK_UNDO = 'shubingNest.undo';
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5h11l3.5 3.5v11a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19V6A1.5 1.5 0 0 1 6 4.5z"/><path d="M8 4.5v4.5h7V4.5"/><rect x="8" y="13" width="8" height="5.5" rx="1"/></svg>';
  const X = '<button class="ac-x" aria-label="關閉"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 3l8 8M11 3l-8 8"/></svg></button>';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const when = t => { const d = new Date(t); return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const who = () => (typeof acctUid === 'function' ? acctUid() : '');
  const keepK = u => 'shubingNest.keep.v1' + (u ? '.u.' + u : '');
  const tell = t => { try { toast(t); } catch (e) {} };

  const btn = document.createElement('button');
  btn.className = 'cv-acct cv-bkp'; btn.id = 'coverBackup'; btn.type = 'button';
  btn.setAttribute('aria-label', '存檔備份');
  btn.innerHTML = ICON + '<span>備份</span>';
  btnHost.appendChild(btn);
  btnHost.classList.add('has-bkp');

  const box = document.createElement('div');
  box.className = 'acct bkp'; box.hidden = true;
  (document.getElementById('acct') || btnHost).insertAdjacentElement('afterend', box);
  const open = html => {
    box.innerHTML = `<div class="ac-card" role="dialog" aria-modal="true" aria-label="存檔備份">${X}${html}</div>`;
    box.hidden = false;
    box.querySelector('.ac-x').onclick = close;
  };
  const close = () => { box.hidden = true; box.innerHTML = ''; };
  box.addEventListener('pointerdown', e => { if (e.target === box) close(); });
  btn.addEventListener('click', () => home());

  // 備份的內容
  function pack() {
    try { if (typeof saveFlush === 'function') saveFlush(); } catch (e) {}
    const u = who();
    let keep = null;
    if (!u) { try { const k = localStorage.getItem(keepK('')); if (k) keep = JSON.parse(k); } catch (e) {} }
    return { app: 'shubing-nest', kind: 'backup', ver: 1, at: Date.now(), nestV: typeof NEST_V === 'string' ? NEST_V : '', acct: u ? 1 : 0, save: JSON.parse(JSON.stringify(S)), keep };
  }
  const fileName = t => { const d = new Date(t); return `小窩存檔-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`; };
  const coinsOf = s => (s && typeof s.coins === 'number' ? s.coins : 0);
  const dollsOf = s => (s && s.dollN ? Object.keys(s.dollN).filter(k => s.dollN[k] > 0).length : 0);

  function home(msg) {
    const u = who();
    let undo = null; try { undo = JSON.parse(localStorage.getItem(BK_UNDO) || 'null'); } catch (e) {}
    const canUndo = undo && undo.acct === u && undo.save;
    open(`<div class="ac-hd">${ICON}<b>存檔備份</b></div>
      <p class="ac-p">${u ? '有登入帳號，進度本來就會存上雲端。想多留一份在手邊，也可以存成檔案。'
        : '現在沒有登入，進度只存在這個瀏覽器裡。清掉瀏覽器資料、換手機之前，先存一份備份。'}</p>
      ${msg ? `<p class="ac-p bk-msg" role="status">${esc(msg)}</p>` : ''}
      <div class="bk-row"><button class="ac-b" data-a="save">存一份備份</button><button class="ac-b ghost" data-a="load">從備份拿回來</button></div>
      <button class="ac-link" data-a="copy">複製成文字</button>
      ${canUndo ? `<button class="ac-link" data-a="undo">換回剛剛的進度（${when(undo.at)} 之前那份）</button>` : ''}`);
    box.querySelector('[data-a=save]').onclick = saveFile;
    box.querySelector('[data-a=load]').onclick = () => pick();
    box.querySelector('[data-a=copy]').onclick = copyText;
    const ub = box.querySelector('[data-a=undo]'); if (ub) ub.onclick = () => confirmUse(undo, true);
  }

  async function saveFile() {
    const p = pack(), name = fileName(p.at);
    const blob = new Blob([JSON.stringify(p)], { type: 'application/json' });
    const touch = matchMedia('(pointer:coarse)').matches;
    if (touch && navigator.canShare && window.File) {
      const f = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f], title: '小窩存檔' }); home('存好了。換手機時，在新的手機打開小窩，按「從備份拿回來」選這個檔案。'); return; }
        catch (e) { if (e && e.name === 'AbortError') return; }
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    home(`存成「${name}」了，在下載的資料夾裡。`);
  }

  async function copyText() {
    const t = JSON.stringify(pack());
    try { await navigator.clipboard.writeText(t); home('複製好了。貼到備忘錄或傳給自己存著，要拿回來時貼上就好。'); }
    catch (e) { home('這個瀏覽器不能直接複製，改用「存一份備份」存成檔案。'); }
  }

  function pick(err) {
    open(`<div class="ac-hd">${ICON}<b>從備份拿回來</b></div>
      <p class="ac-p">選之前存的備份檔，或貼上複製的那段文字。選好會先給你看是哪一天的，確定了才會換。</p>
      ${err ? `<p class="ac-err" role="alert">${esc(err)}</p>` : ''}
      <label class="ac-b bk-file">選備份檔<input type="file" accept=".json,application/json,text/plain" hidden></label>
      <textarea class="bk-txt" rows="3" placeholder="或把備份的文字貼在這裡" aria-label="備份的文字"></textarea>
      <div class="bk-row"><button class="ac-b ghost" data-a="back">回上一步</button><button class="ac-b" data-a="go">用貼上的文字</button></div>`);
    const inp = box.querySelector('input[type=file]');
    inp.onchange = () => { const f = inp.files && inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => read(String(r.result)); r.onerror = () => pick('讀不到這個檔案'); r.readAsText(f); };
    box.querySelector('[data-a=back]').onclick = () => home();
    box.querySelector('[data-a=go]').onclick = () => { const t = box.querySelector('.bk-txt').value.trim(); if (!t) { pick('還沒有貼上文字'); return; } read(t); };
  }

  function read(text) {
    let p = null;
    try { p = JSON.parse(text); } catch (e) {}
    const s = p && p.save;
    if (!p || p.app !== 'shubing-nest' || !s || s.v !== 1 || !s.home) { pick('這不是小窩的備份，或是內容不完整'); return; }
    confirmUse(p, false);
  }

  function confirmUse(p, isUndo) {
    const s = p.save;
    open(`<div class="ac-hd">${ICON}<b>${isUndo ? '換回剛剛的進度' : '換成這份備份？'}</b></div>
      <p class="ac-p">${isUndo ? '這是上次換備份之前' : '這份備份存於'} <b>${when(p.at)}</b>，有 <b>${coinsOf(s)}</b> 枚幣、<b>${dollsOf(s)}</b> 隻娃娃。</p>
      <p class="ac-p">現在是 <b>${coinsOf(S)}</b> 枚幣、<b>${dollsOf(S)}</b> 隻娃娃。換了以後，現在的進度會被蓋掉${isUndo ? '' : '（換完還可以在這裡換回來一次）'}。${who() ? '換好會再存上雲端。' : ''}</p>
      <div class="bk-row"><button class="ac-b ghost" data-a="no">先不要</button><button class="ac-b" data-a="yes">換成這份</button></div>`);
    box.querySelector('[data-a=no]').onclick = () => home();
    box.querySelector('[data-a=yes]').onclick = () => use(p, isUndo);
  }

  function use(p, isUndo) {
    const u = who();
    const data = JSON.parse(JSON.stringify(p.save));
    data.t = Date.now();
    if (S.base) data.base = S.base; else delete data.base;   // 跟雲端的關係照現在這份：比雲端新，重新整理後傳上去
    try {
      if (!isUndo) localStorage.setItem(BK_UNDO, JSON.stringify({ at: Date.now(), acct: u, save: JSON.parse(JSON.stringify(S)), keep: !u ? JSON.parse(localStorage.getItem(keepK('')) || 'null') : null }));
      else localStorage.removeItem(BK_UNDO);
      if (typeof lockSave === 'function') lockSave();
      try { nestAway = true; } catch (e) {}   // 這一頁之後不再寫存檔（離開頁面時的 writeLocal 也不寫），免得蓋掉剛換好的
      localStorage.setItem(typeof saveKeyFor === 'function' ? saveKeyFor(u) : 'shubingNest.v1', JSON.stringify(data));
      if (!u) { if (p.keep) localStorage.setItem(keepK(''), JSON.stringify(p.keep)); else localStorage.removeItem(keepK('')); }   // 訪客的舊紀錄跟著存檔一起換，兩邊才對得上
    } catch (e) {
      tell('這台裝置的空間不夠，沒有換成功');
      return;
    }
    try { sessionStorage.setItem('shubingNest.msg', isUndo ? '換回剛剛的進度了' : '換成備份的進度了'); } catch (e) {}
    location.reload();
  }
})();
