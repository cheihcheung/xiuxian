/* P1+P3 剧情挂接与三界扩充事件库：
 * 1) 把全部 86 段互动剧本挂进 40 章主线（补齐 21 个空章，所有剧本均可自然触发！）
 * 2) 导入旧稿 choiceEvents10 进 XUN_POOL
 * 3) 新增 28 条人界/上域/仙界/神界日常与长线烟火事件 → 总动态事件池破百条！
 */
window.BMYL = window.BMYL || {};

(function () {
  // 1. 将 10 条旧稿道德抉择事件转换并并入 XUN_POOL
  const ce = (BMYL.Compendium && BMYL.Compendium.choiceEvents10) || [];
  const convertedChoices = ce.map((ev, idx) => ({
    id: "ce_" + (ev.id || idx),
    tier: "抉择",
    realm: "any",
    minCh: 2,
    title: ev.title || ev.name || `因果抉择·${idx + 1}`,
    text: ev.text || ev.desc || "红尘一线，善恶一念，由你的道心定夺。",
    options: (ev.options || [
      { text: "守心而行（功德+）", eff: { merit: 6, dao: { 护: 0.4 }, stones: 6 } },
      { text: "借机取利（资财+）", eff: { stones: 18, debt: 4, ess: 6 } }
    ]).map(op => ({
      text: op.text || op.label || "顺势而为",
      tag: op.tag || "",
      eff: op.eff || { exp: 25, stones: 8 }
    }))
  }));

  // 2. 新增 28 条三界深度日常 / 斗嘴 / 天劫征兆 / 宗门政治 / 神话趣事事件
  const realmDaily = [
    { id: "rd_01", tier: "small", realm: "人界", title: "青芜灶房的一碗热粥", text: "雨停夜深，柳阿婆端来热灵谷粥，拍着你发凉的肩膀：“别熬坏了根骨，天序院不把你当人，老婆子当你是个孩子。”",
      options: [{ text: "安心喝粥暖心", tag: "心魔-12/修速+", eff: { demon: -12, mood: 15, expBuff: 0.1 } }, { text: "把炉灰偷偷塞给阿婆补田", tag: "功德+6/阿婆好感", eff: { merit: 6, dao: { 护: 0.5 }, exp: 20 } }] },
    { id: "rd_02", tier: "small", realm: "any", minCh: 2, title: "灰团偷舔丹渣打饱嗝", text: "你刚关火开盖，灰团就扑进炉底把极品药渣舔得锃亮，打了个喷出火星子的饱嗝。",
      options: [{ text: "随它吃个痛快", tag: "炉壁+6/灵愿+", eff: { wallAdd: 6, wish: 4, mood: 8 } }, { text: "刮下一撮留着肥田", tag: "炉灰+2", eff: { items: { "HUI-01": 2 } } }] },
    { id: "rd_03", tier: "opportunity", realm: "人界", reqLaojun: true, title: "废品摊淘到半枚古铜符", text: "散修集市角落，瘸腿老头把一枚长满铜绿的废符当压秤石卖。太上老君在识海轻咳：“小子，那是雷部辟雷残纹。”",
      options: [{ text: "装作嫌贵 6 灵石拿下", tag: "金刚符+2/财露不涨", eff: { stones: -6, items: { "FU-010": 2 }, ess: 5 } }, { text: "稳妥绕走", tag: "心境稳/修为+", eff: { exp: 28, demon: -4 } }] },
    { id: "rd_04", tier: "risk", realm: "any", minLv: 11, reqLaojun: true, title: "天穹紫云聚而不散", text: "无风无雨，远方云层却泛起淡淡紫电。老君眯眼：“天道记性好着呢，杀孽业力攒多了，雷劫可比别人狠一倍。”",
      options: [{ text: "闭门静思消业力", tag: "业力-5/心魔-10", eff: { debt: -5, demon: -10, exp: 24 } }, { text: "趁机观雷悟道", tag: "悟性+1/神魂+2", eff: { insight: 1, body: { 神魂: 2 } } }] },
    { id: "rd_05", tier: "small", realm: "any", minCh: 2, reqComp: "su", title: "苏青梧与白阿离争辩火候", text: "丹房外头，一个嫌对方百机弩吵得火苗抖，一个嫌对方丹炉烫坏了貂毛。",
      options: [{ text: "端出赤檀灵茶劝和", tag: "心情+15/双道心+", eff: { mood: 15, dao: { 容: 0.4, 护: 0.3 }, exp: 35 } }, { text: "请阿团出来当裁判", tag: "货币+14/趣味十足", eff: { stones: 14, mood: 12 } }] },
    { id: "rd_06", tier: "small", realm: "any", minCh: 2, reqComp: "sang", title: "桑禾编的新红绳", text: "桑禾蹲在药圃边，把几根沾了灵泉的赤檀纤维编成护腕绳：“怕你渡劫的时候手心出汗握不住炉子。”",
      options: [{ text: "郑重系在腕间", tag: "筋骨+2/护道心+", eff: { body: { 筋骨: 2 }, dao: { 护: 0.5 }, demon: -8 } }, { text: "送她一枚极品回春丹", tag: "功德+5/灵草+", eff: { merit: 5, items: { "CAO-002": 3 } } }] },
    { id: "rd_07", tier: "friction", realm: "人界", minCh: 2, title: "周衍派来的眼线", text: "院外树梢有只灵雀频频张望，脚环刻着周家暗记。你佯装苦恼叹气：“这月连回春丹都买不起咯！”",
      options: [{ text: "演戏哭穷降财露", tag: "财露-18/稳妥", eff: { exposureAdd: -18, exp: 25 } }, { text: "顺藤摸瓜截他私货", tag: "灵石+22/财露+10", eff: { stones: 22, exposureAdd: 10, debt: 3 } }] },
    { id: "rd_08", tier: "small", realm: "any", minCh: 9, reqComp: "xie", title: "谢观澜夜修裂纹", text: "蒙眼器修摸着八卦炉沿，轻声道：“世人皆吹它神威无穷，我倒觉得它最了不起的是——挨了那么多记重锤，还肯替人守着火。”",
      options: [{ text: "敬茶共饮一夜", tag: "炉壁+12/悟性+1", eff: { wallAdd: 12, insight: 1, exp: 40 } }, { text: "讨教器纹心得", tag: "道源+10/神魂+2", eff: { ess: 10, body: { 神魂: 2 } } }] },
    { id: "rd_09", tier: "opportunity", realm: "人界", minCh: 8, title: "荒骨原风沙里的古骨简", text: "沙暴过境露出半截刻满兽契符文的兽骨，阿团兴奋地扑上去扒拉。",
      options: [{ text: "拓印兽契纹", tag: "兽核+1/修为+", eff: { items: { "CORE-100": 1 }, exp: 90 } }, { text: "炉解收道源", tag: "道源+14", eff: { ess: 14, items: { "HUI-04": 1 } } }] },
    { id: "rd_10", tier: "small", realm: "any", reqLaojun: true, title: "老君半夜点评当代丹方", text: "太上老君浮在茶烟里直摇头：“如今这帮后生炼丹净爱往里塞燥药，吃三颗废一条经脉！咱当年哪有这规矩？”",
      options: [{ text: "虚心记下控火诀", tag: "神魂+3/修为+", eff: { body: { 神魂: 3 }, exp: 65 } }, { text: "回嘴问他偷吃灵谷糕", tag: "老君魂力+8/心情+", eff: { soulAdd: 8, mood: 15 } }] },
    { id: "rd_11", tier: "opportunity", realm: "上域", minLv: 51, title: "旧鲸坞海雾潮信", text: "玄溟海退潮时露出一截古老鲸骨船骸，里头卡着几块潮湿却灵韵未散的灵材。",
      options: [{ text: "派人打捞炉解", tag: "道源+22/灵石+40", eff: { ess: 22, stones: 40 } }, { text: "留作镇港石碑赢香火", tag: "功德+10/香火", eff: { merit: 10, wish: 12, exp: 180 } }] },
    { id: "rd_12", tier: "small", realm: "上域", minLv: 51, title: "散修茶会聊「兵解散仙」", text: "几个老修压低嗓音：“渡劫十死九生，若真扛不住九九紫霄雷，记得祭起护魂至宝趁黑白无常没锁住前兵解，好歹保条命修散仙！”",
      options: [{ text: "记下避雷诀窍", tag: "悟性+1/修为+", eff: { insight: 1, exp: 220 } }, { text: "花灵石买一张保命符", tag: "封蚀符+2", eff: { stones: -18, items: { "FU-023": 2 } } }] },
    { id: "rd_13", tier: "opportunity", realm: "上域", minCh: 17, minLv: 74, title: "忘川河畔的无名灯笼", text: "纸船顺黑水缓缓飘来，灯芯弱得随时会灭。船头写着一句旧咒：欠寿者渡不过彼岸。",
      options: [{ text: "弹一缕炉火替其引路", tag: "功德+12/心魔-15", eff: { merit: 12, demon: -15, exp: 260 } }, { text: "收取河底寒髓草", tag: "寒髓草+2", eff: { items: { "CAO-025": 2 }, debt: 2 } }] },
    { id: "rd_14", tier: "small", realm: "上域", minCh: 17, minLv: 74, title: "黑白无常讨一壶暖酒", text: "谢必安与范无救难得收起哭丧棒，蹲在鬼门关石阶上抱怨：“仙庭年年篡改生死簿，累得哥俩腿都跑细了。”",
      options: [{ text: "奉上赤檀灵茶", tag: "业力-8/功德+10", eff: { debt: -8, merit: 10, items: { "SHI-04": 1 } } }, { text: "趁机打听伪判官破绽", tag: "神魂+5/修为+", eff: { body: { 神魂: 5 }, exp: 320 } }] },
    { id: "rd_15", tier: "small", realm: "上域", minCh: 15, minLv: 65, title: "万炉宗新徒夜里吵架", text: "两名外门弟子为争一垄灵田闹到丹房门口，一人说自己浇了泉水，一人说自己守了半夜。",
      options: [{ text: "立规按劳分润", tag: "香火/心情+/修为+", eff: { exp: 260, mood: 10, merit: 6 } }, { text: "罚二人共垦荒地", tag: "药渣灰+3/灵谷+3", eff: { items: { "HUI-01": 3, "CAO-003": 3 } } }] },
    { id: "rd_16", tier: "opportunity", realm: "仙界", minCh: 21, minLv: 91, title: "清尘巷的穷仙早市", text: "三个刚飞升的人仙蹲在街边拿旧袍子换两块仙玉，满脸写着“说好的仙界流油呢？”",
      options: [{ text: "低毒丹平价济人", tag: "功德+15/修为+", eff: { merit: 15, exp: 1200, stones: 80 } }, { text: "收购破仙铁入炉解", tag: "道源+60", eff: { ess: 60, stones: -40 } }] },
    { id: "rd_17", tier: "small", realm: "仙界", minCh: 21, minLv: 91, reqComp: "yunshu", title: "云舒月下抚太阴琴", text: "清尘巷屋檐结了层薄霜，云舒指尖滑过琴弦：“人在凡间时听你吹嘘要重夺兜率，那时只当你是说书。”",
      options: [{ text: "安静坐着听完一曲", tag: "心魔-25/神魂+6", eff: { demon: -25, body: { 神魂: 6 }, exp: 1400 } }, { text: "邀她同饮灵茶", tag: "护/容道心+", eff: { dao: { 护: 0.5, 容: 0.5 }, mood: 18 } }] },
    { id: "rd_18", tier: "opportunity", realm: "仙界", minCh: 25, minLv: 121, title: "五庄观童子来借净蚀灰", text: "清风明月悄悄溜下万寿山：“老师说你那破炉刮下来的灰，比天宫琼浆还管用！”",
      options: [{ text: "大方赠三份净蚀灰", tag: "功德+20/回赠仙草", eff: { merit: 20, items: { "CAO-049": 2, "CAO-050": 2 } } }, { text: "讨一枚果核参悟", tag: "修为+2400/悟性+1", eff: { exp: 2400, insight: 1 } }] },
    { id: "rd_19", tier: "opportunity", realm: "仙界", minCh: 26, minLv: 131, title: "瑶池散落的一片桃花瓣", text: "西王母净化业火后，一片金边桃花瓣随风飘进你袖口，暗藏万年木之生机。",
      options: [{ text: "封入药圃催年份", tag: "九节云芝+3", eff: { items: { "CAO-049": 3 } } }, { text: "直接炼化固本", tag: "丹田+8/筋骨+6", eff: { body: { 丹田: 8, 筋骨: 6 } } }] },
    { id: "rd_20", tier: "small", realm: "仙界", minCh: 29, minLv: 161, title: "板角青牛蹭门框", text: "兜率宫重建前，青牛甩着尾巴哼哼唧唧，非要把你的灵谷糕全拱进嘴里。",
      options: [{ text: "笑骂着喂饱它", tag: "功德+8/老君魂力+15", eff: { merit: 8, soulAdd: 15, mood: 15 } }, { text: "请教老君当年旧招", tag: "筋骨+10/修为+", eff: { body: { 筋骨: 10 }, exp: 2000 } }] },
    { id: "rd_21", tier: "friction", realm: "仙界", minCh: 21, minLv: 91, title: "伪天庭巡界使勒索", text: "一队金甲天兵堵住巷口索要纯脉孝敬，见你一身杂役旧袍反而嗤笑一声准备走。",
      options: [{ text: "忍气装穷避锋芒", tag: "财露-20/稳妥", eff: { exposureAdd: -20, exp: 1600 } }, { text: "夜里敲闷棍收战利品", tag: "仙玉+180/业力+5", eff: { stones: 180, debt: 5, exposureAdd: 12 } }] },
    { id: "rd_22", tier: "opportunity", realm: "神界", minCh: 32, minLv: 181, title: "底层神将联名讨香火", text: "荒原边戍的数十名神将跪坐庙前：“上神庭克扣愿力千年，不如我们改拜万炉宗！”",
      options: [{ text: "设坛收归香火网", tag: "修为+5000/神晶+", eff: { exp: 5000, stones: 320, merit: 15 } }, { text: "先分粮丹解燃眉急", tag: "功德+25/心魔-15", eff: { merit: 25, demon: -15, stones: -80 } }] },
    { id: "rd_23", tier: "opportunity", realm: "神界", minCh: 34, minLv: 201, title: "荒古神墓的风铃", text: "断碑间悬挂的青铜风铃忽然自鸣，映出上古共炉文明人人皆可问道炼丹的盛景。",
      options: [{ text: "静心观摩三息", tag: "神魂+12/悟性+2", eff: { body: { 神魂: 12 }, insight: 2, exp: 6000 } }, { text: "拓印碑角纹路", tag: "道源+120", eff: { ess: 120 } }] },
    { id: "rd_24", tier: "opportunity", realm: "神界", minCh: 35, minLv: 211, title: "晦天哨塔的漏洞", text: "白阿离携吞金貂潜行三日，带回晦天神庭巡逻换防时刻表，还顺手摸走一袋神晶。",
      options: [{ text: "按图突袭粮仓", tag: "神晶+500/道源+90", eff: { stones: 500, ess: 90, exposureAdd: 15 } }, { text: "暂留作总攻情报", tag: "修为+8000/全队稳", eff: { exp: 8000, demon: -20 } }] },
    { id: "rd_25", tier: "small", realm: "神界", minCh: 34, minLv: 211, title: "炉谱缺页的梦境回响", text: "梦中老君站在空无一人的兜率宫，望着被撕去第一页的《太清天道炉谱》轻叹：“缺的不是功法，是让众生不再跪着的规矩。”",
      options: [{ text: "记于心底坚定道心", tag: "全道心+0.6/神魂+10", eff: { dao: { 护: 0.6, 问: 0.6, 容: 0.6 }, body: { 神魂: 10 } } }, { text: "醒来刻下警言", tag: "修为+7500", eff: { exp: 7500 } }] },
    { id: "rd_26", tier: "small", realm: "any", minCh: 7, minLv: 15, title: "丹灵小满学写自己名字", text: "小满蘸着温热的灵泉在炉台写得歪歪扭扭，还给灰团画了个胖乎乎的圈当脑袋。",
      options: [{ text: "手把手教她写「炉天问道」", tag: "心情+20/心魔-18", eff: { mood: 20, demon: -18, exp: 160 } }, { text: "赏她一颗灵谷糖", tag: "炉灰+3/丹毒-1", eff: { items: { "HUI-01": 3 }, toxin: -1 } }] },
    { id: "rd_27", tier: "small", realm: "神界", minCh: 37, minLv: 230, title: "混沌神雷前夜", text: "终战将至，全队围坐神国小院煮着青芜灵谷粥。苏青梧笑问：“成主宰以后，第一道天条打算写什么？”",
      options: [{ text: "「从此世间再无废籍」", tag: "全属性/心魔归零", eff: { demon: -100, body: { 筋骨: 10, 神魂: 10 }, exp: 10000 } }, { text: "「先放十天假喝粥」", tag: "气血灵力全满/心情+", eff: { hpPct: 1, qiPct: 1, mood: 25, exp: 6000 } }] },
    { id: "rd_28", tier: "small", realm: "any", minCh: 30, minLv: 154, title: "茶楼说书人的新段子", text: "下界茶楼竟已改口讲起《炉天问道》，说一位杂灵根少年踢翻破炉，一路烧穿了伪仙尊的凌霄宝殿！",
      options: [{ text: "笑掷一锭碎灵石打赏", tag: "功德+8/声望", eff: { merit: 8, stones: -5, exp: 120 } }, { text: "坐后排静静听完", tag: "悟性+1/心魔-12", eff: { insight: 1, demon: -12 } }] }
  ];

  if (BMYL.Events && Array.isArray(BMYL.Events.XUN_POOL)) {
    const existing = new Set(BMYL.Events.XUN_POOL.map(x => x.id));
    [...convertedChoices, ...realmDaily].forEach(ev => {
      if (!existing.has(ev.id)) {
        BMYL.Events.XUN_POOL.push(ev);
        existing.add(ev.id);
      }
    });
  }

  // 3. 把全部未挂接的互动剧本挂进 40 章主线（补平全部空章，令 86 段剧本全部可触发！）
  if (BMYL.Story && Array.isArray(BMYL.Story.CHAPTERS) && BMYL.Dialogue && BMYL.Dialogue.SCENES) {
    const allKeys = Object.keys(BMYL.Dialogue.SCENES);
    const used = new Set(BMYL.Story.CHAPTERS.map(c => c.scene).filter(Boolean));
    used.add("prologue"); used.add("ch1_open");
    const extraPool = allKeys.filter(k => !used.has(k));

    // 先按章节号 ch 匹配到对应章节
    const byCh = {};
    const floating = [];
    extraPool.forEach(k => {
      const sc = BMYL.Dialogue.SCENES[k];
      if (sc && sc.ch && sc.ch >= 1 && sc.ch <= 40) {
        (byCh[sc.ch] = byCh[sc.ch] || []).push(k);
      } else {
        floating.push(k);
      }
    });

    // 为没有 scene 的章节优先填充；其余依次分配到 extraScenes 确保全部 86 段剧本挂接！
    let fIdx = 0;
    BMYL.Story.CHAPTERS.forEach(chObj => {
      chObj.extraScenes = chObj.extraScenes || [];
      if (byCh[chObj.ch]) {
        byCh[chObj.ch].forEach(k => {
          if (!chObj.scene) chObj.scene = k;
          else chObj.extraScenes.push(k);
        });
      }
      if (!chObj.scene && fIdx < floating.length) {
        chObj.scene = floating[fIdx++];
      }
    });
    // 剩余漂浮剧本仅分散到中后期章节 (ch>=6) 的 extraScenes，严禁在前 5 章剧透天工残阁等中后期剧情！
    const safeTargets = BMYL.Story.CHAPTERS.filter(c => c.ch >= 6);
    if (safeTargets.length > 0) {
      let idx = 0;
      while (fIdx < floating.length) {
        const chObj = safeTargets[idx % safeTargets.length];
        chObj.extraScenes = chObj.extraScenes || [];
        chObj.extraScenes.push(floating[fIdx++]);
        idx++;
      }
    }
  }
})();
