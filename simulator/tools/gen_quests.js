// 生成 simulator/data/quests.json（25 章主线任务链 + 10 条支线）
// 每章任务经验之和 = 该章等级段需求（v0.9 §2.1），按权重 w 分配。
// 用法：node simulator/tools/gen_quests.js
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'data');
const R = JSON.parse(fs.readFileSync(path.join(dir, 'realms.json'), 'utf8'));
const E = lv => R.levels[lv - 1].expNext;

const CH = [
  { ch: 1, title: '杂灵根 · 破炉认主', plane: '人界', from: 1, to: 2, need: 100, quests: [
    { id: 'q-1-1', type: 'go', loc: 'loc-qingwuwu', minActions: 3, w: 0.35, title: '验脉之辱', story: '天序院验脉台上，你被判定“五行杂灵根·废籍”。柳如烟当众撕了婚书：“我柳如烟的夫君，不能是个连灵气都留不住的废物。”周衍冷笑踩上一脚。大雨里你被赶出验脉台，倒在青芜宗破山门前——代掌门柳阿婆把你拖进灶房，塞来一块杂役木牌：“青芜宗穷，不缺一口饭。”守灵人桑禾教你《吐纳十二式》：“杂灵根也是灵根，先学会听自己的气。”（解锁：修炼）', reward: { techniques: ['XG-02'], flags: ['u_cult'], items: [['CAO-001', 2]], stones: 5 } },
    { id: 'q-1-2', type: 'go', loc: 'loc-qingwuwu', minActions: 6, w: 0.65, title: '丹炉殿的破炉', story: '周衍带人上山羞辱，一掌把你打吐血；柳阿婆拎着拐杖护短，逼他赔东西。周衍把丹炉殿池边一口没人要的三足破炉踢给你：“废人配破炉。”夜里你拿破炉试炼第一炉丹——炉盖八道旧纹骤亮，炉灵灰团醒来，破炉竟是古称“八封炉/归元炉”、民间误传的“老君八卦炉”！炉身化作火纹融进掌心：人炉合一。一炉丹纹极品丹滚出炉底，苏青梧闻香推门：“你把一炉药炼成了教科书。”（解锁：历练·战斗 · 坊市互市 · 百炼炉 · 炉解 · 墙角药圃）', reward: { flags: ['u_explore', 'u_market', 'u_furnace', 'u_lujie', 'u_plant'], items: [['CAO-002', 2], ['DAN-001', 1, '中'], ['HUI-01', 1]], sy: 4, stones: 5 } },
  ]},
  { ch: 2, title: '蚀雾进村', plane: '人界', from: 2, to: 4, need: 272, quests: [
    { id: 'q-2-1', type: 'fight', target: 'e-tianshu', loc: 'loc-qingwuwu', w: 0.35, title: '医棚与蚀化田鼠', story: '帮苏青梧采青芜草、压制蚀化田鼠；她发现你五气驳杂却没爆体。白阿离与桑禾也提着家伙赶来，四个人在灵祠前第一次并肩。', reward: { companions: ['苏青梧', '白阿离', '桑禾'], stones: 10, items: [['CAO-001', 2]] } },
    { id: 'q-2-2', type: 'boss', target: 'b-tanwang', loc: 'loc-qingwuwu', lvReq: 4, w: 0.35, title: '蚀纹獾王', story: '蚀雾随兽潮进村。你抱着破炉站在灵祠前，炉子吸尽蚀雾与残韵，借来獾王的「裂地扑」。', reward: { pets: ['CH-01'], flames: ['HY-01'], techniques: ['SF-01'], items: [['CAO-002', 2]], flags: ['furnaceOn'], stones: 10 } },
    { id: 'q-2-3', type: 'go', loc: 'loc-qingwuwu', w: 0.30, title: '灰团的碎片 · 炉天罩雏形', story: '獾王残韵入炉，灰团吞下后忆起碎片：“八封……共炉……分火。”炉盖浮起一层薄薄暗金罩影——护印炉天罩的雏形。苏青梧断定赤檀需地脉灵枢续命；白阿离发现獾王身上有契坛残纹。山门外，清序使的脚步声近了。', reward: { items: [['HUI-01', 1]], flags: ['shieldSkill'], stones: 15 } }
  ]},
  { ch: 3, title: '清序使上山', plane: '人界', from: 4, to: 6, need: 409, quests: [
    { id: 'q-3-1', type: 'go', loc: 'loc-qingwuwu', w: 0.40, title: '清序使上山', story: '清序使闻人镜率执事踏进青芜宗山门，宣布灵脉枯竭失序，要清收山门、带走“异脉者”。老符师祝翁连夜教你画符；灰团在丹炉殿后院打开炉中庐二层：丹房、器坊（炉铸·炼器）一起亮了。丹印彻底苏醒——有方有料，必出极品。（解锁：炼丹 · 制符 · 功法切换 · 炉铸炼器）', reward: { stones: 20, items: [['CAO-009', 1]], flags: ['danyin', 'u_alchemy', 'u_fu', 'u_tech', 'u_forge'] } },
    { id: 'q-3-2', type: 'item', target: 'DAN-001', qty: 1, w: 0.30, title: '首炉极品回春丹', story: '架起破炉，按苏青梧的方子炼出第一炉——带丹纹的极品回春丹。炉灰扫到丹炉殿墙角，第二天枯草冒出新芽。', reward: { items: [['HUI-01', 1]], techniques: ['XG-10'], stones: 15 } },
    { id: 'q-3-3', type: 'go', loc: 'loc-qingwuwu', w: 0.30, title: '夜探栖霞山', story: '从后山水道绕过封锁；栖霞山前山的蚀雾里露出一段被凿掉名字的石阶。', reward: { items: [['CAO-004', 2]], stones: 20 } }
  ]},
  { ch: 4, title: '废弃灵祠', plane: '人界', from: 6, to: 8, need: 613, quests: [
    { id: 'q-4-1', type: 'go', loc: 'loc-qixiashan', w: 0.30, title: '前山蚀雾林', story: '炉解机关、引火符烧藤、机枢拉桥；清掉蚀化守山兽，找到地宫入口。', reward: { stones: 30, items: [['CAO-005', 2]] } },
    { id: 'q-4-2', type: 'boss', target: 'b-gengkui', loc: 'loc-qixiashan', lvReq: 9, w: 0.40, title: '蚀根傀', story: '地宫深处，蚀根傀守着地脉灵枢。战后取得赤檀灵枝与灵枢余韵；断碑上的《百炼锻骨篇》第一次告诉你：人也是炉鼎。（解锁：淬体）', reward: { techniques: ['XG-05'], items: [['CAO-009', 1], ['CAO-017', 1]], stones: 30, flags: ['canLianTi', 'u_quench'] } },
    { id: 'q-4-3', type: 'go', loc: 'loc-qixiashan', w: 0.30, title: '壁画与八足小炉', story: '壁画上很多小炉围着地脉取暖；角落一口八足小炉，与破炉上的八道旧纹隐隐相似。', reward: { stones: 40, items: [['HUI-01', 2]] } }
  ]},
  { ch: 5, title: '赤檀鹿鸣', plane: '人界', from: 8, to: 11, need: 1539, quests: [
    { id: 'q-5-1', type: 'go', loc: 'loc-qixiashan', w: 0.30, title: '祠外截杀', story: '闻人镜截杀。百炼炉自行立三足、炉盖化炉天罩挡下一击——罩碎、炉壁裂纹。赤檀最后一声鹿鸣震退他。你悟出《百炼炉心诀》：五行相冲，也能在炉中逆序收束。苏青梧递来一枚筑基丹。', reward: { items: [['DAN-017', 1, '中']], techniques: ['XG-73'], stones: 40, flags: ['huyin'] } },
    { id: 'q-5-2', type: 'trial', target: 11, w: 0.35, title: '道试「一炉初成」', story: '山脚破庙：以炉火把五行相冲烧成逆序，撑过第一次承载极限。筑基成功，寿元升至 180。', reward: { stones: 50 } },
    { id: 'q-5-3', type: 'go', loc: 'loc-qingwuwu', w: 0.35, title: '离开青芜坞', story: '阿婆塞给你旧炉锤，村民假装没看见，送你们走。下一站：丹霞城。', reward: { items: [['CAO-001', 3], ['CAO-002', 2]], stones: 50 } }
  ]},
  { ch: 6, title: '丹霞百草', plane: '人界', from: 11, to: 18, need: 6972, quests: [
    { id: 'q-6-1', type: 'fight', target: 'e-wushou', loc: 'loc-danxiacheng', w: 0.30, title: '守庐战 · 歇云小院', story: '一秤斋老算盘给了个没人要的废院；清理蚀雾兽，第一场守庐战。灶台边多了一只丹火兔。（解锁：洞府归庐 · 灵田）', reward: { pets: ['CH-02'], items: [['HUI-01', 2]], stones: 60, flags: ['u_abode', 'u_farm'] } },
    { id: 'q-6-2', type: 'go', loc: 'loc-danxiacheng', w: 0.25, title: '第一次归庐', story: '回元灰腐熟 → 灵田 → 丹房丹印极品丹 → 淬体 → 看账；每 10 天净 +16.7 当量，核心循环跑通。', reward: { items: [['DAN-004', 2], ['DAN-005', 2]], stones: 40 } },
    { id: 'q-6-3', type: 'go', loc: 'loc-danxiacheng', lvReq: 16, w: 0.45, title: '百草评鉴会', story: '茶楼说书人讲“老君八卦炉”，灰团皱眉：八封，不是八卦。评鉴会上辨药控火，初露锋芒。', reward: { pets: ['CH-07'], items: [['DAN-010', 2]], stones: 80, flags: ['scroll1'] } }
  ]},
  { ch: 7, title: '地火窟的丹灵', plane: '人界', from: 18, to: 21, need: 4203, quests: [
    { id: 'q-7-1', type: 'go', loc: 'loc-dihuoku', w: 0.25, title: '地火窟上层 · 赤铜焰', story: '清火傀、采地火芝，取得赤铜焰；古丹庭偏殿的壁画写着“八封归元，非老君也”。', reward: { flames: ['HY-02'], items: [['CAO-017', 2]], treasure: 'BAO-13', flags: ['scroll2'] } },
    { id: 'q-7-2', type: 'boss', target: 'b-shiyanmo', loc: 'loc-dihuoku', lvReq: 20, w: 0.40, title: '噬焰貘', story: '深处战噬焰貘；九转孕灵丹化形的小满现世，你选择护她。姜岐对峙，苏青梧拒燃寿丹。', reward: { items: [['DAN-025', 1, '中'], ['CAO-009', 2]], stones: 60, flags: ['xiaoman'] } },
    { id: 'q-7-3', type: 'trial', target: 21, w: 0.35, title: '道试「百炼成炉」', story: '地火窟熔炉前，地火与驳脉双过载，凝成一颗不纯却能容纳冲突的杂丹。丹印圆融，观火炉归于苏青梧。', reward: { techniques: ['XG-25'], flags: ['danyinRound'], stones: 80 } }
  ]},
  { ch: 8, title: '荒骨原契坛', plane: '人界', from: 21, to: 30, need: 20547, quests: [
    { id: 'q-8-1', type: 'go', loc: 'loc-huangguyuan', w: 0.25, title: '白牙部 · 不猎之约', story: '到荒骨原白牙部；白阿离被讥“幼契者”。接触护灵派阿姆，开启“不猎之约”。', reward: { stones: 120, items: [['CAO-018', 1]] } },
    { id: 'q-8-2', type: 'fight', target: 'e-shihua', loc: 'loc-huangguyuan', w: 0.25, title: '雷暴夜收紫电炎', story: '雷暴夜，蚀化兽群冲出猎场；你在雷火之间收下一缕紫电炎。', reward: { flames: ['HY-04'], items: [['CAO-014', 2]], stones: 150 } },
    { id: 'q-8-3', type: 'boss', target: 'b-tunyuehan', loc: 'loc-huangguyuan', lvReq: 28, w: 0.50, title: '契坛试炼 · 吞月犴', story: '契坛试炼：吞月犴三阶段。白阿离在祖坛前选择结契或归灵，御窍开启。', reward: { techniques: ['SF-05'], items: [['CAO-009', 2]], stones: 200 } }
  ]},
  { ch: 9, title: '天工器冢', plane: '人界', from: 30, to: 37, need: 26897, quests: [
    { id: 'q-9-1', type: 'fight', target: 'e-shikui', loc: 'loc-tiangong-qizhong', lvReq: 30, w: 0.25, title: '器冢外围 · 蒙眼的器修', story: '器冢外围遇谢观澜，帮他拆蚀纹；他教你看意图。镜纹蝶小镜被灯引了进来；苏青梧把婴元丹交给你。', reward: { companions: ['谢观澜'], pets: ['CH-05'], items: [['DAN-033', 1, '中']], stones: 200 } },
    { id: 'q-9-2', type: 'boss', target: 'b-qianshou', loc: 'loc-tiangong-qizhong', lvReq: 31, w: 0.40, title: '蚀傀 · 千手残相', story: '器冢核心战千手残相；谢观澜以照影器炉温炉补壁——炉壁完全修复，护印正式，百炼炉升为灵炉。', reward: { furnaceTier: 1, items: [['DAN-040', 1]], treasure: 'BAO-16', techniques: ['XG-33'], flames: ['HY-08'], stones: 300, flags: ['scroll3'] } },
    { id: 'q-9-3', type: 'trial', target: 31, w: 0.35, title: '道试「照胆炼心」', story: '万器残韵暴走，蚀傀复制出另一个你。你以炉解拆掉它，也拆掉“想证明给天序院看”的心结。碎杂丹，化元婴。', reward: { techniques: ['SF-10'], stones: 300 } }
  ]},
  { ch: 10, title: '升仙台', plane: '人界', from: 37, to: 42, need: 26936, quests: [
    { id: 'q-10-1', type: 'go', loc: 'loc-tianxucheng', w: 0.30, title: '潜入天序城', story: '纯脉评定所、清籍司、107 号灵祠的残念；升仙台的台子不是在送人成仙，是在抽灵。苏青梧把问神丹塞给你。', reward: { items: [['DAN-041', 1, '中'], ['CAO-025', 2]], stones: 300 } },
    { id: 'q-10-2', type: 'boss', target: 'b-wenrenjing', loc: 'loc-tianxucheng', lvReq: 41, w: 0.35, title: '闻人镜 · 升仙台', story: '升仙台主台，与闻人镜再战；衡钧现身招揽——“少死三成，就是最大的善。”', reward: { techniques: ['XG-41'], treasure: 'BAO-22', stones: 400 } },
    { id: 'q-10-3', type: 'trial', target: 41, w: 0.35, title: '道试「天序问心」', story: '在过载边缘，你守住炉心，借逸散灵机化神，第一次撕开界缝——逆升者，去灵界。', reward: { techniques: ['SF-12'], stones: 400 } }
  ]},
  { ch: 11, title: '逆升者', plane: '灵界', from: 42, to: 46, need: 38781, quests: [
    { id: 'q-11-1', type: 'go', loc: 'loc-xuanming-chaotan', w: 0.30, title: '坠入玄溟潮滩', story: '界压与灵潮求生；不系舟的舟婆婆把你们捞了上来，顺带捡到一只灰羽鹤。', reward: { pets: ['CH-03'], items: [['CAO-025', 2]], stones: 400 } },
    { id: 'q-11-2', type: 'go', loc: 'loc-lingdu', w: 0.30, title: '玄溟灵都落脚', story: '码头零工、换灵石、暂居登记；见议长玄珩与衡光台监使晏照。', reward: { stones: 600, items: [['CAO-036', 1]] } },
    { id: 'q-11-3', type: 'go', loc: 'loc-lingdu', w: 0.40, title: '赤檀归位', story: '浮光海滩立营，赤檀灵枝发芽——第一灵归位。灵界灵机浓到吸不完，瓶颈在你自己的管道。', reward: { spirits: ['LT-08'], stones: 500 } }
  ]},
  { ch: 12, title: '浮光海 · 鲸落', plane: '灵界', from: 46, to: 50, need: 71815, quests: [
    { id: 'q-12-1', type: 'go', loc: 'loc-fuguanghai', w: 0.30, title: '鲸落事件', story: '鲸落三方争执；你用天衡账本说服钱潮生：护生态、替代骨材、长期账。青木蚕绵绵结缘。', reward: { pets: ['CH-06'], stones: 800 } },
    { id: 'q-12-2', type: 'go', loc: 'loc-fuguanghai', w: 0.25, title: '海沟寒眼 · 寒溟焰', story: '海沟寻浮光灵核；寒眼解谜，苏青梧取得寒溟焰。', reward: { flames: ['HY-03'], items: [['CAO-034', 1]], stones: 700 } },
    { id: 'q-12-3', type: 'boss', target: 'b-jingsha', loc: 'loc-fuguanghai', lvReq: 49, w: 0.45, title: '沉钟鲸煞', story: '浮光灵祠三事：净祠、寻核、解愿；战沉钟鲸煞。浮光归位，第二灵。', reward: { spirits: ['LT-09'], items: [['CAO-039', 1]], stones: 900 } }
  ]},
  { ch: 13, title: '万契林', plane: '灵界', from: 50, to: 53, need: 87608, quests: [
    { id: 'q-13-1', type: 'go', loc: 'loc-wanqilin', w: 0.30, title: '阿团受伤', story: '赴万契林；白阿离兽化加重、阿团受伤；猎契派与护灵派冲突，祖树契坛试炼开启。苏青梧交给你一枚蕴灵丹。', reward: { items: [['DAN-049', 1, '中'], ['CAO-042', 1]], stones: 900 } },
    { id: 'q-13-2', type: 'trial', target: 51, w: 0.45, title: '道试「万灵同炉」', story: '祖树前，白阿离归灵一枚契纹、重塑契谊；你在祖树灵液与驳脉之间短暂调和万灵，入炼虚。', reward: { techniques: ['XG-49'], stones: 1000 } },
    { id: 'q-13-3', type: 'go', loc: 'loc-wanqilin', w: 0.25, title: '归灵猎手', story: '白阿离以归灵猎手之名立誓：契兽不是资源，是同行者。', reward: { items: [['CAO-049', 1]], stones: 800 } }
  ]},
  { ch: 14, title: '天工残阁', plane: '灵界', from: 53, to: 58, need: 185350, quests: [
    { id: 'q-14-1', type: 'boss', target: 'b-molinjiao', loc: 'loc-wanqilin', lvReq: 53, w: 0.30, title: '墨鳞蛟契坛试炼', story: '墨鳞蛟试炼；衡光台舰队来袭，万契林防御战、再退闻人镜；墨鳞幼蛟墨墨认主。', reward: { pets: ['CH-08'], techniques: ['SF-15'], items: [['CAO-049', 1]], stones: 1000 } },
    { id: 'q-14-2', type: 'go', loc: 'loc-tiangong-cange', w: 0.25, title: '天工残阁', story: '残阁界壁机关、陆藏锋留影；古炉祖的《八封炉图》补全来历——没有太上老君，只有古炉祖与共炉文明。', reward: { stones: 1200, items: [['CAO-045', 1]] } },
    { id: 'q-14-3', type: 'boss', target: 'b-qianshounuo', loc: 'loc-tiangong-cange', lvReq: 56, w: 0.45, title: '千手傩 · 器傀', story: '完全体千手傩；观照升至照虚，取界钉核心与完整图纸。玄炉成——七至八转丹从此可炼。', reward: { furnaceTier: 2, flags: ['scroll45'], techniques: ['XG-62'], items: [['DAN-050', 1]], stones: 1500 } }
  ]},
  { ch: 15, title: '逆升神界', plane: '灵界', from: 58, to: 61, need: 136798, quests: [
    { id: 'q-15-1', type: 'go', loc: 'loc-lingdu', w: 0.30, title: '议会三线说服', story: '灵都清蚀、钱潮生长期账、公开抽灵证据——三派援军到位。', reward: { stones: 1500 } },
    { id: 'q-15-2', type: 'fight', target: 'e-shoucheng', loc: 'loc-jiujingwu', w: 0.35, title: '灵都码头守城战', story: '三路敌袭、守满三波；护庐三足阵脚、弟子编队与炉天罩一起扛。', reward: { stones: 2000, items: [['CAO-036', 2]] } },
    { id: 'q-15-3', type: 'go', loc: 'loc-jiujingwu', w: 0.35, title: '开山 · 百炉宗', story: '旧鲸坞开山：一桌百炉宴，“有脉无类，废料不废；以工换修，以炉养人”。共炉残阵逆升，落入神荒。', reward: { stones: 3000, flags: ['sect'] } }
  ]},
  { ch: 16, title: '神荒古战场', plane: '神界', from: 61, to: 66, need: 296903, quests: [
    { id: 'q-16-1', type: 'go', loc: 'loc-shenhuang', w: 0.25, title: '界压求生', story: '神荒灵机浓度与界压远超灵界；你以界压淬体、一层层卸压。姜砺与神裔归灵派结盟，送你一枚太阴洗髓丹。', reward: { items: [['DAN-061', 1, '中'], ['CAO-041', 2]], stones: 2000 } },
    { id: 'q-16-2', type: 'trial', target: 61, w: 0.35, title: '道试「界压淬炉」', story: '古战场外围，法相与肉身相合；合体成，神界自由行动。', reward: { techniques: ['XG-64'], stones: 2500 } },
    { id: 'q-16-3', type: 'boss', target: 'b-duanyue', loc: 'loc-shenhuang', lvReq: 65, w: 0.40, title: '蚀化神将 · 断岳', story: '古战场熔核，收赭皇焰，战断岳。南麓的朱明残巢里，还有一朵南明离火在等有缘人。', reward: { flames: ['HY-05'], techniques: ['SF-14'], items: [['DAN-064', 1, '中']], stones: 3000 } }
  ]},
  { ch: 17, title: '守灵原', plane: '神界', from: 66, to: 70, need: 292459, quests: [
    { id: 'q-17-1', type: 'go', loc: 'loc-shoulingyuan', w: 0.35, title: '守灵原三处遗迹', story: '三处守灵人遗迹，听檀母的故事；守灵不是当电池，而是与灵同行。石甲龟老石从遗迹里跟了出来。', reward: { pets: ['CH-04'], items: [['CAO-073', 1]], stones: 2500 } },
    { id: 'q-17-2', type: 'boss', target: 'b-tanmu', loc: 'loc-shoulingyuan', lvReq: 68, w: 0.65, title: '蚀化檀母', story: '四条根须对应护、问、容、惧——不是硬杀，是净化与炉解逐一化解，解愿。磐岳归位，第三灵。', reward: { spirits: ['LT-10'], items: [['CAO-046', 2]], stones: 3000 } }
  ]},
  { ch: 18, title: '守炉人', plane: '神界', from: 70, to: 73, need: 266147, quests: [
    { id: 'q-18-1', type: 'go', loc: 'loc-shoulingyuan', w: 0.40, title: '界缝 · 归墟冷焰', story: '下探界缝：苏青梧寻回归墟冷焰，白阿离遇烛夜鹿；沈拙的真相摊开——八封炉、守炉匠、共炉炉心。', reward: { flames: ['HY-06'], items: [['CAO-050', 1]], treasure: 'BAO-09', stones: 3500 } },
    { id: 'q-18-2', type: 'trial', target: 71, w: 0.35, title: '道试「炉心问火」', story: '界缝炉心前，旧炉锤敲响炉壁。你承认自己就是灶火——大乘；三昧真火大成，炼心。', reward: { techniques: ['XG-57'], flags: ['scroll67'], stones: 3500 } },
    { id: 'q-18-3', type: 'go', loc: 'loc-shoulingyuan', w: 0.25, title: '小满身世', story: '小满是共炉文明丹灵计划最后的作品；《百炼炉心诀》完整。', reward: { items: [['DAN-057', 1]], stones: 3000 } }
  ]},
  { ch: 19, title: '衡光天宫', plane: '神界', from: 73, to: 78, need: 539953, quests: [
    { id: 'q-19-1', type: 'go', loc: 'loc-hengGuang', w: 0.30, title: '潜入衡光天宫', story: '救被囚的器灵与守灵人、关三处外阵；观照升至无垢，照胆成仙宝雏形。', reward: { items: [['DAN-057', 1]], stones: 5000 } },
    { id: 'q-19-2', type: 'fight', target: 'e-qikui2', loc: 'loc-hengGuang', w: 0.30, title: '外阵器傀', story: '外阵器傀拦路；你以无垢之眼一一拆解。', reward: { stones: 6000, items: [['CAO-058', 1]] } },
    { id: 'q-19-3', type: 'go', loc: 'loc-hengGuang', lvReq: 76, w: 0.40, title: '闻人镜的托付', story: '名册齐全。闻人镜把界钉核心与太初星图放在桌上：“我保不住师父，也保不住天工阁，只能保住这根钉子。”百炉宗升格山门。', reward: { treasure: 'BAO-25', flags: ['sectTier2'], stones: 8000 } }
  ]},
  { ch: 20, title: '天序真人', plane: '神界', from: 78, to: 81, need: 387421, quests: [
    { id: 'q-20-1', type: 'go', loc: 'loc-tianxu-zhushu', w: 0.45, title: '攻入天序主枢', story: '炼界丹的真相摊在眼前；谢观澜重铸界钉，三灵共鸣。踏入太初仙域前，苏青梧把渡厄丹塞进你手里。', reward: { items: [['DAN-059', 1, '中']], stones: 8000 } },
    { id: 'q-20-2', type: 'boss', target: 'b-hengjun1', loc: 'loc-tianxu-zhushu', lvReq: 78, w: 0.55, title: '衡钧 · 天序真人（第一战）', story: '天序领域每两回合宣布一条规则；你用炉解拆掉一颗颗序眼。衡钧败退太初。', reward: { items: [['CAO-057', 1]], stones: 9000 } }
  ]},
  { ch: 21, title: '太初无尘', plane: '仙界', from: 81, to: 83, need: 295470, quests: [
    { id: 'q-21-1', type: 'go', loc: 'loc-qingchenxiang', w: 0.35, title: '清尘巷', story: '仙域脚下的弃民巷子；阿素递来一碗灶火熬的粥，人间香火挡住纯度天劫的压制。', reward: { stones: 9000 } },
    { id: 'q-21-2', type: 'trial', target: 81, w: 0.35, title: '道试「劫火炼炉」', story: '纯度天劫要把你烧成标准钢；你以百炼炉收劫火、五气逆序淬体，把天劫也当成燃料。渡劫成。', reward: { techniques: ['XG-65'], stones: 10000 } },
    { id: 'q-21-3', type: 'go', loc: 'loc-qingchenxiang', w: 0.30, title: '帮清尘人修炉', story: '帮清尘人修炉、找名字，救下被押送的丹灵残魂；清尘人成为百炉宗的新弟子。', reward: { items: [['CAO-059', 1]], stones: 9000 } }
  ]},
  { ch: 22, title: '万炉殿', plane: '仙界', from: 83, to: 85, need: 318185, quests: [
    { id: 'q-22-1', type: 'go', loc: 'loc-wanludian', w: 0.40, title: '万炉殿上层 · 关三炉眼', story: '关丹炉层、器炉层炉眼；救出被当耗材的丹灵与器灵。炉底的日炉残室里藏着太阳真火。', reward: { items: [['CAO-060', 1]], stones: 12000 } },
    { id: 'q-22-2', type: 'boss', target: 'b-lianjie', loc: 'loc-wanludian', lvReq: 84, w: 0.60, title: '万炉殿主 · 炼界丹傀', story: '小满安抚、炉解炉眼，炼界丹傀倒下。天炉·归元阶就绪，八封残页第八页合上：仙庭只学会八封抽灵，没学会共炉分火。', reward: { furnaceTier: 3, flags: ['scroll8'], techniques: ['SF-16'], items: [['DAN-067', 1]], stones: 15000 } }
  ]},
  { ch: 23, title: '归墟莲开', plane: '归墟', from: 85, to: 87, need: 342648, quests: [
    { id: 'q-23-1', type: 'go', loc: 'loc-guixu-waihuan', w: 0.35, title: '归墟外环 · 名字碑林', story: '蚀海、废器山、名字碑林；被丢掉的东西都在这里，三灵为你指路。', reward: { stones: 12000, items: [['CAO-069', 1]] } },
    { id: 'q-23-2', type: 'go', loc: 'loc-guixu-luxin', w: 0.25, title: '四灵仪式 · 墟莲归位', story: '归墟炉心，墟莲归位——第四灵；八印全亮，封归印就绪，太初源焰入炉。', reward: { spirits: ['LT-11'], flames: ['HY-07'], stones: 12000 } },
    { id: 'q-23-3', type: 'boss', target: 'b-wuxiangying', loc: 'loc-guixu-luxin', lvReq: 86, w: 0.40, title: '外寂之喉 · 无相影', story: '外寂之喉的低语里全是“被丢掉”的名字；四灵合击，无相影散。', reward: { items: [['CAO-065', 1]], stones: 15000 } }
  ]},
  { ch: 24, title: '天序终局', plane: '仙界', from: 87, to: 89, need: 368990, quests: [
    { id: 'q-24-1', type: 'go', loc: 'loc-shengxiantai-zhutai', w: 0.40, title: '回升仙台主台', story: '衡钧与升仙台合体：万剑归序。界钉控制权易手，太初灯火骤暗——外寂要来了。', reward: { stones: 15000 } },
    { id: 'q-24-2', type: 'boss', target: 'b-hengjun2', loc: 'loc-shengxiantai-zhutai', lvReq: 87, w: 0.60, title: '衡钧 · 天序真人（终战）', story: '三阶段：序律 → 万剑 → 天序真人。衡钧败，只问了一句：“你的解，能少死几个人？”', reward: { stones: 18000, items: [['CAO-061', 1]] } }
  ]},
  { ch: 25, title: '万炉同燃', plane: '归墟', from: 89, to: 90, need: 195000, quests: [
    { id: 'q-25-1', type: 'boss', target: 'b-wuxiang', loc: 'loc-guixu-luxin', lvReq: 89, w: 0.60, title: '终局战 · 万炉同燃', story: '无相三阶段：千面照影、万炉同燃、灰团分火。四灵、同伴与灰团合击，拆解无相。', reward: { stones: 20000 } },
    { id: 'q-25-2', type: 'go', loc: 'loc-guixu-luxin', w: 0.40, title: '最终三选一', story: '灰团把炉火分成千万颗火星。续灯？断梯？还是共炉？——这一把火，由你来分。', reward: { flags: ['endingReady'] } }
  ]}
];

const sideQuests = [
  { id: 's-01', title: '一秤斋订单：青芜草', need: ['CAO-001', 5], stones: 25 },
  { id: 's-02', title: '药铺订单：宁神花', need: ['CAO-009', 3], stones: 30 },
  { id: 's-03', title: '丹霞谷订单：地火芝', need: ['CAO-017', 2], stones: 80 },
  { id: 's-04', title: '外坊订单：回春丹', need: ['DAN-001', 3], stones: 60 },
  { id: 's-05', title: '雷击木委托', need: ['CAO-018', 2], stones: 150 },
  { id: 's-06', title: '寒髓草委托', need: ['CAO-025', 2], stones: 400 },
  { id: 's-07', title: '神荒收购：朱明火枣', need: ['CAO-041', 2], stones: 1500 },
  { id: 's-08', title: '仙域收购：九节云芝', need: ['CAO-049', 2], stones: 4000 },
  { id: 's-09', title: '归元订单：玄玉参', need: ['CAO-057', 2], stones: 9000 },
  { id: 's-10', title: '炉心订单：太初道果', need: ['CAO-065', 1], stones: 30000 }
];

const quests = [];
const chapters = [];
let totalNeed = 0, totalExp = 0;
for (const c of CH) {
  let need = 0; for (let lv = c.from; lv < c.to; lv++) need += E(lv);
  if (need !== c.need) throw new Error('need mismatch ch' + c.ch + ': calc ' + need + ' vs spec ' + c.need);
  let wsum = 0; for (const q of c.quests) wsum += q.w;
  if (Math.abs(wsum - 1) > 1e-9) throw new Error('weight sum != 1 in ch' + c.ch + ' = ' + wsum);
  let acc = 0;
  c.quests.forEach((q, i) => {
    const exp = i === c.quests.length - 1 ? need - acc : Math.round(need * q.w);
    acc += exp;
    quests.push({
      id: q.id, ch: c.ch, chapterTitle: c.title, plane: c.plane,
      type: q.type, title: q.title, story: q.story,
      loc: q.loc || null, target: q.target || null, qty: q.qty || null, lvReq: q.lvReq || 0, minActions: q.minActions || 0,
      exp, reward: q.reward || {}
    });
  });
  chapters.push({ ch: c.ch, title: c.title, plane: c.plane, fromLv: c.from, toLv: c.to, need, exp: acc });
  totalNeed += need; totalExp += acc;
}

const out = {
  meta: {
    name: '百脉一炉 · 任务链（25 章主线 + 支线）', version: '1.0',
    source: 'v0.5 剧情总纲 25 章/Lv1–60 + v0.9 §2.1 逐章预算',
    note: '主线按数组顺序推进：完成当前→自动发奖→下一章；type: go(到地点+等级) / fight(击败指定敌人) / boss(击败Boss) / item(持有并交付) / trial(达到目标等级=通过道试)。'
  },
  totalNeed, totalExp, chapters, quests, sideQuests
};
fs.writeFileSync(path.join(dir, 'quests.json'), JSON.stringify(out, null, 1), 'utf8');
console.log('quests.json:', quests.length, 'main quests,', sideQuests.length, 'side quests; chapters', chapters.length, '; totalNeed', totalNeed, 'totalExp', totalExp);
console.log(chapters.map(c => 'Ch' + c.ch + ':' + c.need).join(' '));
