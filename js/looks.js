/* 帽子、配件的圖、戴在哪裡：從薯餅蛋蛋島 js/cosmetics.js 複製過來（2026-11-25 那一版，commit 5b53aff）
   複製的段落：畫 SVG 的小工具、GRAD、TOY_FACE、ACCESSORY_PLACE、ACCESSORY_TUNING、accTune、ACCESSORY_SVG
   衣服（14 套）不在這裡：1203-164 起小窩自己畫，在 js/outfit.js
   改的地方：拿掉 export，整段包起來（蛋蛋島的小工具叫 S，跟小窩的存檔 S 同名）；TOY_FACE 加龍龍（dino）
   蛋蛋島那邊調了位置，要同步時整段重新複製，再把下面「小窩加的」補回去 */
const LOOKS = (() => {
// ---------- 畫 SVG 的小工具 ----------
const S = (d, f, s, w) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w || 1.6}" stroke-linejoin="round" stroke-linecap="round"/>`;
const L = (d, s, w, o) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" opacity="${o == null ? 1 : o}"/>`;
const C = (cx, cy, r, f, s, w) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w || 1.4}"` : ''}/>`;
function star(cx, cy, r, f, s, w) {
  let p = '';
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(2) + ' ' + (cy + rr * Math.sin(a)).toFixed(2) + ' '; }
  return S(p + 'Z', f, s || 'none', w || 0);
}
// 五瓣小花
function flower(cx, cy, r, petal, mid, edge) {
  let o = '';
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; o += C((cx + r * 0.62 * Math.cos(a)).toFixed(2), (cy + r * 0.62 * Math.sin(a)).toFixed(2), (r * 0.5).toFixed(2), petal, edge, r * 0.16); }
  return o + C(cx, cy, (r * 0.38).toFixed(2), mid);
}
// 齒輪外形
function gearPath(cx, cy, R, r, n) {
  let p = '';
  for (let i = 0; i < n * 4; i++) {
    const a = (i / (n * 4)) * Math.PI * 2 - Math.PI / 2, rr = (i % 4 === 1 || i % 4 === 2) ? R : r;
    p += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(2) + ' ' + (cy + rr * Math.sin(a)).toFixed(2) + ' ';
  }
  return p + 'Z';
}
const lg = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
// 配件共用的漸層（每張 SVG 自己帶一份，畫成圖片時不會互相影響）
const GRAD = '<defs>' + [
  lg('gW', [[0, '#ffffff'], [0.55, '#f3f0fa'], [1, '#cfc8e2']]),
  lg('gR', [[0, '#ffd2cf'], [0.45, '#ff5a5a'], [1, '#c42a2a']]),
  lg('gY', [[0, '#fff8c4'], [0.45, '#ffd23c'], [1, '#e48a00']]),
  lg('gK', [[0, '#ffd0e6'], [0.45, '#ff86bd'], [1, '#f0468f']]),
  lg('gD', [[0, '#6a5e9a'], [0.5, '#2c2648'], [1, '#141024']]),
  lg('gC', [[0, '#fffdf5'], [0.6, '#fbf0d6'], [1, '#e6d2a6']]),
  '<radialGradient id="gGlass" cx=".42" cy=".38" r=".62"><stop offset="0" stop-color="#e8f6ff" stop-opacity=".08"/><stop offset=".75" stop-color="#bfe0ff" stop-opacity=".22"/><stop offset="1" stop-color="#8ec4ff" stop-opacity=".5"/></radialGradient>',
  lg('gRain', [[0, '#ff6f9f'], [0.25, '#ffc21a'], [0.5, '#63c94f'], [0.75, '#5b8ef0'], [1, '#9a5cf0']], 1, 1),
].join('') + '</defs>';
const WS = '#8b86a6';

// ---------- 配件戴在哪裡 ----------
// 每隻玩偶的臉在照片裡的位置（0–1，照「照片裡玩偶不透明部分的外框」量）：
//   x 臉的中心（左右）、top 頭頂、eyes 眼睛那一排、cheeks 臉頰、w 臉有多寬（佔玩偶寬度的比例）
const TOY_FACE = {
  dog:     { x: 0.5,  top: 0.03, eyes: 0.55, cheeks: 0.7,  w: 0.72 },
  sloth:   { x: 0.5,  top: 0.02, eyes: 0.33, cheeks: 0.44, w: 0.4 },
  egg:     { x: 0.5,  top: 0.02, eyes: 0.27, cheeks: 0.37, w: 0.72 },
  piggy:   { x: 0.35, top: 0.28, eyes: 0.36, cheeks: 0.62, w: 0.55 },  // 火腿（存錢豬）：2026-12-08 換成 3D 掃描的新圖後重量；3/4 側面，頭在左邊
  nyanko:  { x: 0.48, top: 0.08, eyes: 0.53, cheeks: 0.62, w: 0.8 },   // 3D 掃描，使用者取景（11/25 工作單32）：俯角 36°、拉近，臉在中間偏下
  moodeng: { x: 0.5,  top: 0.05, eyes: 0.3,  cheeks: 0.62, w: 0.86 },
  snoopy:  { x: 0.46, top: 0.04, eyes: 0.5,  cheeks: 0.64, w: 0.72 },
};
// 每種配件的基本位置：anchor = 對齊臉的哪一條線；size = 寬度（臉寬的幾倍）；ay = 配件圖的哪個高度對齊那條線（0 上緣、1 下緣）；
// dx = 往右挪（臉寬的幾倍）
const ACCESSORY_PLACE = {
  crown:  { anchor: 'top',    size: 0.92, ay: 0.72, dx: 0 },
  chef:   { anchor: 'top',    size: 1.0,  ay: 0.78, dx: 0 },
  halo:   { anchor: 'top',    size: 1.05, ay: 0.95, dx: 0 },
  bow:    { anchor: 'top',    size: 0.66, ay: 0.4,  dx: 0.36 },
  shades: { anchor: 'eyes',   size: 1.05, ay: 0.45, dx: 0 },
  blush:  { anchor: 'cheeks', size: 1.08, ay: 0.5,  dx: 0 },
  clip:         { anchor: 'top',  size: 0.5,  ay: 0.45, dx: 0.34 },
  bunny:        { anchor: 'top',  size: 0.95, ay: 0.88, dx: 0 },
  beret:        { anchor: 'top',  size: 0.95, ay: 0.7,  dx: 0.05 },
  heartglasses: { anchor: 'eyes', size: 1.05, ay: 0.45, dx: 0 },
  tophat:       { anchor: 'top',  size: 0.72, ay: 0.86, dx: 0 },
  flowers:      { anchor: 'top',  size: 1.05, ay: 0.62, dx: 0 },
  eggshell:     { anchor: 'top',  size: 0.95, ay: 0.78, dx: 0 },
  santa:        { anchor: 'top',  size: 1.0,  ay: 0.8,  dx: 0 },
};
// ★ 微調設定檔：某隻玩偶戴某個配件時，位置 / 大小不對就改這裡 ★
//   （小窩 1203-164 起，戴在頭上的帽子、花圈、光環、髮箍、冬青不看這張表，看下面「小窩加的」的 SEAT）
//   offsetX / offsetY：往右 / 往下挪多少（玩偶寬 / 高的比例，例如 0.05 = 挪 5%；負數 = 往左 / 往上）
//   scale：大小（1 = 原本，1.2 = 大 20%）
//   rot：轉幾度（順時針為正，負數往左轉；以配件正中間為中心，跟飾品對齊台一樣）
const ACCESSORY_TUNING = {
  dog:     { crown: { offsetX: -0.198, offsetY: 0.116, scale: 0.9, rot: -5 },
             chef: { offsetX: -0.205, offsetY: 0.143, scale: 0.82, rot: 0 },
             halo: { offsetX: -0.16, offsetY: 0.093, scale: 1, rot: 0 },
             bow: { offsetX: -0.477, offsetY: 0.2, scale: 1, rot: 0 },
             shades: { offsetX: -0.221, offsetY: -0.017, scale: 0.88, rot: 0 },
             blush: { offsetX: -0.247, offsetY: 0.055, scale: 1, rot: 0 },
             clip: { offsetX: -0.451, offsetY: 0.105, scale: 1, rot: 0 },
             eggshell: { offsetX: -0.181, offsetY: 0.23, scale: 0.82, rot: 0 } },
  sloth:   { crown: { offsetX: -0.094, offsetY: -0.022, scale: 1.2, rot: -10 },
             chef: { offsetX: -0.088, offsetY: 0.007, scale: 1.15, rot: -10 },
             halo: { offsetX: -0.089, offsetY: 0.021, scale: 1.2, rot: -10 },
             bow: { offsetX: -0.162, offsetY: 0.517, scale: 1.15, rot: -5 },
             shades: { offsetX: -0.034, offsetY: -0.061, scale: 1.1, rot: -10 },
             blush: { offsetX: -0.021, offsetY: -0.073, scale: 1.12, rot: -10 },
             bunny: { offsetX: -0.058, offsetY: 0.034, scale: 1.2, rot: -5 },
             clip: { offsetX: -0.199, offsetY: -0.073, scale: 1.15, rot: -5 },
             beret: { offsetX: -0.096, offsetY: 0.027, scale: 1.2, rot: -10 },
             tophat: { offsetX: -0.079, offsetY: 0.053, scale: 1.2, rot: -10 },
             flowers: { offsetX: -0.062, offsetY: 0.046, scale: 1.2, rot: -10 },
             eggshell: { offsetX: -0.066, offsetY: 0.069, scale: 1.15, rot: -10 },
             santa: { offsetX: -0.081, offsetY: 0.049, scale: 1.15, rot: -10 } },
  egg:     { crown: { offsetX: 0.019, offsetY: -0.032, scale: 1, rot: 0 },
             chef: { offsetX: 0.021, offsetY: -0.037, scale: 0.88, rot: 0 },
             halo: { offsetX: 0.025, offsetY: -0.01, scale: 1, rot: 0 },
             bow: { offsetX: -0.272, offsetY: 0.511, scale: 1, rot: 0 },
             shades: { offsetX: 0.015, offsetY: -0.091, scale: 0.8, rot: 0 },
             blush: { offsetX: 0.008, offsetY: -0.099, scale: 1, rot: 0 },
             clip: { offsetX: -0.233, offsetY: -0.088, scale: 1, rot: 0 },
             beret: { offsetX: -0.024, offsetY: 0.033, scale: 1, rot: 0 },
             tophat: { offsetX: 0.017, offsetY: 0.057, scale: 1, rot: 0 },
             flowers: { offsetX: 0.01, offsetY: 0.032, scale: 1, rot: 0 },
             eggshell: { offsetX: 0.026, offsetY: 0.069, scale: 0.88, rot: 0 },
             santa: { offsetX: 0.033, offsetY: 0.058, scale: 0.88, rot: 0 } },
  piggy:   { crown: { offsetX: -0.065, offsetY: -0.034, scale: 0.9, rot: -10 },
             chef: { offsetX: -0.095, offsetY: -0.006, scale: 1, rot: -10 },
             halo: { offsetX: -0.095, offsetY: 0.009, scale: 1, rot: -15 },
             bow: { offsetX: -0.045, offsetY: 0.041, scale: 1, rot: 15 },
             shades: { offsetX: -0.053, offsetY: -0.018, scale: 1, rot: -10 },
             blush: { offsetX: -0.04, offsetY: -0.05, scale: 0.95, rot: -8 },
             clip: { offsetX: -0.266, offsetY: -0.062, scale: 1, rot: -15 },
             beret: { offsetX: -0.095, offsetY: 0.018, scale: 0.9, rot: -15 },
             eggshell: { offsetX: -0.056, offsetY: 0.033, scale: 1, rot: -10 } },
  nyanko:  { crown: { offsetX: 0, offsetY: 0.015, scale: 0.75, rot: 0 },
             chef: { offsetX: 0, offsetY: 0.01, scale: 0.75, rot: 0 },
             halo: { offsetX: 0, offsetY: 0, scale: 0.8, rot: 0 },
             bow: { offsetX: -0.28, offsetY: 0.636, scale: 0.6, rot: 0 },
             shades: { offsetX: 0, offsetY: 0, scale: 0.85, rot: 0 },
             blush: { offsetX: 0, offsetY: 0, scale: 0.85, rot: 0 },
             clip: { offsetX: -0.285, offsetY: -0.096, scale: 1, rot: 0 },
             bunny: { offsetX: 0, offsetY: 0, scale: 0.8, rot: 0 },
             beret: { offsetX: -0.048, offsetY: -0.004, scale: 0.75, rot: 0 },
             heartglasses: { offsetX: -0.009, offsetY: 0, scale: 0.85, rot: 0 },
             tophat: { offsetX: 0, offsetY: 0, scale: 0.75, rot: 0 },
             flowers: { offsetX: 0, offsetY: 0, scale: 0.8, rot: 0 },
             eggshell: { offsetX: 0, offsetY: 0, scale: 0.8, rot: 0 },
             santa: { offsetX: 0, offsetY: 0, scale: 0.8, rot: 0 },
             holly: { offsetX: -0.12, offsetY: 0.07, scale: 0.85, rot: 0 } },   // 冬青髮夾（1203-77）往下夾在右耳旁邊。使用者取景（11/25 工作單32）；bow、clip、beret、heartglasses 使用者在對齊台調（工作單33）
  moodeng: { crown: { offsetX: 0.025, offsetY: -0.106, scale: 0.72, rot: 0 },
             chef: { offsetX: 0.031, offsetY: -0.115, scale: 0.68, rot: 0 },
             halo: { offsetX: 0, offsetY: 0, scale: 0.9, rot: 0 },
             bow: { offsetX: -0.304, offsetY: 0.984, scale: 0.9, rot: 0 },
             shades: { offsetX: 0.012, offsetY: 0.038, scale: 0.88, rot: 0 },
             blush: { offsetX: 0, offsetY: 0, scale: 1, rot: 0 },
             clip: { offsetX: -0.268, offsetY: -0.193, scale: 0.9, rot: 0 },
             beret: { offsetX: -0.013, offsetY: 0.026, scale: 0.72, rot: 0 },
             tophat: { offsetX: 0.009, offsetY: 0.042, scale: 0.72, rot: 0 },
             flowers: { offsetX: 0.019, offsetY: 0, scale: 0.72, rot: 0 },
             eggshell: { offsetX: 0.015, offsetY: 0.058, scale: 0.68, rot: 0 },
             santa: { offsetX: 0.013, offsetY: 0.049, scale: 0.68, rot: 0 } },
  snoopy:  { crown: { offsetX: -0.037, offsetY: -0.017, scale: 0.94, rot: 0 },
             chef: { offsetX: -0.046, offsetY: -0.048, scale: 0.92, rot: 0 },
             halo: { offsetX: -0.031, offsetY: 0.042, scale: 1, rot: 0 },
             bow: { offsetX: -0.047, offsetY: 0.056, scale: 1, rot: 0 },
             shades: { offsetX: 0, offsetY: 0, scale: 1, rot: 0 },
             blush: { offsetX: 0, offsetY: 0, scale: 1, rot: 0 },
             clip: { offsetX: -0.285, offsetY: -0.071, scale: 1, rot: 0 },
             tophat: { offsetX: -0.039, offsetY: 0.067, scale: 0.94, rot: 0 },
             flowers: { offsetX: -0.038, offsetY: 0.081, scale: 0.94, rot: 0 },
             eggshell: { offsetX: -0.017, offsetY: 0.065, scale: 0.92, rot: 0 },
             santa: { offsetX: 0.007, offsetY: 0.087, scale: 0.92, rot: 0 } },
};
// 新配件沒有自己的微調時，照戴法最像的舊配件微調（例如貝雷帽跟皇冠一樣戴在頭頂）
const TUNE_LIKE = { antler: 'crown', holly: 'clip', clip: 'bow', heartglasses: 'shades', bunny: 'crown', beret: 'crown', tophat: 'crown', flowers: 'crown', eggshell: 'chef', santa: 'chef' };
function accTune(toy, name) {
  const t = ACCESSORY_TUNING[toy] || {};
  return Object.assign({ offsetX: 0, offsetY: 0, scale: 1, rot: 0 }, t[name] || t[TUNE_LIKE[name]]);
}

// ---------- 配件的圖（SVG，透明背景；renderer 先畫成小圖再疊到玩偶上）----------
const ACCESSORY_SVG = {
  crown: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 88"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8c4"/><stop offset=".45" stop-color="#ffd23c"/><stop offset="1" stop-color="#e48a00"/></linearGradient></defs><path d="M12 72 L8 26 L35 47 L60 12 L85 47 L112 26 L108 72 Z" fill="url(#g)" stroke="#9a5200" stroke-width="5" stroke-linejoin="round"/><rect x="10" y="64" width="100" height="17" rx="8" fill="url(#g)" stroke="#9a5200" stroke-width="5"/><circle cx="8" cy="24" r="6.5" fill="#fff3a0" stroke="#9a5200" stroke-width="3.5"/><circle cx="60" cy="10" r="7" fill="#fff3a0" stroke="#9a5200" stroke-width="3.5"/><circle cx="112" cy="24" r="6.5" fill="#fff3a0" stroke="#9a5200" stroke-width="3.5"/><circle cx="60" cy="72" r="6.5" fill="#ff5fa2" stroke="#9a1f5a" stroke-width="2.5"/><circle cx="33" cy="72" r="4.8" fill="#5fd0ff" stroke="#1d6f9a" stroke-width="2.2"/><circle cx="87" cy="72" r="4.8" fill="#5fd0ff" stroke="#1d6f9a" stroke-width="2.2"/><path d="M20 36 L23 60" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/><circle cx="57" cy="7" r="2.2" fill="#fff"/></svg>`,
  shades: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 54"><defs><linearGradient id="l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a3f7a"/><stop offset=".5" stop-color="#1c1830"/><stop offset="1" stop-color="#0c0a16"/></linearGradient></defs><rect x="3" y="7" width="134" height="8" rx="4" fill="#1c1830"/><path d="M7 11 H62 Q67 11 66 17 L61 37 Q58 48 44 48 H25 Q10 48 8 35 Z" fill="url(#l)" stroke="#000" stroke-width="3" stroke-linejoin="round"/><path d="M133 11 H78 Q73 11 74 17 L79 37 Q82 48 96 48 H115 Q130 48 132 35 Z" fill="url(#l)" stroke="#000" stroke-width="3" stroke-linejoin="round"/><path d="M62 17 Q70 10 78 17" fill="none" stroke="#1c1830" stroke-width="5" stroke-linecap="round"/><path d="M16 17 L32 17 L21 38 Z" fill="#fff" opacity=".55"/><path d="M86 17 L102 17 L91 38 Z" fill="#fff" opacity=".55"/><circle cx="52" cy="19" r="2.5" fill="#fff" opacity=".8"/><circle cx="122" cy="19" r="2.5" fill="#fff" opacity=".8"/></svg>`,
  bow: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 74"><defs><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd0e6"/><stop offset=".5" stop-color="#ff86bd"/><stop offset="1" stop-color="#f0468f"/></linearGradient></defs><path d="M50 42 L38 70 L48 65 L54 72 Z" fill="url(#p)" stroke="#b8155a" stroke-width="4" stroke-linejoin="round"/><path d="M60 42 L72 70 L62 65 L56 72 Z" fill="url(#p)" stroke="#b8155a" stroke-width="4" stroke-linejoin="round"/><path d="M55 36 C40 10 7 4 5 23 C3 42 30 54 55 36 Z" fill="url(#p)" stroke="#b8155a" stroke-width="4.5" stroke-linejoin="round"/><path d="M55 36 C70 10 103 4 105 23 C107 42 80 54 55 36 Z" fill="url(#p)" stroke="#b8155a" stroke-width="4.5" stroke-linejoin="round"/><rect x="45" y="26" width="20" height="20" rx="8" fill="#ff7fb5" stroke="#b8155a" stroke-width="4.5"/><path d="M15 20 Q23 13 33 19" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".85"/><path d="M77 19 Q86 13 94 19" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/><circle cx="51" cy="31" r="2.6" fill="#fff" opacity=".9"/></svg>`,
  halo: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 50"><defs><radialGradient id="h"><stop offset=".5" stop-color="#fff6a8" stop-opacity="0"/><stop offset=".74" stop-color="#fff3a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe066" stop-opacity="0"/></radialGradient></defs><ellipse cx="60" cy="25" rx="52" ry="18" fill="url(#h)" opacity=".5"/><ellipse cx="60" cy="25" rx="44" ry="13" fill="none" stroke="#f5b800" stroke-width="10"/><ellipse cx="60" cy="25" rx="44" ry="13" fill="none" stroke="#ffe36e" stroke-width="6"/><ellipse cx="60" cy="25" rx="44" ry="13" fill="none" stroke="#fffbe6" stroke-width="2.4"/><circle cx="30" cy="16" r="2.6" fill="#fff"/></svg>`,
  blush: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 42"><defs><radialGradient id="b"><stop offset="0" stop-color="#ff5f92" stop-opacity=".9"/><stop offset=".65" stop-color="#ff86ad" stop-opacity=".6"/><stop offset="1" stop-color="#ff9fbf" stop-opacity="0"/></radialGradient></defs><ellipse cx="22" cy="21" rx="21" ry="15" fill="url(#b)"/><ellipse cx="118" cy="21" rx="21" ry="15" fill="url(#b)"/><g stroke="#ff3f7a" stroke-width="2.8" stroke-linecap="round" opacity=".85"><path d="M12 26 L17 16 M20 27 L25 17 M28 26 L33 16"/><path d="M108 26 L113 16 M116 27 L121 17 M124 26 L129 16"/></g></svg>`,
  chef: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 98"><path d="M23 62 C3 60 1 30 23 28 C25 7 51 1 59 18 C69 1 101 5 96 30 C114 33 110 62 89 62 Z" fill="#fff" stroke="#a9a2bf" stroke-width="4.5" stroke-linejoin="round"/><path d="M33 44 C35 33 45 29 52 35 M70 30 C77 24 87 27 88 36" stroke="#ebe6f6" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="23" y="58" width="66" height="32" rx="7" fill="#fff" stroke="#a9a2bf" stroke-width="4.5"/><path d="M41 63 V86 M56 63 V86 M71 63 V86" stroke="#e3dff0" stroke-width="3.5" stroke-linecap="round"/><rect x="23" y="58" width="66" height="8" rx="4" fill="#ffd8ea" opacity=".9"/></svg>`,
  // 新配件（畫法跟上面一樣：粗描邊、上亮下深的漸層、一兩道白色反光）
  clip: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 74">${GRAD}${S('M14 58 L66 58 Q70 58 70 63 Q70 68 66 68 L14 68 Q10 68 10 63 Q10 58 14 58 Z', 'url(#gK)', '#b8155a', 3.5)}${star(40, 33, 30, 'url(#gY)', '#9a5200', 4)}${L('M27 24 Q30 17 36 15', '#fff', 4, 0.85)}${C(48, 36, 3, '#ff86bd')}${C(32, 36, 3, '#ff86bd')}</svg>`,
  bunny: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100">${GRAD}${S('M36 86 C20 62 16 16 31 6 C46 -2 54 40 53 86 Z', 'url(#gW)', '#a9a2bf', 4)}${S('M38 78 C29 60 26 24 33 15 C42 10 46 44 46 78 Z', '#ffc1d9', 'none', 0)}${S('M84 86 C100 62 104 16 89 6 C74 -2 66 40 67 86 Z', 'url(#gW)', '#a9a2bf', 4)}${S('M82 78 C91 60 94 24 87 15 C78 10 74 44 74 78 Z', '#ffc1d9', 'none', 0)}${L('M8 94 Q60 72 112 94', '#b8155a', 11)}${L('M8 94 Q60 72 112 94', '#ff86bd', 7)}${L('M24 30 Q24 18 30 12', '#fff', 3.5, 0.9)}</svg>`,
  beret: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 72">${GRAD}${L('M62 14 L64 3', '#8f1d1d', 6)}${S('M8 48 C2 24 40 8 70 11 C102 14 120 28 113 46 C104 60 22 64 8 48 Z', 'url(#gR)', '#8f1d1d', 4.5)}${S('M18 50 Q60 64 104 50 L104 57 Q60 70 18 57 Z', '#c42a2a', '#8f1d1d', 3.5)}${L('M26 30 Q40 18 58 17', '#fff', 4.5, 0.8)}</svg>`,
  heartglasses: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 56"><defs><linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3d6"/><stop offset="1" stop-color="#ff3f8e"/></linearGradient></defs>${L('M12 16 L2 10 M128 16 L138 10', '#b8155a', 5)}${S('M34 52 C12 40 4 27 8 16 C12 5 28 4 34 15 C40 4 56 5 60 16 C64 27 56 40 34 52 Z', 'url(#k)', '#b8155a', 4.5)}${S('M106 52 C84 40 76 27 80 16 C84 5 100 4 106 15 C112 4 128 5 132 16 C136 27 128 40 106 52 Z', 'url(#k)', '#b8155a', 4.5)}${L('M59 19 Q70 11 81 19', '#b8155a', 5)}${L('M16 18 Q20 11 27 12', '#fff', 4, 0.9)}${L('M88 18 Q92 11 99 12', '#fff', 4, 0.9)}</svg>`,
  tophat: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 92">${GRAD}${S('M24 74 L27 12 Q50 4 73 12 L76 74 Z', 'url(#gD)', '#000', 4)}${S('M25.5 52 L74.5 52 L75.3 66 L24.7 66 Z', 'url(#gK)', '#b8155a', 3)}<ellipse cx="50" cy="76" rx="46" ry="10" fill="url(#gD)" stroke="#000" stroke-width="4"/>${L('M34 18 L33 46', '#fff', 4, 0.5)}${star(64, 59, 5, '#fff6a8')}</svg>`,
  flowers: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 62">${GRAD}<ellipse cx="65" cy="32" rx="57" ry="15" fill="none" stroke="#2f8a2a" stroke-width="7"/><ellipse cx="65" cy="32" rx="57" ry="15" fill="none" stroke="#63c94f" stroke-width="4"/>${[[18, 26], [40, 19], [90, 19], [112, 26]].map(([x, y]) => S(`M${x - 6} ${y} Q${x} ${y - 7} ${x + 6} ${y} Q${x} ${y + 4} ${x - 6} ${y} Z`, '#63c94f', '#2f8a2a', 1.6)).join('')}${flower(12, 36, 9, '#ffd0e6', '#ffd23c', '#f0468f')}${flower(34, 44, 10, '#fff', '#ffd23c', '#a9a2bf')}${flower(57, 48, 10.5, '#ffe36e', '#ff86bd', '#e48a00')}${flower(80, 47, 10.5, '#ffd0e6', '#ffd23c', '#f0468f')}${flower(101, 43, 10, '#fff', '#ff86bd', '#a9a2bf')}${flower(119, 35, 9, '#cfe2ff', '#ffd23c', '#5b8ef0')}</svg>`,
  eggshell: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 70">${GRAD}${S('M8 62 C8 22 32 4 55 4 C78 4 102 22 102 62 L92 51 L82 62 L72 51 L62 62 L55 53 L48 62 L38 51 L28 62 L18 51 Z', 'url(#gC)', '#b39a6a', 4)}${C(70, 22, 4, '#f1dfb6')}${C(82, 36, 3, '#f1dfb6')}${C(40, 18, 2.6, '#f1dfb6')}${L('M22 34 Q26 18 40 11', '#fff', 5, 0.9)}</svg>`,
  santa: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 100">${GRAD}${S('M14 72 C20 42 46 12 76 10 C92 9 101 20 98 34 C88 30 82 42 80 72 Z', 'url(#gR)', '#8f1d1d', 4.5)}${L('M36 34 Q50 18 68 14', '#fff', 4, 0.55)}<rect x="6" y="64" width="98" height="22" rx="11" fill="url(#gW)" stroke="${WS}" stroke-width="4"/>${C(98, 37, 10, 'url(#gW)', WS, 4)}${L('M18 70 Q30 67 40 69', '#fff', 3, 0.9)}</svg>`,
};

// 聖誕限定的兩件頭飾（1203-77）：照草圖畫，線條加粗成跟上面的配件一樣。紅色毛毛耳罩使用者 12/10 看了說「拿掉耳罩 好醜」，拿掉
const ST = (c, w) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const ANT = 'M31 62Q27 43 29 26M28.5 43Q22 39 18.5 30.5M29.1 49.4Q35 44 36.5 35M69 62Q73 43 71 26M71.5 43Q78 39 81.5 30.5M70.9 49.4Q65 44 63.5 35';
Object.assign(ACCESSORY_SVG, {
  // 麋鹿角髮箍：咖啡色鹿角，髮箍中間一顆紅莓、兩片葉子
  antler: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="11 19 78 56"><path d="${ANT}" fill="none" ${ST('#6e4124', 9)}/><path d="${ANT}" fill="none" ${ST('#c08a56', 5)}/>`
    + `<path d="M24 31Q22.5 33 23 35M66.5 38Q67 40 66 41.5" fill="none" ${ST('#e8c39a', 1.6)} opacity=".8"/>`
    + `<path d="M20 70Q50 45 80 70" fill="none" ${ST('#4f2e18', 9)}/><path d="M20 70Q50 45 80 70" fill="none" ${ST('#8a5a3c', 5.2)}/>`
    + `<path d="M44 57q-6.5-5.5-11.5-.5 5 5.5 11.5.8M56 57q6.5-5.5 11.5-.5-5 5.5-11.5.8" fill="#4fa35a" ${ST('#2b6e37', 2.2)}/>`
    + `<circle cx="50" cy="56.5" r="5.6" fill="#e2483d" ${ST('#a82a24', 2.4)}/><circle cx="48.3" cy="54.8" r="1.6" fill="#fff"/></svg>`,
  // 冬青髮夾：兩片冬青葉、三顆紅果，夾在頭的一邊
  holly: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="12 37 76 27"><path d="M50 52C38 40 22 42 15 50 23.5 50 23.5 58 30 60.5 32 54.5 40 56.5 50 52z" fill="#4fa35a" ${ST('#2b6e37', 2.6)}/>`
    + `<path d="M50 52C62 40 78 42 85 50 76.5 50 76.5 58 70 60.5 68 54.5 60 56.5 50 52z" fill="#5bb565" ${ST('#2b6e37', 2.6)}/>`
    + `<path d="M20 51Q34 48 47 52M80 51Q66 48 53 52" fill="none" ${ST('#2b6e37', 1.5)}/>`
    + [[46, 54.5], [55, 53.5], [50.5, 46.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.6" fill="#e2483d" ${ST('#a82a24', 2.2)}/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="1.5" fill="#fff"/>`).join('') + '</svg>',
});
Object.assign(ACCESSORY_PLACE, {
  antler: { anchor: 'top', size: 1.15, ay: 0.7, dx: 0 },    // 髮箍中間那段貼著頭頂，鹿角往上
  holly:  { anchor: 'top', size: 0.75, ay: 0.5, dx: 0.3 },  // 跟星星髮夾一樣夾在一邊
});

// ---------- 小窩加的 ----------
// 龍龍：蛋蛋島沒有這隻，照小窩的 img/dino.png 量（2026-11-28 換成 3D 掃描的新圖後重量；臉偏左，因為取景是 3/4 側面）
TOY_FACE.dino = { x: 0.39, top: 0.08, eyes: 0.6, cheeks: 0.7, w: 0.5 };
// 鴨比（2026-12-08 加入；同一天改成正面）：3D 掃描，趴著，嘴巴正對前面，兩隻眼睛在嘴巴上面兩邊，往右歪大約 5 度
TOY_FACE.platy = { x: 0.559, top: 0.26, eyes: 0.574, cheeks: 0.654, w: 0.61 };
ACCESSORY_TUNING.platy = {
  shades: { offsetX: 0, offsetY: -0.025, scale: 0.85, rot: 6 },
  heartglasses: { offsetX: 0, offsetY: -0.025, scale: 0.85, rot: 6 },
  blush: { offsetX: 0, offsetY: 0, scale: 0.9, rot: 6 } };
// 戴起來太大、浮在頭上、蓋到眼睛的，照小窩的圖重新對過（1203-164）。薯餅、蛋黃哥、貓咪老師的沒有動
[['dog', {   // 皮蛋是 3/4 側面，頭在左邊：照原本的墨鏡、腮紅會超出臉的左邊
  bow: { offsetX: -0.45, offsetY: 0.19, scale: 0.78, rot: -8 }, clip: { offsetX: -0.423, offsetY: 0.071, scale: 0.79, rot: -4 },
  shades: { offsetX: -0.174, offsetY: -0.028, scale: 0.71, rot: 8 }, heartglasses: { offsetX: -0.174, offsetY: -0.024, scale: 0.74, rot: 8 },
  blush: { offsetX: -0.174, offsetY: -0.053, scale: 0.7, rot: 8 } }],
 ['moodeng', {   // 小窩的圖只有頭，蝴蝶結照蛋蛋島會掉到下巴外面，改戴在右耳旁邊
  bow: { offsetX: 0.03, offsetY: 0.039, scale: 0.65, rot: 18 }, clip: { offsetX: -0.28, offsetY: -0.121, scale: 0.69, rot: 2 } }],
 ['dino', {   // 頭頂中間是橘色的角：蝴蝶結在角的右邊，星星在左邊
  bow: { offsetX: 0.108, offsetY: 0.044, scale: 0.95, rot: 12 }, clip: { offsetX: -0.228, offsetY: -0.083, scale: 1.25, rot: -12 } }],
 ['snoopy', {
  bow: { offsetX: -0.041, offsetY: 0.079, scale: 0.83, rot: 8 }, clip: { offsetX: -0.276, offsetY: -0.071, scale: 0.85, rot: -2 } }],
 ['piggy', {   // 兩隻眼睛靠得很近，又在頭的上面
  bow: { offsetX: -0.015, offsetY: -0.061, scale: 0.86, rot: 12 }, clip: { offsetX: -0.233, offsetY: -0.142, scale: 0.98, rot: -11 },
  shades: { offsetX: -0.033, offsetY: -0.021, scale: 0.77, rot: -10 }, heartglasses: { offsetX: -0.033, offsetY: -0.021, scale: 0.82, rot: -10 },
  blush: { offsetX: -0.013, offsetY: -0.061, scale: 0.82, rot: -8 } }],
 ['platy', {
  bow: { offsetX: -0.044, offsetY: 0.079, scale: 0.78, rot: 10 }, clip: { offsetX: -0.11, offsetY: -0.057, scale: 0.98, rot: 8 } }],
].forEach(([d, t]) => { ACCESSORY_TUNING[d] = Object.assign(ACCESSORY_TUNING[d] || {}, t); });
/* 戴在頭上的帽子（1203-164）：照每一隻量好的頭戴（js/outfit.js 的 FORM.hat：帽沿的中點、半個頭寬、頭歪幾度），跟衣服那幾頂帽子同一個位置。
   以前是照身體的外框和上面的 ACCESSORY_TUNING 算，頭不在正中間、頭比身體小很多的（皮蛋、史努比、彈跳豬、龍龍）戴起來太大、浮在頭上。
   w 圖有多寬（頭寬的幾倍）、b 圖裡貼著帽沿的那條線（0 上緣、1 下緣）、x y 再往右、往下挪多少（半個頭寬的幾倍）、r 多歪幾度、lo 圖裡最低的那條線（會蓋到眼睛的話往上挪）。
   蝴蝶結、星星髮夾、墨鏡、愛心眼鏡、腮紅照舊用上面的微調（使用者在對齊台調過） */
const SEAT = {
  crown:    { w: 1.08, b: .9,  y: -.08 },
  tophat:   { w: .92,  b: .83, y: -.06 },
  chef:     { w: 1.12, b: .9,  y: -.04 },
  beret:    { w: 1.16, b: .86, y: -.02, x: .04 },
  bunny:    { w: 1.12, b: .94, y: .06 },
  antler:   { w: 1.3,  b: .91, y: .04 },
  flowers:  { w: 1.06, b: .5,  y: -.1, lo: .93 },
  eggshell: { w: 1.08, b: .82, y: -.04 },
  santa:    { w: 1.14, b: .84, y: -.04 },
  halo:     { w: 1.2,  b: .5,  y: -.98 },
  holly:    { w: .72,  b: .5,  y: -.3, x: .5, r: 14 },
};
// 小花圈戴上去只看得到前面那一半（後面那一半被頭擋住）。衣櫃格子上的小圖照舊畫一整圈
const leaf = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">${S('M-7 0Q0 -5.6 7 0Q0 5.6 -7 0Z', '#63c94f', '#2f8a2a', 1.8)}</g>`;
const WORN = {
  flowers: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 64">${GRAD}${L('M8 31A57 16 0 0 0 122 31', '#2f8a2a', 7)}${L('M8 31A57 16 0 0 0 122 31', '#63c94f', 4)}`
    + leaf(25, 34, 0) + leaf(26, 44, 40) + leaf(51, 38, -20) + leaf(52, 52, 24) + leaf(79, 38, 20) + leaf(78, 52, -24) + leaf(105, 34, 0) + leaf(104, 44, -40)
    + flower(13, 34, 11, '#ffd0e6', '#ffd23c', '#f0468f') + flower(37.5, 43.5, 13, '#fff', '#ffd23c', '#a9a2bf') + flower(65, 46.5, 14.5, '#ffe36e', '#ff86bd', '#e48a00')
    + flower(92.5, 43.5, 13, '#ffd0e6', '#ffd23c', '#f0468f') + flower(117, 34, 11, '#cfe2ff', '#ffd23c', '#5b8ef0') + '</svg>',
};
// 衣服（14 套）在 js/outfit.js：1203-164 起九隻各自量身畫，不再共用薯餅的圖
return { TOY_FACE, ACCESSORY_PLACE, ACCESSORY_TUNING, accTune, ACCESSORY_SVG, SEAT, WORN };
})();
