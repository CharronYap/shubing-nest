/* 存檔：放在這台裝置的瀏覽器（localStorage）。登入雲端帳號後，每個帳號另外一份，再由 js/account.js 同步到雲端 */
const SAVE_KEY = 'shubingNest.v1';          // 沒登入（訪客）的存檔
const ACCT_KEY = 'shubingNest.acct';        // 這台裝置現在用哪個帳號（uid）；沒有 = 訪客
function acctUid(){try{return localStorage.getItem(ACCT_KEY)||'';}catch(e){return '';}}
function saveKeyFor(u){return u?SAVE_KEY+'.u.'+u:SAVE_KEY;}
let uid = 1;
function mk(wall,floor,list){
  const arr=[];
  list.forEach(s=>{const p=s.split(' ');const id=p[0];const kind=FURN[id]?'furn':'doll';
    if(p[1][0]==='>')arr.push({uid:uid++,kind,id,x:0,y:0,sit:p[1].slice(1),seat:+p[2]});
    else arr.push({uid:uid++,kind,id,x:+p[1],y:+p[2],sit:null,seat:0});});
  arr.forEach(it=>{if(typeof it.sit==='string'){const f=arr.find(o=>o.kind==='furn'&&o.id===it.sit);it.sit=f?f.uid:null;}});
  return {wall,floor,items:arr};
}
function newGame(){
  uid = 1;
  return {
    v:1, coins:0, misses:0, wins:0, opened:false, lastDaily:'',
    dollN:{sloth:1,egg:1,dog:1,piggy:1,snoopy:1},
    furnOwn:{bed:1,rug:1,lamp:1,sofa:1,tv:1,table:1,shelf:1,plant:1,tub:1,sink:1,mat:1,towel:1,closet:1},
    wallOwn:{stripe:1,dots:1,sky:1,tile:1}, floorOwn:{wood:1,check:1,mint:1},
    wish:{snack:0,bubble:0},
    clawStyle:'egg',
    day:{date:'',ids:[],done:[],tap:{}},
    album:{met:{},heard:{},cards:{}},   // 相簿：娃娃哪天來、聽過哪幾句（位元）、哪件小事哪天做完
    away:{date:'',picked:0,drops:[],note:null},   // 你不在的時候：今天撿了幾個、地上的小東西、還沒看的便條
    look:{}, closet:['hat.none','outfit.none','outfit.sailor'],   // 衣櫃：每隻穿什麼、擁有哪些（js/wardrobe.js）
    home:{
      living:mk('dots','check',['shelf 14 66','tv 48 63','plant 84 62','sofa 66 82','table 34 90','sloth >sofa 0','piggy 86 94']),
      bed:mk('stripe','wood',['rug 50 89','closet 12 68','bed 32 76','lamp 88 72','dog >bed 1','egg 68 91']),
      bath:mk('tile','mint',['mat 40 91','sink 17 72','tub 64 82','towel 80 34','snoopy >tub 0']),
    },
    uid:0,
  };
}
function loadGame(){
  try{
    const raw = localStorage.getItem(saveKeyFor(acctUid()));
    if(raw){const s=JSON.parse(raw); if(s&&s.v===1&&s.home){uid=s.uid||1000;return s;}}
  }catch(e){}
  return newGame();
}
const S = loadGame();
const LAST_T = S.t || 0;   // 這次打開前，最後一次存檔的時間（js/away.js 用來算隔了多久）
const home = S.home, DOLL_N = S.dollN, FURN_OWN = S.furnOwn, WALL_OWN = S.wallOwn, FLOOR_OWN = S.floorOwn;
let saveT, saveLock = false, nestAway = false;   // nestAway：別的分頁打開了小窩，這一頁停下來不再寫（下面 nestTabs）
// S.t：最後一次改動的時間。S.base：這份存檔上一次跟雲端對上的時間（js/account.js 用來判斷誰比較新）
let saveWrote=(()=>{try{return localStorage.getItem(saveKeyFor(acctUid()))!==null;}catch(e){return false;}})();   // 打開時就有存檔，或這一頁寫過了（saveFlush 用）
function writeLocal(){if(nestAway)return;S.uid=uid;try{localStorage.setItem(saveKeyFor(acctUid()),JSON.stringify(S));saveWrote=true;}catch(e){}}
function save(){
  if(saveLock)return;
  if(typeof furnAtCheck==='function')furnAtCheck();   // FUR-01：新拿到的家具記下日期（js/furnbook.js）
  if(typeof furnCvSync==='function')furnCvSync();   // FUR-04：房間裡那一件寫上配色（js/furncolor.js）
  S.t = Date.now();
  clearTimeout(saveT);
  saveT = setTimeout(()=>{saveT=0;writeLocal();if(window.onNestSave)window.onNestSave();},250);
}
// 離開頁面、切到背景時：還排著的存檔馬上寫（12/20 除錯：存檔會等 0.25 秒才寫，這段時間剛好關掉、重新整理或被手機收掉，最後那一步就沒存到）
// 這一頁寫過、現在卻找不到存檔：是被刻意清掉的（清除網站資料、測試先清再重新整理），不要在離開時又寫回去
function saveFlush(){if(!saveT||saveLock)return;clearTimeout(saveT);saveT=0;try{if(saveWrote&&localStorage.getItem(saveKeyFor(acctUid()))===null)return;}catch(e){}writeLocal();if(window.onNestSave)window.onNestSave();}
addEventListener('pagehide',saveFlush);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveFlush();});
// 換帳號或拿雲端的存檔來用之前：停掉還排著的存檔，免得舊的內容蓋回去
function lockSave(){saveLock=true;clearTimeout(saveT);}
function todayStr(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
// 12/20：同一台電腦開兩個分頁玩，兩邊會互相蓋存檔（舊分頁的進度把新分頁的蓋回去，登入的話雲端也跟著）。
// 新分頁一打開就在 localStorage 寫一個記號，其他分頁收到 storage 事件就停下來：不再寫存檔、不再傳雲端，
// 蓋一層「小窩在別的分頁打開了」。按「在這裡繼續」重新整理：讀進最新的存檔，換成另一頁停下來。
const NEST_TAB_K = 'shubingNest.tab', NEST_TAB_ID = Math.random().toString(36).slice(2);
function nestTabAway(){
  if(nestAway)return;
  lockSave();nestAway=true;
  if(typeof pushT!=='undefined')try{clearTimeout(pushT);}catch(e){}
  document.querySelectorAll('audio,video').forEach(a=>{try{a.pause();}catch(e){}});
  const d=document.createElement('div');d.className='tab-away';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.innerHTML='<div class="ta-card"><p class="ta-t">小窩在別的分頁打開了</p><p class="ta-s">兩邊一起玩會互相蓋掉進度，這一頁先停下來。</p><button class="ta-go">在這裡繼續</button></div>';
  d.querySelector('.ta-go').onclick=()=>location.reload();
  (document.getElementById('screen')||document.body).appendChild(d);
}
try{localStorage.setItem(NEST_TAB_K,NEST_TAB_ID+' '+Date.now());}catch(e){}
addEventListener('storage',e=>{if(e.key===NEST_TAB_K&&e.newValue&&e.newValue.split(' ')[0]!==NEST_TAB_ID)nestTabAway();});
