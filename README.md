<p align="center"><a href="https://zane-gao.github.io/agent-dream-team/showcase/"><img src="showcase/assets/cover.png" width="100%" alt="Agent Dream Team. Claude directs, Codex builds, Gemini reviews."></a></p>

# Agent Dream Team

**Wish-driven development, from the first sentence to the file you open.** Describe what you want to be able to do. This Claude Code skill puts Claude, Codex and Gemini on the same job. Claude figures out what would count as success, Codex works in the repository, and Gemini gets a fresh look before delivery.

[简体中文](README.zh-CN.md) · [Interactive replay](https://zane-gao.github.io/agent-dream-team/showcase/) · [Try the field guide](https://zane-gao.github.io/agent-dream-team/examples/field-guide/) · [Install](#install)

## One wish, all the way to the train

> Turn three travel notes into a pocket field guide I can search on a train without Wi-Fi.

“The train” is a surprisingly good spec. A hosted app with a working search box could still leave you staring at a blank screen in a tunnel. For this example the finish line is a **single HTML file**. Download it, disconnect, open it, and search for a word inside one of the notes. The notes, generator and review record are available alongside the result. [Open the guide](https://zane-gao.github.io/agent-dream-team/examples/field-guide/) · [Download the HTML](https://github.com/zane-gao/agent-dream-team/releases/download/v0.1.0/field-guide.html) · [Inspect the case](examples/field-guide/)

<p align="center"><a href="https://zane-gao.github.io/agent-dream-team/showcase/"><img src="showcase/assets/replay.gif" width="100%" alt="Animated walkthrough of the field-guide wish, its specification, implementation, review and delivery. Open the interactive version to step through it."></a></p>

In the field-guide run, Gemini flagged a search that updated while a Chinese reader was still composing a character. It also reported a typo in the CSS. One observation changed the implementation. Checking the actual stylesheet cleared the other. [Read the review and its disposition](examples/field-guide/evidence/gemini.md)

## How three different blind spots shape the work

| Member | Give them this job | What can go wrong | How the next person catches it |
| --- | --- | --- | --- |
| **Claude · lead** | Turn “on the train” into an observable test. Keep the original wish in view as the team works. | A hard requirement quietly becomes an easier one. The demo starts depending on a web server. | Carry the original checks into review. Open the delivered file from disk with networking disabled. |
| **Codex · builder and operator** | Edit files, build the guide, drive the tools and return a runnable artifact. Operate the Gemini CLI when it needs retries. | A three-note guide grows a database and a settings panel. A passing unit test stands in for trying the product. | Tie each addition to an actual input. Ask for the file and the command. Rerun the checks through the user entry point. |
| **Gemini · independent reviewer** | Inspect the brief and candidate in a fresh context. Find assumptions the other two share. | A confident review cites a line that does not exist, or the CLI exits successfully with an empty answer. | Ask for a location or an input that reproduces the finding. Check the reference. The bundled helper detects empty responses, timeouts and API tool-only replies. |

These are recurring failure patterns in the author's workflow. In a different project, use your own results to decide which checks earn their keep.

**One important handoff.** Claude writes the review question. Codex can fix the mechanics of running Gemini, but it passes the question through unchanged and returns the original reply. Gemini sees the wish and the candidate before it sees anyone else's verdict. If it spots a real defect, Codex fixes it, the checks run again, and the user gets the corrected artifact. [Read the handoff prompts](plugins/agent-dream-team/skills/claude-gemini-codex-workflow/references/prompts.md)

## Install

Use a terminal with **Claude Code** and **Codex CLI** signed in. The default reviewer uses a signed-in **Gemini CLI** with plan mode and admin-policy support. The helper uses Python 3.9+. All three tools use your existing account configuration. For a text-only API review you can explicitly configure a compatible endpoint and model. [Gemini setup and troubleshooting](plugins/agent-dream-team/skills/claude-gemini-codex-workflow/references/gemini-runbook.md)

Run these two commands **inside Claude Code**:

```text
/plugin marketplace add zane-gao/agent-dream-team
/plugin install agent-dream-team@agent-dream-team
```

Start a fresh Claude Code session in your project and give it an outcome. The explicit command works even if you have other teamwork skills installed.

```text
/agent-dream-team:claude-gemini-codex-workflow Turn the Markdown notes in this folder into a single HTML guide. I want to open it on a train and search it without Wi-Fi. Build it, have Gemini review it, and give me the file to try.
```

## How much team does a wish need?

| When | Route |
| --- | --- |
| A local mechanical edit | Claude does it and checks it. Add Gemini review when the result is going out to others. |
| An ordinary feature with a clear destination | Claude defines acceptance, Codex builds in one pass, Gemini reviews independently, Claude tries the result. |
| A new interface, research definition or costly tradeoff | Claude and Gemini first form independent plans. Claude resolves factual differences, Codex implements, and both reviewers inspect the candidate. |

The human decides choices that change the product. The team owns implementation, recoverable failures and the final handoff. If a reviewer is unavailable, the delivery records what was actually verified. [Full skill](plugins/agent-dream-team/skills/claude-gemini-codex-workflow/SKILL.md) · [What happened in a single-prompt CLI run](examples/one-wish-smoke.md)

## Try a wish from your own desk

- **For a researcher** — “Give me a figure I can regenerate from these predictions. Keep my original split and show which examples changed.”
- **For a maintainer** — “Make this import work with last year's files. Run one through the normal command and give me the output to inspect.”

Have a reproducible case where one model caught something the others missed? Bring the original wish, a shareable input, and a way to check the outcome. [Share a case](https://github.com/zane-gao/agent-dream-team/issues/new)

[MIT License](LICENSE) · Independent community project.
