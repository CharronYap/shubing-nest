# 起霧的窗戶外面那九隻（js/ny26win.js）：從旋轉圖挑正面和朝右的角度，修掉空白拼成一張。python3 tools/ny26_out.py
from PIL import Image
import json
A = {'sloth': (0, 4), 'egg': (0, 4), 'dog': (1, 5), 'nyanko': (0, 3), 'dino': (1, 3), 'piggy': (1, 4), 'platy': (1, 4)}
def cell(d, n):
    m = Image.open(f'img/spin/{d}.webp').convert('RGBA'); return m.crop(((n % 6) * 384, (n // 6) * 384, (n % 6) * 384 + 384, (n // 6) * 384 + 384))
L = [(d + str(i), cell(d, n), 150) for d, a in A.items() for i, n in enumerate(a)] + [(d + '0', Image.open(f'img/{d}.png').convert('RGBA'), 112) for d in ('snoopy', 'moodeng')] + [('nose', cell('dog', 1), 384)]
W, x, y, row, pos, put = 1024, 0, 0, 0, {}, []
for k, m, h in L:
    m = m.crop(m.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    if m.height > h: m = m.resize((round(m.width * h / m.height), h), Image.LANCZOS)
    if x + m.width > W: x, y, row = 0, y + row + 4, 0
    put.append((m, x, y)); pos[k] = [x, y, m.width, m.height]; x += m.width + 4; row = max(row, m.height)
o = Image.new('RGBA', (W, y + row), (0, 0, 0, 0))
for m, a, b in put: o.paste(m, (a, b))
o.save('img/ny26/out.webp', quality=84, method=6); print(o.size); print(json.dumps(pos).replace('"', '').replace(' ', ''))
