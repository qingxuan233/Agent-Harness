# Agent-Harness · 自演进控制论 AI Agent Harness 体系

> 版本：v3.0 ｜ 更新：2026-12-02 ｜ Agent 协议：[AGENTS.md](AGENTS.md) ｜ 变更日志：[CHANGELOG.md](CHANGELOG.md)

一套融合 **控制论双环（Human ON the Loop）**、**上下文经济学** 与 **三尺度 Agent 自演进理论（Reflexion / ACE / DGM）** 的工程化 AI Coding Agent 治理体系与基础工具集。

---

## 1. v3.0 核心理论框架

本体系吸取 [ACE (ICLR 2026)](https://arxiv.org/abs/2510.04618)、[Darwin Gödel Machine](https://arxiv.org/abs/2505.22954)、[ADAS](https://arxiv.org/abs/2408.08435)、[Reflexion](https://arxiv.org/abs/2303.11366)、[arXiv:2602.11988](https://arxiv.org/abs/2602.11988)、[Humans on the Loop](https://martinfowler.com/articles/exploring-gen-ai/humans-and-agents.html)、[Maintainability Sensors](https://martinfowler.com/articles/sensors-for-coding-agents.html) 与 [Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html)：

1. **人机双环控制论**：人类主导 Why Loop 并站在 How Loop 之上（On the Loop），遇到失败优先升级 Harness 而不是只改一次代码。
2. **Guides × Sensors 控制矩阵 & 模型成本调度**：计算型传感器优先于文本说教；Frontier 清晰任务用「终局独立门禁」省去 10 倍内环开销，轻量/高风险任务用连续内环传感做可执行注意力。
3. **`AGENTS.md` 非显性增量（≤120 行）**：剥离目录百科与常识，仅留定制命令、禁区与不变量，避免 >20% 推理成本税。
4. **棘轮、遥测与 ACI**：通过报错即提示、可查询传感器 CLI、可审计豁免棘轮、传感器有效性遥测与周期性 GC 防止代码和文档双腐化。
5. **三尺度 Agent 自演进（防 Brevity Bias & Context Collapse）**：任务内 Reflexion 有界反思 → 跨任务 **ACE 结构化 Delta Playbook**（配可执行 Curator 引擎）→ 体系级 DGM 谱系档案与沙箱非退化门禁。

---

## 2. 快速上手与内置工具

```bash
# 1. 运行全仓规范一致性门禁（exit 0=VERIFIED / 1=FAILED / 3=SKIPPED）
node scripts/spec-check.mjs

# 2. 运行门禁反例自测与 ACE Playbook 策展引擎单元测试
node scripts/spec-check.test.mjs
node scripts/playbook-curate.test.mjs
```

---

## 3. 文档与工具全景导航

> 所有活跃规范均严格 **≤300 行**，支持无截断直接精读。

| 文件 | 职责定位 | 适用场景 |
|---|---|---|
| `README.md`（本文件） | **人类入口**：核心理论、快速上手与全景导航 | 首次了解或向团队引入本体系 |
| [AGENTS.md](AGENTS.md) | **Agent 协议**（≤120 行）：非显性规则、命令契约与机器摘要 | Agent 接手本仓任务时首读 |
| [CHANGELOG.md](CHANGELOG.md) | **版本契约**：`[Unreleased]` 与近 8 版发布及迁移记录 | 查版本演进与升级影响 |
| [01-harness-architecture.md](01-harness-architecture.md) | **控制论与经济学**：Why/How 双环、2×2 矩阵、模型分档调度与权威顺序 | 理解架构、裁决冲突、规划成本 |
| [02-context-and-repo-design.md](02-context-and-repo-design.md) | **环境与文档治理**：ACI/可查询 CLI、根文档边界、命名与滚动归档 | 改造仓库可驾驭性与防文档膨胀 |
| [03-execution-and-verification.md](03-execution-and-verification.md) | **执行与独立验收**：微循环、Reflexion 自省、防自产自销、安全底线 | 日常开发、多 Agent 协作与验收 |
| [04-delivery-and-anti-drift.md](04-delivery-and-anti-drift.md) | **交付、防偏离与遥测**：L/M/H、G0~G7、棘轮豁免、传感器遥测与 GC | M/H 级交付、防偏离与熵减治理 |
| [05-agent-evolution-and-playbook.md](05-agent-evolution-and-playbook.md) | **Agent 自我迭代体系**：Reflexion/ACE/DGM 三尺度演进、触发与升级链 | 构建跨会话自我改进的经验飞轮 |
| [90-reference-and-templates.md](90-reference-and-templates.md) | **模板与文献对照**：A1~A6 模板、版本迁移映射与论文/工程一手来源 | 复制模板、升级迁移与文献溯源 |
| [2026-11-13-initial-research-notes.md](2026-11-13-initial-research-notes.md) | **v1.0 初始调研归档**：早期调研底稿（只读历史快照） | 仅历史审计溯源，日常默认不读 |
| [scripts/spec-check.mjs](scripts/spec-check.mjs) | **全仓门禁脚本**（配 [反例测试](scripts/spec-check.test.mjs)） | 提交前与 CI 自动运行 |
| [scripts/playbook-curate.mjs](scripts/playbook-curate.mjs) | **ACE Playbook 策展引擎**（配 [单元测试](scripts/playbook-curate.test.mjs)） | 确定性增量合并、查询与自动退役 |
