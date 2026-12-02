# 开源规范档案 · Agent Skills（智能体技能）开放格式规范

> 来源：[Agent Skills Specification](https://agentskills.io/specification)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手官方规范严谨汉化）

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/specs/agent-skills-specification.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 标准目录结构与渐进披露机制

在开放技能标准中，一个「技能（Skill）」是一个自包含目录，至少包含一份带有 YAML 前置元数据（Frontmatter）的 `SKILL.md` 说明文件：

```text
skill-name/                 # 技能目录（小写 ASCII 连字符命名）
├── SKILL.md                # 必需：YAML 元数据 + Markdown 分步执行指令
├── scripts/                # 可选：可执行辅助脚本（Python/Bash/JS），附带清晰报错指引
├── references/             # 可选：按需加载的参考资料（技术规范、表单模板、领域手册）
└── assets/                 # 可选：静态模板、配置样例与资源文件
```

**渐进披露机制（Progressive Disclosure）**：会话初始化时，运行宿主仅将轻量级的 `name` 与 `description` 注入模型上下文；仅当模型判断当前任务匹配某项技能时，才按需读入完整 `SKILL.md` 正文；`references/` 下的大篇幅细节则在执行阶段按需分片拉取，从而最大限度缓解上下文腐化（Context Rot）。

---

## 2. `SKILL.md` 前置元数据校验字段规范

| 字段名 | 是否必需 | 严谨格式与校验约束 |
|---|---|---|
| `name`（技能标识） | **是** | 长度 1~64 字符；仅允许小写英文字母 `a-z`、数字 `0-9` 与单连字符 `-`；禁止以 `-` 开头或结尾，禁止连续 `--`；**必须与父目录名完全一致** |
| `description`（触发描述） | **是** | 长度 1~1024 字符且非空；必须同时明确描述**「该技能能做什么」**与**「何时应当调用它（含具体关键词）」** |
| `license`（许可证） | 否 | 简短声明许可证标识或指向附带许可证文件 |
| `compatibility`（兼容环境） | 否 | 长度 ≤500 字符；仅在存在特定运行依赖（如 Python 版本、Docker、联网权限）时填写 |
| `metadata`（扩展元数据） | 否 | 任意字符串键值对映射（如作者 `author`、版本号 `version`） |
| `allowed-tools`（预授权工具） | 否 | 实验性字段：以空格分隔的免审批工具白名单（如 `Bash(git:*) Read`） |

### `description` 编写正反例对照

- **反例（过于模糊，模型几乎不会主动触发）**：
  `description: Helps with PDFs.（帮助处理 PDF 文件。）`
- **正例（动作明确 + 场景触发词清晰）**：
  `description: 从 PDF 文档中提取文本与表格、填写 PDF 表单并合并多份 PDF。当任务涉及处理 PDF 文档，或用户提及 PDF、表单填写、文档抽取时启用。（原文：Extracts text and tables from PDF files, fills PDF forms, and merges multiple PDFs. Use when working with PDF documents or when the user mentions PDFs, forms, or document extraction.）`
