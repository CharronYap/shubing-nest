# 跨年煙火：把家裡九隻的現成照片（img/<娃娃>.png）變成光點，顏色和長相都是照片本來的樣子
# python3 tools/ny26_fire.py [預覽圖.png]  寫成 js/ny26fire.js（每個點七個字：x 兩個、y 兩個、紅、綠、藍；0～89 進位，跳過引號和反斜線）
import sys, numpy as np, colorsys
from PIL import Image, ImageFilter
from scipy import ndimage as nd
from scipy.spatial import cKDTree
IDS = 'sloth dog dino platy moodeng snoopy egg piggy nyanko'.split(); N = int(sys.argv[2]) if len(sys.argv) > 2 else 900; S = 460
SPIN = {'sloth': 0, 'dog': 0, 'dino': 1, 'platy': 0, 'egg': 0, 'piggy': 0, 'nyanko': 0}   # 旋轉圖（img/spin）裡正面的那一格；另外兩隻用 img/<id>.png
def load(k):
    if k in SPIN: im = Image.open(f'img/spin/{k}.webp').convert('RGBA').crop((SPIN[k] * 384, 0, SPIN[k] * 384 + 384, 384))
    else: im = Image.open(f'img/{k}.png').convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 140)).getbbox()); z = S / max(im.size); return im.resize((round(im.width * z), round(im.height * z)), Image.LANCZOS)
def one(k):
    a = np.asarray(load(k)).astype(float) / 255; al = np.pad(a[..., 3], 4); rgb = np.pad(a[..., :3], ((4, 4), (4, 4), (0, 0)), mode='edge'); m = al > .55
    L = nd.gaussian_filter(rgb @ [.3, .59, .11], 1.5); inn = nd.binary_erosion(m, iterations=20); far = nd.binary_erosion(m, iterations=26)
    bh = np.where(far, nd.grey_closing(L, size=(41, 41)) - L, 0); bh = np.clip(nd.grey_dilation(bh, size=(7, 7)) / .34 - .25, 0, 1); mx = rgb.max(2); sat = nd.gaussian_filter(np.where(m, (mx - rgb.min(2)) / np.maximum(mx, .12), 0), 1.5); bh *= 1 - np.clip((sat - .45) / .25, 0, 1) * (mx > .35); bh *= .3 if k == 'dog' else 1
    if k == 'nyanko':   # 紅項圈和紅鼻子很細，加粗一點才留得住顏色
        red = nd.grey_dilation(nd.gaussian_filter(((rgb[..., 0] - np.maximum(rgb[..., 1], rgb[..., 2])) > .16) * (rgb[..., 1] < .42) * nd.binary_erosion(m, iterations=11) * 1., 1.2), size=(6, 6)) > .4; red[:int(len(red) * .5)] = 0; rgb = rgb.copy(); rgb[red] = [1, .12, .10]; bh[red] = 0; yy, xx = np.nonzero(red); by, bx = yy.max(), xx[yy > yy.max() - 4].mean(); Y, X = np.mgrid[:len(red), :red.shape[1]]; bell = np.hypot(Y - by - 4, X - bx) < 15; rgb[bell] = [1, .72, .1]; bh[bell] = 0; red |= bell   # 細的深色線（眼睛、嘴巴）：加粗加深，才不會被光點吃掉
    g = np.hypot(nd.sobel(L, 0), nd.sobel(L, 1)); g = nd.gaussian_filter(g, 4); g = np.clip(g / np.percentile(g[inn], 97), 0, 1); edge = m & ~nd.binary_erosion(m, iterations=9)
    w = np.where(m, .7 + 1.8 * g + 1.2 * bh, 0); w[edge] = 1.7
    if k == 'nyanko': w[red] = 3.2
    ys, xs = np.nonzero(m); W = w[ys, xs]; P = np.c_[xs, ys][np.random.default_rng(7).choice(len(xs), N, False, W / W.sum())].astype(float); Q = np.c_[xs, ys]
    for _ in range(30):
        i = cKDTree(P).query(Q)[1]; s = np.bincount(i, W, N); s[s == 0] = 1; P = np.c_[np.bincount(i, W * xs, N) / s, np.bincount(i, W * ys, N) / s]
    i = cKDTree(P).query(Q)[1]; n = np.maximum(1, np.bincount(i, minlength=N)); mean = lambda f: np.bincount(i, f[ys, xs], N) / n; c = np.stack([mean(rgb[..., j]) for j in range(3)], 1); dk = mean(bh); rim = mean(edge.astype(float)) > .5; d = cKDTree(P).query(P, 3)[0][:, 1:].mean(1)
    lo, hi = np.percentile(L[inn], [3, 98]); out = []; cx, cy = xs.min() / 2 + xs.max() / 2, ys.min() / 2 + ys.max() / 2; z = max(np.ptp(xs), np.ptp(ys)) / 2
    for (x, y), q, r, e, b in zip(P, c, d, dk, rim):
        h, s, v = colorsys.rgb_to_hsv(*q); l = np.clip((q @ [.3, .59, .11] - lo) / (hi - lo), 0, 1); s = s * .25 if k in ('snoopy', 'dog') else 1 if k == 'nyanko' and s > .8 else s * (1.9 if k == 'piggy' else 1.45); q = np.array([1, .96, .86]) * .8 if b else np.array(colorsys.hsv_to_rgb(h, min(1, s), 1)) * (.62 if k == 'nyanko' and s == 1 else .24 + .58 * l) * (1 - .97 * e)
        if max(q) > .05: out.append(((x - cx) / z, (cy - y) / z, q, r / z))
    return out
if __name__ == '__main__':
    from multiprocessing import Pool
    with Pool(5) as p: A = dict(zip(IDS, p.map(one, IDS)))
    print({k: len(v) for k, v in A.items()}, file=sys.stderr)
    AB = ''.join(chr(c) for c in range(35, 127) if chr(c) not in "'\\`")[:89]; e1 = lambda v: AB[max(0, min(88, round(v * 88)))]; e2 = lambda v: (lambda n: AB[n // 89] + AB[n % 89])(max(0, min(7920, round((v + 1.02) / 2.04 * 7920))))
    pack = lambda v: ''.join(e2(x) + e2(y) + ''.join(e1(min(1, c)) for c in q) for x, y, q, r in v)
    open('js/ny26fire.js', 'w').write("/* 跨年煙火：家裡九隻的光點。tools/ny26_fire.py 從現成的照片（img/spin、img）轉出來的，不要手改 */\nconst NY26Fire = {\n  AB: '" + AB + "',\n" + ',\n'.join(f"  {k}: '{pack(v)}'" for k, v in A.items()) + "\n};\n")
    if len(sys.argv) > 1:
        W = 440; I = np.zeros((W * 2, W * 5, 3)) + [.13, .14, .33]; yy, xx = np.mgrid[0:W * 2, 0:W * 5]
        for n, (k, v) in enumerate(A.items()):
            for x, y, q, r in v:
                X, Y = n % 5 * W + W / 2 + x * 190, n // 5 * W + W / 2 - y * 190; r = r * 190; b = int(r * 2 + 2); x0, y0 = int(X) - b, int(Y) - b; s = np.s_[max(0, y0):y0 + 2 * b, max(0, x0):x0 + 2 * b]; D = np.hypot(xx[s] - X, yy[s] - Y) / r
                I[s] += (np.exp(-(D / .42) ** 2) * .95 + np.exp(-(D / .95) ** 2) * .25)[..., None] * q
        Image.fromarray((np.clip(I, 0, 1) * 255).astype('uint8')).save(sys.argv[1])
