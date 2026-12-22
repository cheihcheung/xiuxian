// 生成 simulator/data/enemies.json（数值按 v0.8 §2.4/2.5 + v0.9 §3.2，A(L) 取自 realms.json）
// 用法：node simulator/tools/gen_enemies.js
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'data');
const R = JSON.parse(fs.readFileSync(path.join(dir, 'realms.json'), 'utf8'));
const { oldToNew } = require('./lvmap');
const Aof = lv => R.levels[lv - 1].A;

// [id, name, lv, kind, weak, opts]
const SPEC = [
  // ---- 普通怪 ----
  ['e-tianshu', '蚀化田鼠', 2, 'normal', '火', {}],
  ['e-shishu', '清蚀鼠', 3, 'normal', '火', {}],
  ['e-shoushan', '蚀化守山兽', 7, 'normal', '木', {}],
  ['elite-shoushan', '蚀化守山兽王', 7, 'elite', '金', {}],
  ['e-wushou', '蚀雾兽', 11, 'normal', '木', {}],
  ['e-huokui', '火傀', 14, 'normal', '水', {}],
  ['e-shihua', '蚀化兽', 17, 'normal', '金', {}],
  ['e-shikui', '蚀傀', 20, 'normal', '雷', {}],
  ['e-zhishi', '天序院执事', 23, 'normal', '水', {}],
  ['e-yaonu', '蚀潮鳐奴', 26, 'normal', '雷', {}],
  ['e-haishou', '海兽', 29, 'normal', '火', {}],
  ['e-qishou', '蚀化契兽', 32, 'normal', '金', {}],
  ['e-qikui', '器傀', 34, 'normal', '雷', {}],
  ['e-shoucheng', '守城敌军', 38, 'elite', '火', { hpMult: 10, expMult: 5, mech: '三路来犯：守满即胜（本作为精英战简化）' }],
  ['e-shenhuang', '蚀化神兵', 39, 'normal', '金', {}],
  ['e-shouye', '蚀兽', 42, 'normal', '火', {}],
  ['e-tiangong', '天宫守卫', 46, 'normal', '火', {}],
  ['e-qikui2', '外阵器傀', 47, 'elite', '雷', {}],
  ['e-xuncha', '仙庭巡查', 51, 'normal', '火', {}],
  ['e-guixu', '归墟蚀兽', 55, 'normal', '木', {}],
  // ---- Boss（v0.9 §3.2） ----
  ['b-tanwang', '蚀纹獾王', 4, 'boss', '木', { hpMult: 26, atkMult: 1.1, chargeMult: 2.4, poZhan: 5, exp: 140, stones: 20, mech: '蓄力裂地扑；半血狂怒召蚀鼠；破绽满则跳过行动并受伤+40%' }],
  ['b-gengkui', '蚀根傀', 8, 'boss', '金', { hpMult: 26, atkMult: 1.2, chargeMult: 2.4, poZhan: 5, exp: 170, stones: 25, mech: '蓄力根刺爆打破绽最高者；缠绕定身' }],
  ['b-shiyanmo', '噬焰貘', 15, 'boss', '水', { hpMult: 28, atkMult: 1.3, chargeMult: 2.6, poZhan: 5, exp: 300, stones: 40, mech: '蓄力吞焰（全体）；打断它读条或用守御接' }],
  ['b-tunyuehan', '吞月犴', 19, 'boss', '金', { hpMult: 28, atkMult: 1.3, chargeMult: 2.6, poZhan: 5, exp: 420, stones: 60, mech: '三阶段：月蚀→狂月→归寂；破绽窗口短' }],
  ['b-qianshou', '蚀傀·千手残相', 21, 'boss', '雷', { hpMult: 28, atkMult: 1.2, chargeMult: 2.4, poZhan: 6, exp: 520, stones: 80, mech: '多臂各带属性；集火打空破绽破核心' }],
  ['b-wenrenjing', '闻人镜·升仙台', 25, 'boss', '火', { hpMult: 30, atkMult: 1.4, chargeMult: 2.6, poZhan: 5, exp: 800, stones: 120, mech: '序印：蓄力反制；守御化解' }],
  ['b-jingsha', '沉钟鲸煞', 31, 'boss', '火', { hpMult: 28, atkMult: 1.4, chargeMult: 2.5, poZhan: 5, exp: 1100, stones: 160, mech: '涨潮改克制方向；守御接涨潮大招' }],
  ['b-molinjiao', '墨鳞蛟', 34, 'boss', '土', { hpMult: 28, atkMult: 1.5, chargeMult: 2.6, poZhan: 5, exp: 1400, stones: 200, mech: '墨潮群体破甲；契坛试炼 结契/归灵' }],
  ['b-qianshounuo', '千手傩·器傀', 36, 'boss', '雷', { hpMult: 30, atkMult: 1.4, chargeMult: 2.7, poZhan: 6, exp: 1800, stones: 260, mech: '多臂不同属性；击破手臂→暴露核心' }],
  ['b-duanyue', '蚀化神将·断岳', 41, 'boss', '金', { hpMult: 30, atkMult: 1.5, chargeMult: 2.8, poZhan: 6, exp: 3000, stones: 400, mech: '神荒界压+蚀化；姜砺助战；破蚀核' }],
  ['b-tanmu', '蚀化檀母', 43, 'boss', '火', { hpMult: 30, atkMult: 1.4, chargeMult: 2.6, poZhan: 5, exp: 3600, stones: 450, mech: '四根须=护/问/容/惧；净化+炉解逐一化解' }],
  ['b-hengjun1', '衡钧·天序真人（第一战）', 49, 'boss', '火', { hpMult: 32, atkMult: 1.5, chargeMult: 2.9, poZhan: 6, exp: 6000, stones: 800, mech: '天序领域：每2回合改规则；炉解拆序眼' }],
  ['b-lianjie', '万炉殿主·炼界丹傀', 54, 'boss', '水', { hpMult: 32, atkMult: 1.5, chargeMult: 3.0, poZhan: 6, exp: 8500, stones: 1200, mech: '三炉眼联动；小满安抚/净化；炉解炉眼' }],
  ['b-wuxiangying', '外寂之喉·无相影', 56, 'boss', '火', { hpMult: 32, atkMult: 1.6, chargeMult: 3.0, poZhan: 6, exp: 10000, stones: 1400, mech: '影分身+复刻招式；每归位一灵削弱一层' }],
  ['b-hengjun2', '衡钧·天序真人（终战）', 57, 'boss', '火', { hpMult: 36, atkMult: 1.6, chargeMult: 3.0, poZhan: 6, exp: 14000, stones: 2000, mech: '与升仙台合体：三阶段（序律→万剑→天序真人）' }],
  ['b-wuxiang', '外寂·无相（终局）', 59, 'boss', '火', { hpMult: 40, atkMult: 1.7, chargeMult: 3.2, poZhan: 6, exp: 20000, stones: 3000, mech: '复制同伴外形与技能；回应过个人线才能唤醒；四灵/灰团合击' }],
  // ---- 隐藏 Boss（不卡主线） ----
  ['b-lichao', '朱明残巢·离巢火傀', 41, 'hidden', '水', { hpMult: 25, atkMult: 1.5, chargeMult: 2.8, poZhan: 5, exp: 2500, stones: 350, mech: '隐藏：击败掉南明离火 HY-09' }],
  ['b-jinwu', '日炉残室·日炉金乌傀', 54, 'hidden', '水', { hpMult: 25, atkMult: 1.6, chargeMult: 3.0, poZhan: 5, exp: 7000, stones: 900, mech: '隐藏：击败掉太阳真火 HY-10' }],
  ['b-yingshou', '望舒月井·望舒影兽', 56, 'hidden', '火', { hpMult: 25, atkMult: 1.6, chargeMult: 3.0, poZhan: 5, exp: 8000, stones: 1000, mech: '隐藏：击败掉太阴真火 HY-11' }]
];

const enemies = [];
for (const [id, name, lv0, kind, weak, o] of SPEC) {
  const lv = oldToNew(lv0);
  const A = Aof(lv);
  const defs = kind === 'normal' ? { hpMult: 2.9, atkMult: 1.0, defMult: 0.5, lingDefMult: 0.45, poZhan: 3, chargeMult: 0, chargeEvery: 0, expMult: 2, stonesMult: 0.5 }
    : kind === 'elite' ? { hpMult: 6, atkMult: 1.3, defMult: 0.65, lingDefMult: 0.6, poZhan: 4, chargeMult: 2.2, chargeEvery: 4, expMult: 4.5, stonesMult: 2 }
    : { hpMult: 26, atkMult: 1.4, defMult: 0.7, lingDefMult: 0.6, poZhan: 5, chargeMult: 2.6, chargeEvery: 3, expMult: 8, stonesMult: 5 };
  const cfg = Object.assign({}, defs, o);
  const chargeEvery = cfg.chargeEvery || (kind === 'boss' || kind === 'hidden' ? 3 : 0);
  const chargeMult = cfg.chargeMult || defs.chargeMult;
  enemies.push({
    id, name, lv, kind, weak: weak || null, resist: null,
    A,
    hp: Math.round(cfg.hpMult * A),
    atk: Math.round(cfg.atkMult * A),
    def: Math.round(cfg.defMult * A),
    lingDef: Math.round(cfg.lingDefMult * A),
    chargeMult, chargeEvery,
    poZhan: cfg.poZhan,
    exp: cfg.exp || Math.round((cfg.expMult || defs.expMult) * A),
    stones: cfg.stones || Math.round((cfg.stonesMult || defs.stonesMult) * A),
    mech: cfg.mech || ''
  });
}

const out = { meta: { name: '百脉一炉 · 敌人数值卡', version: '1.0', source: 'v0.8 §2.4/2.5 + v0.9 §3.2；A(L) 取自 realms.json', note: 'hp/atk/def/lingDef 已按 A(L) 换算为定值；chargeEvery=每N个敌方回合蓄力大招（数值=chargeMult×A）；weak=克制属性（对应属性术法×1.3并+1破绽）' }, enemies };
fs.writeFileSync(path.join(dir, 'enemies.json'), JSON.stringify(out, null, 1), 'utf8');
console.log('enemies.json:', enemies.length, 'entries');
for (const id of ['b-tanwang', 'b-shiyanmo', 'b-wuxiang']) { const e = enemies.find(x => x.id === id); console.log(e.id, 'Lv' + e.lv, 'hp', e.hp, 'atk', e.atk, 'def', e.def, 'charge', Math.round(e.chargeMult * e.A), 'exp', e.exp); }
