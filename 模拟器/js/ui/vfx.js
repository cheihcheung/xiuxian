/* 环境粒子画布（灵机光点 / 炉火余烬）与战斗浮字 / 震屏特效 */
window.BMYL = window.BMYL || {};

BMYL.VFX = (function () {
  let canvas, ctx, particles = [], bursts = [];
  let running = false;

  function init() {
    canvas = document.getElementById("fx-canvas");
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
    for (let i = 0; i < 42; i++) particles.push(spawnMote());
    if (!running) { running = true; loop(); }
  }

  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function spawnMote() {
    const isEmber = Math.random() < 0.45;
    return {
      x: Math.random() * (window.innerWidth || 1280),
      y: Math.random() * (window.innerHeight || 720),
      r: isEmber ? 1.2 + Math.random() * 2.1 : 1 + Math.random() * 2.4,
      vy: -(0.18 + Math.random() * 0.42),
      vx: (Math.random() - 0.5) * 0.28,
      alpha: 0.22 + Math.random() * 0.5,
      color: isEmber ? "240,145,75" : "123,227,190",
      phase: Math.random() * Math.PI * 2
    };
  }

  function loop() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 漂浮灵机与炉火余烬
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.phase += 0.015) * 0.15;
      if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.5);
      g.addColorStop(0, `rgba(${p.color},${p.alpha})`);
      g.addColorStop(1, `rgba(${p.color},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 爆裂火星
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.08;
      b.life -= 0.03;
      if (b.life <= 0) { bursts.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(${b.color},${b.life})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(loop);
  }

  function burst(x, y, color = "255,198,92", count = 18) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 4.2;
      bursts.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        r: 2.2 + Math.random() * 2.5,
        color,
        life: 1
      });
    }
  }

  function floatText(text, cls = "", xPct = 50, yPct = 42) {
    const layer = document.getElementById("float-layer");
    if (!layer) return;
    const el = document.createElement("div");
    el.className = `float-text ${cls}`;
    el.textContent = text;
    el.style.left = `${xPct + (Math.random() * 8 - 4)}%`;
    el.style.top = `${yPct + (Math.random() * 6 - 3)}%`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1180);
  }

  function shake() {
    const stage = document.getElementById("game-stage");
    if (!stage) return;
    stage.classList.remove("shake");
    void stage.offsetWidth;
    stage.classList.add("shake");
  }

  return { init, burst, floatText, shake };
})();
