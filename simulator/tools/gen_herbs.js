// 从 compendium.json 生成 data/items_herbs.json（全部 CAO 灵草/辅料 + HUI 回元灰）
// 用法：node simulator/tools/gen_herbs.js
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'data');
const C = JSON.parse(fs.readFileSync(path.join(dir, 'compendium.json'), 'utf8'));

const CN = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
// 品阶价格基数（下品，灵石当量）；v0.8 §5 + v0.9 §5
const BASE = [1.5, 1.5, 4, 10, 25, 65, 160, 400, 1000, 2500]; // index 0=辅料/特殊

function parseTier(t) {
  const m = t.match(/([一二三四五六七八九])阶/);
  if (m && !/超九阶/.test(t)) return CN[m[1]];
  if (/超九阶|九阶/.test(t)) return 9;
  return 0; // 辅料/特殊
}

const herbs = [];
for (const it of C.items) {
  if (it.prefix === 'CAO') {
    const tier = parseTier(it.raw[0] || '');
    const base = BASE[tier] || 1.5;
    const isMat = /辅料|特殊/.test(it.raw[0] || '') && tier === 0;
    const buy = Math.max(1, Math.round(base * 1.8));
    const sell = Math.max(1, Math.round(base * 0.9));
    herbs.push({
      id: it.id, name: it.name, tier, tierText: it.raw[0], element: it.raw[1] || '', canon: it.canon,
      priceBuy: buy, priceSell: sell, material: isMat,
      desc: (it.raw[2] || '').slice(0, 60), usage: (it.raw[3] || '').slice(0, 80)
    });
  }
}
const ash = C.items.filter(i => i.prefix === 'HUI').map(i => ({
  id: i.id, name: i.name, tier: 0, tierText: '回元灰', element: '灰', canon: i.canon,
  priceBuy: 0, priceSell: 1, material: true,
  desc: (i.raw[2] || '').slice(0, 50), usage: (i.raw[1] || '').slice(0, 60)
}));

const out = {
  meta: {
    name: '百脉一炉 · 灵草灵植与回元灰（自动生成）', version: '1.0',
    source: 'compendium.json CAO/HUI + v0.8 §5 品阶价格基数',
    note: 'priceBuy=中品买入价；priceSell=卖出价；tier 0 = 辅料/特殊。'
  },
  herbs: herbs.concat(ash)
};
fs.writeFileSync(path.join(dir, 'items_herbs.json'), JSON.stringify(out, null, 1), 'utf8');
console.log('herbs.json:', herbs.length, 'herbs +', ash.length, 'ash');
console.log('sample:', JSON.stringify(herbs[0]), JSON.stringify(herbs.find(h => h.id === 'CAO-083')));
