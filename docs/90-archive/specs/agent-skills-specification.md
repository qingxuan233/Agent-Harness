# 开源规范档案 · Agent Skills 开放格式规范

> 来源：[Agent Skills Specification](https://agentskills.io/specification)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手官方规范整理）

---

## 1. 标准目录结构与渐进披露设计

一个 Skill 本质是一个自包含目录，至少包含一份带 YAML Frontmatter 的 `SKILL.md`：

```text
skill-name/
├── SKILL.md          # 必需：YAML 元数据 + Markdown 执行手册
├── scripts/          # 可选：可执行脚本（Python/Bash/JS），带明确错误引导
├── references/       # 可选：按需读取的参考文档（REFERENCE.md、领域规则）
└── assets/           # 可选：静态模板与配置资源
```

**渐进披露机制**：会话启动仅常驻加载轻量 `name` 与 `description`；模型决定激活 Skill 后才读入 `SKILL.md` 正文；`references/` 下的细则按需延迟读取，避免启动上下文过载。

---

## 2. `SKILL.md` Frontmatter 校验字段规范

| 字段 | 必需 | 严格格式约束 |
|---|---|---|
| `name` | 是 | 1~64 字符；仅允许小写字母 `a-z`、数字 `0-9` 与单连字符 `-`；不得以 `-` 开头/结尾或含 `--`；**必须与父目录名完全一致** |
| `description` | 是 | 1~1024 字符非空；必须同时写清「做什么」与「何时使用（含触发关键词）」 |
| `license` | 否 | 简短许可证标识或附带许可证文件名 |
| `compatibility` | 否 | ≤500 字符；仅在有特殊环境依赖（如 Python 3.14+、Docker、联网需求）时填写 |
| `metadata` | 否 | 任意字符串键值对映射（author、version 等） |
| `allowed-tools` | 否 | 实验性字段：空格分隔的预批准工具列表（如 `Bash(git:*) Read`） |

### `description` 写作正反例

- **反例**：`description: Helps with PDFs.`（缺少使用时机与具体动作关键词，模型极易漏触发）
- **正例**：`description: Extracts text and tables from PDF files, fills PDF forms, and merges multiple PDFs. Use when working with PDF documents or when the user mentions PDFs, forms, or document extraction.`
