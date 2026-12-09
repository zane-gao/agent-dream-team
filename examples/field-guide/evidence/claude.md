# Claude CLI 实际回执

2026-12-09，Codex 在隔离的临时目录发起 Claude Code 2.1.321 的非交互调用。输入仅含原始愿望和三份原创虚构笔记，关闭模型工具，使用本机已配置的认证。此次 CLI 返回成功，模型标签为 `claude-opus-4-7`。标签来自 CLI 回执。 [验收规格原文](claude-spec.md)

两次隔离认证诊断调用都返回 `Not logged in · Please run /login`。恢复继承本机原有配置后调用成功。

Claude 提供验收规格。Codex 根据规格和源码实现并运行浏览器验收，记录规格中的用例更正与真机覆盖边界。 [执行规格](acceptance.md) · [浏览器验收](browser.txt)
