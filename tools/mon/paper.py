"""夢獸正式圖：有輪廓線的卡通畫 → 小窩的剪紙。cut.py 會自己叫它，不用單獨跑。

小窩的東西是色紙剪出來的：沒有輪廓線、一塊一塊平的顏色、上面那張紙在下面那張上有一點影子。Gemini 畫的有框線、有漸層的就轉成這樣：
  1. 外框整圈拿掉，用旁邊的顏色補滿，剪影不會變小；裡面分隔手、翅膀、衣服的線，改成只有右下側的紙影。
  2. 眼睛、嘴巴、縫線、補丁、胸口的毛這些小細節照原圖，不碰。
  3. 漸層壓成一塊一塊的平色（L0 平滑），再加紙紋（grain.png，從 030 柚子豚身上量出來的，每一隻都是同一種紙）。
本來就沒有輪廓線的（柚子豚那種）lined() 會說不用轉。

需要 opencv 和 scipy：pip install opencv-python-headless scipy"""
import os
import numpy as np
import cv2
from scipy import ndimage as nd, fft as sf

HERE = os.path.dirname(os.path.abspath(__file__))
U = 2                                                      # 放大兩倍來做，縮回去邊緣才漂亮
E8 = np.ones((3, 3), int)
KEEP = {}                                                  # 有的小零件（鍊子）疊在身體上，會被當成框線：(編號, 'f' 正面或 'b' 背面): (左, 上, 右, 下)，佔整隻的幾成，這一塊裡面灰色的就照原圖留著
DENSE = .1                                                 # 線和線隔不到 10 個像素就算很密
gauss = lambda m, s: cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)
lab = lambda x: cv2.cvtColor(np.clip(x, 0, 255).astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
shift = lambda m, dy, dx: np.roll(m, (int(round(dy)), int(round(dx))), (0, 1))


def disc(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(round(r)) + 1,) * 2)


def opened(m, r):
    return cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, disc(r)) > 0


def fill(img, ok):
    """不要的地方用最近的顏色補"""
    i = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True)
    return img[i[0], i[1]]


def table():
    """一個點旁邊八格有沒有（上、右上、右…左上各一個位元）→ 旁邊幾個、有幾條路、細化時能不能拿掉"""
    c = np.arange(256)[:, None] >> np.arange(8) & 1; b = c.sum(1); a = ((c == 0) & (np.roll(c, -1, 1) == 1)).sum(1); t, r, d, l = c[:, 0], c[:, 2], c[:, 4], c[:, 6]
    ok = (b >= 2) & (b <= 6) & (a == 1); return b, a, [ok & (t * r * d == 0) & (r * d * l == 0), ok & (t * r * l == 0) & (t * d * l == 0)]


AROUND, PATHS, THIN = table()
NEAR8 = np.array([[128, 1, 2], [64, 0, 4], [32, 16, 8]], np.float32)
code = lambda m: cv2.filter2D(m.astype(np.uint8), cv2.CV_8U, NEAR8, borderType=cv2.BORDER_CONSTANT)
tips = lambda sk: sk & (AROUND[code(sk)] == 1)             # 線頭
forks = lambda sk: sk & (PATHS[code(sk)] >= 3)             # 真的分岔的點，斜線的階梯不算
fat1 = lambda m: cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0


def bone(m):
    """線的正中間那一條，一個像素寬（Zhang-Suen）"""
    p = m.copy(); on = True
    while on:
        on = False
        for k in (0, 1):
            cut = p & THIN[k][code(p)]
            if cut.any():
                p &= ~cut; on = True
    return p


def prune(sk, n):
    """修掉骨架旁邊長出來的小分岔，主線的長度不變"""
    s = sk.copy()
    for _ in range(n):
        s &= ~tips(s)
    g = tips(s)
    for _ in range(n):
        g = fat1(g) & sk & ~s | g; s |= g
    return bone(s)


def taper(sk, n, free):
    """影子從線頭開始慢慢變長：離線頭 n 個像素以內的比較淡。free：這些地方的線頭才算（一路接到剪影外的不算）"""
    w = sk.astype(np.float32); s = sk.copy()
    for i in range(n):
        t = tips(s) & (free if i == 0 else on); on = fat1(t); w[t] = (i + 1) / (n + 1); s &= ~t
    return w


def spurs(net, C, d, line, u, sol):
    """一頭接著別的線、另一頭停在半路，兩邊又是同一個顏色的短線（腳趾、皺褶）：是畫上去的，不是兩塊紙的交界，照原圖留著"""
    sk = prune(bone(net), int(3 * u)); tp = tips(sk); lb, n = nd.label(sk & ~nd.binary_dilation(forks(sk), E8), E8); good = np.zeros(n + 1, bool); r = int(round(line / 2 * u + 2.5 * u))
    for i, s in enumerate(nd.find_objects(lb), 1):
        m = lb[s] == i; k = m.sum()
        if np.median(d[s][m]) < line * .9 or k > 30 * u or k < 3 * u:
            continue
        t = tuple(slice(max(0, x.start - r - 2), x.stop + r + 2) for x in s); m = lb[t] == i
        if not (m & tp[t]).any():
            continue
        side = nd.binary_dilation(m, iterations=r) & ~net[t] & sol[t]
        good[i] = side.sum() > 4 and np.sqrt((C[t][side] * [.6, 1, 1]).var(0).sum()) < 6
    far, (y, x) = nd.distance_transform_edt(~sk, return_indices=True)
    return net & good[lb[y, x]] & (far < line * .62 * u) & (d > line * 1.1)


def crisp(im, u, lo=7):
    """原圖裡很利落的色塊交界：左右一點點就變完的是邊，慢慢變的是漸層"""
    S = lab(im) * np.array([.7, 1, 1], np.float32); out = np.zeros(S.shape[:2], bool)
    for ax in (0, 1):
        a, b = (np.sqrt(((np.roll(S, -n, ax) - np.roll(S, n, ax)) ** 2).sum(-1)) for n in (max(1, int(round(1.3 * u))), int(round(5 * u)))); out |= (a > lo) & (a > .62 * b)
    return out


def flat(im, lam, hold):
    """L0 平滑：漸層壓成一塊一塊的平色，邊界保持利落。顏色的差別（腮紅）看得比亮暗重。hold：這些地方的邊不准糊掉"""
    wt = np.array([1, 2, 1.5], np.float32); S = lab(im) * wt / 100; h0, w0 = S.shape[:2]
    h, w = sf.next_fast_len(h0, True), sf.next_fast_len(w0, True); S = np.pad(S, ((0, h - h0), (0, w - w0), (0, 0)), mode='edge'); H = np.pad(hold, ((0, h - h0), (0, w - w0)))
    den = (4 - 2 * np.cos(2 * np.pi * sf.rfftfreq(w))[None] - 2 * np.cos(2 * np.pi * sf.fftfreq(h))[:, None]).astype(np.float32)[..., None]
    F0 = sf.rfft2(S, axes=(0, 1)); b = 2 * lam
    while b < 2e3:
        gx, gy = np.roll(S, -1, 1) - S, np.roll(S, -1, 0) - S; z = (((gx ** 2 + gy ** 2).sum(-1) < lam / b) & ~H)[..., None]; gx[np.broadcast_to(z, gx.shape)] = 0; gy[np.broadcast_to(z, gy.shape)] = 0
        S = sf.irfft2((F0 + b * sf.rfft2(np.roll(gx, 1, 1) - gx + np.roll(gy, 1, 0) - gy, axes=(0, 1))) / (1 + b * den), s=(h, w), axes=(0, 1)); b *= 2
    return np.clip(cv2.cvtColor((S[:h0, :w0] * 100 / wt).astype(np.float32), cv2.COLOR_LAB2RGB) * 255, 0, 255)


def lined(p):
    """有沒有輪廓線、線多粗（以 560 高的圖來說幾個像素）。沒有回傳 0。做法：剪影邊邊那一圈，是不是比往裡面走一點的地方暗很多"""
    sol = np.pad(p[..., 3] > 128, 1); L = lab(np.pad(p[..., :3], ((1, 1), (1, 1), (0, 0)), mode='edge'))[..., 0]
    d = nd.distance_transform_edt(sol) / (max(p.shape[:2]) / 560); rim = sol & (d > 1.5) & (d <= 2.6); got = (0, None)
    for k in (8, 14, 20):                                  # 線越粗要看得越裡面
        inn = sol & (d > k) & (d < k + 4)
        if inn.any():
            drop = fill(L, inn) - L; got = max(got, ((drop > 10)[rim].mean(), k), key=lambda t: t[0]) if got[1] is None or (drop > 10)[rim].mean() > got[0] + .15 else got
    if got[0] < .4:
        return 0
    inn = sol & (d > got[1]) & (d < got[1] + 4); drop = fill(L, inn) - L
    ring = [np.median(drop[r]) if r.any() else 0 for r in (sol & (d > i / 2 + .01) & (d <= i / 2 + .5) for i in range(got[1] * 2 + 2))]; top = int(np.argmax(ring[:6]))
    return float(np.clip(next((i / 2 for i in range(top, len(ring)) if ring[i] < ring[top] / 2 and ring[i]), got[1]), 2.5, 14))


def paper(p, line, who=None, look=None):
    """p：去好背的一隻（RGBA）；line：lined() 量到的線寬；who：(編號, 'f' 或 'b')，查 KEEP 用。回傳放大 U 倍的剪紙。look：另外存一張找線的結果（紅＝去掉的線、藍＝照原圖留著、黃＝紙影從哪裡開始）"""
    h, w = p.shape[:2]; size = max(h, w) * U; u = size / 560; pad = 16        # u＝560 高的圖的一個像素
    q = np.zeros((h + pad * 2, w + pad * 2, 4), np.uint8); q[pad:-pad, pad:-pad] = p
    A = np.clip(cv2.resize(q[..., 3], None, fx=U, fy=U, interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255, 0, 1); sol = A > .5
    rgb = np.clip(cv2.resize(fill(q[..., :3], q[..., 3] > 250), None, fx=U, fy=U, interpolation=cv2.INTER_LANCZOS4).astype(np.float32), 0, 255)
    d = nd.distance_transform_edt(sol) / u; C = lab(rgb); L = C[..., 0]; rim = d < line + 1; edge = sol & rim; ink = float(np.median(L[sol & (d < line * .6)]))

    # 1. 找線：比兩邊都暗的細條。外面當成白的，外框才也算細條
    bh = cv2.morphologyEx(np.where(sol, L, 100).astype(np.float32), cv2.MORPH_CLOSE, disc((line / 2 + 1.3) * u)) - np.where(sol, L, 100); thin = (bh > 7) & sol
    dark = (L < min(31, ink + 4)) & sol & ~rim; pupil = opened(dark, .9 * u); fat = opened(dark, 2.6 * u)
    slim = sol & ~nd.binary_dilation(opened(sol, (line + 1.5) * u), iterations=int(2 * u)); cs, _ = nd.label(slim, E8)
    for i, s in enumerate(nd.find_objects(cs), 1):         # 細細的腳、天線：中間有一整條比較亮的顏色就照樣去框；鬍鬚、灰色的鍊子整條留著
        m = cs[s] == i; c, n = nd.label(m & (L[s] > ink + 14) & (d[s] > 1.5))
        if np.hypot(*C[s][m].mean(0)[1:]) > 13 and n and nd.sum(m, c, range(1, n + 1)).max() > .25 * m.sum():
            slim[s] &= ~m
        elif max(m.shape) < 3.4 * (line + 1.5) * u:        # 短短的尖角（耳朵尖、翅膀尖）不是鬍鬚
            slim[s] &= ~m
    if who in KEEP:
        x0, y0, x1, y1 = KEEP[who]; m = np.zeros_like(sol); m[int(y0 * h * U) + pad * U:int(y1 * h * U) + pad * U, int(x0 * w * U) + pad * U:int(x1 * w * U) + pad * U] = True
        slim |= nd.binary_closing(m & sol & (np.hypot(C[..., 1], C[..., 2]) < 17), iterations=int(u))
    ik = np.median(C[sol & (d < line * .6)], 0); inky = sol & (L < ink + 13) & (np.hypot(C[..., 1] - ik[1], C[..., 2] - ik[2]) < 20)
    thin |= inky & (d < line * 2 + 2) & ~nd.binary_dilation(opened(inky, (line + .6) * u), iterations=int(1.5 * u))      # 兩條外框擠在一起的尖角、凹角
    thin &= ~slim; cc, _ = nd.label(thin | (edge & (d < 1.5) & ~slim), E8); hit = np.unique(cc[edge & (d < 2)]); net = np.isin(cc, hit[hit > 0]) & sol & ~slim
    cd, _ = nd.label(thin & ~net, E8); keep = np.zeros_like(sol); near = int(round(2.5 * u))
    for i, s in enumerate(nd.find_objects(cd), 1):         # 沒有連到外框的線，一條一條看
        s = tuple(slice(max(0, t.start - near - 2), t.stop + near + 2) for t in s); m = cd[s] == i
        if m.sum() < 5 * u * u:
            continue
        m2 = nd.binary_dilation(m, iterations=int(1.5 * u)); f = nd.binary_fill_holes(m2); hole = (f & ~m2).sum(); n = bone(m).sum()
        side = nd.binary_dilation(m, iterations=near) & ~nd.binary_dilation(m, iterations=max(1, int(.8 * u))) & sol[s] & ~f
        two = side.any() and np.sqrt((C[s][side] * [.6, 1, 1]).var(0).sum()) > 13                # 兩邊顏色不一樣＝兩塊紙的交界
        if 40 * u * u < hole < .05 * sol.sum() or pupil[s][m].mean() > .25:
            keep[s] |= nd.binary_erosion(f) if hole else m # 圍成小圈的（嘴巴、鼻子、補丁）、很深的（眼睛）
        elif n > .11 * size or two:
            net[s] |= m                                    # 長長一條（翅膀）、兩塊紙的交界
        elif np.median(bh[s][m]) > 8.5:
            keep[s] |= m                                   # 短短的（縫線、胸口的毛）；淡淡的碎屑不管，壓平的時候會自己不見
    den = gauss(prune(bone(net & (d > line + 1)), int(3 * u)), 9 * u) * u / np.maximum(gauss(sol & ~rim, 9 * u), .25)      # 每個地方有多長的線（跟線粗不粗沒關係）：瓜子、玉米、刷毛這種很密的照原圖
    body = sol & ~rim; wide, n = nd.label(opened(den * body > DENSE * .82, 4 * u)); core = np.bincount(wide[opened(den * body > DENSE * 1.08, 3 * u)], minlength=n + 1) > 20 * u * u; core[0] = False
    core &= np.bincount(wide.ravel()) > 1250 * u * u; busy = nd.binary_dilation(core[wide], iterations=int(u)) & body; net &= ~busy; keep |= busy
    blob, n = nd.label(inky & ~net & ~keep & ~slim & ~rim, E8)
    for i, s in enumerate(nd.find_objects(blob), 1):       # 幾條線擠在一起的地方，中間一小塊還是線的顏色，也算線
        s = tuple(slice(max(0, t.start - 3), t.stop + 3) for t in s); m = blob[s] == i; ring = nd.binary_dilation(m, iterations=2) & ~m
        if 3 * u * u < m.sum() < (2.6 * line * u) ** 2 and net[s][ring].mean() > .4:
            net[s] |= m
    m = spurs(net, C, d, line, u, sol); net &= ~m; keep |= m
    net &= ~nd.binary_dilation(fat, iterations=int(1.2 * u)); keep = (keep | fat | slim) & sol & ~net
    net = ((nd.binary_dilation(net, iterations=max(1, int(round(.7 * u)))) | (edge & (d < line * .55))) & sol & ~keep)
    ci, n = nd.label(sol & ~net & ~keep); big = np.bincount(ci.ravel(), minlength=n + 1) > 45 * u * u; big[0] = False; src = big[ci] | keep      # 夾在線中間的小碎塊，顏色不乾淨，不拿來補
    net |= sol & ~src; base = np.where(src[..., None], rgb, fill(rgb, src)); seam = nd.binary_dilation(net, iterations=int(2 * u)) & ~keep
    base = np.where(seam[..., None], cv2.medianBlur(base.astype(np.uint8), 2 * int(1.6 * u) + 1), base).astype(np.float32)      # 補色接縫上殘留的一點點線

    # 2. 壓平，小細節照原圖貼回來
    F = flat(base, .02, crisp(base, u) & ~nd.binary_dilation(net, iterations=int(u))); k = gauss(nd.binary_dilation(keep, iterations=max(1, int(u * .8))), .6 * u)[..., None]; free = 1 - k[..., 0]
    F = F * (1 - k) + np.where((keep | ~net)[..., None], rgb, base) * k

    # 3. 紙影：分隔線的中間線往右下拖；顏色差很多的兩塊交界也有一點
    sk = bone(net & (d > line + 2.6)); E = crisp(base, u, 13); link = bone((cv2.morphologyEx(E.astype(np.uint8), cv2.MORPH_CLOSE, disc(2)) > 0) & ~nd.binary_dilation(net | keep, iterations=int(1.5 * u)) & (d > line + 1))
    ck, n = nd.label(link & ~fat1(forks(link)), E8); dk, (iy, ix) = nd.distance_transform_edt(~sk, return_indices=True); more = np.zeros(sk.shape, np.uint8)
    for i, s in enumerate(nd.find_objects(ck), 1):
        ys, xs = np.nonzero(ck[s] == i); ys += s[0].start; xs += s[1].start; a = np.argmax((ys - ys.mean()) ** 2 + (xs - xs.mean()) ** 2); b = np.argmax((ys - ys[a]) ** 2 + (xs - xs[a]) ** 2)
        reach = [min(dk[ys[q], xs[q]] / u, d[ys[q], xs[q]] - line) for q in (a, b)]                # 兩端離最近的線、離外框多遠
        q = np.argsort((ys - ys[a]) ** 2 + (xs - xs[a]) ** 2)[len(ys) // 2]; mid = min(dk[ys[q], xs[q]] / u, d[ys[q], xs[q]] - line)
        if len(ys) > 9 * u and max(reach) < 10 and mid > min(.55 * (min(reach) + len(ys) / u / 2), 12):      # 中間要離線遠遠的；跟線平行的（陰影的邊）不算
            more[ys, xs] = 1
            for q in (a, b):
                if dk[ys[q], xs[q]] < 10 * u:
                    cv2.line(more, (int(xs[q]), int(ys[q])), (int(ix[ys[q], xs[q]]), int(iy[ys[q], xs[q]])), 1, 1)
    sk = prune(bone(sk | (more > 0)), int(5 * u)); ck, n = nd.label(sk, E8)
    for i, s in enumerate(nd.find_objects(ck), 1):
        m = ck[s] == i
        if m.sum() < (13 if d[s][m].min() < line + 4 else 8) * u:
            sk[s] &= ~m                                    # 太短的碎線不要
    gy, gx = np.gradient(nd.gaussian_filter(d, 2 * u)); ends = tips(sk) & (d < line + 6); sk = taper(sk, int(11 * u), d >= line + 6)
    for y, x in zip(*np.nonzero(ends)):                    # 停在邊邊前面的線一路接到剪影外
        g = np.hypot(gy[y, x], gx[y, x]) + 1e-6; t = d[y, x] * u + 1; cv2.line(sk, (int(x), int(y)), (int(x - gx[y, x] / g * t), int(y - gy[y, x] / g * t)), 1., 1)
    if look:
        v = np.dstack([L * 2.55] * 3); v[net] = 255, 60, 60; v[keep] = 60, 90, 255; v[E] = v[E] * .5 + np.array([0, 110, 110]); v[sk > 0] = 255, 255, 0; v[~sol] = 255; cv2.imwrite(look, v[..., ::-1].clip(0, 255).astype(np.uint8))
    sk = cv2.dilate(sk, np.ones((2, 2), np.uint8)); n = int(round(6 * u)); fl = lab(F); s1 = np.zeros_like(L); s2 = np.zeros_like(L)
    for s in range(1, n + 1):
        far = 1 - (s - 1) / n; s1 = np.maximum(s1, shift(sk, s, s * .55) - 1 + far); g = ((shift(fl, s, s * .55) - fl) ** 2 * [.5, 1, 1]).sum(-1) > 13.5 ** 2; s2 = np.maximum(s2, (g & shift(sol, s, s * .55)) * far)
    low = gauss(sol & ~shift(sol, -1.6 * u, -.9 * u), .5 * u)
    keepout = [gauss(s1, .55 * u) * .42 * free, gauss(s2, .55 * u) * .2 * (.25 + .75 * free), gauss(sk, .45 * u) * .12 * free, low * .14]
    lit = np.prod([1 - np.clip(x, 0, 1) for x in keepout], 0); F = F * (1 - (1 - lit)[..., None] * [.9, 1, .98])
    top = gauss(np.maximum(sol & ~shift(sol, .8 * u, .4 * u), shift(sk, -.8 * u, -.4 * u) * .8 * free), .4 * u) * .13; F += (255 - F) * top[..., None]   # 紙的亮邊在左上

    # 4. 紙紋；顏色收一點點，帶一點紙的暖
    g = cv2.imread(os.path.join(HERE, 'grain.png'), 0).astype(np.float32); z = int(192 * u); g = cv2.resize(g, (z, z), interpolation=cv2.INTER_CUBIC); g = np.tile(g, (F.shape[0] // z + 1, F.shape[1] // z + 1))[:F.shape[0], :F.shape[1]]
    F *= 1 + ((g - g.mean()) / g.std() * .02)[..., None]; y = (F * [.299, .587, .114]).sum(-1, keepdims=True); F = (y + (F - y) * .94) * [1, .99, .965]
    return np.dstack([np.clip(F, 0, 255), A * 255]).astype(np.uint8)
