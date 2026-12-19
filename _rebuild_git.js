// 一次性脚本：重建本地 git 历史（1 个导入提交 + 每条需求一个提交，提交说明=该节完整日志）
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = __dirname;
process.chdir(ROOT);
const run = args => execFileSync('git', args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
function commitFile(msg) {
  fs.writeFileSync(path.join(ROOT, '_msg_tmp.txt'), msg, 'utf8');
  execFileSync('git', ['commit', '-q', '-F', '_msg_tmp.txt'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  fs.unlinkSync(path.join(ROOT, '_msg_tmp.txt'));
}

// 1) 删除旧 .git 并重新初始化
const gitDir = path.join(ROOT, '.git');
if (fs.existsSync(gitDir)) fs.rmSync(gitDir, { recursive: true, force: true });
run(['init', '-b', 'main']);

// 2) 导入提交：除 开发日志.md 外的全部项目文件
const logPath = path.join(ROOT, '开发日志.md');
const logFull = fs.readFileSync(logPath, 'utf8');
fs.unlinkSync(logPath); // 先移出，随后按提交逐节写回
run(['add', '-A']);
const baseMsg = [
  'chore: 导入项目基线（设定文档 + simulator 成品 + Simulator new 参考）',
  '',
  '本次导入为项目当前完整文件快照；此后每个提交按“用户每次需求”逐条追加 开发日志.md，',
  '提交说明即该需求的完整记录（用户需求 / 改动 / 验证）。'
].join('\n');
commitFile(baseMsg);

// 3) 解析 开发日志.md：前言 + 每条需求一节
const idx = logFull.indexOf('## 需求 00');
if (idx < 0) throw new Error('section marker missing');
const pre = logFull.slice(0, idx);
const rest = logFull.slice(idx);
const parts = rest.split(/(?=^## 需求 )/m).filter(x => x.trim().length);
const subjects = [
  'docs(v0.7-v0.9): 核心规则 + Lv1-16 试点 + Lv17-60 外推数值沙盘',
  'feat(v1): 步骤1-15 数据驱动修仙模拟器初版（数据/引擎/CLI/测试/单文件网页）',
  'feat(v2): 全系统补全（四时/界域/归庐/宗门/炉战四操作/灵符/奇遇/抉择/传承）',
  'feat(v3): 游戏化（行动点/弹窗/图标/开局抽卡/编年史/行动卡禁用原因）',
  'fix(v4): 开局默认 Lv1 + 手机竖屏单列版式',
  'feat(v5): 引擎层逐步解锁（开局只开采药休整，按章节开放系统）',
  'feat(v6): 境界进度卡与等级显示澄清',
  'feat(v7): 剧情对话 + 百炼炉全链路（破炉/炉解/炉铸/药圃/八印）',
  'feat(v8): 标准九境x每境10级=90级 + 爽文开局重写 + 一句一屏 + 竖版游戏主页',
  'feat(v9): 背包格子/卡片格/底栏均分/入口激活前置/顶部快捷入口 + 包袱反转剧情',
  'fix(v10a): 顶栏行动点加标注与说明弹窗（回答两个闪电是什么）',
  'feat(v10): 历法说明 + 快进（skipXun，只走时间遇抉择/寿尽停）',
  'feat(v11): 开机动画/标题菜单/设置/自动存档 + 队伍战斗 + 同行者档案 + 4段羁绊夜话',
  'feat(v12): 时间按天/年显示 + 行动点改名精力 + 放慢前期升级',
  'fix(v13): HUD重做不遮挡属性 + 图标放大 + 浏览器从零实测通关到共炉',
  'style(v14): 东方玄青·炉火丹青视觉升级（借鉴 Simulator new）',
  'docs(v15): 重写开发日志——按每条用户需求记录，并重建逐步提交历史'
];
if (parts.length !== subjects.length) throw new Error('sections=' + parts.length + ' subjects=' + subjects.length);
let cum = pre;
for (let i = 0; i < parts.length; i++) {
  cum += parts[i];
  fs.writeFileSync(logPath, cum, 'utf8');
  run(['add', '开发日志.md']);
  const msg = subjects[i] + '\n\n' + parts[i].trim() + '\n';
  commitFile(msg);
}
run(['tag', 'v15-gitlog']);
console.log('rebuilt git history:', parts.length + 1, 'commits');
