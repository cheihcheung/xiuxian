/* 一句一屏互动小说舞台渲染器（打字机逐字显示 / 轻触补全或下一句 / 可回退跳过） */
window.BMYL = window.BMYL || {};

BMYL.RenderStory = (function () {
  let activeKey = null;
  let lineIdx = 0;
  let onComplete = null;
  let timer = null;
  let typing = false;
  let fullText = "";

  function speedMs() {
    const sp = BMYL.State.getSettings().textSpeed;
    if (sp === "instant") return 0;
    if (sp === "fast") return 18;
    if (sp === "medium") return 34;
    return 56;
  }

  function play(app, sceneKey, cb) {
    const sc = BMYL.Dialogue.SCENES[sceneKey];
    if (!sc) { if (cb) cb(); return; }
    activeKey = sceneKey;
    lineIdx = 0;
    onComplete = cb || null;
    if (!app.state.seenScenes.includes(sceneKey)) app.state.seenScenes.push(sceneKey);
    document.body.classList.add("in-fullscreen-stage");
    document.querySelectorAll(".stage-view").forEach(v => v.classList.remove("active"));
    document.getElementById("view-story").classList.add("active");
    renderLine(app);
  }

  function renderLine(app) {
    clearInterval(timer);
    const sc = BMYL.Dialogue.SCENES[activeKey];
    const host = document.getElementById("view-story");
    const line = sc.lines[lineIdx];
    const isNar = line.sp === "nar";
    const spName = (line.name || "").replace(/\{name\}/g, app.state.name);
    fullText = line.text.replace(/\{name\}/g, app.state.name).replace(/\*\*/g, "");

    host.innerHTML = `
      <div class="story-stage" id="story-tap-zone">
        ${BMYL.Icons.sceneLandscape("")}
        <div class="story-topbar">
          <strong>${sc.title}</strong>
          <button class="jade-btn sm" id="btn-story-skip">跳过剧情</button>
        </div>
        ${!isNar ? `
        <div class="story-box">
          <div class="story-inline-portrait" style="border-color:${line.color || "#e6b355"};box-shadow:0 0 26px ${line.color || "#e6b355"}66;">
            ${BMYL.Icons.avatar(line.sp === "player" ? "player" : line.sp, line.color || "#e6b355", line.sp === "player" ? app.state.name : "")}
          </div>
          <div class="story-box-main">
            <div class="story-speaker-tag">${spName}</div>
            <div class="story-text" id="story-line-text"></div>
            <div class="story-controls">
              <span class="story-progress">${lineIdx + 1} / ${sc.lines.length} 句 · 轻触继续</span>
              <div style="display:flex;gap:8px;">
                <button class="jade-btn sm" id="btn-story-prev" ${lineIdx === 0 ? "disabled" : ""}>◂ 上一句</button>
                <button class="jade-btn sm primary" id="btn-story-next">${lineIdx >= sc.lines.length - 1 ? "收束 ▸" : "下一句 ▸"}</button>
              </div>
            </div>
          </div>
        </div>` : `
        <div class="story-box narration">
          <div class="story-box-main">
            <div class="tag-pill jade" style="width:fit-content;">旁白</div>
            <div class="story-text" id="story-line-text"></div>
            <div class="story-controls">
              <span class="story-progress">${lineIdx + 1} / ${sc.lines.length} 句 · 轻触继续</span>
              <div style="display:flex;gap:8px;">
                <button class="jade-btn sm" id="btn-story-prev" ${lineIdx === 0 ? "disabled" : ""}>◂ 上一句</button>
                <button class="jade-btn sm primary" id="btn-story-next">${lineIdx >= sc.lines.length - 1 ? "收束 ▸" : "下一句 ▸"}</button>
              </div>
            </div>
          </div>
        </div>`}
      </div>`;

    const textEl = document.getElementById("story-line-text");
    const ms = speedMs();
    if (ms === 0) {
      textEl.textContent = fullText;
      typing = false;
    } else {
      typing = true;
      let i = 0;
      textEl.textContent = "";
      timer = setInterval(() => {
        i++;
        textEl.textContent = fullText.slice(0, i);
        if (i >= fullText.length) { clearInterval(timer); typing = false; }
      }, ms);
    }

    const advance = () => {
      if (typing) {
        clearInterval(timer);
        textEl.textContent = fullText;
        typing = false;
        return;
      }
      BMYL.Audio.click();
      if (lineIdx < sc.lines.length - 1) {
        lineIdx++;
        renderLine(app);
      } else {
        finish(app);
      }
    };

    document.getElementById("story-tap-zone").addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      advance();
    });
    document.getElementById("btn-story-next").addEventListener("click", advance);
    document.getElementById("btn-story-prev").addEventListener("click", () => {
      if (lineIdx > 0) { lineIdx--; renderLine(app); }
    });
    document.getElementById("btn-story-skip").addEventListener("click", () => finish(app));
  }

  function finish(app) {
    clearInterval(timer);
    typing = false;
    document.body.classList.remove("in-fullscreen-stage");
    app.state.pendingScene = null;
    BMYL.State.save(app.state);
    app.switchScene(app.scene || "stage");
    const cb = onComplete;
    onComplete = null;
    if (cb) cb();
    app.renderAll();
  }

  return { play };
})();
