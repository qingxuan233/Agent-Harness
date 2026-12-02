# 03 · Agent 执行微循环、Reflexion 自省与独立验证

> 版本：v3.3 ｜ 更新：2026-12-02 ｜ 上级索引：[README.md](README.md) ｜ 架构总纲：[01-harness-architecture.md](01-harness-architecture.md)
> 阅读收益（人）：掌握长周期 Agent 防半成品烂尾、多 Agent 何时合/分边界、以及破除 `pass@1` 与覆盖率幻觉的独立验收方法。
> 理论基座：[Anthropic 长周期 Harness](docs/90-archive/engineering/2025-anthropic-agent-harnesses-and-context.md)、[Cognition Multi-Agents](docs/90-archive/engineering/2025-06-cognition-dont-build-multi-agents.md)、[Anthropic Multi-Agent Research](docs/90-archive/engineering/2025-06-anthropic-multi-agent-research.md)、[τ-bench](docs/90-archive/papers/2024-arxiv-2406-12045-tau-bench.md)、[Stripe Minions](docs/90-archive/engineering/2026-02-stripe-minions.md)。

---

## 1. 长周期任务的核心难题与三段微循环

Anthropic 在长周期 Agent 实验中观察到两类高频失效：**一是一次性贪多（One-shotting）**导致上下文耗尽留下半成品；**二是半途误判完工**，新会话看到已有代码便草率宣布完成。解决之道是**强制切分为「单切片、干净态」微循环**：

### 1.1 启动校准（Get Bearings，每次会话固定动作）

1. 读取 `AGENTS.md` 并核对末尾 `<!-- END-OF-PROTOCOL -->` 哨兵；
2. 只读摸底：`pwd`、`git status --short`、`git log -n 5 --oneline`；
3. 读取当前进度文件 / 交接笔记 / `feature_list.json`，锁定唯一最高优先级未完成切片；
4. 运行基线门禁或烟雾测试：**若发现基线本身已破损，先修基线再开新功能**（绝不在坏地基上继续盖楼）。

### 1.2 规划外置与单步增量（Plan & Slice）

依据 [Plan-and-Act (ICML 2025)](https://arxiv.org/abs/2503.09572)，将高层规划（Planner）与底层动作（Executor）显式分离能显著提升长程准确率：
- **规划外置**：≥3 步任务必须外置 Todo 清单；M/H 级功能先走 `Spec (只写 WHAT/WHY，禁写 HOW) → Plan → Tasks (标 [P] 可并行) → Implement`。
- **歧义显式化**：遇到规格未覆盖边界，标记 `[NEEDS CLARIFICATION]` 并按 §4.2 提问，禁止静默替用户做业务假设。
- **小切片预算**：单切片改动量建议 PR ≤400 行，连续探索执行控制在 3~10 步（上限 20 步）。

### 1.3 收尾干净态（Leave Clean State）

1. 按模型/风险档跑通对应独立门禁（§4）；
2. 同步联动矩阵：更新索引、`CHANGELOG.md` `[Unreleased]`、交接笔记与 Playbook Delta；
3. 检查 `git status --short` 确认无遗漏 untracked 文件或临时垃圾后提交。

---

## 2. Reflexion 试验内环（把盲目重试变成诊断）

[Reflexion (arXiv:2303.11366)](https://arxiv.org/abs/2303.11366) 将强化学习信号转化为语言反思：**Actor（执行）→ Evaluator（外部测试打分）→ Self-Reflection（诊断存入情景记忆）**。在工程实践中，必须加设**有界重试闸**以防死循环：

```text
# 反例（盲目重试：原样重跑或乱改一通）
Attempt 1 failed (503) -> 重跑一次看看是不是网络抖动 -> Attempt 2 failed (503) -> 改错误码硬返回 200...

# 正例（Reflexion 3 行诊断反思，保留最近 ≤3 条缓冲）
[反思 1/2] 失效点：假设下游超时抛出 TimeoutError，实测捕获到的是 SocketTimeoutException 未进 202 分支。
           排除根因：网关配置正确，并非连接拒绝。
           下一轮单变量修正：在异常拦截器补充 SocketTimeoutException 并仅重跑 timeout 契约测试。
```

**逃逸闸与昂贵 CI 上限**：同一类根因连续 **2 次** 反思修正仍失败，立即停止内环并升级人类；借鉴 [Stripe Minions](docs/90-archive/engineering/2026-02-stripe-minions.md) 经验，本地 <5 秒快检全修完后才触发完整 CI，且单次任务完整 CI 最多允许 **2 轮**（防边际收益递减下的算力空转）。

---

## 3. 定位、权限边界与多 Agent 协作

### 3.1 先搜后读

严禁对源码树做全量递归遍历；先用 `glob`/`grep` 按关键词与标题定位，再按行段精读目标代码（>300 行文件先 grep 标题再分段）；跳过依赖目录、构建产物、二进制、`temp/` 与只读归档区。

### 3.2 三级操作边界

| 权限级别 | 典型范围 | 执行规则 |
|---|---|---|
| **可直接执行** | 读文件、搜索、只读 git 查询、运行本地测试/Linter/门禁脚本 | 正常执行 |
| **须本轮明确授权** | 安装依赖、写库/迁移、修改 CI 与 Git 钩子、对外网络请求、删/改外部引用文件、`git push` | 说明影响面与回滚路径，获批再动 |
| **始终禁止** | 泄露凭据、篡改或绕过门禁/断言（`--no-verify` 或 `core.hooksPath` 绕过）、删改 git 历史、直接改写归档区只读内容、替用户做不可逆决定 | 拒绝并上报 |

### 3.3 多 Agent 协作与并发写防护（何时合 vs 何时分）

- **单线程默认与写克制原则**（依据 [Cognition 实证](docs/90-archive/engineering/2025-06-cognition-dont-build-multi-agents.md)）：动作携带隐含决策；凡存在隐含设计耦合的实现任务**优先单线程线性执行**，严禁为追求表面并行而拆分并行写 Agent。
- **可并行边界与文件直出**（依据 [Anthropic 研究](docs/90-archive/engineering/2025-06-anthropic-multi-agent-research.md)）：仅在**只读广泛调研、独立盲审，或文件/接口 `write_scopes` 完全正交互斥**时派出并行子 Agent；长报告/代码产物由子 Agent **直接写入外部文件并只回传路径引用 + ≤2k token 结构化摘要**，避免「传话游戏」失真（注意多 Agent 约耗 15× Token）。
- **并发冲突处置**：遇文件版本冲突时，必须「重读最新版本 → 在最新内容上重做局部修改 → 重试」，严禁旧版本整文件覆盖。

---

## 4. 独立行为验收与安全底线

### 4.1 破除「自测幻觉」「覆盖率幻觉」与「pass@1 幻觉」

1. **避免自产自销**：如果同一个 Agent 既写实现又写测试，相同的需求误解会同时进入双方。关键业务与接口必须依赖**独立契约源**——人类或上游提供的 OpenAPI/AsyncAPI、不可变 `feature_list.json`、Approved Fixtures 或外部端到端验收环境；Agent 只允许把通过项标记为 `passes: true`，严禁删改判据。
2. **覆盖率不等于有效性**：Birgitta Böckeler（2026-05）实测显示，某个 `mappers.ts` 文件在端到端测试下达到 **100% 语句覆盖率**，但运行 Stryker **变异测试** 后竟有 **13 个变异体幸存**——代码虽然被执行过，断言却从未校验其返回值！因此关键业务逻辑必须配「修复前必失败」的反例单测与增量变异测试。
3. **稳定性度量 `pass^k` 与硬性策略下沉**（依据 [τ-bench](docs/90-archive/papers/2024-arxiv-2406-12045-tau-bench.md)）：对关键工作流不能只看 `pass@1`，须评估连续 $k$ 次全部成功的 **`pass^k`** 稳定性（`gpt-4o` 在 `pass^1 >60%` 时 `pass^8` 跌至 `<25%`）；硬性业务限制（如「只能修改一次」）必须编入工具 Schema 或状态机校验，不能只写进提示词。
4. **三态退出码与实跑纪律**：门禁严格输出 `0 = VERIFIED`、`1 = FAILED`、`3 = SKIPPED`；严禁沿用文档里「以前跑过」的输出充数。

### 4.2 汇报、停止条件与不可逆安全

- **五段汇报**：① 结论一句话；② 证据清单（命令/退出码/`文件:行号`）；③ 事实分级（已核验 / 推断 / 未知，禁用「可能/大概/应该/看起来」收尾）；④ 未完成与验证步骤；⑤ 下一步建议。
- **六项停止条件**：权威冲突 / 须越权 / 证据不足 / 预算耗尽 / 同类连败 2 次 / 发现自己在弱化校验 → 立即停下并给出 **2~3 个带权衡选项（含推荐项）**。
- **安全底线**：密钥只进 `.env` 或密钥管理器，若暴露**先轮换再清历史**；破坏性操作前过「不可逆点、已验可恢复备份、回滚命令、绝对目标核对、明确授权」五问自检；数据库迁移遵守 `expand → backfill → switch → contract` 且修复脚本幂等。
