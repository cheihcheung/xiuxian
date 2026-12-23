/* 手绘风格 SVG 游戏图标、八封百炼炉主图、山水背景与人物/妖兽剪影 */
window.BMYL = window.BMYL || {};

BMYL.Icons = {
  // 八封百炼炉（核心视觉）
  furnace(size = 170, glow = true) {
    return `<svg viewBox="0 0 180 180" width="${size}" height="${size}" class="${glow ? "ember-flicker" : ""}">
      <defs>
        <radialGradient id="fgFire" cx="50%" cy="55%" r="45%">
          <stop offset="0%" stop-color="#fff0b8" stop-opacity="0.95"/>
          <stop offset="48%" stop-color="#ef7d3b" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#5c1f0e" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="bronzeBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#d9ae62"/>
          <stop offset="42%" stop-color="#7d582e"/>
          <stop offset="100%" stop-color="#3b2612"/>
        </linearGradient>
        <linearGradient id="lidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#e8c376"/>
          <stop offset="100%" stop-color="#5e401e"/>
        </linearGradient>
      </defs>
      <!-- 背后灵环与火光 -->
      <circle cx="90" cy="96" r="68" fill="url(#fgFire)"/>
      <circle cx="90" cy="90" r="76" fill="none" stroke="rgba(230,179,85,0.38)" stroke-width="1.2" stroke-dasharray="6 5"/>
      <!-- 三足 -->
      <path d="M58 124 L46 154 L58 156 L68 130 Z" fill="url(#bronzeBody)" stroke="#e6b355" stroke-width="1.2"/>
      <path d="M122 124 L134 154 L122 156 L112 130 Z" fill="url(#bronzeBody)" stroke="#e6b355" stroke-width="1.2"/>
      <path d="M85 130 L82 158 L98 158 L95 130 Z" fill="#5e3e1c" stroke="#c99b4f" stroke-width="1.2"/>
      <!-- 双耳 -->
      <path d="M46 82 C26 78, 24 106, 48 104" fill="none" stroke="url(#bronzeBody)" stroke-width="8" stroke-linecap="round"/>
      <path d="M134 82 C154 78, 156 106, 132 104" fill="none" stroke="url(#bronzeBody)" stroke-width="8" stroke-linecap="round"/>
      <!-- 炉腹 -->
      <path d="M48 76 C38 110, 52 138, 90 138 C128 138, 142 110, 132 76 Z" fill="url(#bronzeBody)" stroke="#f0c774" stroke-width="1.6"/>
      <!-- 炉心火纹 -->
      <circle cx="90" cy="105" r="20" fill="#2b140c" stroke="#ffd982" stroke-width="1.5"/>
      <path d="M90 89 C82 99, 82 112, 90 116 C98 112, 98 99, 90 89 Z" fill="#ff9f43"/>
      <path d="M90 96 C86 102, 86 110, 90 113 C94 110, 94 102, 90 96 Z" fill="#fff3c4"/>
      <!-- 八封微纹 -->
      <path d="M62 96 L70 96 M62 104 L68 104 M110 96 L118 96 M112 104 L118 104" stroke="#ffd982" stroke-width="1.5" opacity="0.72"/>
      <!-- 炉口与缺角炉盖 -->
      <ellipse cx="90" cy="74" rx="44" ry="11" fill="#3a2310" stroke="#ffd982" stroke-width="1.6"/>
      <path d="M52 70 C52 46, 128 46, 128 70 Z" fill="url(#lidGrad)" stroke="#f5d287" stroke-width="1.5"/>
      <!-- 盖钮（灰团微光） -->
      <circle cx="90" cy="46" r="10" fill="#7be3be" opacity="0.88" stroke="#fff3c4" stroke-width="1.5"/>
      <circle cx="87" cy="44" r="2" fill="#0d1d22"/>
      <circle cx="93" cy="44" r="2" fill="#0d1d22"/>
      <!-- 炉口飘火 -->
      <path d="M74 66 Q76 52 80 62" fill="none" stroke="#ffbe5c" stroke-width="2" opacity="0.7"/>
      <path d="M104 65 Q106 50 110 60" fill="none" stroke="#ffbe5c" stroke-width="2" opacity="0.7"/>
    </svg>`;
  },

  // 场景远景山水画卷 SVG
  sceneLandscape(realmCls = "") {
    const skyGlow = realmCls === "realm-spirit" ? "#4fa8e0"
      : realmCls === "realm-god" ? "#ef7d3b"
      : realmCls === "realm-immortal" ? "#ffd982"
      : realmCls === "realm-ruin" ? "#a468de" : "#7be3be";
    return `<svg viewBox="0 0 1200 540" preserveAspectRatio="xMidYMax slice" class="scene-art-svg">
      <defs>
        <radialGradient id="moonGlow" cx="50%" cy="22%" r="32%">
          <stop offset="0%" stop-color="${skyGlow}" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="${skyGlow}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1200" height="540" fill="url(#moonGlow)"/>
      <!-- 远山 -->
      <path d="M0 360 Q140 210 290 310 T620 270 T940 290 T1200 220 L1200 540 L0 540 Z" fill="rgba(16,38,44,0.52)"/>
      <!-- 中山 -->
      <path d="M0 400 Q180 280 390 365 T810 310 T1200 350 L1200 540 L0 540 Z" fill="rgba(11,26,32,0.72)"/>
      <!-- 近坡与灵台地坪 -->
      <path d="M0 450 Q320 400 600 420 T1200 445 L1200 540 L0 540 Z" fill="rgba(7,16,20,0.92)"/>
      <!-- 古赤檀树剪影（左侧） -->
      <path d="M120 440 Q135 370 112 315 M112 315 Q82 290 58 295 M112 315 Q148 278 184 282" stroke="rgba(34,26,22,0.9)" stroke-width="10" fill="none" stroke-linecap="round"/>
      <circle cx="88" cy="276" r="34" fill="${skyGlow}" opacity="0.14"/>
      <circle cx="152" cy="268" r="42" fill="${skyGlow}" opacity="0.11"/>
      <!-- 灵台石环（中央地面） -->
      <ellipse cx="600" cy="410" rx="220" ry="44" fill="none" stroke="rgba(230,179,85,0.22)" stroke-width="2"/>
      <ellipse cx="600" cy="410" rx="165" ry="30" fill="none" stroke="rgba(230,179,85,0.16)" stroke-width="1" stroke-dasharray="10 8"/>
      <!-- 远方阁楼剪影（右侧） -->
      <g fill="rgba(10,20,24,0.85)" transform="translate(930,305)">
        <rect x="24" y="45" width="76" height="58"/>
        <path d="M4 48 L62 18 L120 48 Z"/>
        <path d="M18 28 L62 4 L106 28 Z"/>
        <rect x="54" y="72" width="16" height="18" fill="${skyGlow}" opacity="0.45"/>
      </g>
    </svg>`;
  },

  // 人物头像徽章（SVG 原创剪影+主色；主角支持自定义姓氏/首字！）
  avatar(id = "player", color = "#e6b355", customChar = "") {
    const labelMap = {
      player: "渡", su: "苏", bai: "白", sang: "桑", xie: "谢", yunshu: "云",
      zhou: "周", liu: "柳", apo: "婆", huituan: "灰", laojun: "老", wenren: "闻", hengjun: "衡"
    };
    const ch = customChar ? String(customChar).trim().slice(0, 1) : (labelMap[id] || "修");
    const safeId = `${id}_${ch.charCodeAt(0)}`;
    return `<svg viewBox="0 0 60 60" width="100%" height="100%">
      <defs>
        <radialGradient id="av_${safeId}" cx="50%" cy="32%" r="65%">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#0b171b"/>
        </radialGradient>
      </defs>
      <rect width="60" height="60" fill="url(#av_${safeId})"/>
      <circle cx="30" cy="24" r="10" fill="${color}" opacity="0.28"/>
      <path d="M13 54 C14 38, 46 38, 47 54 Z" fill="${color}" opacity="0.34"/>
      <text x="30" y="39" text-anchor="middle" font-family="STZhongsong,KaiTi,serif" font-size="24" font-weight="700" fill="#fff2d6">${ch}</text>
    </svg>`;
  },

  // 妖兽/Boss 徽章
  enemyArt(elem = "蚀", isBoss = false) {
    const colors = { "金": "#e8c96c", "木": "#52c484", "水": "#4fa8e0", "火": "#f07043", "土": "#c29563", "雷": "#b488ff", "冰": "#8be0f7", "蚀": "#a468de", "净": "#7be3be" };
    const c = colors[elem] || "#a468de";
    return `<svg viewBox="0 0 64 64" width="100%" height="100%">
      <circle cx="32" cy="32" r="28" fill="${c}" opacity="0.22"/>
      ${isBoss
        ? `<polygon points="32,8 50,24 44,52 20,52 14,24" fill="${c}" opacity="0.45" stroke="${c}" stroke-width="2"/>
           <circle cx="24" cy="28" r="3.5" fill="#fff4d6"/><circle cx="40" cy="28" r="3.5" fill="#fff4d6"/>
           <path d="M22 40 Q32 48 42 40" stroke="#fff4d6" stroke-width="2" fill="none"/>`
        : `<circle cx="32" cy="32" r="18" fill="${c}" opacity="0.42" stroke="${c}" stroke-width="1.5"/>
           <text x="32" y="39" text-anchor="middle" font-family="STZhongsong,serif" font-size="20" fill="#fff2d6">${elem}</text>`}
    </svg>`;
  },

  // 小图标集（导航 / 行动 / 资源）
  small(name) {
    const icons = {
      stage: `<svg viewBox="0 0 24 24" fill="none" stroke="#ffd982" stroke-width="1.8"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 10v9h14v-9"/><path d="M10 19v-5h4v5"/></svg>`,
      furnace: `<svg viewBox="0 0 24 24" fill="none" stroke="#ef8d4d" stroke-width="1.8"><path d="M6 10c0 5 2.5 8 6 8s6-3 6-8H6z"/><path d="M8 18l-1 3M16 18l1 3M12 18v3"/><path d="M7 10c0-3 2.2-5 5-5s5 2 5 5"/><path d="M12 2v3"/></svg>`,
      estate: `<svg viewBox="0 0 24 24" fill="none" stroke="#7be3be" stroke-width="1.8"><rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="6" rx="1"/><rect x="14" y="14" width="7" height="6" rx="1"/></svg>`,
      map: `<svg viewBox="0 0 24 24" fill="none" stroke="#8ad4f5" stroke-width="1.8"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/></svg>`,
      party: `<svg viewBox="0 0 24 24" fill="none" stroke="#e8c96c" stroke-width="1.8"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.5 2.5-6 6-6s6 2.5 6 6"/><path d="M15 15c2.5 0 5 1.8 5 5"/></svg>`,
      qi: `<svg viewBox="0 0 24 24" fill="none" stroke="#66ccf7" stroke-width="1.8"><circle cx="12" cy="12" r="7"/><path d="M12 5c3 2 3 5 0 7s-3 5 0 7"/></svg>`,
      meditate: `<svg viewBox="0 0 24 24" fill="none" stroke="#c484ff" stroke-width="1.8"><circle cx="12" cy="6" r="2.5"/><path d="M5 19c2-4 5-6 7-6s5 2 7 6"/><path d="M7 18h10"/></svg>`,
      spirit: `<svg viewBox="0 0 24 24" fill="none" stroke="#c484ff" stroke-width="1.8"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="3" fill="#c484ff" fill-opacity="0.35"/><circle cx="12" cy="12" r="1" fill="#fff"/></svg>`,
      herb: `<svg viewBox="0 0 24 24" fill="none" stroke="#52c484" stroke-width="1.8"><path d="M12 21V9"/><path d="M12 13C7 13 4 9 4 5c4 0 8 3 8 8z"/><path d="M12 11c4 0 8-3 8-7-4 0-8 2.5-8 7z"/></svg>`,
      body: `<svg viewBox="0 0 24 24" fill="none" stroke="#f0a856" stroke-width="1.8"><path d="M6 12h12"/><path d="M8 7v10M16 7v10M4 9v6M20 9v6"/></svg>`,
      compass: `<svg viewBox="0 0 24 24" fill="none" stroke="#8ad4f5" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><polygon points="10,10 16,8 14,14 8,16"/></svg>`,
      heal: `<svg viewBox="0 0 24 24" fill="none" stroke="#7be3be" stroke-width="1.8"><path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="9"/></svg>`,
      repair: `<svg viewBox="0 0 24 24" fill="none" stroke="#e6b355" stroke-width="1.8"><path d="M4 20l9-9"/><path d="M14 4l6 6-3 3-6-6 3-3z"/></svg>`,
      tea: `<svg viewBox="0 0 24 24" fill="none" stroke="#f0b68b" stroke-width="1.8"><path d="M5 10h12v5a5 5 0 01-5 5h-2a5 5 0 01-5-5v-5z"/><path d="M17 11h2a2 2 0 010 4h-2"/><path d="M9 6c0-1 1-2 1-3M13 6c0-1 1-2 1-3"/></svg>`,
      stone: `<svg viewBox="0 0 24 24" fill="#66ccf7" opacity="0.9"><polygon points="12,2 20,9 17,21 7,21 4,9"/></svg>`,
      ess: `<svg viewBox="0 0 24 24" fill="#ef8d4d"><path d="M12 2c2 5 6 7 6 12a6 6 0 11-12 0c0-5 4-7 6-12z"/></svg>`,
      wish: `<svg viewBox="0 0 24 24" fill="#ffd982"><polygon points="12,2 15,9 22,12 15,15 12,22 9,15 2,12 9,9"/></svg>`,
      ash: `<svg viewBox="0 0 24 24" fill="#9bc9b3"><circle cx="9" cy="13" r="4"/><circle cx="15" cy="11" r="3.5"/><circle cx="12" cy="17" r="3"/></svg>`,
      medal: `<svg viewBox="0 0 24 24" fill="#e6b355"><circle cx="12" cy="12" r="8"/><text x="12" y="16" text-anchor="middle" font-size="10" fill="#211406" font-weight="700">勋</text></svg>`
    };
    return icons[name] || icons.qi;
  },

  // 《仙剑 / 伏魔记》国风战斗远景与八卦演武台 SVG
  combatBackdrop(realmCls = "") {
    const pal = realmCls === "realm-spirit"
      ? { top: "#071b28", mid: "#0f3348", glow: "#66ccf7", floor: "#142f3d", line: "rgba(102,204,247,0.28)" }
      : realmCls === "realm-god"
      ? { top: "#1e0d0a", mid: "#3d1e15", glow: "#ff9b54", floor: "#281611", line: "rgba(255,155,84,0.28)" }
      : realmCls === "realm-immortal"
      ? { top: "#1a1f31", mid: "#30364f", glow: "#ffe08c", floor: "#222536", line: "rgba(255,224,140,0.32)" }
      : realmCls === "realm-ruin"
      ? { top: "#14091e", mid: "#28143b", glow: "#b88cff", floor: "#1b1028", line: "rgba(184,140,255,0.28)" }
      : { top: "#081820", mid: "#153438", glow: "#ffd982", floor: "#18282b", line: "rgba(230,179,85,0.26)" };
    return `<svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" class="rpg-bg-svg">
      <defs>
        <linearGradient id="cbSky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${pal.top}"/>
          <stop offset="56%" stop-color="${pal.mid}"/>
          <stop offset="100%" stop-color="${pal.floor}"/>
        </linearGradient>
        <radialGradient id="cbMoon" cx="50%" cy="22%" r="28%">
          <stop offset="0%" stop-color="${pal.glow}" stop-opacity="0.55"/>
          <stop offset="45%" stop-color="${pal.glow}" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="${pal.glow}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="cbFloor" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${pal.floor}" stop-opacity="0.88"/>
          <stop offset="100%" stop-color="#070f12" stop-opacity="0.98"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="520" fill="url(#cbSky)"/>
      <rect width="1200" height="520" fill="url(#cbMoon)"/>
      <!-- 皓月 -->
      <circle cx="600" cy="112" r="56" fill="${pal.glow}" opacity="0.22"/>
      <circle cx="600" cy="112" r="38" fill="#fff4d6" opacity="0.72"/>
      <!-- 层云 -->
      <path d="M80 150 Q160 128 260 148 Q330 135 410 152 L410 165 L80 165 Z" fill="rgba(255,244,214,0.06)"/>
      <path d="M790 130 Q890 110 990 132 Q1080 120 1160 138 L1160 152 L790 152 Z" fill="rgba(255,244,214,0.06)"/>
      <!-- 远山叠嶂 -->
      <path d="M0 280 Q150 165 320 245 T640 205 T960 235 T1200 180 L1200 320 L0 320 Z" fill="rgba(10,22,28,0.68)"/>
      <path d="M0 300 Q220 215 440 280 T880 245 T1200 270 L1200 330 L0 330 Z" fill="rgba(8,18,22,0.84)"/>
      <!-- 远方古观飞檐 -->
      <g fill="rgba(7,14,18,0.9)" transform="translate(960,185)">
        <rect x="24" y="40" width="84" height="58"/>
        <path d="M2 44 L66 12 L130 44 Z"/>
        <path d="M18 24 L66 0 L114 24 Z"/>
        <rect x="54" y="62" width="22" height="24" fill="${pal.glow}" opacity="0.38"/>
      </g>
      <!-- 左侧古松剪影 -->
      <path d="M90 315 Q108 245 86 198 M86 198 Q50 176 26 184 M86 198 Q128 168 164 176" stroke="rgba(18,16,14,0.92)" stroke-width="11" fill="none" stroke-linecap="round"/>
      <ellipse cx="52" cy="172" rx="44" ry="18" fill="rgba(14,38,34,0.72)"/>
      <ellipse cx="136" cy="164" rx="50" ry="20" fill="rgba(14,38,34,0.68)"/>
      <!-- 演武石台地面（透视棋盘 + 八卦阵纹） -->
      <polygon points="0,305 1200,305 1200,520 0,520" fill="url(#cbFloor)"/>
      <line x1="0" y1="305" x2="1200" y2="305" stroke="${pal.line}" stroke-width="2"/>
      <line x1="0" y1="355" x2="1200" y2="355" stroke="${pal.line}" stroke-width="1" opacity="0.5"/>
      <line x1="0" y1="420" x2="1200" y2="420" stroke="${pal.line}" stroke-width="1" opacity="0.4"/>
      <line x1="600" y1="305" x2="600" y2="520" stroke="${pal.line}" stroke-width="1" opacity="0.3"/>
      <line x1="400" y1="305" x2="140" y2="520" stroke="${pal.line}" stroke-width="1" opacity="0.32"/>
      <line x1="800" y1="305" x2="1060" y2="520" stroke="${pal.line}" stroke-width="1" opacity="0.32"/>
      <line x1="200" y1="305" x2="-120" y2="520" stroke="${pal.line}" stroke-width="1" opacity="0.22"/>
      <line x1="1000" y1="305" x2="1320" y2="520" stroke="${pal.line}" stroke-width="1" opacity="0.22"/>
      <!-- 中央八卦灵阵 -->
      <ellipse cx="600" cy="405" rx="230" ry="62" fill="none" stroke="${pal.line}" stroke-width="2.5"/>
      <ellipse cx="600" cy="405" rx="178" ry="46" fill="none" stroke="${pal.line}" stroke-width="1.2" stroke-dasharray="10 8"/>
      <ellipse cx="600" cy="405" rx="108" ry="26" fill="${pal.glow}" opacity="0.06"/>
    </svg>`;
  },

  // 我方仙侠全身立绘 SVG（经典《仙剑》右下侧背影英姿）
  heroSprite(id = "player", color = "#e6b355") {
    const weapon = id === "su"
      ? `<circle cx="18" cy="42" r="10" fill="#ff7043" opacity="0.5"/><path d="M18 30 Q26 42 18 52 Q10 42 18 30Z" fill="#ffd982"/>`
      : id === "bai"
      ? `<path d="M10 52 L34 36 L38 42 L14 58Z" fill="#c9b699" stroke="#e8c96c" stroke-width="1.5"/>`
      : id === "sang"
      ? `<path d="M20 76 Q18 44 26 22" stroke="#52c484" stroke-width="3.5" fill="none"/><circle cx="26" cy="20" r="6" fill="#a8f0c6"/>`
      : id === "yunshu"
      ? `<path d="M10 64 L32 32" stroke="#c9b6ff" stroke-width="4" stroke-linecap="round"/><line x1="12" y1="60" x2="30" y2="36" stroke="#fff" stroke-width="1"/>`
      : `<line x1="14" y1="68" x2="30" y2="10" stroke="#ffe08c" stroke-width="3.2" stroke-linecap="round"/><path d="M10 54 L26 50" stroke="#c99b4f" stroke-width="4" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 88 110" class="rpg-sprite-svg hero">
      <defs>
        <linearGradient id="robe_${id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${color}"/>
          <stop offset="100%" stop-color="#17252b"/>
        </linearGradient>
      </defs>
      <!-- 飘带 -->
      <path d="M46 44 Q74 52 80 78" stroke="${color}" stroke-width="4.5" fill="none" opacity="0.65" stroke-linecap="round"/>
      <path d="M44 50 Q70 64 76 92" stroke="#fff2d6" stroke-width="2" fill="none" opacity="0.45" stroke-linecap="round"/>
      <!-- 兵器 / 法宝 -->
      ${weapon}
      <!-- 长袍裙裾 -->
      <path d="M32 46 L56 46 L68 100 L22 100 Z" fill="url(#robe_${id})" stroke="rgba(255,232,175,0.6)" stroke-width="1.4"/>
      <path d="M34 48 L22 72 L30 76 L38 56" fill="url(#robe_${id})" stroke="rgba(255,232,175,0.45)" stroke-width="1"/>
      <path d="M54 48 L66 72 L58 76 L50 56" fill="url(#robe_${id})" stroke="rgba(255,232,175,0.45)" stroke-width="1"/>
      <!-- 腰带金纹 -->
      <rect x="33" y="62" width="22" height="5" rx="2" fill="#ffd982" opacity="0.85"/>
      <!-- 头部与束发发冠 -->
      <circle cx="44" cy="30" r="12" fill="#1b1a1c" stroke="${color}" stroke-width="1.5"/>
      <path d="M35 28 Q44 12 53 28" fill="#111"/>
      <rect x="39" y="12" width="10" height="7" rx="2" fill="#e6b355"/>
      <line x1="34" y1="15" x2="54" y2="15" stroke="#fff2d6" stroke-width="1.6"/>
      <!-- 脚下护体微光 -->
      <ellipse cx="44" cy="102" rx="22" ry="5" fill="${color}" opacity="0.28"/>
    </svg>`;
  },

  // 敌方妖兽/Boss 全身立绘 SVG（面向右下，按名称/Boss 智能区分狼/兽/傀儡/人形/巨龙！）
  enemySprite(elem = "蚀", name = "", isBoss = false) {
    const colors = { "金": "#e8c96c", "木": "#52c484", "水": "#4fa8e0", "火": "#f07043", "土": "#c29563", "雷": "#b488ff", "冰": "#8be0f7", "蚀": "#a468de", "净": "#7be3be" };
    const c = colors[elem] || "#a468de";
    const isHuman = /闻人|衡钧|仙尊|神帝|阴玄|判官|天王|剑修|典狱|神将|劫修/.test(name);
    const isBeast = /狼|獾|豹|狐|虎|犴|貘|兽|鼠/.test(name);
    if (isHuman) {
      return `<svg viewBox="0 0 110 124" class="rpg-sprite-svg enemy">
        <circle cx="55" cy="60" r="44" fill="${c}" opacity="0.16"/>
        <path d="M40 36 L70 36 L82 110 L28 110 Z" fill="#18121f" stroke="${c}" stroke-width="2"/>
        <path d="M36 46 L16 74 L24 80 L42 56" fill="#23192e" stroke="${c}" stroke-width="1.5"/>
        <path d="M74 44 L96 66 L90 74 L68 54" fill="#23192e" stroke="${c}" stroke-width="1.5"/>
        <line x1="88" y1="16" x2="96" y2="96" stroke="${c}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="55" cy="24" r="13" fill="#241c24" stroke="${c}" stroke-width="2"/>
        <circle cx="59" cy="23" r="2.2" fill="#ff7675"/><circle cx="51" cy="23" r="2.2" fill="#ff7675"/>
        ${isBoss ? `<path d="M38 14 L55 2 L72 14" stroke="#ffd982" stroke-width="2.5" fill="none"/>` : ""}
      </svg>`;
    }
    if (isBeast) {
      return `<svg viewBox="0 0 120 100" class="rpg-sprite-svg enemy">
        <ellipse cx="60" cy="60" rx="44" ry="28" fill="${c}" opacity="0.16"/>
        <!-- 尾与四足 -->
        <path d="M22 52 Q6 36 16 20" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>
        <path d="M34 68 L28 92 L38 92 L44 70" fill="#1e1824" stroke="${c}" stroke-width="1.6"/>
        <path d="M68 68 L74 92 L84 92 L78 70" fill="#1e1824" stroke="${c}" stroke-width="1.6"/>
        <!-- 躯干 -->
        <ellipse cx="56" cy="56" rx="30" ry="19" fill="#211c29" stroke="${c}" stroke-width="2"/>
        <!-- 兽首尖耳獠牙 -->
        <path d="M72 34 L82 14 L90 34 Z" fill="${c}" opacity="0.85"/>
        <path d="M84 36 L96 18 L98 40 Z" fill="${c}" opacity="0.85"/>
        <circle cx="84" cy="44" r="17" fill="#241d2e" stroke="${c}" stroke-width="2"/>
        <circle cx="90" cy="42" r="3" fill="#ff5e57"/>
        <path d="M90 52 L106 50 L96 58 Z" fill="#fff2d6"/>
        <!-- 背刺灵纹 -->
        <path d="M36 40 L44 30 L52 39 L60 28 L68 38" stroke="${c}" stroke-width="2.5" fill="none"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 116 116" class="rpg-sprite-svg enemy">
      <circle cx="58" cy="58" r="44" fill="${c}" opacity="0.18"/>
      <!-- 傀儡 / 异兽巨躯 -->
      <polygon points="58,12 94,38 86,98 30,98 22,38" fill="#1c1824" stroke="${c}" stroke-width="2.5"/>
      <polygon points="58,28 80,46 72,82 44,82 36,46" fill="${c}" opacity="0.32"/>
      <path d="M18 44 L4 70 L18 76 L26 52" fill="#231c2e" stroke="${c}" stroke-width="2"/>
      <path d="M98 44 L112 70 L98 76 L90 52" fill="#231c2e" stroke="${c}" stroke-width="2"/>
      <circle cx="46" cy="50" r="5" fill="#fff3c4"/>
      <circle cx="70" cy="50" r="5" fill="#fff3c4"/>
      <path d="M42 70 Q58 80 74 70" stroke="#fff3c4" stroke-width="2.5" fill="none"/>
      <text x="58" y="106" text-anchor="middle" font-family="STZhongsong,serif" font-size="13" fill="${c}" font-weight="700">${elem}</text>
    </svg>`;
  },

  // 物品专属古风 SVG 图标（彻底告别 Windows 方框 □ 与现代红黄胶囊 💊，按品类+词根+属性+阶位精准匹配！）
  itemIcon(info, size = 40) {
    if (!info) return this.small("qi");
    const cat = info.cat || "mat";
    const name = info.name || "";
    const tier = info.tier || 1;
    const elem = info.elem || "";
    const glowColor = tier >= 8 ? "#b488ff" : tier >= 6 ? "#ffd982" : tier >= 4 ? "#f0a856" : tier >= 2 ? "#52c484" : "#8ad4f5";
    const uid = String(info.id || name).replace(/[^a-zA-Z0-9]/g, "") + "_" + size;
    const wrap = (inner) => `<svg viewBox="0 0 48 48" width="${size}" height="${size}" class="item-svg-ico">${inner}</svg>`;

    // 1. 灵丹妙药（pill）→ 东方鎏金/翠玉丹丸（高品双环丹纹）
    if (cat === "pill") {
      const cMain = /冰|寒|清心|净|化浊|水/.test(name) || elem === "水" || elem === "冰" ? ["#d8f6ff", "#4aa8e0", "#174366"]
        : /火|赤|燃|炎|朱明|太阳/.test(name) || elem === "火" ? ["#ffe8b8", "#ee6c3f", "#662010"]
        : /雷|紫|电|悟|元婴|问神|太清|归元/.test(name) || elem === "雷" || tier >= 6 ? ["#fff3cc", "#cfa0ff", "#47206e"]
        : /回春|青芜|疗伤|木|续命|生机|解毒/.test(name) || elem === "木" ? ["#dcffe8", "#48c78a", "#175237"]
        : ["#fff7d1", "#e6b355", "#694512"]; // 鎏金丹
      return wrap(`
        <defs><radialGradient id="pg_${uid}" cx="36%" cy="32%" r="68%">
          <stop offset="0%" stop-color="${cMain[0]}"/><stop offset="52%" stop-color="${cMain[1]}"/><stop offset="100%" stop-color="${cMain[2]}"/>
        </radialGradient></defs>
        <circle cx="24" cy="24" r="18" fill="${cMain[1]}" opacity="0.16"/>
        ${tier >= 3 ? `<circle cx="24" cy="24" r="16" fill="none" stroke="${cMain[0]}" stroke-width="1.1" stroke-dasharray="4 3" opacity="0.8"/>` : ""}
        <circle cx="24" cy="24" r="12.5" fill="url(#pg_${uid})" stroke="${cMain[0]}" stroke-width="1.4"/>
        <path d="M16 25 Q24 18 32 25" fill="none" stroke="#fff6d6" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
        <path d="M17 29 Q24 33 31 28" fill="none" stroke="${cMain[0]}" stroke-width="1" opacity="0.6"/>
        <circle cx="19" cy="18" r="3" fill="#fff" opacity="0.68"/>
      `);
    }

    // 2. 太清炉灰（ash）→ 青瓷灰碟 + 温润香灰 + 缕缕灵烟（按五性配色）
    if (cat === "ash") {
      const tint = /净蚀/.test(name) ? "#7be3be" : /炉壁/.test(name) ? "#e6b355" : /矿渣/.test(name) ? "#9bb2c9" : /兽骨/.test(name) ? "#e8dcc4" : "#88c999";
      return wrap(`
        <path d="M19 19 Q16 14 20 9" fill="none" stroke="${tint}" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>
        <path d="M27 18 Q31 12 27 7" fill="none" stroke="${tint}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
        <path d="M10 31 Q24 16 38 31 Z" fill="${tint}" opacity="0.82" stroke="#f0e6cf" stroke-width="1.1"/>
        <ellipse cx="24" cy="31" rx="16" ry="5" fill="#2c4a4f" stroke="#ffd982" stroke-width="1.4"/>
        <path d="M8 31 Q10 40 24 41 Q38 40 40 31" fill="#1b3136" stroke="#c99b4f" stroke-width="1.4"/>
        <circle cx="20" cy="26" r="1.4" fill="#fff3c4"/><circle cx="28" cy="27" r="1.2" fill="#fff3c4"/>
      `);
    }

    // 3. 兽核内丹（core）→ 曜辉妖丹球（10年碧绿/100年琥珀/1000年紫电/10000年赤金）
    if (cat === "core") {
      const age = info.age || (tier >= 5 ? 10000 : tier >= 3 ? 1000 : tier >= 2 ? 100 : 10);
      const col = age >= 10000 ? ["#fff4cc", "#ff6b4a", "#7a1414"]
        : age >= 1000 ? ["#f4e0ff", "#a968ff", "#381466"]
        : age >= 100 ? ["#fff0bf", "#f2a93b", "#6b3808"]
        : ["#d6fff0", "#45c49a", "#124d3b"];
      return wrap(`
        <defs><radialGradient id="cg_${uid}" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stop-color="${col[0]}"/><stop offset="55%" stop-color="${col[1]}"/><stop offset="100%" stop-color="${col[2]}"/>
        </radialGradient></defs>
        <circle cx="24" cy="24" r="19" fill="${col[1]}" opacity="0.18"/>
        <ellipse cx="24" cy="24" rx="18" ry="8" fill="none" stroke="${col[0]}" stroke-width="1.2" transform="rotate(-24 24 24)" opacity="0.72"/>
        <polygon points="24,8 37,16 37,32 24,40 11,32 11,16" fill="url(#cg_${uid})" stroke="${col[0]}" stroke-width="1.5"/>
        <polygon points="24,14 31,24 24,34 17,24" fill="${col[0]}" opacity="0.45"/>
        <circle cx="21" cy="19" r="2.6" fill="#fff" opacity="0.82"/>
      `);
    }

    // 4. 灵符（talisman）→ 朱砂黄纸灵符（按属性画符纹）
    if (cat === "talisman") {
      const ink = /冰|寒|水|甘霖|清露/.test(name) ? "#2b6cb0" : /木|藤|催芽/.test(name) ? "#276749" : /雷|电/.test(name) ? "#6b46c1" : "#b82923";
      const paper = tier >= 5 ? "#fff1ba" : "#f2d28b";
      return wrap(`
        <rect x="13" y="5" width="22" height="38" rx="2.5" fill="${paper}" stroke="${tier >= 4 ? "#ffe08c" : "#b8893a"}" stroke-width="1.6"/>
        <rect x="16" y="8" width="16" height="32" rx="1" fill="none" stroke="${ink}" stroke-width="0.9" opacity="0.55"/>
        <path d="M24 11 v26 M19 16 h10 M18 22 q6 -4 12 0 M19 28 h10 M20 34 q4 -3 8 0" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="24" cy="12" r="2" fill="${ink}"/>
      `);
    }

    // 5. 灵食（food）→ 茶盏 / 灵谷碗膳
    if (cat === "food") {
      if (/茶|饮|酒|露|浆/.test(name)) {
        return wrap(`
          <path d="M19 15 Q17 10 20 7 M25 14 Q23 9 26 6 M30 15 Q29 11 31 8" fill="none" stroke="#a8f0c6" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>
          <ellipse cx="24" cy="21" rx="12" ry="4" fill="#3b7a57" stroke="#ffd982" stroke-width="1.3"/>
          <path d="M12 21 Q12 36 24 37 Q36 36 36 21 Z" fill="#1e4440" stroke="#c99b4f" stroke-width="1.4"/>
          <path d="M17 37 h14 v3 h-14 z" fill="#7d582e"/>
        `);
      }
      return wrap(`
        <path d="M20 13 Q18 9 21 6 M28 13 Q26 9 29 6" fill="none" stroke="#fff3c4" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
        <ellipse cx="24" cy="24" rx="14" ry="6" fill="#f4e6c2" stroke="#ffd982" stroke-width="1.2"/>
        <path d="M14 23 Q24 14 34 23 Z" fill="#ffefc7" stroke="#e6b355" stroke-width="1"/>
        <path d="M10 25 Q12 38 24 39 Q36 38 38 25 Z" fill="#23484c" stroke="#c99b4f" stroke-width="1.5"/>
        <ellipse cx="24" cy="39" rx="7" ry="2" fill="#7d582e"/>
      `);
    }

    // 6. 灵草灵植（herb）→ 细分仙桃果/花莲/灵芝/玉参/灵谷/灵草
    if (cat === "herb") {
      if (/桃|果|枣|李|杏|莓/.test(name)) {
        const fc = /枣|火|朱/.test(name) ? ["#ffd4a3", "#e85335"] : /李|黄/.test(name) ? ["#fff6c2", "#e8b93a"] : ["#ffe3ea", "#f08ca4"];
        return wrap(`
          <path d="M24 12 Q18 6 12 10 Q16 16 24 14 Z" fill="#46b879" stroke="#a8f0c6" stroke-width="0.9"/>
          <path d="M24 12 Q30 6 36 10 Q32 16 24 14 Z" fill="#3da36b" stroke="#a8f0c6" stroke-width="0.9"/>
          <path d="M24 13 C12 14, 10 32, 24 40 C38 32, 36 14, 24 13 Z" fill="${fc[1]}" stroke="${fc[0]}" stroke-width="1.4"/>
          <circle cx="19" cy="23" r="4" fill="#fff" opacity="0.32"/>
        `);
      }
      if (/花|莲|蕊|萼|梅|菊/.test(name)) {
        const pc = /冰|寒|水|月/.test(name) ? "#99e2ff" : /火|赤|红|炎/.test(name) ? "#ff9270" : /紫|宁神/.test(name) ? "#d0a8ff" : "#a8f0c6";
        return wrap(`
          <path d="M24 38 v-10" stroke="#42a871" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M24 34 Q14 34 11 29 Q17 28 24 33" fill="#42a871"/>
          <ellipse cx="24" cy="18" rx="6" ry="11" fill="${pc}" opacity="0.92"/>
          <ellipse cx="16" cy="22" rx="5.5" ry="9.5" transform="rotate(-38 16 22)" fill="${pc}" opacity="0.82"/>
          <ellipse cx="32" cy="22" rx="5.5" ry="9.5" transform="rotate(38 32 22)" fill="${pc}" opacity="0.82"/>
          <circle cx="24" cy="21" r="4.5" fill="#ffd982"/>
        `);
      }
      if (/芝|菌|菇|苔/.test(name)) {
        const zc = /火|赤|朱|炎/.test(name) ? ["#ff9966", "#b8321c"] : /紫|云|九节/.test(name) ? ["#d3b3ff", "#6b3ba8"] : ["#f5c97a", "#9c5e1f"];
        return wrap(`
          <path d="M24 41 Q21 31 24 23" stroke="#d9b37c" stroke-width="5.5" fill="none" stroke-linecap="round"/>
          <path d="M8 24 C8 11, 40 11, 40 24 C34 26, 14 26, 8 24 Z" fill="${zc[1]}" stroke="${zc[0]}" stroke-width="1.6"/>
          <path d="M13 21 Q24 14 35 21" fill="none" stroke="${zc[0]}" stroke-width="1.5" opacity="0.78"/>
        `);
      }
      if (/参|根|须|藤/.test(name)) {
        return wrap(`
          <path d="M24 12 Q18 7 15 11 M24 12 Q30 7 33 11" stroke="#52c484" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <path d="M20 14 Q24 12 28 14 L27 29 Q24 34 21 29 Z" fill="#f0d9a8" stroke="#c99b4f" stroke-width="1.3"/>
          <path d="M21 28 L15 39 M24 31 L24 42 M27 28 L33 39" stroke="#e6cb94" stroke-width="2.2" stroke-linecap="round"/>
        `);
      }
      if (/谷|米|麦|禾/.test(name)) {
        return wrap(`
          <path d="M16 40 Q22 24 32 9" stroke="#e6b355" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <ellipse cx="29" cy="13" rx="3" ry="5" transform="rotate(35 29 13)" fill="#ffd982"/>
          <ellipse cx="24" cy="19" rx="3" ry="5" transform="rotate(28 24 19)" fill="#ffd982"/>
          <ellipse cx="20" cy="26" rx="3" ry="5" transform="rotate(22 20 26)" fill="#e6b355"/>
          <ellipse cx="32" cy="19" rx="3" ry="4.5" transform="rotate(75 32 19)" fill="#ffd982"/>
          <ellipse cx="27" cy="26" rx="3" ry="4.5" transform="rotate(70 27 26)" fill="#e6b355"/>
        `);
      }
      return wrap(`
        <path d="M24 41 Q24 26 24 14" stroke="#42b878" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M24 32 C12 31, 9 20, 16 14 C21 19, 24 25, 24 32 Z" fill="#46bd7e" stroke="#a8f0c6" stroke-width="1"/>
        <path d="M24 28 C36 27, 39 16, 32 10 C27 15, 24 22, 24 28 Z" fill="#63d997" stroke="#c8ffe0" stroke-width="1"/>
        <circle cx="24" cy="11" r="3" fill="${glowColor}"/>
      `);
    }

    // 7. 灵材、灵泉、法宝（mat / treasure / other）→ 精确按词根画水滴/矿锭/玉石/葫芦/净瓶/扇/鞭/书卷！
    if (/葫芦/.test(name)) {
      return wrap(`
        <circle cx="24" cy="16" r="6.5" fill="#c94638" stroke="#ffd982" stroke-width="1.4"/>
        <circle cx="24" cy="31" r="10.5" fill="#a83228" stroke="#ffd982" stroke-width="1.5"/>
        <rect x="21" y="7" width="6" height="5" rx="1" fill="#e6b355"/>
        <line x1="16" y1="22" x2="32" y2="22" stroke="#ffd982" stroke-width="2.2"/>
      `);
    }
    if (/净瓶|玉瓶|瓶/.test(name)) {
      return wrap(`
        <path d="M21 8 h6 v7 l8 11 c2 8 -4 15 -11 15 s-13 -7 -11 -15 l8 -11 z" fill="#e6f7f0" stroke="#7be3be" stroke-width="1.5"/>
        <path d="M24 8 Q28 4 31 7" stroke="#52c484" stroke-width="2" fill="none" stroke-linecap="round"/>
        <ellipse cx="24" cy="28" rx="6" ry="3" fill="#7be3be" opacity="0.35"/>
      `);
    }
    if (/扇/.test(name)) {
      return wrap(`
        <path d="M24 38 L9 17 A18 18 0 0 1 39 17 Z" fill="#1e4b45" stroke="#ffd982" stroke-width="1.5"/>
        <path d="M24 38 L16 14 M24 38 L24 11 M24 38 L32 14" stroke="#ffd982" stroke-width="1" opacity="0.65"/>
        <line x1="24" y1="38" x2="24" y2="43" stroke="#e6b355" stroke-width="3" stroke-linecap="round"/>
      `);
    }
    if (/炉谱|书|卷|谱|诀|经|简/.test(name)) {
      return wrap(`
        <rect x="11" y="8" width="26" height="32" rx="3" fill="#24424c" stroke="#ffd982" stroke-width="1.6"/>
        <line x1="17" y1="8" x2="17" y2="40" stroke="#ffd982" stroke-width="1.2"/>
        <path d="M21 16 h11 M21 22 h11 M21 28 h8" stroke="#f0e6cf" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="30" cy="34" r="3" fill="#c94638"/>
      `);
    }
    if (/鞭|剑|戟|矛|刃|刀/.test(name)) {
      return wrap(`
        <line x1="12" y1="38" x2="36" y2="10" stroke="#ffd982" stroke-width="4" stroke-linecap="round"/>
        <line x1="14" y1="36" x2="34" y2="12" stroke="#fff9e6" stroke-width="1.4" stroke-linecap="round"/>
        <line x1="15" y1="27" x2="25" y2="35" stroke="#c99b4f" stroke-width="3.5" stroke-linecap="round"/>
      `);
    }
    if (/泉|水|露|液|霖|海/.test(name)) {
      return wrap(`
        <defs><linearGradient id="wq_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#e3faff"/><stop offset="55%" stop-color="#5cc7ff"/><stop offset="100%" stop-color="#1c6da8"/>
        </linearGradient></defs>
        <path d="M24 7 C24 7 11 23 11 30 C11 37 17 42 24 42 C31 42 37 37 37 30 C37 23 24 7 24 7 Z" fill="url(#wq_${uid})" stroke="#d4f6ff" stroke-width="1.5"/>
        <ellipse cx="19" cy="28" rx="3" ry="6" transform="rotate(-18 19 28)" fill="#fff" opacity="0.58"/>
        <ellipse cx="24" cy="42" rx="11" ry="2.2" fill="none" stroke="#8ad4f5" stroke-width="1" opacity="0.6"/>
      `);
    }
    if (/铁|铜|银|金|钢|矿|陨/.test(name)) {
      const mc = /金|铜/.test(name) ? ["#ffe6a3", "#b8792c", "#5e380d"] : ["#dce8f2", "#6c8094", "#2a3540"];
      return wrap(`
        <polygon points="10,32 16,18 32,18 38,32" fill="${mc[1]}" stroke="${mc[0]}" stroke-width="1.4"/>
        <polygon points="16,18 24,12 36,14 32,18" fill="${mc[0]}" opacity="0.88"/>
        <polygon points="32,18 36,14 40,26 38,32" fill="${mc[2]}" stroke="${mc[0]}" stroke-width="1"/>
        <line x1="16" y1="26" x2="31" y2="26" stroke="#fff" stroke-width="1.2" opacity="0.45"/>
      `);
    }
    if (/珠|球|丸|魄|屑/.test(name)) {
      return wrap(`
        <circle cx="24" cy="24" r="13" fill="#4cc9a0" opacity="0.22"/>
        <circle cx="24" cy="24" r="9.5" fill="#7be3be" stroke="#fff3c4" stroke-width="1.5"/>
        <circle cx="20" cy="20" r="3" fill="#fff" opacity="0.72"/>
        <path d="M12 14 l2 2 M36 12 l-2 3 M38 30 l-3 1" stroke="#ffd982" stroke-width="1.8" stroke-linecap="round"/>
      `);
    }
    if (/木|枝|炭|松|檀/.test(name)) {
      return wrap(`
        <path d="M9 36 L34 14 L39 20 L14 41 Z" fill="#7a512b" stroke="#d4a373" stroke-width="1.4"/>
        <path d="M22 24 L20 13 M28 19 L36 10" stroke="#46bd7e" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="20" cy="12" r="2.8" fill="#83ecd0"/>
      `);
    }
    if (/丝|绸|锦|缕/.test(name)) {
      return wrap(`
        <path d="M10 30 Q18 10 26 24 T38 14" fill="none" stroke="#e8f3ff" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M10 35 Q20 18 28 30 T38 22" fill="none" stroke="#9ad4ff" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>
      `);
    }
    if (/土|沙|泥/.test(name)) {
      return wrap(`
        <path d="M7 36 Q24 14 41 36 Z" fill="#b88948" stroke="#f0d192" stroke-width="1.4"/>
        <ellipse cx="24" cy="36" rx="17" ry="4" fill="#7a5421"/>
        <circle cx="19" cy="27" r="1.5" fill="#fff0b8"/><circle cx="28" cy="29" r="1.2" fill="#fff0b8"/>
      `);
    }
    // 默认：发光玉石灵晶（用于 玉/石/晶/砂/灵材）
    return wrap(`
      <polygon points="24,6 37,16 33,38 15,38 11,16" fill="${glowColor}" opacity="0.86" stroke="#fff6d6" stroke-width="1.5"/>
      <polygon points="24,6 31,20 24,38 17,20" fill="#fff" opacity="0.24"/>
      <line x1="11" y1="16" x2="37" y2="16" stroke="#fff" stroke-width="1" opacity="0.45"/>
    `);
  }
};
