/* 夢獸：資料（屬性、性格、特性、招式、道具）。全部掛在 MON 底下，node 也能載（tools/mon/*.cjs）。
   企劃：docs/夢獸企劃_1227.md */
(function(M){
'use strict';

/* ---------- 18 屬性 ---------- */
M.TYPES = {
  no:{n:'一般',c:'#a9a294',d:'#7d7768'}, fi:{n:'火',c:'#f2804a',d:'#c4521f'}, wa:{n:'水',c:'#5b9bee',d:'#2f6cc0'},
  gr:{n:'草',c:'#74bd5a',d:'#478a30'}, el:{n:'電',c:'#f3c63a',d:'#b98c0c'}, ic:{n:'冰',c:'#7fd0d8',d:'#3f98a3'},
  fg:{n:'格鬥',c:'#d2604f',d:'#9d3528'}, po:{n:'毒',c:'#ab6ac4',d:'#7a3d95'}, gd:{n:'地面',c:'#d1a25c',d:'#97702c'},
  fl:{n:'飛行',c:'#93a9ef',d:'#5c74c4'}, ps:{n:'超能力',c:'#f27ba0',d:'#c04772'}, bu:{n:'蟲',c:'#a7b83a',d:'#76850f'},
  ro:{n:'岩石',c:'#bba66d',d:'#87743b'}, gh:{n:'幽靈',c:'#7a68b8',d:'#4e3d8a'}, dr:{n:'龍',c:'#6d72e2',d:'#4146ab'},
  da:{n:'惡',c:'#6d5c68',d:'#443640'}, st:{n:'鋼',c:'#92a3b8',d:'#5f7187'}, fa:{n:'妖精',c:'#ee9bd0',d:'#bf5f9c'},
};
M.TYPE_IDS = Object.keys(M.TYPES);
// 打別人：[兩倍, 一半, 沒有效果]
const CH = {
  no:['','ro st','gh'], fi:['gr ic bu st','fi wa ro dr',''], wa:['fi gd ro','wa gr dr',''],
  gr:['wa gd ro','fi gr po fl bu dr st',''], el:['wa fl','gr el dr','gd'], ic:['gr gd fl dr','fi wa ic st',''],
  fg:['no ic ro da st','po fl ps bu fa','gh'], po:['gr fa','po gd ro gh','st'], gd:['fi el po ro st','gr bu','fl'],
  fl:['gr fg bu','el ro st',''], ps:['fg po','ps st','da'], bu:['gr ps da','fi fg po fl gh st fa',''],
  ro:['fi ic fl bu','fg gd st',''], gh:['ps gh','da','no'], dr:['dr','st','fa'],
  da:['ps gh','fg da fa',''], st:['ic ro fa','fi wa el st',''], fa:['fg dr da','fi po st',''],
};
M.CHART = {};
for (const a of M.TYPE_IDS){
  const r = M.CHART[a] = {}; for (const d of M.TYPE_IDS) r[d] = 1;
  CH[a][0].split(' ').forEach(d => d && (r[d] = 2)); CH[a][1].split(' ').forEach(d => d && (r[d] = .5)); CH[a][2].split(' ').forEach(d => d && (r[d] = 0));
}
M.eff = (t, types) => types.reduce((k, d) => k * (M.CHART[t] ? M.CHART[t][d] : 1), 1);

/* ---------- 能力 ---------- */
M.STATS = ['hp','atk','def','spa','spd','spe'];
M.STAT_N = {hp:'體力', atk:'攻擊', def:'防禦', spa:'特攻', spd:'特防', spe:'速度', acc:'命中率', eva:'閃避率'};

/* ---------- 性格 25 種（升一成、降一成） ---------- */
M.NATURES = [
  ['認真','',''],['怕寂寞','atk','def'],['愛逞強','atk','spe'],['固執','atk','spa'],['頑皮','atk','spd'],
  ['大膽','def','atk'],['老實','',''],['慢吞吞','def','spe'],['淘氣','def','spa'],['樂天','def','spd'],
  ['膽小','spe','atk'],['急性子','spe','def'],['坦率','',''],['爽朗','spe','spa'],['天真','spe','spd'],
  ['內斂','spa','atk'],['溫吞','spa','def'],['冷靜','spa','spe'],['害羞','',''],['粗心','spa','spd'],
  ['溫和','spd','atk'],['溫順','spd','def'],['自大','spd','spe'],['慎重','spd','spa'],['浮躁','',''],
].map(([n, up, dn]) => ({n, up, dn}));

/* ---------- 特性 ---------- */
M.ABIL = {
  grow:['深根','體力剩三分之一以下時，草屬性的招式變強。'],
  blaze:['火氣大','體力剩三分之一以下時，火屬性的招式變強。'],
  torrent:['大水湧','體力剩三分之一以下時，水屬性的招式變強。'],
  swarm:['蟲蟲拚命','體力剩三分之一以下時，蟲屬性的招式變強。'],
  scare:['兇巴巴','上場的時候，讓對手的攻擊降低。'],
  static:['毛有靜電','碰到牠的對手有時候會麻痺。'],
  hotbody:['熱呼呼','碰到牠的對手有時候會燙傷。'],
  stinky:['臭臭的','碰到牠的對手有時候會中毒。'],
  spore:['掉粉粉','碰到牠的對手有時候會中毒、麻痺或睡著。'],
  float:['飄在空中','地面屬性的招式打不到牠。'],
  sponge:['海綿','被水屬性打到不會痛，還會回體力。'],
  battery:['蓄電池','被電屬性打到不會痛，還會回體力。'],
  oven:['耐熱','被火屬性打到不會痛，自己的火屬性還會變強。'],
  veggie:['吃草長大','被草屬性打到不會痛，還會提升攻擊。'],
  guts:['越挫越勇','有異常狀態時，攻擊會提高。'],
  sturdy:['很耐摔','體力全滿時，不會一下就被打倒。'],
  fluffy:['毛很厚','火和冰屬性的傷害只剩一半。'],
  tricky:['小技巧','威力 60 以下的招式變強。'],
  expert:['專精','跟自己同屬性的招式變得更強。'],
  faster:['越跑越快','每一回合結束，速度都會提高。'],
  swim:['雨天快跑','下雨時速度變兩倍。'],
  sunrun:['愛曬太陽','大太陽時速度變兩倍。'],
  sandrun:['沙裡鑽','沙塵暴時速度變兩倍，也不會被沙子打痛。'],
  slush:['雪地溜溜','下雪時速度變兩倍。'],
  callsnow:['帶雪來','上場時會開始下雪。'],
  callrain:['帶雨來','上場時會開始下雨。'],
  callsun:['帶太陽來','上場時會出大太陽。'],
  callsand:['帶沙來','上場時會颳起沙塵暴。'],
  nosleep:['睡不著','不會睡著。'],
  focused:['很專心','不會畏縮。'],
  mypace:['慢慢來','不會混亂。'],
  limber:['軟軟的','不會麻痺。'],
  iron:['鐵胃','不會中毒。'],
  wet:['濕答答','不會燙傷。'],
  goodeye:['眼睛很利','命中率不會被降低。'],
  shiny:['滑溜溜','能力不會被對手降低。'],
  curein:['睡一下就好','換下場時，異常狀態會好。'],
  sneakrest:['偷偷休息','換下場時，會回一點體力。'],
  shed:['脫皮','異常狀態有時候會自己好。'],
  press:['壓迫感','讓對手的招式用得更快。'],
  softscale:['軟綿綿鱗片','體力全滿時，受到的傷害只剩一半。'],
  winner:['越打越旺','打倒對手，攻擊就會提高。'],
  lucky:['好運氣','招式的附加效果更容易出現。'],
  eyes:['複眼','招式的命中率提高。'],
  pickup:['撿東西','對戰完有時候會撿到道具。'],
  runaway:['溜很快','遇到野生夢獸一定逃得掉。'],
  icebody:['雪天舒服','下雪時每回合回一點體力。'],
  rainbody:['雨天舒服','下雨時每回合回一點體力。'],
  thick:['厚殼','效果絕佳的招式傷害變小。'],
  fist:['鐵拳頭','拳頭類的招式變強。'],
  jaw:['大嘴巴','咬咬類的招式變強。'],
  baddream:['惡夢纏身','睡著的對手每回合會扣體力。'],
  mirror:['有樣學樣','自己中毒、麻痺、燙傷時，對手也會一樣。'],
  prank:['愛惡作劇','變化招式會比較快出手。'],
  dull:['呆呆的','不在意對手的能力變化。'],
  luck2:['超幸運','招式容易打中要害。'],
  noguard:['蟲蟲外衣','不會受到招式的附加效果。'],
};

/* ---------- 招式 ----------
   類：p 物理、s 特殊、x 變化。命中 0＝一定會中。
   效果（空格分開）：
     c 碰得到 snd 聲音 pun 拳頭 bit 咬 pow 粉 bal 球
     pri+1 先後；crit+1 容易要害；brn/psn/tox/par/slp/frz/cnf/fln + 機率
     foe.def-1@10 對手能力（@ 機率，不寫＝一定）；self.atk+1
     drain50 recoil33 heal50 hit2-5 charge:sun recharge bind wx:sun side:reflect haz:spikes
     fix:level vp:lowhp … 其他特別的照字面（battle.js 裡有） */
M.MOVES = {};
function P(t, rows){
  for (const r of rows.trim().split('\n')){
    const [id, n, k, pw, ac, pp, fx, an, ds] = r.trim().split('|').map(s => s.trim());
    const m = M.MOVES[id] = {id, n, t, k, pw: +pw || 0, ac: +ac || 0, pp: +pp, ds, an, pri: 0, fl: {}, st: [], ch: []};
    for (const w of fx.split(/\s+/)){
      let q;
      if (!w) continue;
      if (/^(c|snd|pun|bit|pow|bal)$/.test(w)) m.fl[w] = 1;
      else if (q = w.match(/^pri([+-]\d)$/)) m.pri = +q[1];
      else if (q = w.match(/^crit\+(\d)$/)) m.crit = +q[1];
      else if (q = w.match(/^(brn|psn|tox|par|slp|frz|cnf|fln)(\d+)$/)) m.st.push([q[1], +q[2]]);
      else if (q = w.match(/^(foe|self)\.(\w+)([+-]\d)(?:@(\d+))?$/)) m.ch.push([q[1], q[2], +q[3], +(q[4] || 100)]);
      else if (q = w.match(/^(drain|recoil|heal)(\d+)$/)) m[q[1]] = +q[2];
      else if (q = w.match(/^hit(\d)(?:-(\d))?$/)) m.hits = [+q[1], +(q[2] || q[1])];
      else if (q = w.match(/^(charge|wx|side|haz|fix|vp):(\w+)$/)) m[q[1]] = q[2];
      else m.sp = m.sp ? m.sp + ' ' + w : w;
    }
  }
}
P('no', `
tackle|枕頭撞|p|40|100|35|c|hit|整個身體撞過去，軟軟的，但是會痛。
scratch|抓抓|p|40|100|35|c|claw|用爪子抓一下。
quick|搶先撞|p|40|100|30|c pri+1|dash|用很快的速度先撞過去。
slaps|連環拍拍|p|18|90|20|c hit2-5|multi|連續拍 2 到 5 下。
cut|剪一刀|p|55|100|30|c|slash|喀擦一聲剪下去。
headbutt|用頭頂|p|70|100|15|c fln30|hit|低頭撞過去，有時候會讓對手畏縮。
slam|翻身壓|p|85|100|15|c par30|slam|翻個身整隻壓上去，有時候會讓對手麻痺。
rush|全力衝撞|p|120|100|10|c recoil33|rush|用盡力氣撞過去，自己也會痛。
facade|硬撐|p|70|100|20|c vp:status|hit|自己有異常狀態時，威力變兩倍。
gentle|手下留情|p|40|100|30|c keep1|slash|很溫柔地打，一定會留 1 點體力給對手。
flail|掙扎拍打|p|0|100|15|c vp:lowhp|multi|自己的體力越少，威力越大。
friend|好朋友撞|p|0|100|20|c vp:friend|hit|跟訓練家越要好，威力越大。
wrap|纏緊緊|p|15|90|20|c bind|wrap|把對手纏住，好幾回合都會扣體力。
fang|門牙咬|p|0|90|10|c bit fix:half|bite|用大門牙咬下去，對手的體力直接少一半。
hyper|起床氣光束|s|150|90|5|recharge|hyper|把起床氣全部噴出去，下一回合要休息。
voice|大聲唱|s|90|100|10|snd|note|用很大的聲音唱歌攻擊。
swift|星星雨|s|60|0|20||stars|灑出一片星星，一定會打中。
growl|撒嬌叫|x|0|100|40|foe.atk-1 snd|note|可愛地叫一聲，對手會不忍心，攻擊降低。
leer|瞪一眼|x|0|100|30|foe.def-1|eye|用力瞪一眼，對手的防禦降低。
screech|刮黑板|x|0|85|30|foe.def-2 snd|note|很刺耳的聲音，對手的防禦大幅降低。
swords|磨爪舞|x|0|0|20|self.atk+2|buff|一邊跳舞一邊磨爪子，攻擊大幅提高。
harden|縮成一團|x|0|0|30|self.def+1|buff|縮起來，防禦提高。
focus|集中精神|x|0|0|30|focus|focus|深呼吸一下，接下來容易打中要害。
sing|搖籃曲|x|0|55|15|slp100 snd|note|唱搖籃曲，讓對手睡著。
yawn|打哈欠|x|0|0|10|yawn|zzz|打一個大哈欠，下一回合對手會睡著。
recover|深呼吸|x|0|0|10|heal50|heal|慢慢吸一口氣，回一半的體力。
protect|躲進被窩|x|0|0|10|pri+4 protect|shield|躲進被窩裡，這回合打不到。連續用容易失敗。
sub|枕頭替身|x|0|0|10|sub|sub|用四分之一的體力做一個枕頭，代替自己被打。
roar|大吼一聲|x|0|0|20|pri-6 roar snd|note|把對手吼回去，換別隻上場。野生的會被嚇跑。
encore|再來一次|x|0|100|5|encore|clap|拍手叫好，對手三回合只能一直用同一招。
bell|起床鈴|x|0|0|5|bell snd|bell|清脆的鈴聲，全隊的異常狀態都會好。
wish|許個願|x|0|0|10|wish|star1|對星星許願，下一回合結束時回一半的體力。
splash|躺平|x|0|0|40|splash|flop|躺著不動，什麼事都沒有發生。
`);
P('fi', `
ember|小火星|s|40|100|25|brn10|embers|噴出小小的火星，有時候會燙傷。
fcharge|熱身跑|p|50|100|20|c self.spe+1@100|flamedash|身體熱起來衝過去，速度提高。
flwheel|火輪滾|p|60|100|25|c brn10 thaw|wheel|捲成一圈火輪滾過去，有時候會燙傷。
fpunch|暖暖拳|p|75|100|15|c pun brn10|firepunch|燒得暖暖的拳頭，有時候會燙傷。
flame|暖爐噴火|s|90|100|15|brn10|flame|噴出一大道火，有時候會燙傷。
bonfire|大營火|s|110|85|5|brn10|bonfire|把對手圍在大營火裡，有時候會燙傷。
flare|燃燒衝撞|p|120|100|15|c recoil33 brn10|flamedash|全身著火撞過去，有時候會燙傷對手。自己也會痛。
overheat|燒過頭|s|130|90|5|self.spa-2@100|bonfire|一口氣全部燒完，用完特攻會大幅降低。
fspin|火圈圈|s|35|85|15|bind|ringfire|用火圈把對手圍住，好幾回合都會扣體力。
wisp|鬼火|x|0|85|15|brn100|wisp|飄出藍藍的火，讓對手燙傷。
sunny|出大太陽|x|0|0|5|wx:sun|sun|五回合大太陽，火屬性變強、水屬性變弱。
daybreak|天亮啼|s|100|100|10|brn20 snd|dawn|一聲啼叫，日出的光照下來，有時候會燙傷。
`);
P('wa', `
wgun|水槍|s|40|100|25||spray|用力噴水。
bubble|吐泡泡|s|40|100|30|foe.spe-1@10|bubble|吐出很多泡泡，有時候會降低速度。
ajet|水花衝|p|40|100|20|c pri+1|waterdash|包著水花，很快地先撞過去。
wpulse|水波|s|60|100|20|cnf20|pulse|一圈一圈的水波，有時候會讓對手混亂。
scald|燙洗澡水|s|80|100|15|brn30 thaw|steam|剛燒好的洗澡水潑過去，容易燙傷。
fall|瀑布衝|p|80|100|15|c fln20|waterdash|像瀑布一樣衝過去，有時候會讓對手畏縮。
surf|大浪|s|90|100|15||wave|叫來一道大浪。
hydro|水龍頭全開|s|110|80|5||hydro|水龍頭開到最大。
hammer|大鉗敲|p|100|90|10|c crit+1|hammer|用大鉗子敲下去，容易打中要害。
rain|下大雨|x|0|0|5|wx:rain|raincall|五回合下大雨，水屬性變強、火屬性變弱。
aqua|泡個澡|x|0|0|20|aqua|aqua|泡在水裡，每回合回一點體力。
`);
P('el', `
shock|靜電|s|40|100|30|par10|bolt1|啪的一下，有時候會麻痺。
spark|電光撞|p|65|100|20|c par30|elecdash|帶著電撞過去，容易麻痺。
tpunch|電電拳|p|75|100|15|c pun par10|elecpunch|帶電的拳頭，有時候會麻痺。
volt|跳電|s|70|100|20|uturn|elecball|放完電就跳回來，換別隻上場。
bolt|插座放電|s|90|100|15|par10|bolt|放出很強的電，有時候會麻痺。
wild|滿電衝撞|p|90|100|15|c recoil25|elecdash|充飽電撞過去，自己也會痛一點。
thunder|打大雷|s|110|70|10|par30 rainacc|thunder|叫一道雷劈下來，容易麻痺。下雨時一定會中。
twave|麻麻|x|0|90|20|par100|bolt1|弱弱的電，讓對手麻痺。
charge|充電|x|0|0|20|self.spd+1 charge2|charge|插上插頭充電，下一次電屬性的招式變兩倍，特防也提高。
`);
P('gr', `
absorb|吸一口|s|40|100|20|drain50|drain|吸走對手的體力，自己回一半。
vine|藤鞭|p|45|100|25|c|vine|用細細的藤蔓抽一下。
leaf|飛葉子|p|55|95|25|crit+1|leaf|丟出很利的葉子，容易打中要害。
seedb|松果彈|p|80|100|15|bal|seed|丟出一顆硬硬的大松果。
blade|葉刃|p|90|100|15|c crit+1|leafslash|用葉子做的刀砍過去，容易打中要害。
ener|綠光球|s|90|100|10|bal foe.spd-1@10|orb|丟出綠色的光球，有時候會降低特防。
giga|大口吸|s|75|100|10|drain50|drain|大口吸走體力，自己回一半。
solar|曬太陽光束|s|120|100|10|charge:sun|solar|先曬一回合太陽，再放出光束。大太陽時不用等。
wood|圓木撞|p|120|100|15|c recoil33|rush|抱著圓木撞過去，自己也會痛。
leech|種子寄生|x|0|90|10|leech|seedling|種下種子，每回合把對手的體力吸過來。
slpow|睡睡粉|x|0|75|15|slp100 pow|powder|灑出聞了會睡著的粉。
stpow|麻麻粉|x|0|75|30|par100 pow|powder|灑出聞了會麻痺的粉。
synth|曬太陽|x|0|0|5|weatherheal|heal|曬太陽回體力。大太陽時回比較多，其他天氣回比較少。
cotton|棉花護身|x|0|0|10|self.def+3|cottonup|用棉花把自己包起來，防禦提高很多。
`);
P('ic', `
pwd|冰粉|s|40|100|25|frz10|snowfall|吹出細細的冰粉，有時候會結冰。
shard|冰塊丟|p|40|100|30|pri+1|iceshard|很快地先丟一顆冰塊。
iwind|冷氣風|s|55|95|15|foe.spe-1@100|icewind|冷氣開到最強，對手的速度降低。
ipunch|冰冰拳|p|75|100|15|c pun frz10|icepunch|冰冰的拳頭，有時候會結冰。
icicle|冰柱掉落|p|85|90|10|fln30|icicle|大冰柱從上面掉下來，有時候會讓對手畏縮。
ibeam|冷凍光線|s|90|100|10|frz10|icebeam|冷得發亮的光線，有時候會結冰。
blizz|大風雪|s|110|70|5|frz10 snowacc|blizzard|很強的風雪，有時候會結冰。下雪時一定會中。
snow|下雪了|x|0|0|10|wx:snow|snowcall|五回合下雪，冰屬性的防禦會提高。
`);
P('fg', `
mach|快拳|p|40|100|30|c pun pri+1|punch|快到看不見的拳頭，會先出手。
karate|手刀|p|50|100|25|c crit+1|chop|側著手劈下去，容易打中要害。
sweep|掃腿|p|65|100|20|c foe.spe-1@100|kick|掃過對手的腳，速度降低。
brick|劈磚|p|75|100|15|c brick|chop|連牆都劈得開，會打掉棉被牆和窗簾牆。
dpunch|吸力拳|p|75|100|10|c pun drain50|punch|用拳頭吸走體力，自己回一半。
close|全力連打|p|120|100|5|c self.def-1@100 self.spd-1@100|rushpunch|完全不防守，用全力打，自己的防禦和特防會降低。
aura|氣功球|s|80|0|20|bal|orb|把力氣集中成一顆球，一定會打中。
focusb|專心氣功|s|120|70|5|bal foe.spd-1@10|bigorb|很專心才丟得出來的大氣功球。
bulk|練肌肉|x|0|0|20|self.atk+1 self.def+1|buff|用力！攻擊和防禦都提高。
counter|還你一拳|p|0|100|20|c pri-5 counter|counter|這回合被物理招式打了多少，就兩倍還回去。
`);
P('po', `
needle|別針刺|p|40|100|35|psn30|needle|用別針刺一下，容易中毒。
acid|酸酸水|s|40|100|30|foe.spd-1@10|sludge|潑出酸酸的水，有時候會降低特防。
sludge|臭襪子彈|s|65|100|20|bal psn30|sludge|丟出一團臭襪子，容易中毒。
venom|雪上加霜|s|65|100|10|vp:foepsn|sludge|對手中毒的話，威力變兩倍。
jab|毒戳|p|80|100|20|c psn30|needle|用沾了毒的尖端戳過去，容易中毒。
sbomb|臭襪爆彈|s|90|100|10|bal psn30|sludgebomb|累積一個月的臭襪子一次爆開，容易中毒。
toxic|過期牛奶|x|0|90|10|tox100|drip|讓對手中劇毒，每回合扣得越來越多。
ppow|毒粉|x|0|75|35|psn100 pow|powder|灑出聞了會中毒的粉。
melt|軟掉|x|0|0|20|self.def+2|buff|身體變得軟軟的，防禦大幅提高。
coil|盤起來|x|0|0|20|self.atk+1 self.def+1 self.acc+1|buff|把身體盤好，攻擊、防禦、命中率都提高。
`);
P('gd', `
sand|踢沙|x|0|100|15|foe.acc-1|sandkick|往臉上踢沙，對手的命中率降低。
muds|泥巴彈|s|55|95|15|foe.spe-1@100|mud|丟泥巴，對手的速度降低。
dozer|踩踩|p|60|100|20|foe.spe-1@100|quake|用力踩地板，對手的速度降低。
dig|挖地洞|p|80|100|10|c charge:dig|dig|第一回合鑽進地裡，第二回合冒出來攻擊。
earth|大地之力|s|90|100|10|foe.spd-1@10|eruption|讓地面從下面噴起來，有時候會降低特防。
quake|大地震|p|100|100|10||quake|整片地都在搖。
spikes|撒積木|x|0|0|20|haz:spikes|blocks|在對手腳邊撒滿積木，之後換上場的都會踩到。
`);
P('fl', `
peck|啄啄|p|35|100|35|c|peck|用尖尖的嘴啄一下。
gust|一陣風|s|40|100|35||wind|用翅膀搧出風。
wing|翅膀拍|p|60|100|35|c|wing|張開翅膀拍過去。
aerial|一閃而過|p|60|0|20|c|dash|飛得很快，一定會打中。
slash|風刃|s|75|95|15|fln30|airslash|把風變成刀，有時候會讓對手畏縮。
drill|鑽頭啄|p|80|100|20|c|peck|一邊旋轉一邊啄。
fly|飛高高|p|90|95|15|c charge:fly|fly|第一回合飛到天上，第二回合衝下來。
brave|全力俯衝|p|120|100|15|c recoil33|rush|收起翅膀直直衝下來，自己也會痛。
hurri|大颱風|s|110|70|10|cnf30 rainacc|tornado|把對手捲進颱風裡，有時候會混亂。下雨時一定會中。
roost|停下來休息|x|0|0|10|heal50|heal|停在地上休息，回一半的體力。
tailw|順風|x|0|0|15|side:tailwind|windup|四回合都是順風，我方的速度變兩倍。
`);
P('ps', `
confu|念力|s|50|100|25|cnf10|psy|用念力把對手抬起來，有時候會混亂。
psyb|夢話光線|s|65|100|20|cnf10|psybeam|聽不懂的夢話變成光線，有時候會混亂。
zen|念頭一撞|p|80|90|15|c fln20|hit|把念力集中在額頭撞過去，有時候會讓對手畏縮。
psych|夢境壓|s|90|100|10|foe.spd-1@10|psy|把對手壓進夢裡，有時候會降低特防。
eater|吃掉夢|s|100|100|15|drain50 sleepfoe|drain|對手睡著才能用，吃掉牠的夢，自己回體力。
future|預知夢|s|120|100|10|delay|psyeye|先夢到兩回合之後，那時候攻擊才會到。
lull|月光搖籃曲|s|100|100|10|slp20 snd|moonlull|月光變成歌，有時候會讓對手睡著。
hypno|數羊|x|0|60|20|slp100|hypno|讓對手一直數羊，數到睡著。
rest|睡大覺|x|0|0|10|rest|zzz|睡兩回合，體力和異常狀態全部好。
calm|靜下心|x|0|0|20|self.spa+1 self.spd+1|buff|閉上眼睛安靜一下，特攻和特防提高。
agil|飄起來|x|0|0|30|self.spe+2|buff|身體變輕，速度大幅提高。
amnes|放空|x|0|0|20|self.spd+2|buff|什麼都不想，特防大幅提高。
reflect|棉被牆|x|0|0|20|side:reflect|wall|五回合用棉被擋住，物理招式的傷害變一半。
lscreen|窗簾牆|x|0|0|30|side:lscreen|wall|五回合用窗簾擋住，特殊招式的傷害變一半。
`);
P('bu', `
string|吐毛線|x|0|95|40|foe.spe-2|string|吐出毛線纏住腳，對手的速度大幅降低。
fury|連續剪|p|40|95|20|c vp:ramp|slash|一直打中的話，威力會一直變強。
strug|蟲蟲抵抗|s|50|100|20|foe.spa-1@100|bugs|用力抵抗，對手的特攻降低。
bbite|咬一口|p|60|100|20|c|bite|小小的嘴，咬得很用力。
uturn|繞一圈|p|70|100|20|c uturn|dash|撞一下就繞回來，換別隻上場。
signal|亮片光|s|75|100|15|cnf10|psybeam|很多顏色的亮片一起閃，有時候會混亂。
xsc|大剪刀|p|80|100|15|c|xcut|像剪刀一樣交叉剪下去。
leechl|吸一大口|p|80|100|10|c drain50|bite|咬住吸一大口，自己回一半。
buzz|嗡嗡叫|s|90|100|10|foe.spd-1@10 snd|note|振動翅膀發出噪音，有時候會降低特防。
horn|大角衝|p|120|85|10|c|rush|用大角全力衝過去。
quiver|織夢舞|x|0|0|20|self.spa+1 self.spd+1 self.spe+1|dance|很美的舞，特攻、特防、速度都提高。
`);
P('ro', `
roll|滾來滾去|p|30|90|20|c vp:ramp|wheel|連續滾過去，一直打中的話威力會一直變強。
throw|丟石頭|p|50|90|15||rock1|撿起石頭丟過去。
anci|化石力量|s|60|100|5|self.all+1@10|rocks|很久以前的力量，有時候全部能力都會提高。
tomb|石頭封路|p|60|95|15|foe.spe-1@100|rocks|用石頭擋住去路，對手的速度降低。
rslide|土石流|p|75|90|10|fln30|rockfall|大石頭滾下來，有時候會讓對手畏縮。
gem|寶石光|s|80|100|20||gem|寶石一樣的光。
edge|尖石頭|p|100|80|5|crit+1|edges|尖尖的石頭從地上刺出來，容易打中要害。
polish|磨亮亮|x|0|0|20|self.spe+2|buff|把身體磨得滑滑的，速度大幅提高。
sandst|沙塵暴|x|0|0|10|wx:sand|sandcall|五回合沙塵暴，岩石、地面、鋼以外的都會扣體力。
`);
P('gh', `
lick|舔一口|p|30|100|30|c par30|lick|用長長的舌頭舔一口，容易麻痺。
astn|突然冒出來|p|40|100|15|c fln30|shadow|突然跳出來嚇人，有時候會讓對手畏縮。
ssnk|影子偷襲|p|40|100|30|c pri+1|shadowdash|從影子裡先偷打一下。
sclaw|影子爪|p|70|100|15|c crit+1|shadowclaw|用影子做的爪子抓，容易打中要害。
hex|趁機作祟|s|65|100|10|vp:foest|wisp|對手有異常狀態時，威力變兩倍。
sball|影子球|s|80|100|15|bal foe.spd-1@20|shadowball|丟出一團黑影，有時候會降低特防。
night|長夜|s|0|100|15|fix:level|night|讓對手看到很長的夜晚，傷害跟自己的等級一樣。
cray|怪光|x|0|100|10|cnf100|wisp|奇怪的光，讓對手混亂。
nmare|做惡夢|x|0|100|15|nightmare|night|睡著的對手會做惡夢，每回合扣很多體力。
bond|一起睡|x|0|0|5|bond|shadow|這回合被打倒的話，對手也會一起倒下。
`);
P('dr', `
twist|小龍捲|s|40|100|20|fln20|tornado|捲起小小的龍捲風，有時候會讓對手畏縮。
dbrea|龍息|s|60|100|20|par30|dragonbreath|吐出熱熱的一口氣，容易麻痺。
dclaw|龍爪|p|80|100|15|c|dragonclaw|又大又利的爪子。
dpuls|龍之波|s|85|100|10||pulse|張開嘴，放出一圈一圈的力量。
outra|大鬧一場|p|120|100|10|c rampage|rushpunch|連續鬧兩三回合，鬧完自己會混亂。
draco|流星夢|s|130|90|5|self.spa-2@100|meteor|叫流星掉下來，用完特攻會大幅降低。
ddance|龍之舞|x|0|0|20|self.atk+1 self.spe+1|dance|很有氣勢的舞，攻擊和速度提高。
`);
P('da', `
bite|咬咬|p|60|100|25|c bit fln30|bite|用尖尖的牙咬，有時候會讓對手畏縮。
snarl|碎碎念|s|55|95|15|foe.spa-1@100 snd|note|一直碎碎念，對手的特攻降低。
knock|拍掉|p|65|100|20|c knock|slap|把對手帶的東西拍掉。有東西可以拍的時候威力比較大。
nslash|黑夜斬|p|70|100|15|c crit+1|darkslash|趁天黑砍過去，容易打中要害。
sucker|偷襲|p|70|100|5|c pri+1 sucker|shadowdash|對手要攻擊的時候先打牠，不然就會失敗。
crunch|大口咬|p|80|100|15|c bit foe.def-1@20|bite|大口咬下去，有時候會降低防禦。
dpulse|黑眼圈波|s|80|100|15|fln20|darkpulse|從黑眼圈放出黑黑的波，有時候會讓對手畏縮。
foul|借力使力|p|95|100|15|c foulplay|slap|用對手自己的攻擊力打牠。
neverend|永不熄燈|s|100|100|10|cnf20|neverend|所有的眼睛一起亮起來，有時候會讓對手混亂。
plot|打壞主意|x|0|0|20|self.spa+2|buff|偷偷想壞主意，特攻大幅提高。
taunt|挑釁|x|0|100|20|taunt|anger|惹對手生氣，三回合只能用會打人的招式。
`);
P('st', `
mclaw|鐵爪|p|50|95|35|c self.atk+1@10|claw|硬硬的爪子，有時候攻擊會提高。
bullet|鋼鐵快拳|p|40|100|30|c pun pri+1|punch|像子彈一樣快的拳頭，會先出手。
gyro|陀螺轉|p|0|100|5|c vp:slow|wheel|像陀螺一樣轉，比對手越慢威力越大。
ihead|鐵頭|p|80|100|15|c fln30|hit|鐵一樣硬的頭，有時候會讓對手畏縮。
flash|金光砲|s|80|100|10|foe.spd-1@10|flashcannon|把光集中起來發射，有時候會降低特防。
meteor|流星拳|p|90|90|10|c pun self.atk+1@20|meteorpunch|像流星一樣的拳頭，有時候攻擊會提高。
itail|鐵尾巴|p|100|75|15|c foe.def-1@30|tail|用很硬的尾巴甩過去，有時候會降低防禦。
idef|變硬|x|0|0|15|self.def+2|metalup|皮膚變得跟鐵一樣，防禦大幅提高。
metal|金屬聲|x|0|85|40|foe.spd-2 snd|note|湯匙刮鍋子的聲音，對手的特防大幅降低。
`);
P('fa', `
fwind|妖精風|s|40|100|30||fairywind|帶著亮粉的風。
dkiss|啾一下|s|50|100|10|c drain75|kiss|啾一下把體力吸過來，自己回不少。
dazz|亮晶晶|s|80|100|10||dazzle|放出很亮的光。
rough|玩瘋了|p|90|90|10|c foe.atk-1@10|playrough|玩到停不下來，有時候會降低攻擊。
moonb|月光砲|s|95|100|15|foe.spa-1@30|moonblast|借月亮的力量發射，容易降低特攻。
eyes|水汪汪|x|0|100|30|pri+1 foe.atk-1|heart|水汪汪地看著對手，牠會先被降低攻擊。
charm|裝可愛|x|0|100|20|foe.atk-2|heart|裝可愛，對手的攻擊大幅降低。
skiss|飛吻|x|0|75|10|cnf100|heart|送一個飛吻，讓對手混亂。
moonl|月光浴|x|0|0|5|weatherheal|moonheal|曬月光回體力。大太陽時回比較多，其他天氣回比較少。
`);
M.MOVES.struggle = {id:'struggle', n:'亂揮', t:'', k:'p', pw:50, ac:0, pp:1, ds:'沒有招式可以用了，只好亂揮。自己也會痛。', an:'hit', pri:0, fl:{c:1}, st:[], ch:[], struggle:1};
M.MOVE_IDS = Object.keys(M.MOVES).filter(x => x !== 'struggle');
M.K_N = {p:'物理', s:'特殊', x:'變化'};

/* ---------- 異常狀態 ---------- */
M.STATUS = {
  brn:{n:'燙傷',c:'#ef7a3f'}, psn:{n:'中毒',c:'#a55fc0'}, tox:{n:'劇毒',c:'#7f3fa0'},
  par:{n:'麻痺',c:'#e0ac1f'}, slp:{n:'睡著',c:'#8c94a8'}, frz:{n:'結冰',c:'#56b8c8'},
};
M.WX = {
  sun:{n:'大太陽',on:'太陽變得好大！',tick:'太陽還是很大。',off:'太陽變回平常的樣子了。'},
  rain:{n:'下雨',on:'開始下雨了！',tick:'雨一直下。',off:'雨停了。'},
  sand:{n:'沙塵暴',on:'颳起沙塵暴了！',tick:'沙塵暴還在吹。',off:'沙塵暴停了。'},
  snow:{n:'下雪',on:'開始下雪了！',tick:'雪一直下。',off:'雪停了。'},
};

/* ---------- 道具 ----------
   p 價錢（鈕扣，0＝買不到）、g 分類：ball 球、med 補充、btl 對戰用、evo 進化、hold 攜帶、misc 其他、key 重要、tm 招式本 */
const I = M.ITEMS = {};
function T(g, rows){
  for (const r of rows.trim().split('\n')){
    const [id, n, p, ic, fx, ds] = r.trim().split('|').map(s => s.trim());
    const o = I[id] = {id, n, g, p: +p || 0, ic, ds};
    for (const w of fx.split(/\s+/)){ if (!w) continue; const [k, v] = w.split(':'); o[k] = v === undefined ? 1 : isNaN(+v) ? v : +v; }
  }
}
T('ball', `
ball|捕夢球|200|ball #ff9cc2 #fff|rate:1|丟出去抓野生的夢獸。最普通的一種。
good|好夢球|600|ball #7db8f2 #fff|rate:1.5|比捕夢球容易抓到。
sweet|美夢球|1200|ball #f3c84f #4c4a68|rate:2|比好夢球更容易抓到。
night|夜光球|1000|ball #3e3a6e #d9f28b|by:night|晚上或山洞裡很好抓。
bubb|泡泡球|1000|ball #8fdcec #e9fbff|by:water|對水屬性和蟲屬性很好抓。
fast|快快球|1000|ball #ffb347 #fff3c9|by:fast|一開始就丟最有用。
slow|慢慢球|1000|ball #b9a58c #f4ead9|by:slow|拖得越久越好抓。薯餅最喜歡這種。
heal|抱抱球|300|ball #ffd6e6 #ff8fae|rate:1 cure:1|抓到的夢獸會馬上全部回滿。
sugar|甜夢球|0|ball #c79bf2 #ffe36b|rate:255|一定抓得到。只有一顆，想好再用。
gball|花園球|0|ball #8fd08a #fff3c9|rate:1.5|秘密花園的球。離開的時候要還給爺爺。
`);
T('med', `
candy|牛奶糖|200|candy #fff1d6 #e8b06a|hp:20|讓一隻夢獸回 20 點體力。
cocoa|熱可可|600|cup #8a5a45|hp:60|暖暖的，回 60 點體力。
cake|草莓蛋糕|1500|cake|hp:120|回 120 點體力。
feast|全套早餐|2500|plate|hp:9999|體力全部回滿。
fullset|豪華早餐|3000|plate2|hp:9999 cure:all|體力全部回滿，異常狀態也會好。
tea|解毒茶|100|cup #8fbf6a|cure:psn|治好中毒和劇毒。
icepack|冰敷袋|200|pack #9fdcf0|cure:brn|治好燙傷。
warmer|暖暖包|200|pack #ff9d7a|cure:frz|治好結冰。
patch|鬆鬆貼布|200|patch|cure:par|治好麻痺。
ring|起床鈴鐺|200|bell #f3c84f|cure:slp|叫醒睡著的夢獸。
mint|薄荷糖|500|candy #d8f7e6 #57b88e|cure:all|涼涼的，什麼異常狀態都會好，混亂也會好。
blanket|小毯子|1500|blanket #ffc6da|rev:50|蓋上小毯子，倒下的夢獸會醒來，體力回一半。
quilt|大棉被|4000|blanket #9fc3f2|rev:100|蓋上大棉被，倒下的夢獸會醒來，體力全滿。
pudding|布丁|0|pudding|hp:9999 cure:all sell:1|蓋子上寫著名字的布丁。體力全部回滿，異常狀態也會好。
honey|蜂蜜水|1200|cup #f4bf4a|pp:10|讓一招的 PP 回 10。
honeypot|蜂蜜罐|3000|jar #f4bf4a|pp:10 all:1|讓四招的 PP 都回 10。
berry|小紅果|0|fruit #ff6f7f #7cc05a|hp:50 sell:60|果子樹上摘的，酸酸甜甜，回 50 點體力。
peach|水蜜桃|0|fruit #ffc0ae #7cc05a|pp:10 sell:120|果子樹上摘的，讓一招的 PP 回 10。
`);
T('btl', `
xatk|力氣貼紙|500|sticker #ef7a5a|x:atk|對戰時貼上，攻擊大幅提高。
xdef|硬硬貼紙|500|sticker #7aa7e6|x:def|對戰時貼上，防禦大幅提高。
xspa|閃閃貼紙|500|sticker #b58af0|x:spa|對戰時貼上，特攻大幅提高。
xspd|軟軟貼紙|500|sticker #79c98f|x:spd|對戰時貼上，特防大幅提高。
xspe|咻咻貼紙|500|sticker #f3c84f|x:spe|對戰時貼上，速度大幅提高。
xacc|瞄準貼紙|500|sticker #f2a0c4|x:acc|對戰時貼上，命中率大幅提高。
`);
T('evo', `
milktea|奶茶|2000|cup #d3a679|evo:1|香香的奶茶。粉圓類的夢獸看到會很興奮。
mango|熟芒果|2000|mango|evo:1|很甜的芒果。適合淋在冰上面。
crystal|水晶吊飾|2000|gem #a9d9ff|evo:1|會折射光的吊飾。適合掛在燈上。
`);
T('misc', `
spray|防蚊液|350|spray #8fd0a0|repel:100|走 100 步，比較弱的野生夢獸不會靠過來。
spray2|強力防蚊液|600|spray #5fa6d8|repel:200|走 200 步，比較弱的野生夢獸不會靠過來。
rope|棉繩|550|rope|rope:1|從山洞或大樓裡，馬上回到入口。
dream|夢夢糖|0|candy #cdb8ff #7d62d8|lvup:1|吃了會升 1 級。
vhp|鮭魚片|5000|pill #ff9c8a|ev:hp|體力的底子會變好。
vatk|菠菜|5000|pill #6fb36a|ev:atk|攻擊的底子會變好。
vdef|鈣片|5000|pill #dfe4ee|ev:def|防禦的底子會變好。
vspa|魚油|5000|pill #f3c84f|ev:spa|特攻的底子會變好。
vspd|優格|5000|pill #fbeef5|ev:spd|特防的底子會變好。
vspe|香蕉|5000|pill #f7df5a|ev:spe|速度的底子會變好。
ppup|香草精|8000|jar #cfe8b8|ppup:1|讓一招的 PP 上限變多。
sequin|亮片|0|sequin|sell:500|亮亮的。可以賣給商店。
pearl|珍珠鈕扣|0|pearl|sell:1500|很漂亮的鈕扣。可以賣給商店。
gold|純金鈕扣|0|goldbtn|sell:5000|沉甸甸的。可以賣很多鈕扣。
`);
T('hold', `
crumb|吃剩的餅乾|0|cookie|h:left|帶著，每回合回一點體力。
nut|開心果|300|nut #b7d28a|h:nut|帶著，體力剩一半時自己吃掉，回四分之一體力。
lemon|檸檬|400|nut #f7e05a|h:lum|帶著，有異常狀態時自己吃掉，馬上會好。
band|不服輸頭帶|2000|band #ef6a5a|h:sash|帶著，體力全滿時一定撐得住一下，用完就沒了。
clover|幸運草|2000|clover|h:scope|帶著，容易打中要害。
glove|快手手套|2000|glove|h:claw|帶著，偶爾會搶先出手。
marble|發燙彈珠|4000|orb #ef7a5a|h:orb|帶著，招式變強，可是每次都會扣一點體力。
muscle|力氣頭巾|1000|band #d98c4a|h:muscle|帶著，物理招式稍微變強。
glasses|厚鏡片眼鏡|1000|glasses|h:wise|帶著，特殊招式稍微變強。
shell|小貝殼|2000|shell|h:shell|帶著，打到對手時回一點體力。
vest|厚背心|3000|vest|h:vest|帶著，特防變高，可是只能用會打人的招式。
smoke|溜走煙霧|1000|spray #d5d5de|h:smoke|帶著，遇到野生夢獸一定逃得掉。
bellh|安心鈴鐺|2000|bell #ffb9d2|h:soothe|帶著，會比較快跟訓練家變要好。
pencil|好學鉛筆|0|pencil|h:lucky|帶著，拿到的經驗值變多。
leaf|龍龍的葉子|0|leaf|h:leaf|龍龍最好的一片葉子。帶著，對手的招式比較不容易打中。
scarf|小小圍巾|0|scarf|h:evio|織給小孩子的。還會再進化的夢獸帶著，防禦和特防都變高。
softpil|好夢枕頭|0|pillow #ffc6da|h:left|試睡員的枕頭。帶著，每回合回一點體力。
apron|小小圍裙|0|apron|h:belt|口袋裡有味道的圍裙。帶著，效果很好的招式再變強一點。
eggcap|蛋殼帽|0|eggcap|h:rocky|蛋黃哥以前住的殼。帶著，對手用身體撞過來，自己也會痛。
balloon|跳跳氣球|0|balloon|h:balloon|帶著會飄起來，地面的招式打不到。被打到一次就破，打完會再吹好。
bathslip|防滑拖鞋|0|bathslip|h:boots|澡堂的拖鞋。帶著，換上場的時候不會踩到積木。
straw|粗吸管|0|straw|h:bigroot|珍珠專用的吸管。帶著，吸體力的招式會吸得比較多。
tie|加班領帶|0|tie|h:cband|帶著，物理招式變很強。可是換下來以前，只能一直用同一招。
otglass|加班眼鏡|0|otglass|h:cspec|帶著，特殊招式變很強。可是換下來以前，只能一直用同一招。
otshoe|加班皮鞋|0|otshoe|h:cscarf|帶著，會變很快。可是換下來以前，只能一直用同一招。
purse|零錢包|0|purse|h:amulet|上過場的話，打贏拿到的鈕扣變兩倍。
eternal|不想長大石|500|orb #b8b4c8|h:ever|帶著，不會進化。
`);
// 十八種屬性的枕頭：帶著，那個屬性的招式變強兩成
const PIL = {no:'素色',fi:'暖爐',wa:'水滴',gr:'青草',el:'電毯',ic:'涼感',fg:'沙包',po:'臭襪',gd:'泥巴',fl:'羽毛',ps:'做夢',bu:'毛線',ro:'石頭',gh:'影子',dr:'龍鱗',da:'黑夜',st:'鐵罐',fa:'亮粉'};
for (const t of M.TYPE_IDS) I['pil_' + t] = {id:'pil_' + t, n:PIL[t] + '枕頭', g:'hold', p:1000, ic:'pillow ' + M.TYPES[t].c, ds:`帶著，${M.TYPES[t].n}屬性的招式變強。`, h:'type', ty:t};
T('key', `
dex|夢獸圖鑑|0|dexbook||貓咪老師給的。遇到、抓到的夢獸會自己記下來。
shoes|快跑拖鞋|0|slipper||皮蛋還回來的拖鞋。穿著可以用跑的。
scissors|小剪刀|0|scissors||可以剪開擋路的毛線叢。
lamp|小夜燈|0|lamp||很暗的山洞裡會自己亮起來。
tub|泡澡桶|0|tub||可以坐在裡面，在水上走。
rod|釣竿|0|rod||在水邊用，可以釣到水裡的夢獸。
plane|紙飛機|0|plane||在外面用，可以飛到去過的鎮。
catbell|貓鈴鐺|0|catbell||貓咪老師換下來的舊鈴鐺。搖一搖，附近有藏起來的東西就會響。
picnic|野餐小棉被|0|picnic||小窩主人寄來的，有九個洞。在外面鋪開，可以煮東西、躺一下。
furr|亮亮的毛|0|furr||貓咪老師掉下來的毛，會發光。放在口袋裡，比較容易遇到顏色不一樣的夢獸。
trike|小三輪車|0|trike||栗子郵差以前騎的。在外面和山洞裡騎，比跑的還要快。
badges|徽章盒|0|badgebox||放徽章的小盒子。
bedbook|試睡手冊|0|book #ffc6da||枕頭旅館的手冊。躺過的床會蓋章，還要寫心得。
novel|浴缸號出航|0|book #8fc6f5||史努比寫的小說。封面畫了一艘浴缸。
page|稿紙|0|page||史努比被風吹走的稿紙。
card|員工證|0|card||失眠團大樓的員工證。有了就能搭電梯。
moonbell|月光鈴鐺|0|bell #cfd6ff||很輕的鈴聲。聽說月亮上的誰會聽見。
sunfan|日出扇子|0|fan||扇一下，好像會聞到早上的味道。
mitten|掀被手套|0|mitten||阿針自己縫的手套。戴上去，再厚的被子都掀得起來。用一下，可以知道今天哪裡鼓起來了。
yuzu|柚子|0|yuzu||圓圓的，很香。澡堂老闆娘挑了最大的一顆。
fossa|捲捲的石頭|0|ammo||一圈一圈的。貼著耳朵，聽得到海。
fossb|舊舊的陶片|0|shard||上面有一個手印。很小的手。
`);
/* 招式本：用不完，學得會的夢獸都可以教 */
M.TMS = ['protect','rest','facade','sub','friend','toxic','gentle','aerial','brick','tomb','dig','uturn','volt','calm','swords','reflect','lscreen','sunny','rain','snow','sandst',
  'wisp','twave','scald','flame','bolt','ibeam','giga','psych','sball','sbomb','dazz','flash','dpulse','xsc','dclaw','quake','rslide','drill','voice','hyper','bulk','swift','sclaw','dpuls','ener','solar','thunder','foul','roll'];
M.TMS.forEach((id, i) => { const mv = M.MOVES[id]; I['tm_' + id] = {id:'tm_' + id, n:`招式本 ${String(i + 1).padStart(2, '0')}`, g:'tm', p:0, ic:'book ' + M.TYPES[mv.t].c, ds:`可以學會「${mv.n}」。${mv.ds}`, tm:id}; });
M.TM_PRICE = {protect:2000, reflect:3000, lscreen:3000, sunny:3000, rain:3000, snow:3000, sandst:3000, facade:4000, swords:6000, flame:9000, bolt:9000, ibeam:9000, thunder:11000, hyper:12000};
for (const k in M.TM_PRICE) I['tm_' + k].p = M.TM_PRICE[k];
/* 別針：夢獸身上留下一起做過的事。代號（存檔用，一枚一個字）|名字|上場時的稱呼|顏色|說明。誰發的在 pins.js */
M.PINS = {}; `
0|賴床|賴床的|#ff9d7a|星期日的別針。今天沒有鬧鐘。
1|再五分鐘|再睡五分鐘的|#8fc6f5|星期一的別針。這句話，早上說了四次。
2|偷吃|偷吃點心的|#ffb3cc|星期二的別針。背面黏著一點餅乾屑。
3|午睡|睡午覺的|#9fd8a8|星期三的別針。一個禮拜的正中間，最適合睡午覺。
4|發呆|在發呆的|#cdb4ee|星期四的別針。看久了，會忘記自己要做什麼。
5|快放假|等放假的|#ffd86a|星期五的別針。別上去，走路會變輕。
6|睡到中午|睡到中午的|#f7b267|星期六的別針。太陽都曬到肚子了。
w|好好睡|每天都好好睡的|#fff1c9|七天的別針都有了。奶奶說，這樣就是一整個禮拜，都有好好睡覺。
f|第一個夥伴|第一個夥伴|#ffe3ea|在研究所第一個選的，就是牠。
h|最喜歡你|最喜歡你的|#ffd3de|你是牠最喜歡的人。是牠自己走過去，要奶奶別的。
l|走到一百|走到一百級的|#ffe08a|一步一步，走到一百級了。
e|蛋殼|蛋裡出來的|#cfeede|從你抱著的那顆蛋裡出來的。
x|交換|遠遠來的|#cfe3fb|跟別人交換來的。現在是你們家的了。
c|名人堂|名人堂的|#8f8ad8|一起走到星星塔的最上面。名字記在機器裡。
g|關燈|負責關燈的|#5d5596|失眠團大樓關燈的那天晚上，牠也在。
s|浴缸號|出過海的|#7cc6f5|跟史努比船長一起，坐浴缸號出過海。
b|蹺蹺板|坐蹺蹺板的|#ffc9d9|跟八隻娃娃都坐過蹺蹺板。屁股有一點痛。
r|翻身|幫忙翻身的|#fff0b8|幫蛋黃哥翻了一整圈。最後還是看前面。
t|試睡員|睡過十張床的|#b9d3f4|陪你睡過十張床。最好睡的是你旁邊。
p|野餐|吃飽的|#bfe6b0|坐在小棉被上，一起吃了三顆星的菜。
k|毛線|把洞填平的|#f5c6dc|一起滾毛線球，把三個洞都填平了。
d|長長的夢|很會做夢的|#3f3a72|在枕頭旅館最裡面那張床，連贏了十四場夢。
z|夢話|會說夢話的|#d3c4fa|在夢裡，跟朋友的隊伍比過一場。睡著的時候，會小聲地呼嚕。
o|溫溫的|摸起來溫溫的|#ffdcc4|一起幫十樣東西找到了主人。有人一直在想的，摸起來就會溫溫的。`.trim().split('\n').forEach(l => { const [k, n, t, c, ds] = l.split('|'); M.PINS[k] = {n: n + '別針', t, c, ds}; });
M.BAG_TABS = [['med','補充'],['ball','球'],['btl','對戰'],['hold','攜帶'],['tm','招式本'],['misc','其他'],['key','重要']];   // evo 跟 misc 放一起
M.sellOf = it => it.sell || Math.floor((it.p || 0) / 2);
})(globalThis.MON = globalThis.MON || {});
