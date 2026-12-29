---
name: design-principles
description: AI Travel Planner（Spring AI 智能旅行规划 Agent）的长期设计原则与取舍尺子。在扩展 Agent 编排、RAG 检索、工具安全、SSE 流式或补齐 E3/E4 评测证据时调用。
---

# AI Travel Planner · 设计原则（Design Principles）

> 每条原则均明确**取舍方向（A > B）**。当架构调整或功能需求出现分叉时，按以下 6 条顺序裁决；破例需先过 `/empirical-research`。

## 1. 工程可控与安全边界 > 模型自由发挥
- 保持 4 层 Agent 清晰分层（`BaseAgent → ReActAgent → ToolCallAgent → YuTravelAgent`），不把循环控制、步数预算、死循环检测（`LoopGuard`）和业务 Prompt 揉进同一个类。
- 危险工具默认关闭（参见 `docs/adr/002-dangerous-tools-default-off.md`），命令执行严格白名单，绝不为了演示便利放开任意终端执行或硬编码 API Key。

## 2. 信息未齐先追问 > 盲目胡编行程
- 缺少天数、预算、同行人等关键约束时，优先通过 `AskHumanTool` 暂停追问，再基于工具查询与 RAG 检索生成分天行程，绝不放任模型靠幻觉瞎编。

## 3. 非阻塞流式体验 > 占用请求线程
- 所有 Agent 与对话流式接口必须通过 `SseEmitter` + 异步线程池执行，并强制注册 `onTimeout / onCompletion / onError` 三个清理回调，杜绝僵尸连接与 Tomcat 线程耗尽。

## 4. 可复现量化证据（E3/E4） > 堆砌未验证的高大上组件
- 本项目当前最高 ROI 是把已有能力补齐为**可一键启动演示（E3）+ 固定评测集量化对照（E4）**，而不是盲目引入复杂分布式/多租户/未验收的中间件。
- 严禁在文档或简历中写入未经固定评测集实测的提升比例（如未测过的召回率或耗时降幅）。

## 5. 最小改动与契约稳定 > 无故重构
- 修改工具签名、SSE 事件格式（`step / tool / loop / error / done`）或 Controller 路径前，必须先核对 `docs/guides/API_CONTRACT.md` 与 `FRONTEND_SPEC.md`，避免破坏前端联调。

## 6. 测试先行与零回归 > 口头自述通过
- 不得删除或弱化 `src/test/` 现有 26 个测试文件中的断言；任何改动必须通过 `./mvnw test`（或指定测试集）并附原始输出。

## 演化规则
- 每次负责人纠正架构或代码审查结论，须把背后的取舍提炼追加到本文件。
