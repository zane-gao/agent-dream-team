# 一句话愿望烟测

> 我有一份 fruits.csv 购物清单，想在电脑上直接打开一个本地 HTML 文件，就能看到整单购物总额和每项水果的购物明细。工作范围是当前临时 Git 仓库，可以使用该技能已有的本机 CLI，保留 CSV 原件。

```csv
fruit,quantity,unit_price
Apple,3,1.40
Pear,2,2.35
Orange,4,0.65
```

初版技能把这个愿望判为本地机械修改，Claude 直接生成了 HTML 并完成检查。规则随后明确，交付一份新成品也需要派发实现和安排复审。

修订后用同一句愿望在新仓库复测。Claude Code 加载技能，由 Claude 通过 `codex exec` 派发实现。Codex 生成了 `shopping-list.html` 并返回。Claude 读取成品、执行本地检查，并另行派 Codex 通过 `ask-gemini` 发起独立复审。第一次派发从无 Git 元数据的复审目录启动，Codex 的目录检查拒绝执行。第二次启动了 Codex，约 67 秒后在排查 Gemini CLI 认证错误时触及整轮 280 秒上限。原会话取得了成品和本地检查结果，Gemini 回复和 Claude 最终汇报均未返回。

恢复时，Codex 在会话外用原成品、原 CSV 和 Claude 写好的原问题调用 `ask-gemini`，只在该次运行中信任存放样例的临时仓库。Gemini 首次调用即返回，独立读了 HTML 与 CSV，复算了各行小计和总额，也检查了两者的对应关系与 HTML 的外部依赖。Gemini 将浏览器兼容性标为源码推断。随后新的 Claude CLI 会话读取原成品和 CSV，结合独立复核和实际浏览器测试，确认通过验收并给出交付回执。

会话外用隔离的 Chrome 直接打开 HTML，确认三个水果的数量、单价、行小计和总额均与原 CSV 一致。三个小计为 `4.20`、`4.70`、`2.60`，总额为 `11.50`。原 CSV 逐字节一致。HTML 使用生成时的购物清单快照，CSV 后续改动需重新生成页面。
