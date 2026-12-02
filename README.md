# Agent-Harness · 全中文学术级 AI Agent 驾驭框架规范体系

> 版本：v3.5 ｜ 更新：2026-12-02 ｜ 智能体协议：[AGENTS.md](AGENTS.md) ｜ 变更日志：[CHANGELOG.md](CHANGELOG.md) ｜ 术语表：[06-glossary-and-terminology.md](06-glossary-and-terminology.md) ｜ 档案库：[docs/90-archive/README.md](docs/90-archive/README.md)

一套**双受众全中文工程规范体系**：既作为**中文开发者与架构师的深度学习参考手册**（全仓配备严谨学术中文译文、正反例对照与 [中英术语基准](06-glossary-and-terminology.md)），又作为 **AI 编程智能体的可执行工作底座**（极简协议、自动化门禁与防坍塌自我演进引擎）。

---

## 1. 双重视角定位与五大理论支柱

| 面向受众 | 核心目标 | 如何在本项目中达成 |
|---|---|---|
| **人类开发者 / 学习者** | 无需翻查晦涩英文，深入研读一线论文全文、工程长文与协议原件 | [06 术语基准](06-glossary-and-terminology.md) + `01~05` 精读册 + [48 份完整汉化全文](docs/90-archive/full-texts/README.md)（含 [英文原件](docs/90-archive/originals/README.md)） |
| **AI 编程智能体** | 极低上下文税接入、严守规范不偏离、可自动校验并安全演进框架 | 56 行精简 [AGENTS.md](AGENTS.md) + [门禁脚本](scripts/spec-check.mjs) + [策略策展引擎](scripts/playbook-curate.mjs) |

**五大核心支柱**：
1. **环上治理双环控制论**：人类主导价值环（Why Loop），站在实现环（How Loop）之上持续升级驾驭框架（Harness）。
2. **前馈 × 反馈控制矩阵与成本调度**：计算型传感器优先于文本说教；常规任务用固定流水线，旗舰模型用终局独立门禁，轻量模型用连续内环传感。
3. **高可驾驭代码库（ACI）与运行时解耦**：采用「决策大脑 / 执行手脚 / 持久会话日志」三层解耦，凭证绝不进入沙箱，70% 上下文先落盘再压缩。
4. **独立验收、棘轮与熵减巡检**：破除单次命中率（`pass@1`）与覆盖率幻觉，引入连续稳定率（`pass^k`）、变异测试与动态三维审查矩阵。
5. **三尺度自我演进（Reflexion × ACE × A-Mem × DGM）**：任务内结构化反思 + 防上下文坍塌的卡片盒双向互链策略库 + 沙箱非退化准入。

---

## 2. 双路线快速上手

### 路线 A：我是人类学习者，想系统掌握并引入项目

1. **先备术语字典**：遇到英文专业词随时对照 [06-glossary-and-terminology.md](06-glossary-and-terminology.md)（含 40+ 核心术语学术中文译名与释义）。
2. **按序精读 01 → 05**（每篇约 5 分钟，均 ≤120 行）：
   [01 控制论架构](01-harness-architecture.md) → [02 上下文与文档治理](02-context-and-repo-design.md) → [03 执行与独立验收](03-execution-and-verification.md) → [04 交付与防偏离](04-delivery-and-anti-drift.md) → [05 自我迭代与演进](05-agent-evolution-and-playbook.md)。
3. **扩展研读一手文献**：摘要速查见 [docs/90-archive/README.md](docs/90-archive/README.md)；系统精读完整论文、工程报告与开源规范正文请进 [完整学术汉化全文库](docs/90-archive/full-texts/README.md)（48 份，另附 64 份英文原件对照）。

### 路线 B：我是智能体，接手任务或迭代本框架

1. 首读 [AGENTS.md](AGENTS.md) 掌握权威裁决顺序与压缩路由；
2. 提交任何修改前必须运行全量确定性门禁与单元测试（均须返回退出码 `0`）：

```bash
node scripts/spec-check.mjs           # 全仓一致性门禁（0=已验证 / 1=失败 / 3=跳过）
node scripts/spec-check.test.mjs      # 门禁反例自测套件
node scripts/playbook-curate.test.mjs # ACE × A-Mem 策略策展单测
```

---

## 3. 全仓文件全景导航

| 文件 | 定位与职责 | 适用读者/场景 |
|---|---|---|
| `README.md`（本文件） | **双路线总入口**：核心支柱、学习路线与全仓导航 | 初次访问、选读路线 |
| [AGENTS.md](AGENTS.md) | **智能体协议**（≤120 行）：非显性约束、退出码契约与机器摘要 | 智能体接手任务首读 |
| [CHANGELOG.md](CHANGELOG.md) | **版本演进契约**：待发布区与近 8 版发布/归档索引 | 跟踪迭代与同步升级 |
| [01-harness-architecture.md](01-harness-architecture.md) | **控制论与经济学**：双环控制、2×2 矩阵、固定流与模型成本调度 | 理解底层原理与裁决冲突 |
| [02-context-and-repo-design.md](02-context-and-repo-design.md) | **环境与文档治理**：ACI 报错、三层解耦、70% 预警、职责边界与滚动归档 | 改造代码库与防文档膨胀 |
| [03-execution-and-verification.md](03-execution-and-verification.md) | **执行与独立验收**：微循环、反思内环、多智能体克制、`pass^k` 与安全底线 | 日常编码、协作与验收 |
| [04-delivery-and-anti-drift.md](04-delivery-and-anti-drift.md) | **交付、防偏离与遥测**：三维审查矩阵、阶段门、棘轮豁免、传感器遥测与 GC | 项目推进、防腐化与评审 |
| [05-agent-evolution-and-playbook.md](05-agent-evolution-and-playbook.md) | **自我迭代与技术雷达**：三尺度演进、ACE×A-Mem 互链与前沿四步闭环 | 迭代框架与跟踪前沿 |
| [06-glossary-and-terminology.md](06-glossary-and-terminology.md) | **中英术语基准**：40+ 核心英文概念的严谨中文学术/工程译名与释义 | 阅读排疑、统一译名口径 |
| [90-reference-and-templates.md](90-reference-and-templates.md) | **模板与文献库**：全中文对照 A1~A6 模板、版本迁移映射与一手文献索引 | 复制模板与文献溯源 |
| [docs/90-archive/README.md](docs/90-archive/README.md) | **知识档案库（摘要与全文双层）**：42 份 Agent 用摘要结论 + [48 份人类用完整汉化全文](docs/90-archive/full-texts/README.md) + [64 份英文原件](docs/90-archive/originals/README.md) | Agent 低税检索摘要；人类精读完整全文 |
| [scripts/spec-check.mjs](scripts/spec-check.mjs) | **全仓门禁脚本**（配 [反例测试](scripts/spec-check.test.mjs)） | 提交前与 CI 自动运行 |
| [scripts/playbook-curate.mjs](scripts/playbook-curate.mjs) | **ACE × A-Mem 策略策展引擎**（配 [单元测试](scripts/playbook-curate.test.mjs)） | 增量合并、多跳检索与退役 |

---

## 4. 维护红线

1. 任何版本升级须同步 `README.md`、`AGENTS.md`、`01-harness-architecture.md` 与 `CHANGELOG.md`。
2. 全仓中英术语译名以 [06-glossary-and-terminology.md](06-glossary-and-terminology.md) 为唯一权威口径。
3. 严禁引入装饰性 emoji、Markdown `#anchor` 链接、本机绝对路径、未入索引的孤儿文件或超过 300 行的活跃规范文件。
