<p align="center"><a href="https://zane-gao.github.io/agent-dream-team/showcase/"><img src="showcase/assets/cover.png" width="100%" alt="Agent Dream Team。Claude 总控，Codex 执行，Gemini 独立复核。"></a></p>

# Agent Dream Team · 御三家梦之队

**许愿式开发，从你说的第一句话，到手里能打开的成品。** 你描述想在什么场景做成什么事。这个 Claude Code skill 把 Claude、Codex 和 Gemini 放进同一个交付流程。Claude 把愿望写成验收条件，Codex 在仓库里动手，Gemini 独立检查，最后由 Claude 把成品交到你手上。

[English](README.md) · [看交互回放](https://zane-gao.github.io/agent-dream-team/showcase/) · [试用旅行手册](https://zane-gao.github.io/agent-dream-team/examples/field-guide/) · [安装](#安装)

## 从一句愿望，到一趟没有网的火车

> 我有三份旅行笔记。能不能做成一张随身手册，让我坐火车没网时也能搜？

这句话里最容易漏掉的是「火车」。在线搜索框做得再漂亮，进了隧道，旅客还是看不到笔记。这个例子的验收办法很直接：下载一个 HTML，断网，双击打开，搜笔记正文里的一个词。你可以亲手试，也可以翻到它的三份原始笔记、生成脚本和审查记录。[打开手册](https://zane-gao.github.io/agent-dream-team/examples/field-guide/) · [下载单文件](https://github.com/zane-gao/agent-dream-team/releases/download/v0.1.0/field-guide.html) · [查看完整案例](examples/field-guide/)

<p align="center"><a href="https://zane-gao.github.io/agent-dream-team/showcase/"><img src="showcase/assets/replay.gif" width="100%" alt="旅行手册的愿望、规格、实现、复核与交付。点击可逐幕查看。"></a></p>

这次复核里，Gemini 发现旅客用中文输入法组词时，页面会提前筛选；它还报了一处 CSS 拼写错误。团队为前者改了实现，查阅实际样式后排除了后者。两条意见和处理依据都能翻看。[复核原文与处理记录](examples/field-guide/evidence/gemini.md)

## 如何集三家之长，又能接住彼此的失误？

| 成员 | 适合把什么事交给它 | 容易在哪儿失手 | 谁来把关 |
| --- | --- | --- | --- |
| **Claude · 总控** | 听懂「我要在火车上用」，把它写成可验收的场景，协调执行和交付。 | 中途悄悄降低难度，把「断网可用」改成「本地开个服务能用」。研究任务里也可能换掉基线或评测口径。 | 把原始条件一路带到成品。逐条对照；研究任务连同数据划分、指标和基线一起核对。 |
| **Codex · 执行与操作** | 写代码、跑实验、操作浏览器、交付真实文件；Gemini 启动失败时也由它排障。 | 三份笔记长出一套数据库和配置开关。测试通过了，汇报里却没说到底有没有打开成品。 | 每个新增机制都要能指向真实需求。Claude 从用户入口重跑，把观察到的结果交给你。 |
| **Gemini · 独立复核** | 在全新上下文里读规格和实现，挑战前两位都接受了的假设。 | 自信地引用不存在的行号，只读 PR 描述，或者 CLI 空输出却报成功。 | 给它源码入口，要求指出可复现的问题；复核方亲自查证。脚本识别空回复、超时和只有工具调用的 API 响应。 |

这些是作者在工程协作中反复遇到的现象。角色的价值，可以用你自己的项目和验收结果检验。

**一个容易被忽略的设计。** Gemini 卡住时，Codex 可以处理启动、超时和重试。审查问题仍由 Claude 写，Codex 原样传递，回来时把 Gemini 的原文带回来。这样，一个刚写完实现的人很难顺手把「我已经测过，应该没问题」塞给审查者。查出真实缺陷后，团队修复、复测，再交付。[查看交接提示词](plugins/agent-dream-team/skills/claude-gemini-codex-workflow/references/prompts.md)

## 安装

准备已登录的 Claude Code、Codex CLI，以及支持 plan 模式和管理策略的 Gemini CLI。辅助脚本需要 Python 3.9+。默认使用你自己的 CLI 登录配置；只审查给定文本时，也可显式配置兼容 API 的端点和模型。[Gemini 配置和故障手册](plugins/agent-dream-team/skills/claude-gemini-codex-workflow/references/gemini-runbook.md)

在 **Claude Code 会话内**运行：

```text
/plugin marketplace add zane-gao/agent-dream-team
/plugin install agent-dream-team@agent-dream-team
```

在你的项目里打开一个新的 Claude Code 会话，可以这样许愿：

```text
/agent-dream-team:claude-gemini-codex-workflow 把这个目录里的 Markdown 笔记做成一张 HTML 随身手册。我想坐火车时断网也能搜。请做到能用，让 Gemini 独立复核，然后把文件给我试。
```

## 什么时候用几个人？

| 任务 | 走法 |
| --- | --- |
| 本地机械改动 | Claude 直接修改、自查。对外交付时补 Gemini 复核。 |
| 目标清楚的常规功能 | Claude 定验收条件，Codex 默认一次执行，Gemini 独立复核，Claude 亲手验收。 |
| 新接口、研究口径变化或代价高的决策 | Claude、Gemini 先各自出方案，核实分歧后交 Codex 执行，最终双方复核。 |

真正改变产品方向的选择由你决定。实现、排障、修复到成品的这段路交给团队。某一环跑不通时，交付记录写清已验证的部分和缺口。[阅读完整 skill](plugins/agent-dream-team/skills/claude-gemini-codex-workflow/SKILL.md) · [单句愿望实测与中断记录](examples/one-wish-smoke.md)

## 下一个愿望可以来自你的工作台

- **做研究时**，「把这份预测结果做成我能复现的图，沿用原来的数据划分，把结果发生变化的样本列给我看。」
- **维护老项目时**，「让这条导入命令能吃下去年的文件，拿一份旧样例实际跑一遍，把输出给我检查。」

如果你也遇到过「两家都没看出来，第三家拿出了复现」的事，欢迎留下原始愿望、可分享的输入和验收方法。[分享案例](https://github.com/zane-gao/agent-dream-team/issues/new)

[MIT 许可证](LICENSE) · 独立社区项目。
