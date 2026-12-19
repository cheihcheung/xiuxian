// 构建单文件网页模拟器：data/*.json + engine/engine.js + ui/template.html → 百脉一炉模拟器.html
// 用法：node simulator/tools/build.js
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const DATA_FILES = ['realms', 'world', 'origins', 'items_herbs', 'items_pills', 'items_recipes', 'items_techniques', 'items_treasures', 'items_flames', 'items_pets', 'enemies', 'quests', 'events', 'endings', 'abode', 'fu', 'sect', 'foods', 'adventures', 'events_choice', 'furnace', 'items_forge', 'story', 'compendium'];
const data = {};
for (const n of DATA_FILES) data[n] = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', n + '.json'), 'utf8'));

function escScript(s) {
  return s.replace(/<\/script/gi, '<\\/script').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}
const dataJson = escScript(JSON.stringify(data));
const engine = escScript(fs.readFileSync(path.join(ROOT, 'engine', 'engine.js'), 'utf8'));
let html = fs.readFileSync(path.join(ROOT, 'ui', 'template.html'), 'utf8');
if (html.indexOf('/*__DATA__*/null') < 0 || html.indexOf('/*__ENGINE__*/') < 0) throw new Error('template placeholders missing');
html = html.replace('/*__DATA__*/null', () => dataJson);
html = html.replace('/*__ENGINE__*/', () => engine);
const out = path.join(ROOT, '百脉一炉模拟器.html');
fs.writeFileSync(out, html, 'utf8');
console.log('built', out, (html.length / 1024).toFixed(1) + ' KB');
console.log('data.json size', (dataJson.length / 1024).toFixed(1) + ' KB; engine', (engine.length / 1024).toFixed(1) + ' KB');
