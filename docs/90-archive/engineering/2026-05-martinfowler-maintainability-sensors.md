# 工程实践档案 · Martin Fowler 专栏：面向编码智能体的可维护性传感器实战与工具链

> 来源：[Birgitta Böckeler: Maintainability sensors for coding agents (2026-05-27)](https://martinfowler.com/articles/sensors-for-coding-agents.html)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/engineering/martinfowler-maintainability-sensors.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 实战背景：零 Guides、全靠 Sensors 能走多远

作者用 AI 从零重构一个 TypeScript / NextJS / React 分析看板，刻意几乎不写 Markdown 规范（Guides），专门测试不同生命周期阶段的传感器的真实防退化效果：
- **编码会话内（秒级连续反馈）**：Typecheck、ESLint、Semgrep（SAST）、`dependency-cruiser`、测试+覆盖率、增量变异测试、GitLeaks `pre-commit`；
- **集成后（CI）**：全量确定性重跑；
- **周期性（防慢腐化）**：安全清单 AI 审查、数据隐私审查、依赖新鲜度报告、模块化与耦合度审查。

---

## 2. 六类核心实战发现

### 2.1 面向 AI 缺陷定制 Lint 规则 + 自修正引导消息

- ESLint 默认规则并不包含 AI 最易踩坑的四项指标：**函数最多参数数、文件最大行数、函数最大行数、圈复杂度**——必须显式开启。
- **自定义 Formatter 注入自修正引导**：对于 `no-explicit-any`，报错附带明确指引：要求权衡是否确实无法类型化，若豁免必须写 `// eslint-disable-next-line @typescript-eslint/no-explicit-any -- (说明理由)`；对于行数/复杂度上限，允许在确有必要时微调局部阈值而非彻底关闭规则。
- **评审红利**：人工 Review AI PR 时，**所有新增的豁免注释与阈值微调是最清晰的审查切入点**。
- **权衡副作用警示**：严苛的 `max-lines-per-function` 虽促使 AI 拆小函数，但在 React 前端诱发了「多层组件透传大量 Props」的新坏味道；同时规则开得过多易把 Agent 推入「过度工程化重构螺旋」。

### 2.2 依赖方向规则（`dependency-cruiser`）

- 强制目录分层：`routes -> services -> clients + domain`，禁止底层 `clients/` 反向引入 `services/`，并禁止 AI 擅自创建预设目录结构之外的新文件夹。
- 在报错信息中顺带重申整体分层契约，Agent 越界后能立刻自我重排目录结构。

### 2.3 原始耦合数据 vs AI 语义模块化审计

- 单纯把导入/调用耦合度 CLI 数据喂给 LLM 效果平平——LLM 容易把合理的轻量 DI 工厂或共享 Zod Schema 误判为「上帝模块」。
- 改用专门的模块化提示技能（如 Vlad Khononov Modularity Skills）直接审源码后，精准抓出：**3 个几乎相同的路由文件未抽象、第 3 个页面绕开共享 Hook 重复调接口、核心参数在 40+ 文件间层层透传、工厂里混入鉴权 Mock 回退**。
- **最佳实践**：耦合半径数据最适合用来做「代码评审风险分级」（改了有 10+ 调用者的文件需优先重审），而非单独下设计判断。

### 2.4 测试覆盖率幻觉 vs 变异测试（Stryker）

- 实例 `mappers.ts` 在大型验收测试下达到 **100% 语句覆盖率、75% 分支覆盖率**，但没有任何单元测试；运行 Stryker 变异测试竟出现 **13 个幸存变异体（Survivors）**——说明测试「跑过了代码却根本没断言关键转换逻辑」。
- **可查询传感器 CLI**：Stryker 输出 JSON 极大，作者专门写了 `query_stryker.py` 提供 `summary`、`files --changed -v`、`hotspots --file ... --top 30` 命令，**绝不把原始巨型 JSON 塞进 Agent 上下文**。

### 2.5 Sidecar 传感器 CLI 与有效性遥测

- 自建连续运行传感器 Sidecar（`sensors start` / `sensors check`），统一 JSON Schema 输出，并记录每次检查历史趋势（比上次变好/变差）。
- **有效性诊断**：永远绿的规则＝可能形同虚设；反复红或高频豁免的规则＝噪声过多或缺引导；红转绿下降趋势＝健康进化。
- **沙箱化呼吁**：未来 Harness 工具必须原生考虑可在隔离沙箱内无缝运行（Sandboxability）。
