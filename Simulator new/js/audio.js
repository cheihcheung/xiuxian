/* 程序化雅乐与音效（纯 Web Audio API，零外部音频依赖） */
window.BMYL = window.BMYL || {};

BMYL.Audio = (function () {
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type = "sine", vol = 0.08, delay = 0, slideTo = null) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise(dur, vol = 0.05, delay = 0) {
    const c = ensure();
    if (!c) return;
    const size = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, size, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / size);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 900;
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, c.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(c.currentTime + delay);
  }

  return {
    get enabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      if (enabled) this.click();
      return enabled;
    },
    click() { tone(523.25, 0.09, "triangle", 0.05, 0, 659.25); },
    endXun() {
      // 古钟余韵（五声音阶）
      tone(220, 0.55, "sine", 0.09, 0, 218);
      tone(440, 0.42, "triangle", 0.04, 0.02, 436);
      tone(659.25, 0.35, "sine", 0.03, 0.08);
    },
    alchemy() {
      noise(0.28, 0.05, 0);
      [392, 523.25, 659.25, 783.99].forEach((f, i) => tone(f, 0.32, "sine", 0.055, 0.08 + i * 0.07));
    },
    breakthrough() {
      [261.63, 329.63, 392, 523.25, 659.25, 783.99].forEach((f, i) =>
        tone(f, 0.68, i % 2 === 0 ? "triangle" : "sine", 0.065, i * 0.09)
      );
    },
    hit(heavy = false) {
      tone(heavy ? 115 : 165, heavy ? 0.22 : 0.12, "sawtooth", heavy ? 0.09 : 0.05, 0, 48);
      noise(heavy ? 0.18 : 0.09, heavy ? 0.08 : 0.045, 0);
    },
    shield() {
      tone(440, 0.32, "sine", 0.06, 0, 587.33);
      tone(659.25, 0.28, "triangle", 0.04, 0.04, 880);
    },
    heal() {
      tone(523.25, 0.25, "sine", 0.05, 0);
      tone(659.25, 0.32, "sine", 0.05, 0.08);
      tone(783.99, 0.38, "sine", 0.05, 0.16);
    },
    fail() {
      tone(220, 0.28, "sawtooth", 0.06, 0, 146.83);
      tone(174.61, 0.35, "triangle", 0.05, 0.12, 130.81);
    },
    seal() {
      tone(293.66, 0.45, "sine", 0.07, 0);
      tone(440, 0.45, "triangle", 0.05, 0.06);
      tone(587.33, 0.52, "sine", 0.06, 0.14);
    }
  };
})();
