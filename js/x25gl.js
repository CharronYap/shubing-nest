/* ================= 聖誕彩蛋的立體畫面（1203-160，2026-12-25） =================
   只有畫圖的部分：WebGL 畫立體紙雕和娃娃的 3D 掃描（models/wash，洗澎澎同一份檔）。劇情、互動、存檔在 js/x25.js。沒有用外面的函式庫。
   - X3.create(canvas) 回傳一個 G；畫不出來（瀏覽器沒有 WebGL）回 null，js/x25.js 改放簡單版。
   - X3.Geo：紙雕的零件（剪一塊紙、盒子、圓錐、轉出來的形狀、管子、星星），顏色和法線一起記在頂點上，一組場景併成一個網格，一次畫完。
   - 光：一盞主光（有影子）＋天空、地面兩個環境色＋最多 6 盞小燈（窗戶、檯燈、星星）。紙有纖維紋，娃娃邊緣有一圈絨毛的光。
   - 後製：亮的地方暈開、上下兩端模糊（移軸，看起來像迷你模型）、玻璃起霧（用手指擦的地方變清楚）、暗角、顆粒。
   - 顏色在貼圖裡先開根號再存，暗的地方才不會一圈一圈。
   - 畫面卡就自己降解析度（G.tune）；關掉時 G.free() 把 WebGL 還回去（一頁能開的數量有上限）。 */
const X3 = (() => {
  'use strict';
  /* ---------- 數學：4×4 矩陣（直的一欄一欄排） ---------- */
  const M4 = {
    id: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
    mul(a, b, o = new Float32Array(16)){
      const r = o === a || o === b ? new Float32Array(16) : o;
      for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) r[c * 4 + i] = a[i] * b[c * 4] + a[4 + i] * b[c * 4 + 1] + a[8 + i] * b[c * 4 + 2] + a[12 + i] * b[c * 4 + 3];
      if (r !== o) o.set(r); return o;
    },
    persp(fy, asp, n, f){ const t = 1 / Math.tan(fy / 2), d = 1 / (n - f); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (n + f) * d, -1, 0, 0, 2 * n * f * d, 0]); },
    ortho(l, r, b, t, n, f){ return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]); },
    look(e, a, up = [0, 1, 0]){
      const z = V.nrm(V.sub(e, a)), x = V.nrm(V.crs(up, z)), y = V.crs(z, x);
      return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]);
    },
    // 先縮放，再繞 z（歪頭）、x（前後傾）、y（轉身），最後搬到定位
    trs(p, yaw = 0, pit = 0, rol = 0, sx = 1, sy = sx, sz = sx, o = new Float32Array(16)){
      const cy = Math.cos(yaw), s1 = Math.sin(yaw), cx = Math.cos(pit), s2 = Math.sin(pit), cz = Math.cos(rol), s3 = Math.sin(rol);
      o[0] = (cy * cz + s1 * s2 * s3) * sx; o[1] = cx * s3 * sx; o[2] = (-s1 * cz + cy * s2 * s3) * sx; o[3] = 0;
      o[4] = (-cy * s3 + s1 * s2 * cz) * sy; o[5] = cx * cz * sy; o[6] = (s1 * s3 + cy * s2 * cz) * sy; o[7] = 0;
      o[8] = s1 * cx * sz; o[9] = -s2 * sz; o[10] = cy * cx * sz; o[11] = 0;
      o[12] = p[0]; o[13] = p[1]; o[14] = p[2]; o[15] = 1; return o;
    },
    pt(m, p){ return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14], m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]]; },
  };
  const V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crs: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: a => Math.hypot(a[0], a[1], a[2]), nrm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const lin = c => c.map(x => x * x * (x * .305306 + .682171) + x * .012522);          // 螢幕的顏色 → 算光用的
  const mixHex = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round((v + (y[i] - v) * t) * 255).toString(16).padStart(2, '0')).join(''); };

  /* ---------- 紙雕的零件 ---------- */
  // 一圈點切成三角形（剪耳朵法），點要照順序繞一圈、不能自己打叉
  function ears(p){
    const n = p.length, id = Array.from({length: n}, (_, i) => i), out = [];
    const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    let guard = 0;
    while (id.length > 3 && guard++ < 4000){
      let cut = false;
      for (let i = 0; i < id.length; i++){
        const a = id[(i + id.length - 1) % id.length], b = id[i], c = id[(i + 1) % id.length];
        if (area(p[a], p[b], p[c]) <= 1e-9) continue;
        let ok = true;
        for (const k of id){ if (k === a || k === b || k === c) continue; if (area(p[a], p[b], p[k]) >= -1e-9 && area(p[b], p[c], p[k]) >= -1e-9 && area(p[c], p[a], p[k]) >= -1e-9){ ok = false; break; } }
        if (ok){ out.push(a, b, c); id.splice(i, 1); cut = true; break; }
      }
      if (!cut){ id.splice(0, 1); }   // 形狀有問題也不要卡住
    }
    if (id.length === 3) out.push(id[0], id[1], id[2]);
    return out;
  }
  const area2 = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  class Geo {
    constructor(){ this.P = []; this.N = []; this.C = []; this.I = []; this.st = [M4.id()]; this.c = [1, 1, 1]; this.e = 0; }
    get m(){ return this.st[this.st.length - 1]; }
    col(h, e = 0){ this.c = hex(h); this.e = e; return this; }          // e：自己發光多少（0～1）
    push(){ this.st.push(this.m.slice()); return this; }
    pop(){ this.st.pop(); return this; }
    tr(x, y, z){ M4.mul(this.m, M4.trs([x, y, z]), this.m); return this; }
    ry(a){ M4.mul(this.m, M4.trs([0, 0, 0], a), this.m); return this; }
    rx(a){ M4.mul(this.m, M4.trs([0, 0, 0], 0, a), this.m); return this; }
    rz(a){ M4.mul(this.m, M4.trs([0, 0, 0], 0, 0, a), this.m); return this; }
    sc(x, y = x, z = x){ M4.mul(this.m, M4.trs([0, 0, 0], 0, 0, 0, x, y, z), this.m); return this; }
    at(x, y, z, f, ry = 0){ this.push().tr(x, y, z); if (ry) this.ry(ry); f(this); return this.pop(); }
    v(x, y, z, nx, ny, nz){
      const m = this.m, i = this.P.length / 3;
      this.P.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
      // 法線用餘因子矩陣轉（壓扁過的形狀光才對）
      const a = m[5] * m[10] - m[6] * m[9], b = m[6] * m[8] - m[4] * m[10], c = m[4] * m[9] - m[5] * m[8], d = m[2] * m[9] - m[1] * m[10], e = m[0] * m[10] - m[2] * m[8], f = m[1] * m[8] - m[0] * m[9], g = m[1] * m[6] - m[2] * m[5], h = m[2] * m[4] - m[0] * m[6], k = m[0] * m[5] - m[1] * m[4];
      const X = a * nx + d * ny + g * nz, Y = b * nx + e * ny + h * nz, Z = c * nx + f * ny + k * nz, l = Math.hypot(X, Y, Z) || 1;
      this.N.push(X / l, Y / l, Z / l); this.C.push(this.c[0], this.c[1], this.c[2], this.e); return i;
    }
    tri(a, b, c){ const n = V.nrm(V.crs(V.sub(b, a), V.sub(c, a))); const i = this.v(...a, ...n); this.v(...b, ...n); this.v(...c, ...n); this.I.push(i, i + 1, i + 2); return this; }
    quad(a, b, c, d){ const n = V.nrm(V.crs(V.sub(b, a), V.sub(d, a))); const i = this.v(...a, ...n); this.v(...b, ...n); this.v(...c, ...n); this.v(...d, ...n); this.I.push(i, i + 1, i + 2, i, i + 2, i + 3); return this; }
    // 剪一塊紙：pts 是平面上的一圈點，d 是厚度，o.b 是邊緣斜面（吃光，看得出紙的厚度），o.side 側邊顏色
    ext(pts, d = .1, o = {}){
      let p = pts; if (area2(p) < 0) p = p.slice().reverse();
      const n = p.length, b = Math.min(o.b === undefined ? .02 : o.b, d * .45), h = d / 2;
      const ins = p.map((q, i) => { const a = p[(i + n - 1) % n], c = p[(i + 1) % n]; let e1 = [q[0] - a[0], q[1] - a[1]], e2 = [c[0] - q[0], c[1] - q[1]]; const l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1; const n1 = [-e1[1] / l1, e1[0] / l1], n2 = [-e2[1] / l2, e2[0] / l2]; let mx = n1[0] + n2[0], my = n1[1] + n2[1]; const k = 1 / Math.max(.35, (mx * mx + my * my) / 2); return [q[0] + mx * b * k * .5 * 1, q[1] + my * b * k * .5 * 1]; });
      const T = ears(ins), face = (z, s) => { const i0 = this.P.length / 3; ins.forEach(q => this.v(q[0], q[1], z, 0, 0, s)); for (let t = 0; t < T.length; t += 3) s > 0 ? this.I.push(i0 + T[t], i0 + T[t + 1], i0 + T[t + 2]) : this.I.push(i0 + T[t], i0 + T[t + 2], i0 + T[t + 1]); };
      face(h, 1); if (!o.nob) face(-h, -1);
      const cc = this.c, ee = this.e; if (o.side){ this.c = hex(o.side); }
      for (let i = 0; i < n; i++){
        const a = p[i], c = p[(i + 1) % n], ia = ins[i], ic = ins[(i + 1) % n];
        if (b > 0){ this.quad([ia[0], ia[1], h], [a[0], a[1], h - b], [c[0], c[1], h - b], [ic[0], ic[1], h]); if (!o.nob) this.quad([ic[0], ic[1], -h], [c[0], c[1], -h + b], [a[0], a[1], -h + b], [ia[0], ia[1], -h]); }
        this.quad([a[0], a[1], h - b], [a[0], a[1], -h + b], [c[0], c[1], -h + b], [c[0], c[1], h - b]);
      }
      this.c = cc; this.e = ee; return this;
    }
    box(w, h, d, o){ return this.ext([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, o || {b: Math.min(w, h, d) * .06}); }
    rbox(w, h, d, r, o){ return this.ext(Geo.rr(w, h, r), d, o || {b: Math.min(w, h, d) * .1}); }
    // 繞直軸轉一圈的形狀：prof 是 [半徑, 高度] 由下往上；o.w(角度, 第幾點) 可以讓半徑、高度隨角度變（波浪邊）
    lathe(prof, seg = 28, o = {}){
      const n = prof.length, i0 = this.P.length / 3, fl = !!o.flat;
      if (fl){
        for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++){ const P = (jj, ii) => { const a = ii / seg * Math.PI * 2, [r, y] = o.w ? o.w(a, jj, prof[jj]) : prof[jj]; return [Math.sin(a) * r, y, Math.cos(a) * r]; }; const A = P(j, i), B = P(j, i + 1), C = P(j + 1, i + 1), D = P(j + 1, i); if (prof[j][0] < 1e-5) this.tri(A, C, D); else if (prof[j + 1][0] < 1e-5) this.tri(A, B, D); else this.quad(A, B, C, D); }
        return this;
      }
      for (let j = 0; j < n; j++) for (let i = 0; i <= seg; i++){
        const a = i / seg * Math.PI * 2, [r, y] = o.w ? o.w(a, j, prof[j]) : prof[j], pr = prof[Math.max(0, j - 1)], nx = prof[Math.min(n - 1, j + 1)];
        const dr = nx[0] - pr[0], dy = nx[1] - pr[1], l = Math.hypot(dr, dy) || 1; this.v(Math.sin(a) * r, y, Math.cos(a) * r, Math.sin(a) * dy / l, -dr / l, Math.cos(a) * dy / l);
      }
      const w = seg + 1; for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++){ const a = i0 + j * w + i; this.I.push(a, a + 1, a + w + 1, a, a + w + 1, a + w); }
      return this;
    }
    sph(r, seg = 20, rg = 12){ return this.lathe(Array.from({length: rg + 1}, (_, i) => { const a = -Math.PI / 2 + i / rg * Math.PI; return [Math.max(1e-6, Math.cos(a) * r), Math.sin(a) * r]; }), seg); }
    cyl(r0, r1, h, seg = 20, cap = true){ this.lathe([[r0, 0], [r1, h]], seg); if (cap){ this.disc(r1, seg, h, 1); this.disc(r0, seg, 0, -1); } return this; }
    disc(r, seg = 28, y = 0, up = 1){ const c = this.v(0, y, 0, 0, up, 0), i0 = this.P.length / 3; for (let i = 0; i <= seg; i++){ const a = i / seg * Math.PI * 2; this.v(Math.sin(a) * r, y, Math.cos(a) * r, 0, up, 0); } for (let i = 0; i < seg; i++) up > 0 ? this.I.push(c, i0 + i, i0 + i + 1) : this.I.push(c, i0 + i + 1, i0 + i); return this; }
    // 沿著一條線的管子，粗細可以一路變（帽子、緞帶、枴杖糖、電線）；f(第幾點) 可以換顏色
    tube(path, r, seg = 8, o = {}){
      const n = path.length, R = i => (typeof r === 'function' ? r(i / (n - 1)) : r), cl = n > 3 && V.len(V.sub(path[0], path[n - 1])) < 1e-6; let up = [0, 1, 0]; const i0 = this.P.length / 3;
      for (let i = 0; i < n; i++){
        const t = V.nrm(cl && (i === 0 || i === n - 1) ? V.sub(path[1], path[n - 2]) : V.sub(path[Math.min(n - 1, i + 1)], path[Math.max(0, i - 1)]));   // 頭尾相接的圈圈：接縫兩邊的方向一樣，才不會看到一條線 if (Math.abs(V.dot(t, up)) > .95) up = Math.abs(t[0]) < .9 ? [1, 0, 0] : [0, 0, 1];
        const x = V.nrm(V.crs(up, t)), y = V.crs(t, x); up = y; if (o.f) o.f(this, i, i / (n - 1));
        for (let k = 0; k <= seg; k++){ const a = k / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a) * (o.flat || 1), nn = [x[0] * c + y[0] * s, x[1] * c + y[1] * s, x[2] * c + y[2] * s], q = R(i); this.v(path[i][0] + nn[0] * q, path[i][1] + nn[1] * q, path[i][2] + nn[2] * q, ...nn); }
      }
      const w = seg + 1; for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++){ const a = i0 + i * w + k; this.I.push(a, a + 1, a + w + 1, a, a + w + 1, a + w); }
      return this;
    }
    // 摺出來的星星：中間鼓起來，每一片都是平的
    star(R, r, d, n = 5){
      const p = []; for (let i = 0; i < n * 2; i++){ const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; p.push([Math.cos(a) * q, Math.sin(a) * q, 0]); }
      for (let i = 0; i < p.length; i++){ const a = p[i], b = p[(i + 1) % p.length]; this.tri([0, 0, d], a, b); this.tri([0, 0, -d], b, a); }
      return this;
    }
    static rr(w, h, r, s = 5){ const p = [], q = Math.min(r, w / 2, h / 2); [[w / 2 - q, h / 2 - q, 0], [-w / 2 + q, h / 2 - q, 1], [-w / 2 + q, -h / 2 + q, 2], [w / 2 - q, -h / 2 + q, 3]].forEach(([x, y, k]) => { for (let i = 0; i <= s; i++){ const a = (k + i / s) * Math.PI / 2; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } }); return p; }
    static ell(a, b, n = 28){ return Array.from({length: n}, (_, i) => [Math.cos(i / n * Math.PI * 2) * a, Math.sin(i / n * Math.PI * 2) * b]); }
    static curve(pts, n = 8, closed = false){   // 通過每一點的平滑曲線
      const L = pts.length, g = i => (closed ? pts[(i + L) % L] : pts[Math.max(0, Math.min(L - 1, i))]), out = [], N = closed ? L : L - 1;
      for (let i = 0; i < N; i++) for (let k = 0; k < n; k++){ const t = k / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); out.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); }
      if (!closed) out.push(pts[L - 1].slice()); return out;
    }
  }

  /* ---------- 著色器 ---------- */
  const HP = 'precision highp float;\n';
  const VS_LIT = `attribute vec3 aP,aN;attribute vec4 aC;attribute vec2 aU;uniform mat4 uVP,uM,uL;varying vec3 vW,vN,vO;varying vec4 vC,vS;varying vec2 vU;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vO=aP;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*aN;vC=aC;vU=aU;vS=uL*w;gl_Position=uVP*w;}`;
  const FS_LIT = HP + `varying vec3 vW,vN,vO;varying vec4 vC,vS;varying vec2 vU;
uniform sampler2D uT,uSh,uFb;uniform float uMode,uGm,uFuzz,uShOn,uShPx,uEm,uKill;uniform vec4 uDf;uniform vec3 uEye,uKD,uKC,uA0,uA1,uFogC;uniform vec4 uFogP,uTint;uniform vec4 uPL[6];uniform vec3 uPC[6];
vec3 lin(vec3 c){return c*(c*(c*.305306+.682171)+.012522);}
float h1(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float shd(float nk){if(uShOn<.5)return 1.;vec3 p=vS.xyz/vS.w*.5+.5;if(p.x<.0||p.x>1.||p.y<.0||p.y>1.||p.z>1.)return 1.;
float b=mix(.0032,.0008,clamp(nk,0.,1.)),s=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float d=texture2D(uSh,p.xy+vec2(float(x),float(y))*uShPx*1.35).r;s+=step(p.z-b,d);}
s/=9.;vec2 e=smoothstep(vec2(.5),vec2(.42),abs(p.xy-.5));return mix(1.,s,e.x*e.y);}
void main(){
vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(uEye-vW);vec3 alb;float em=0.,wr=.18,fz=0.;
if(uMode<.5){vec3 a=abs(N);vec2 q=a.y>a.x&&a.y>a.z?vO.xz:(a.x>a.z?vO.zy:vO.xy);float f=texture2D(uFb,q*.55).r;f=.5*f+.5*texture2D(uFb,q*1.7+.3).r;alb=lin(vC.rgb)*mix(.86,1.1,clamp((f-.86)*7.,0.,1.));em=vC.a;}
else if(uMode<1.5){vec3 t=pow(texture2D(uT,vU).rgb,vec3(uGm));float f=n3(vO*vec3(120.,95.,120.)),f2=n3(vO*46.);alb=lin(t)*(.80+.28*f+.14*f2);wr=.42;fz=uFuzz;N=normalize(N+(vec3(f,f2,n3(vO*110.+9.))-.5)*.34);}
else{vec4 t=texture2D(uT,vU);if(t.a<.5)discard;alb=lin(t.rgb/max(t.a,.01));wr=.55;}
alb*=uTint.rgb;
float nk=dot(N,uKD),dk=clamp((nk+wr)/(1.+wr),0.,1.),s=shd(nk);
vec3 L=mix(uA1,uA0,N.y*.5+.5)+uKC*dk*s;
for(int i=0;i<6;i++){vec3 d=uPL[i].xyz-vW;float q=length(d);float at=max(0.,1.-q/max(uPL[i].w,.001));at*=at;L+=uPC[i]*at*clamp((dot(N,d/max(q,.001))+.35)/1.35,0.,1.);}
vec3 c=alb*L;
float fr=1.-clamp(dot(N,V),0.,1.);
c+=alb*pow(fr,2.6)*fz*(uA0*1.5+uKC*(.25+.75*s)*.55);
c+=lin(vC.rgb)*em*uEm;c+=uTint.a*alb;
float fd=length(uEye-vW),fg=1.-exp(-pow(max(0.,fd-uFogP.x)*uFogP.y,1.4));fg=clamp(fg*uFogP.w*exp(-max(0.,vW.y)*uFogP.z),0.,1.);c=mix(c,uFogC,fg);
c=mix(c,uFogC,uKill);
gl_FragColor=vec4(sqrt(clamp(c,0.,4.)*.25),clamp((abs(fd-uDf.x)-uDf.y)/max(uDf.z,.01),0.,1.)*uDf.w);}`;
  const VS_SH = 'attribute vec3 aP;uniform mat4 uVP,uM;void main(){gl_Position=uVP*(uM*vec4(aP,1.));}';
  const FS_SH = HP + 'void main(){gl_FragColor=vec4(1.);}';
  // 小片子：光點、星星、雪花、散景。每一片永遠正對鏡頭
  const VS_SP = 'attribute vec3 aP;attribute vec4 aQ;attribute vec4 aC;attribute vec2 aK;uniform mat4 uV,uPr;varying vec2 vQ;varying vec4 vC;varying vec2 vK;void main(){vec4 p=uV*vec4(aP,1.);p.xy+=aQ.xy;vQ=aQ.zw;vC=aC;vK=aK*255.;gl_Position=uPr*p;}';
  const FS_SP = HP + `varying vec2 vQ;varying vec4 vC;varying vec2 vK;
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
void main(){float r=length(vQ),a=0.,k=vK.x;vec3 c=vC.rgb;
if(k<.5){a=exp(-r*r*4.6);a*=smoothstep(1.,.72,r);}
else if(k<1.5){a=smoothstep(1.,.86,r);a*=.62+.38*smoothstep(.55,.95,r);}
else if(k<2.5){vec2 q=abs(vQ);float s=exp(-q.x*20.)*exp(-q.y*2.6)+exp(-q.y*20.)*exp(-q.x*2.6);a=min(1.,s*1.1+exp(-r*r*26.)*.9)*smoothstep(1.,.6,r);}
else if(k<3.5){float t=atan(vQ.y,vQ.x),s=3.14159265/3.;t=abs(mod(t+s*.5,s)-s*.5);vec2 q=vec2(cos(t),sin(t))*r;float d=sg(q,vec2(0.),vec2(.92,0.));d=min(d,sg(q,vec2(.42,0.),vec2(.62,.2)));d=min(d,sg(q,vec2(.66,0.),vec2(.8,.14)));a=smoothstep(.075,.035,d);}
else if(k<4.5){float t=atan(vQ.x,vQ.y),s=6.2831853/5.;float tt=mod(t+s*.5,s)-s*.5;float lm=.42*cos(s*.5)/ cos(abs(tt)-s*.5);float R=mix(.92,.42,clamp(abs(tt)/(s*.5),0.,1.));float e=1./(mix(1./.92,1./.40,pow(abs(tt)/(s*.5),.9)));a=smoothstep(e+.02,e-.02,r);c*=.82+.36*step(0.,tt)*(1.-r)+.1;}
else if(k<5.5){a=smoothstep(.12,.0,abs(r-.86));}
else{a=smoothstep(1.,.2,r);}
a*=vC.a;float ad=vK.y/255.;gl_FragColor=vec4(sqrt(clamp(c*c*.25,0.,1.))*a,a*(1.-ad));}`;
  // 天空：深藍的漸層＋一片會飄的光（從裡面看是極光；從外面對到焦，才看出來是你房間的窗簾）。雜訊繞一圈剛好接起來（n2 的 P 是一圈幾格），不然正後方會有一條直的縫
  const VS_FS = 'attribute vec2 aP;varying vec2 vU;void main(){vU=aP*.5+.5;gl_Position=vec4(aP,.9999,1.);}';
  const FS_SKY = HP + `varying vec2 vU;uniform mat4 uIV;uniform vec3 uEye,uC0,uC1,uC2;uniform float uTm,uAur,uBk;uniform vec4 uGl;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,P),b=mod(i.x+1.,P);return mix(mix(h2(vec2(a,i.y)),h2(vec2(b,i.y)),f.x),mix(h2(vec2(a,i.y+1.)),h2(vec2(b,i.y+1.)),f.x),f.y);}
vec3 aur(float t){float q=.5+.5*sin(t*6.2831853);return mix(mix(vec3(.04,.40,.42),vec3(.10,.62,.42),smoothstep(0.,.6,q)),vec3(.36,.20,.62),smoothstep(.62,1.,q));}
void main(){vec4 p=uIV*vec4(vU*2.-1.,1.,1.);vec3 d=normalize(p.xyz/p.w-uEye);float el=d.y,az=atan(d.x,-d.z);
vec3 c=mix(uC1,uC0,smoothstep(-.05,.75,el));c=mix(uC2,c,smoothstep(-.35,.08,el));
float w=uTm*.05,b=0.;
for(int i=0;i<4;i++){float k=float(i),hh=.16+k*.13+.10*n2(vec2(az*1.750704+k*3.1,w+k),11.)+.06*sin(az*3.+k*1.7+w*3.);float e=el-hh;float f=.55+.45*sin(az*(17.+k*5.)+n2(vec2(az*3.978874,w*2.+k*7.),25.)*7.+k*2.);f=mix(f*f,f,.35);
float g=smoothstep(-.012,.012,e)*exp(-max(0.,e)*(5.2-k*.6));float sdw=smoothstep(-.10,.0,e)*(1.-smoothstep(-.012,.012,e));c*=1.-sdw*.22*uAur;c+=aur(k*.21+.16*sin(az+w)+.1)*g*f*(.30-.03*k)*uAur;}
c+=uGl.rgb*uGl.w;
c+=(h2(gl_FragCoord.xy)-.5)*.006;
gl_FragColor=vec4(sqrt(clamp(c,0.,4.)*.25),uBk);}`;
  // 玻璃球：邊緣亮、中間透明，兩道窗戶的反光
  const VS_GL = 'attribute vec3 aP,aN;uniform mat4 uVP,uM;varying vec3 vW,vN;void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*aN;gl_Position=uVP*w;}';
  const FS_GL = HP + `varying vec3 vW,vN;uniform vec3 uEye,uRim,uKD;uniform float uA,uTm;
void main(){vec3 N=normalize(vN),V=normalize(uEye-vW);float f=1.-clamp(dot(N,V),0.,1.);float e=pow(f,3.2),e2=pow(f,9.);
vec3 R=reflect(-V,N);float wn=0.;vec3 a=normalize(vec3(-.62,.52,.58));vec2 q=vec2(dot(R,normalize(cross(vec3(0,1,0),a))),dot(R,normalize(cross(a,normalize(cross(vec3(0,1,0),a))))));
if(dot(R,a)>0.){vec2 g=abs(q);wn=smoothstep(.27,.25,g.x)*smoothstep(.34,.32,g.y);wn*=smoothstep(.012,.028,abs(q.x))*smoothstep(.012,.028,abs(q.y));}
float sp=pow(max(dot(R,normalize(vec3(.74,.40,.54))),0.),190.);
vec3 c=uRim*(e*.55+e2*1.1)+vec3(.75,.86,1.)*wn*(.16+.3*f)+vec3(1.,.86,.62)*sp*.6;
float al=clamp(e*.34+e2*.3,0.,1.);gl_FragColor=vec4(sqrt(clamp(c,0.,4.)*.25)*uA,al*uA*.6);}`;
  const FS_CP = HP + 'varying vec2 vU;uniform sampler2D uS;void main(){gl_FragColor=texture2D(uS,vU);}';
  const FS_DN = HP + `varying vec2 vU;uniform sampler2D uS;uniform vec2 uPx;uniform float uTh;
vec3 g(vec2 o){vec3 c=texture2D(uS,vU+o*uPx).rgb;return c*c*4.;}
void main(){vec3 c=(g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25;if(uTh>0.){float l=max(c.r,max(c.g,c.b));c*=clamp((l-uTh)/max(l,.001),0.,1.);c=min(c,vec3(3.));}gl_FragColor=vec4(sqrt(clamp(c,0.,4.)*.25),1.);}`;
  const FS_BL = HP + `varying vec2 vU;uniform sampler2D uS;uniform vec2 uPx;
vec3 g(float o){vec3 c=texture2D(uS,vU+o*uPx).rgb;return c*c;}
void main(){vec3 c=g(0.)*.1964+(g(1.4118)+g(-1.4118))*.2969+(g(3.2941)+g(-3.2941))*.0945+(g(5.1765)+g(-5.1765))*.0104;gl_FragColor=vec4(sqrt(c),1.);}`;
  const FS_PO = HP + `varying vec2 vU;uniform sampler2D uS,uB,uC,uG,uW;uniform vec4 uTs,uFd,uFl;uniform float uBm,uFog,uVg,uTm,uGr,uAsp,uSat,uExp;uniform vec3 uFgC;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 T(sampler2D s,vec2 u){vec3 c=texture2D(s,u).rgb;return c*c*4.;}
void main(){vec2 u=vU;float wp=0.,ed=0.;
if(uFog>.001){float w0=texture2D(uW,u).r,w1=texture2D(uW,u+vec2(.006,.004)).r;wp=smoothstep(.18,.62,w0);ed=(w0-w1);float dr=n2(u*vec2(90.,90./uAsp));u+=ed*.05*uFog;float dp=smoothstep(.80,.95,n2(u*vec2(46.,46./uAsp)+3.))*wp*.6;u+=(dr-.5)*.004*uFog*(1.-wp)+dp*.008*uFog;}
vec3 s=T(uS,u),b=T(uB,u),c8=T(uC,u);
float k=max(smoothstep(uTs.y,uTs.y+.42,abs(u.y-uTs.x))*uTs.z,texture2D(uS,u).a*2.)+uTs.w;
vec3 c=k<1.?mix(s,b,clamp(k,0.,1.)):mix(b,c8,clamp(k-1.,0.,1.));
if(uFog>.001){float fr=n2(u*vec2(7.,7./uAsp))*.5+n2(u*vec2(19.,19./uAsp))*.3+n2(u*vec2(150.,150./uAsp))*.2;vec3 f=c8*.62+uFgC*(.30+.26*fr);float m=uFog*(1.-wp);c=mix(c,f,m);c+=uFgC*max(0.,ed)*2.2*uFog;c*=1.-max(0.,-ed)*1.1*uFog;}
c+=T(uG,vU)*uBm;c*=uExp;
c=c*(1.+c*.12)/(1.+c*.62);c*=1.18;
float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,uSat);
c=mix(c,c*vec3(.94,.99,1.08)+vec3(.004,.006,.016),smoothstep(.35,.0,g));
vec2 q=(vU-.5)*vec2(min(1.,uAsp*1.25),1.);c*=1.-uVg*smoothstep(.12,.62,dot(q,q)*1.6);
c=pow(max(c,0.),vec3(1./2.2));c+=(h2(vU*913.+fract(uTm)*37.)-.5)*uGr;
c=mix(c,uFl.rgb,uFl.a);c=mix(c,uFd.rgb,uFd.a);gl_FragColor=vec4(c,1.);}`;

  /* ---------- 小片子的批次 ---------- */
  const SPN = 2600;
  class Sprites {
    constructor(){ this.b = new ArrayBuffer(SPN * 4 * 36); this.f = new Float32Array(this.b); this.u = new Uint8Array(this.b); this.n = 0; }
    clear(){ this.n = 0; }
    // kind：0 柔光 1 散景圓片 2 閃光 3 雪花 4 紙星星 5 一圈光 6 影子；add：1 加亮、0 蓋上去
    add(x, y, z, s, c, a = 1, kind = 0, add = 1, rot = 0, sy = s){
      if (this.n >= SPN || a <= .002 || s <= 0) return; const F = this.f, U = this.u, cs = Math.cos(rot), sn = Math.sin(rot);
      for (let k = 0; k < 4; k++){
        const qx = k === 0 || k === 3 ? -1 : 1, qy = k < 2 ? -1 : 1, o = (this.n * 4 + k) * 9, ox = qx * s, oy = qy * sy;
        F[o] = x; F[o + 1] = y; F[o + 2] = z; F[o + 3] = ox * cs - oy * sn; F[o + 4] = ox * sn + oy * cs; F[o + 5] = qx; F[o + 6] = qy;
        const q = o * 4 + 28; U[q] = Math.min(255, c[0] * 255); U[q + 1] = Math.min(255, c[1] * 255); U[q + 2] = Math.min(255, c[2] * 255); U[q + 3] = Math.max(0, Math.min(255, a * 255)); U[q + 4] = kind; U[q + 5] = Math.round(add * 255); U[q + 6] = 0; U[q + 7] = 0;
      }
      this.n++;
    }
  }

  function create(cv, opt = {}){
    const at = {alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false};
    let gl = null, g2 = true;
    try { gl = opt.gl1 ? null : cv.getContext('webgl2', at); } catch (e) {}
    if (!gl){ g2 = false; try { gl = cv.getContext('webgl', at); } catch (e) {} }
    if (!gl) return null;
    const dtex = g2 || gl.getExtension('WEBGL_depth_texture'); if (!g2) gl.getExtension('OES_element_index_uint');
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn('[x25] 著色器', gl.getShaderInfoLog(x)); return x; };
    const AT = ['aP', 'aN', 'aC', 'aU', 'aQ', 'aK'];
    const prog = (v, f) => {
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); AT.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link ' + gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++){ const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
      return {p, u};
    };
    let PR;
    try { PR = {lit: prog(VS_LIT, FS_LIT), sh: prog(VS_SH, FS_SH), sp: prog(VS_SP, FS_SP), sky: prog(VS_FS, FS_SKY), gl: prog(VS_GL, FS_GL), dn: prog(VS_FS, FS_DN), bl: prog(VS_FS, FS_BL), po: prog(VS_FS, FS_PO), cp: prog(VS_FS, FS_CP)}; }
    catch (e) { console.warn('[x25] 這台畫不出來', e); return null; }

    const buf = (t, d, use) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, use || gl.STATIC_DRAW); return b; };
    const G = {gl, g2, info: {}, scale: 1, meshes: 0};
    /* ---------- 網格、貼圖 ---------- */
    G.mesh = o => {
      const n = o.P.length / 3, u32 = n > 65535; G.meshes++;
      const m = {n: o.I.length, t: u32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, p: buf(gl.ARRAY_BUFFER, o.P instanceof Float32Array ? o.P : new Float32Array(o.P))};
      const nn = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) nn[i * 4 + k] = Math.max(-127, Math.min(127, Math.round(o.N[i * 3 + k] * 127)));
      m.nb = buf(gl.ARRAY_BUFFER, nn);
      if (o.C){ const c = new Uint8Array(n * 4); for (let i = 0; i < n * 4; i++) c[i] = Math.max(0, Math.min(255, Math.round(o.C[i] * 255))); m.c = buf(gl.ARRAY_BUFFER, c); }
      if (o.U) m.u = buf(gl.ARRAY_BUFFER, new Float32Array(o.U));
      m.i = buf(gl.ELEMENT_ARRAY_BUFFER, u32 ? new Uint32Array(o.I) : new Uint16Array(o.I));
      return m;
    };
    G.build = f => { const g = new Geo(); f(g); return G.mesh(g); };
    G.redo = (m, f) => {   // 形狀會一直變的（綁在星星上的緞帶）：點數不變，重新寫進去
      const g = new Geo(); f(g); const n = g.P.length / 3, nn = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) nn[i * 4 + k] = Math.round(g.N[i * 3 + k] * 127);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.P), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, m.nb); gl.bufferData(gl.ARRAY_BUFFER, nn, gl.DYNAMIC_DRAW); return m;
    };
    G.move = (m, P, N) => {   // 點數不變、只換位置和法線（娃娃的手往前彎）。N 是 Int8Array，一個點 4 格
      gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.bufferData(gl.ARRAY_BUFFER, P, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, m.nb); gl.bufferData(gl.ARRAY_BUFFER, N, gl.DYNAMIC_DRAW);
    };
    G.tex = (src, o = {}) => {
      const t = o.t || gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !!o.flip);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height, pot = g2 || (!(w & (w - 1)) && !(h & (h - 1))), wrap = o.rep && pot ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      if (pot && !o.nomip){ gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      return t;
    };
    { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1, 1); G.white = G.tex(c, {nomip: 1}); x.fillStyle = '#000'; x.fillRect(0, 0, 1, 1); G.black = G.tex(c, {nomip: 1}); }
    G.fiber = G.white;
    const fsq = buf(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]));
    const spq = new Sprites(), spb = buf(gl.ARRAY_BUFFER, SPN * 4 * 36, gl.DYNAMIC_DRAW);
    { const ix = new Uint16Array(SPN * 6); for (let i = 0; i < SPN; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); G.spi = buf(gl.ELEMENT_ARRAY_BUFFER, ix); }
    G.sprites = spq;

    /* ---------- 畫布（一層一層） ---------- */
    const fbo = {}, kill = t => { if (!t) return; if (t.t) gl.deleteTexture(t.t); if (t.r) gl.deleteRenderbuffer(t.r); if (t.d) gl.deleteRenderbuffer(t.d); if (t.f) gl.deleteFramebuffer(t.f); };
    const target = (w, h, o = {}) => {
      const r = {w, h, f: gl.createFramebuffer()}; gl.bindFramebuffer(gl.FRAMEBUFFER, r.f);
      if (o.ms){ r.r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r.r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, o.ms, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r.r); }
      else { r.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, r.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, r.t, 0); }
      if (o.depth){ r.d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r.d); if (o.ms) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, o.ms, gl.DEPTH_COMPONENT24, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, g2 ? gl.DEPTH_COMPONENT24 : gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r.d); }
      return r;
    };
    G.size = (w, h) => {
      w = Math.max(16, Math.round(w)); h = Math.max(16, Math.round(h)); if (G.w === w && G.h === h) return; G.w = w; G.h = h;
      ['ms', 'sc', 'a4', 'b4', 'a8', 'b8', 'g4', 'k4'].forEach(k => { kill(fbo[k]); fbo[k] = null; });
      const ms = g2 && !opt.noms ? Math.min(4, gl.getParameter(gl.MAX_SAMPLES)) : 0;
      if (ms > 1) fbo.ms = target(w, h, {ms, depth: 1});
      fbo.sc = target(w, h, {depth: !(ms > 1)});
      const q = k => [Math.max(4, Math.round(w / k)), Math.max(4, Math.round(h / k))];
      fbo.a4 = target(...q(3)); fbo.b4 = target(...q(3)); fbo.a8 = target(...q(9)); fbo.b8 = target(...q(9)); fbo.g4 = target(...q(4)); fbo.k4 = target(...q(4));
    };
    /* ---------- 影子 ---------- */
    const SHN = opt.shadow === undefined ? 1536 : opt.shadow;
    if (dtex && SHN){
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
      if (g2) gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHN, SHN, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT, SHN, SHN, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
      let c = null; if (!g2){ c = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, c); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SHN, SHN, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); } else { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) fbo.sh = {f, t}; else console.info('[x25] 沒有影子貼圖');
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    const bind = (i, b, n, ty, nm, st, of) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, ty, !!nm, st || 0, of || 0); };
    const off = i => gl.disableVertexAttribArray(i);
    const tx = (u, t, loc) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, u); };
    const full = () => { bind(0, fsq, 2, gl.FLOAT); [1, 2, 3, 4, 5].forEach(off); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const to = (r, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, r ? r.f : null); gl.viewport(0, 0, r ? r.w : w, r ? r.h : h); };
    function inv(m){   // 4×4 反矩陣
      const a = m, o = new Float32Array(16), b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6], b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
      let d = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; d = 1 / d;
      o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
      o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
      o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
      o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d;
      return o;
    }
    /* ---------- 畫一格 ----------
       S：{cam:{eye,at,fov,roll}, env:{key,keyC,a0,a1,fogC,fogP,pl:[[x,y,z,r,[r,g,b]]],sky,shC,shR}, nodes:[…], glass, post} */
    const PLv = new Float32Array(24), PCv = new Float32Array(18);
    G.view = (cam, asp) => {
      // 直的畫面：左右看得到的範圍固定（fov 是左右的角度）；橫的畫面改成上下固定
      const fx = cam.fov * Math.PI / 180, fy = asp < .8 ? 2 * Math.atan(Math.tan(fx / 2) / asp) : 2 * Math.atan(Math.tan(fx / 2) / .8);
      const P = M4.persp(Math.min(2.4, fy), asp, cam.near || .12, cam.far || 260), r = cam.roll || 0, f = V.nrm(V.sub(cam.at, cam.eye)), up = r ? (() => { const s = V.nrm(V.crs(f, [0, 1, 0])), u = V.crs(s, f); return V.add(V.mul(u, Math.cos(r)), V.mul(s, Math.sin(r))); })() : [0, 1, 0];
      const W = M4.look(cam.eye, cam.at, up); return {P, V: W, VP: M4.mul(P, W)};
    };
    G.draw = S => {
      if (gl.isContextLost()) return; const e = S.env, w = G.w, h = G.h, asp = w / h, C = G.view(S.cam, asp); S.C = C;
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
      const kd = V.nrm(e.key), list = S.nodes.filter(n => n.vis !== false && n.m);
      /* 影子 */
      let LV = null; const so = fbo.sh && e.shR && S.shadow !== false;
      if (so){
        const c = e.shC, R = e.shR; LV = M4.mul(M4.ortho(-R, R, -R, R, .1, R * 6), M4.look(V.add(c, V.mul(kd, R * 3)), c, Math.abs(kd[1]) > .96 ? [0, 0, 1] : [0, 1, 0]));
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.sh.f); gl.viewport(0, 0, SHN, SHN); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(PR.sh.p); gl.uniformMatrix4fv(PR.sh.u.uVP, false, LV); [1, 2, 3, 4, 5].forEach(off);
        gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3);
        list.forEach(n => { if (n.cast === false) return; gl.uniformMatrix4fv(PR.sh.u.uM, false, n.M); bind(0, n.m.p, 3, gl.FLOAT); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, n.m.i); gl.drawElements(gl.TRIANGLES, n.m.n, n.m.t, 0); });
        gl.disable(gl.POLYGON_OFFSET_FILL);
      }
      /* 主畫面 */
      to(fbo.ms || fbo.sc); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (e.sky){
        const k = PR.sky, s = e.sky; gl.useProgram(k.p); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.uniformMatrix4fv(k.u.uIV, false, inv(C.VP)); gl.uniform3fv(k.u.uEye, S.cam.eye); gl.uniform3fv(k.u.uC0, s.c0); gl.uniform3fv(k.u.uC1, s.c1); gl.uniform3fv(k.u.uC2, s.c2); gl.uniform1f(k.u.uTm, S.t || 0); gl.uniform1f(k.u.uAur, s.aur || 0); gl.uniform4fv(k.u.uGl, s.glow || [0, 0, 0, 0]); gl.uniform1f(k.u.uBk, S.dof ? S.dof[4] === undefined ? S.dof[3] : S.dof[4] : 0); full(); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
      }
      const p = PR.lit, u = p.u; gl.useProgram(p.p); gl.uniformMatrix4fv(u.uVP, false, C.VP); gl.uniformMatrix4fv(u.uL, false, LV || M4.id()); gl.uniform3fv(u.uEye, S.cam.eye); gl.uniform3fv(u.uKD, kd); gl.uniform3fv(u.uKC, e.keyC); gl.uniform3fv(u.uA0, e.a0); gl.uniform3fv(u.uA1, e.a1);
      gl.uniform3fv(u.uFogC, e.fogC || [0, 0, 0]); gl.uniform4fv(u.uFogP, e.fogP || [0, 0, 0, 0]); gl.uniform1f(u.uShOn, so ? 1 : 0); gl.uniform1f(u.uShPx, 1 / SHN); gl.uniform1f(u.uEm, e.em === undefined ? 3 : e.em); gl.uniform4fv(u.uDf, S.dof ? S.dof.slice(0, 4) : [0, 1e3, 1, 0]);
      PLv.fill(0); PCv.fill(0); (e.pl || []).slice(0, 6).forEach((l, i) => { PLv.set([l[0], l[1], l[2], l[3]], i * 4); PCv.set(l[4], i * 3); }); gl.uniform4fv(u.uPL, PLv); gl.uniform3fv(u.uPC, PCv);
      if (so) tx(1, fbo.sh.t, u.uSh); else tx(1, G.white, u.uSh); tx(2, G.fiber, u.uFb);
      list.forEach(n => {
        const m = n.m; gl.uniformMatrix4fv(u.uM, false, n.M); gl.uniform1f(u.uMode, n.mode || 0); gl.uniform1f(u.uGm, n.gm || 1); gl.uniform1f(u.uFuzz, n.fuzz === undefined ? 1 : n.fuzz); gl.uniform4fv(u.uTint, n.tint || [1, 1, 1, 0]); gl.uniform1f(u.uKill, n.kill || 0); tx(0, n.tex || G.white, u.uT);
        bind(0, m.p, 3, gl.FLOAT); bind(1, m.nb, 3, gl.BYTE, true, 4); if (m.c) bind(2, m.c, 4, gl.UNSIGNED_BYTE, true); else { off(2); gl.vertexAttrib4f(2, 1, 1, 1, 0); } if (m.u) bind(3, m.u, 2, gl.FLOAT); else { off(3); gl.vertexAttrib2f(3, 0, 0); } off(4); off(5);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); if (n.cull){ gl.enable(gl.CULL_FACE); } gl.drawElements(gl.TRIANGLES, m.n, m.t, 0); if (n.cull) gl.disable(gl.CULL_FACE);
      });
      /* 透明的：先小片子，再玻璃 */
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false);   // alpha 是「該糊多少」，不要動到
      if (spq.n){
        const k = PR.sp; gl.useProgram(k.p); gl.uniformMatrix4fv(k.u.uV, false, C.V); gl.uniformMatrix4fv(k.u.uPr, false, C.P); gl.bindBuffer(gl.ARRAY_BUFFER, spb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, spq.f.subarray(0, spq.n * 36));
        off(1); off(3); bind(0, spb, 3, gl.FLOAT, false, 36, 0); bind(4, spb, 4, gl.FLOAT, false, 36, 12); bind(2, spb, 4, gl.UNSIGNED_BYTE, true, 36, 28); bind(5, spb, 2, gl.UNSIGNED_BYTE, true, 36, 32); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.spi); gl.drawElements(gl.TRIANGLES, spq.n * 6, gl.UNSIGNED_SHORT, 0); off(4); off(5);
      }
      if (S.glass && S.glass.a > .01){
        const k = PR.gl, q = S.glass; gl.useProgram(k.p); gl.uniformMatrix4fv(k.u.uVP, false, C.VP); gl.uniformMatrix4fv(k.u.uM, false, q.M); gl.uniform3fv(k.u.uEye, S.cam.eye); gl.uniform3fv(k.u.uRim, q.rim || [.5, .72, 1]); gl.uniform1f(k.u.uA, q.a); gl.enable(gl.CULL_FACE);
        bind(0, q.m.p, 3, gl.FLOAT); bind(1, q.m.nb, 3, gl.BYTE, true, 4); [2, 3, 4, 5].forEach(off); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.m.i); gl.drawElements(gl.TRIANGLES, q.m.n, q.m.t, 0); gl.disable(gl.CULL_FACE);
      }
      gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      if (fbo.ms){ gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbo.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbo.sc.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); }
      /* 後製 */
      const dn = (src, dst, th) => { to(dst); const k = PR.dn; gl.useProgram(k.p); tx(0, src.t, k.u.uS); gl.uniform2f(k.u.uPx, .5 / dst.w, .5 / dst.h); gl.uniform1f(k.u.uTh, th || 0); full(); };
      const blur = (a, b, r) => { const k = PR.bl; gl.useProgram(k.p); to(b); tx(0, a.t, k.u.uS); gl.uniform2f(k.u.uPx, r / a.w, 0); full(); to(a); tx(0, b.t, k.u.uS); gl.uniform2f(k.u.uPx, 0, r / a.h); full(); };
      const o = S.post || {};
      dn(fbo.sc, fbo.a4); blur(fbo.a4, fbo.b4, 1); dn(fbo.a4, fbo.a8); blur(fbo.a8, fbo.b8, 1); blur(fbo.a8, fbo.b8, 1.6);
      dn(fbo.sc, fbo.g4, o.th === undefined ? .62 : o.th); blur(fbo.g4, fbo.k4, 1.2); blur(fbo.g4, fbo.k4, 2.6);
      const k = PR.po, U = k.u; to(null, w, h); gl.useProgram(k.p); tx(0, fbo.sc.t, U.uS); tx(1, fbo.a4.t, U.uB); tx(2, fbo.a8.t, U.uC); tx(3, fbo.g4.t, U.uG); tx(4, o.wipe || G.black, U.uW);
      gl.uniform4fv(U.uTs, o.ts || [.5, .2, 0, 0]); gl.uniform4fv(U.uFd, o.fade || [0, 0, 0, 0]); gl.uniform4fv(U.uFl, o.flash || [1, 1, 1, 0]); gl.uniform1f(U.uBm, o.bloom === undefined ? .7 : o.bloom); gl.uniform1f(U.uFog, o.fog || 0); gl.uniform1f(U.uVg, o.vig === undefined ? .5 : o.vig); gl.uniform1f(U.uTm, (S.t || 0) % 60); gl.uniform1f(U.uGr, o.grain === undefined ? .035 : o.grain); gl.uniform1f(U.uAsp, asp); gl.uniform1f(U.uSat, o.sat === undefined ? 1.06 : o.sat); gl.uniform1f(U.uExp, o.exp === undefined ? 1 : o.exp); gl.uniform3fv(U.uFgC, o.fogC || [.42, .5, .66]);
      full();
    };
    // 立體的點 → 畫面上的位置（0～1，左上角是 0,0）；在鏡頭後面回 null
    G.proj = (S, p) => { const q = M4.pt((S.C || G.view(S.cam, G.w / G.h)).VP, p); return q[3] <= .01 ? null : [q[0] / q[3] * .5 + .5, .5 - q[1] / q[3] * .5, q[3]]; };
    // 太卡就降解析度（ms：最近平均一格幾毫秒）
    // 太慢（一秒不到 25 格）就降解析度，一次降到差不多剛好。降了沒有比較快就還原：手機的低耗電模式本來就鎖 30 格，降了只會白白變糊。試兩次都沒用就不再試
    const TN = {ms: 0, from: 1, on: false, miss: 0, rest: 0};
    G.tune = ms => {
      if (TN.on){ TN.on = false; if (ms > TN.ms * .92){ G.scale = TN.from; TN.miss++; TN.rest = 6; return true; } }
      if (TN.rest > 0){ TN.rest--; return false; }
      if (ms <= 40 || G.scale <= .5 || TN.miss > 1) return false;
      TN.ms = ms; TN.from = G.scale; TN.on = true; G.scale = Math.max(.5, Math.min(G.scale - .1, G.scale * Math.sqrt(30 / ms))); return true;
    };
    G.lost = () => gl.isContextLost();
    G.free = () => { try { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) {} };

    /* ---------- 娃娃 ---------- */
    const VER = typeof NEST_V !== 'undefined' ? '?v=' + NEST_V : '', img = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
    G.img = img;
    // 有 3D 掃描的七隻。yaw：先轉幾度臉才朝前（跟 js/wash.js 的 WS_SCAN 一樣）；gm：貼圖太暗的調亮
    const SCAN = {sloth: {}, egg: {}, dog: {yaw: Math.PI / 2, gm: .6}, nyanko: {}, dino: {}, piggy: {yaw: .62}, platy: {yaw: -Math.PI / 2, gm: .92}};   // 火腿的掃描檔臉歪一邊，轉正
    G.hasScan = id => !!SCAN[id];
    G.doll = async (id, wide) => {   // wide：從正面看多寬
      const c = SCAN[id]; if (!c) return G.stand(id, wide);
      const fn = (G.file && G.file[id]) || id;   // 這部片要換用別的檔（跨年短片的火腿用補好腳的那一份）
      const [ab, im] = await Promise.all([fetch(`models/wash/${fn}.bin${VER}`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('bin')))), img(`models/wash/${fn}.jpg${VER}`)]);
      const hd = new Uint32Array(ab, 0, 4); if (hd[0] !== 0x314d5357) throw new Error('fmt');
      const n = hd[1], ni = hd[2], a = c.yaw || 0, co = Math.cos(a), si = Math.sin(a), p0 = new Float32Array(ab, 16, n * 3), u0 = new Uint16Array(ab, 16 + n * 12, n * 2), n0 = new Int8Array(ab, 16 + n * 16, n * 4);
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Uv = new Float32Array(n * 2), lo = [9, 9, 9], hi = [-9, -9, -9];
      for (let i = 0; i < n; i++){ const x = p0[i * 3], y = p0[i * 3 + 1], z = p0[i * 3 + 2], q = [x * co + z * si, y, -x * si + z * co], nx = n0[i * 4] / 127, nz = n0[i * 4 + 2] / 127; for (let j = 0; j < 3; j++){ P[i * 3 + j] = q[j]; if (q[j] < lo[j]) lo[j] = q[j]; if (q[j] > hi[j]) hi[j] = q[j]; } N[i * 3] = nx * co + nz * si; N[i * 3 + 1] = n0[i * 4 + 1] / 127; N[i * 3 + 2] = -nx * si + nz * co; Uv[i * 2] = u0[i * 2] / 65535; Uv[i * 2 + 1] = u0[i * 2 + 1] / 65535; }
      const k = wide / (hi[0] - lo[0]), cx = (lo[0] + hi[0]) / 2, cz = (lo[2] + hi[2]) / 2;
      for (let i = 0; i < n; i++){ P[i * 3] = (P[i * 3] - cx) * k; P[i * 3 + 1] = (P[i * 3 + 1] - lo[1]) * k; P[i * 3 + 2] = (P[i * 3 + 2] - cz) * k; }
      const I = new Uint16Array(ab, 16 + n * 20, ni); return {id, m: G.mesh({P, N, U: Uv, I}), N, I, tex: G.tex(im), mode: 1, gm: c.gm || 1, w: wide, h: (hi[1] - lo[1]) * k, d: (hi[2] - lo[2]) * k, k, P};
    };
    // 照片的外框：沿著不透明的邊走一圈（從最上面那一點開始，順時針摸著邊走），回傳一圈點 [x, y, 往外的方向 x, y]
    const outline = (D, W, st) => {
      const n = Math.floor(W / st), on = (x, y) => x >= 0 && y >= 0 && x < n && y < n && D[(y * st * W + x * st) * 4 + 3] > 128, DR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
      let sx = -1, sy = 0; for (; sy < n && sx < 0; sy++) for (let x = 0; x < n; x++) if (on(x, sy)){ sx = x; break; } if (sx < 0) return []; sy--;
      const L = []; let x = sx, y = sy, d = 0; for (let g = 0; g < 4000; g++){ L.push([x, y]); let k = 0, q = (d + 6) % 8; for (; k < 8 && !on(x + DR[q][0], y + DR[q][1]); k++) q = (q + 1) % 8; if (k > 7) break; x += DR[q][0]; y += DR[q][1]; d = q; if (x === sx && y === sy) break; }
      const m = L.length, S = L.map((_, i) => { let a = 0, b = 0; for (let j = -3; j <= 3; j++){ const e = L[(i + j + m) % m]; a += e[0]; b += e[1]; } return [a / 7, b / 7]; });   // 抹平鋸齒
      return S.filter((_, i) => i % 2 === 0).map((e, i, A) => { const a = A[(i + A.length - 1) % A.length], b = A[(i + 1) % A.length], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [(e[0] + .5) * st, (e[1] + .5) * st, ty / l, -tx / l]; });
    };
    // 沒有掃描的兩隻（彈跳豬、史努比）：照片做成有厚度的紙立牌（照片本來就有白邊）。側面也封起來：轉過去看得到一條白白的紙邊
    G.stand = async (id, wide) => {
      const im = await img(typeof SPR !== 'undefined' && SPR[id] ? SPR[id] : `img/${id}.png`), W = 512, H = 472, c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, W, H);
      const D = x.getImageData(0, 0, W, W).data; let x0 = W, x1 = 0, y0 = W, y1 = 0; for (let y = 0; y < H; y += 2) for (let q = 0; q < W; q += 2) if (D[(y * W + q) * 4 + 3] > 128){ if (q < x0) x0 = q; if (q > x1) x1 = q; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      x.fillStyle = '#efe9dd'; x.fillRect(0, H + 6, W, W - H - 6);   // 貼圖最下面留一條紙的顏色，給側面用
      const s = wide / (x1 - x0), sy = s * W / H, P = [], N = [], Uv = [], I = [], cx = (x0 + x1) / 2, th = .1, ol = outline(D, W, 4), n = ol.length;
      ol.forEach(([a, b, nx, ny], i) => [-1, 1].forEach(k => { P.push((a - cx) * s, (y1 - b) * sy, k * th / 2); N.push(nx, -ny, 0); Uv.push(.1 + .8 * i / n, .97); })); for (let i = 0; i < n; i++){ const a = i * 2, b = (i + 1) % n * 2; I.push(a, a + 1, b, b, a + 1, b + 1); }
      // 正反兩面只留照片那一塊（整張方的從側面看，照片外面會多出一條線）
      const X0 = Math.max(0, x0 - 3), X1 = Math.min(W, x1 + 3), Y0 = Math.max(0, y0 - 3), Y1 = Math.min(H, y1 + 3); [-1, 1].forEach(k => { const i0 = P.length / 3; [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]].forEach(([a, b]) => { P.push((a - cx) * s, (y1 - b) * sy, k * th / 2); N.push(0, .12, .99); Uv.push(a / W, b / W); }); I.push(i0, i0 + 2, i0 + 1, i0, i0 + 3, i0 + 2); });
      return {id, m: G.mesh({P, N, U: Uv, I}), tex: G.tex(c, {pre: false}), mode: 2, gm: 1, w: wide, h: (y1 - y0) * sy, d: th, flat: true, k: 1};
    };
    return G;
  }
  return {create, Geo, M4, V, hex, lin, mixHex};
})();
