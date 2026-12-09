"""Exercise the runner with a stub Gemini CLI and a loopback API."""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import textwrap
import threading
import time
import unittest


SCRIPT = (Path(__file__).resolve().parents[1]
          / "plugins/agent-dream-team/skills/claude-gemini-codex-workflow/scripts/ask-gemini")


class AskGeminiTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.prompt = self.root / "prompt.md"
        self.prompt.write_bytes(b"Review the input.\r\n")
        self.output = self.root / 'out "review".md'
        self.workdir = self.root / "evidence with spaces"
        self.workdir.mkdir()
        self.log = self.root / "stats.jsonl"
        self.calls = self.root / "cli-calls.jsonl"
        fake_gemini = self.root / "gemini"
        fake_gemini.write_text(textwrap.dedent("""\
            #!/usr/bin/env python3
            import json
            import os
            from pathlib import Path
            import sys
            import time

            args = sys.argv[1:]
            prompt = sys.stdin.buffer.read().decode("utf-8")
            policy = Path(args[args.index("--admin-policy") + 1]).read_text()
            with open(os.environ["MOCK_CLI_CALLS"], "a") as calls:
                calls.write(json.dumps({
                    "args": args, "cwd": os.getcwd(), "policy": policy, "prompt": prompt,
                }) + "\\n")
            if "mock error" in prompt:
                sys.exit(1)
            if "mock timeout" in prompt:
                time.sleep(3)
            if "mock empty" in prompt:
                print(json.dumps({"response": "  "}))
            else:
                print(json.dumps({"response": prompt}))
            """), encoding="utf-8")
        fake_gemini.chmod(0o755)
        self.env = {
            "PATH": f"{self.root}{os.pathsep}{os.environ['PATH']}",
            "GEMINI_LOG": str(self.log),
            "MOCK_CLI_CALLS": str(self.calls),
            "NO_PROXY": "127.0.0.1",
        }

    def ask(self, *args):
        return subprocess.run(
            [str(SCRIPT), "--retries", "1", *map(str, args)],
            cwd=self.root, env=self.env, capture_output=True, text=True, timeout=10,
        )

    def assert_code(self, expected, result):
        self.assertEqual(result.returncode, expected, (result.stdout, result.stderr))

    def cli_calls(self):
        return [json.loads(line) for line in self.calls.read_text().splitlines()]

    def start_api(self, *replies):
        if not shutil.which("curl"):
            self.skipTest("curl is required for API mode")
        received = []

        class APIHandler(BaseHTTPRequestHandler):
            def do_POST(self):
                body = self.rfile.read(int(self.headers["Content-Length"]))
                received.append((self.path, self.headers.get("Authorization"), json.loads(body)))
                status, response = replies[min(len(received) - 1, len(replies) - 1)]
                if status == "timeout":
                    time.sleep(2)
                    return
                self.send_response(status)
                self.end_headers()
                self.wfile.write(json.dumps(response, indent=2).encode("utf-8"))

            def log_message(self, *args):
                pass

        server = ThreadingHTTPServer(("127.0.0.1", 0), APIHandler)
        self.addCleanup(server.server_close)
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        self.addCleanup(server.shutdown)
        self.env.update(
            GEMINI_API_ENDPOINT=f"http://127.0.0.1:{server.server_port}/v1/chat/completions",
            GEMINI_API_KEY="offline-example-key",
            GEMINI_MODEL="offline-example-model",
        )
        return received

    def test_default_cli_pins_policy_and_preserves_prompt(self):
        self.assert_code(0, self.ask("--workdir", self.workdir, self.prompt, self.output))
        self.assertEqual(self.output.read_bytes(), self.prompt.read_bytes())
        invocation, = self.cli_calls()
        args = invocation["args"]
        self.assertEqual(args[args.index("--approval-mode") + 1], "plan")
        self.assertEqual(args[args.index("--output-format") + 1], "json")
        self.assertNotIn("--skip-trust", args)
        self.assertNotIn("--yolo", args)
        self.assertIn('toolName = "*"\ndecision = "deny"', invocation["policy"])
        self.assertIn('"read_file"', invocation["policy"])
        self.assertEqual(Path(invocation["cwd"]).resolve(), self.workdir.resolve())
        row = json.loads(self.log.read_text())
        self.assertEqual(set(row), {
            "ts", "mode", "exit_code", "elapsed_ms", "attempts", "segments",
            "bytes_in", "bytes_out",
        })
        self.assertNotIn(str(self.root), self.log.read_text())

    def test_split_preserves_order_workdir_and_output_on_failure(self):
        self.env["MAX_CHARS"] = "24"
        sections = [f"=== section {index}\n".encode() for index in range(11)]
        self.prompt.write_bytes(b"".join(sections))
        self.assert_code(0, self.ask("--split", "--workdir", self.workdir, self.prompt, self.output))
        self.assertEqual(self.output.read_bytes(), b"\n\n".join(sections))
        self.assertTrue(all(Path(call["cwd"]).resolve() == self.workdir.resolve()
                            for call in self.cli_calls()))
        self.prompt.write_bytes(b"".join(sections[:2]) + b"=== mock error\n")
        self.assert_code(4, self.ask("--split", "x", "--workdir", self.workdir,
                                     self.prompt, self.output))
        self.assertEqual(self.output.read_bytes(), b"\n\n".join(sections))

    def test_split_bare_before_paths_and_custom_marker(self):
        self.env["MAX_CHARS"] = "14"
        self.prompt.write_bytes(b"=== first\n=== second\n")
        self.assert_code(0, self.ask("--split", self.prompt, self.output))
        self.assertEqual(self.output.read_bytes(), b"=== first\n\n\n=== second\n")
        self.prompt.write_bytes(b":: first\n:: second\n")
        self.assert_code(0, self.ask("--split", ":: ", self.prompt, self.output))
        self.assertEqual(self.output.read_bytes(), b":: first\n\n\n:: second\n")

    def test_invalid_input_and_api_opt_in(self):
        self.assert_code(2, self.ask("--mode", "api", self.prompt, self.output))
        self.assertFalse(self.calls.exists())
        self.assert_code(2, self.ask(self.prompt, self.prompt))
        self.env["MAX_CHARS"] = "4"
        self.assert_code(2, self.ask(self.prompt, self.output))
        self.prompt.write_text("   ", encoding="utf-8")
        self.assert_code(2, self.ask(self.prompt, self.output))
        self.assertFalse(self.output.exists())

    def test_cli_check_empty_and_timeout(self):
        self.assert_code(0, self.ask("--check"))
        self.assertFalse(self.output.exists())
        self.prompt.write_text("mock empty", encoding="utf-8")
        self.assert_code(3, self.ask(self.prompt, self.output))
        self.prompt.write_text("mock timeout", encoding="utf-8")
        self.assert_code(5, self.ask("--timeout", "1", self.prompt, self.output))
        self.assertFalse(self.output.exists())

    def test_api_success_preserves_text_and_supports_check(self):
        result = {"choices": [{"message": {"content": " result \n"}}]}
        received = self.start_api((200, result))
        self.assert_code(0, self.ask("--mode", "api", "--model", "override", self.prompt, self.output))
        path, bearer, request = received[0]
        self.assertEqual(path, "/v1/chat/completions")
        self.assertEqual(bearer, "Bearer offline-example-key")
        self.assertEqual(request["model"], "override")
        self.assertEqual(request["messages"][-1]["content"], self.prompt.read_bytes().decode())
        self.assertEqual(self.output.read_bytes(), b" result \n")
        self.assert_code(0, self.ask("--mode", "api", "--check"))
        self.assertEqual(received[1][2]["messages"][-1]["content"], "Reply with OK.")
        self.assertEqual(len(received), 2)

    def test_api_retries_transient_status_and_reports_tools(self):
        received = self.start_api(
            (429, {"error": "SYNTHETIC_PROVIDER_ERROR"}),
            (200, {"choices": [{"message": {"content": None, "tool_calls": [{}]}}]}),
        )
        result = self.ask("--mode", "api", "--retries", "2", self.prompt, self.output)
        self.assert_code(6, result)
        self.assertEqual(len(received), 2)
        self.assertNotIn("SYNTHETIC_PROVIDER_ERROR", self.log.read_text())
        self.assertFalse(self.output.exists())

    def test_api_http_error_empty_and_timeout(self):
        self.start_api(
            (401, {"error": "SYNTHETIC_PROVIDER_ERROR"}),
            (200, {"choices": [{"message": {"content": "\t"}}]}),
            ("timeout", {}),
        )
        result = self.ask("--mode", "api", self.prompt, self.output)
        self.assert_code(4, result)
        self.assertIn("HTTP 401", result.stderr)
        self.assertNotIn("SYNTHETIC_PROVIDER_ERROR", result.stderr)
        self.assert_code(3, self.ask("--mode", "api", "--check"))
        self.assert_code(5, self.ask("--mode", "api", "--timeout", "1", self.prompt, self.output))


if __name__ == "__main__":
    unittest.main()
