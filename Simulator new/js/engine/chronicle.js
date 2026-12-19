/* 「小说 × 游戏」双向转化导出器：生成可复制/下载的人物传记与章节大纲 Markdown */
window.BMYL = window.BMYL || {};

BMYL.Chronicle = {
  generateMarkdown(s) {
    const st = BMYL.Math.calcStats(s);
    const fTier = BMYL.Constants.FURNACE_TIERS.find(t => t.key === s.furnace.tierKey) || BMYL.Constants.FURNACE_TIERS[0];
    const sealNames = s.furnace.seals.map(k => (BMYL.Constants.EIGHT_SEALS.find(x => x.key === k) || {}).char || k).join(" · ");
    const lines = [];

    lines.push(`# 《百脉一炉》修仙传记 · ${s.name}`);
    lines.push("");
    lines.push(`> 模式：${s.mode === "canon" ? "正典剧本（沈渡）" : "同世沙盒（凡人入道）"} ｜ 年龄：${s.age}/${s.lifespan.max} 岁 ｜ 境界：${BMYL.Math.getRealmLabel(s.level)}`);
    lines.push(`> 灵根：${s.root.name}（${s.root.attrs.join("/") || "无脉"}）｜ 体质：${s.constitution} ｜ 出身：${s.originName}`);
    lines.push(`> 道心三念：护 ${s.daoHeart.护.toFixed(1)} / 问 ${s.daoHeart.问.toFixed(1)} / 容 ${s.daoHeart.容.toFixed(1)} ｜ 功德 ${s.karma.merit.toFixed(1)} / 业力 ${s.karma.debt.toFixed(1)}`);
    lines.push(`> 三账六维：力 ${st.li} / 御 ${st.yu} / 载 ${st.zai} / 速 ${st.su} / 识 ${st.shi} / 悟 ${st.wu}`);
    lines.push(`> 百炼炉：${fTier.name}（炉壁 ${s.furnace.wall}/${s.furnace.wallMax}）｜ 已开八印：${sealNames || "未开"} ｜ 八封残页：${s.furnace.pages.length}/8`);
    if (s.ended && s.endingKey) {
      const endObj = BMYL.Story.ENDINGS[s.endingKey];
      lines.push(`> 终局：【${endObj ? endObj.name : "寿尽坐化"}】`);
    }
    lines.push("");
    lines.push("## 一、仙途大事年表（可直接作为小说卷纲骨架）");
    lines.push("");
    s.chronicle.forEach(entry => {
      lines.push(`- **第${entry.year}年（${entry.age}岁 · ${entry.realm}）【${entry.kind}】**：${entry.text}`);
    });
    lines.push("");
    lines.push("## 二、近期旬日志（笔墨素材）");
    lines.push("");
    s.logs.slice(0, 20).forEach(l => {
      lines.push(`- \`${l.tag}\` ${l.text}`);
    });
    lines.push("");
    lines.push("## 三、同行与收集清单");
    lines.push(`- 同伴：${s.companions.map(id => (BMYL.Story.COMPANIONS.find(c => c.id === id) || {}).name || id).join("、") || "暂独行"}`);
    lines.push(`- 四灵归位：${s.spirits.map(id => (BMYL.Catalog.FOUR_SPIRITS.find(c => c.id === id) || {}).name || id).join("、") || "待寻"}`);
    lines.push(`- 奇焰与源火：${s.flames.map(id => (BMYL.Catalog.FLAMES.find(c => c.id === id) || {}).name || id).join("、") || "无"}`);
    lines.push(`- 灵宠与丹灵：${s.pets.map(id => (BMYL.Catalog.PETS.find(c => c.id === id) || {}).name || id).join("、") || "无"}`);
    return lines.join("\n");
  },

  download(s) {
    const md = this.generateMarkdown(s);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `百脉一炉_传记_${s.name}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
};
