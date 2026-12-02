# Agent Skills（智能体技能）格式规范

> 原文存档：[英文原件](../../originals/spec-agentskills.md) ｜ 归档性质：完整汉化规范全文（供人类深度学习参考）

本文件为 Agent Skills（智能体技能）的完整格式规范。

## 目录结构

一个技能（Skill）是一个目录，其中至少包含一个 `SKILL.md` 文件：

```text
skill-name/
├── SKILL.md          # 必需：元数据 + 执行指令
├── scripts/          # 可选：可执行代码
├── references/       # 可选：参考文档
├── assets/           # 可选：模板与静态资源
└── ...               # 任意其他附加文件或目录
```

## `SKILL.md` 格式

`SKILL.md` 文件必须包含 YAML 前置元数据（Frontmatter），其后紧跟 Markdown 正文内容。

### 前置元数据（Frontmatter）

| 字段 | 是否必填 | 约束条件 |
|---|---|---|
| `name` | 是 | 最长 64 个字符。仅限小写字母、数字与连字符（`-`）。不得以连字符开头或结尾。 |
| `description` | 是 | 最长 1024 个字符。非空。描述该技能的功能以及何时使用它。 |
| `license` | 否 | 许可证名称，或指向随技能打包的许可证文件的引用。 |
| `compatibility` | 否 | 最长 500 个字符。声明环境要求（目标产品、系统软件包、网络访问需求等）。 |
| `metadata` | 否 | 任意键值对映射，用于附加元数据（键为字符串、值为字符串的映射表）。 |
| `allowed-tools` | 否 | 以空格分隔的预批准工具列表字符串，声明该技能可使用的工具。（实验性特性） |

最小示例（`SKILL.md`）：

```yaml
---
name: skill-name
description: A description of what this skill does and when to use it.
---
```

包含可选字段的示例（`SKILL.md`）：

```yaml
---
name: pdf-processing
description: Extract PDF text, fill forms, merge files. Use when handling PDFs.
license: Apache-2.0
metadata:
  author: example-org
  version: "1.0"
---
```

#### `name` 字段

必填的 `name` 字段须满足：

- 长度必须为 1–64 个字符；
- 仅允许包含 Unicode 小写字母数字字符（`a-z`、`0-9`）与连字符（`-`）；
- 不得以连字符（`-`）开头或结尾；
- 不得包含连续连字符（`--`）；
- 必须与其父目录名称完全一致。

合法示例：

```yaml
name: pdf-processing
name: data-analysis
name: code-review
```

非法示例：

```yaml
name: PDF-Processing  # 不允许使用大写字母
name: -pdf            # 不得以连字符开头
name: pdf--processing # 不允许出现连续连字符
```

#### `description` 字段

必填的 `description` 字段须满足：

- 长度必须为 1–1024 个字符；
- 应同时说明该技能「做什么」以及「何时使用它」；
- 应包含具体的关键词，以帮助智能体识别相关性任务。

良好示例：

```yaml
description: Extracts text and tables from PDF files, fills PDF forms, and merges multiple PDFs. Use when working with PDF documents or when the user mentions PDFs, forms, or document extraction.
```

不佳示例：

```yaml
description: Helps with PDFs.
```

#### `license` 字段

可选的 `license` 字段用于：

- 指定适用于该技能的许可证；
- 建议保持简短（填写许可证名称，或随附许可证文件的文件名）。

示例：

```yaml
license: Proprietary. LICENSE.txt has complete terms
```

#### `compatibility` 字段

可选的 `compatibility` 字段须满足：

- 若提供，长度必须为 1–500 个字符；
- 仅当技能具有特定环境依赖时才应包含该字段；
- 可声明适用产品、必需的系统软件包、网络访问需求等。

示例：

```yaml
compatibility: Designed for Claude Code (or similar products)
compatibility: Requires git, docker, jq, and access to the internet
compatibility: Requires Python 3.14+ and uv
```

大多数技能并不需要填写 `compatibility` 字段。

#### `metadata` 字段

可选的 `metadata` 字段：

- 为字符串键到字符串值的映射表；
- 客户端可利用它存储 Agent Skills 规范未定义的附加属性；
- 建议将键名设计得具有足够唯一性，以避免意外冲突。

示例：

```yaml
metadata:
  author: example-org
  version: "1.0"
```

#### `allowed-tools` 字段

可选的 `allowed-tools` 字段：

- 为以空格分隔的预批准可运行工具名称字符串；
- 属于实验性特性，不同智能体实现对该字段的支持程度可能存在差异。

示例：

```yaml
allowed-tools: Bash(git:*) Bash(jq:*) Read
```

### 正文内容

前置元数据之后的 Markdown 正文包含技能的执行指令。正文没有格式限制，可编写任何有助于智能体高效完成任务的内容。

推荐包含以下章节：

- 分步执行指令（Step-by-step instructions）
- 输入与输出示例（Examples of inputs and outputs）
- 常见边界情况（Common edge cases）

需要注意：一旦智能体决定激活某项技能，便会加载整个 `SKILL.md` 文件。对于篇幅较长的 `SKILL.md`，建议将详细内容拆分到被引用的独立文件中。

## 可选目录

除必需的 `SKILL.md` 外，技能目录可包含任意文件与子目录。以下约定为常见内容类型的推荐组织方式。

### `scripts/`

存放智能体可运行的可执行代码。脚本应当：

- 自包含（self-contained），或清晰记录其外部依赖；
- 提供有助于排障的错误信息；
- 优雅处理各类边界情况。

支持的语言取决于具体智能体实现，常见选择包括 Python、Bash 与 JavaScript。

### `references/`

存放智能体按需读取的补充文档：

- `REFERENCE.md` — 详尽的技术参考手册；
- `FORMS.md` — 表单模板或结构化数据格式说明；
- 领域专属文档（如 `finance.md`、`legal.md` 等）。

请保持单个参考文件主题聚焦。智能体按需加载这些文件，较小的文件体积意味着更低的上下文消耗。

### `assets/`

存放静态资源：

- 模板文件（文档模板、配置模板）；
- 图像资源（架构图、示例图）；
- 数据文件（查找表、Schema 定义）。

## 渐进披露（Progressive Disclosure）

智能体采用渐进披露机制加载技能，仅当任务实际需要时才拉取更详尽的细节。技能目录应围绕这一机制进行结构设计：

- **元数据（约 100 Token）**：在启动阶段为所有技能加载 `name` 与 `description` 字段；
- **指令正文（建议 < 5000 Token）**：当技能被激活时，加载完整的 `SKILL.md` 正文；
- **附加资源（按需加载）**：仅在需要时读取 `scripts/`、`references/` 或 `assets/` 中的文件。

请将主 `SKILL.md` 控制在 500 行以内，并将详尽的参考资料拆分至独立文件。

## 文件引用

在技能内引用其他文件时，应使用相对于技能根目录的相对路径（示例见 `SKILL.md`）：

```markdown
See [the reference guide](references/REFERENCE.md) for details.

Run the extraction script:
scripts/extract.py
```

请将文件引用层级保持在距 `SKILL.md` 一层深度以内，避免出现深层嵌套的引用链。

## 校验

可使用 `skills-ref` 参考校验库验证你的技能是否合规：

```bash
skills-ref validate ./my-skill
```

该命令会检查 `SKILL.md` 的前置元数据是否合法，并验证其是否遵循所有命名约定。
