/* 推毛線球的房間：算解得開嗎、最少推幾下、會不會把自己關住。check.cjs 和自動玩家（bot.js）都用這支。
   solve({w, h, open(x,y), balls:[[x,y]], holes:[[x,y]], at:[x,y]}) → {ok, n 最少推幾下, path:[[球x,球y,'u|d|l|r']…], trap 有沒有可能回不到 at, N 一共幾種局面}
   規則跟 js/mon/world.js 的 rollTo 一樣：一次推一顆、往前推、不能拉；球掉進洞裡洞就填平了，填平的洞人和球都走得過去。 */
(function(root){
  const D = {u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0]}, OP = {u: 'd', d: 'u', l: 'r', r: 'l'};
  const solve = (o, lim = 400000) => {
    const {w, h} = o, id = (x, y) => y * w + x, hole = o.holes.map(([x, y]) => id(x, y)), H = new Map(hole.map((k, i) => [k, i])), op = new Uint8Array(w * h), A = id(o.at[0], o.at[1]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) op[id(x, y)] = o.open(x, y) || H.has(id(x, y)) ? 1 : 0;
    const dv = {u: -w, d: w, l: -1, r: 1}, edge = (k, d) => (d === 'l' && k % w === 0) || (d === 'r' && k % w === w - 1);
    const fill = (s, bs, f) => { const seen = new Uint8Array(w * h), q = [s]; seen[s] = 1; for (let i = 0; i < q.length; i++) for (const d in dv){ if (edge(q[i], d)) continue; const k = q[i] + dv[d]; if (k < 0 || k >= w * h || seen[k] || !op[k] || bs.includes(k) || H.has(k) && !(f >> H.get(k) & 1)) continue; seen[k] = 1; q.push(k); } return [seen, Math.min(...q)]; };
    const b0 = o.balls.map(([x, y]) => id(x, y)).sort((a, b) => a - b), full = (1 << hole.length) - 1, Q = [{bs: b0, f: 0, p: A, pv: -1, mv: null}], S = new Set(); let ok = -1, trap = 0; { const [, m] = fill(A, b0, 0); S.add(b0 + '|0|' + m); }
    for (let i = 0; i < Q.length && Q.length < lim; i++){
      const s = Q[i], [seen] = fill(s.p, s.bs, s.f); if (!seen[A] && !trap) trap = i || 1; if (s.f === full){ if (ok < 0) ok = i; if (o.first) break; continue; }
      for (const b of s.bs) for (const d in dv){ if (edge(b, d) || edge(b, OP[d])) continue; const to = b + dv[d], fr = b - dv[d]; if (to < 0 || to >= w * h || fr < 0 || fr >= w * h || !seen[fr] || !op[to] || s.bs.includes(to)) continue;
        let f = s.f, bs; if (H.has(to) && !(f >> H.get(to) & 1)){ f |= 1 << H.get(to); bs = s.bs.filter(k => k !== b); } else bs = s.bs.map(k => k === b ? to : k).sort((a, c) => a - c);
        const [, m] = fill(b, bs, f), key = bs + '|' + f + '|' + m; if (S.has(key)) continue; S.add(key); Q.push({bs, f, p: b, pv: i, mv: [b % w, b / w | 0, d]}); } }
    const path = []; for (let i = ok; i > 0; i = Q[i].pv) path.unshift(Q[i].mv); return {ok: ok >= 0, n: path.length, path, trap, N: Q.length, lim: Q.length >= lim};
  };
  root.ROLL = {solve, D}; if (typeof module !== 'undefined') module.exports = root.ROLL;
})(typeof globalThis !== 'undefined' ? globalThis : this);
