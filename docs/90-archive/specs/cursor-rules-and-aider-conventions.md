# 开源规范档案 · Cursor Rules (.mdc) 与 Aider Conventions

> 来源：[Cursor Rules Docs](https://cursor.com/docs/rules) ｜ [Aider Conventions Docs](https://aider.chat/docs/usage/conventions.html)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手官方文档整理）

---

## 1. Cursor Rules 四种触发机制与反模式清单

规则以 `.mdc`（带 YAML frontmatter）存放在 `.cursor/rules/` 下随仓库版本管理：

| 规则类型 | `alwaysApply` | `globs` | `description` | 触发行为 |
|---|---|---|---|---|
| **Always Apply** | `true` | — | — | 每次对话均强制注入上下文 |
| **Auto-Attached** | `false` | 提供（如 `src/**/*.tsx`） | — | 仅当匹配文件进入上下文时自动挂载 |
| **Agent-Requested** | `false` | 省略 | 提供 | Agent 根据语义描述自主判断是否拉取 |
| **Manual** | `false` | 省略 | 省略 | 仅在用户显式 `@rule-name` 时加载 |

### 官方最佳实践与反模式

- **体积上限**：单条规则保持 **<500 行**，大规则拆分为可组合小规则。
- **引用文件而非拷贝内容**：用 `@service-template.ts` 引用模板，防止拷贝后随代码演进过期。
- **四项明确反模式**：① 整份拷贝风格指南（交给 Linter）；② 枚举所有常见命令（Agent 已熟知 `npm/git/pytest`）；③ 塞满极罕见边缘情况；④ 重复代码库已有的常规写法。
- **演进时机**：从极简起步，**只有发现 Agent 反复犯同一类错误时才新增规则**。
- **终端与窗口差异警示**：Plain `.md` 在 `.cursor/rules/` 中会被 Agents Window 忽略但被 Terminal UI 全量读取；跨界面通用指令推荐统一收敛到根 `AGENTS.md`。

---

## 2. Aider `CONVENTIONS.md`（极简只读注入示范）

Aider 证明仅用 **两行清晰约定** 就能显著改变代码生成结果：
- 示例：`- Prefer httpx over requests` + `- Use types everywhere possible`；
- 实测效果：不加载约定时生成 `requests` 且无类型注解；通过 `/read CONVENTIONS.md` 或 `.aider.conf.yml`（`read: CONVENTIONS.md`）以**只读 + Prompt Cache** 方式注入后，稳定输出 `httpx` 与完整类型签名。
