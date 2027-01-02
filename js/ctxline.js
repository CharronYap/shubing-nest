/* 看情境的台詞（2026-12-25，P1 第三項）。使用者的改善計畫：「長期記憶……要用真實存在的紀錄」「沒發生過的事不說」。
   自言自語（js/roam.js 的 roamLine）有時候換成跟現在有關的一句：今天的日子、天氣、去過哪裡、跟誰好、最近發生的事。
   - 每個話題（CTX）先看有沒有真的紀錄，有才回傳要填進句子的字，沒有就回 null，那個話題就不會出現。
   - 句子只寫紀錄裡有的（地點、同行、土產、日期、名字）和牠的心情。沒有記的細節（那天的天氣、照片拍得怎樣）不要寫。
   - 同一隻同一個話題隔 h 小時才再說；同一個話題別隻剛說過（CTX_GAP）也先不說；最近說過的句子先不挑。
   - 來過夜的客人、去朋友家時都不說：S 裡的紀錄是自己家娃娃的。
   記在 localStorage 的 shubingNest.ctxRecent（只有「什麼時候說過哪個話題」，跟 roamRecent 一樣不進存檔、不上雲端）。
   出門冒險的事（1203-172）：mhof 冠軍、mteam 走在最前面那隻、mown 每一隻自己的那段故事、mquilt 補過被子、mboba 奶茶裡的珍珠、mlost 掉進沙發縫的那樣東西拿回來了。
   加話題：CTX 加一筆、CTX_LINES 每一隻加句子（沒寫的那隻就不說）。句子裡的 {p} 這種由 CTX 的回傳填。 */
const CTX_P = .4, CTX_GAP = 4 * 60000, CTX_KEY = 'shubingNest.ctxRecent', CTX_KEEP = 8;
const CTX_FEST = {ny: '元旦', lantern: '元宵節', val: '情人節', mom: '母親節', duanwu: '端午節', dad: '父親節', qixi: '七夕', hnight: '萬聖夜', dongzhi: '冬至', eve: '平安夜', nye: '跨年夜'};
const ctxObj = o => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}), ctxArr = l => (Array.isArray(l) ? l : []);
// 那天到今天幾天；日期不對或在未來回 -1
const ctxAgo = t => { if (typeof t !== 'string' || !/^\d{4}-\d\d-\d\d/.test(t)) return -1; const n = Math.round((Date.parse(todayStr()) - Date.parse(t.slice(0, 10))) / 864e5); return n >= 0 ? n : -1; };
const ctxDay = n => (n === 0 ? '今天' : n === 1 ? '昨天' : n === 2 ? '前天' : '前幾天');
// 那一天是什麼節日（一天只說一個）；不是回 ''
function ctxFest(t){
  if (t.slice(5) === '12-25') return '聖誕節';
  const y = t.slice(0, 4);
  if (typeof LNY_DAY !== 'undefined' && LNY_DAY[y] === t) return '大年初一';
  if (typeof MOON_DAY !== 'undefined' && MOON_DAY[y] === t) return '中秋節';
  const k = Object.keys(CTX_FEST).find(id => { try { return calIs(id, t); } catch (e) { return false; } });
  return k ? CTX_FEST[k] : '';
}
// 最近一次旅行：{n 回來幾天了, p 地點, o 同行, s 土產}。紀錄的格式見 js/travel.js（日期是回到家那天）
function ctxTrip(d){
  const l = ctxArr(ctxObj(ctxObj(S.album.tv).log)[d]).filter(x => typeof x === 'string' && ctxAgo(x) >= 0).sort();
  if (!l.length || typeof TV_PLACES === 'undefined') return null;
  const [day, p, o, , , , s] = l[l.length - 1].split('|'), P = TV_PLACES[p]; if (!P) return null;
  return {n: ctxAgo(day), p: P.short || P.name, o: o && o !== d && DOLL_NAME[o] ? DOLL_NAME[o] : '', s: s && typeof TV_SOUV !== 'undefined' && TV_SOUV[s] ? TV_SOUV[s].name : ''};
}
// 交情到「變熟了」以上的，最好的排前面：[誰, 等級]
const ctxPals = d => Object.entries(ctxObj(S.album.pals)).map(([k, n]) => [k.split('|'), palLv(+n || 0), +n || 0]).filter(([k, lv]) => k.length === 2 && k.includes(d) && lv >= 2)
  .sort((a, b) => b[2] - a[2]).map(([k, lv]) => [k[0] === d ? k[1] : k[0], lv]).filter(([o]) => o !== d && DOLL_N[o] && DOLL_NAME[o]);
const ctxOut = o => typeof dollAway === 'function' && !!dollAway(o);   // 正在旅行，或去朋友家過夜（js/main.js）
const ctxDaytime = () => { const h = new Date().getHours(); return h >= 7 && h < 17; };
// 出門冒險的事（夢獸，js/mon/main.js 的 S.album.mon：fl 是「旗標,旗標=數字」的短字串）。沒出門過、還沒做過的回 0，那個話題就不會出現
const ctxMon = k => { const a = ctxObj(S.album.mon), m = typeof a.fl === 'string' && new RegExp('(?:^|,)' + k + '(?:=(\\d+))?(?=,|$)').exec(a.fl); return m ? +(m[1] || 1) : 0; };
// 走在最前面那隻的名字（冒險存檔的時候一起記在 nm；舊的存檔沒有，要有取名字才知道）
const ctxMonName = () => { const a = ctxObj(S.album.mon), n = typeof a.nm === 'string' && a.nm || String(ctxArr(a.party)[0] || '').split('|')[2] || ''; return n.slice(0, 12); };
// 每一隻自己在冒險裡的那段故事：[旗標, 到幾才算]
const CTX_OWN = {sloth: ['beddone', 1], egg: ['etr', 4], dog: ['hof', 1], moodeng: ['mhok', 1], nyanko: ['case5', 1], dino: ['lfdone', 1], snoopy: ['sailed', 1], piggy: ['bk', 1], platy: ['pdr', 3]};
// 每一隻掉進沙發縫的那樣東西（js/mon/story8.js），還回去了才算
const CTX_LOST = {sloth: 'lo_note', dog: 'lo_slip', nyanko: 'lo_key', egg: 'lo_blan', moodeng: 'lo_plug', snoopy: 'lo_page', platy: 'lo_card', piggy: 'lo_coin', dino: 'lo_leaf'};
/* 話題：w 多常被挑到｜h 同一隻隔幾小時再說｜f(娃娃) → 要填的字，或 null（現在不能說） */
const CTX = {
  fest:  {w: 6, h: 3, f: () => { const h = ctxFest(todayStr()); return h ? {h} : null; }},
  eve:   {w: 3, h: 6, f: () => { const h = ctxFest(calAdd(todayStr(), 1)); return h && !ctxFest(todayStr()) ? {h} : null; }},
  trip0: {w: 6, h: 5, f: d => { const t = ctxTrip(d); return t && t.n <= 1 ? {p: t.p, w: ctxDay(t.n)} : null; }},
  tripm: {w: 2, h: 12, f: d => { const t = ctxTrip(d); return t && t.n >= 2 && t.n <= 30 ? {p: t.p} : null; }},
  tripo: {w: 3, h: 12, f: d => { const t = ctxTrip(d); return t && t.o && t.n <= 14 ? {p: t.p, o: t.o} : null; }},
  trips: {w: 2, h: 12, f: d => { const t = ctxTrip(d); return t && t.s && t.n <= 14 ? {p: t.p, s: t.s} : null; }},
  stay:  {w: 3, h: 12, f: d => { const n = Math.min(...ctxArr(ctxObj(S.album.trips)[d]).map(x => ctxAgo(x)).filter(x => x >= 0)); return n <= 14 ? {} : null; }},
  mile:  {w: 6, h: 3, f: d => { const n = ctxAgo(S.album.met[d]); return [7, 30, 50, 100, 200, 300, 500, 1000].includes(n) ? {n} : null; }},
  fresh: {w: 4, h: 6, f: d => { const n = ctxAgo(S.album.met[d]); return n >= 0 && n <= 2 ? {w: ctxDay(n)} : null; }},
  days:  {w: 1, h: 20, f: d => { const n = ctxAgo(S.album.met[d]); return n >= 14 ? {n} : null; }},
  best:  {w: 2, h: 12, f: d => { const p = ctxPals(d)[0]; return p && p[1] >= 3 && !ctxOut(p[0]) ? {o: DOLL_NAME[p[0]]} : null; }},
  miss:  {w: 4, h: 4, f: d => { const p = ctxPals(d).find(([o]) => ctxOut(o)); return p ? {o: DOLL_NAME[p[0]]} : null; }},
  gift:  {w: 3, h: 12, f: d => { const g = ctxArr(ctxObj(S.album.gifts)[d]).slice(-1)[0], n = g ? ctxAgo(g.t) : -1, t = g && {snack: '點心', bubble: '泡泡球', coin: '零用錢'}[g.k]; return t && n >= 0 && n <= 7 ? {g: t, w: ctxDay(n)} : null; }},
  photo: {w: 3, h: 12, f: d => { const n = Math.min(...ctxArr(ctxObj(S.album.photos)[d]).map(x => ctxAgo(x)).filter(x => x >= 0)); return n <= 14 ? {w: ctxDay(n)} : null; }},
  taste: {w: 3, h: 12, f: d => { if (typeof fedName !== 'function') return null; const l = Object.entries(ctxObj(S.album.ate)).filter(([, s]) => typeof s === 'string').map(([k, s]) => [k, ...s.split('|')]).filter(([, who, t]) => who === d && ctxAgo(t) >= 0 && ctxAgo(t) <= 3); const x = l[l.length - 1], f = x && fedName(x[0]); return f ? {f, w: ctxDay(ctxAgo(x[2]))} : null; }},
  bow:   {w: 5, h: 3, f: () => (skyRainbow() ? {} : null)},
  rain:  {w: 2, h: 4, f: () => (skyWeather() === 'rain' ? {} : null)},
  after: {w: 2, h: 8, f: () => (skyWeather() !== 'rain' && skyWeather(calAdd(todayStr(), -1)) === 'rain' ? {} : null)},
  sun:   {w: 1, h: 8, f: () => (skyWeather() === 'sun' && ctxDaytime() ? {} : null)},
  cloud: {w: 1, h: 8, f: () => (skyWeather() === 'cloud' && ctxDaytime() ? {} : null)},
  sunday:{w: 1, h: 8, f: () => (new Date().getDay() === 0 ? {} : null)},
  mhof:  {w: 1, h: 30, f: () => (ctxMon('hof') ? {} : null)},
  mteam: {w: 2, h: 20, f: () => { const m = ctxMonName(); return m ? {m} : null; }},
  mown:  {w: 3, h: 16, f: d => { const o = CTX_OWN[d], n = o ? ctxMon(o[0]) : 0; return o && n >= o[1] ? {n: n.toLocaleString()} : null; }},
  mquilt:{w: 2, h: 24, f: d => (ctxMon('pq_' + (d === 'sloth' ? 'home' : d)) ? {} : null)},
  mboba: {w: 2, h: 24, f: () => (ctxMon('bobc') ? {} : null)},
  mlost: {w: 2, h: 20, f: d => (ctxMon(CTX_LOST[d]) >= 2 ? {} : null)},
};
const CTX_LINES = {
  sloth: {
    fest: ['今天是{h}耶，慢慢過喔。', '{h}快樂喔。我有記得。'], eve: ['明天就是{h}了，今天早點睡喔。'],
    trip0: ['我{w}從{p}回來的，還在慢慢想。', '去過{p}了，還是家裡好坐喔。'], tripm: ['我想到去{p}的那天了。', '{p}啊，下次還可以再去喔。'],
    tripo: ['跟{o}去{p}，有伴真好耶。'], trips: ['{s}是{p}帶回來的，收好了喔。'], stay: ['去朋友家住過了，也很好睡喔。'],
    mile: ['我來這裡滿{n}天了耶。'], fresh: ['我{w}才來的，請多指教喔。'], days: ['來{n}天了，時間也慢慢的耶。'],
    best: ['{o}是我的好朋友喔。', '有{o}在，發呆也不無聊。'], miss: ['{o}還沒回來耶，我等牠喔。'], gift: ['{w}送你的{g}，喜歡嗎？'], photo: ['{w}我們有一起拍照耶。'], taste: ['{w}第一次吃{f}，我記住了喔。'],
    bow: ['外面有彩虹耶，慢慢看喔。'], rain: ['下雨了，我們就待在家裡喔。'], after: ['昨天有下雨，今天停了耶。'], sun: ['今天有太陽耶，適合曬一曬。'], cloud: ['今天雲好多，我一朵一朵看喔。'], sunday: ['今天星期天，可以更慢一點喔。'],
    mhof: ['我們走到星星塔最上面過喔。'], mteam: ['{m}好像又長大一點了喔。', '{m}也可以慢慢來，不急喔。'], mown: ['我睡過十張床了，這裡最好睡喔。', '試睡員的工作，就是睡覺耶。'], mquilt: ['被子的九個洞，都補好了喔。'], mlost: ['沙發縫裡的紙條，找到了耶。', '那張紙條溫溫的，我收好了喔。'], mboba: ['老師現在喝奶茶，會先看杯底耶。']},
  egg: {
    fest: ['{h}喔。那今天更要躺了。', '{h}快樂。說完了。'], eve: ['明天{h}。先躺著等。'],
    trip0: ['{w}從{p}回來。腿不是我的了。', '{p}去過了。可以躺了吧。'], tripm: ['{p}啊，去過一次就夠了。', '想到去{p}那次，又累了。'],
    tripo: ['跟{o}去{p}，回來還是想躺。'], trips: ['{s}從{p}帶的。你幫我收。'], stay: ['朋友家也可以躺。我試過了。'],
    mile: ['滿{n}天了。蛋還沒壞。'], fresh: ['{w}剛來。哪裡可以躺。'], days: ['來{n}天了。大部分在躺。'],
    best: ['{o}不會叫我起來，很好。', '{o}在旁邊也可以。就這樣。'], miss: ['{o}還在外面。好有力氣。'], gift: ['{w}給你的{g}，不用還。'], photo: ['{w}有拍照。我有出力。'], taste: ['{w}第一次吃{f}。可以。'],
    bow: ['有彩虹。你看完跟我說。'], rain: ['下雨了。不出門有理由了。'], after: ['昨天下雨，今天沒有。喔。'], sun: ['有太陽。我會不會熟掉。'], cloud: ['雲都在飄，我不用。'], sunday: ['星期天。本來就不用動。'],
    mhof: ['你們去當冠軍。我負責躺。'], mteam: ['{m}借我靠一下。不用動。'], mown: ['我翻過身了。花了四天。', '殼給你了。外面還可以。'], mquilt: ['被子有一格是我的。縫了三針。'], mlost: ['培根被子回來了。暖。', '手不用伸進沙發縫了。很好。']},
  dog: {
    fest: ['汪！今天是{h}！', '{h}快樂！我先說的！'], eve: ['明天是{h}！我等不及了！'],
    trip0: ['汪！我{w}從{p}回來的！', '你聞！我身上有{p}的味道！'], tripm: ['還想去{p}！再去一次！', '去{p}的路我記得！'],
    tripo: ['我跟{o}一起去{p}！汪！'], trips: ['{s}是我從{p}叼回來的！'], stay: ['我去朋友家住過！我有乖！'],
    mile: ['汪！我來滿{n}天了！'], fresh: ['我{w}來的！這裡都聞過了！'], days: ['我來{n}天了！每天都喜歡你！'],
    best: ['{o}是我最好的朋友！汪！', '{o}在！{o}在！'], miss: ['{o}什麼時候回來？我去門口等！'], gift: ['{w}送你的{g}，是我選的！'], photo: ['{w}我們一起拍照！再拍！'], taste: ['{w}第一次吃{f}！好好吃！'],
    bow: ['汪！天上有彩虹！'], rain: ['下雨了！地上會有水坑！'], after: ['昨天下雨！今天去踩水坑！'], sun: ['有太陽！出去玩出去玩！'], cloud: ['那朵雲好像骨頭！'], sunday: ['星期天！你今天會陪我嗎！'],
    mhof: ['冠軍是我的朋友！汪！'], mteam: ['我要跟{m}玩！汪！', '{m}的味道，我記住了！'], mown: ['每天都可以跟我比一場！汪！'], mquilt: ['被子有一格是拖鞋布！它自己掉的！'], mlost: ['左腳的拖鞋找到了！汪！', '拖鞋我藏在新的地方了！不是沙發縫！']},
  moodeng: {
    fest: ['今天{h}！！我最大！！', '{h}快樂！！大聲一點！！'], eve: ['明天{h}！！快點天亮！！'],
    trip0: ['我{w}從{p}回來了！！想我嗎！！', '{p}我去過了！！我踩過了！！'], tripm: ['{p}！！我還要再去！！', '上次去{p}！！我還沒玩夠！！'],
    tripo: ['我跟{o}去{p}！！一起去的！！'], trips: ['{s}！！{p}帶回來的！！不准拿！！'], stay: ['朋友家我也住過！！哼！！'],
    mile: ['滿{n}天！！快恭喜我！！'], fresh: ['我{w}來的！！現在這裡歸我！！'], days: ['我來{n}天了！！還是最可愛！！'],
    best: ['{o}是我的！！好朋友！！', '{o}！！跟我一起跳！！'], miss: ['{o}去哪了！！叫牠回來！！'], gift: ['{w}給你{g}！！你要珍惜！！'], photo: ['{w}拍照了！！我最可愛！！'], taste: ['{w}第一次吃{f}！！還要！！'],
    bow: ['彩虹！！我要咬一口！！'], rain: ['下雨！！是我的水！！'], after: ['昨天的雨呢！！還我！！'], sun: ['太陽好大！！快幫我噴水！！'], cloud: ['雲擋路！！走開！！'], sunday: ['星期天！！陪我一整天！！'],
    mhof: ['冠軍！！再來跟我比！！'], mteam: ['{m}跳得有我高嗎！！'], mown: ['我碰到天花板了！！真的！！', '我跳得最高！！你有看到！！'], mquilt: ['被子那一格是我的！！不准坐！！'], mlost: ['塞子找到了！！水都不會跑掉了！！', '我只拔一下！！看完就塞回去！！']},
  nyanko: {
    fest: ['今天{h}，點心要加倍。', '哼，{h}快樂。只說一次。'], eve: ['明天{h}。點心先準備好。'],
    trip0: ['本大爺{w}從{p}回來，累死了。', '{p}也不過如此。勉強及格。'], tripm: ['{p}啊，再去一次也不是不行。', '去{p}那次，本大爺記得。'],
    tripo: ['跟{o}去{p}，是本大爺陪牠。'], trips: ['{s}是{p}帶回來的，別亂碰。'], stay: ['朋友家住過了，還是這裡順眼。'],
    mile: ['滿{n}天了。該有點心吧。'], fresh: ['本大爺{w}才來，好好招待。'], days: ['來{n}天了，本大爺還沒膩。'],
    best: ['{o}還算可以。就牠可以。', '哼，{o}是本大爺罩的。'], miss: ['{o}還沒回來。我才沒在等。'], gift: ['{w}給你的{g}，不准說謝謝。'], photo: ['{w}那張照片，准你留著。'], taste: ['{w}第一次吃{f}。再來一份。'],
    bow: ['彩虹而已。……再看一下。'], rain: ['下雨。今天巡邏取消。'], after: ['雨停了，巡邏照舊。真麻煩。'], sun: ['曬太陽的位置，歸我。'], cloud: ['雲好厚，適合睡午覺。'], sunday: ['星期天，點心時間不能少。'],
    mhof: ['三百二十一階。腿還記得。'], mteam: ['{m}還可以。本大爺看好的。'], mown: ['點心櫃的事，結案了。別再提。', '一天一個，小的。說好的。'], mquilt: ['被子縫得最整齊的那格，是誰的。'], mlost: ['點心櫃不鎖了。是懶得鎖。', '誰又放了一顆饅頭進去。真是的。'], mboba: ['喝奶茶之前，先看一下杯底。', '珍珠不要會動的。本大爺說過了。']},
  dino: {
    fest: ['嘿嘿，今天是{h}，可以嚇人。', '{h}快樂！嚇到了嗎？'], eve: ['明天{h}，我有一個計畫。'],
    trip0: ['嘿嘿，我{w}從{p}回來的。', '{p}我去過了，換你去了。'], tripm: ['去{p}那次，想到還會偷笑。', '下次去{p}，我要躲起來。'],
    tripo: ['我跟{o}去過{p}，嘿嘿。'], trips: ['{s}是{p}帶的，真的不是偷的。'], stay: ['去朋友家住，我很乖。真的。'],
    mile: ['嘿嘿，我來滿{n}天了。'], fresh: ['我{w}來的，還沒開始嚇人。'], days: ['來{n}天了，都沒被趕走。'],
    best: ['{o}是我的同伴，嘿嘿。', '秘密只跟{o}說。'], miss: ['{o}不在，沒人可以嚇了。'], gift: ['{w}給你的{g}，真的不是偷的。'], photo: ['{w}拍的照片，我有份。'], taste: ['{w}第一次吃{f}，嘿嘿，還要。'],
    bow: ['彩虹耶，尾巴藏在哪裡。'], rain: ['下雨聲好大，剛好躲起來。'], after: ['昨天下過雨，外面有水坑。'], sun: ['有太陽，影子比我大隻。'], cloud: ['那朵雲像一隻龍，是我。'], sunday: ['星期天，玩一整天可以吧。'],
    mhof: ['你們打贏我了！我好開心！', '我又在想新的計畫了！'], mteam: ['{m}好可愛！牠喜歡我嗎！'], mown: ['七片葉子你都找到了！好會找！', '下次換你躲！我數到二十！'], mquilt: ['被子有一格是真的葉子喔！我的！'], mlost: ['最漂亮的那片葉子，是你的喔！', '沙發縫下面有人耶！我有跟她吼！']},
  snoopy: {
    fest: ['今天是{h}，值得寫一章。', '{h}快樂，送給我的讀者。'], eve: ['明天是{h}，今晚先埋伏筆。'],
    trip0: ['王牌飛行員{w}從{p}返航。', '{p}之旅，準備寫成書。'], tripm: ['下一本書，就從{p}開始寫。', '想起{p}，靈感又來了。'],
    tripo: ['我和{o}去過{p}，一場好戲。'], trips: ['{s}來自{p}，這是證物。'], stay: ['在朋友家住過，那是另一章。'],
    mile: ['滿{n}天，故事還沒寫完。'], fresh: ['主角{w}登場，就是我。'], days: ['來到這裡{n}天，書變厚了。'],
    best: ['{o}是我書裡的重要角色。', '好故事需要{o}這種朋友。'], miss: ['{o}還在外面，先替牠留一頁。'], gift: ['{w}的{g}，是作者的謝禮。'], photo: ['{w}的照片，可以當封面。'], taste: ['{w}第一次吃{f}，寫進書裡。'],
    bow: ['彩虹出現了，正好當結局。'], rain: ['雨下著，主角望向窗外。'], after: ['雨停的隔天，故事繼續。'], sun: ['天氣晴，適合起飛。'], cloud: ['雲層偏厚，請綁好安全帶。'], sunday: ['星期天，作家照樣要午睡。'],
    mhof: ['冠軍的故事，寫到第三章了。'], mteam: ['好故事裡，都有一隻{m}。'], mown: ['浴缸號的日記，我又翻了一遍。', '那本書的最後一頁，有你的名字。'], mquilt: ['被子那一格，是我的飛行圍巾。'], mlost: ['第二行，作家正在想。', '有人在等第二行。不能睡。']},
  piggy: {
    fest: ['今天{h}，花錢要有計畫。', '{h}快樂，祝福不用錢。'], eve: ['明天{h}，該準備的準備一下。'],
    trip0: ['我{w}從{p}回來，問我就對了。', '{p}我去過，有問題問我。'], tripm: ['說到{p}，我可是去過的。', '去{p}那趟，我覺得值得。'],
    tripo: ['跟{o}去{p}，有伴比較划算。'], trips: ['{s}是{p}帶的，不賣喔。'], stay: ['住朋友家，省了房錢。'],
    mile: ['滿{n}天了，我都有在算。'], fresh: ['我{w}來的，帳本準備好了。'], days: ['我來{n}天了，算是老店員。'],
    best: ['{o}借錢，我可以考慮。', '我跟{o}的交情，無價。'], miss: ['{o}還沒回來，家裡少一個人手。'], gift: ['{w}給你的{g}，省著點用。'], photo: ['{w}的照片，收好會增值。'], taste: ['{w}第一次吃{f}，值得。'],
    bow: ['彩虹免費，多看兩眼。'], rain: ['下雨了，我早就說了吧。'], after: ['昨天的雨停了，我就知道。'], sun: ['出太陽，今天不用開燈。'], cloud: ['雲這麼多，我會多看幾眼。'], sunday: ['星期天，店長也要休息。'],
    mhof: ['冠軍有獎金嗎？可以存我這裡。'], mteam: ['{m}一天吃多少，我幫你算過。'], mown: ['你放我這的{n}顆，一顆沒少。', '{n}顆鈕扣。我每天都有數。'], mquilt: ['被子上那顆鈕扣，不用還了啦。'], mlost: ['第一塊錢找到了。數目對了。', '沙發縫這個洞，我早就說過了。']},
  platy: {
    fest: ['今天是{h}嗎？我有趕上。', '{h}快樂。我練習過才說的。'], eve: ['明天是{h}，我先記起來。'],
    trip0: ['我{w}從{p}回來的，你有發現嗎？', '{p}我去過了，你去過嗎？'], tripm: ['我偶爾會想到{p}。', '{p}……下次可以一起去嗎？'],
    tripo: ['我跟{o}一起去了{p}。'], trips: ['{s}是從{p}帶回來的，給你看。'], stay: ['去朋友家住過，有一點緊張。'],
    mile: ['滿{n}天了，我有偷偷數。'], fresh: ['我是{w}來的，請多指教。'], days: ['來{n}天了，比較不害羞了。'],
    best: ['{o}在的時候，我比較敢說話。', '{o}是我的好朋友，對吧？'], miss: ['{o}還沒回來，水先不要放掉。'], gift: ['{w}給你的{g}，你還喜歡嗎？'], photo: ['{w}一起拍了照，我有點害羞。'], taste: ['{w}第一次吃{f}，我慢慢吃完了。'],
    bow: ['咦，天上那個是彩虹嗎？'], rain: ['下雨了，外面也變成水裡了。'], after: ['昨天的雨，今天不見了。'], sun: ['今天好亮，我瞇著眼睛看。'], cloud: ['雲慢慢的，跟我一樣。'], sunday: ['星期天嗎？那可以泡久一點。'],
    mhof: ['你們是冠軍。我有偷偷拍手。'], mteam: ['{m}今天也有來嗎？'], mown: ['我漂走過三次，都有人來找我。', '這邊的水，不會漂走對吧？'], mquilt: ['被子上的泡泡，是我畫的。'], mlost: ['卡片，這次有寫名字。', '我用手拿給你了。……有一點害羞。']},
};
let ctxMem = {};   // {娃娃: {t: {話題: 上次說的時間}, r: [最近說過的句子]}}
try { ctxMem = ctxObj(JSON.parse(localStorage.getItem(CTX_KEY) || '{}')); } catch (e) {}
const ctxSaid = {};   // 話題 → 上次有誰說（這次開著的時候）
// 現在可以說的話題：[話題, 要填的字]
function ctxCan(d){
  const L = CTX_LINES[d], now = Date.now(), t = ctxObj(ctxObj(ctxMem[d]).t); if (!L || !S.album) return [];
  return Object.keys(CTX).filter(k => L[k]).filter(k => { const a = now - (t[k] || 0), b = now - (ctxSaid[k] || 0); return !(a >= 0 && a < CTX[k].h * 36e5) && !(b >= 0 && b < CTX_GAP); })
    .map(k => { try { return [k, CTX[k].f(d)]; } catch (e) { return [k, null]; } }).filter(x => x[1]);
}
// 挑一句；沒有可以說的回 ''
function ctxLine(d){
  const can = ctxCan(d); if (!can.length) return '';
  let r = Math.random() * can.reduce((n, [k]) => n + CTX[k].w, 0), hit = can[0];
  for (const c of can){ r -= CTX[c[0]].w; if (r <= 0){ hit = c; break; } }
  const [k, v] = hit, m = ctxObj(ctxMem[d]), old = ctxArr(m.r), L = CTX_LINES[d][k], fresh = L.filter(s => !old.includes(s)), P = fresh.length ? fresh : L, s = P[Math.floor(Math.random() * P.length)];
  ctxMem[d] = {t: Object.assign(ctxObj(m.t), {[k]: Date.now()}), r: [...old.filter(x => x !== s), s].slice(-CTX_KEEP)};
  ctxSaid[k] = Date.now();
  try { localStorage.setItem(CTX_KEY, JSON.stringify(ctxMem)); } catch (e) {}
  return s.replace(/\{(\w)\}/g, (x, c) => (v[c] === undefined ? x : v[c]));
}
if (typeof roamLine === 'function'){
  const prev = roamLine;
  roamLine = function(id, avoid, it){
    if (!VISIT && !(it && it.guest) && Math.random() < CTX_P) try { const s = ctxLine(id); if (s) return s; } catch (e) { console.info('[ctx]', e); }
    return prev.apply(this, arguments);
  };
}
