/* 家具組合的生活小事（FUR-03，2026-12-03）
   同一間擺齊一組家具，那天「今天的小事」會多一件那一組的故事（js/main.js 的小事清單，做法跟其他小事一樣：點了做、給幣、記進相簿的回憶）。
   - 用現有的家具，五組（企劃的候選）：下午茶、露營、太空、電影之夜、做晚餐。
   - 不扣家具、不用每天一直做：還沒發現過的那組，湊齊後當天一定出現一次；發現過的，之後大約三天出現一次（照日期算，同一天不管開幾次都一樣）。
     一天最多多一件組合小事。做完照舊收進那幾隻娃娃相簿的「回憶」；家具收藏那一頁最下面列出發現了哪幾組、還差哪幾件。
   - 每一天看一次（S.day.cb 記今天看過了）：小窩開著每 30 秒看一次，打開時看一次；那時候有湊齊的組合才算看過，所以白天才擺齊也來得及。
   - 娃娃要有、在家（跟其他小事一樣，出門的回來再做）。 */
const COMBOS = [
  {id: 'cb-tea', f: ['puddingtable', 'cakecab', 'donutseat'], d: ['piggy', 'nyanko'], name: '下午茶會',
    t: '布丁桌擺好了，蛋糕櫃也打開了。火腿和貓咪老師說要開下午茶會。', end: '大家坐在甜甜圈坐墊上分蛋糕，火腿把最大塊的留給自己。'},
  {id: 'cb-camp', f: ['campfire', 'minitent', 'picnicmat'], d: ['dog', 'dino'], name: '一起露營',
    t: '營火燈亮著，皮蛋把野餐墊拖到小帳篷前面，說今晚要露營。', end: '陪牠們在帳篷前坐到很晚。龍龍講的鬼故事一點都不可怕。'},
  {id: 'cb-space', f: ['rocketbed', 'telescope', 'planetlamp'], d: ['snoopy'], name: '太空探險夢',
    t: '史努比躺上火箭床，說倒數十秒就要出發去星球燈那顆星。', end: '倒數完，史努比從望遠鏡看了一圈，說今天不適合降落，明天再去。'},
  {id: 'cb-movie', f: ['sofa', 'tv', 'table'], d: ['sloth', 'egg'], name: '全家電影之夜',
    t: '沙發、電視、茶几都在，薯餅說今晚是電影之夜。', end: '電影放到一半，薯餅和蛋黃哥都睡著了。'},
  {id: 'cb-dinner', f: ['fridge', 'stove', 'dinetable'], d: ['piggy', 'egg'], name: '一起做晚餐',
    t: '冰箱、爐台、餐桌都齊了，火腿說今天大家一起做晚餐。', end: '晚餐做好了。蛋黃哥負責躺在盤子上當裝飾。'},
  // 咖啡館系列（FUR-06，2026-12-18，js/cafe.js）：企劃的「冰箱＋咖啡機＋小吧台：早上的咖啡」。薯餅、史努比最喜歡街上的咖啡店（js/street.js 的 STW_FAV）
  {id: 'cb-coffee', f: ['fridge', 'espresso', 'cafebar'], d: ['sloth', 'snoopy'], name: '早上的咖啡',
    t: '咖啡機熱好了，冰箱裡還有牛奶。史努比說今天早上要在小吧台喝咖啡。', end: '史努比在奶泡上畫了自己的臉。薯餅那杯喝到一半，就趴在吧台上睡著了。'},
  // 1224 多四組（使用者：「新增下午茶、深夜讀書會、室內露營、音樂會、生日派對、一起做蛋糕、流星觀測等情境」；下午茶、露營、電影上面已經有了）
  {id: 'cb-read', f: ['tallshelf', 'readlamp', 'readchair'], d: ['snoopy', 'nyanko'], name: '深夜讀書會',
    t: '高書架、讀書燈、讀書椅都在。史努比說今晚開讀書會，貓咪老師說牠只是路過。', end: '史努比唸了自己寫的第一章。貓咪老師聽到一半睡著了，說那是在閉著眼睛品味。'},
  {id: 'cb-star', f: ['telescope', 'lounger', 'starlight'], d: ['nyanko', 'sloth'], name: '流星觀測',
    t: '望遠鏡架好了，看星星躺椅也搬出來了。貓咪老師說今晚的星星值得看一下。', end: '流星劃過去的時候，薯餅的願望才許到一半。貓咪老師說牠沒有許願，可是嘴巴動了一下。'},
  {id: 'cb-rain', f: ['umbrellalamp', 'dropchime', 'puddlecushion'], d: ['platy', 'egg'], name: '聽雨的下午',
    t: '雨傘燈亮著，雨滴風鈴叮叮響。鴨比說這種時候最適合坐在小水坑坐墊上聽雨。', end: '鴨比數雨滴數到一百多。蛋黃哥在旁邊聽著聽著就不動了，跟平常一樣。'},
  {id: 'cb-cake', f: ['stove', 'cakecab', 'puddingtable'], d: ['sloth', 'moodeng'], name: '一起做蛋糕',
    t: '爐台熱了，蛋糕櫃空著一格。薯餅說今天來做蛋糕，彈跳豬說牠負責攪拌。', end: '蛋糕做好了，上面有一個腳印。彈跳豬說那是特別的裝飾。'},
].filter(c => c.f.every(id => FURN[id]) && c.d.every(d => DOLLS.includes(d)));
COMBOS.forEach(c => EVENTS.push({id: c.id, d: c.d, when: 'combo', t: c.t, end: c.end}));
// 這一組擺齊在哪一間（沒有回 null）
const comboWhere = c => RIDS.find(r => home[r] && Array.isArray(home[r].items) && c.f.every(id => furnIn(r, id).length)) || null;
const comboSeen = c => !!(S.album && S.album.cards && S.album.cards[c.id]);
function comboCheck(){
  if (VISIT || !S.day || S.day.date !== todayStr() || S.day.cb) return false;
  const ready = COMBOS.filter(c => comboWhere(c) && c.d.every(d => DOLL_N[d]));
  if (!ready.length) return false;
  S.day.cb = 1;
  const h = hashStr('cb' + S.day.date) ^ (S.seed || 0), fresh = ready.filter(c => !comboSeen(c));
  const pick = fresh.length ? fresh[Math.abs(h) % fresh.length] : (Math.abs(h) % 3 === 0 ? ready[Math.abs(h >> 3) % ready.length] : null);
  if (pick && !S.day.ids.includes(pick.id)){
    S.day.ids.push(pick.id);
    toast(`湊齊了！今天的小事多一件：${pick.name}`);   // 一句話要短，手機上放得下
  }
  save();
  if (typeof renderEvBadge === 'function') renderEvBadge();
  if (typeof markDolls === 'function') markDolls();
  return !!pick;
}
setInterval(comboCheck, 30000);
setTimeout(comboCheck, 2500);
// 家具收藏那一頁最下面（js/furnbook.js）：發現了幾組，每一組要哪幾件、有沒有發現
function comboSec(){
  if (!COMBOS.length) return '';
  const n = COMBOS.filter(comboSeen).length;
  return `<div class="al-sec">家具組合的小故事<small>${n} / ${COMBOS.length}</small></div><ul class="cb-l">${COMBOS.map(c => {
    const seen = comboSeen(c), at = seen ? S.album.cards[c.id] : '';
    return `<li class="${seen ? 'on' : ''}"><b>${seen ? c.name : '還沒發現'}</b><span class="cb-f">${c.f.map(id => `<span class="tile ${FURN_OWN[id] ? '' : 'lock'}">${furnSVG(id)}</span>`).join('')}</span>
      <small>${seen ? `${c.end}${/^\d{4}-/.test(at) ? `（${md(at)}）` : ''}` : `把${c.f.map(furnName).join('、')}擺在同一間，${c.d.map(d => DOLL_NAME[d]).join('和')}在家的時候試試看。`}</small></li>`;
  }).join('')}</ul>`;
}
