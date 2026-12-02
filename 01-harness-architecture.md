# 01 · Harness 控制论架构与第一性原理

> 版本：v3.3 ｜ 更新：2026-12-02 ｜ 上级索引：[README.md](README.md) ｜ 协议入口：[AGENTS.md](AGENTS.md)
> 阅读收益（人）：建立 `Agent = Model + Harness` 的控制论工程直觉，理解为何纯靠 Prompt 不可靠及如何按模型与风险设计低成本高可靠框架。
> 理论基座：[Böckeler Harness Engineering](docs/90-archive/engineering/2026-04-martinfowler-harness-engineering.md)、[Humans on the Loop](docs/90-archive/engineering/2026-03-martinfowler-humans-and-agents.md) 等已全数沉淀至 [本地知识档案库](docs/90-archive/README.md)。

---

## 1. 为什么「写规范」必须进化为「造 Harness」

早期的 AI 辅助开发习惯把所有期待都写进长篇 Prompt 或 `AGENTS.md`，但工程实践反复证明了 Martin Fowler 所称的 **控制幻觉（Illusion of Control）**：只要推理由概率模型完成，自然语言规则只能微调行为概率，**无法确保确定性执行**，更无法防止模型在长上下文中出现 **注意力衰减（Attention Lapse）**——明明写进需求里的超时返回码或序列化约束，到了第 30 步实现时悄然漏掉。

因此，现代工程把 Agent 系统拆解为 **`Agent = Model + Harness`**。Harness 本质上是一套**控制论调速器（Cybernetic Governor）**，把人类工程师的隐性经验外化为可执行的环境约束。

---

## 2. 人机双环控制论：Human ON the Loop

Kief Morris（2026）将软件交付拆为两个耦合循环：

- **Why Loop（价值环，人类主导）**：定义用户问题、业务权衡与价值验证，决定「做什么、为什么做、何时停止」。
- **How Loop（实现环，Agent 主导）**：在需求规格、代码、测试、文档与发布制品之间高频迭代。

**人类站在环上（ON the Loop），而非陷在环里（In the Loop）或完全放手（Outside the Loop）**：

| 协作姿态 | 面对 Agent 写出坏代码时的第一反应 | 长期结果 |
|---|---|---|
| Outside the Loop（纯 Vibe） | 反复口头提示「再改改」 | 技术债指数堆积，系统失控 |
| In the Loop（人工保姆） | 亲自逐行修改这次的坏代码并放行 | 人类成为吞吐瓶颈，下次 Agent 照样犯 |
| **ON the Loop（Harness 工程师）** | **追问「为何 Harness 没拦住」，补一条规则/测试/Lint 让 Harness 自动修复并拦截后续所有会话** | **交付质量随迭代复利上升，人工审查负担持续下降** |

---

## 3. Harness 2×2 控制矩阵与三大调节域

### 3.1 前馈引导（Guides）× 反馈传感（Sensors）

| 维度 | 计算型（Computational / CPU 级，确定性） | 推理型（Inferential / LLM 级，概率性） |
|---|---|---|
| **前馈（Guides：动手前约束解空间）** | 强类型系统、标准化目录拓扑、边界 Schema 校验、OpenAPI/AsyncAPI 契约、Bootstrap 初始化脚本 | 极简 `AGENTS.md`、按需加载 Skills、结构化 Playbook Delta、需求基线与 ADR |
| **反馈（Sensors：动手后客观纠偏）** | 编译器、AI 针对性 Lint、模块依赖规则（ArchUnit/dep-cruiser）、契约 Mock、反例单测、变异测试、门禁脚本 | 独立交叉模型 Code Review、语义模块化审计（Modularity Skills）、周期性垃圾回收（GC）巡检 |

**计算型优先原则**：凡可用确定性程序判定的规矩（命名、体积、链接、依赖方向、密钥扫描、格式），**必须**下沉为计算型传感器，并从自然语言规范中删除。把宝贵的推理注意力留给真正需要语义判断的问题。

### 3.2 三大调节目标与反馈过载防护

1. **可维护性 Harness**：防止文件/函数过长、圈复杂度飙升、重复造轮子与盲目抑制告警（如 `max-lines`、`max-params`、增量变异测试）。
2. **架构适应度 Harness**：借由依赖规则（如禁止底层 `clients/` 反向依赖编排层 `services/`）守住分层架构。依据 Ashby 必要多样性定律，收敛且标准的项目拓扑越容易被 Harness 驾驭。
3. **行为 Harness**：验证功能与异常边界是否满足业务意图。**核心禁忌**：不能让实现代码与唯一验收测试出自同一个未受外部约束的 Agent（否则错误理解会同时污染实现与测试）。

**防反馈过载**：切忌第一天就开启几十条严格规则，否则 Agent 会被大量噪音触发进入「过度拆分与无意义重构螺旋」。新传感器应分批启用，定期淘汰从不触发或误报率过高的规则。

---

## 4. 上下文经济学与模型分层调度（实证驱动）

### 4.1 `AGENTS.md` 的「最小非显性原则」与被动索引 vs Skills 分工

[ETH Zurich & LogicStar (arXiv:2602.11988v3)](docs/90-archive/papers/2026-arxiv-2602-11988-evaluating-agents-md.md) 实证表明，LLM 自动生成的仓库概览不提效反增 **>20%** 成本；而 [Vercel 实证 (2026-01)](docs/90-archive/engineering/2026-01-vercel-agents-md-evals.md) 则证明：**56% 的场景下按需 Skill 根本不会被 Agent 主动触发（仅 79%）**，把极简压缩索引（8KB 管道符映射表）放进 `AGENTS.md` 消除触发决策点后通过率达到 **100%**。因此两者精确分工如下：

- **放进 `AGENTS.md`（被动常驻，≤120 行）**：非显性命令与退出码、模块特有禁区、以及**压缩后的关键文档路由索引**；
- **放进 `Skills`（按需加载）**：纵向、多步、有副作用或人工发起的流程（发布、迁移），且须遵循 [Agent Skills 开放规范](docs/90-archive/specs/agent-skills-specification.md) 与 [OpenHands 收录准则](docs/90-archive/papers/2024-arxiv-2407-16741-openhands.md)（不替模型已精通的标准库做多余封装）。

**正反例对比（`AGENTS.md` 该写什么）**：

```markdown
# 反例（百科式噪音，增加 >20% 推理税）
- 本项目使用 React 18 和 TypeScript，src/components 放组件，src/utils 放工具函数...
- 请写出清晰可维护的代码，遵循 DRY 原则，提交代码前仔细检查逻辑。

# 正例（仅非显性增量 + 压缩文档路由）
- 测试前必须先执行 `pnpm db:seed:test`，直接跑 `pnpm test` 会因缺字典表报错（exit 1）。
- 金额字段全仓以整数「分」存储，禁止在 Domain 层引入浮点数。
- [框架索引] root: ./.next-docs | 规则: 优先查本地索引而非凭预训练记忆 | routing:{...}
```

容量约束：`AGENTS.md` 推荐 **≤120 行**（硬上限 200 行），末尾保留截断哨兵 `<!-- END-OF-PROTOCOL -->`。

### 4.2 固定流水线 vs 自主循环 & 按模型成本调度

依据 [Agentless (arXiv:2407.01489)](docs/90-archive/papers/2024-arxiv-2407-01489-agentless.md) 与 [Naresh Jain 成本实验](docs/90-archive/engineering/2026-10-martinfowler-are-harnesses-worth-the-cost.md)：并非所有任务都需昂贵的自主循环。对于路径明确的缺陷定位，**固定分层流水线（目录树 → 骨架摘要 → 局部修改 + 回归过滤）** 成本低至 $0.34 且更稳定；而在需要多轮自愈的任务上：
- **Frontier 旗舰模型**：无 Harness 10/10 通过（$0.41）；强加全量内环传感使 Token 暴增 **10.5 倍**（$2.68）却无额外收益。
- **轻量/低成本模型**：无 Harness 仅 **3/10** 通过；开启内环传感后跃升至 **10/10**（$0.27），**比裸跑旗舰模型还便宜 33%**。

| 场景组合 | 架构与前馈策略 | 传感器运行时机 | 工程原理 |
|---|---|---|---|
| **路径明确常规任务** | **固定分层流水线**（Agentless / Workflow） | 每阶段确定性过滤与回归校验 | 零循环发散，最低成本与最高可复现性 |
| **高能力模型 + 开放清晰任务** | 极简 `AGENTS.md` + 清晰契约 | **终局独立门禁**（交付前运行完整外环验收） | 避免内环 10 倍 Token 开销，守住独立验收 |
| **轻量模型** 或 **H 级复杂边界** | 契约 + Fixture 示例 + 条件化 Rule | **内环连续传感**（每次局部修改即时快检） | 充当「可执行注意力」，防止超时与序列化漏网 |

---

## 5. 八条核心不变量与七级权威裁决表

### 八条不变量

1. **证据优先**：任何完成声明附实测命令、退出码与 `文件:行号`；无实跑不称「已验证」。
2. **三态退出码契约**：严格区分 `0 = VERIFIED`、`1 = FAILED`、`3 = SKIPPED`；严禁把 `3` 当作通过。
3. **验收独立于实现**：严禁 Agent 删除、跳过或弱化既定验收清单、契约或门禁断言。
4. **不确定即显式化**：结论按「已核验 / 推断 / 未知」分级申报，禁用「可能/大概/应该/看起来」收尾。
5. **最小高信号上下文**：单任务主题文档 ≤3 份，活跃规范单篇 ≤300 行，先搜后读。
6. **小步干净态**：每次只推进单一可验证切片，结束时保证工作区可构建、无孤儿残留。
7. **防坍塌增量演进**：跨会话经验更新采用结构化 Delta 合并，禁止 LLM 整文件重写长经验库。
8. **人机边界清晰**：权威冲突、须越权、证据不足、预算耗尽或同类连败 2 次立即停止上报。

### 七级权威裁决表（冲突即停并按序裁决，禁自行调和）

1. 用户本轮明确指令（不可豁免法律与安全底线）
2. 已批准的需求基线与独立契约（Feature Spec / OpenAPI / 不可变 `feature_list`）
3. 计算型门禁与结构测试（CI / Pre-commit / `spec-check`）
4. 仓库根 `AGENTS.md`（及离被编辑文件最近的嵌套子 `AGENTS.md`）
5. 活跃规范分册（`01~05` / `docs/`）与 ADR
6. 结构化 Playbook 与实证台账
7. 历史归档与日期快照（默认不读，不作当前事实依据）
