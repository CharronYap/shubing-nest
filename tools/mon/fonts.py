# -*- coding: utf-8 -*-
# 夢獸用到、但粉圓和源泉圓體的 00 檔裡沒有的字，另外做成兩個小檔（2026-12-27）
#
# 為什麼要：小窩的字型切成很多段，00 是小窩自己寫的字，其他字用到哪一段才下載哪一段（一段約 80 KB）。
# 夢獸的對話、招式、地名多了八百多個字，散在八十幾段裡，整個遊戲玩下來要抓七 MB，
# 而且每次第一次遇到新的字，那一行會先空一下。做成兩個小檔（合起來約 200 KB），進遊戲時一次抓好。
#
# 做法：從 fonts/huninn、fonts/gensen 已經切好的段裡，把需要的字的外框抄出來，組成新的檔；字形和寬度完全一樣。
# css/mon.css 裡 /* 字型 */ 那兩行也是這裡寫的（只管這些字，所以不會影響小窩其他頁）。
#
# 用法（repo 根目錄，要 pip install fonttools brotli）：
#   python3 tools/mon/fonts.py           js/mon 改過字以後跑
#   python3 tools/mon/fonts.py --check   檢查有沒有漏的字，漏了結束碼 1
import glob, hashlib, io, os, re, sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)
FAM = [('huninn', 'Huninn'), ('gensen', 'GenSenRounded')]


def used():
    t = ''
    for f in sorted(glob.glob(P('js', 'mon', '*.js'))) + [P('js', 'advdoor.js')]:
        s = io.open(f, encoding='utf-8').read()
        s = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
        t += '\n'.join(re.sub(r'(^|\s)//.*$', '', l) for l in s.split('\n'))
    return sorted({c for c in t if ord(c) > 0x7f and not 0xD800 <= ord(c) < 0xE000 and not 0xFE00 <= ord(c) < 0xFE10})


def pieces(k):
    s = io.open(P('css', k + '.css'), encoding='utf-8').read()
    out = []
    for m in re.finditer(r'@font-face\{(.*?)\}', s, re.S):
        f = re.search(r'fonts/([^"?)]+)', m.group(1)).group(1)
        u = re.search(r'unicode-range:([^;}]+)', m.group(1))
        r = None
        if u:
            r = set()
            for t in u.group(1).split(','):
                a, _, b = t.strip()[2:].partition('-')
                r |= set(range(int(a, 16), int(b or a, 16) + 1))
        w = re.search(r'font-weight:([^;}]+)', m.group(1)).group(1)
        out.append((f, r, w))
    return out


def ranges(cs):
    o, i = [], 0
    while i < len(cs):
        j = i
        while j + 1 < len(cs) and cs[j + 1] == cs[j] + 1:
            j += 1
        o.append('U+%X' % cs[i] if i == j else 'U+%X-%X' % (cs[i], cs[j]))
        i = j + 1
    return ','.join(o)


def build(k, name, chars):
    L = pieces(k)
    base, weight = [(f, w) for f, r, w in L if r is None][-1]
    b = TTFont(P('fonts', base))
    have = b.getBestCmap()
    need = [ord(c) for c in chars if ord(c) not in have]
    src, miss = {}, []
    cms = {f: TTFont(P('fonts', f)).getBestCmap() for f, r, w in L if r is not None}
    for c in need:
        # 範圍寫的是連續的一段，裡面有些字其實在別的檔：要真的有那個字才算；越後面寫的越優先
        f = next((f for f, r, w in reversed(L) if r is not None and c in r and c in cms[f]), None)
        if f:
            src.setdefault(f, []).append(c)
        else:
            miss.append(chr(c))
    ttf = 'glyf' in b
    order, cmap, glyphs, wd = ['.notdef'], {}, {}, {}
    pen = TTGlyphPen(None) if ttf else T2CharStringPen(b['head'].unitsPerEm, None)
    glyphs['.notdef'] = pen.glyph() if ttf else pen.getCharString()
    wd['.notdef'] = (b['head'].unitsPerEm, 0)
    for f, cs in sorted(src.items()):
        t = TTFont(P('fonts', f))
        cm, gs = t.getBestCmap(), t.getGlyphSet()
        for c in cs:
            g, n = cm[c], 'u%04X' % c
            w = gs[g].width
            pen = TTGlyphPen(None) if ttf else T2CharStringPen(w, None)
            d = DecomposingRecordingPen(gs)
            gs[g].draw(d)
            d.replay(pen)
            glyphs[n] = pen.glyph() if ttf else pen.getCharString()
            order.append(n)
            cmap[c] = n
            wd[n] = (w, 0)
    upm = b['head'].unitsPerEm
    fb = FontBuilder(upm, isTTF=ttf)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    if ttf:
        fb.setupGlyf(glyphs)
        gt = fb.font['glyf']
        wd = {n: (w, getattr(gt[n], 'xMin', 0) or 0) for n, (w, _) in wd.items()}
    else:
        pr = b['CFF '].cff[0]
        pv = pr.FDArray[0].Private if hasattr(pr, 'FDArray') else pr.Private
        keep = {a: getattr(pv, a) for a in ('BlueValues', 'OtherBlues', 'StdHW', 'StdVW') if hasattr(pv, a)}
        fb.setupCFF(name + 'Mon', {'FullName': name + ' Mon', 'Notice': 'SIL OFL 1.1'}, glyphs, keep)
    fb.setupHorizontalMetrics(wd)
    h, o2 = b['hhea'], b['OS/2']
    fb.setupHorizontalHeader(ascent=h.ascent, descent=h.descent, lineGap=h.lineGap)
    fb.setupNameTable({'familyName': name + ' Mon', 'styleName': 'Regular', 'licenseDescription': b['name'].getDebugName(13) or '', 'copyright': b['name'].getDebugName(0) or '', 'licenseInfoURL': 'https://scripts.sil.org/OFL'})
    fb.setupOS2(sTypoAscender=o2.sTypoAscender, sTypoDescender=o2.sTypoDescender, sTypoLineGap=o2.sTypoLineGap, usWinAscent=o2.usWinAscent, usWinDescent=o2.usWinDescent, usWeightClass=o2.usWeightClass)
    fb.setupPost(keepGlyphNames=False)
    fb.font['head'].created = fb.font['head'].modified = b['head'].modified   # 內容一樣，檔案就一樣
    fb.font.recalcTimestamp = False
    fb.font.flavor = 'woff2'
    out = P('fonts', 'mon', k + '-mon.woff2')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    fb.save(out)
    h8 = hashlib.sha1(open(out, 'rb').read()).hexdigest()[:8]
    print('%s：%d 個字，%d KB%s' % (k, len(cmap), os.path.getsize(out) // 1024, '，整套字都沒有：' + ''.join(miss) if miss else ''))
    # font-weight 要跟原本那套寫得一模一樣：不一樣的話瀏覽器會當成另一種粗細，整套只剩這個檔，其他字就掉到別的字型去（粗細混在一起）
    return '@font-face{font-family:"%s";src:url("../fonts/mon/%s-mon.woff2?h=%s") format("woff2");font-weight:%s;font-style:normal;font-display:block;unicode-range:%s}' % (name, k, h8, weight, ranges(sorted(cmap)))


def main():
    ch = used()
    css = P('css', 'mon.css')
    s = io.open(css, encoding='utf-8').read()
    A, B = '/* 字型：tools/mon/fonts.py 寫的，不要手改 */\n', '\n/* 字型到這裡 */'
    if '--check' in sys.argv:
        bad = 0
        for k, name in FAM:
            b = [f for f, r, w in pieces(k) if r is None][-1]
            have = set(TTFont(P('fonts', b)).getBestCmap())
            p = P('fonts', 'mon', k + '-mon.woff2')
            have |= set(TTFont(p).getBestCmap()) if os.path.exists(p) else set()
            h8 = hashlib.sha1(open(p, 'rb').read()).hexdigest()[:8] if os.path.exists(p) else '-'
            m = [c for c in ch if ord(c) not in have]
            if m or ('%s-mon.woff2?h=%s' % (k, h8)) not in s:
                bad = 1
                print('✗ %s 漏了 %d 個字：%s' % (k, len(m), ''.join(m)) if m else '✗ %s 網址的雜湊跟檔案對不上' % k)
        print('夢獸的字型要重做：python3 tools/mon/fonts.py' if bad else '夢獸用到的 %d 個字都有' % len(ch))
        sys.exit(bad)
    body = '\n'.join(build(k, name, ch) for k, name in FAM)
    s = re.sub(re.escape(A) + r'.*?' + re.escape(B) + r'\n?', '', s, flags=re.S)
    io.open(css, 'w', encoding='utf-8', newline='\n').write(A + body + B + '\n' + s)


main()
