/* 劇情走到哪、那時候應該到得了哪裡（tools/mon/check.cjs 用） */
module.exports = M => [
  {n: '剛起床', fl: {begun: 1}, yes: ['home1', 'nest', 'lab', 'nestA', 'nestB'], no: ['r1']},
  {n: '選好第一隻、打完皮蛋', fl: {note: 1, pidan1: 1, pidanlab: 1, prof1: 1, mine: 1, sball0: 1, sball1: 1, star: 1, riv: 2, dex: 1, rival1: 1, shoes: 1}, yes: ['r1', 'pillow', 'yarn', 'restA', 'shopA'], no: ['gym1', 'line']},
  {n: '示範抓完', fl: {demo: 1, mayor1: 1, pil1: 1}, yes: ['yarn'], no: ['gym1', 'line']},
  {n: '大鐘拿回來', fl: {yg1: 1, t_yga: 1, t_ygb: 1, yclock: 1, clock: 1, g1a: 1, g1b: 1}, yes: ['gym1'], no: ['line']},
  {n: '一號徽章、小剪刀', badge: [0], cut: 1, yes: ['line'], no: ['port']},
  {n: '曬衣坡皮蛋', fl: {rival2: 1}, yes: ['port', 'restB', 'shopB', 'light'], no: ['bath', 'gym2', 'cave1', 'seahut']},
  {n: '澡堂門口的人睡著', fl: {bathin: 1, platy1: 1}, yes: ['bath'], no: ['gym2']},
  {n: '水變回來、小夜燈', fl: {bathok: 1}, lamp: 1, yes: ['gym2', 'cave1'], no: ['mud', 'seahut']},
  {n: '二號徽章、泡澡桶', badge: [0, 1], tub: 1, yes: ['sea', 'seahut', 'cave2', 'mud', 'restC', 'shopC'], no: ['gym3', 'cotton']},
  {n: '找到彈跳豬', fl: {mood1: 1}, yes: ['gym3'], no: ['cotton']},
  {n: '三號徽章', badge: [0, 1, 2], fl: {mudclear: 1}, yes: ['cotton'], no: ['snow']},
  {n: '稿紙找齊', fl: {snp1: 1, pg1: 1, pg2: 1, pg3: 1, plane: 1}, yes: ['snow', 'ice1', 'lodge'], no: ['cloud']},
  {n: '雪山皮蛋', fl: {rival3: 1}, yes: ['cloud']},
];
