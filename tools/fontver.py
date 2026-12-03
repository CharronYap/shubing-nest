# -*- coding: utf-8 -*-
# 字型檔的網址加上內容的雜湊（2026-12-04）
#
# 為什麼要：三套字型（粉圓、文楷、源泉）重切以後，同一個檔名（例如 huninn-00.woff2）裡面的字會變。
# css 有帶 NEST_V 版本號，瀏覽器會拿新的；字型檔原本沒帶，GitHub Pages 讓瀏覽器快取 10 分鐘，手機開著的 app 可能更久。
# 結果是新的 css 說「村」在 huninn-00，手機還在用舊的 huninn-00（沒有「村」），那個字就退到源泉圓體 Heavy，看起來突然變粗。
# 1203-22 重切粉圓後，使用者回報「毛毛村」的「村」變粗，就是這個原因。
#
# 做法：每個 woff2 算 sha1 取前 8 碼，寫成 url("../fonts/huninn/huninn-00.woff2?h=xxxxxxxx")；
# index.html 最前面預先下載的三個 00 檔也寫同一個網址（不一樣的話會下載兩次）。內容沒變的檔，網址也不變，快取照用。
#
# 用法（repo 根目錄）：
#   python3 tools/fontver.py          重切字型（split.py）之後跑，改 css/huninn.css、css/lxgw.css、css/gensen.css、index.html
#   python3 tools/fontver.py --check  上線前檢查：網址的雜湊跟檔案對不上就列出來，結束碼 1
# split.py 會把 css 整個重寫、雜湊不見，所以重切之後一定要再跑一次（--check 會抓到）。
import hashlib, io, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSS = ['css/huninn.css', 'css/lxgw.css', 'css/gensen.css']
# css 裡：url("../fonts/xxx/yyy.woff2") 或 url("../fonts/xxx/yyy.woff2?h=...")；index.html 裡：f.href='fonts/xxx/yyy.woff2'
PAT = re.compile(r'((?:\.\./)?fonts/(huninn|lxgw|gensen)/([\w.-]+\.woff2))(\?h=[0-9a-f]*)?')
_memo = {}


def digest(rel):
    if rel not in _memo:
        with open(os.path.join(ROOT, 'fonts', rel), 'rb') as f:
            _memo[rel] = hashlib.sha1(f.read()).hexdigest()[:8]
    return _memo[rel]


def main():
    check = '--check' in sys.argv[1:]
    bad, changed = [], []
    for name in CSS + ['index.html']:
        p = os.path.join(ROOT, name)
        src = io.open(p, encoding='utf-8').read()

        def fix(m):
            rel = m.group(2) + '/' + m.group(3)
            if not os.path.exists(os.path.join(ROOT, 'fonts', rel)):
                bad.append('%s：找不到 fonts/%s' % (name, rel))
                return m.group(0)
            want = '?h=' + digest(rel)
            if m.group(4) != want:
                bad.append('%s：%s 的雜湊是 %s，網址寫 %s' % (name, rel, want[3:], m.group(4)[3:] if m.group(4) else '（沒有）'))
            return m.group(1) + want

        out = PAT.sub(fix, src)
        if out != src:
            changed.append(name)
            if not check:
                io.open(p, 'w', encoding='utf-8', newline='').write(out)
    if check:
        if bad:
            print('字型網址的雜湊對不上（重切字型後沒跑 python3 tools/fontver.py）：')
            for b in bad[:20]:
                print('  ' + b)
            if len(bad) > 20:
                print('  …共 %d 個' % len(bad))
            sys.exit(1)
        print('字型網址的雜湊都對')
    else:
        missing = [b for b in bad if '找不到' in b]
        for b in missing:
            print(b)
        print('改了：' + ('、'.join(changed) if changed else '沒有要改的'))
        if missing:
            sys.exit(1)


if __name__ == '__main__':
    main()
