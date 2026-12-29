---
name: empirical-research
description: AI Travel Planner 的实证研究与对照评测流程。在优化 RAG 检索/重排策略、调整 System Prompt、替换本地 Embedding/LLM 模型或引入新依赖前调用，先用固定样本跑出基线对比再进开发。
---

# AI Travel Planner · 实证研究流程（Empirical Research）

> 铁律：**禁止凭感觉声称“RAG 效果更好了”或“Agent 更稳了”——必须先有固定评测集上的基线 vs 改进原始对照数据。**

## 适用场景
- RAG 优化实验（切片大小、TopK、Jaccard/Reranker 重排、本地 Embedding vs 云端 Embedding）
- Agent 循环与 Prompt 调优（`AskHumanTool` 触发准确率、`LoopGuard` 误杀率、平均步数与 Token 消耗）
- 模型成本对比（百炼 Qwen / DeepSeek / 本地 Ollama 在同一批旅行规划题上的耗时、工具调用合法率与费用）
- 部署与缓存方案验证（Caffeine 缓存命中率、容器化冷启动时间）

## 四步实证闭环

### 第 1 步：原则过滤（对照 `/design-principles`）
- 检查方案是否破坏 4 层 Agent 解耦、工具默认安全关闭、或 SSE 非阻塞红线；违背则直接否决。

### 第 2 步：立可证伪假设（对照 `/project-goals`）
- 写清量化指标与放弃线，例如：
  - 假设：「在 20 条固定旅行问答评测集上，引入重排后 Top-3 相关性命中率提升 ≥ 10%，且 P95 延迟增量 < 300ms。」
  - 放弃线：命中率提升 < 5% 或延迟飙升 > 1s 则不合入主干。

### 第 3 步：固定样本基线对照实验
- 固定 **15~20 条典型旅行规划与知识库问答样本**（含缺信息追问、多工具协作、边界/恶意输入）；
- 同一批样本先后跑 **Baseline（当前 `main`）** 与 **Candidate（实验方案）**，保存原始 JSON/Markdown 结果日志。

### 第 4 步：输出 1 页《实证报告》
包含：假设、样本集、基线 vs 实验数据对照表、结论（采纳 / 否决 / 复测），以及派给 `backend/dev` 的最小实现清单。
