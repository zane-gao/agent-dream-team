"use strict";

const poster = document.getElementById("poster");
const reel = document.getElementById("reel");
const reelPlayer = document.getElementById("reel-player");
const reelSteps = document.getElementById("reel-steps");
for (const step of copy.en.steps) {
  const item = document.createElement("li");
  const label = document.createElement("button");
  label.type = "button";
  label.tabIndex = -1;
  label.textContent = step.label;
  item.append(label);
  reelSteps.append(item);
}

function showFrame(index, done = false) {
  poster.hidden = true;
  reel.hidden = false;
  const step = copy.en.steps[index];
  reelPlayer.style.setProperty("--active", roleColors[index]);
  document.getElementById("reel-role").textContent = step.role;
  document.getElementById("reel-title").textContent = step.title;
  document.getElementById("reel-detail").textContent = step.detail;
  renderArtifact(document.getElementById("reel-media"), step, false);
  for (const [n, item] of Array.from(reelSteps.querySelectorAll("button")).entries()) {
    item.setAttribute("aria-current", n === index ? "step" : "false");
  }
  document.getElementById("reel-index").textContent = `${index + 1} / ${frameTimes.length}`;
  document.getElementById("reel-progress").style.width = done
    ? "100%"
    : `${100 * (index + 1) / frameTimes.length}%`;
}
