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
  }
};
