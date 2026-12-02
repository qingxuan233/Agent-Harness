# 工程实践档案 · OpenAI 驾驭工程：智能体优先时代的大规模 Codex 实战（百万行零手写代码）

> 来源：[OpenAI Engineering: Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/)
> 作者：Ryan Lopopolo ｜ 日期：2026-02-11 ｜ 归档日期：2026-12-02 ｜ 状态：只读参考档案

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/engineering/openai-harness-engineering.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 实验规模与核心约束

- **硬约束**：5 个月内从空仓库起步构建并上线一款拥有数百名内部日常用户的产品，**0 行人类手写代码**（应用逻辑、测试、CI、文档、可观测性配置与内部工具全由 Codex 生成）。
- **成果规模**：约 100 万行代码，合并约 1,500 个 PR；团队从 3 名工程师扩至 7 名，平均每名工程师每天合入 3.5 个 PR（耗时约手写的 1/10）。
- **核心哲学**：*Humans steer. Agents execute.* 当 Agent 失败时，工程师不许亲自上场改代码，而是反问：**「环境里缺少什么能力、工具或护栏，如何把它变成对 Agent 可读且可强制执行的机制？」**

---

## 2. 四大核心 Harness 工程支柱

### 2.1 `AGENTS.md` 是目录（Table of Contents），不是千页手册

OpenAI 团队曾试过「一个巨大 `AGENTS.md`」方案并总结了它的四大必败原因：① 挤占任务与代码上下文；② 万事皆「重要」等于无指导；③ 迅速腐化无人维护；④ 无法做机械化一致性校验。

**最终落地结构**（约 100 行短 `AGENTS.md` 作为地图指向版本化 `docs/`）：

```text
AGENTS.md / ARCHITECTURE.md
docs/
├── design-docs/       (index.md, core-beliefs.md...)
├── exec-plans/        (active/, completed/, tech-debt-tracker.md)
├── generated/         (db-schema.md)
├── product-specs/     (index.md, feature specs...)
├── references/        (*-llms.txt 外部工具摘要)
└── DESIGN.md / FRONTEND.md / QUALITY_SCORE.md / RELIABILITY.md / SECURITY.md
```

- **核心原则**：从 Agent 视角看，只存在于 Slack、Google Docs 或人脑里的知识等于不存在——一切团队共识必须以版本化文件形式沉淀入库（Repository-local System of Record）。
- **机械执法 + 文档园丁**：Linter 与 CI 校验知识库链接与新鲜度；周期性运行「doc-gardening」Agent 扫描与代码脱节的过期文档并自动提 PR 修复。

### 2.2 应用可读性（Application Legibility）与 Worktree 隔离可观测

为解决「人类 QA 成为吞吐瓶颈」，团队让运行期环境直接对 Agent 可观测：
- **每个 git worktree 可独立启动应用实例**；
- **接入 Chrome DevTools Protocol**：Agent 可抓 DOM 快照、截图并回放修复前后界面行为；
- **临时隔离可观测栈**：每个 worktree 配备独立 LogQL 日志与 PromQL 指标栈，使「保证启动 <800ms」「关键路径 Span <2s」成为 Agent 可自主验证的任务，单次 Codex 最长可无人值守跑 6 小时以上。

### 2.3 刚性分层架构与自定义报错注入

- 每个业务域强制单向依赖分层：`Types → Config → Repo → Service → Runtime → UI`；横切关注点（鉴权、遥测、Feature Flags）只能经由单一 `Providers` 接口进入。
- 通过自定义 Linter 与结构测试强制拦截越层依赖，并在 **Linter 报错文本中直接内嵌修复指令**。
- 边界必须显式解析数据结构（如 Zod），严禁「YOLO 式盲猜探测外部数据」。
- **依赖选型倾向**：偏爱「无聊、可组合、API 稳定」的技术，有时让 Agent 自研带完整 OpenTelemetry 埋点和 100% 单测的小工具比引入黑盒第三方包更易驾驭。

### 2.4 熵减与周期性垃圾回收（Garbage Collection）

- **问题**：Agent 会忠实模仿仓内已有代码——包括坏模式，最初团队每周五花 20% 时间人工清理「AI slop」。
- **解法**：把团队品味编码为「Golden Principles」，由后台定时 Codex 任务每日扫描偏差、更新 `QUALITY_SCORE.md` 评分并提交 1 分钟即可审阅合并的微重构 PR（持续还债，不积重难返）。
- **高吞吐合并哲学**：当 Agent 产出速度远超人类注意力时，减少阻塞型长队列，采用短生命周期 PR 与快速后续修复（在低吞吐团队不可照搬，但适合高吞吐 Agent 工厂）。

---

## 3. 对 Agent-Harness 的启发

1. 把 `AGENTS.md` 严格定位为 ~100 行「导航目录」，深层知识进结构化 `docs/`。
2. 尽早建立刚性目录分层与边界 Schema 校验，而非等百人团队再补架构约束。
3. 建立自动化 GC（熵减）巡检流程替代手工周五扫雷。
