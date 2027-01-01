#!/usr/bin/env python3
"""夢獸正式圖：Gemini 生的一張（左正面、右背面、純色背景）→ 去背、切開、裁切、縮放，放進 img/mon/，並更新 js/mon/pics.js。

用法：
  python3 tools/mon/cut.py 001.png 002.png …     （檔名開頭是編號）
  python3 tools/mon/cut.py 資料夾/
  python3 tools/mon/cut.py --flip 001.png         （那張剛好左右放反、或臉朝右邊：整張左右翻）
  python3 tools/mon/cut.py --preview 輸出.png …   （多存一張檢查圖：棋盤格底，看有沒有去乾淨）

背景色自己偵測（亮綠或洋紅），邊緣做半透明和去溢色。
影子、四角比較暗、背景有一點漸層都會當成背景去掉；右下角 Gemini 的小星星沒有碰到怪獸的話也會去掉。
輸出跟暫代圖同樣的框（480×466、腳踩在 95% 高的地方），遊戲裡不用改任何東西。需要 Pillow、numpy。"""
import sys, os, re, glob
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'img', 'mon')
W, H, FOOT = 480, 466, .952


def key_of(a):
    """四邊的顏色取中位數，看是綠底還是洋紅底"""
    e = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    m = np.median(e, axis=0)
    return ('g' if m[1] > (m[0] + m[2]) / 2 else 'm'), m


def dilate(m, r):
    o = m.copy()
    for _ in range(r):
        p = o.copy()
        p[1:] |= o[:-1]; p[:-1] |= o[1:]; p[:, 1:] |= o[:, :-1]; p[:, :-1] |= o[:, 1:]
        o = p
    return o


def erode(m, r):
    return ~dilate(~m, r)


def blur(x, r):
    """方框平均（邊邊用最近的補）"""
    y = np.pad(x, [(r + 1, r), (r + 1, r)] + [(0, 0)] * (x.ndim - 2), mode='edge').astype(np.float64).cumsum(0).cumsum(1)
    n = 2 * r + 1
    return ((y[n:, n:] - y[:-n, n:] - y[n:, :-n] + y[:-n, :-n]) / (n * n)).astype(np.float32)


def label(m):
    """把連在一起的分成一塊一塊（斜的也算連著），回傳編號圖和最大的編號"""
    lab = np.zeros(m.shape, np.int32); par = [0]; prev = []

    def find(i):
        while par[i] != i:
            par[i] = par[par[i]]; i = par[i]
        return i
    for y in range(m.shape[0]):
        d = np.diff(np.concatenate([[0], m[y].astype(np.int8), [0]]))
        cur = []; j = 0
        for s, e in zip(np.nonzero(d == 1)[0].tolist(), np.nonzero(d == -1)[0].tolist()):
            while j < len(prev) and prev[j][1] < s:
                j += 1
            q = j; i = 0
            while q < len(prev) and prev[q][0] <= e:
                r = find(prev[q][2])
                if not i:
                    i = r
                elif r != i:
                    par[max(i, r)] = min(i, r); i = min(i, r)
                q += 1
            if not i:
                i = len(par); par.append(i)
            cur.append((s, e, i)); lab[y, s:e] = i
        prev = cur
    return np.array([find(i) for i in range(len(par))], np.int32)[lab], len(par)


def grow(small, k, shape):
    """縮小的圖放回原本大小"""
    f = np.repeat(np.repeat(small, k, 0), k, 1)
    if f.shape[0] < shape[0] or f.shape[1] < shape[1]:
        f = np.pad(f, [(0, max(0, shape[0] - f.shape[0])), (0, max(0, shape[1] - f.shape[1]))], mode='edge')
    return f[:shape[0], :shape[1]]


def matte(im):
    """去背。影子、四角比較暗、上下漸層也算背景：顏色跟背景同色系（只是比較暗）、而且跟外面連在一起的都是"""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    kind, key = key_of(a)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # d＝像背景的程度：綠底看綠比另外兩色多多少，洋紅底看紅藍比綠多多少。hue＝不管亮暗，顏色本身像不像
    if kind == 'g':
        d, kd, top = g - np.maximum(r, b), key[1] - max(key[0], key[2]), g
    else:
        d, kd, top = np.minimum(r, b) - g, min(key[0], key[2]) - key[1], np.maximum(r, b)
    kd = max(kd, 40.); hue = d / np.maximum(top, 40)
    e = max(2, a.shape[1] // 700)
    like = (hue > .6) & (d > kd * .16)
    core = erode(like, e)                                  # 往裡面縮一點，毛邊和外框的混色不算
    k = 4; lab, n = label(core[::k, ::k])                  # 一塊一塊看：碰得到圖片邊緣的、或幾乎就是背景色的（手臂和身體中間的洞）才是背景
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    cnt = np.bincount(lab.ravel(), minlength=n); pure = np.bincount(lab.ravel(), (d[::k, ::k] > kd * .78).ravel(), n)
    ok = pure > cnt * .5; ok[edge] = True; ok[0] = False
    core &= grow(dilate(ok[lab], 1), k, core.shape)
    # 每個地方的背景有多亮：拿旁邊確定是背景的平均，影子旁邊就用影子的顏色來比
    c = core.astype(np.float32); kl = np.full_like(d, kd); bg = np.empty_like(a); bg[:] = key
    for rad in (e * 9, e * 3):
        w = blur(c, rad); q = w > .02
        kl[q] = (blur(d * c, rad)[q] / w[q]); bg[q] = blur(a * c[..., None], rad)[q] / w[q][:, None]
    s = d / np.maximum(kl, 24)
    sure = core | (like & (s > .93) & (d > kd * .5)) | (d > kd * .93)
    alpha = np.clip((.84 - s) / (.84 - .22), 0, 1)
    # 身體裡面跟背景色有一點像的地方（綠色鱗片）不能挖：只有貼著「確定是背景」的那幾像素才做半透明
    near = dilate(sure, e + max(3, a.shape[1] // 400))
    alpha = np.where(sure & (s > .8), 0, np.where(near, alpha, 1.))
    # 去溢色：半透明的邊把背景色減掉，剩下的一點點再壓下去
    m = near & (alpha > 0) & (alpha < 1); t = np.maximum(alpha, .25)[..., None]
    out = np.where(m[..., None], np.clip((a - (1 - t) * bg) / t, 0, 255), a)
    r, g, b = out[..., 0].copy(), out[..., 1].copy(), out[..., 2].copy()
    if kind == 'g':
        lim = np.maximum(r, b)
        out[..., 1] = np.where(near, np.minimum(g, lim + np.maximum(0, g - lim) * .15), g)
    else:
        ex = np.maximum(0, np.minimum(r, b) - g) * .85
        out[..., 0] = np.where(near, r - ex, r)
        out[..., 2] = np.where(near, b - ex, b)
    out = soak(np.clip(out, 0, 255), alpha, key, e)
    return np.dstack([np.clip(out, 0, 255), alpha * 255]).astype(np.uint8), kind, s


def soak(out, alpha, key, e):
    """JPEG 存的顏色比亮暗糊，背景色會滲進怪獸邊緣那兩三個像素。亮暗不動，只拿掉「往背景色偏」的那一份：
    跟旁邊身體裡面的顏色比，多出來的才拿。深色的輪廓線本來就沒什麼顏色，不照身體的算；離背景越遠能拿的越少，細細的鬍鬚、天線才不會變色"""
    lum = np.array([.299, .587, .114], np.float32); y = (out * lum).sum(-1)
    kv = key - (key * lum).sum(); pk = max(float(np.sqrt((kv ** 2).sum())), 1); kv = kv / pk
    pj = ((out - y[..., None]) * kv).sum(-1)                 # 有多偏向背景色
    inn = erode(alpha > .99, e + 1); m = inn.astype(np.float32); w = blur(m, e * 4); q = w > .02; w = np.maximum(w, .02)
    want = blur(pj * m, e * 4) / w * np.clip(y * w / np.maximum(blur(y * m, e * 4), .2), 0, 1) ** 2
    p = np.clip(pj - want - 4, 0, 1.3 * blur(1 - alpha, e + 1) * (pk - want))
    return out - np.where(q & (alpha > 0) & ~inn, p, 0)[..., None] * kv


def clean(rgba, s):
    """拿掉不是怪獸的小塊：雜點、寫在旁邊的字，還有右下角半透明的星星（Gemini 的浮水印）。
    怪獸身邊的小東西（光點、星星、雪花）要留著。回傳有沒有去掉浮水印"""
    k = max(1, max(rgba.shape) // 700)
    m = (rgba[..., 3] > 60)[::k, ::k]; H0, W0 = m.shape
    lab, n = label(m); cnt = np.bincount(lab.ravel(), minlength=n); cnt[0] = 0; big = max(1, cnt.max(), cnt.sum() / 2.4)   # 有的怪獸是一塊一塊飄著的，用一整隻的大小來比
    ids = np.nonzero(cnt > max(5, big * .0004))[0]; bx = {}
    for i in ids:
        ys, xs = np.nonzero(lab == i); bx[i] = (xs.min(), ys.min(), xs.max(), ys.max(), ys, xs)
    keep = np.zeros(n, bool); mark = False; got = []; rest = []
    for i in ids:
        x0, y0, x1, y1, ys, xs = bx[i]
        if cnt[i] < big * .04 and x0 > W0 * .86 and y0 > H0 * .78 and (float(s[::k, ::k][ys, xs].mean()) > .12 or cnt[i] < big * .012):
            mark = True                                        # 整塊都在右下角、看得到後面的背景色＝半透明的星星
        elif cnt[i] >= big * .06:
            keep[i] = True; got.append(bx[i][:4])
        else:
            rest.append(i)
    # 小塊：貼著身體的留，再貼著它的也留（一串珠子）；離很遠的不要
    far = max([x1 - x0 for x0, _, x1, _ in got] + [y1 - y0 for _, y0, _, y1 in got] + [1]) * .05; more = True
    while more:
        more = False
        for i in rest[:]:
            x0, y0, x1, y1 = bx[i][:4]
            if any(x0 <= X1 + far and x1 >= X0 - far and y0 <= Y1 + far and y1 >= Y0 - far for X0, Y0, X1, Y1 in got):
                keep[i] = more = True; got.append(bx[i][:4]); rest.remove(i)
    full = grow(dilate(keep[lab], 2), k, rgba.shape[:2])
    rgba[..., 3] = np.where(full, rgba[..., 3], 0)
    return rgba, mark


def split(rgba):
    """找中間最空的一欄切開"""
    col = (rgba[..., 3] > 40).sum(0).astype(float)
    w = col.size
    lo, hi = int(w * .34), int(w * .66)
    c = np.convolve(col, np.ones(9) / 9, 'same')[lo:hi]
    best = np.nonzero(c <= c.min() + .5)[0]
    mid = lo + int(best[np.argmin(np.abs(best + lo - w / 2))])
    return rgba[:, :mid], rgba[:, mid:], c.min()


def box(p):
    a = p[..., 3] > 30
    ys, xs = np.nonzero(a.any(1))[0], np.nonzero(a.any(0))[0]
    if not len(ys):
        return None
    return p[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]


def place(p, k):
    im = Image.fromarray(p, 'RGBA')
    # 先乘透明度再縮，邊緣才不會有色邊
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    c.alpha_composite(im, (round((W - im.width) / 2), max(0, round(H * FOOT - im.height))))
    return c


def work(im):
    """一張圖 → 正面、背面、中間空隙、去掉了什麼"""
    if im.width > 2200:
        im = im.resize((2200, round(im.height * 2200 / im.width)), Image.LANCZOS)
    rgba, kind, s = matte(im)
    rgba, mark = clean(rgba, s)
    f, b, gap = split(rgba)
    return box(f), box(b), gap, ('綠底' if kind == 'g' else '洋紅底') + ('、去掉右下角浮水印' if mark else '')


def one(path, flip=False):
    m = re.match(r'0*(\d+)', os.path.basename(path))
    if not m or not 1 <= int(m.group(1)) <= 61:
        print('跳過（檔名開頭不是 1～61 的編號）：', path); return None
    no = int(m.group(1))
    im = Image.open(path)
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    f, b, gap, note = work(im)
    if f is None or b is None:
        print(f'✗ {no:03d} 找不到左右兩隻，請看一下原圖'); return None
    k = min((W * .97) / max(f.shape[1], b.shape[1]), (H * .93) / max(f.shape[0], b.shape[0]))
    os.makedirs(OUT, exist_ok=True)
    F, B = place(f, k), place(b, k)
    F.save(os.path.join(OUT, f'{no:03d}f.webp'), 'WEBP', quality=88, method=4)
    B.save(os.path.join(OUT, f'{no:03d}b.webp'), 'WEBP', quality=88, method=4)
    size = sum(os.path.getsize(os.path.join(OUT, f'{no:03d}{s}.webp')) for s in 'fb')
    warn = '' if gap < 3 else '（兩隻中間有碰到，請檢查）'
    if max(f.shape[0], b.shape[0]) > 1.35 * min(f.shape[0], b.shape[0]):
        warn += '（兩隻大小差很多，請檢查）'
    print(f'✓ {no:03d} {note} {im.width}×{im.height} → {size // 1024} KB{warn}')
    return no, F, B


def pics():
    """重寫 js/mon/pics.js：哪幾隻有正式圖。數字是檔案內容算出來的版本，換了圖手機才會重抓"""
    import zlib
    have = {}
    for f in sorted(glob.glob(os.path.join(OUT, '[0-9][0-9][0-9]f.webp'))):
        no = int(os.path.basename(f)[:3]); g = f.replace('f.webp', 'b.webp')
        if os.path.exists(g):
            have[no] = format(zlib.crc32(open(f, 'rb').read() + open(g, 'rb').read()) & 0xffffff, 'x')
    s = '/* 有正式圖的夢獸（tools/mon/cut.py 自動產生，不要手改） */\n(globalThis.MON = globalThis.MON || {}).PICS = {' + ', '.join(f"{n}: '{v}'" for n, v in have.items()) + '};\n'
    open(os.path.join(ROOT, 'js', 'mon', 'pics.js'), 'w', encoding='utf8').write(s)
    print(f'pics.js：{len(have)} 隻有正式圖')


def main():
    a = sys.argv[1:]; flip = '--flip' in a; prev = None
    if '--preview' in a:
        i = a.index('--preview'); prev = a[i + 1]; del a[i:i + 2]
    a = [x for x in a if x != '--flip']; files = []
    for x in a:
        files += sorted(sum((glob.glob(os.path.join(x, e)) for e in ('*.png', '*.jpg', '*.jpeg', '*.webp')), [])) if os.path.isdir(x) else [x]
    if len(files) > 1:                                     # 幾張一起做
        with ProcessPoolExecutor(min(len(files), os.cpu_count() or 2)) as ex:
            done = [r for r in ex.map(one, files, [flip] * len(files)) if r]
    else:
        done = [r for r in (one(f, flip) for f in files) if r]
    pics()
    if prev and done:
        n = len(done); sh = Image.new('RGB', (W * 2, H * n), '#fff'); d = ImageDraw.Draw(sh)
        for y in range(0, H * n, 24):
            for x in range(0, W * 2, 24):
                if (x // 24 + y // 24) % 2:
                    d.rectangle([x, y, x + 23, y + 23], fill='#c9b8d8')
        for i, (_, F, B) in enumerate(done):
            sh.paste(F, (0, H * i), F); sh.paste(B, (W, H * i), B)
        sh.save(prev); print('檢查圖：', prev)


if __name__ == '__main__':
    main()
