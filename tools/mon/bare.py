"""沒有輪廓線的剪紙圖的去背（cut.py 會自己叫它）。

剪紙畫風會在背景上投影子，而且 Gemini 的背景常常不是純的亮綠、亮洋紅。影子裡的背景不只變暗，顏色還會變純、沾到怪獸的反光，
所以不能拿一個固定的背景色來比。這裡每張圖先自己量「各種亮度的背景是什麼顏色」，離這條線多近就有多像背景；
邊緣那幾格再算「幾分是怪獸、幾分是（變暗的）背景」，只留怪獸那幾分。"""
import numpy as np
from cut import key_of, dilate, erode, blur, label

DEEP = .2                                                     # 影子最深讓背景剩大約兩成亮，更黑的就是怪獸自己


def tint(kind):
    """偏背景色多少：綠底看綠比另外兩色多多少，洋紅底看綠比另外兩色少多少"""
    if kind == 'g':
        return lambda v: v[..., 1] - np.maximum(v[..., 0], v[..., 2])
    return lambda v: np.minimum(v[..., 0], v[..., 2]) - v[..., 1]


def parts(m):
    """一塊一塊的編號、幾格、有沒有碰到圖片的邊"""
    lab, n = label(m); cnt = np.bincount(lab.ravel(), minlength=n); cnt[0] = 0; out = np.zeros(n, bool)
    out[np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))] = True; out[0] = False
    return lab, n, cnt, out


def shades(a, kind, key):
    """量這張圖的背景：回傳主色是哪一色，和「主色這麼亮的時候，背景是什麼顏色」"""
    D = 1 if kind == 'g' else 0; u = tint(kind); top = np.maximum(a[..., D], a[..., 2 - D] if kind == 'm' else 0); kt = max(float(key[D]), float(key[2]) if kind == 'm' else 0, 1)
    lab, _, _, out = parts(u(a) / np.maximum(top, 20) / max(float(u(key)) / kt, .05) > .72); m = erode(out[lab], 1); i = np.round(a[..., D] / 8).astype(int); lv = np.arange(0, 265, 8.); at = []; col = []
    for v in range(33):
        q = m & (i == v)
        if q.sum() > 40:
            at.append(v * 8.); col.append(np.median(a[q], 0))
    if not at:
        at, col = [float(key[D])], [key]
    at, col = np.array(at), np.array(col); T = np.stack([np.interp(lv, at, col[:, c]) for c in range(3)], 1)
    lo, hi = lv < at[0], lv > at[-1]; T[lo] = col[0] * (lv[lo] / at[0])[:, None]; T[hi] = col[-1] + (lv[hi] - at[-1])[:, None]; T[:, D] = lv
    return D, lambda t: np.stack([np.interp(t, lv, T[:, c]) for c in range(3)], -1).astype(np.float32)


def find(a, kind, key):
    """哪些格子是背景（影子、被圍住的洞都算）"""
    D, at = shades(a, kind, key); t = a[..., D]; L = at(t); r = np.sqrt(((a - L) ** 2).sum(-1)); u = tint(kind); pure = u(a) / np.maximum(u(L), 8)
    near = (r < 9 + .25 * t) & (t > DEEP * .8 * key[D])
    if kind == 'g':                                           # 綠底可以放寬：蕾絲的洞、爪子縫、角落都會沾到旁邊的顏色，怪獸身上不會有這種綠
        lab, _, cnt, out = parts(near | (r < 14 + .36 * t) & (t > .24 * key[D])); outer = out[lab]; B = (out | (cnt >= 4))[lab]
        lab, _, cnt, _ = parts((r < 14 + .6 * t) & (t > .24 * key[D]) & (pure > .45) & ~dilate(B, 1)); more = (cnt >= 4)[lab]; B |= more; near |= B      # 更小的洞，整個洞都沾到了
    else:                                                     # 洋紅底不行：咖啡色的毛、紅色的手套、紅藍交界都算近。要真的偏洋紅才算，洞要看整塊的中位數；一兩格寬的暗縫是兩張紙中間的影子，不是洞
        lab, _, _, out = parts(near & (pure > np.where(t < .5 * key[D], .3, .45))); outer = out[lab]; B = outer.copy(); by = dilate(outer, 1)
        for m, size, least in ((near, 5, .46), (near & (pure > .45), 60, .7)):
            lab, n, cnt, _ = parts(m & ~outer); hit = np.bincount(lab.ravel(), by.ravel(), n)
            for i in np.nonzero((cnt >= size) & (hit == 0))[0]:
                q = lab == i
                if np.median(pure[q]) >= (least if cnt[i] >= 60 else .6) and np.median(t[q]) > .36 * key[D] and erode(q, 1).sum() >= max(3, .1 * cnt[i]):
                    B |= q
    return B, outer, near, r, D, at


def spread(f, ok, where, n):
    """顏色從 ok 的格子一格一格往 where 補，補 n 圈"""
    f = f.copy(); ok = ok.copy()
    for _ in range(n):
        m = ok.astype(np.float32); w = blur(m, 1); new = where & ~ok & (w > .04); f[new] = blur(f * m[..., None], 1)[new] / w[new][:, None]; ok |= new
    return f, ok


def matte(im):
    """去背。回傳有透明度的圖、綠底還是洋紅底、每一格多像背景"""
    a = np.asarray(im.convert('RGB')).astype(np.float32); kind, key = key_of(a); u = tint(kind); B, outer, near, r, D, at = find(a, kind, key)
    sure = erode(B, 1) | (B & ~outer & near); band = dilate(sure, 5) & ~sure
    # 邊緣這幾格的怪獸是什麼顏色：F＝從裡面一格一格補出來的；細細的東西沒有裡面，G＝旁邊離背景最遠的那幾格
    inn = ~dilate(sure, 5) & ~dilate(B, 2); F, ok = spread(np.where(inn[..., None], a, 0), inn, band, 7)
    d1 = dilate(sure, 1); d2 = dilate(d1, 1); d3 = dilate(d2, 1)
    m = np.where(sure | B, 0, np.where(d1, .0003, np.where(d2, .02, 1.))).astype(np.float32); w1, w2 = blur(m, 1), blur(m, 2); q = w2 > 1e-6
    G = np.where((w1 > .01)[..., None], blur(a * m[..., None], 1) / np.maximum(w1, 1e-9)[..., None], np.where(q[..., None], blur(a * m[..., None], 2) / np.maximum(w2, 1e-9)[..., None], a)); F = np.where(ok[..., None], F, G)
    # 每一格＝x 分怪獸＋(1-x) 分背景，背景可能在影子裡：從亮到暗都試，挑最合的，差不多合就挑跟旁邊一樣亮的
    m = sure.astype(np.float32); w = blur(m, 4); by = np.where(w > .01, blur(a[..., D] * m, 4) / np.maximum(w, .01), key[D])[band] / key[D]; A = a[band]; lit = np.linspace(DEEP, 1.1, 16, dtype=np.float32); dark = at(lit * key[D])

    def solve(f):
        best = np.full(len(A), 1e9, np.float32); X = np.zeros(len(A), np.float32); K = np.zeros_like(A); E = X.copy()
        for s, k in zip(lit, dark):
            d = f - k; x = np.clip(((A - k) * d).sum(-1) / np.maximum((d * d).sum(-1), 1), 0, 1); e = ((A - k - x[:, None] * d) ** 2).sum(-1); c = e + 700 * (s - by) ** 2; b = c < best
            best[b] = c[b]; X[b] = x[b]; K[b] = k; E[b] = np.sqrt(e[b])
        return X, K, E
    (x1, k1, e1), (x2, k2, e2) = solve(F[band]), solve(G[band])
    g = ~ok[band] | ((e2 + 10 < e1) & q[band] & (r[band] > 14 + .4 * A[:, D])); f = np.where(g[:, None], G[band], F[band]); x = np.where(g, x2, x1); K = np.where(g[:, None], k2, k1)      # 看起來還像背景的格子，不拿它自己當怪獸的顏色（那是影子）
    x = np.where(x < .06, 0, np.where(x > .95, 1, x)); c = np.clip((A - (1 - x)[:, None] * K) / np.maximum(x, .3)[:, None], 0, 255)
    alpha = np.where(sure, 0., 1.); alpha[band] = x; out = a.copy(); out[band] = f + (c - f) * x[:, None] ** 2
    # 顏色存得比亮暗糊，邊緣幾格會染到背景色，蕾絲、別針、鬍鬚這種細細的東西整條都會染到：拿掉。
    # 怪獸自己真的有的（玉米葉的綠、眼睛的紫）要留著：在裡面、夠濃、不像影子裡的背景、有一整塊厚厚的，那附近就只拿掉比裡面多出來的。
    # 裡面一小塊一小塊的（流蘇的縫、下巴底下的暗處）也是透過來的背景，一樣拿掉，剩下暗暗的看起來就是影子
    e = u(a); rich = (e > 14) & (a.min(-1) < a.max(-1) * (.55 if kind == 'g' else .65)) & ~d3 & ((e < 45) | (kind == 'm')) & (r > 24 + .15 * a[..., D]); lab, n, _, _ = parts(rich); own = dilate((np.bincount(lab.ravel(), erode(rich, 1).ravel(), n) >= 30)[lab] & rich, 4)
    spot = (e > 12) & ~own & ~sure & ~band; lab, _, cnt, _ = parts(spot); spot = dilate((cnt < 400)[lab] & spot, 1) & ~own & ~sure
    m = np.where(sure, 0, np.where(d1, 1e-5, np.where(d2, .003, np.where(d3, .1, 1.)))).astype(np.float32); e = u(out); cap = blur((e * m).astype(np.float32), 2) / np.maximum(blur(m, 2), 1e-9); cap = np.where(own, cap, np.minimum(cap, 0)) + 2
    out += np.where(band | spot, np.maximum(e - cap, 0), 0)[..., None] / 2 * np.array([1, -1, 1] if kind == 'g' else [-1, 1, -1], np.float32)
    # 透明的格子也換成旁邊怪獸的顏色，縮圖的時候背景色才不會跑出來
    have = alpha > .25; out = spread(np.clip(out, 0, 255), have, ~have, 4)[0]
    return np.dstack([out, alpha * 255]).astype(np.uint8), kind, np.clip(u(a) / max(float(u(key)), 24), 0, 2)
