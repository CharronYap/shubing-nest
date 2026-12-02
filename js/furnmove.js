/* 會動的家具（FUR-02，2026-12-03）
   用現有的家具，不加新圖，只讓其中一部分慢慢動：
   - 摩天輪燈：輪子慢慢轉，小車一直朝下（js/furn4.js 的 fmv-wheel、fmv-cab）
   - 營火燈：火苗一閃一閃（js/paper.js 的 fmv-fire）
   - 小帳篷：頂上的小旗子飄（fmv-flag）
   - 星球燈：外面那一圈環慢慢擺（fmv-ring）
   - 吊燈串：晚上或關燈的時候，燈泡輪流亮暗（fmv-bulb）
   - 魚缸本來就會動（魚游、泡泡），照舊；關掉小動畫時魚缸也停
   動的都不是座位：娃娃坐的地方（木馬搖椅、帳篷門口）不動，坐在上面的娃娃不會跟家具分開。木馬搖椅整隻搖會跟坐在上面的娃娃錯開，所以這一版不搖。
   - 只在房間裡動（.it 底下）；收納架、家具收藏的小圖、拍照、明信片都是靜的。
   - 系統設定「減少動態效果」時一律不動；小屋地圖最下面也可以關（記在這台裝置，不進存檔）。 */
const FMV_KEY = 'shubingNest.furnMove';
let fmvOn = true;
try { fmvOn = localStorage.getItem(FMV_KEY) !== '0'; } catch (e) {}
const fmvApply = () => document.documentElement.classList.toggle('fmv-off', !fmvOn);
fmvApply();
function fmvToggleHTML(){
  return `<div class="roam-sw"><span>家具的小動畫</span><button class="roam-tg ${fmvOn ? 'on' : ''}" data-fmv="${fmvOn ? 0 : 1}" role="switch" aria-checked="${fmvOn}" aria-label="家具的小動畫">${fmvOn ? '開' : '關'}</button></div>`;
}
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-fmv]'); if (!b) return;
  fmvOn = b.dataset.fmv === '1';
  try { localStorage.setItem(FMV_KEY, fmvOn ? '1' : '0'); } catch (err) {}
  fmvApply();
  toast(fmvOn ? '家具的小動畫打開了' : '家具的小動畫關掉了');
  if (typeof mapOpen === 'function') mapOpen();
});
