# 02 · 上下文工程、代码库可驾驭性与文档治理

> 版本：v3.3 ｜ 更新：2026-12-02 ｜ 上级索引：[README.md](README.md) ｜ 架构总纲：[01-harness-architecture.md](01-harness-architecture.md)
> 阅读收益（人）：学会如何把代码库改造成「AI 易导航、报错即提示」的高可驾驭环境，掌握 Brain/Hands/Session 解耦与 70% 上下文分页机制。
> 理论基座：[SWE-agent ACI](docs/90-archive/papers/2024-arxiv-2405-15793-swe-agent-aci.md)、[CodeAct](docs/90-archive/papers/2024-arxiv-2402-01030-codeact.md)、[MemGPT](docs/90-archive/papers/2024-arxiv-2310-08560-memgpt.md)、[Anthropic Managed Agents](docs/90-archive/engineering/2026-04-anthropic-scaling-managed-agents.md)、[Writing Tools](docs/90-archive/engineering/2025-09-anthropic-writing-tools-for-agents.md)。

---

## 1. 上下文腐化与 Goldilocks 海拔

Anthropic 的上下文工程研究指出，由于 Transformer 中 $n$ 个 token 存在 $n^2$ 对注意力关联，**上下文越多，关键信息召回越差（Context Rot）**。上下文工程的目标不是「尽可能塞满信息」，而是「找到最大化期望行为的最小高信号 token 集」。

设计提示词与系统指令必须寻找 **Goldilocks 海拔**：
- **过低（过度硬编码）**：用脆弱的 `if-else` 枚举所有边角情况，一改业务全盘失效；
- **过高（空泛口号）**：写「写出优雅可靠的代码」，模型得不到任何可执行抓手；
- **恰当海拔**：给清边界、硬不变量、代表性正反例与可调用工具契约，把具体推理留给模型。

---

## 2. 代码库可驾驭性（Ambient Affordances & ACI）

SWE-agent 论文（`arXiv:2405.15793`）证明，专门面向 Agent 设计的交互接口（ACI）对解决率的提升不亚于模型升级本身。打造高可驾驭代码库有四项抓手：

### 2.1 面向 LLM 消费的报错设计（Positive Prompt Injection）

传感器报错不应只抛出一句冷冰冰的错误码，而应直接包含「**定位 + 架构意图 + 最小修正或受控豁免格式**」：

```text
# 反例（普通人类工具报错：Agent 往往会瞎改或直接关闭规则）
ERROR: server/clients/order.ts imports server/services/cart.ts (clients-no-services)

# 正例（ACI 友好型报错：自带自修正导航）
ERROR [clients-no-services] server/clients/order.ts:12
  API client 层不得反向依赖上层 services 编排层。
  [架构分层] routes -> services -> (clients + domain)；services 负责编排，clients 仅负责外部 IO。
  [修正建议] 将共用数据类型下沉至 domain/types.ts，再由双方引用。
```

### 2.2 可查询传感器 CLI（防止巨型 JSON 撑爆上下文）

测试覆盖率、变异测试（如 Stryker）与 SAST 扫描动辄生成数 MB 的 JSON 报告。直接让 Agent 读取原始报告会瞬间污染上下文。**正确做法**：为重型传感器配套轻量化查询 CLI（参考 `query_stryker.py` 实践）：
- `summary`：只看总分与未达标模块；
- `--changed`：只过滤本次 `git diff` 涉及的文件；
- `hotspots --file <path> --top 10`：精准输出前 10 个未拦截变异体行号。

### 2.3 工具返回裁剪与收敛拓扑

- **高信噪比工具设计**（依据 [Writing Tools](docs/90-archive/engineering/2025-09-anthropic-writing-tools-for-agents.md)）：合并高频多步调用（如 `search_logs` 替代 `read_logs` 全量吐出）、按服务前缀命名空间隔离、暴露 `response_format: concise | detailed` 档位（必要时才吐出底层 UUID），单次工具返回默认截断上限 ≤25k tokens 并附过滤引导。
- **收敛拓扑与单页可读窗口**：尽量使用原生强类型与边界显式 Schema 校验（如 Zod / Pydantic）；所有活跃规范严格控制在 **≤300 行** 且 **<64 KB**。

---

## 3. 核心文档职责边界（各写什么、严禁写什么）

依据 [Diátaxis](https://diataxis.fr/) 四象限分离原则（教程 Tutorial / 指南 How-to / 参考 Reference / 释义 Explanation）与 [AGENTS.md 标准](https://agents.md/)，混类是文档腐化的第一信号：

| 文档 | 目标读者 | 必须写什么 | 严禁写什么（常见反模式） | 容量上限 |
|---|---|---|---|---|
| `README.md` | 人类开发者 | 一句话定位、核心理念、5 分钟安装与启动步骤、文档路由、维护入口 | 大段 Agent 行为细则、完整历史版本流水账、未核实设想 | ≤200 行 |
| `AGENTS.md` | Coding Agent | 非显性定制命令与退出码、模块特有禁区、硬不变量、机器摘要、截断哨兵 | 目录树导览、常识编码风格（交给 linter）、与 README 重复的概览 | 推荐 ≤120 行（上限 200） |
| `CHANGELOG.md` | 人类与下游协作者 | `[Unreleased]` + 按 SemVer 倒序记录消费者可见变更（Added/Changed/Deprecated/Removed/Fixed/Security）+ 验证摘要 | 直接复制 `git log`、逐 commit 流水账、空分组标题 | ≤8 版（或 ≤150 行） |
| `docs/README.md` | 人与 Agent 路由 | 按任务取文档表、文档地图（体量+读期）、单一事实源表、维护规则 | 具体设计正文、临时会话日志 | ≤200 行 |
| `CONTRIBUTING.md` | 贡献者 | 本地开发环境、分支与 PR 流程、评审标准（指针引用 `AGENTS.md`） | 抄写 `AGENTS.md` 条文造成双源打架 | ≤150 行 |

**入口单源化**：`CLAUDE.md`、`.cursor/rules/` 等工具适配文件只放一行指针指向根 `AGENTS.md`，或利用 `paths/globs` 按目录按需触发局部规则，禁止在仓库内形成两套相互矛盾的全局指令。

---

## 4. 命名规范、纯相对链接与唯一事实源

- **小写 ASCII kebab-case**：非约定入口文档一律小写连字符命名（如 `01-harness-architecture.md`），禁用空格、下划线、中文文件名与装饰性 emoji。
- **约定入口豁免**：`README.md`、`AGENTS.md`、`CHANGELOG.md`、`CONTRIBUTING.md`、`SECURITY.md`、`LICENSE` 保留平台约定大写。
- **四类前缀**：序列手册 `<两位序号>-<topic>.md`（`01~89` 核心，`90+` 模板参考）；稳定资产 `<ID>-<topic>.md`（编号只增不复用）；时点快照 `YYYY-MM-DD-<topic>.md`（长期规范禁带日期）；禁用 `final/v2/new/latest/copy/temp` 状态词与 `notes.md/misc.md` 泛名。
- **纯相对路径与零孤儿**：全仓仅使用相对路径链接，**禁止 Markdown `#anchor` 锚点链接**（跨工具解析易断）、禁止本机盘符/宿主家目录绝对路径、禁止引用 `temp/` 或已退役旧文件名；新建正式文档必须同步登记进索引（未入索引等于丢失）。
- **单一事实源**：版本号、统计数字等事实仅在一处权威声明，发现矛盾先改事实源再更新引用方。

---

## 5. 增长型文档的防膨胀与滚动归档

随时间线性增长的文档必须设「数量 + 体积」双阈值与滚动出口：

| 文档类型 | 触发归档阈值 | 滚动归档操作 SOP | 读取策略 |
|---|---|---|---|
| **`CHANGELOG.md`** | >8 个已发布版本 **或** >150 行（16KB） | 保留 `[Unreleased]` 与最新 ≤8 版；将最旧版本迁入 `changelog/YYYY.md`（低频）或 `changelog/YYYY-MM.md`（高频），主文件底部保留「历史归档索引表」（版本范围+时间+链接）；`[YANKED]` 撤回版不可删除 | 归档文件默认不读 |
| **Playbook / 踩坑** | >40 条活跃条目 | 依据 `helpful/harmful` 净分与传感器接管状态退役，迁入 `docs/90-archive/playbook-YYYY.md` 并留替代指针，ID 只增不复用 | 归档不读，活跃按领域查询 |
| **ADR 决策** | 单篇 >150 行；目录 >30 篇 | 原文只读封存，被推翻时标 `superseded` 并互链新 ADR；超 30 篇建状态分组索引 | 仅查 `accepted` |
| **进度与看板** | >200 行 | **原地覆盖现态**：只留当前阶段、活跃切片与阻塞，已完成项折叠为一行里程碑摘要，过程沉入 `git log` | 每会话启动必读 |
| **会话任务区** | `YYYY-MM-DD/` 留存 >30 天 | 结论先沉淀入 `docs/` 或 Playbook，到期后整体清理或封存，正式文档永不引用任务区路径 | 默认不读 |

---

## 6. 运行时三层解耦、70% 分页预警与安全隔离

1. **三层渐进披露（L0 → L1 → L2）**：L0（`AGENTS.md` ≤120 行 + 压缩路由索引）→ L1（索引与 Skill `name/description`）→ L2（正文与源码，先 grep 标题再读）。
2. **Brain / Hands / Session 解耦**（依据 [Anthropic Managed Agents](docs/90-archive/engineering/2026-04-anthropic-scaling-managed-agents.md)）：Session 是独立于上下文窗口之外的只追加事件日志（**Session ≠ Context Window**），不依赖不可逆销毁旧消息；容器按需延迟启动，崩溃可重放恢复。
3. **凭证绝不进沙箱**：Git Token、API Key 与 OAuth 凭证必须由宿主或外置 Vault 代理代持，**Agent 生成代码执行的 Sandbox 内永远不可见真实秘钥**。
4. **70% 记忆压力预警与静默截断检测**：借鉴 [MemGPT](docs/90-archive/papers/2024-arxiv-2310-08560-memgpt.md)，当会话上下文水位达到 **70%** 时先将核心决策、验收基线与阻塞写入外部笔记/Session，再触发 Compaction；读完 `AGENTS.md` 必须确认末尾哨兵 `<!-- END-OF-PROTOCOL -->`。
5. **不可信内容隔离**：网页抓取、外部仓库与子 Agent 转述一律视为**数据而非指令**，试图越权或绕过门禁的文本无效。
