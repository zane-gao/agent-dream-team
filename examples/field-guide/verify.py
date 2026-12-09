"""在空目录中以 Chromium 断网模式重建并验收手册。"""

from argparse import ArgumentParser
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from uuid import uuid4

ROOT = Path(__file__).resolve().parent
EAST = "松湾站东出口"
LOCKER = "行李寄存"
BRIDGE = "石桥到观景台"
BOOKS = "雨天备选：旧仓灯塔书屋"
FOOD = "杏树小食铺"
WATER = "站台饮水点"
QUERIES = {
    "雨天": [EAST, BOOKS],
    "巴士": [EAST],
    "台阶": [BRIDGE],
    "饮水": [WATER],
    "面条": [FOOD],
    "柜": [LOCKER, FOOD],
    "车站": [EAST, LOCKER, WATER],
    "水壶": [WATER],
    "locker": [LOCKER],
    " LOCKER ": [LOCKER],
    "LockeR": [LOCKER],
    "noodles": [FOOD],
    "water refill": [WATER],
    "bookshop": [BOOKS],
    "RIVERSIDE": [BRIDGE, BOOKS],
    "East exit": [EAST],
    "Noodle soup": [FOOD],
    "noodle": [FOOD],
    "exit": [EAST],
    "雨天 巴士": [EAST],
    "雨天、巴士": [EAST],
    "雨天 书屋": [BOOKS],
    "700": [BRIDGE],
    "3": [WATER],
    "3号": [WATER],
    "3 号": [WATER],
    "4": [EAST],
    "充电": [],
}


def assert_equal(actual, expected, label):
    if actual != expected:
        raise AssertionError(f"{label}: 期望 {expected!r}，实际 {actual!r}")


def source_entries():
    sources, entries = [], []
    for path in sorted((ROOT / "source").glob("*.md")):
        first, *lines = path.read_text(encoding="utf-8").splitlines()
        sources.append(first.removeprefix("# "))
        for line in lines:
            if line.startswith("## "):
                entries.append([line[3:]])
            elif line.strip():
                entries[-1].append(line)
    return sources, entries


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--browser", help="本机 Chromium 或 Chrome 可执行文件路径")
    args = parser.parse_args()
    command = ["agent-browser", "--json", "--session", f"field-guide-{uuid4().hex[:12]}"]
    if args.browser:
        command += ["--executable-path", args.browser]
    browser_env = os.environ.copy()
    for key in ("AGENT_BROWSER_AUTO_CONNECT", "AGENT_BROWSER_CDP", "AGENT_BROWSER_PROVIDER",
                "AGENT_BROWSER_PROFILE", "AGENT_BROWSER_STATE", "AGENT_BROWSER_SESSION_NAME"):
        browser_env.pop(key, None)

    def browser(*arguments):
        result = subprocess.run(
            command + list(arguments), capture_output=True, check=True, text=True,
            timeout=20, env=browser_env,
        )
        response = json.loads(result.stdout)
        if not response["success"]:
            raise RuntimeError(response["error"])
        return response["data"]

    def page_state():
        return browser("eval", r"""({
          online: navigator.onLine,
          mode: location.protocol,
          viewport: [innerWidth, innerHeight],
          hasOverflow: document.documentElement.scrollWidth > innerWidth,
          visible: Array.from(document.querySelectorAll('article:not([hidden]) h3'),
            (heading) => heading.textContent),
          sources: Array.from(document.querySelectorAll('h2'),
            (heading) => heading.innerText.replace(/\s+/g, ' ')),
          entries: Array.from(document.querySelectorAll('article'),
            (article) => Array.from(article.querySelectorAll('h3, p'),
              (node) => node.textContent)),
          count: document.querySelector('[role=status]').textContent,
          empty: !document.querySelector('#no-results').hidden,
          clearDisabled: document.querySelector('#clear').disabled,
          focus: document.activeElement.id,
          marks: Array.from(document.querySelectorAll('mark'), (mark) => mark.textContent),
          cursor: getComputedStyle(document.querySelector('#clear')).cursor,
          fontSizes: ['article p', '#query'].map(
            (selector) => parseFloat(getComputedStyle(document.querySelector(selector)).fontSize)),
          touchHeights: ['#query', '#clear'].map(
            (selector) => document.querySelector(selector).getBoundingClientRect().height),
          searchVisible: document.querySelector('#query').getBoundingClientRect().bottom <= innerHeight,
        })""")["result"]

    try:
        with TemporaryDirectory() as tmp:
            directory = Path(tmp)
            local_file = directory / "index.html"
            subprocess.run(
                [sys.executable, str(ROOT / "build.py"), "--output", str(local_file)],
                check=True,
            )
            checked_in = (ROOT / "index.html").read_bytes()
            assert_equal(local_file.read_bytes() == checked_in, True, "重建结果逐字节相同")
            assert_equal([path.name for path in directory.iterdir()], ["index.html"], "空目录单文件")
            assert_equal(len(checked_in) <= 2_000_000, True, "文件大小")
            browser("open", "about:blank")
            browser("set", "viewport", "390", "844")
            browser("set", "offline", "on")
            browser("open", local_file.as_uri())
            before = page_state()
            assert_equal(before["mode"], "file:", "本地文件")
            assert_equal(before["online"], False, "浏览器断网")
            assert_equal(before["viewport"], [390, 844], "手机窄屏")
            assert_equal(before["hasOverflow"], False, "横向溢出")
            sources, entries = source_entries()
            all_titles = [entry[0] for entry in entries]
            assert_equal(before["sources"], sources, "来源标题与顺序")
            assert_equal(before["entries"], entries, "笔记标题、正文、标签与顺序")
            assert_equal(before["visible"], all_titles, "首屏笔记")
            assert_equal(before["count"], f"共 {len(entries)} 条笔记", "初始结果状态")
            assert_equal(before["clearDisabled"], True, "空查询下清空按钮")
            assert_equal(before["cursor"], "default", "空查询按钮光标")
            assert_equal(min(before["fontSizes"]) >= 16, True, "正文与搜索框字号")
            assert_equal(min(before["touchHeights"]) >= 44, True, "搜索框与清空按钮高度")
            assert_equal(before["searchVisible"], True, "搜索框首屏可用")
            snapshot = browser("snapshot", "-i")["refs"]
            query = next(f"@{ref}" for ref, node in snapshot.items()
                         if node["role"] == "searchbox" and node["name"] == "搜索笔记")
            clear = next(f"@{ref}" for ref, node in snapshot.items()
                         if node["role"] == "button" and node["name"] == "清空")

            print(f"SHA-256 {sha256(checked_in).hexdigest()}")
            print(f"断网打开本地 HTML（{len(checked_in)} 字节），来源 {len(sources)} 份，笔记 {len(entries)} 条。")
            for text, expected in QUERIES.items():
                browser("fill", query, text)
                found = page_state()
                assert_equal(found["visible"], expected, text)
                assert_equal(found["count"], f"找到 {len(expected)} 条笔记", f"{text} 的结果状态")
                assert_equal(found["empty"], not expected, f"{text} 的无结果提示")
                assert_equal(found["hasOverflow"], False, f"{text} 的横向溢出")
                print(f"{text!r} → {len(expected)} 条" + ("，" + "、".join(expected) if expected else ""))

            for text, expected_mark in (("雨天", "雨天"), ("3号", "3 号"), ("Arrivals", "Arrivals")):
                browser("fill", query, text)
                assert_equal(expected_mark in page_state()["marks"], True, f"高亮 {text}")
            browser("fill", query, "雨天")
            assert_equal(page_state()["cursor"], "pointer", "可用按钮光标")
            timing = browser("eval", """(() => {
              const input = document.querySelector('#query');
              input.dispatchEvent(new CompositionEvent('compositionstart', {bubbles: true}));
              input.value = 'yutian';
              input.dispatchEvent(new InputEvent('input', {isComposing: true, bubbles: true}));
              const during = document.querySelector('[role=status]').textContent;
              input.value = '雨天';
              const start = performance.now();
              input.dispatchEvent(new CompositionEvent('compositionend', {bubbles: true}));
              return {during, elapsed: performance.now() - start};
            })()""")["result"]
            assert_equal(timing["during"], "找到 2 条笔记", "组词期间保留原结果")
            assert_equal(page_state()["visible"], QUERIES["雨天"], "组合输入上屏")
            assert_equal(timing["elapsed"] < 200, True, "单次脚本更新耗时")
            print(f"组词期间保留结果，结束后更新。单次 JS 过滤耗时 {timing['elapsed']:.1f} ms。")
            print("中文、带空格的数字词和来源标题高亮正确，清空按钮可用时光标为 pointer。")
            for width in (320, 375, 430):
                browser("set", "viewport", str(width), "844")
                resized = page_state()
                assert_equal(resized["hasOverflow"], False, f"{width} px 横向溢出")
                assert_equal(resized["visible"], QUERIES["雨天"], "改变宽度后保留搜索")
            print("320、375、390、430 CSS px 下无横向溢出，改变宽度后保留搜索。")

            browser("click", clear)
            cleared = page_state()
            assert_equal(cleared["visible"], all_titles, "清空结果")
            assert_equal(cleared["marks"], [], "清空高亮")
            assert_equal(cleared["focus"], "query", "清空后返回搜索框")
            browser("reload")
            reloaded = page_state()
            assert_equal(reloaded["online"], False, "重载后仍断网")
            assert_equal(reloaded["visible"], all_titles, "断网重载")
            browser("fill", "#query", "雨天")
            assert_equal(page_state()["visible"], QUERIES["雨天"], "断网重载后的搜索")
            requests = browser("network", "requests")["requests"]
            remote_requests = [request for request in requests
                               if request["url"].startswith(("http://", "https://"))]
            assert_equal(remote_requests, [], "HTTP(S) 请求")
            print("清空后恢复全部笔记，离线重载后可搜索，页面 HTTP(S) 请求 0。")
    finally:
        browser("close")


if __name__ == "__main__":
    main()
