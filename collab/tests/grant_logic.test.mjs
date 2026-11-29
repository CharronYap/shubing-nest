// collab/nest/collab-grant.js 的單元測試（Claude B）：node collab/tests/grant_logic.test.mjs
import assert from 'node:assert/strict';
import { NEST_GIFTS, pendingGifts, grantGifts, giftText } from '../nest/collab-grant.js';
const known = () => true, ids = l => l.map(x => x.id).join(',');
let n = 0; const t = (name, f) => { f(); n++; console.log('ok', name); };
t('沒過關不送', () => assert.equal(pendingGifts({ 174: 3, 209: 3 }, {}, known).length, 0));
t('175 有星星送展示架（數字 key）', () => assert.equal(ids(pendingGifts({ 175: 1 }, {}, known)), 'egg-dino-175'));
t('210 有星星送夜燈（Firestore 的字串 key）', () => assert.equal(ids(pendingGifts({ '210': 2 }, {}, known)), 'egg-moon-210'));
t('兩章都過送兩件', () => assert.equal(pendingGifts({ 175: 3, 210: 3 }, {}, known).length, 2));
t('三章都過送三件', () => assert.equal(pendingGifts({ 145: 1, 175: 3, 210: 3 }, {}, known).length, 3));
t('0 星不算過關', () => assert.equal(pendingGifts({ 175: 0 }, {}, known).length, 0));
t('領過的不再送', () => assert.equal(ids(pendingGifts({ 175: 3, 210: 3 }, { 'egg-dino-175': 1 }, known)), 'egg-moon-210'));
t('家具還沒接進小窩不送', () => assert.equal(pendingGifts({ 175: 3 }, {}, id => id !== 'egm_dinoshelf').length, 0));
t('壞資料不會壞', () => { assert.equal(pendingGifts(null, null, known).length, 0); assert.equal(pendingGifts({ 175: 'x' }, 'x', known).length, 0); });
t('發兩次結果一樣（不重複入帳）', () => {
  globalThis.S = {}; globalThis.FURN_OWN = {}; let saves = 0; globalThis.save = () => { saves++; };
  const stars = { 175: 3, 210: 1 };
  grantGifts(pendingGifts(stars, S.collabGot, known), 111);
  const again = grantGifts(pendingGifts(stars, S.collabGot, known), 222);
  assert.deepEqual(FURN_OWN, { egm_dinoshelf: 1, egm_moonlamp: 1 });
  assert.deepEqual(S.collabGot, { 'egg-dino-175': 111, 'egg-moon-210': 111 });
  assert.equal(again.length, 0); assert.equal(saves, 1);
});
t('表的內容', () => assert.equal(NEST_GIFTS.map(x => `${x.id}:${x.level}:${x.furn}`).join(), 'egg-dino-175:175:egm_dinoshelf,egg-moon-210:210:egm_moonlamp,egg-honey-145:145:egm_hivelamp,egg-bread-190:190:egm_breadoven,egg-library-185:185:egm_readchair'));
t('185 有星星送閱讀椅', () => assert.equal(pendingGifts({ 185: 3 }, {}, () => true).map(x => x.furn).join(), 'egm_readchair'));
t('190 有星星送麵包窯', () => assert.equal(pendingGifts({ '190': 1 }, {}, () => true).map(x => x.furn).join(), 'egm_breadoven'));
t('145 有星星送蜂巢燈', () => assert.equal(pendingGifts({ 145: 2 }, {}, () => true).map(x => x.furn).join(), 'egm_hivelamp'));
t('通知的字', () => assert.equal(giftText(NEST_GIFTS[1]), '蛋蛋島的月亮島過關了，寄來「月亮島夜燈」！在家具收納架裡。'));
console.log(`${n} passed`);
