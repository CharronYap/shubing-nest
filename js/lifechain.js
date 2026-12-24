/* 連續的生活動作、家具互動（2026-12-25，P1 第一批）。機制在 js/lifeact.js，這裡只放內容。
   使用者的改善計畫：「增加有前後關係的行為組合……每段活動應有合理的觸發條件、中止條件及結束狀態」「將適合互動的家具分別設定……家具本身的動畫」。
   一、連續動作：一件事分幾步做完（泡茶 → 端到桌上 → 慢慢喝）。寫在 LIFE_ACTS 裡，多一個 steps：
     每一步：furn 去哪一件家具旁邊（一間要有其中一件）｜any:1 哪個空位都可以坐｜same:1 跟上一步同一件｜at:'win' 窗邊｜都沒寫就在原地
             sit:1 坐上去｜side 站哪一邊（-1 左、1 右）｜opt:1 沒有那件家具就跳過這一步｜here:1 沒有就在原地做
             carry 走過去的路上拿著什麼｜prop、mark、fx、hold、L 跟 LIFE_ACTS 一樣｜fu 家具自己怎麼動（css/life.css 的 lf-u-）
             idle 先做一個原地小動作｜call:1 叫一隻朋友過來（來了的那隻說 LIFE_COME）｜out:1 走去別間
     中途被點、被拖、開演、換房間、睡覺時間到、家具被搬走：都從 lifeEnd 收掉，不會留東西在手上。
   二、家具互動：九隻的陪伴家具（js/buddy.js）各一種，加上檯燈、洗手台、玩具箱、小鴨、畫架。
   只動畫面，不給幣、不存檔。台詞照每一隻原本的個性。 */
Object.assign(SKFX_PROP, {
  plate: ['<svg viewBox="0 0 34 24"><ellipse cx="17" cy="18" rx="15.500" ry="4.800" fill="#fffaf0"/><ellipse cx="17" cy="17.200" rx="10.500" ry="2.800" fill="#efe2cf"/><circle cx="12" cy="12" r="5.500" fill="#e0a45c"/><circle cx="21.500" cy="12" r="5.500" fill="#d9944a"/><g fill="#7a4a2a"><circle cx="10.500" cy="10.500" r="1.200"/><circle cx="13.500" cy="13" r="1.200"/><circle cx="20" cy="12.500" r="1.200"/><circle cx="23.300" cy="10.300" r="1.200"/></g></svg>', 'hand'],
  cloth: ['<svg viewBox="0 0 32 24"><path d="M3 6q7-4 13-1t13 0q1 7-1 14-7 3-13 0T3 20q-2-7 0-14z" fill="#8fd3ef"/><path d="M6 10q6-3 11 0t10 0M5.500 15q6-3 11 0t10 0" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round" opacity=".8"/></svg>', 'hand'],
  towel: ['<svg viewBox="0 0 26 30"><path d="M4 3h18v23H4z" fill="#ffb3c4"/><path d="M4 8h18M4 21h18" stroke="#fffaf0" stroke-width="2.400"/><path d="M6 26v3M10 26v3M14 26v3M18 26v3" stroke="#ff8aa3" stroke-width="1.600" stroke-linecap="round"/></svg>', 'hand'],
  crayon: ['<svg viewBox="0 0 30 26"><path d="M8 21L23 6l4 4-15 15z" fill="#ff8a66"/><path d="M8 21l4 4-7 1.500z" fill="#8a5a45"/><path d="M12 17l4 4M19 10l4 4" stroke="#fffaf0" stroke-width="1.800"/></svg>', 'hand'],
  crown: ['<svg viewBox="0 0 34 24"><path d="M4 20L2 6l8 6 7-10 7 10 8-6-2 14z" fill="#ffd34d"/><path d="M4 20h26" stroke="#e6a92a" stroke-width="3" stroke-linecap="round"/><circle cx="17" cy="14" r="2.200" fill="#ff6b8a"/><circle cx="9" cy="15.500" r="1.600" fill="#7fb8c9"/><circle cx="25" cy="15.500" r="1.600" fill="#7fb8c9"/></svg>', 'head'],
});
Object.assign(CBFX_SVG, {
  bubble: () => [0, 1, 2, 3].map(i => `<b class="cbbub n${i}"></b>`).join(''),
  lamp: () => '<b class="cblamp"></b>',
  toys: () => '<b class="cbtoy n0"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.500" fill="#ff8a66"/><path d="M2 8q8 5 16 0" stroke="#fffaf0" stroke-width="2.400" fill="none"/></svg></b><b class="cbtoy n1"><svg viewBox="0 0 20 20"><rect x="2" y="2" width="16" height="16" rx="3" fill="#7fb8c9"/><path d="M10 5.500l1.600 3 3.200.400-2.400 2.200.700 3.300-3.100-1.700-3.100 1.700.700-3.300-2.400-2.200 3.200-.400z" fill="#fffaf0"/></svg></b>',
  doodle: () => '<b class="cbdoo"><svg viewBox="0 0 46 40"><path d="M5 30q4-22 12-10t10-6 6 14 8-12" fill="none" stroke="#ff8a66" stroke-width="3" stroke-linecap="round" pathLength="100"/></svg></b>',
  orbit: () => '<b class="cborb"><i><svg viewBox="0 0 24 18"><path d="M2 9L22 2l-5 14-5-4-3 4-1-6z" fill="#fffaf0"/><path d="M8 10L22 2 12 12" fill="#e0d3c0"/></svg></i></b>',
});
const LIFE_NOSIT = ['tub', 'mudtub', 'swimring', 'carousel', 'rockhorse', 'trunk'];   // 有位子，但不會坐在上面看書的
const LIFE_TABLE = ['table', 'puddingtable', 'dinetable', 'stumptable', 'cafebar'];
LIFE_ACTS.push(
  /* ---------- 連續動作 ---------- */
  {id: 'c-tea', quiet: 1, who: {sloth: 4, snoopy: 3, platy: 2, piggy: 2}, steps: [
    {furn: ['stove', 'espresso', 'cafebar', 's2_coffee'], fx: 'steam', hold: 7, L: {sloth: ['我來泡茶，水慢慢燒喔。'], snoopy: ['寫作之前，先泡一杯。'], platy: ['水熱了，咕嚕咕嚕的。'], piggy: ['茶葉一次放三片，剛剛好。']}},
    {furn: LIFE_TABLE, here: 1, carry: 'tea', prop: 'tea', mark: 'heart', hold: 12, L: {sloth: ['小口小口喝，才不會燙到。', '茶香香的，今天就這樣坐一下。'], snoopy: ['第一口最好，後面都是在回味。'], platy: ['熱熱的，我先看它冒煙。'], piggy: ['在家喝，比外面便宜多了。']}}]},
  {id: 'c-snack', who: {nyanko: 4, dog: 3, moodeng: 3, egg: 2, dino: 2}, steps: [
    {furn: ['fridge', 'snackcab', 'cakecab', 's2_breadcase', 'egm_breadoven'], fu: 'hop', hold: 5, L: {nyanko: ['本大爺看看今天有什麼。'], dog: ['汪！找到餅乾了！'], moodeng: ['點心在哪裡！！'], egg: ['都起來了，順便拿一點。'], dino: ['嘿嘿，趁現在沒人。']}},
    {furn: LIFE_TABLE, here: 1, carry: 'plate', prop: 'plate', mark: 'heart', hold: 11, L: {nyanko: ['端好了。誰都不准碰。', '哼，味道還可以，再一塊。'], dog: ['我有端好！一塊都沒掉！'], moodeng: ['開動！！全部都是我的！！'], egg: ['端過來就好累。先吃一口。'], dino: ['嘿嘿，留一塊藏起來。']}}]},
  {id: 'c-read', quiet: 1, who: {snoopy: 4, piggy: 2, sloth: 3, nyanko: 1, platy: 1}, steps: [
    {furn: ['shelf', 'tallshelf', 's2_bookcart'], hold: 5, L: {snoopy: ['今天該讀哪一本呢。'], piggy: ['上次看到第幾頁，我有記。'], sloth: ['這本好像還沒看完耶。'], nyanko: ['哼，挑一本有魚的。'], platy: ['這本藍色的，好像水喔。']}},
    {any: 1, sit: 1, here: 1, carry: 'book', prop: 'book', hold: 15, L: {snoopy: ['這一段寫得不錯，差我一點點。'], piggy: ['看書不用錢，多看一點。'], sloth: ['一頁一頁慢慢看喔。'], nyanko: ['字好多。本大爺看圖就好。'], platy: ['他們住的池塘好大喔。']}},
    {mark: 'zzz', hold: 8, L: {snoopy: ['先看到這裡，結局留給明天。'], piggy: ['看完了，記一下頁數。'], sloth: ['書先放旁邊，眼睛休息一下。'], nyanko: ['看書果然會想睡。'], platy: ['闔起來了，故事還在裡面嗎？']}}]},
  {id: 'c-hand', who: {platy: 3, sloth: 2, piggy: 2, moodeng: 2, dog: 1}, steps: [
    {furn: ['sink'], fx: 'bubble', hold: 7, L: {platy: ['泡泡好多，手不見了。'], sloth: ['手心手背都要洗到喔。'], piggy: ['店長的手要乾乾淨淨。'], moodeng: ['水！！好多水！！'], dog: ['汪！泡泡會飛！']}},
    {furn: ['towel'], opt: 1, wallOk: 1, prop: 'towel', mark: 'spark', hold: 6, L: {platy: ['擦乾了，還是有一點濕濕的。'], sloth: ['擦一擦，香香的。'], piggy: ['水龍頭關好了，水也要錢。'], moodeng: ['擦好了！！給你看！！'], dog: ['甩一甩就乾了！']}}]},
  {id: 'c-bath', who: {platy: 3, moodeng: 3, sloth: 2, dog: 1, egg: 1}, steps: [
    {furn: ['tub', 'mudtub'], sit: 1, fx: 'bubble', mark: 'note', hold: 15, L: {platy: ['泡在水裡，什麼都不用想。'], moodeng: ['水是我的！！全部都是！！'], sloth: ['水溫剛剛好，好舒服喔。'], dog: ['汪！我只洗一下下喔！'], egg: ['浮著就好，不用出力。']}},
    {furn: ['towel', 'mat'], here: 1, wallOk: 1, on: 1, prop: 'towel', mark: 'spark', hold: 7, L: {platy: ['擦乾的時候最捨不得了。'], moodeng: ['我亮亮的！！'], sloth: ['耳朵後面也要擦乾喔。'], dog: ['甩水！大家小心！'], egg: ['好了。可以躺回去了。']}},
    {out: 1}]},
  {id: 'c-wipe', day: 1, who: {sloth: 3, piggy: 3, platy: 1}, steps: [
    {furn: LIFE_TABLE, side: -1, prop: 'cloth', hold: 6, L: {sloth: ['桌上有餅乾屑，我擦一下喔。'], piggy: ['誰吃完沒有擦桌子。'], platy: ['我從這一邊開始擦。']}},
    {same: 1, side: 1, carry: 'cloth', prop: 'cloth', mark: 'spark', hold: 7, L: {sloth: ['這邊也擦好了，亮亮的耶。'], piggy: ['乾淨了，看起來貴了三倍。'], platy: ['兩邊一樣亮了，對嗎？']}}]},
  {id: 'c-rain', rain: 1, quiet: 1, who: {platy: 4, sloth: 3, dog: 2, snoopy: 2}, steps: [
    {at: 'win', hold: 6, L: {platy: ['雨滴在窗戶上賽跑。'], sloth: ['外面下雨了耶。'], dog: ['汪！天空在滴水！'], snoopy: ['雨天，適合寫一個長長的故事。']}},
    {call: 1, mark: 'note', hold: 13, L: {platy: ['你也來看，這一滴最快。'], sloth: ['過來一起看，這邊位子很大。'], dog: ['快來快來！一起看！'], snoopy: ['來得正好，故事裡缺一個人。']}}]},
  {id: 'c-morn', am: 1, who: {sloth: 3, dog: 3, piggy: 3, platy: 2, snoopy: 2, moodeng: 2}, steps: [
    {idle: 'yawn', hold: 4, L: {sloth: ['伸個懶腰，慢慢來喔。'], dog: ['汪！早安！'], piggy: ['早起的店長有錢賺。'], platy: ['嗯……天亮了嗎？'], snoopy: ['新的一天，新的一頁。'], moodeng: ['我醒了！！']}},
    {at: 'win', mark: 'spark', hold: 9, L: {sloth: ['今天的太陽也慢慢出來了。'], dog: ['外面看起來好好玩！'], piggy: ['看一下天氣，再決定賣什麼。'], platy: ['外面亮亮的，像水面。'], snoopy: ['天氣不錯，可以起飛。'], moodeng: ['太陽！！看我！！']}},
    {out: 1}]},
  /* ---------- 家具互動 ---------- */
  {id: 'lamp', furn: ['lamp', 'lollilamp', 'shelllamp', 'readlamp', 'starlight', 'moonlamp', 'egm_tuliplamp', 'egm_moonlamp'], night: 1, quiet: 1, fx: 'lamp', hold: 12, who: {sloth: 2, platy: 2, snoopy: 2, dino: 1},
    L: {sloth: ['開一盞小燈，晚上就不黑了。'], platy: ['這裡亮亮的，我站近一點。'], snoopy: ['燈光就位，主角進場。'], dino: ['我才沒有怕黑，只是路過。']}},
  {id: 'toybox', furn: ['toybox'], day: 1, fx: 'toys', fu: 'hop', hold: 10, who: {dog: 3, moodeng: 3, dino: 2, sloth: 1},
    L: {dog: ['汪！球在最下面！', '先玩這個，再玩那個！'], moodeng: ['全部倒出來！！'], dino: ['嘿嘿，藏一個在你枕頭下面。'], sloth: ['玩完要記得放回去喔。']}},
  {id: 'duck', furn: ['duck'], fu: 'bob', mark: 'note', hold: 9, who: {platy: 3, moodeng: 2, nyanko: 1},
    L: {platy: ['你的嘴巴跟我好像喔。', '你今天有游泳嗎？'], moodeng: ['你叫一聲！！換我叫！！'], nyanko: ['哼，這隻鴨子不會跑。']}},
  {id: 'treasure', furn: ['treasurebox'], fu: 'hop', fx: 'twinkle', hold: 11, who: {dog: 5, dino: 1},
    L: {dog: ['汪！拖鞋還在！一隻都沒少！', '這個也藏進去，不要告訴別人！', '寶物要每天聞一聞！'], dino: ['嘿嘿，我只看一眼。']}},
  {id: 'bop', furn: ['bopbag'], loud: 1, fu: 'swing', mark: 'huff', hold: 9, who: {moodeng: 5, dog: 1},
    L: {moodeng: ['看招！！再來！！', '它又站起來了！！', '打完了！！現在不氣了！！'], dog: ['汪！它跟我玩！']}},
  {id: 'doodle', furn: ['doodleeasel', 'egm_easel'], day: 1, prop: 'crayon', fx: 'doodle', hold: 13, who: {dino: 5, sloth: 1, platy: 1},
    L: {dino: ['嘿嘿，這是你，眼睛畫大一點。', '再加一條尾巴，好了。', '這張不可以給別人看。'], sloth: ['畫一片葉子，再畫一片。'], platy: ['我畫的是水，看得出來嗎？']}},
  {id: 'costume', furn: ['costumerack'], prop: 'crown', mark: 'spark', hold: 12, who: {snoopy: 5, dino: 1},
    L: {snoopy: ['今天演國王，請對我敬禮。', '這頂戴起來，台詞就想到了。', '觀眾在哪裡，我準備好了。'], dino: ['嘿嘿，龍也可以當國王。']}},
  {id: 'globe', furn: ['deskglobe'], fx: 'orbit', hold: 12, who: {piggy: 5, snoopy: 1},
    L: {piggy: ['從這裡到這裡，機票要算一下。', '這個地方的點心，我知道哪家便宜。', '不要用手指戳，會迷路。'], snoopy: ['王牌飛行員，正在挑下一站。']}},
  {id: 'snail', furn: ['snailclock'], wallOk: 1, quiet: 1, fu: 'sway', mark: 'dots', hold: 12, who: {platy: 5, sloth: 1},
    L: {platy: ['它走一格，我也等一格。', '現在是幾點呢，不急。', '蝸牛你好，今天也慢慢來。'], sloth: ['這個時鐘的速度，我喜歡。']}},
  {id: 'leafnap', furn: ['leafrug'], on: 1, quiet: 1, mark: 'dots', hold: 14, who: {sloth: 5},
    L: {sloth: ['在葉子上發呆，最剛好了。', '想到一半，忘記在想什麼了耶。', '風吹過來的時候，就當作在樹上。']}},
  {id: 'dnd', furn: ['dndsign'], wallOk: 1, quiet: 1, fu: 'sway', mark: 'zzz', hold: 12, who: {egg: 5},
    L: {egg: ['牌子掛好了。請勿打擾。', '上面寫什麼不重要，不要叫我就好。']}},
  {id: 'c-cushion', quiet: 1, who: {nyanko: 5}, steps: [
    {furn: ['napcushion'], sit: 1, mark: 'zzz', hold: 16, L: {nyanko: ['這個坐墊，本大爺坐剛好。', '午睡時間。點心來了再叫我。']}}]},
);
LIFE_ACTS.forEach(a => { a.L = a.L || {}; });   // 分步驟的台詞寫在每一步裡
// 被叫過來一起看的那一隻說的
const LIFE_COME = {
  sloth: ['來了來了，我走比較慢喔。'], egg: ['看完可以在這裡躺嗎。'], dog: ['汪！我來了！'], moodeng: ['我也要看！！讓我看！！'], nyanko: ['哼，剛好路過而已。'],
  dino: ['嘿嘿，我數到第幾滴了？'], snoopy: ['這個畫面，我寫進書裡。'], piggy: ['看雨不用錢，可以。'], platy: ['真的耶，好多水。'],
};
