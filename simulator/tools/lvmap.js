// 旧 60 级（不等长分境）→ 新 90 级（每境 10 级）的等级换算工具
// 仅用于迁移旧数据文件里的 lvReq / lvMin / 敌人等级等；新内容一律直接写 90 级制等级。
const OLD = [
  ['lianqi', 1, 9], ['zhuji', 10, 15], ['jindan', 16, 20], ['yuanying', 21, 24], ['huashen', 25, 32],
  ['lianxu', 33, 38], ['heti', 39, 44], ['dacheng', 45, 50], ['dujie', 51, 60]
];
const NEW = {
  lianqi: [1, 10], zhuji: [11, 20], jindan: [21, 30], yuanying: [31, 40], huashen: [41, 50],
  lianxu: [51, 60], heti: [61, 70], dacheng: [71, 80], dujie: [81, 90]
};
function oldToNew(lv) {
  if (lv == null) return lv;
  if (lv <= 1) return 1;
  const e = OLD.find(x => lv >= x[1] && lv <= x[2]);
  if (!e) return 90;
  const f = (lv - e[1]) / (e[2] - e[1]);
  const n = NEW[e[0]];
  return Math.max(1, Math.min(90, n[0] + Math.round(f * (n[1] - n[0]))));
}
module.exports = { oldToNew, OLD, NEW };
