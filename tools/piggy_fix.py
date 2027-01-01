"""火腿的掃描檔沒有掃到肚子底下，四隻腳也只有外側半圈，近看邊緣是破的。
這支把下緣切齊，補上圓圓的肚子和四隻完整的腳（黃色的蹄子），上半身、臉、貼圖都照原本的。
用法：/usr/bin/python3 tools/piggy_fix.py models/wash   → 讀 piggy.bin／jpg，寫出 piggy_full.bin／jpg（原本的不動，js/ny26.js 用補好的這份）
格式跟 tools/wash_models.py 一樣。"""
import struct, sys, math, os
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]; b = open(os.path.join(D, 'piggy.bin'), 'rb').read(); magic, n, ni, ex = struct.unpack('<4I', b[:16])
P = [struct.unpack_from('<3f', b, 16 + i * 12) for i in range(n)]; U = [struct.unpack_from('<2H', b, 16 + n * 12 + i * 4) for i in range(n)]; N = [struct.unpack_from('<4b', b, 16 + n * 16 + i * 4) for i in range(n)]
I = struct.unpack_from('<%dH' % ni, b, 16 + n * 20); im = Image.open(os.path.join(D, 'piggy.jpg')).convert('RGB'); W = im.size[0]
# 尺寸換成短片裡的（寬 .54、腳底 0），數字比較好看
YA = .62; w = [p[0] * math.cos(YA) + p[2] * math.sin(YA) for p in P]; K = .54 / (max(w) - min(w)); y0 = min(p[1] for p in P); inv = lambda q: (q[0] / K, q[1] / K + y0, q[2] / K)
V = [((p[0] * K, (p[1] - y0) * K, p[2] * K), (u[0] / 65535, u[1] / 65535), (m[0] / 127, m[1] / 127, m[2] / 127)) for p, u, m in zip(P, U, N)]
C = .134; lerp = lambda a, c, t: tuple(x + (y - x) * t for x, y in zip(a, c)); O, OI = [], []; memo = {}; segs = []
def add(v): O.append(v); return len(O) - 1
def keep(i):
    if i not in memo: memo[i] = add(V[i])
    return memo[i]
def cut(i, j):
    k = (min(i, j), max(i, j), 'c')
    if k not in memo: t = (C - V[k[0]][0][1]) / (V[k[1]][0][1] - V[k[0]][0][1]); memo[k] = add(tuple(lerp(V[k[0]][q], V[k[1]][q], t) for q in range(3)))
    return memo[k]
used = Image.new('L', (W, W), 0); dr = ImageDraw.Draw(used)
for t in range(0, ni, 3):
    T = I[t:t + 3]; up = [V[i][0][1] >= C for i in T]; s = sum(up)
    if s == 0: continue
    dr.polygon([(V[i][1][0] * W, V[i][1][1] * W) for i in T], fill=255, outline=255)
    if s == 3: OI += [keep(i) for i in T]; continue
    r = up.index(True) if s == 1 else up.index(False); a, c, d = T[r], T[(r + 1) % 3], T[(r + 2) % 3]
    if s == 1: x, y = cut(a, c), cut(a, d); OI += [keep(a), x, y]; segs.append((x, y))
    else: x, y = cut(a, c), cut(a, d); OI += [x, keep(c), keep(d), x, keep(d), y]; segs.append((y, x))
# 切口連成一圈（同一個位置的點，貼圖接縫會有兩個）
key = lambda i: tuple(round(v * 3000) for v in O[i][0]); nx = {}
for x, y in segs:
    if key(x) != key(y): nx.setdefault(key(x), []).append((key(y), x)); nx.setdefault(key(y), []).append((key(x), y))
best = []; left = set(nx)
while left:
    s = left.pop(); L = [s]; cur = s
    while True:
        z = [k for k, _ in nx[cur] if k in left]
        if not z: break
        cur = z[0]; left.discard(cur); L.append(cur)
    if len(L) > len(best): best = L
loop = [O[nx[k][0][1]] for k in best]; print('切口一圈', len(loop), '點；頭尾距離', round(math.dist(loop[0][0], loop[-1][0]), 3))
cx = sum(v[0][0] for v in loop) / len(loop); cz = sum(v[0][2] for v in loop) / len(loop); ang = lambda v: math.atan2(v[0][2] - cz, v[0][0] - cx); loop.sort(key=ang)
px = lambda uv: im.getpixel((min(W - 1, int(uv[0] * W)), min(W - 1, int(uv[1] * W))))
# 四隻腳：原本的點靠近地面的分成四堆
low = [v for v in V if v[0][1] < .075]; G = []
for v in low:
    H = [g for g in G if any(math.dist(v[0], q[0]) < .035 for q in g)]; m = [v]
    for h in H: m += h; G.remove(h)
    G.append(m)
G = sorted([g for g in G if len(g) > 8], key=len)[-4:]; feet = []
for g in G:
    lo = [q[0] for q in g if q[0][1] < .03] or [q[0] for q in g]; hi = [q[0] for q in g if q[0][1] > .045]; f = lambda L, k: sum(q[k] for q in L) / len(L)
    a, c = (f(lo, 0), f(lo, 2)), (f(hi, 0), f(hi, 2)); feet.append((a, c)); print('腳', len(g), [round(x, 3) for x in a + c])
# 貼圖：在沒用到的地方找一塊空的，左邊畫肚子（切口的顏色慢慢變成肚子的粉紅），右邊畫腳
BW, BH = 176, 72; fat = used.filter(ImageFilter.MaxFilter(9)); spot = None
for y in range(4, W - BH - 4, 6):
    for x in range(4, W - BW - 4, 6):
        if fat.crop((x, y, x + BW, y + BH)).getextrema()[1] == 0: spot = (x, y); break
    if spot: break
print('貼圖空的地方', spot); sx, sy = spot; pal = im.load(); M = 112; nl = len(loop); edge = [px(v[1]) for v in loop]
sm = [tuple(sum(edge[(i + j) % nl][k] for j in range(-3, 4)) / 7 for k in range(3)) for i in range(nl)]; pink = tuple(sum(e[k] for e in edge) / nl for k in range(3)); belly = tuple(c * f for c, f in zip(pink, (.97, .93, .93)))
for x in range(M):
    q = x / (M - 1) * nl; i = int(q) % nl; e = lerp(sm[i], sm[(i + 1) % nl], q - int(q))
    for y in range(BH): t = min(1, y / (BH - 1) * 1.5); pal[sx + x, sy + y] = tuple(int(round(v)) for v in lerp(e, belly, t * t * (3 - 2 * t)))
hoof, hd = (190, 148, 66), (150, 110, 44); LW = (BW - M) // 4; tops = []
for a, c in feet:   # 每隻腳一條：上面接旁邊身體的顏色，往下變粉紅，最下面是蹄子
    q = sorted(V, key=lambda v: math.hypot(v[0][0] - c[0], (v[0][1] - .165) * 1.2, v[0][2] - c[1]))[:14]; tops.append(tuple(sum(px(v[1])[k] for v in q) / len(q) for k in range(3)))
for w4 in range(4):
    tp = tops[w4]; leg = lerp(tp, (222, 152, 150), .6)
    for x in range(M + w4 * LW, M + (w4 + 1) * LW):
        for y in range(BH): t = y / (BH - 1); c = lerp(tp, leg, max(0, min(1, (t - .15) * 2.4))) if t < .72 else lerp(hoof, hd, (t - .72) / .28); pal[sx + x, sy + y] = tuple(max(0, min(255, int(v))) for v in c)
uvB = lambda i, r: ((sx + .5 + i / nl * (M - 1)) / W, (sy + .5 + r * (BH - 1)) / W); uvL = lambda w4, a, r: ((sx + M + w4 * LW + 3 + abs(a * 2 - 1) * (LW - 6)) / W, (sy + .5 + r * (BH - 1)) / W)
def norm(v): l = math.sqrt(sum(x * x for x in v)) or 1; return tuple(x / l for x in v)
def grid(R, out):   # R：一圈一圈的點 [(位置, uv)]；算平滑的法線（朝外）
    rn, cn = len(R), len(R[0]); base = len(O); nm = [[[0, 0, 0] for _ in range(cn)] for _ in range(rn)]; tri = []
    for r in range(rn - 1):
        for c in range(cn - 1):
            for T in (((r, c), (r + 1, c), (r, c + 1)), ((r, c + 1), (r + 1, c), (r + 1, c + 1))):
                a, e, g = [R[i][j][0] for i, j in T]; q = [e[k] - a[k] for k in range(3)]; s = [g[k] - a[k] for k in range(3)]; m = (q[1] * s[2] - q[2] * s[1], q[2] * s[0] - q[0] * s[2], q[0] * s[1] - q[1] * s[0]); mid = [(a[k] + e[k] + g[k]) / 3 for k in range(3)]
                if sum(m[k] * (mid[k] - out[k]) for k in range(3)) < 0: T = (T[0], T[2], T[1]); m = tuple(-v for v in m)
                tri.append(T)
                for i, j in T:
                    for k in range(3): nm[i][j][k] += m[k]
    for r in range(rn):
        for k in range(3): s = nm[r][0][k] + nm[r][-1][k]; nm[r][0][k] = nm[r][-1][k] = s
        for c in range(cn): O.append((R[r][c][0], R[r][c][1], norm(nm[r][c])))
    for T in tri: OI.extend(base + i * cn + j for i, j in T)
    return base, cn
# 肚子：從切口往中間收，像一個淺淺的碗
RN = 9; rings = []
for r in range(RN):
    t = r / (RN - 1); s = math.cos(t * math.pi / 2) if r < RN - 1 else 0; d = .058 * math.sin(t * math.pi / 2); row = []
    for i in range(nl + 1): v = loop[i % nl][0]; row.append(((cx + (v[0] - cx) * s, C - d * min(1, math.hypot(v[0] - cx, v[2] - cz) / .17 + .25 + t), cz + (v[2] - cz) * s), uvB(i, t)))
    rings.append(row)
base, cn = grid(rings, (cx, C + .25, cz))
for i in range(nl + 1): v = O[base + i]; O[base + i] = (v[0], v[1], norm(lerp(v[2], loop[i % nl][2], .75)))   # 接縫的法線跟著身體，看不出接的地方
# 腳
SEG = 16; prof = [(.235, .010, 0), (.215, .034, .04), (.180, .045, .10), (.140, .047, .22), (.100, .044, .38), (.062, .040, .55), (.036, .0385, .70), (.032, .0415, .74), (.014, .042, .86), (.003, .036, .96), (0, .022, 1), (0, .0, 1)]
for w4, (a, c) in enumerate(feet):   # 上面往身體裡面收，才不會在外側露出一圈
    ax, az = c[0] + (cx - c[0]) * .10, c[1] + (cz - c[1]) * .10; fx, fz = a[0] + (cx - a[0]) * .07, a[1] + (cz - a[1]) * .07; R = []; dl = math.hypot(cx - c[0], cz - c[1]); ux, uz = (cx - c[0]) / dl, (cz - c[1]) / dl
    for y, r, t in prof:
        k = min(1, y / .13); e = max(0, y - .10) * .62; x, z = fx + (ax - fx) * k + ux * e, fz + (az - fz) * k + uz * e; R.append([((x + math.cos(j / SEG * 2 * math.pi) * r, y, z + math.sin(j / SEG * 2 * math.pi) * r), uvL(w4, j / SEG, t)) for j in range(SEG + 1)])
    grid(R, ((fx + ax) / 2, .1, (fz + az) / 2))
q = [inv(v[0]) for v in O]; u16 = lambda x: max(0, min(65535, round(x * 65535))); i8 = lambda x: max(-127, min(127, round(x * 127)))
out = struct.pack('<4I', magic, len(O), len(OI), ex) + b''.join(struct.pack('<3f', *p) for p in q) + b''.join(struct.pack('<2H', u16(v[1][0]), u16(v[1][1])) for v in O) + b''.join(struct.pack('<4b', *[i8(x) for x in v[2]], 0) for v in O) + struct.pack('<%dH' % len(OI), *OI)
open(os.path.join(D, 'piggy_full.bin'), 'wb').write(out); im.save(os.path.join(D, 'piggy_full.jpg'), quality=90); print('點', n, '→', len(O), '三角', ni // 3, '→', len(OI) // 3, len(out), 'bytes')
