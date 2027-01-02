/* 夢獸地圖（七）：擋在路中間的溫泉豚仙和牠後面的柚子溫泉、床底洞窟挖到的兩個化石（2027-01-02）。寫法看 map1.js 最上面，劇情在 story5.js。 */
(function(M){
'use strict';
const A = M.AREA, R = M.ROOM, area = (id, o) => { A[id] = Object.assign({id}, o); }, T = M.TR, F = k => M.F(k);
const put = (o, k, ...l) => { (o[k] = o[k] || []).push(...l); };

/* ================= 泥巴村東邊：一隻好大的坐在路中間 ================= */
put(A.mud, 'put', [':', 28, 14, 4, 2], ['.', 30, 16, 2, 1]);
put(A.mud, 'obj', ['nil', 30, 16], ['nil', 31, 16], ['sign', 28, 13, 0, {t: '往東：柚子溫泉\n「泡到忘記時間，不算遲到。」'}], ['nil', 30, 14, 0, {if: '!hogok', run: g => M.ST.hog(g)}], ['nil', 31, 14, 0, {if: '!hogok'}], ['nil', 31, 15, 0, {if: '!hogok'}]);
put(A.mud, 'npc', {k: 31, id: 'hog', x: 30, y: 15, d: 'd', big: 1.5, stay: 1, em: 'dots', if: '!hogok', run: (g, e) => M.ST.hog(g, e)},
  {k: 'bather', id: 'hogfan', x: 27, y: 13, d: 'd', mv: 't', look: 'dr', run: g => M.ST.hogFan(g)});

/* ================= 柚子溫泉 ================= */
area('spa', {n: '柚子溫泉', sub: '泡到忘記時間，不算遲到', at: [26, -130], th: 'spa', bgm: 'rest', wx: 'steam', hidden: () => !F('hogok'), water: g => M.ST.soak(g), b: [
  'TTTTTTTTTTTTTT',
  'TTT..f..f..TTT',
  'TT..~~~~~~..TT',
  'T..~~~~~~~~..T',
  'T..~~~~~~~~..T',
  ':::.~~~~~~..fT',
  'T::::::::::::T',
  'T.""..:..f..TT',
  'T"""..:...""TT',
  'TT""f.:.f."""T',
  'TTTTTTTTTTTTTT'],
  put: [['.', 24, 12, 2, 2], ['~', 7, 5, 1, 1], ['~', 20, 5, 1, 1], ['.', 6, 9, 1, 1], ['.', 21, 9, 1, 1]],
  obj: [['yuzut', 7, 3], ['yuzut', 13, 2], ['yuzut', 20, 3], ['yuzut', 24, 13], ['rock', 5, 5, 0], ['rock', 22, 6, 1], ['rock', 10, 3, 1], ['rock', 17, 3, 0], ['rock', 4, 8, 1], ['rock', 23, 9, 0], ['rock', 7, 11, 0], ['rock', 20, 11, 1],
    ['bamb', 2, 8, 0, {t: '竹子圍起來的更衣間。裡面有人摺衣服摺到睡著了。'}], ['basket', 3, 9, 0, {t: '一籃毛巾。熱熱的，剛烘好。'}], ['pail', 8, 12, 0, {t: '木桶。用來把自己沖乾淨，然後再泡。'}], ['pail', 19, 12, 1, {t: '桶子裡有兩顆柚子。牠們也在泡。'}],
    ['sign', 5, 11, 0, {t: ['柚子溫泉\n「一、先洗澡。二、慢慢泡。三、睡著了會有人叫你。」', '（第三條被劃掉，改成：「會有人幫你蓋毛巾。」）']}], ['vending', 23, 11, 0, {t: '販賣機。瓶裝牛奶，冰冰的。……一口氣喝完了。腰有插著。'}], ['bench', 15, 15, 0, {t: '坐下來吹風。全身都在冒煙。'}], ['lamp', 11, 14], ['lamp', 18, 14]],
  npc: [{k: 31, id: 'hogin', x: 14, y: 11, d: 'd', big: 1.35, stay: 1, soak: 1, if: 'hogspa', run: (g, e) => M.ST.hogIn(g, e)}, {k: 'gramps', x: 8, y: 10, d: 'd', soak: 1, stay: 1, t: ['我每天都來。醫生說對膝蓋好。', '……我沒有去看過醫生。是我自己說的。']}, {k: 'duckk', x: 19, y: 10, d: 'd', soak: 1, stay: 1, t: ['爸爸說要數到一百才可以起來。', '我只會數到二十。所以我數了很多次二十。']},
    {k: 'bather', x: 6, y: 13, d: 'r', tr: 'sp1', see: 3}, {k: 'lady', x: 20, y: 17, d: 'l', tr: 'sp2', see: 5}, {k: 'pigf', x: 10, y: 15, mv: 'w', r: 1, t: ['草叢裡的【柚子豚】，頭上的柚子都是從這裡撿的。', '撿一顆，頂著走。掉了，再回來撿一顆。']}],
  item: [['honeypot', 23, 4, 1], ['cake', 4, 18, 2], ['pil_wa', 22, 19, 1], ['pearl', 6, 2, 1, 1], ['sequin', 23, 15, 1, 1], ['mint', 2, 13, 2, 1]],
  enc: {g: [[30, 26, 29, 40], [20, 26, 28, 18], [42, 26, 28, 18], [50, 27, 29, 14], [27, 30, 31, 6], [13, 25, 27, 4]]}});
Object.assign(T, {
  sp1: {k: 'bather', n: '阿泡', m: [[30, 28], [26, 28], [27, 30]], p: 28, pre: '剛泡完！全身都是力氣！來！', end: '好像……泡太久了。頭暈暈的。', aft: '泡完要喝水。不然會跟我一樣，坐在這裡等天花板不要轉。……這裡沒有天花板。'},
  sp2: {k: 'lady', n: '湯湯', m: [[21, 29], [43, 29], [47, 30]], p: 48, pre: '頭髮還沒吹乾，先別看我。……好了，可以看了。', end: '哎呀，又要重吹了。', aft: '泡一泡，夢獸會跟你更親。一天一次就夠了，多泡皮會皺。'},
});

/* ================= 床底洞窟：挖到兩個 ================= */
put(R.cave1, 'obj', ['digs', 22, 14, 0, {if: '!fosg', run: g => M.ST.fossil(g, 'fossa')}], ['digs', 23, 14, 1, {if: '!fosg', run: g => M.ST.fossil(g, 'fossb')}]);
put(R.cave1, 'npc', {k: 'mudman', id: 'digger', x: 24, y: 12, d: 'l', run: (g, e) => M.ST.digger(g, e)});
T.dig1 = {k: 'mudman', n: '阿鏟', m: [[34, 21], [18, 21], [36, 22]], p: 30, pre: '等一下等一下！那兩個是我先看到的！', end: '……好啦。', aft: '我又挖了三天。挖到一隻拖鞋。'};
// 研究所：助手會把睡了一億年的叫醒；交給他以後要出去走一走，再進來才會好
{ const n = R.lab.npc.find(q => q.k === 'aide'), t = n.t; delete n.t; n.run = async (g, e) => { if (await M.ST.wake(g, e)) return; for (const s of [].concat(typeof t === 'function' ? t(M.G) : t)) await g.say(s, null, {who: 'aide'}); }; const e0 = R.lab.enter; R.lab.enter = g => { if (F('fosw')) M.setF('fosr'); return e0 && e0(g); }; }
})(globalThis.MON = globalThis.MON || {});
