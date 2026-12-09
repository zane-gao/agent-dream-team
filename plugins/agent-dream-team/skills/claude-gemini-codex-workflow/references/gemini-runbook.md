# Gemini review runner

Use `scripts/ask-gemini` from the installed skill. It runs a fresh Gemini request, verifies that the response contains text, and saves the response to the selected file.

## CLI mode for independent local review

Install Python 3.9 or newer and a Gemini CLI version that supports headless Plan Mode, JSON output, and `--admin-policy`. Sign in through Gemini CLI using its normal setup. The runner uses your configured CLI authentication and model. Pass `--model NAME` if you need a model override.

From the skill directory:

```sh
./scripts/ask-gemini --check
./scripts/ask-gemini --workdir /path/to/review-worktree prompt.md review.md
```

`--workdir` points to the local evidence directory. Without it, Gemini starts in a temporary directory. The process respects Gemini's workspace-trust settings. Use a workspace you trust and can send to your Gemini provider for review.

Headless Plan Mode can transition to automatic implementation. The runner adds a temporary Gemini admin-tier policy that allows local file listing, search, and reads, and blocks all other model tools, including the transition out of Plan Mode. This policy controls Gemini tools. Gemini itself still uses its normal authentication, session storage, and host settings. Systems with Gemini administrator policies take precedence, so the runner reports a configuration error there. [Plan Mode](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/plan-mode.md#non-interactive-execution) · [Gemini policy priorities](https://github.com/google-gemini/gemini-cli/blob/main/docs/reference/policy-engine.md)

If the CLI exits 41 before replying, check its sign-in and the trust status of the selected workspace. In the field-guide run the account was already signed in, but the fresh directory contained only the six public review files and had never been trusted. Explicitly trusting that known snapshot for the individual Gemini invocation resolved it. Keep the question and candidate so the operator can resume the same review. [Field-guide run record](https://github.com/zane-gao/agent-dream-team/blob/main/examples/field-guide/evidence/gemini.md)

For a GitHub PR or a remote document, prepare a local copy of the relevant sources in the evidence directory before invoking Gemini. Give Gemini the location and review criteria so it can choose and cite its own evidence.

## API mode for supplied text

API mode requires Python 3.9 or newer and `curl`. It sends the prompt to an explicitly configured OpenAI-compatible Chat Completions endpoint. Supply a complete endpoint URL, including the route, and use the model identifier that the provider lists for your account. Set the key in your execution environment through your usual secret manager.

```sh
export GEMINI_API_ENDPOINT='https://your-provider.example/v1/chat/completions'
export GEMINI_MODEL='your-provider-model'
# Provide GEMINI_API_KEY through your secret manager.
./scripts/ask-gemini --mode api --check
./scripts/ask-gemini --mode api prompt.md review.md
```

`--model NAME` can supply or override `GEMINI_MODEL`. The endpoint must use HTTPS. Loopback HTTP is available for local testing. Include enough original source text in the prompt for the reviewer to cite its evidence.

## Prompt size and output

Prompts are UTF-8 files. The default size limit is 30,000 bytes per request. Set `MAX_CHARS` to a positive integer to change the byte limit.

```sh
./scripts/ask-gemini --split --workdir /path/to/review-worktree prompt.md review.md
```

For a prompt above the limit, `--split` starts a fresh request at every line beginning with `=== `. Each section includes its heading, and any introduction before the first heading is its own section. Give each section the context it needs. The runner joins raw responses in source order and replaces the output only after all sections succeed. `--split MARKER` accepts a custom line prefix. The legacy `--split x` uses `=== `.

`--check` sends a short prompt to the selected mode and checks for a non-empty response. It prints the result without creating a review file. `--timeout SEC` sets the timeout per attempt. `--retries N` sets the maximum attempts per section, including the first. The defaults are 300 seconds and three attempts. The runner retries empty responses, timeouts, common transient network failures, HTTP 429, and HTTP 5xx.

## Exit codes

| Code | Meaning | Next step |
| --- | --- | --- |
| 0 | Non-empty response verified | Open the review file and check its evidence. |
| 2 | Invalid arguments, input, or API configuration | Verify the prompt, options, and API variables for the selected mode. |
| 3 | Empty or whitespace-only model response | Check whether the reviewer received the needed evidence and rerun a smaller prompt if appropriate. |
| 4 | HTTP, process, policy, file, or response-format error | Check the runner's diagnostic and the mode's setup. For CLI errors, check the Gemini version, login, and workspace trust. For API errors, check the configured endpoint and model. |
| 5 | Request timed out | Adjust the timeout or split independent review questions into smaller sections. |
| 6 | API response requested tools without returning review text | Supply the relevant source text or use CLI mode with a local evidence directory. |

## Optional statistics

Set `GEMINI_LOG` to a separate file to append one JSON object per run. The fields are UTC timestamp, mode, exit code, elapsed milliseconds, attempt and section counts, and input and output byte counts. The runner keeps prompts, responses, provider errors, endpoints, model identifiers, and local paths out of these statistics.

## Offline verification

Run from the repository root:

```sh
python3 -B -m unittest discover -s tests -p 'test_ask_gemini.py' -v
```

The suite exercises the executable with a Gemini CLI stub and a loopback API. It covers request shape, exit codes, split order and directory, output preservation on failure, and statistics. A `--check` against your configured provider verifies live connectivity.
