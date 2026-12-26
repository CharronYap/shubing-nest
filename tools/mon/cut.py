#!/usr/bin/env python3
"""夢獸正式圖：Gemini 生的一張（左正面、右背面、純色背景）→ 去背、切開、裁切、縮放，放進 img/mon/，並更新 js/mon/pics.js。

用法：
  python3 tools/mon/cut.py 001.png 002.png …     （檔名開頭是編號）
  python3 tools/mon/cut.py 資料夾/
  python3 tools/mon/cut.py --flip 001.png         （那張剛好左右放反、或臉朝右邊：整張左右翻）
  python3 tools/mon/cut.py --preview 輸出.png …   （多存一張檢查圖：棋盤格底，看有沒有去乾淨）

背景色自己偵測（亮綠或洋紅），邊緣做半透明和去溢色。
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


def matte(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    kind, k = key_of(a)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # 「像背景的程度」：綠底看綠比另外兩色多多少，洋紅底看紅藍比綠多多少
    if kind == 'g':
        d, kd = g - np.maximum(r, b), k[1] - max(k[0], k[2])
    else:
        d, kd = np.minimum(r, b) - g, min(k[0], k[2]) - k[1]
    kd = max(kd, 40.)
    s = d / kd
    alpha = np.clip((.82 - s) / (.82 - .30), 0, 1)          # 0.82 以上完全透明，0.30 以下完全不透明
    # 身體裡面跟背景色有一點像的地方（綠色鱗片）不能挖：只有貼著「很確定是背景」的那幾像素才做半透明
    near = dilate(s > .93, max(4, a.shape[1] // 300))
    alpha = np.where(near, alpha, 1.)
    # 去溢色：半透明邊緣把背景色扣掉
    out = a.copy()
    edge = near & (alpha > 0)
    if kind == 'g':
        lim = np.maximum(r, b)
        out[..., 1] = np.where(edge, np.minimum(g, lim + (g - lim) * .15), g)
    else:
        ex = np.maximum(0, np.minimum(r, b) - g) * .85
        out[..., 0] = np.where(edge, r - ex, r)
        out[..., 2] = np.where(edge, b - ex, b)
    rgba = np.dstack([np.clip(out, 0, 255), alpha * 255]).astype(np.uint8)
    return rgba, kind


def dilate(m, r):
    o = m.copy()
    for _ in range(r):
        p = o.copy()
        p[1:] |= o[:-1]; p[:-1] |= o[1:]; p[:, 1:] |= o[:, :-1]; p[:, :-1] |= o[:, 1:]
        o = p
    return o


def clean(rgba):
    """拿掉小碎點（浮水印、雜點）：太小的一塊一塊不要。縮小了再做，比較快"""
    a = rgba[..., 3] > 60
    k = max(1, max(a.shape) // 500)
    s = a[::k, ::k]
    lab = np.zeros(s.shape, np.int32); n = 0; keep = np.zeros_like(s); sizes = []
    for y, x in zip(*np.nonzero(s)):
        if lab[y, x]:
            continue
        n += 1; st = [(y, x)]; lab[y, x] = n; pts = []
        while st:
            cy, cx = st.pop(); pts.append((cy, cx))
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < s.shape[0] and 0 <= nx < s.shape[1] and s[ny, nx] and not lab[ny, nx]:
                    lab[ny, nx] = n; st.append((ny, nx))
        sizes.append(pts)
    big = max((len(p) for p in sizes), default=0)
    for p in sizes:
        if len(p) >= max(6, big * .004):
            for y, x in p:
                keep[y, x] = True
    mask = np.kron(dilate(keep, 2), np.ones((k, k), bool))[:a.shape[0], :a.shape[1]]
    full = np.zeros_like(a); full[:mask.shape[0], :mask.shape[1]] = mask
    rgba[..., 3] = np.where(full, rgba[..., 3], 0)
    return rgba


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


def one(path, flip=False):
    m = re.match(r'0*(\d+)', os.path.basename(path))
    if not m or not 1 <= int(m.group(1)) <= 61:
        print('跳過（檔名開頭不是 1～61 的編號）：', path); return None
    no = int(m.group(1))
    im = Image.open(path)
    if im.width > 2200:
        im = im.resize((2200, round(im.height * 2200 / im.width)), Image.LANCZOS)
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    rgba, kind = matte(im)
    rgba = clean(rgba)
    f, b, gap = split(rgba)
    f, b = box(f), box(b)
    if f is None or b is None:
        print(f'✗ {no:03d} 找不到左右兩隻，請看一下原圖'); return None
    k = min((W * .97) / max(f.shape[1], b.shape[1]), (H * .93) / max(f.shape[0], b.shape[0]))
    os.makedirs(OUT, exist_ok=True)
    F, B = place(f, k), place(b, k)
    F.save(os.path.join(OUT, f'{no:03d}f.webp'), 'WEBP', quality=88, method=4)
    B.save(os.path.join(OUT, f'{no:03d}b.webp'), 'WEBP', quality=88, method=4)
    size = sum(os.path.getsize(os.path.join(OUT, f'{no:03d}{s}.webp')) for s in 'fb')
    warn = '' if gap < 3 else '（兩隻中間有碰到，請檢查）'
    print(f'✓ {no:03d} {"綠底" if kind == "g" else "洋紅底"} {im.width}×{im.height} → {size // 1024} KB{warn}')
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
