/* 夢獸：61 隻的資料（種族值、特性、學招、進化、圖鑑文字）。外型照 tools/mon/brief.json。
   學招寫在第一型態，進化後的照同一張表往後延一點（evo 是進化當下學的，ex 是只有那一型態才學的）。 */
(function(M){
'use strict';
const D = M.DEX = {};
const ORDER = M.DEX_IDS = [];
const mvs = s => s ? s.split('|').map(x => { const [l, id] = x.trim().split(' '); return [+l, id]; }) : [];
/* a(編號, id, 名字, 屬性, 種族值, {…})
   c 捕捉率、g 成長(f 快 m 普通 s 慢)、ab 特性、z 畫面上的大小、kg 體重、m 身高、k 分類、tx 圖鑑文字、to 進化 */
function a(n, id, name, t, b, o){
  const bs = {}; M.STATS.forEach((k, i) => bs[k] = b[i]);
  D[n] = Object.assign({no: n, id, n: name, t: t.split(' '), bs, bst: b.reduce((x, y) => x + y, 0), c: 190, g: 'm', z: 1, fr: 70}, o, {ab: o.ab.split(' '), tm: (o.tm || '').split(' ').filter(Boolean), ls: mvs(o.ls), ex: mvs(o.ex), evo: (o.evo || '').split(' ').filter(Boolean)});
  ORDER.push(n);
}
/* 初始 */
a(1,'songya','松芽甲','gr',[52,55,65,48,53,42],{c:45,g:'m',ab:'grow',z:.8,m:.5,kg:9,k:'松芽夢獸',tm:'roll tomb dig brick',to:[2,'lv',16],
  ls:'1 tackle|1 growl|4 absorb|7 harden|10 vine|14 leech|18 leaf|22 roll|26 seedb|30 synth|35 blade|40 slam|45 idef|50 wood|56 quake',
  tx:'睡覺時會把自己捲成一顆松果。頭上的小芽如果轉來轉去，就是在找太陽。'});
a(2,'songlin','松鱗甲','gr',[65,70,84,58,68,60],{c:45,g:'m',ab:'grow',z:1,m:1,kg:28,k:'盾鱗夢獸',tm:'roll tomb dig brick',to:[3,'lv',34],
  tx:'手臂上的兩面小盾牌每天都會自己擦亮。站在牠後面睡午覺，很安心。'});
a(3,'songyue','松嶽王','gr st',[85,105,122,75,90,53],{c:45,g:'m',ab:'grow',z:1.28,m:2,kg:210,k:'山嶽夢獸',tm:'roll tomb dig brick quake rslide',evo:'ihead',ex:'43 gyro|60 swords',
  tx:'站著不動的時候，鳥會以為牠是一座山，在牠肩膀上築巢。牠都不敢打噴嚏。'});
a(4,'tanzai','炭仔熊','fi',[45,56,44,58,46,66],{c:45,g:'m',ab:'blaze',z:.8,m:.5,kg:7,k:'暖尾夢獸',tm:'dig brick',to:[5,'lv',16],
  ls:'1 scratch|1 leer|4 ember|7 quick|11 bite|15 fcharge|19 karate|23 fpunch|28 swords|33 flame|38 brick|43 bulk|48 flare|54 close',
  tx:'尾巴尖端像一塊小木炭，冬天會抱著自己的尾巴睡。借別人取暖要收一顆糖。'});
a(5,'yanhuan','焰環熊','fi',[60,76,57,76,60,81],{c:45,g:'m',ab:'blaze',z:1,m:1.1,kg:26,k:'火環夢獸',tm:'dig brick bulk',to:[6,'lv',34],
  tx:'每天對著鏡子練拳。練得越認真，尾巴的火環就轉得越快。'});
a(6,'liehuan','烈環武尊','fi fg',[78,110,72,98,72,100],{c:45,g:'m',ab:'blaze',z:1.22,m:1.8,kg:72,k:'武術夢獸',tm:'dig rslide',evo:'dpunch',ex:'42 sweep|46 aura|60 overheat|66 focusb',
  tx:'尾巴上有五道火環，生氣時只亮三道，因為牠覺得要留一點餘地。'});
a(7,'xiaoxing','小星鯨','wa',[55,42,52,60,60,46],{c:45,g:'m',ab:'torrent',z:.85,m:.6,kg:15,k:'星星夢獸',tm:'swift ibeam',to:[8,'lv',16],
  ls:'1 tackle|1 growl|4 bubble|7 confu|11 wgun|15 aqua|18 swift|22 wpulse|26 psyb|28 sing|30 rain|34 surf|39 calm|44 psych|49 hydro|55 future',
  tx:'不會游泳，但是會飄。背上的小星點跟今天晚上的天空一模一樣。'});
a(8,'yechao','夜潮鯨','wa',[72,56,66,80,78,58],{c:45,g:'m',ab:'torrent',z:1.05,m:1.6,kg:60,k:'潮汐夢獸',tm:'swift ibeam psych',to:[9,'lv',34],
  tx:'背上的星星連成了星座。迷路的時候抬頭看牠，就知道哪邊是回家的方向。'});
a(9,'yinhe','銀河鯨皇','wa ps',[98,68,82,112,102,68],{c:45,g:'m',ab:'torrent',z:1.35,m:4.2,kg:320,k:'銀河夢獸',tm:'swift ibeam dazz',evo:'psyb',ex:'42 ibeam|60 eater',
  tx:'肚子裡裝著一條銀河。聽說睡不著的人盯著看，數到第七顆就會睡著。'});
/* 小路、森林 */
a(10,'nuonuo','糯糯雀','no fl',[42,45,40,35,36,54],{c:255,g:'m',ab:'goodeye runaway',z:.7,m:.3,kg:2,k:'麻糬夢獸',tm:'uturn',to:[11,'lv',16],
  ls:'1 tackle|1 growl|4 peck|8 sand|12 quick|16 wing|20 focus|24 aerial|29 agil|32 fly|34 roost|39 drill|44 tailw|50 brave',
  tx:'捏起來軟軟的，像剛做好的麻糬。被捏的時候會假裝很兇。'});
a(11,'pifeng','披風隼','no fl',[62,66,55,50,52,72],{c:120,g:'m',ab:'goodeye tricky',z:.95,m:1.1,kg:18,k:'披風夢獸',tm:'uturn',to:[12,'lv',32],
  tx:'覺得自己是蒙面俠客。做好事不留名，但是會在旁邊等你問。'});
a(12,'tianmu','天幕鷹','no fl',[83,98,74,68,72,95],{c:45,g:'m',ab:'goodeye scare',z:1.25,m:1.7,kg:42,k:'天幕夢獸',tm:'uturn hyper',evo:'slash',ex:'46 crunch',
  tx:'張開翅膀，裡面是一整片星空布幕。牠飛過去的地方，天會早一點黑。'});
a(13,'jiajia','頰頰鼠','no',[50,48,42,35,42,43],{c:255,g:'m',ab:'pickup runaway',z:.7,m:.2,kg:3,k:'鼓鼓夢獸',tm:'dig bolt',to:[14,'lv',20],
  ls:'1 tackle|1 harden|4 quick|8 slaps|12 bite|16 headbutt|20 gentle|24 fang|28 crunch|33 slam|38 rest|43 rush|49 bulk',
  tx:'臉頰裡塞著一整天的點心。問牠裡面有什麼，牠沒辦法回答，因為嘴巴滿了。'});
a(14,'cangcang','倉倉鼠','no',[100,88,78,55,80,54],{c:90,g:'m',ab:'pickup jaw',z:1.15,m:1.6,kg:130,k:'米倉夢獸',tm:'dig bolt brick quake hyper',
  tx:'背上的麻布袋比自己還大。嘴巴說這是全村的存糧，其實是宵夜。'});
a(15,'maoxian','毛線蟲','bu',[46,34,38,24,26,44],{c:255,g:'m',ab:'noguard',z:.7,m:.4,kg:2,k:'毛線夢獸',to:[16,'lv',7],
  ls:'1 tackle|1 string|5 bbite',
  tx:'身體是一球一球的毛線。尾巴的線頭千萬不要拉，牠會很緊張。'});
a(16,'maojian','毛線繭','bu',[52,24,62,26,46,26],{c:120,g:'m',ab:'shed',z:.85,m:.7,kg:9,k:'毛線繭夢獸',to:[17,'lv',11],evo:'harden',
  tx:'把自己織在裡面發呆。從縫裡看出來的眼神是在說：還沒好，不要催。'});
a(17,'zhimeng','織夢蝶','bu fa',[65,48,58,98,86,85],{c:60,g:'m',ab:'eyes swarm',z:1.1,m:1.2,kg:14,k:'織夢夢獸',tm:'psych giga swift sball',evo:'fwind confu',
  ex:'12 strug|13 stpow|15 slpow|18 psyb|21 dkiss|25 swift|29 signal|33 dazz|37 quiver|42 buzz|47 moonb|53 hurri',
  tx:'晚上飛過窗邊，把沒有做完的夢一針一線縫好。早上醒來覺得很好睡，多半是牠來過。'});
a(18,'niukou','鈕扣蟲','bu',[45,55,60,28,40,42],{c:220,g:'m',ab:'swarm sturdy',z:.72,m:.3,kg:5,k:'鈕扣夢獸',tm:'swords',to:[19,'lv',26],
  ls:'1 tackle|1 harden|4 needle|8 fury|12 bbite|16 metal|18 spikes|20 mclaw|24 headbutt|28 xsc|33 swords|38 ihead|44 bulk|50 horn',
  tx:'背殼是一顆紅色大鈕扣。常常被當成掉的鈕扣撿起來，縫到一半才發現會動。'});
a(19,'lalian','拉鍊鍬','bu st',[70,112,100,45,72,76],{c:60,g:'m',ab:'swarm sturdy',z:1.15,m:1.5,kg:65,k:'拉鍊夢獸',tm:'swords brick rslide',evo:'mclaw',ex:'32 bullet|41 meteor',
  tx:'大顎是一對拉鍊。最氣別人的外套拉鍊卡住，會很熱心地過來幫忙，然後卡得更緊。'});
a(20,'gugu','菇菇仔','gr po',[52,42,50,56,55,32],{c:190,g:'m',ab:'spore sunrun',z:.75,m:.4,kg:4,k:'蘑菇夢獸',to:[21,'lv',25],
  ls:'1 absorb|1 growl|4 stpow|8 acid|12 ppow|16 leech|20 giga|24 slpow|28 venom|32 cray|36 sbomb|41 ener|46 toxic|52 solar',
  tx:'帽子太大，常常遮住眼睛走錯路。走錯了就地種下來，當作本來就要來這裡。'});
a(21,'yingsan','螢傘姬','gr po',[70,58,70,102,95,70],{c:60,g:'m',ab:'spore sunrun',z:1.12,m:1.4,kg:22,k:'螢傘夢獸',tm:'dazz sball',evo:'cray',ex:'38 dazz',
  tx:'傘下的菌絲會發光。半夜在森林裡辦舞會，邀請函是用孢子寄的，收到會一直打噴嚏。'});
a(22,'wawa','襪襪蛇','po',[44,62,42,42,44,54],{c:190,g:'m',ab:'shed stinky',z:.8,m:1.2,kg:4,k:'襪子夢獸',tm:'dig',to:[23,'lv',24],
  ls:'1 wrap|1 leer|4 needle|8 bite|12 screech|16 acid|20 sludge|24 jab|28 coil|33 crunch|38 toxic|43 sbomb|48 slam|54 knock',
  tx:'洗衣服時少掉的那一隻襪子，有一半是變成了牠。另一半還在沙發底下。'});
a(23,'changwa','長襪大蟒','po',[75,102,72,64,76,84],{c:60,g:'m',ab:'scare stinky',z:1.2,m:3.6,kg:48,k:'長襪夢獸',tm:'dig quake',evo:'jab',ex:'44 itail',
  tx:'脖子後面的笑臉是自己縫的。本來想縫得很可怕，縫到一半心軟了。'});
/* 曬衣坡、海港 */
a(24,'chatou','插頭喵','el',[42,52,40,58,42,72],{c:190,g:'m',ab:'static battery',z:.78,m:.4,kg:4,k:'插頭夢獸',tm:'uturn dig',to:[25,'lv',26],
  ls:'1 scratch|1 growl|4 shock|8 quick|12 twave|16 bite|20 spark|24 charge|28 volt|32 agil|36 bolt|41 crunch|46 wild|52 thunder',
  tx:'尾巴是插頭，肚子餓了就自己找插座。手機充到一半不見，先看看牠在哪裡。'});
a(25,'leixian','雷線豹','el',[68,88,62,90,66,112],{c:60,g:'m',ab:'static battery',z:1.18,m:1.6,kg:52,k:'雷線夢獸',tm:'uturn dig brick',evo:'slaps',ex:'49 swift',
  tx:'跑起來會留下一條發亮的線，要等三秒才看得到牠的聲音追上來。'});
a(26,'paozao','泡澡鴨','wa',[55,45,50,52,50,42],{c:190,g:'m',ab:'wet rainbody',z:.8,m:.4,kg:3,k:'泡澡夢獸',tm:'ibeam uturn',to:[27,'lv',28],
  ls:'1 tackle|1 growl|4 wgun|8 bubble|12 peck|16 aqua|20 wpulse|24 yawn|28 scald|33 recover|38 surf|43 rain|48 hurri|54 hydro',
  tx:'捏一下會叫。頭上的毛巾摺得四四方方，是牠最驕傲的地方。'});
a(27,'zaotang','澡堂鴨長','wa',[95,70,84,92,86,58],{c:60,g:'m',ab:'wet callrain',z:1.2,m:1.7,kg:110,k:'澡堂夢獸',tm:'ibeam uturn',evo:'slam',ex:'40 ibeam',
  tx:'澡堂的水溫都要經過牠點頭。下巴的鬍子是泡泡，講話講太快會飛走。'});
a(28,'xianyu','鹹魚','wa',[30,15,50,15,25,65],{c:255,g:'s',ab:'dull swim',z:.8,m:.7,kg:3,k:'躺平夢獸',to:[29,'lv',20],
  ls:'1 splash|10 flail|15 tackle',
  tx:'一直躺著。問牠有什麼夢想，牠會想很久，然後翻到另一面。'});
a(29,'fanshen','翻身龍王','wa dr',[95,125,80,70,95,80],{c:45,g:'s',ab:'scare winner',z:1.38,m:6.5,kg:240,k:'翻身夢獸',tm:'dclaw ibeam flame bolt quake hyper',evo:'bite twist',
  ex:'22 dbrea|26 fall|30 ddance|35 crunch|39 dclaw|44 hydro|49 outra|55 hurri',
  tx:'鹹魚終於翻身的樣子。脖子上還綁著那條紅棉線，牠說這樣才不會忘記以前。'});
a(30,'youzi','柚子豚','wa gd',[62,52,54,42,46,34],{c:190,g:'m',ab:'mypace sneakrest',z:.9,m:.6,kg:32,k:'柚子夢獸',tm:'tomb',to:[31,'lv',30],
  ls:'1 tackle|1 yawn|4 wgun|8 sand|12 muds|16 amnes|20 dozer|24 aqua|28 slam|32 scald|37 earth|42 recover|47 quake|53 hydro',
  tx:'頭上的柚子從來沒有掉下來過。沒有人知道那是牠放的，還是別人放的。'});
a(31,'wenquan','溫泉豚仙','wa gd',[120,84,90,80,85,41],{c:60,g:'m',ab:'mypace sneakrest',z:1.32,m:2.4,kg:380,k:'溫泉夢獸',tm:'tomb rslide',evo:'aqua',ex:'40 rslide',
  tx:'背上有一池真的溫泉，三十九度。泡過的人都說，上來以後忘記自己在煩什麼。'});
a(32,'quanpi','拳皮蝦','wa fg',[46,70,48,36,40,60],{c:190,g:'m',ab:'fist torrent',z:.8,m:.5,kg:8,k:'拳擊夢獸',tm:'dig rslide',to:[33,'lv',28],
  ls:'1 mach|1 leer|4 bubble|8 ajet|12 karate|16 focus|20 sweep|24 counter|28 fall|32 dpunch|37 bulk|42 hammer|48 close',
  tx:'看到什麼都想出拳。最近的對手是海浪，目前零勝，但是牠覺得快贏了。'});
a(33,'hongquan','虹拳蝦皇','wa fg',[70,122,75,58,68,97],{c:60,g:'m',ab:'fist torrent',z:1.18,m:1.7,kg:70,k:'拳王夢獸',tm:'dig rslide',evo:'brick',ex:'35 tpunch|40 ipunch',
  tx:'腰上的冠軍金腰帶是真的。出拳快到會冒泡泡，泡泡破掉的聲音就是掌聲。'});
a(34,'mieyan','咩岩羊','ro',[50,62,72,32,42,42],{c:190,g:'m',ab:'sturdy veggie',z:.85,m:.7,kg:40,k:'岩角夢獸',tm:'dig roll',to:[35,'lv',30],
  ls:'1 tackle|1 harden|4 throw|8 leer|12 headbutt|16 roll|20 tomb|24 anci|28 idef|32 rslide|35 polish|37 zen|42 edge|47 rush|53 quake',
  tx:'額頭的小石角是化石。每天撞同一顆石頭打招呼，那顆石頭已經有一個凹洞了。'});
a(35,'jushi','菊石角羊','ro',[85,112,125,52,76,45],{c:60,g:'m',ab:'sturdy callsand',z:1.25,m:1.9,kg:260,k:'化石夢獸',tm:'dig brick',evo:'horn',ex:'45 ihead',
  tx:'把耳朵貼在牠的角上，聽得到一億年前的海。'});
a(36,'taotao','陶陶罐','gd gh',[48,42,66,48,56,40],{c:190,g:'m',ab:'dull sandrun',z:.75,m:.4,kg:12,k:'陶罐夢獸',tm:'tomb',to:[37,'lv',30],
  ls:'1 astn|1 harden|4 sand|8 muds|12 cray|16 ssnk|20 dozer|24 hex|28 recover|32 sball|37 earth|42 reflect|47 quake|53 bond',
  tx:'放在牆角的罐子，隔天自己換了位置。蓋子歪一邊的，就是牠。'});
a(37,'guweng','古甕靈','gd gh',[80,74,108,78,100,50],{c:60,g:'m',ab:'dull sandrun',z:1.22,m:2.1,kg:190,k:'古甕夢獸',tm:'tomb rslide',evo:'night',ex:'36 sclaw|45 counter',
  tx:'身上的裂痕都用金漆補好了。牠說破過的地方，現在是最漂亮的地方。'});
a(38,'taideng','檯燈水母','el gh',[50,34,44,66,62,54],{c:160,g:'m',ab:'float static',z:.85,m:.5,kg:2,k:'檯燈夢獸',tm:'dazz',to:[39,'it','crystal'],
  ls:'1 shock|1 astn|4 cray|8 acid|12 twave|16 confu|20 hex|24 volt|26 melt|28 charge|32 sball|37 bolt|42 dazz|47 lscreen|53 thunder',
  tx:'拉一下繩子會亮，再拉一下會關。半夜起來上廁所，牠會自己亮著等你回來。'});
a(39,'shuijing','水晶燈后','el gh',[72,52,70,115,102,84],{c:45,g:'m',ab:'float mirror',z:1.25,m:2.2,kg:36,k:'水晶燈夢獸',tm:'dazz flash',evo:'gem',ex:'40 psych',
  tx:'一出現整個房間都亮了。最怕有人說省電，會假裝沒聽到。'});
a(40,'aoye','熬夜蝠','da fl',[45,54,40,52,42,72],{c:190,g:'m',ab:'nosleep focused',z:.78,m:.5,kg:4,k:'熬夜夢獸',tm:'uturn sball',to:[41,'lv',28],
  ls:'1 astn|1 leer|4 gust|8 bite|12 screech|16 wing|20 snarl|24 nslash|28 slash|32 taunt|35 sucker|37 dpulse|42 plot|47 uturn|53 hurri',
  tx:'明明很睏，還是說「再五分鐘就睡」。這句話牠已經說了三天。'});
a(41,'heiyan','黑眼蝠爵','da fl',[74,88,66,86,68,108],{c:60,g:'m',ab:'nosleep luck2',z:1.18,m:1.8,kg:44,k:'黑眼圈夢獸',tm:'uturn sball',evo:'leechl',ex:'44 crunch|50 foul',
  tx:'每天晚上喝一杯黑咖啡，不加糖。喝完的表情是裝出來的，其實很苦。'});
/* 高原、雪山、城市 */
a(42,'shushu','數數羊','ps',[62,38,48,62,60,35],{c:190,g:'m',ab:'fluffy curein',z:.88,m:.8,kg:18,k:'數羊夢獸',tm:'dazz thunder',to:[43,'fr',160],
  ls:'1 tackle|1 growl|4 confu|8 cotton|12 hypno|16 psyb|20 yawn|24 eater|28 calm|32 swift|36 psych|41 wish|46 lscreen|52 future',
  tx:'睡不著的時候，牠會幫你數。數到二十幾，牠自己先睡著。'});
a(43,'yunmeng','雲夢羊','ps fa',[95,58,76,108,105,55],{c:60,g:'m',ab:'fluffy curein',z:1.2,m:1.9,kg:60,k:'雲海夢獸',tm:'dazz sball',evo:'dazz',ex:'50 moonb|56 moonl',
  tx:'身上的毛是傍晚的雲。要跟牠很要好、又剛好是晚上，數數羊才會變成牠。'});
a(44,'xuehua','雪花熊','ic',[62,58,50,48,50,37],{c:160,g:'m',ab:'icebody slush',z:.88,m:.8,kg:30,k:'刨冰夢獸',tm:'brick',to:[45,'it','mango'],
  ls:'1 pwd|1 scratch|4 harden|8 shard|12 iwind|16 bite|20 ipunch|24 snow|28 slam|32 icicle|37 rest|42 blizz|48 rush',
  tx:'頭上是一座小小的刨冰山，附湯匙。可以吃，但是吃完牠會哭，要再淋一次糖水。'});
a(45,'mangguo','芒果冰熊','ic',[110,112,84,70,84,45],{c:45,g:'m',ab:'callsnow fluffy',z:1.34,m:2.8,kg:310,k:'芒果冰夢獸',tm:'brick quake rslide',evo:'bulk',ex:'35 brick|45 crunch|54 close',
  tx:'夏天最受歡迎的夢獸，走到哪裡都有人拿著碗跟在後面。'});
a(46,'fenyuan','粉圓仔','fa',[55,40,62,52,58,43],{c:160,g:'m',ab:'shiny limber',z:.72,m:.3,kg:6,k:'粉圓夢獸',tm:'roll',to:[47,'it','milktea'],
  ls:'1 roll|1 eyes|4 fwind|8 harden|12 skiss|16 bubble|20 dkiss|24 charm|26 encore|28 recover|32 rough|37 dazz|42 amnes|48 moonb',
  tx:'咬起來很有彈性，但是不要真的咬。在地上彈三下，是牠在跟你打招呼。'});
a(47,'zhennai','珍奶獸','wa fa',[92,65,85,98,92,64],{c:45,g:'m',ab:'sponge shiny',z:1.16,m:1.6,kg:95,k:'珍奶夢獸',tm:'ibeam ener',evo:'scald',ex:'35 surf|45 calm|54 hydro',
  tx:'半糖少冰的時候個性最好。肚子裡的珍珠一顆一顆都有名字。'});
a(48,'guoguo','鍋鍋蟹','wa fi',[48,62,66,52,46,34],{c:160,g:'m',ab:'oven iron',z:.85,m:.5,kg:16,k:'火鍋夢獸',tm:'dig xsc',to:[49,'lv',32],
  ls:'1 ember|1 wgun|4 harden|6 cut|8 bubble|12 mclaw|16 flwheel|20 wpulse|24 idef|28 scald|33 flame|38 xsc|43 hammer|48 bonfire|54 hydro',
  tx:'背著一個小火鍋。天氣一冷，大家就會坐到牠旁邊，還自己帶碗筷。'});
a(49,'yuanyang','鴛鴦蟹將','wa fi',[78,104,108,90,74,46],{c:45,g:'m',ab:'oven thick',z:1.28,m:2.2,kg:230,k:'鴛鴦鍋夢獸',tm:'dig brick rslide',evo:'hammer',ex:'50 flare',
  tx:'一邊麻辣、一邊清湯，中間那道牆絕對不能破。這是牠的底線。'});
a(50,'bubu','布布虎','fg',[52,68,48,32,42,62],{c:190,g:'m',ab:'guts focused',z:.82,m:.5,kg:9,k:'布老虎夢獸',tm:'dig rslide',to:[51,'lv',28],
  ls:'1 scratch|1 leer|4 mach|8 karate|12 bite|16 sweep|20 swords|24 brick|28 roar|32 dpunch|37 crunch|42 bulk|47 close|53 rush',
  tx:'奶奶縫的布老虎，會保護小朋友睡覺。遇到打雷，牠自己會先鑽進被子裡。'});
a(51,'huwei','虎威將','fg',[82,120,76,48,70,94],{c:60,g:'m',ab:'guts scare',z:1.22,m:1.9,kg:92,k:'武生夢獸',tm:'dig rslide quake',evo:'fpunch',ex:'40 slam|50 aura',
  tx:'每次出場都要先亮相，擺三秒鐘的姿勢。這三秒請不要打牠，很沒禮貌。'});
a(52,'beidan','被單鬼','gh',[46,48,42,58,48,58],{c:190,g:'m',ab:'float prank',z:.82,m:.7,kg:1,k:'被單夢獸',tm:'wisp',to:[53,'lv',30],
  ls:'1 astn|1 growl|4 lick|8 cray|12 confu|14 night|16 ssnk|20 hex|24 hypno|28 sball|33 eater|38 nmare|43 psych|48 bond|54 dpulse',
  tx:'最喜歡躲在曬好的被單裡嚇人。被抱走去鋪床的時候，牠比誰都驚慌。'});
a(53,'yewei','夜帷鬼后','gh',[72,66,74,108,90,85],{c:60,g:'m',ab:'float expert',z:1.22,m:2,kg:6,k:'夜帷夢獸',tm:'wisp dazz',evo:'skiss',ex:'41 dazz',
  tx:'輕輕把布幕一拉，天就黑了。據說窗簾沒拉好的房間，牠會進來幫忙拉好。'});
a(54,'gugzhong','咕咕鐘','st fl',[70,78,98,74,74,78],{c:75,g:'m',ab:'sturdy faster',z:1,m:.9,kg:24,k:'報時夢獸',tm:'uturn',
  ls:'1 peck|1 metal|6 wing|11 mclaw|16 bell|21 aerial|26 idef|31 flash|34 fly|36 drill|41 tailw|46 ihead|52 brave',
  tx:'每到整點就慌慌張張探出頭來。牠的鐘快了五分鐘，牠說這樣才不會遲到。'});
a(55,'tiandeng','天燈靈','fi gh',[70,50,62,108,82,98],{c:75,g:'m',ab:'float lucky hotbody',z:.98,m:.8,kg:1,k:'天燈夢獸',tm:'sunny',
  ls:'1 ember|1 astn|6 cray|11 wisp|16 gust|21 hex|26 fspin|31 flame|36 sball|41 wish|46 calm|52 overheat',
  tx:'心裡想著願望，牠就會往上飄一點。願望太多的時候，會飄得比較慢。'});
a(56,'mianmian','棉棉龍','dr',[48,58,50,46,50,48],{c:75,g:'s',ab:'softscale',z:.88,m:.7,kg:8,k:'毯子夢獸',tm:'flame bolt ibeam',to:[57,'lv',30],
  ls:'1 tackle|1 growl|6 twist|11 yawn|16 bite|21 dbrea|26 headbutt|31 dclaw|37 ddance|43 slam|50 zen|56 outra|62 draco',
  tx:'去哪裡都要帶著那條星星毯子。洗毯子的那天，牠會坐在洗衣機前面等。'});
a(57,'rongyi','絨翼龍','dr',[66,80,66,66,66,76],{c:60,g:'s',ab:'softscale',z:1.08,m:1.7,kg:58,k:'拼布夢獸',tm:'flame bolt ibeam',to:[58,'lv',48],evo:'wing',
  tx:'翅膀上每塊布都是自己選的。還飛不高，可是每天都從樓梯第三階往下跳。'});
a(58,'mengtian','夢天龍','dr fl',[92,120,90,104,92,102],{c:45,g:'s',ab:'softscale press',z:1.42,m:3.4,kg:180,k:'夜空夢獸',tm:'flame bolt ibeam psych hyper quake',evo:'fly',ex:'50 dpuls|54 psych|60 hurri',
  tx:'飛過夜空的時候，翅膀會跟天空融在一起，只看得到牠尾巴上那顆星星。'});
/* 傳說 */
a(59,'mianyue','眠月麟','ps fa',[100,70,95,125,120,90],{c:10,g:'s',ab:'press',z:1.36,m:2.6,kg:88,k:'眠月夢獸',tm:'swift sball ibeam',leg:1,fr:35,
  ls:'1 confu|1 swift|10 dkiss|20 psyb|30 wish|40 dazz|50 calm|58 moonl|60 moonb|60 lull|75 future',
  tx:'每天晚上從月亮走下來，在大家的窗邊停一下。沒有人看過牠，因為看到的人都睡著了。'});
a(60,'wumian','無眠獸','da gh',[95,120,85,120,85,95],{c:45,g:'s',ab:'baddream',z:1.42,m:3.1,kg:120,k:'無眠夢獸',tm:'uturn wisp',leg:1,fr:35,
  ls:'1 bite|1 snarl|10 ssnk|20 hex|30 nslash|36 taunt|40 sball|43 crunch|45 neverend|55 plot|65 nmare',
  tx:'身上的眼睛一隻都沒有閉起來過。其實牠很想睡，只是從來沒有人唱歌給牠聽。'});
a(61,'xiaoming','曉鳴鳳','fi fl',[95,110,85,115,90,105],{c:10,g:'s',ab:'callsun',z:1.4,m:2.9,kg:70,k:'曉光夢獸',tm:'solar uturn',leg:1,fr:35,
  ls:'1 ember|1 peck|10 wing|20 flwheel|30 slash|35 fly|40 sunny|50 flame|56 roost|60 brave|60 daybreak|75 overheat',
  tx:'站在最高的地方叫一聲，太陽才會起床。冬天會晚一點叫，因為太陽賴床。'});

/* 進化後的學招：照第一型態的表，進化等級以後的往後延一點 */
for (const n of ORDER){
  const s = D[n]; s.stage = 1; s.from = 0;
}
for (const n of ORDER){ const s = D[n]; if (s.to){ const t = D[s.to[0]]; t.from = n; } }
for (const n of ORDER){
  const s = D[n]; if (!s.from) continue;
  const p = D[s.from]; s.stage = p.stage + 1;
  if (!s.ls.length){
    const at = p.to[1] === 'lv' ? p.to[2] : 20;
    s.ls = p.ls.map(([l, id]) => [l > at ? Math.min(99, l + 1 + Math.round((l - at) * .14)) : l, id]);
  }
  s.ls = s.ls.concat(s.ex).sort((x, y) => x[0] - y[0]);
}
for (const n of ORDER){
  const s = D[n]; if (!s.from) s.ls = s.ls.concat(s.ex).sort((x, y) => x[0] - y[0]);
  s.last = !s.to;
  s.xp = Math.round(s.bst * (s.leg ? .5 : s.last ? (s.stage > 2 || !s.from ? .45 : .4) : s.stage > 1 ? .35 : .21));
  // 努力值：給最高的那一項
  let best = 'hp'; for (const k of M.STATS) if (s.bs[k] > s.bs[best]) best = k;
  s.ev = [best, s.leg ? 3 : s.stage];
  // 招式本：每一隻都會的、自己屬性的、另外列的
  const set = new Set(['protect','rest','facade','sub','friend','toxic','gentle']);
  if (n === 28){ set.clear(); }
  else { for (const id of M.TMS) if (s.t.includes(M.MOVES[id].t)) set.add(id); s.tm.forEach(x => set.add(x)); if (s.last && s.bst > 440) set.add('hyper');
    if (s.bs.atk >= 60 && !s.t.includes('gh')) set.add('swords'); if (s.bs.spa >= 60) set.add('calm'); }
  s.tms = M.TMS.filter(x => set.has(x));
}
M.LEGEND = [59, 60, 61];
M.STARTERS = [1, 4, 7];
M.sp = n => D[n];
/* 圖鑑找 id：'songya' → 1 */
M.byId = {}; for (const n of ORDER) M.byId[D[n].id] = n;
})(globalThis.MON = globalThis.MON || {});
