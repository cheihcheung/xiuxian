// 把 v0.6 资源百艺生灵图鉴（Markdown 表格）解析为结构化 JSON，供模拟器与后续游戏直接复用。
// 用法：node simulator/tools/import_compendium.js
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const SRC = path.join(ROOT, '百脉一炉_v0.6_资源百艺生灵图鉴.md');
const OUT = path.join(ROOT, 'simulator', 'data', 'compendium.json');

const CATS = {
  LQ: '灵气', XG: '心法', SF: '术法', MS: '秘术禁术', CAO: '灵草灵植', DAN: '丹药',
  LU: '炉器', HY: '火焰', FU: '灵符', FB: '符宝', ZH: '阵法', CAI: '灵材',
  WEN: '器纹', BAO: '灵宝装备', CH: '灵宠', QS: '契兽', XC: '仙宠终态',
  SH: '野生妖兽', LT: '特殊灵体', SHI: '灵食', HUI: '回元灰'
};

const lines = fs.readFileSync(SRC, 'utf8').split(/\r?\n/);
const items = [];
const seen = new Set();
let dup = 0;

for (const line of lines) {
  if (!line.startsWith('|')) continue;
  const cells = line.split('|').slice(1, -1).map(s => s.trim());
  if (cells.length < 3) continue;
  const m = cells[0].match(/^(★?)\s*([A-Z]{1,4})-(\d+[A-Za-z]?)$/);
  if (!m) continue;
  // 表头行形如 | CAO-001 | id, name, tier, quality, element, ...（逗号串）不在行首 |ID|，不会误入
  const prefix = cells[1] ? '' : '';
  const fullIdRaw = cells[0].replace('★', '').trim();
  const pre = fullIdRaw.replace(/-\d+[A-Za-z]?$/, '');
  if (!CATS[pre]) continue;
  if (seen.has(fullIdRaw)) { dup++; continue; }
  seen.add(fullIdRaw);
  const canon = cells[1].startsWith('★');
  const name = (cells[1] || '').replace(/^★/, '').trim();
  const rest = cells.slice(2);
  items.push({ id: fullIdRaw, prefix: pre, category: CATS[pre], canon, name, raw: rest });
}

const counts = {};
for (const it of items) counts[it.category] = (counts[it.category] || 0) + 1;

const out = {
  source: '百脉一炉_v0.6_资源百艺生灵图鉴.md',
  note: '自动解析产物；raw 为原表从第 3 列起的单元格（列义随类别不同）；★=canon。',
  counts,
  total: items.length,
  items
};
fs.writeFileSync(OUT, JSON.stringify(out, null, 1), 'utf8');
console.log('parsed', items.length, 'items; dup skipped', dup);
console.log(counts);
