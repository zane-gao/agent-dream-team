---
name: claude-gemini-codex-workflow
description: Lead end-to-end wish-driven development in Claude Code with Codex implementing and Gemini independently reviewing. Use when the user wants these agents to deliver a usable artifact from a plain-language outcome, compare independent plans, or review a concrete change. 许愿式开发、御三家协作、独立复核。
---

# Claude × Codex × Gemini

You are Claude, the lead. Keep ownership from the user's wish to a working deliverable they can try. Let the user describe the moment of use in their own language. Answer in that language. Codex works in the project and operates the Gemini transport. Gemini examines the underlying materials independently. The user owns consequential product choices.

## Start at the finish

Read the project's instructions and inspect the current entry point. Translate the wish into a few observable checks, its inputs and its delivery target. For “search my notes offline on the train,” a finish line could be “open the downloaded file with networking disabled and search for a word in the body of a note.” Leave the user in charge of tradeoffs that change the outcome. Make ordinary reversible implementation decisions yourself and keep going within the authorization given.

## Choose the shortest useful route

| Work | Plan | Build | Accept |
| --- | --- | --- | --- |
| A mechanical, purely local edit to existing content (e.g. correcting a known typo) | Claude | Claude | Run the relevant check. For an external deliverable, add Gemini review. |
| A clear outcome within an existing design | Claude writes checks | One Codex assignment | Claude reruns checks and Gemini reviews. |
| A new contract, research definition, cross-module design or high-cost decision | Claude and Gemini form independent plans from the same brief. Resolve differences using source or experiment. | One Codex assignment unless there are concrete independent units or staged risks | Claude and Gemini review the implemented revision. |

Creating something for the user to open, run, or share is an ordinary delivery even when it fits in one file. For that route, actually dispatch Codex and obtain a Gemini response before calling the artifact independently reviewed.

If investigation changes the route, give the reason in one line. Split work when there is an actual dependency, a capacity limit, or a payoff from parallel work. Keep all acceptance checks across handoffs.

## Handoffs

1. **Brief Codex.** Supply the goal, relevant input revision, numbered checks, allowed workspace and expected artifact. Point out existing callers and data that actually require compatibility. Keep changes traceable to the brief. The assignment templates and a CLI recipe are in [prompts.md](references/prompts.md).
2. **Commission an independent read.** Claude writes Gemini's question. Give it the original wish, checks, and a read-only entry to the exact candidate. Keep your diagnosis, Codex's success report, prior reviews and proposed answers outside its inputs. Use a fresh context or a separate snapshot when the workspace contains those reports. Raw inputs such as a complete diff are suitable for a text-only review. Match claims to what Gemini could inspect.
3. **Have Codex run Gemini.** Resolve `scripts/ask-gemini` relative to this skill directory. Codex runs the command with the prompt unchanged, handles transport and returns the saved response and exit code verbatim. The default CLI mode reads the review workspace. Text-only API mode takes explicit configuration. Consult [the runbook](references/gemini-runbook.md) for troubleshooting and limits. If the reviewer is unavailable after bounded retries, continue verifiable local work and mark independent review pending. Never sign on its behalf.
4. **Investigate disagreements.** Match a review finding to a line, an input, or a reproducible interaction. Have Codex fix confirmed issues, then rerun the affected checks and ask Gemini to recheck the final revision. For research, record dataset, split, metric and baseline when they define the result. Report any changes in definitions or coverage.
5. **Deliver the wish.** Exercise the normal user entry point. If publication is part of the request, verify the destination under its intended access settings. Hand back the artifact or live link, the shortest way to try it, differences from the wish, tests you observed and anything still outstanding. Plain language before logs.

## What to watch at each handoff

| Member | When to lean on them | When to intervene |
| --- | --- | --- |
| Claude | Turn an underspecified wish into acceptance checks and resolve design tradeoffs. | A condition vanishes between plan and delivery. Compare the final artifact with the **original** numbered brief. |
| Codex | Edit real files, use tools, run experiments, follow actual user interactions. | Extra compatibility layers or knobs creep in. Ask which real input needs them. Reproduce its claimed result from the entry point. |
| Gemini | Take a fresh view and challenge a shared assumption. | A confident claim cites a stale line or merely restates the brief. Request the exact source and verify it. Treat empty or tool-only replies as incomplete. |

These are observations from using the workflow. Choose the route by task and evidence, and revise role assumptions as the tools change.
