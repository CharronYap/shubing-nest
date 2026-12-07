/* 旅行明信片、回家合照的姿勢（FIX-09，2026-12-03）
   以前明信片上每一隻都正面站好。現在照「這張是哪裡、這一隻的個性、跟誰一起去」抽一個姿勢：
   - 地方：每一張明信片一組常見的動作（池塘邊低頭看水、燈塔前背對鏡頭看海、陽傘下躺著、放風箏的草地跳起來…）。
   - 個性（DOLL_TRAIT）：薯餅愛發呆，常背對鏡頭看風景、躺著；蛋黃哥懶，常躺、不跳；彈跳豬、龍龍愛跳；貓咪老師常低頭（在吃）；
     史努比愛演，常正面、歪頭；皮蛋黏人，兩隻一起時常轉向對方；火腿四隻腳站著，不躺。
   - 旅伴：兩隻一起的明信片，可能面對面聊天、往同一邊走、一起背對鏡頭看風景，或各做各的。全家福人多，只做不會擠到別隻的小動作。
   - 回家合照（big）：信上寫「都有看鏡頭」，所以只有正面、轉一點點、歪頭、跳起來，不背對、不躺。
   畫法只用原本的圖：正面 png、3D 的六隻用旋轉圖（img/spin，第 6 格臉朝右、12 背對、18 臉朝左）、整隻轉角度、左右翻、往上跳。
   不拉長、不壓扁（不變形）；躺下來照每隻身體實際的範圍（TVZ_BOX）貼回地面；會超出明信片邊、會疊到旁邊那隻的姿勢不用（不穿模）。
   舊照片不重寫：
   - 明信片的信：出門時每張先抽一個號碼（o.pcs[i].z），寄到時寫進信的代號「;pz=號碼」（z= 已經是 FIX-03 的時間）。舊信沒有 pz，照舊正面站好。
   - 回家合照：用這一趟的 id 算號碼。id 裡有出門的時間，TVZ_FROM 以前出門的照舊正面（搬去雲端舊合照也不用另外存）。
   - 相簿裡「收集到的明信片」那一格（每隻一張、不是哪一次寄來的）照舊正面。
   同一個號碼在每一台裝置、每次打開都畫一樣（不用 Math.random）。房間裡拍的照片照舊是按快門那一刻的樣子（2026-11-28 使用者說要隨手抓拍），這裡不管。 */
const TVZ_FROM = Date.UTC(2026, 11, 2, 19, 30);   // 2026-12-03 03:30（台灣）以後出門的回家合照才有姿勢
// 每隻 png 裡身體實際的範圍（左、上、右、下，佔圖的 %；png 都是正方形）。躺下來要貼地面用
const TVZ_BOX = {sloth: [8, 17, 92, 84.8], egg: [15.2, 8, 84.8, 92.9], dog: [8, 9.8, 92, 91.1], moodeng: [8, 22.3, 92, 78.6],
  nyanko: [18.8, 8, 81.3, 93.8], dino: [8.9, 17, 84.8, 83.9], snoopy: [10.7, 8.9, 89.3, 92], piggy: [12.5, 11.6, 87.5, 88.4]};
const TVZ_LIE = ['sloth', 'egg', 'nyanko', 'dino', 'snoopy'];   // 可以躺的（皮蛋、彈跳豬、火腿四隻腳站著，轉九十度像翻倒）
// 每一張明信片常見的動作和權重。f 正面、t 轉一點點、s 側身、b 背對看風景、d 低頭、g 歪頭、j 跳起來、l 躺著
const TVZ_SCENE = {
  park: ['b2 l2 t2 f2', 'd3 b2 s2 f1', 'j3 b2 s1 f1'],
  beach: ['l3 f2 t2', 'd3 j1 s2 f1', 'b3 s1 f1'],
  market: ['s2 d2 f2 t1', 'b2 s2 f2', 'j2 d2 s1 f1'],
  onsen: ['l2 b2 f2', 'b2 s2 t2 f1', 'l3 f2 g1'],
  paris: ['l2 f2 t2'], pisa: [null, 's3 f1'], istanbul: [null, 'f2 t2 g2'], fuji: ['b3 f1 t1'],
  reykjavik: [null, null, 'b3 s1', 'f3 t2 g1'], taipei: ['b2 g2 f1'], kl: [null, null, 'b2 g2 f1'],
  // 蛋蛋島第二批（js/eggtrip2.js）：看傳送門、背對看燈塔、低頭舔糖霜；跳上甜甜圈、低頭挑巧克力；躺在雲上、看氣球飛走；低頭聞花、躺在彩虹旁邊
  egmbeach: ['d2 s2 b1 f1', 'b3 l2 f1', 'd3 j1 f1'], egmsweet: ['j2 d2 f1', 'd3 s1 f1', 's2 j2 f1'],
  egmsky: ['l2 j2 f1', 'b2 j2 f1', 'b3 f1 t1'], egmgarden: ['d2 s2 f2', 'l3 b1 f1', 'j2 s2 f1'],
  // 蛋蛋島第三批（js/eggtrip3.js）：背對看玩具屋、歪頭看玩具、看門外的山路；側身走山路、背對看梯子、躺在帳篷旁；跳在彩旗下、坐旋轉木馬、背對看摩天輪；
  // 背對看大樹、低頭看香菇、在燈泡下跳
  egmtoy: ['b2 s2 f1', 'g2 d2 f2', 'b3 s1 f1'], egmquest: ['s2 j1 b2 f1', 'b2 j2 f1', 'b3 l1 f1'],
  egmpark: ['f2 j2 g1', 'g2 s2 f1', 'b2 j2 f1'], egmwood: ['b2 s2 f1', 's2 d2 f1', 'j2 l1 f2 g1'],
  // 第四批（2026-12-04）：音樂會站跳舞、海底站在水裡飄、宇宙站飄起來、城市站看高塔
  egmmusic: ['f2 j2 g1', 'j2 s2 f1', 'g2 b2 f1'], egmsea: ['j2 f2 g1', 's2 b2 f1', 'd2 f2 g1'],
  egmspace: ['b2 j2 f1', 'f2 j2 s1', 'b3 g1 f1'], egmcity: ['b2 f2 g1', 's2 f2 g1', 'b3 s1 f1'],
  // 第五批（2026-12-04）：側身走山路、歪頭看王冠、背對看煙火；背對看工廠、低頭看輸送帶、跟發條兔一起跳；背對看一整面牆的鐘、歪頭看布穀鳥、背對看時光機；
  // 背對看礦坑洞口、坐礦車跳、低頭看寶石洞裡的巧克力
  egmsummit: ['s2 b2 j1 f1', 'g2 f2 j1', 'b3 j2 f1'], egmfactory: ['b2 s2 f1', 'd2 g2 f1', 'j3 g1 f1'],
  egmclock: ['b2 g2 f1', 'g2 j1 f2', 'b2 s2 f1'], egmmine: ['b2 s2 f1', 'f2 j2 g1', 'b2 d2 l1 f1'],
  // 第六批（2026-12-04）：側身沿著巧克力河走、跳著躲巧克力壺、背對看城堡；歪頭看禮物、跟著拉炮跳、躺在禮物山上；背對看工廠、在輸送帶上跳、低頭看檢查站；
  // 看票閘跳過去、背對看號誌燈、背對看星光列車；抬頭看熱氣球、追風箏跳、躺在吊籃旁邊
  egmchocolab: ['s2 b2 f1', 'j2 g2 f1', 'b2 g1 f2'], egmgiftroom: ['g2 d2 f1', 'j2 f2 g1', 'l1 j2 f2'], egmdream: ['b2 g2 f1', 'j2 s2 f1', 'd2 g2 f1'],
  egmstation: ['f2 g2 j1', 'b2 s2 f1', 'b2 g2 f1'], egmmeadow: ['g2 b2 f1', 'j2 f2 s1', 'f2 l1 g2'],
};
const TVZ_ABROAD = 'f3 t2 b2 s1 j1';
// 個性：乘在權重上
const TVZ_LIKE = {
  sloth: {b: 2, l: 2, j: .3}, egg: {l: 3, b: 2, j: 0, s: .6}, dog: {s: 1.5, d: 1.5}, moodeng: {j: 3, g: 1.5},
  nyanko: {d: 2, s: 1.5}, dino: {j: 2, s: 1.3}, snoopy: {f: 2, g: 2, l: 1.5}, piggy: {f: 1.5, t: 1.5, l: 0},
};
// 固定的亂數：同一個號碼每次抽到一樣
function tvzRnd(seed){
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const tvzHash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) % 99991 + 1; };
const tvzNew = () => 1 + Math.floor(Math.random() * 99990);   // 出門時每張明信片抽一個
// 回家合照的號碼：這一趟 id（'t' + 出門的秒數 36 進位 6 碼 + 娃娃）在 TVZ_FROM 以後才有
function tvPicZ(x){
  if (!x) return 0;
  const m = /^t([0-9a-z]{6})([a-z]+)$/.exec(String(x.id || ''));
  if (!m || !DOLL_NAME[m[2]]) return 0;
  return parseInt(m[1], 36) * 1000 >= TVZ_FROM ? tvzHash(x.id) : 0;
}
const tv3D = d => typeof SPIN === 'object' && !!SPIN[d];
// 最多轉幾格：龍龍的臉長在大圓身體正面，轉到側面、背面只剩一顆綠色的球，所以最多轉 2 格（30 度），也不背對
const TVZ_TURN = {dino: 2};
const tvzFr = (d, s, n) => { const m = Math.min(n, TVZ_TURN[d] || 12); return s > 0 ? m : (24 - m) % 24; };
const tvFace = d => (typeof SPIN_FLAT === 'object' && SPIN_FLAT[d]) || 'r';   // 沒有 3D 的兩隻：圖本來臉朝哪邊
function tvzPick(r, list){
  const sum = list.reduce((a, x) => a + x[1], 0); if (!(sum > 0)) return 'f';
  let v = r() * sum; for (const [k, w] of list){ v -= w; if (v <= 0) return k; }
  return list[list.length - 1][0];
}
// 一隻娃娃可以做的動作，照地方、個性調權重；allow 是這個位置允許的
function tvzMoods(p, c, d, allow){
  const sc = (TVZ_SCENE[p] || [])[c] || (TV_PLACES[p] && TV_PLACES[p].abroad ? TVZ_ABROAD : 'f2 t2 s1 b1');
  const like = TVZ_LIKE[d] || {};
  return sc.split(' ').map(x => [x[0], +x.slice(1)]).concat([['f', .6], ['t', .4]])
    .filter(([k]) => allow.includes(k) && !(k === 'l' && !TVZ_LIE.includes(d)) && !(k === 'b' && (!tv3D(d) || TVZ_TURN[d])))
    .map(([k, w]) => [k, w * (like[k] === undefined ? 1 : like[k])]);
}
/* 一隻的姿勢 → 畫法：fr 旋轉圖第幾格（null = 用正面 png）、mir 左右翻、rot 轉幾度、ox oy 挪多少（佔圖的 %）、org 轉的中心（%）、jump、lie
   dir：臉朝右 1、朝左 -1、0 不指定（自己抽） */
function tvzLook(d, k, dir, r){
  const D = tv3D(d), sgn = dir || (r() < .5 ? -1 : 1), o = {k, fr: null, mir: false, rot: 0, ox: 0, oy: 0, org: [50, 100]};
  const faceTo = s => { if (D) o.fr = tvzFr(d, s, 6); else o.mir = (tvFace(d) === 'r') !== (s > 0); };
  if (k === 't'){ if (D) o.fr = tvzFr(d, sgn, 3); else o.mir = r() < .5; }
  else if (k === 's') faceTo(sgn);
  else if (k === 'b') o.fr = TVZ_TURN[d] ? tvzFr(d, sgn, 12) : 12;
  else if (k === 'd'){ if (D) o.fr = tvzFr(d, sgn, 2); else o.mir = (tvFace(d) === 'r') !== (sgn > 0); o.rot = sgn * 11; }
  else if (k === 'g'){ o.rot = sgn * (5 + r() * 3); if (!D) o.mir = r() < .5; }
  else if (k === 'j'){ o.jump = 1; o.oy = -14; if (!D) o.mir = r() < .5; o.rot = sgn * 4; }
  else if (k === 'l'){
    // 躺下：繞身體中間轉九十度，再往下挪，讓轉過來的身體底下貼著原本腳底那一條線
    const [l, t, rr, b] = TVZ_BOX[d] || [10, 10, 90, 90], cx = (l + rr) / 2, cy = (t + b) / 2;
    o.lie = 1; o.org = [cx, cy]; o.rot = sgn * 90; o.oy = b - (cy + (rr - l) / 2);
    o.span = [cx - (b - t) / 2, cx + (b - t) / 2];   // 躺下來左右佔到哪（佔圖寬的 %）
  }
  return o;
}
// 這張卡上每一隻的姿勢（跟 tvCardLayout 的順序一樣）。z 是號碼，沒有（舊的、相簿收集那一格）就全部 null
function tvPoses(p, c, L, big, z){
  if (!(z > 0) || !L.length) return L.map(() => null);
  const r = tvzRnd(z * 7919 + c * 31 + String(p).length), n = L.length;
  if (big) return L.map(o => tvzLook(o.d, tvzPick(r, tvzMoods(p, c, o.d, 'ftgj').map(([k, w]) => [k, k === 'f' ? w * 2.5 : w])), 0, r));
  if (n === 1){
    const o = L[0], k = tvzPick(r, tvzMoods(p, c, o.d, 'ftsbdgjl')), ps = tvzLook(o.d, k, 0, r);
    // 躺下來會超出明信片左右邊就換一個
    if (ps.lie){ const x0 = o.left + (ps.span[0] / 100 - .5) * o.width, x1 = o.left + (ps.span[1] / 100 - .5) * o.width; if (x0 < 2 || x1 > 98) return [tvzLook(o.d, 's', 0, r)]; }
    return [ps];
  }
  if (n === 2){
    // 兩隻：L[0] 在左邊。面對面聊天／往同一邊走／一起看風景／各做各的（不躺，躺下來會壓到旁邊那隻）
    const [A, B] = L, chat = (A.d === 'dog' || B.d === 'dog') ? 4.5 : 3;   // 皮蛋黏人，常轉向對方
    const view = (TVZ_SCENE[p] || [])[c] && /b[2-9]/.test(TVZ_SCENE[p][c]) ? 2.5 : .8;
    const how = tvzPick(r, [['chat', chat], ['walk', 1.6], ['view', view], ['own', 2]]);
    if (how === 'chat') return [tvzLook(A.d, 's', 1, r), tvzLook(B.d, 's', -1, r)];
    if (how === 'walk'){ const s = r() < .5 ? -1 : 1, a = tvzLook(A.d, 's', s, r), b = tvzLook(B.d, 's', s, r); (s > 0 ? a : b).oy = -4; a.k = b.k = 'w'; return [a, b]; }
    if (how === 'view') return L.map(o => { const back = tv3D(o.d) && !TVZ_TURN[o.d]; return tvzLook(o.d, back ? 'b' : 's', back ? 0 : (o === A ? 1 : -1), r); });
    return L.map((o, i) => tvzLook(o.d, tvzPick(r, tvzMoods(p, c, o.d, 'ftsdgj')), i ? -1 : 1, r));
  }
  // 三隻以上（全家福）：大部分正面，偶爾轉一點、歪頭、跳一下；不背對、不躺、不低頭（人多會擠到）
  return L.map(o => tvzLook(o.d, tvzPick(r, tvzMoods(p, c, o.d, 'ftgj').map(([k, w]) => [k, k === 'f' ? w * 3 : w])), 0, r));
}
// 畫面上：一隻娃娃裡面的圖（外框 .tvpc-d 一樣是腳底中間定位）
// look：這一隻那一趟穿什麼（2026-12-04，js/tvlook.js）。有穿的話整隻連衣服一起轉，姿勢先經過 tvzDress（只用正面的圖）
function tvzImg(d, ps, look){
  const alt = DOLL_NAME[d] || '';
  const dz = look && typeof dollPic === 'function' ? dollPic(d, look) : '';
  if (/^<span class="dz">/.test(dz)){
    const tf = ps ? ` style="transform-origin:${ps.org[0]}% ${ps.org[1]}%;transform:translate(${ps.ox}%,${ps.oy}%) rotate(${ps.rot}deg)${ps.mir ? ' scaleX(-1)' : ''}"` : '';
    return dz.replace('<span class="dz">', `<span class="dz"${tf}>`).replace('<img src="' + SPR[d] + '" alt="">', `<img src="${SPR[d]}" alt="${alt}">`);
  }
  if (!ps) return `<img src="${SPR[d]}" alt="${alt}">`;
  const tf = `transform-origin:${ps.org[0]}% ${ps.org[1]}%;transform:translate(${ps.ox}%,${ps.oy}%) rotate(${ps.rot}deg)${ps.mir ? ' scaleX(-1)' : ''}`;
  if (ps.fr === null || !tv3D(d)) return `<img src="${SPR[d]}" alt="${alt}" style="${tf}">`;
  const S = SPIN[d], f = ps.fr;
  // 旋轉圖 6×4 格；外面留一張看不見的正面 png 撐住大小。皮蛋的旋轉圖取景比較遠，照 spin.js 的 fit 放大挪回來
  return `<img src="${SPR[d]}" alt="${alt}" style="visibility:hidden"><span class="tvpc-sp" style="${tf}"><span style="background-image:url('${S.src}');background-position:${(f % 6) * 20}% ${Math.floor(f / 6) * 100 / 3}%${S.fit ? `;transform:${S.fit}` : ''}"></span></span>`;
}
const tvzCls = ps => (ps ? ` pz-${ps.k}${ps.jump ? ' pz-up' : ''}${ps.lie ? ' pz-lie' : ''}` : '');
// 存成照片（tvCardShot）用：在 canvas 上照同一份姿勢畫一隻。x、y、w、h 是正面 png 在照片上的框
// lay：帽子、衣服（tvLkLayers 的，每一層的 img 已經載好放在 .im）。穿衣服的一定是正面的圖（tvzDress）
function tvzDrawFlat(ctx, im, w, h, lay){
  const L = (lay || []).filter(l => l.im && l.im.naturalWidth), one = l => {
    ctx.save(); ctx.translate(w * (l.x + l.w / 2), h * (l.y + l.h / 2)); if (l.rot) ctx.rotate(l.rot * Math.PI / 180);
    ctx.drawImage(l.im, -w * l.w / 2, -h * l.h / 2, w * l.w, h * l.h); ctx.restore();
  };
  L.filter(l => l.z < 0).forEach(one);
  ctx.drawImage(im, 0, 0, w, h);
  L.filter(l => l.z > 0).forEach(one);
}
function tvzDraw(ctx, d, ps, im, x, y, w, h, lay){
  if (!ps){ ctx.save(); ctx.translate(x, y); tvzDrawFlat(ctx, im, w, h, lay); ctx.restore(); return; }
  ctx.save();
  ctx.translate(x + w * (ps.ox + ps.org[0]) / 100, y + h * (ps.oy + ps.org[1]) / 100);
  if (ps.rot) ctx.rotate(ps.rot * Math.PI / 180);
  if (ps.mir) ctx.scale(-1, 1);
  ctx.translate(-w * ps.org[0] / 100, -h * ps.org[1] / 100);
  const sp = ps.fr !== null && tv3D(d) && typeof phSpinImg === 'object' ? phSpinImg[d] : null;
  if (sp && sp.naturalWidth){
    const cw = sp.naturalWidth / 6, ch = sp.naturalHeight / 4, f = ps.fr;
    const m = /translate\((-?[\d.]+)%,\s*(-?[\d.]+)%\)\s*scale\(([\d.]+)\)/.exec(SPIN[d].fit || '');
    const sc = m ? +m[3] : 1, tx = m ? +m[1] / 100 * w : 0, ty = m ? +m[2] / 100 * w : 0, s = w * sc;
    ctx.drawImage(sp, (f % 6) * cw, Math.floor(f / 6) * ch, cw, ch, w / 2 - s / 2 + tx, w / 2 - s / 2 + ty, s, s);
  } else tvzDrawFlat(ctx, im, w, h, lay);
  ctx.restore();
}
