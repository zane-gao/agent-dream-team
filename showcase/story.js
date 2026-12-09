"use strict";

const fieldGuide = "../examples/field-guide/index.html";
const frameTimes = [4000, 4500, 4500, 5500, 5000, 6500];
const roleColors = ["#dae6a6", "#f0c7b0", "#c9dfcc", "#d9d1e6", "#c9dfcc", "#dae6a6"];

const copy = {
  en: {
    skip: "Skip to content",
    github: "GitHub ↗",
    eyebrow: "An open-source skill for Claude Code",
    intro: "Describe what you wish existed. Claude plans it, Codex builds it, and Gemini gives the result a fresh review.",
    watch: "Watch the handoff ↓",
    install: "Install the skill ↗",
    claudeRole: "Plan & coordinate",
    claudeCopy: "Turns an open-ended wish into acceptance criteria and handles the handoffs.",
    codexRole: "Build & verify",
    codexCopy: "Works from the agreed brief and checks the product against it.",
    geminiRole: "Review independently",
    geminiCopy: "Reads the brief and artifact with fresh context and flags gaps the builder may have missed.",
    replayLabel: "The field guide run",
    replayTitle: "From notes to <em>no signal.</em>",
    wish: "“Turn three travel notes into a pocket field guide I can search on a train without Wi-Fi.”",
    open: "Open the field guide ↗",
    evidence: "See notes and evidence ↗",
    evidenceStatus: "The example includes source notes, provider receipts, and Chrome’s offline search results.",
    play: "Play", pause: "Pause", replay: "Replay", previous: "Previous step", next: "Next step",
    steps: [
      {
        label: "Wish", role: "The request", title: "Three notes. One guide.",
        detail: "A passenger wants a pocket guide they can search on a train without Wi-Fi.",
        artifact: "Input brief", marker: "3 travel notes",
        rows: [["Input", "Three Markdown travel notes · six entries"], ["Use", "Find what you need from a phone on the train"], ["Constraint", "No Wi-Fi in transit"]],
      },
      {
        label: "Plan", role: "Claude · plan", title: "Define done.",
        detail: "Claude produced acceptance criteria for a guide the traveler can actually use.",
        artifact: "Acceptance criteria", marker: "Claude",
        rows: [["01", "Open the guide directly as a local HTML file"], ["02", "Search on a narrow mobile screen"], ["03", "Preserve the six entries and their sources"]],
      },
      {
        label: "Build", role: "Codex · build", title: "Make it portable.",
        detail: "Codex packaged the notes and the bilingual search into one HTML file.",
        artifact: "Implementation", marker: "Codex",
        rows: [["index.html", "Guide, styles, and search together"], ["Search", "Find entries by title, notes, source, or tags"], ["Layout", "Read and search comfortably on a phone"]],
      },
      {
        label: "Review", role: "Gemini · independent review", title: "Take a fresh look.",
        detail: "Gemini spotted a Chinese input edge case. Its CSS finding was checked against the source.",
        artifact: "Review findings", marker: "Gemini",
        rows: [["Input", "Keep results stable during Chinese IME composition"], ["CSS", "Source check found the suspected misspelling was valid CSS"]],
      },
      {
        label: "Verify", role: "Codex · verify", title: "Check the handoff.",
        detail: "Codex tested local search in Chrome with the network disabled, including Chinese and English queries.",
        artifact: "Chrome · offline", marker: "390 × 844",
        rows: [["雨天", "2 results"], ["LOCKER", "1 result"], ["HTTP(S)", "0 requests during load and search"]],
      },
      {
        label: "Guide", role: "Delivery", title: "Take it on the train.",
        detail: "Open the field guide, try a search, and save the HTML file for offline use.",
        artifact: "Pocket field guide", marker: "Interactive preview", guide: true,
      },
    ],
  },
  "zh-CN": {
    skip: "跳到正文",
    github: "GitHub ↗",
    eyebrow: "面向 Claude Code 的开源技能",
    intro: "说出你想要的成品。Claude 拆解需求，Codex 实现交付，Gemini 从独立上下文复核结果。",
    watch: "观看接力 ↓",
    install: "安装技能 ↗",
    claudeRole: "拆解与协调",
    claudeCopy: "把一句愿望变为可检查的验收条件，协调实现与复核的交接。",
    codexRole: "实现与验证",
    codexCopy: "按确认的任务实现，在交付前用验收条件验证成品。",
    geminiRole: "独立复核",
    geminiCopy: "从独立上下文阅读需求和成品，指出实现者可能遗漏的问题。",
    replayLabel: "旅行指南实战",
    replayTitle: "从旅行笔记到<em>离线指南</em>",
    wish: "「把三篇旅行笔记做成一份口袋指南，让我在没有 Wi-Fi 的火车上也能搜索。」",
    open: "打开旅行指南 ↗",
    evidence: "查看笔记与证据 ↗",
    evidenceStatus: "示例目录包含来源笔记、模型调用回执和 Chrome 离线搜索记录。",
    play: "播放", pause: "暂停", replay: "重播", previous: "上一步", next: "下一步",
    steps: [
      {
        label: "愿望", role: "用户需求", title: "三篇笔记，一份指南。",
        detail: "旅客需要一份能在没有 Wi-Fi 的火车上搜索的口袋指南。",
        artifact: "需求输入", marker: "3 篇旅行笔记",
        rows: [["输入", "三篇 Markdown 旅行笔记，共六条记录"], ["用途", "在火车上使用手机快速查找"], ["限制", "途中没有 Wi-Fi"]],
      },
      {
        label: "规划", role: "Claude · 规划", title: "写出验收条件。",
        detail: "Claude 把一句愿望变成能对照最终成品逐条核验的条件。",
        artifact: "验收条件", marker: "Claude",
        rows: [["01", "可以直接打开本地 HTML 文件"], ["02", "在手机窄屏也能搜索"], ["03", "保留六条记录及来源"]],
      },
      {
        label: "实现", role: "Codex · 实现", title: "把指南装进口袋。",
        detail: "Codex 把笔记和中英文搜索打包成一份 HTML 文件。",
        artifact: "实现交付", marker: "Codex",
        rows: [["index.html", "指南、样式和搜索放在一起"], ["搜索", "匹配标题、正文、来源和标签"], ["布局", "手机上便于阅读和搜索"]],
      },
      {
        label: "复核", role: "Gemini · 独立复核", title: "换个视角复核。",
        detail: "Gemini 指出中文输入法组词期间的体验问题。它的 CSS 意见也经过源码核对。",
        artifact: "复核意见", marker: "Gemini",
        rows: [["输入法", "中文组词期间保持搜索结果稳定"], ["CSS", "源码核对确认被质疑的写法有效"]],
      },
      {
        label: "验证", role: "Codex · 验证", title: "验收交付。",
        detail: "Codex 在断网的 Chrome 中打开本地文件，核验中英文搜索。",
        artifact: "Chrome · 离线", marker: "390 × 844",
        rows: [["雨天", "2 条结果"], ["LOCKER", "1 条结果"], ["HTTP(S)", "加载和搜索期间 0 个请求"]],
      },
      {
        label: "成品", role: "交付", title: "带上火车。",
        detail: "打开指南试着搜索，保存 HTML 文件即可离线使用。",
        artifact: "口袋旅行指南", marker: "可交互预览", guide: true,
      },
    ],
  },
};

function renderArtifact(host, step, sandboxed = true) {
  const artifact = document.createElement("div");
  artifact.className = "artifact";
  const header = document.createElement("div");
  header.className = "artifact-header";
  for (const label of [step.artifact, step.marker]) {
    const span = document.createElement("span");
    span.textContent = label;
    header.append(span);
  }
  artifact.append(header);

  if (step.guide) {
    const preview = document.createElement("iframe");
    preview.title = step.artifact;
    preview.src = sandboxed ? fieldGuide + "#query" : fieldGuide;
    if (sandboxed) preview.setAttribute("sandbox", "allow-scripts");
    artifact.append(preview);
  } else {
    const body = document.createElement("div");
    body.className = "artifact-body";
    for (const row of step.rows) {
      const item = document.createElement("div");
      item.className = "artifact-row";
      for (const value of row) {
        const span = document.createElement("span");
        span.textContent = value;
        item.append(span);
      }
      body.append(item);
    }
    artifact.append(body);
  }
  host.replaceChildren(artifact);
}
