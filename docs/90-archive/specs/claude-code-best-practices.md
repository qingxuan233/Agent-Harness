# 开源规范档案 · Claude Code Best Practices (2026 原生实践)

> 来源：[Anthropic Claude Code Best Practices](https://code.claude.com/docs/en/best-practices)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于 2026 年官方最新文档原文整理）

---

## 1. 核心三分：告诉看不见的、给可跑检查、强制零例外规则

### 确定性 vs 非确定性指令二分法

| 维度 | 非确定性（模型读取并自主权衡） | 确定性（Harness 硬件级强制执行） |
|---|---|---|
| 做什么 | Prompt、`CLAUDE.md`、模型自选 Skills | Hooks、仅限人工触发的 `/skill` |
| 能碰什么 | Auto Mode 分类器判断 | `permissions.deny` 规则、严格沙箱、组织 Managed Settings |
| 何时算完成 | 索要证据、`/goal`、`/code-review` | 测试、Typecheck、**Stop Hook（exit 2 阻断结束）**、CI |
| 花费预算 | Effort 档位（low/medium/high/max） | `--max-turns`、`--max-budget-usd` |

**黄金判断**：如果你在 `CLAUDE.md` 里对某条规则不断加 `IMPORTANT` 或全大写仍被漏掉，说明**它本该写成 Hook 或 Deny 规则**（或者文件太长被稀释）。

---

## 2. `CLAUDE.md`、Rules 与 Skills 分层设计

1. **极简 `CLAUDE.md`（仅三段：Commands / Conventions / Gotchas）**：
   - 入选两问测试：「① 它能靠自己读代码发现吗？② 它真的会去查吗？」——两者皆是就删掉！
   - 用 `/doctor prompt-audit` 审计过期、指向不存在路径或互相矛盾的指令。
2. **目录作用域规则（`.claude/rules/*.md`）**：用 `paths: ["src/api/**/*.ts"]` 过滤，仅在操作对应路径时按需注入。
3. **团队流程进 Skills（`.claude/skills/<name>/SKILL.md`）**：常驻仅加载 `name` 与 `description`，按需展开正文；有副作用流程（如发布）加 `disable-model-invocation: true` 防止模型误触。

---

## 3. 确定性门禁与无监督运行五问

- **Stop Hook 退出码 `2` 机制**：在 `.claude/settings.json` 配置 `"pnpm tsc --noEmit 1>&2 || exit 2"`——退出码 `2` 会阻断 Agent 结束回合，并把 stderr 原文打回让模型继续修复（连续 8 次无工具调用阻断才触发熔断）。
- **PostToolUse / PreToolUse Hook**：编辑后自动 Prettier、禁止改 `migrations/`（`onFailure: "block"` 防扫描器崩溃放行）。
- **无人值守五问**：① Done 判据是什么？② 能否自检？③ 允许碰什么（worktree/sandbox/deny）？④ 预算上限？⑤ 谁来终审合并？
- **连续两次纠偏仍错 → `/clear` 重开**：第三轮纠偏往往带着前两次失败噪音打转，不如清空上下文把教训揉进新 Prompt 重来。

---

## 4. 「模型进步后可以停止做的 7 件旧事」（官方纠偏清单）

| 旧习惯 | 为什么已过时 / 替代方案 |
|---|---|
| 狂写 `IMPORTANT` / 全大写强调 | 现代模型会过度套用甚至忽略；零例外规则改用 Hook/Deny，非零例外把文件变短 |
| 严苛节省每一点上下文 | 1M 窗口 + 自动压缩已常态化；但仍应在无关任务间执行 `/clear` 降费提质 |
| 仅为了省上下文而派发 Subagent | 子 Agent 要重读上下文，按 Token 计未必省钱；派子 Agent 只为**并行、隔离巨型输出、独立盲审** |
| 期待子 Agent 给出「更聪明的答案」 | 同模型子 Agent 不比主 Agent 更聪明；换视角盲审有用，单纯外包无益 |
| 在 Prompt 写 `think hard / be thorough` | 改用 `/effort` 档位（单轮深思用 `ultrathink` 关键字） |
| 写「不许偷懒、循环直到做完」 | 易导致过度工程化；改给可运行测试或 `/goal` / Stop Hook |
| 在 `CLAUDE.md` 描述目录结构与架构 | 模型读文件树比人解释更快；只写代码里看不到的约束 |
