/* 在 node 裡載入夢獸的純邏輯檔（資料、引擎），給其他工具用 */
const path = require('path'), root = path.join(__dirname, '..', '..', 'js', 'mon');
module.exports = (...more) => { for (const f of ['data', 'dex', 'core', 'battle', 'duo', ...more]) require(path.join(root, f + '.js')); return globalThis.MON; };
