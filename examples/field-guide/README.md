# 松湾随身手册

> 把三份旅行笔记变成一张在火车上断网也能搜索的随身手册。

保存单文件到设备后，用浏览器打开。可直接断网打开和搜索。试试「雨天」「locker」或「3号」。旅行内容均为原创虚构样例。 [打开或下载手册](index.html)

## 输入与结果

- 原始笔记见 [到站与转乘](source/01-train.md)、[河岸散步](source/02-walk.md) 和 [餐饮与补给](source/03-food.md)。
- 搜索匹配条目标题、正文、标签及所属来源，英文忽略大小写。输入多个词时，每个词都须命中同一条笔记。
- Codex 在桌面 Chrome 离线模式下，从空目录直接打开单文件，逐条比对正文，执行 28 条搜索并检查清空、重载和空结果。模拟 320、375、390、430 CSS px 窄屏均无横向滚动，页面 HTTP(S) 请求为 0。iOS Safari 和 Android Chrome 真机仍待验证。 [浏览器验收回执](evidence/browser.txt)

## 重建和验证

在本目录运行。重建使用 Python 3.9+，浏览器验收另需 agent-browser 和 Chromium 或 Chrome。 [agent-browser](https://agent-browser.dev/)

```sh
python3 build.py
python3 verify.py
```

可用 `python3 verify.py --browser /path/to/chrome` 指定本机浏览器。每份源笔记用一级标题标明来源，用二级标题分隔条目，每个条目以「标签：」行结尾。

## 协作记录

1. Codex 把原始愿望与三份公开样例交给 Claude CLI，请它拟定验收规格。Codex 在 Claude 返回前并行做出初版。 [Claude 调用回执](evidence/claude.md)
2. Codex 发起 Gemini 初次静态审查，并在收到规格和初审后更新搜索、布局与验证脚本。随后发起复审，最后一轮使用仓库自带的 `ask-gemini`。 [独立审查记录](evidence/gemini.md)
3. Codex 比对复审问题、重建最终文件，并用桌面浏览器执行验收。Claude 在案例中的职责是起草规格，Gemini 的职责是只读审查，浏览器验收由 Codex 独立运行。 [执行规格](evidence/acceptance.md) · [浏览器验收回执](evidence/browser.txt)
