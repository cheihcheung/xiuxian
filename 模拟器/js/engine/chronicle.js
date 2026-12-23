/* 「小说 × 游戏」双向转化导出器（按天/年历法 + 三界 243 级 27 境） */
window.BMYL = window.BMYL || {};

BMYL.Chronicle = {
  generateMarkdown(s) {
    const st = BMYL.Math.calcStats(s);
    const fTier = BMYL.Constants.FURNACE_TIERS.find(t => t.key === s.furnace.tierKey) || BMYL.Constants.FURNACE_TIERS[0];
    const sealNames = s.furnace.seals.map(k => (BMYL.Constants.EIGHT_SEALS.find(x => x.key === k) || {}).char || k).join(" · ");
    const lines = [];

    lines.push(`# 《炉天问道》修仙传记 · ${s.name}`);
    lines.push("");
    lines.push(`> 模式：${s.mode === "canon" ? "正典剧本（全八卷）" : "同世沙盒（凡人入道）"} ｜ 入道时长：${BMYL.Constants.fmtTime(s.time.totalDays)} ｜ 年龄：${s.age}/${s.lifespan.max} 岁`);
    lines.push(`> 境界：${BMYL.Math.getRealmLabel(s.level)}（Lv${s.level}/${BMYL.Constants.MAX_LEVEL}）｜ 灵根：${s.root.name} ｜ 体质：${s.constitution}`);
    lines.push(`> 道心三念：护 ${s.daoHeart.护.toFixed(1)} / 问 ${s.daoHeart.问.toFixed(1)} / 容 ${s.daoHeart.容.toFixed(1)} ｜ 功德 ${s.karma.merit.toFixed(1)} / 业力 ${s.karma.debt.toFixed(1)}`);
    lines.push(`> 三账六维：力 ${st.li} / 御 ${st.yu} / 载 ${st.zai} / 速 ${st.su} / 识 ${st.shi} / 悟 ${st.wu} ｜ 财露 ${s.exposure || 0}%`);
    lines.push(`> 太清八卦炉：${fTier.name}（炉壁 ${s.furnace.wall}/${s.furnace.wallMax}）｜ 八印：${sealNames || "未启"} ｜ 残页：${s.furnace.pages.length}/8`);
    lines.push(`> 成就：丹师 ${s.alchemistRank || 0}品 ｜ 炼气塔 ${s.pagodaBest || 0}/9层 ｜ 强榜 ${(s.arenaBeaten || []).length}/5 ｜ 万炉宗【${(s.sect && s.sect.role) || "未立"}】香火 ${(s.sect && s.sect.incense) || 0}`);
    lines.push("");
    lines.push("## 一、仙途大事年表（小说卷纲）");
    lines.push("");
    s.chronicle.forEach(entry => {
      lines.push(`- **第 ${BMYL.Constants.fmtTime(entry.totalDays)}（${entry.age}岁 · ${entry.realm}）【${entry.kind}】**：${entry.text}`);
    });
    lines.push("");
    lines.push("## 二、近期行脚日志");
    lines.push("");
    s.logs.slice(0, 20).forEach(l => lines.push(`- \`${l.tag}\` ${l.text}`));
    lines.push("");
    lines.push("## 三、同行与收集");
    lines.push(`- 同伴：${s.companions.map(id => (BMYL.Story.COMPANIONS.find(c => c.id === id) || {}).name || id).join("、") || "独行"}`);
    lines.push(`- 四灵：${s.spirits.map(id => (BMYL.Catalog.FOUR_SPIRITS.find(c => c.id === id) || {}).name || id).join("、") || "待寻"}`);
    lines.push(`- 奇焰与源火：${s.flames.map(id => (BMYL.Catalog.FLAMES.find(c => c.id === id) || {}).name || id).join("、") || "未得"}`);
    lines.push(`- 已铸法宝：${s.forgedItems.map(id => (BMYL.Constants.FORGE_RECIPES.find(r => r.id === id) || {}).name || id).join("、") || "未铸"}`);
    return lines.join("\n");
  },

  download(s) {
    const md = this.generateMarkdown(s);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `炉天问道_传记_${s.name}.md`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }
};
