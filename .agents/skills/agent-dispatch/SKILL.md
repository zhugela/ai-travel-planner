---
name: agent-dispatch
description: 总控动态派活路由规则。当 frontend/control 或 backend/control（Antigravity）需要把实现任务分发给开发 Agent 时调用：复杂任务用 antigravity，一般常规任务用 codex。
---

# 总控动态派活路由（Antigravity vs Codex）

> 适用角色：`frontend/control`、`backend/control`（均由 Antigravity 担任总控）。

## 路由判据

| 任务类型 | 派给谁 | 典型特征 |
|---|---|---|
| **复杂任务** | **`antigravity`（agy）** | ① 跨 4 层 Agent / RAG / 工具安全 / SSE 联动的架构改动；② 评测集设计与基线对照实证；③ 并发线程/连接泄漏/疑难根因排查 |
| **一般 / 常规任务** | **`codex`** | ① 契约明确的单 Controller / Service / Vue 组件实现；② 样式与交互微调；③ 按既有模板补单测、文档或小 Bug 修复 |

## 执行要求
1. 总控拆单时显式标注 `执行 Agent：antigravity / codex` 及一句理由；
2. 无论由谁实现，完成后一律过 `review` 与 `verify` 独立验收。
