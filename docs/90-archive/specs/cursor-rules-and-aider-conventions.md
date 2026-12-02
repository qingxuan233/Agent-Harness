# 开源规范档案 · Cursor 规则（`.mdc`）与 Aider 约定文件（`CONVENTIONS.md`）

> 来源：[Cursor Rules Docs](https://cursor.com/docs/rules) ｜ [Aider Conventions Docs](https://aider.chat/docs/usage/conventions.html)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手官方文档严谨汉化）

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/specs/cursor-rules.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. Cursor Rules 四种触发模式与反模式清单

项目级规则以 `.mdc`（带有 YAML 前置元数据）存放于 `.cursor/rules/` 下并纳入 Git 版本控制：

| 触发模式 | `alwaysApply`（总是加载） | `globs`（文件通配符） | `description`（语义描述） | 实际加载行为 |
|---|---|---|---|---|
| **总是应用（Always Apply）** | `true` | — | — | 每次会话均强制注入上下文 |
| **按路径自动挂载（Auto-Attached）** | `false` | 提供（如 `src/**/*.tsx`） | — | 仅当匹配路径的文件进入上下文时自动挂载 |
| **智能体按需请求（Agent-Requested）** | `false` | 省略 | 提供 | 智能体根据语义描述自主判断是否拉取 |
| **手动引用（Manual）** | `false` | 省略 | 省略 | 仅在用户对话中显式 `@规则名` 时加载 |

### 官方最佳实践与四项反模式

- **体积上限**：单条规则保持 **<500 行**，过长规则拆分为可组合小规则。
- **引用模板而非拷贝内容**：用 `@service-template.ts` 引用标准代码模板，防止拷贝副本随代码演进过期。
- **四项明确反模式**：① 整份拷贝代码风格指南（应交给 Linter）；② 枚举所有常见命令行（模型已熟知 `npm/git/pytest`）；③ 塞满极罕见边缘情况；④ 重复描述代码库中随处可见的常规写法。
- **演进时机**：从极简起步，**只有观察到模型反复犯同一类错误时才新增对应规则**。
- **多端差异警示**：`.cursor/rules/` 下的普通 `.md` 会被图形窗口（Agents Window）忽略却被终端界面全量读取；跨工具通用约定建议收敛至仓库根目录 `AGENTS.md`。

---

## 2. Aider `CONVENTIONS.md`（极简只读注入实证）

Aider 官方文档展示了仅用 **两行清晰约定** 就能显著改变代码生成结果的对照实验：
- **示例约定**：`- 发起 HTTP 请求优先使用 httpx 而非 requests` + `- 尽可能为所有函数补全类型注解`；
- **对照结果**：未加载约定时，模型习惯性生成 `requests` 且省略类型签名；通过 `/read CONVENTIONS.md` 或 `.aider.conf.yml`（配置 `read: CONVENTIONS.md`）以**只读 + 提示词缓存（Prompt Cache）**方式注入后，模型稳定产出基于 `httpx` 且带完整类型签名的代码。
