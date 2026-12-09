"use strict";

const language = document.getElementById("language");
const player = document.getElementById("player");
const stepsList = document.getElementById("steps");
const stage = document.getElementById("stage");
const stageRole = document.getElementById("stage-role");
const stageTitle = document.getElementById("stage-title");
const stageDetail = document.getElementById("stage-detail");
const stageMedia = document.getElementById("stage-media");
const play = document.getElementById("play");
const previous = document.getElementById("previous");
const next = document.getElementById("next");
const progress = document.getElementById("progress");
const count = document.getElementById("count");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const lastStep = frameTimes.length - 1;
const totalTime = frameTimes.reduce((sum, duration) => sum + duration, 0);
let lang = "en";
let activeStep = 0;
let elapsed = 0;
let playing = false;
let started = 0;
let frameId = 0;

function showProgress() {
  const completed = frameTimes.slice(0, activeStep).reduce((sum, duration) => sum + duration, 0);
  const timed = reducedMotion.matches && elapsed < frameTimes[activeStep] ? 0 : elapsed;
  progress.style.width = `${100 * (completed + timed) / totalTime}%`;
}

function showPlayButton() {
  const labels = copy[lang];
  const finished = activeStep === lastStep && elapsed >= frameTimes[lastStep];
  play.textContent = playing ? `Ⅱ  ${labels.pause}` : finished ? `↺  ${labels.replay}` : `▶  ${labels.play}`;
}

function showStep(animate) {
  const step = copy[lang].steps[activeStep];
  player.style.setProperty("--active", roleColors[activeStep]);
  stage.dataset.motion = "false";
  stageRole.textContent = step.role;
  stageTitle.textContent = step.title;
  stageDetail.textContent = step.detail;
  renderArtifact(stageMedia, step);
  for (const [index, button] of Array.from(stepsList.querySelectorAll("button")).entries()) {
    if (index === activeStep) {
      button.setAttribute("aria-current", "step");
    } else {
      button.removeAttribute("aria-current");
    }
  }
  count.textContent = `${activeStep + 1} / ${frameTimes.length}`;
  previous.disabled = activeStep === 0;
  next.disabled = activeStep === lastStep;
  showProgress();
  showPlayButton();
  if (animate && !reducedMotion.matches) {
    void stage.offsetWidth;
    stage.dataset.motion = "true";
  }
}

function pause() {
  playing = false;
  cancelAnimationFrame(frameId);
  showPlayButton();
}

function seek(index) {
  pause();
  activeStep = index;
  elapsed = 0;
  showStep(true);
}

function tick(now) {
  elapsed = Math.min(now - started, frameTimes[activeStep]);
  if (elapsed >= frameTimes[activeStep]) {
    if (activeStep === lastStep) {
      showProgress();
      pause();
      return;
    }
    activeStep += 1;
    elapsed = 0;
    started = now;
    showStep(true);
  }
  showProgress();
  frameId = requestAnimationFrame(tick);
}

function applyLanguage() {
  document.documentElement.lang = lang;
  const isEnglish = lang === "en";
  language.lang = isEnglish ? "zh-CN" : "en";
  language.textContent = isEnglish ? "中文" : "English";
  language.setAttribute("aria-label", isEnglish ? "切换为中文" : "Switch to English");
  document.querySelector(".topbar nav").setAttribute("aria-label", isEnglish ? "Main navigation" : "主导航");
  stepsList.setAttribute("aria-label", isEnglish ? "Replay steps" : "回放步骤");
  const labels = copy[lang];
  const install = document.querySelector('[data-copy="install"]');
  install.href = isEnglish
    ? "https://github.com/zane-gao/agent-dream-team#install"
    : "https://github.com/zane-gao/agent-dream-team/blob/main/README.zh-CN.md#安装";
  const formatted = document.getElementById("replay-title");
  for (const node of document.querySelectorAll("[data-copy]")) {
    if (node === formatted) continue;
    node.textContent = labels[node.dataset.copy];
  }
  // 标题中的强调样式来自静态双语文案。
  formatted.innerHTML = labels.replayTitle;
  previous.setAttribute("aria-label", labels.previous);
  next.setAttribute("aria-label", labels.next);
  stepsList.replaceChildren(...labels.steps.map((step, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.addEventListener("click", () => seek(index));
    const number = document.createElement("span");
    number.className = "step-number";
    number.setAttribute("aria-hidden", "true");
    number.textContent = String(index + 1).padStart(2, "0");
    button.append(number, step.label);
    item.append(button);
    return item;
  }));
  showStep(false);
}

language.addEventListener("click", () => {
  lang = lang === "en" ? "zh-CN" : "en";
  applyLanguage();
});
previous.addEventListener("click", () => seek(activeStep - 1));
next.addEventListener("click", () => seek(activeStep + 1));
play.addEventListener("click", () => {
  if (playing) {
    pause();
    return;
  }
  if (activeStep === lastStep && elapsed >= frameTimes[lastStep]) {
    activeStep = 0;
    elapsed = 0;
    showStep(true);
  }
  playing = true;
  started = performance.now() - elapsed;
  showPlayButton();
  frameId = requestAnimationFrame(tick);
});
applyLanguage();
