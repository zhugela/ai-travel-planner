---
name: project-goals
description: AI Travel Planner 的项目北极星与各子系统可验证过线标准（重点推动项目从 E2 升级到 E3/E4 面试王牌证据）。在任务拆解与独立验收（verify）时调用。
---

# AI Travel Planner · 项目目标与成功判据（Project Goals）

> 任何任务开工前与验收前，必须对照本文件核对：**本次改动把哪项能力从 E1/E2 推向了 E3/E4？**

## 一、整机北极星目标

1. **E3 陌生人一键可跑**：提供完整的环境变量示例 + `Dockerfile` / `docker-compose.yml` 与清晰验证命令，陌生人按 README 可在 5 分钟内启动 `:8123` 并跑通一次健康检查与对话。
2. **E4 可答辩的量化证据**：建立固定 20 题旅行规划/RAG/工具调用评测集，产出可复现的基线与改进对比报告（工具调用成功率、RAG 命中率、LoopGuard 拦截率、平均步数、单次耗时与 Token 成本）。
3. **复合后端差异化亮点**：作为 12~15K AI 应用开发求职的 Java+AI 复合资产，每一项对外宣称的能力均有源码路径与实跑日志支撑。

## 二、分系统可验证过线标准

| 子系统 | 关键路径 | 过线标准 |
|---|---|---|
| **Agent 核心循环** | `src/main/java/.../agent/` | ① Busy guard、`StateContext`、`LoopGuard`、`maxSteps` 边界测试全绿；② 异常与超时后状态 100% 回到 `IDLE` |
| **工具调用与安全** | `src/main/java/.../tools/` | ① 9 个工具输入校验完整；② 危险工具默认关闭且白名单单测覆盖；③ 无硬编码密钥 |
| **RAG 与记忆** | `rag/`、`service/`、`chatmemory/` | ① `/travel/rag-chat` 可独立于 Agent 评测；② 固定评测集可输出基线 vs 重排/优化前后的原始命中率数据；③ 会话重启可恢复 |
| **SSE 流式接口** | `controller/AgentController.java`、`AiController.java` | ① 请求线程立即释放；② 客户端断开/超时/异常均正确触发清理；③ 与 `API_CONTRACT.md` 事件结构一致 |
| **Vue 3 前端交互** | `frontend/` | ① `npm run build` 退出码 0；② 与 `:8123` SSE 流式事件（`step/tool/loop/error/done`）联调正常；③ 无 `v-html` XSS 风险；④ 与 `FRONTEND_SPEC.md` 一致 |
| **测试与交付** | `src/test/`、`Dockerfile`、`scripts/` | ① 自动化测试全绿且 `>= 2` 条变异验证可检出；② 不破坏现有 26 个测试文件；③ 无 `.env` 或密钥泄露进 Git |
