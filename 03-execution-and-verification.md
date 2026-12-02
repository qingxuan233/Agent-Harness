# 03 · Agent 执行微循环、Reflexion 自省与独立验证

> 版本：v3.0 ｜ 更新：2026-12-02 ｜ 上级索引：[README.md](README.md) ｜ 架构总纲：[01-harness-architecture.md](01-harness-architecture.md)
> 理论基座：[Anthropic 长周期 Harness](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)、[Plan-and-Act (ICML 2025, arXiv:2503.09572)](https://arxiv.org/abs/2503.09572)、[Reflexion (arXiv:2303.11366)](https://arxiv.org/abs/2303.11366)、[12-Factor Agents](https://github.com/humanlayer/12-factor-agents)。

---

## 1. 长周期与单任务三段微循环

1. **启动校准（Get Bearings）**：读 `AGENTS.md`（核对截断哨兵）→ 查 `pwd`、`git status --short`、`git log -n 5 --oneline` → 读活跃进度/交接笔记 → 跑基线检查；若基线已破损，**先修基线再开新切片**。
2. **规划与单步增量（Plan & Slice）**：
   - ≥3 步任务必须外置 Todo 或任务计划；M/H 级功能先走 `Spec (WHAT/WHY) → Plan → Tasks (标 [P] 可并行) → Implement`（Plan-and-Act 高层规划与底层执行分离）。
   - 规格歧义处显式标 `[NEEDS CLARIFICATION]` 并按 §4 提问，禁止静默假设。
   - 单切片预算：PR ≤400 行，连续执行控制在 3~10 步（上限 20 步）。
3. **收尾干净态（Leave Clean State）**：执行对应验证门禁 → 同步联动矩阵（索引、`CHANGELOG.md` `[Unreleased]`、交接笔记与新坑）→ `git status` 确认无遗留临时文件后交付。

---

## 2. Reflexion 试验内环（有界自省与失败逃逸）

借鉴 [Reflexion (arXiv:2303.11366)](https://arxiv.org/abs/2303.11366) 的 **Actor → Evaluator → Self-Reflection** 口头强化循环，把盲目重试转化为结构化诊断：

1. **执行与客观评估**：Actor 修改后立即触发外部 Evaluator（测试、Linter、契约 Mock 等确定性信号）。
2. **结构化反思（仅在失败时）**：禁止原样重跑同一命令；必须先写下 3 行以内诊断反思——`失效点（假设 vs 实测） / 排除的根因 / 下一轮单变量修正`，存入当前会话反思缓冲区（最多保留最近 3 条）。
3. **严格重试上限**：同一类根因连续 **2 次** 反思修正仍失败，立即终止内环并升级人类（防无意义消耗上下文与 Token）。

---

## 3. 定位、操作边界与多 Agent 协作

### 3.1 先搜后读与三级权限边界

- 禁全仓递归扫描；先 `glob`/`grep` 定位，再读取目标片段；跳过构建产物、依赖目录、`temp/` 与只读归档区。

| 权限级别 | 典型范围 | 执行规则 |
|---|---|---|
| **可直接执行** | 读文件、搜索、只读 git 查询、运行测试/Linter/门禁脚本 | 正常执行 |
| **须本轮明确授权** | 装依赖、写库/迁移、改 CI 与钩子、对外请求、删/改外部引用文件、`git push` | 说明影响面与回滚路径，获批再动 |
| **始终禁止** | 泄露凭据、篡改或绕过门禁/测试（`--no-verify` 或 `core.hooksPath` 绕过）、删改 git 历史、直接修改归档区只读内容、替用户做不可逆决策 | 拒绝并上报 |

### 3.2 多 Agent 协作与写范围互斥

- 并行子 Agent 的 `write_scopes` 必须严格互斥；共享文件由 Lead 串行终审。
- 探索型子 Agent 仅回传 ≤2k token 结构化摘要与 `文件:行号`；Lead 对关键结论必须抽查原文，不轻信转述。
- 并发写遇版本过期冲突时，必须「重读最新版本 → 基于最新内容重做局部修改 → 重试」，严禁旧内容整文件覆盖。

---

## 4. 独立行为验收与安全底线

### 4.1 独立验收与测试有效性

- **防自产自销**：核心业务与接口契约（OpenAPI/AsyncAPI、不可变 `feature_list.json`、Approved Fixtures）由实现 Agent 之外的独立来源提供；只允许把通过的条目更新为 `passes: true`，严禁删改判据。
- **测试有效性防线**：高覆盖率不代表有效断言（Böckeler, 2026）；关键业务逻辑建议辅以**增量变异测试**（Mutation Testing），每个缺陷修复必须伴随「修复前必失败」的反例测试。
- **三态退出码与 DoD**：严格遵守 `0 = VERIFIED`、`1 = FAILED`、`3 = SKIPPED`；任何验收必须在本轮实跑，不得沿用文档历史输出。

### 4.2 汇报、停止条件与不可逆安全

- **五段汇报**：结论一句话 + 证据清单（命令/退出码/`文件:行号`）+ 事实分级（已核验/推断/未知，禁用模糊收尾词）+ 未完成与验证步骤 + 下一步建议。
- **六项停止条件**：权威冲突 / 须越权 / 证据不足 / 预算耗尽 / 同类连败 2 次 / 发现自己在弱化校验 → 停下并给出 **2~3 个带权衡选项（含推荐项）**。
- **安全底线**：密钥只进 `.env`/密钥管理器，若暴露先轮换再清理历史；破坏性操作执行前完成「不可逆点、已验证可恢复备份、可执行回滚命令、绝对目标核对、明确授权」五问自检；数据库结构变更遵循 `expand → backfill → switch → contract` 且修复脚本幂等。
