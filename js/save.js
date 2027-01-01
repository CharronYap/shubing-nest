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
/* 存檔讀不出來（12/25）：以前直接當成新遊戲，下一次存檔就把原檔蓋掉，也不說。現在：
   - 每次順利打開，過幾秒把打開時的那一份另外留著（.bak）；讀不出來時用它接回來。
   - 壞掉的那一份原樣放到 .bad，不會被蓋掉。兩種都跟著帳號分開。
   loadNote：''、'back'（用前一份接回來）、'new'（沒有前一份可以接），打開後跳一張小卡說明 */
const BAK='.bak', BAD='.bad';
let loadRaw = null, loadNote = '';
function saveParse(raw){try{const s=JSON.parse(raw);return s&&s.v===1&&s.home?s:null;}catch(e){return null;}}
/* 換存檔要重新整理時（js/account.js useSave），新的那份另外帶一份在這個分頁的暫存（sessionStorage）。
   12/31：手機寫存檔沒有報錯、重新整理後讀到的卻是舊的（空間滿的時候會這樣），就又跟雲端換一次、又重新整理，封面一直閃、進不了家。
   打開時這台的跟帶過來的對不上（base 不同）：表示沒寫進去，用帶過來的那份接著玩，handLost 記下來；對得上就把暫存丟掉。 */
const HAND_KEY = 'shubingNest.hand';
let handLost = false;
function handPut(u,d){try{sessionStorage.setItem(HAND_KEY,JSON.stringify({u,d}));}catch(e){try{sessionStorage.removeItem(HAND_KEY);}catch(e2){}}}
function handTake(raw){
  try{
    const h=JSON.parse(sessionStorage.getItem(HAND_KEY)||'null'); if(!h)return null;
    const d=h.u&&h.u===acctUid()&&h.d&&h.d.v===1&&h.d.home?h.d:null, s=raw&&saveParse(raw);
    if(!d||s&&(s.base||0)===(d.base||0)){sessionStorage.removeItem(HAND_KEY);return null;}
    handLost=true; return d;
  }catch(e){return null;}
}
function loadGame(){
  const k = saveKeyFor(acctUid()); let raw = null;
  try{raw = localStorage.getItem(k);}catch(e){}
  const h = handTake(raw);
  if(h){uid=h.uid||1000;return h;}
  if(!raw)return newGame();
  const s = saveParse(raw);
  if(s){loadRaw=raw;uid=s.uid||1000;return s;}
  try{const o=localStorage.getItem(k+BAD);if(!o||o.length<=raw.length)saveSet(k+BAD,raw,true);}catch(e){}
  let b = null; try{b = saveParse(localStorage.getItem(k+BAK));}catch(e){}
  loadNote = b?'back':'new';
  if(b){uid=b.uid||1000;return b;}
  return newGame();
}
// 寫進這台裝置。放不下時先丟掉備用的那幾份（.bak）再試一次；keep：不丟（正要拿備用的那份來接的時候）
function saveSet(k,v,keep){
  try{localStorage.setItem(k,v);return true;}catch(e){}
  if(keep)return false;
  try{for(let i=localStorage.length-1;i>=0;i--){const n=localStorage.key(i);if(n&&n.startsWith(SAVE_KEY)&&n.endsWith(BAK))localStorage.removeItem(n);}localStorage.setItem(k,v);return true;}catch(e){return false;}
}
const handCard=()=>saveCard('這台裝置存不住進度','進度寫進去之後又不見了，多半是空間滿了。先用雲端的進度接著玩，有連上網路就會存到雲端。空出一些空間，再把小窩關掉重開。');
// 跟存檔有關、一定要看到的事：一張小卡，按「知道了」才收
function saveCard(t,s){
  const o=document.querySelector('.save-note');if(o)o.remove();
  const d=document.createElement('div');d.className='tab-away save-note';d.setAttribute('role','alertdialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',t);
  d.innerHTML='<div class="ta-card"><p class="ta-t"></p><p class="ta-s"></p><button class="ta-go">知道了</button></div>';
  d.querySelector('.ta-t').textContent=t;d.querySelector('.ta-s').textContent=s;d.querySelector('.ta-go').onclick=()=>d.remove();
  (document.getElementById('screen')||document.body).appendChild(d);
  try{d.querySelector('.ta-go').focus({preventScroll:true});}catch(e){}
}
const S = loadGame();
const LAST_T = S.t || 0;   // 這次打開前，最後一次存檔的時間（js/away.js 用來算隔了多久）
const home = S.home, DOLL_N = S.dollN, FURN_OWN = S.furnOwn, WALL_OWN = S.wallOwn, FLOOR_OWN = S.floorOwn;
let saveT, saveLock = false, nestAway = false;   // nestAway：別的分頁打開了小窩，這一頁停下來不再寫（下面 nestTabs）
// S.t：最後一次改動的時間。S.base：這份存檔上一次跟雲端對上的時間（js/account.js 用來判斷誰比較新）
let saveWrote=(()=>{try{return localStorage.getItem(saveKeyFor(acctUid()))!==null;}catch(e){return false;}})();   // 打開時就有存檔，或這一頁寫過了（saveFlush 用）
let saveFail=false;   // 這台寫不進去：只說一次，寫得進去之後再壞才會再說
function writeLocal(){
  if(nestAway)return;S.uid=uid;
  if(handLost)handPut(acctUid(),S);   // 這台寫不住：分頁的暫存也跟著更新，重新整理才接得上
  if(saveSet(saveKeyFor(acctUid()),JSON.stringify(S))){saveWrote=true;saveFail=false;return;}
  if(!saveFail){saveFail=true;saveCard('這台裝置存不下進度','瀏覽器的空間滿了，或是不讓小窩存東西。先不要關掉這一頁，到封面右上角的「存檔備份」存一份。');}
}

function save(){
  if(saveLock)return;
  if(typeof furnAtCheck==='function')furnAtCheck();   // FUR-01：新拿到的家具記下日期（js/furnbook.js）
  if(typeof furnCvSync==='function')furnCvSync();   // FUR-04：房間裡那一件寫上配色（js/furncolor.js）
  S.t = Math.max(Date.now(),(S.base||0)+1);   // 這台的時鐘比較慢時，也要比上次跟雲端對上的時間晚，不然會被當成已經存過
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
// 打開幾秒後：把這次順利讀到的那一份留著備用；讀不出來的話，跳小卡說明
{
  const k=saveKeyFor(acctUid()),u=acctUid();
  setTimeout(()=>{const r=loadRaw;loadRaw=null;if(!r||nestAway)return;try{if(localStorage.getItem(k)!==null)localStorage.setItem(k+BAK,r);}catch(e){}},3000);
  if(handLost)setTimeout(()=>{if(!saveLock)handCard();},900);
  if(loadNote)setTimeout(()=>{if(saveLock)return;
    if(loadNote==='back')saveCard('存檔出了一點問題','上次的存檔讀不出來，先用前一次打開時的進度接回來了。壞掉的那一份還留在這台裝置。');
    else if(u)saveCard('存檔出了一點問題','這台的存檔讀不出來。連上網路之後，會換回雲端的進度。');
    else saveCard('存檔出了一點問題','這台的存檔讀不出來，也沒有前一份可以接。壞掉的那一份還留著，先不要清除瀏覽器資料。有存過備份的話，可以到封面右上角的「存檔備份」拿回來。');
  },u?3500:900);
}
