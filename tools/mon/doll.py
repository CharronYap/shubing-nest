# -*- coding: utf-8 -*-
"""史努比、彈跳豬只有一張 112px 的正面圖，在夢獸裡站上對戰場會糊。這裡把它放大四倍、邊緣重新切利，存成 img/mon/ 底下的大張。
   用法（repo 根目錄，要 pip install pillow numpy）：python3 tools/mon/doll.py
   之後有更大張的去背照片，直接換掉 img/mon/snoopy.webp、img/mon/moodeng.webp 就好（448×448，貼著邊留一點空）。"""
import os
import numpy as np
from PIL import Image, ImageFilter

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def up(name, k=4):
    a = np.asarray(Image.open(os.path.join(R, 'img', name + '.png')).convert('RGBA')).astype(np.float32) / 255
    al, pm = a[..., 3], a[..., :3] * a[..., 3:]
    big = lambda x: np.asarray(Image.fromarray(x, mode='F').resize((x.shape[1] * k, x.shape[0] * k), Image.LANCZOS))
    A = big(al)
    C = np.clip(np.stack([big(pm[..., i]) for i in range(3)], -1) / np.maximum(A, 1e-3)[..., None], 0, 1)
    A = np.asarray(Image.fromarray(np.uint8(np.clip(A, 0, 1) * 255)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32) / 255
    A = np.clip((A - .74) * 5 + .5, 0, 1)   # 原圖的影子也去掉，地圖和對戰自己會畫
    im = Image.fromarray(np.uint8(C * 255)).filter(ImageFilter.UnsharpMask(5, 70, 0)).filter(ImageFilter.UnsharpMask(1.6, 55, 2))
    return Image.fromarray(np.dstack([np.asarray(im), np.uint8(A * 255)]), 'RGBA')


for n in ('snoopy', 'moodeng'):
    i = up(n)
    a = np.asarray(i)[..., 3] > 40
    ys, xs = np.where(a)
    f = os.path.join(R, 'img', 'mon', n + '.webp')
    i.save(f, quality=88, method=6)
    print(n, i.size, os.path.getsize(f) // 1024, 'KB　寬', xs.max() - xs.min() + 1, '左右中間', (xs.max() + xs.min()) / 2, '腳底', ys.max() + 1)
