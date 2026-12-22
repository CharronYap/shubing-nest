#!/usr/bin/env python3
"""洗澎澎用的娃娃模型：把 3D 掃描的 glb 瘦身成遊戲裡直接讀的檔。
用法：/usr/bin/python3 tools/wash_models.py <3D掃描資料夾> models/wash
每隻輸出兩個檔：
  <id>.bin  標頭 16 位元組（'WSM1'、頂點數、索引數、0），接著
            位置 Float32×3（已經置中、腳踩在 y=0、整隻縮到轉一圈都在 ±0.75 以內）、
            貼圖座標 Uint16×2（0～65535）、法線 Int8×4（第四個補 0）、三角形索引 Uint16。
  <id>.jpg  顏色貼圖（glb 裡的 baseColor，超過 1024 就縮到 1024）。
glb 裡的法線貼圖、粗糙度貼圖洗澎澎用不到，不帶。只用 numpy 和 PIL。"""
import sys, json, struct, io, os
import numpy as np
from PIL import Image

SRC = {'sloth': '薯餅/sloth.glb', 'egg': '蛋黃哥/egg.glb', 'dog': '皮蛋/dog.glb', 'nyanko': '貓咪老師/nyanko.glb',
       'dino': '龍龍/dino.glb', 'piggy': '火腿/piggy.glb', 'platy': '鴨比/platy.glb'}
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

def main(src, out):
    os.makedirs(out, exist_ok=True)
    for did, rel in SRC.items():
        b = open(os.path.join(src, rel), 'rb').read()
        n = struct.unpack('<I', b[12:16])[0]
        j = json.loads(b[20:20 + n]); binbuf = b[20 + n + 8:]
        def acc(i):
            a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
            assert not bv.get('byteStride'), '有 byteStride 的沒處理'
            off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); k = NC[a['type']]
            return np.frombuffer(binbuf, CT[a['componentType']], a['count'] * k, off).reshape(-1, k).astype(np.float64)
        assert len(j['meshes']) == 1 and len(j['meshes'][0]['primitives']) == 1
        assert all(not any(k in nd for k in ('matrix', 'rotation', 'scale', 'translation')) for nd in j['nodes']), '節點有變形的沒處理'
        p = j['meshes'][0]['primitives'][0]
        pos, nrm, uv = acc(p['attributes']['POSITION']), acc(p['attributes']['NORMAL']), acc(p['attributes']['TEXCOORD_0'])
        idx = acc(p['indices']).astype(np.int64).reshape(-1)
        assert len(pos) < 65536, '頂點超過 65535，要改用 32 位元索引'
        lo, hi = pos.min(0), pos.max(0)
        pos = pos - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]
        r = np.hypot(pos[:, 0], pos[:, 2]).max(); h = pos[:, 1].max()
        pos *= 1.5 / max(h, 2 * r)
        nrm /= np.maximum(1e-9, np.linalg.norm(nrm, axis=1, keepdims=True))
        n8 = np.zeros((len(pos), 4), np.int8); n8[:, :3] = np.round(nrm * 127)
        uv16 = np.round(np.clip(uv, 0, 1) * 65535).astype(np.uint16)
        with open(os.path.join(out, did + '.bin'), 'wb') as f:
            f.write(b'WSM1' + struct.pack('<III', len(pos), len(idx), 0))
            f.write(pos.astype('<f4').tobytes()); f.write(uv16.astype('<u2').tobytes()); f.write(n8.tobytes()); f.write(idx.astype('<u2').tobytes())
        ti = j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']
        bv = j['bufferViews'][j['images'][j['textures'][ti]['source']]['bufferView']]
        raw = binbuf[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
        im = Image.open(io.BytesIO(raw)); size = im.size
        if max(im.size) > 1024:
            im = im.convert('RGB').resize((1024, 1024), Image.LANCZOS); im.save(os.path.join(out, did + '.jpg'), quality=88)
        else:
            open(os.path.join(out, did + '.jpg'), 'wb').write(raw)
        print(did, '頂點', len(pos), '三角形', len(idx) // 3, '貼圖', size, '高', round(h * 1.5 / max(h, 2 * r), 2),
              'bin', os.path.getsize(os.path.join(out, did + '.bin')) // 1024, 'KB', 'jpg', os.path.getsize(os.path.join(out, did + '.jpg')) // 1024, 'KB')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
