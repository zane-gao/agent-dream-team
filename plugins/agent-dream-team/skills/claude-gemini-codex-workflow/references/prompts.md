# Handoff prompts

Keep run artifacts in a fresh local directory. The independent review workspace should contain source material, the candidate and the agreed specification. Keep the implementer's report and prior findings elsewhere.

## Claude → Codex · build

```text
The user wants [their words]. Work in [repository and revision].
The inputs are [paths]. Deliver [artifact at its normal entry point].
A1. [Action a user takes and the observable result.]
A2. [Condition that is easy to lose in implementation.]
Please implement the whole brief, run the checks and fix what fails.
Respect [specific project constraint]. Keep unrelated changes out.
Return the artifact, deviations, exact commands/results and any open decision.
```

Use the existing Codex CLI profile and an appropriate project workspace. Example for a local build from a trusted repository, with the brief and output paths supplied by the caller:

```bash
codex exec --ephemeral --sandbox workspace-write -C "$PROJECT_DIR" \
  -o "$RUN_DIR/codex-result.md" - < "$RUN_DIR/build-brief.md"
```

Use one assignment for a coherent change. If work genuinely needs separate batches, give each an explicit integration check on the final state.

## Claude → Gemini · independent design (complex route)

```text
The user wants [wish]. The constraints are [constraints].
Starting points: [source, interface definition, sample inputs].
Inspect them in read-only mode and propose a design with its tradeoffs.
Identify claims that depend on versions or assumptions. Cite the inspected source.
Say what you could not establish and what would decide it.
```

## Claude → Gemini · independent review

```text
Review this candidate against the original wish and checks [A1 …].
Inspect [entry points or complete raw diff]. Check the actual user path.
For each finding give the affected check, the smallest reproducer or source
location, and the observed consequence. State what you inspected directly
and what you could only infer. Write your findings in your reply.
```

## Codex operates the transport

Keep the Codex operator in the trusted project repository (the same `-C "$PROJECT_DIR"` as the build). Pass the separate evidence snapshot to Gemini via `--workdir`. A plain evidence folder can lack the Git metadata Codex expects at startup.

Claude authors the prompt. Codex invokes the helper on it, diagnoses transport failures, and returns the unchanged response and real exit code. Leave interpretation for a separate, attributed note. Keep credentials and account settings under the user's control. For the same prompt, stop after three failed attempts or fifteen minutes of troubleshooting, whichever comes first. The helper has its own retry limit, so count attempts across invocations.

```bash
"$SKILL_DIR/scripts/ask-gemini" --mode cli --workdir "$REVIEW_DIR" \
  "$RUN_DIR/review-question.md" "$RUN_DIR/gemini-review.md"
```

## Claude → user · delivery

Open with a link or a runnable command. Match each original check with its result. Distinguish observations you reproduced from reviewer statements. Record anything changed or skipped, including a missing review. For competing interpretations, run the smallest test that can decide the dispute. Bring a choice back to the user when it changes what they receive.
