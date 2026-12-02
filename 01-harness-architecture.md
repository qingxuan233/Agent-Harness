# 01 · Harness 控制论架构与双环模型

> 版本：v3.0 ｜ 更新：2026-12-02 ｜ 上级索引：[README.md](README.md) ｜ 协议入口：[AGENTS.md](AGENTS.md)
> 理论基座：[Böckeler Harness Engineering](https://martinfowler.com/articles/harness-engineering.html)、[Humans on the Loop](https://martinfowler.com/articles/exploring-gen-ai/humans-and-agents.html)、[Maintainability Sensors](https://martinfowler.com/articles/sensors-for-coding-agents.html)、[Cost Economics](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html)、[arXiv:2602.11988](https://arxiv.org/abs/2602.11988)。

---

## 1. 人机双环控制论（Why Loop vs How Loop）

软件工程存在两个耦合反馈环（Kief Morris, 2026）：

- **Why Loop（价值环，人类主导）**：把业务意图转化为真实用户结果，决定「做什么、为什么做、是否值得继续」。
- **How Loop（实现环，Agent 主导）**：在架构、测试、文档与代码等中间制品上迭代，实现目标结果。

**人类站在环上（Human ON the Loop）**：既不退化为完全不管的盲目 Vibe Coding（Outside the Loop），也不成为逐行人工审批的吞吐瓶颈（In the Loop）。当 Agent 产出的制品不达标时，人类的第一动作不是只手工改这一次代码，而是**升级生产它的 Harness（前馈或传感）**，让同类偏差在后续循环中被系统性消除。

---

## 2. Harness 2×2 控制矩阵与三大调节域

### 2.1 前馈引导 × 反馈传感四象限

| 维度 | 计算型（Computational / CPU 级） | 推理型（Inferential / LLM 级） |
|---|---|---|
| **前馈（Guides）** | 强类型、框架拓扑、Schema 解析、OpenAPI/AsyncAPI 契约、Bootstrap 脚本 | `AGENTS.md`（非显性增量）、结构化 Playbook Delta、按需 Skills、ADR |
| **反馈（Sensors）** | 编译器、AI 针对性 Lint、依赖方向检查（ArchUnit/dep-cruiser）、变异测试、契约 Mock | 独立交叉模型 Review、语义模块化审计（Modularity Skills）、GC 巡检代理 |

**计算型优先原则**：凡可用确定性程序判定的规则，必须下沉为计算型传感器，并从自然语言规范中移除。自然语言仅承担推理与语义裁决任务。

### 2.2 三大调节目标与传感器部署时机

1. **可维护性 Harness**：防复杂度膨胀、死代码、重复实现与盲目跳过（含文件/函数行数、圈复杂度、参数上限、增量变异测试）。
2. **架构适应度 Harness**：守住分层依赖与模块边界（如 `routes -> services -> clients + domain`），并配合周期性语义模块化审查识别跨文件耦合热点。
3. **行为 Harness**：验证功能与异常恢复符合契约；**关键边界测试与验收标准必须独立于实现 Agent**，防「自产自销」盲区。

**防反馈过载**：禁止一次性开启海量未校准规则把 Agent 推入过度重构螺旋；新传感器应增量接入，并用历史触发率淘汰零收益噪音规则。

---

## 3. 上下文经济学与模型分层调度

### 3.1 `AGENTS.md` 的「最小非显性原则」

依据 [arXiv:2602.11988](https://arxiv.org/abs/2602.11988)：仓库概览类上下文对任务成功无显著帮助且增加 **>20%** 推理成本。因此 `AGENTS.md` 仅允许写入代码与 `README.md` 中无法直接获知的**非显性增量（Non-Obvious Deltas）**——定制命令及退出码、不可逆禁区、非标准约定；推荐 **≤120 行**，硬上限 **200 行**，末尾保留 `<!-- END-OF-PROTOCOL -->`。

### 3.2 按模型能力与风险分档调度传感器

依据 [Naresh Jain 成本实验](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html)：高能力 Frontier 模型全程套用重型内环会带来 **10.5 倍 Token 开销**，而轻量模型靠内环传感器作为「可执行注意力」可把成功率从 30% 提至 **100%**。

| 场景组合 | 前馈策略 | 传感器运行时机 | 核心目的 |
|---|---|---|---|
| **高能力模型 + L/M 级清晰任务** | 极简 `AGENTS.md` + 清晰契约 | **终局独立门禁**（交付前运行全量检查一次） | 保留独立验证，消除内环 10 倍成本浪费 |
| **成本优化模型** 或 **H 级边界复杂任务** | 契约 + Fixture 示例 + 专用 Skill | **内环连续传感**（每次增量修改即时跑快检与契约 Mock） | 用可执行注意力防止超时、序列化与边界失焦 |

---

## 4. 八条不可妥协的核心不变量

1. **证据优先**：任何完成声明附实测命令、退出码与 `文件:行号`；无实跑不称「已验证」。
2. **三态退出码契约**：严格区分 `0 = VERIFIED`、`1 = FAILED`、`3 = SKIPPED`；严禁将 `3` 视为通过。
3. **验收独立于实现**：禁止 Agent 删除、跳过或弱化既定验收测试、契约或校验脚本。
4. **不确定即显式化**：结论按「已核验 / 推断 / 未知」申报，禁用模糊收尾语。
5. **最小高信号上下文**：单任务主题文档 ≤3 份，活跃规范单篇 ≤300 行，先搜后读。
6. **小步干净态**：每次只推单一可验证切片，结束时保证工作区可构建、无孤儿残留。
7. **防坍塌演进**：跨会话经验迭代采用结构化增量 Delta 更新，禁止 LLM 整文件重写规范或台账（见 [05-agent-evolution-and-playbook.md](05-agent-evolution-and-playbook.md)）。
8. **人机边界清晰**：权威冲突、须越权、证据不足、预算耗尽或同类连败 2 次立即停止上报。

---

## 5. 权威优先级裁决表

冲突时严格按序裁决，禁止 Agent 自行调和矛盾（应立即停止并报告）：

1. **用户本轮明确指令**（不得豁免法律与安全底线）
2. **已批准需求基线与独立契约**（Feature Spec / OpenAPI / 不可变 `feature_list`）
3. **计算型门禁与结构测试**（CI / Pre-commit / `spec-check`）
4. **仓库根 `AGENTS.md`**（及离被编辑文件最近的嵌套子 `AGENTS.md`）
5. **活跃规范分册（`01~05` / `docs/`）与 ADR**
6. **结构化 Playbook 与实证台账**
7. **历史归档与日期快照**（默认不读，不作当前事实依据）
