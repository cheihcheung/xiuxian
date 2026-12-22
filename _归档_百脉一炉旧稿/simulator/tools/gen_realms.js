// 生成 simulator/data/realms.json（九境九十级：每境 10 级；E(L)/A(L)/寿元/道试/年龄段/系数）
// 标准修仙九境：炼气 → 筑基 → 金丹 → 元婴 → 化神 → 炼虚 → 合体 → 大乘 → 渡劫
// Lv1–10 炼气 / 11–20 筑基 / 21–30 金丹 / 31–40 元婴 / 41–50 化神 / 51–60 炼虚 / 61–70 合体 / 71–80 大乘 / 81–90 渡劫
// 用法：node simulator/tools/gen_realms.js
const fs = require('fs');
const path = require('path');

const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

// 每境 10 级的设定：寿元、能量形态、道试（突破进入下一境的门槛 Lv = 下一境首级）
const realms = [
  { id: 'fanren', name: '凡人', lvFrom: 0, lvTo: 0, lifespanMin: 60, lifespanMax: 80, lifespan: 70, energy: '气血', desc: '未入道：无灵力，只有气血；寿元 60–80 岁。', trial: null },
  { id: 'lianqi', name: '炼气', lvFrom: 1, lvTo: 10, lifespan: 100, energy: '气态灵机', desc: '感气、吐纳、炼气化元、基础术法、低阶符/器。', trial: { atLv: 11, name: '一炉初成', type: '承压', chapter: 5, basePass: 55, requireItem: 'DAN-017', desc: '3 轮负荷冲击；筑基丹 + 护法可提通过率' } },
  { id: 'zhuji', name: '筑基', lvFrom: 11, lvTo: 20, lifespan: 180, energy: '液态 / 基台', desc: '真元循环、御器、辟谷、灵符、小阵。', trial: { atLv: 21, name: '百炼成炉', type: '承压+凝聚', chapter: 7, basePass: 50, requireItem: 'DAN-025', desc: '地火/驳脉双过载 3 轮 + 掌控判定' } },
  { id: 'jindan', name: '金丹', lvFrom: 21, lvTo: 30, lifespan: 350, energy: '固态核心', desc: '凝丹、神识外放、本命器、飞行。', trial: { atLv: 31, name: '照胆炼心', type: '心性', chapter: 9, basePass: 50, requireItem: 'DAN-033', desc: '拆掉一个自己的执念' } },
  { id: 'yuanying', name: '元婴', lvFrom: 31, lvTo: 40, lifespan: 800, energy: '人格化核心', desc: '元婴出窍、第二条命、遁术。', trial: { atLv: 41, name: '天序问心', type: '心性+抗压', chapter: 10, basePass: 48, requireItem: 'DAN-041', desc: '在压制下守住自己' } },
  { id: 'huashen', name: '化神', lvFrom: 41, lvTo: 50, lifespan: 1500, energy: '元神 / 领域', desc: '元神出窍、领域雏形、法则入门。', trial: { atLv: 51, name: '万灵同炉', type: '调和', chapter: 13, basePass: 46, requireItem: 'DAN-049', desc: '同时承受多种不属于自己的灵机' } },
  { id: 'lianxu', name: '炼虚', lvFrom: 51, lvTo: 60, lifespan: 3000, energy: '法则化', desc: '空间/法则皮毛、洞天雏形。', trial: { atLv: 61, name: '界压淬炉', type: '承压', chapter: 16, basePass: 45, requireItem: 'DAN-061', desc: '在界压下淬体' } },
  { id: 'heti', name: '合体', lvFrom: 61, lvTo: 70, lifespan: 5000, energy: '法则与身合', desc: '法相/领域大成、天人同调。', trial: { atLv: 71, name: '炉心问火', type: '心性', chapter: 18, basePass: 45, requireItem: 'DAN-064', desc: '回答“你为什么修”' } },
  { id: 'dacheng', name: '大乘', lvFrom: 71, lvTo: 80, lifespan: 10000, energy: '此界极限', desc: '一界巅峰、触碰飞升门槛。', trial: { atLv: 81, name: '劫火炼炉', type: '承压+心性', chapter: 21, basePass: 45, requireItem: 'DAN-059', desc: '迎劫：纯度天劫' } },
  { id: 'dujie', name: '渡劫', lvFrom: 81, lvTo: 90, lifespan: 15000, energy: '引劫 / 仙元', desc: '承天劫、脱胎换骨、飞升资格。', trial: { atLv: 90, name: '终局三选一', type: '终局', chapter: 25, basePass: 100, requireItem: null, desc: '续灯 / 断梯 / 共炉' } }
];

// 每境 E(L) 的首尾（级内几何递增；各境首级 > 上一境末级，保证全程递增）
const ERANGE = {
  lianqi: [100, 620], zhuji: [800, 1500], jindan: [1800, 3000], yuanying: [3500, 5500], huashen: [6500, 26000],
  lianxu: [30000, 48000], heti: [54000, 82000], dacheng: [90000, 135000], dujie: [145000, 195000]
};
// 每境基准值 A(L) 的首尾（沿用 v0.9 各境起点/终点，级内线性插值到 10 级）
const ARANGE = {
  lianqi: [10, 26], zhuji: [34, 49], jindan: [62, 78], yuanying: [96, 114], huashen: [134, 183],
  lianxu: [204, 254], heti: [278, 338], dacheng: [366, 441], dujie: [474, 636]
};

function genE(n, range) {
  // 级内几何递增；n=10 时即 9 个级内间隔 + 末级（突破下一境）
  const arr = [];
  for (let i = 0; i < n; i++) arr.push(Math.round(range[0] * Math.pow(range[1] / range[0], i / (n - 1))));
  for (let i = 1; i < n; i++) if (arr[i] <= arr[i - 1]) arr[i] = arr[i - 1] + 1;
  return arr;
}
function genA(n, range) {
  const arr = [];
  for (let i = 0; i < n; i++) arr.push(Math.round(range[0] + (range[1] - range[0]) * i / (n - 1)));
  // 保证严格递增
  for (let i = 1; i < n; i++) if (arr[i] <= arr[i - 1]) arr[i] = arr[i - 1] + 1;
  return arr;
}

const levels = [];
const sums = {};
for (const r of realms) {
  if (r.lvFrom === 0) continue;
  const n = r.lvTo - r.lvFrom + 1; // 10（渡劫 10 级，但只有前 9 级有 expNext）
  const eCount = r.id === 'dujie' ? n - 1 : n; // Lv90 无下一级
  const ev = genE(eCount, ERANGE[r.id]);
  const av = genA(n, ARANGE[r.id]);
  sums[r.id] = ev.reduce((a, b) => a + b, 0);
  for (let i = 0; i < n; i++) {
    const lv = r.lvFrom + i;
    const isFinal = lv === 90;
    const stage = isFinal ? '渡劫圆满' : r.name + CN[i + 1] + '层';
    levels.push({
      lv, realm: r.id, realmName: r.name, stage,
      expNext: isFinal ? null : ev[i],
      A: av[i],
      lifespan: r.lifespan
    });
  }
}
if (levels.length !== 90) throw new Error('levels length mismatch: ' + levels.length);
for (let i = 1; i < levels.length; i++) if (levels[i].A <= levels[i - 1].A) throw new Error('A not increasing at Lv' + levels[i].lv);
for (let i = 1; i < levels.length - 1; i++) if (levels[i].expNext <= levels[i - 1].expNext) throw new Error('E not increasing at Lv' + levels[i].lv);
const totalE = Object.values(sums).reduce((a, b) => a + b, 0);

const out = {
  meta: {
    name: '百脉一炉 · 境界表（九境九十级）',
    version: '2.0',
    source: '标准修仙九境 × 每境 10 级；A/寿元/道试沿用 v0.8–v0.9，级数摊平为 10 级/境',
    note: 'E(lv)=升到下一级所需修为（Lv90 为 null）；A(lv)=同级基准值；lifespan 单位=修真岁（1岁=12旬=120日）'
  },
  formulas: {
    basePerXun: 60,
    capacityCap: '修为/旬上限 = 60 × 容量系数',
    rootEff: { 天: 1.80, 上: 1.40, 中上: 1.12, 中: 0.95, 下: 0.75, 异: 1.25, 无旁路: 0.70 },
    counterPenalty: { 双脉相克: 0.90, 三脉相克: 0.90, 驳杂相克: 0.80 },
    gongfa: { 凡: 0.80, 灵: 1.00, 玄: 1.20, 天: 1.50, 仙: 1.80, 残篇: 0.75, 匹配: 1.10, 不匹配: 0.80 },
    resource: { 聚气丹: 0.20, 灵食: 0.10, 闭关: 1.30, 上限: 1.50 },
    bottleneck: { 无: 1.00, 小瓶颈: 0.60, 大境界圆满: 0.20, 缺破境物: 0.10 },
    six: {
      li: '0.30*筋骨 + 0.20*丹田',
      yu: '0.30*筋骨',
      zai: '0.30*丹田 + 0.20*经脉',
      su: '0.20*筋骨 + 0.20*神魂',
      shi: '0.30*神魂',
      lingfang: '0.20*丹田 + 0.10*神魂',
      hp: '6 * 筋骨',
      mp: '10 * 载 + 20',
      safeLoad: '10 * 载',
      wu: '25 + 50*灵根纯度 + 0.2*神魂 + 经历(0-20)'
    },
    damage: {
      thresholds: { 未破防: 'O < 0.8F → 伤害 = O*0.35', 破防边缘: '0.8F <= O < 1.6F → 伤害 = O - 0.5F', 击穿: 'O >= 1.6F → 伤害 = (O - 0.25F) * 1.15, 破绽+1' },
      counter: 1.3, resist: 0.75, poZhan: 1.40, shouYu: 0.50, realmSuppress: 1.35
    },
    loadBands: { 稳定: '<80%', 灵压: '80-99% 出力+10% 灵力消耗+10%', 过载: '100-119% 每回合气血-5%上限 15%失控', 爆体: '>=120% 倒地重伤' },
    loadGain: { 丹一转: 8, 丹二转: 16, 丹三转: 32, 丹四转: 64, 炉天罩: 20, 炉爆: 15, 合契: 15, 越阶运功: 25, 灵脉灌顶: 15 },
    pillToxin: { 下品: 1.0, 中品: 0.8, 上品: 0.6, 极品: 0.4, 绝品: 0.2, 封顶层: 3 },
    qualityCoef: { 当量: { 下: 1.0, 中: 1.2, 上: 1.5, 极: 2.0, 绝: 2.8, 神: 4.0 }, 价格: { 下: 1, 中: 1.8, 上: 3.5, 极: 8, 绝: 20 } },
    trialPassRates: { 裸考: 55, 标配: 85, 充分: 95, 完备: 99 }
  },
  calendar: { daysPerXun: 10, xunPerSeason: 3, seasonsPerYear: 4, xunPerYear: 12, daysPerYear: 120, seasons: ['春生', '夏炎', '秋收', '冬藏'] },
  capacity: { 小: 0.8, 中: 1.0, 大: 1.3, 海: 1.6 },
  ageBands: [
    { id: 'shaonian', name: '少年', cond: 'age<16 或 age<10%寿元', cultivation: 1.0, body: 0.8, note: '悟性+；不可承受高品丹' },
    { id: 'qingzhuang', name: '青壮', cond: '10%-40%', cultivation: 1.0, body: 1.1, note: '无' },
    { id: 'shengnian', name: '盛年', cond: '40%-65%', cultivation: 1.0, body: 1.0, note: '技艺/突破率+' },
    { id: 'munian', name: '暮年', cond: '65%-85%', cultivation: 0.8, body: 0.7, note: '气血下滑' },
    { id: 'shuainian', name: '衰年', cond: '85%-100%', cultivation: 0.5, body: 0.5, carryMod: -0.15, note: '承载-15%' },
    { id: 'daxian', name: '大限', cond: '>=100%', cultivation: 0, body: 0, note: '当年未突破/延寿 → 坐化' }
  ],
  totalE,
  sumEByRealm: sums,
  realms,
  levels
};

const outPath = path.join(__dirname, '..', 'data', 'realms.json');
fs.writeFileSync(outPath, JSON.stringify(out, null, 1), 'utf8');
console.log('realms.json written:', levels.length, 'levels; totalE=', totalE);
console.log('realm sums:', sums);
console.log('samples:', JSON.stringify(levels[0]), JSON.stringify(levels[10]), JSON.stringify(levels[89]));
