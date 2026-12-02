# 规则规范（Rules — Cursor / Grok Build）

> 原文存档：[英文原件](../../originals/spec-cursor.md) ｜ 归档性质：完整汉化规范全文（供人类深度学习参考）

---

> 说明：本页内容覆盖 **Agents Window（智能体窗口）**。若需了解 Terminal UI（终端界面）的行为，请参阅 `AGENTS.md` 及终端界面规则文档。

规则（Rules）用于向 Agent（智能体）提供系统级指令。它们将提示词、脚本等内容打包整合，从而使团队内的工作流更容易管理与共享。

Grok Build 支持四种类型的规则：

### 项目规则（Project Rules）

存储在 `.cursor/rules` 目录中，纳入版本控制，作用域限定于当前代码库。

### 用户规则（User Rules）

全局作用于你的 Grok Build 环境，由 Agent（Chat）使用。

### 团队规则（Team Rules）

面向整个团队的规则，通过控制台（dashboard）统一管理，仅在 Team（团队版）和 Enterprise（企业版）方案中提供。

### `AGENTS.md`

采用 Markdown 格式编写的 Agent 指令，是 `.cursor/rules` 的轻量级替代方案。

---

## 规则的工作原理（How rules work）

大语言模型（LLM）在两次补全（completions）之间不会保留记忆。规则在提示词层级（prompt level）提供了持久化、可复用的上下文。

当某条规则生效时，其内容会被置于模型上下文的开头。这为 AI 在生成代码、解析编辑意图或协助执行工作流时提供了一致的指导。

---

## 项目规则（Project rules）

项目规则以 `.mdc` 文件形式存放在 `.cursor/rules` 目录中，并纳入版本控制。它们可通过路径模式限定作用域、由用户手动调用，或由系统基于相关性按需引入。

可使用项目规则来实现以下目标：

- 将代码库相关的领域知识编码固化
- 自动化项目特有的工作流或代码模板
- 统一代码风格或架构决策标准

### 规则文件结构（Rule file structure）

每条规则都是一个 `.mdc` 文件，文件名可任意命名。项目规则**必须**使用 `.mdc` 扩展名。置于 `.cursor/rules` 中的普通 `.md` 文件会被规则系统忽略，因为它缺少用于指定 `description`、`globs` 和 `alwaysApply` 的前置元数据（frontmatter）。而 Terminal UI 对同一目录的处理方式则不同：它会读取 `.grok/rules/` 下的所有 `*.md` 文件，并且为保持兼容性也会读取 `.cursor/rules/` 和 `.claude/rules/` 下的 `*.md` 文件，在每次会话开始时全量加载。因此，放入 `.cursor/rules` 的 `.md` 文件在 Agents Window 中会被忽略、在 Terminal UI 中会被加载；而本页所述的 `.mdc` 规则恰恰相反——它们驱动 Agents Window，Terminal UI 不会读取它们。若希望同一套规则在两个界面同时生效，则需要在 `.grok/rules/` 中保存一份 `*.md` 副本，或者将内容写入双方均会读取的 `AGENTS.md`。如果你更偏好纯 Markdown，请直接使用 `AGENTS.md`。

```text
.cursor/rules/
  react-patterns.mdc       # 被识别为项目规则
  api-guidelines.md        # 被忽略（扩展名错误）
  frontend/                # 可使用文件夹组织规则
    components.mdc
```

### 规则剖析（Rule anatomy）

每条规则都是一个包含前置元数据（frontmatter metadata）与正文内容的 Markdown 文件。可通过界面中的类型下拉菜单控制规则的应用方式，该操作会相应修改 `description`、`globs` 与 `alwaysApply` 属性。

| 规则类型（Rule Type） | 说明（Description） |
|---|---|
| 始终应用（Always Apply） | 应用于每一次对话会话 |
| 智能应用（Apply Intelligently） | 由 Agent 根据 `description` 判断其相关性并决定是否引入 |
| 应用于特定文件（Apply to Specific Files） | 当文件匹配指定的路径模式时应用 |
| 手动应用（Apply Manually） | 当在对话中通过 `@` 提及时应用（例如 `@my-rule`） |

在底层，这三个前置元数据字段共同决定了一条规则何时被纳入上下文：

| `alwaysApply` | `description` | `globs` | 行为（Behavior） |
|---|---|---|---|
| `true` | — | — | 始终包含。`globs` 与 `description` 均被忽略。 |
| `false` | — | 已提供 | 当匹配的文件处于上下文中时自动附加（Auto-attached）。 |
| `false` | 已提供 | 省略 | Agent 读取 `description`，并在判断相关时按需拉取该规则。 |
| `false` | 省略 | 省略 | 仅当你在对话中通过 `@` 显式提及该规则时才包含。 |

**始终应用（Always applied）**

```markdown
---
alwaysApply: true
---

- 所有源文件必须包含公司版权声明头
- 当你对实现细节不确定时，先阅读相关源文件再提出修改建议
- 切勿修改 `dist/` 或 `build/` 目录中的生成文件
```

**按文件模式自动附加（Auto-attached by file pattern）**

```markdown
---
globs: src/components/**/*.tsx
alwaysApply: false
---

- 使用具名导出（named exports），不要使用默认导出（default exports）
- 将样式文件以 CSS Module 形式放置在组件同级目录
- 将组件控制在 200 行以内；当文件超出该长度时，将子组件拆分至同一目录下
- 优先使用组合（composition）而非属性透传（prop drilling）；通过 `children` 或 render props 传递，避免跨多层透传数据
```

**由 Agent 根据描述按需选择（Agent-selected based on description）**

```markdown
---
description: RPC service conventions and patterns for the backend
alwaysApply: false
---

- 每个服务应在 `src/services/` 下独立成文件定义
- 始终在服务边界校验输入参数，然后再将数据传递至内部函数
- 返回包含 `code` 和 `message` 字段的结构化错误对象，切勿直接抛出原始字符串
- 创建新服务前，先阅读 `@service-template.ts` 以获取标准样板代码
```

**手动触发——仅通过 `@` 提及（Manual—only via @-mention）**

```markdown
---
alwaysApply: false
---

- 每次数据库迁移（migration）必须同时包含 `up` 和 `down` 函数，以确保可完全回滚
- 切勿原地修改列类型；应新增一列、完成数据回填，再在单独的迁移中删除旧列
- 编写迁移脚本前，先阅读 `@migration-template.sql` 以了解预期的文件结构
```

### 在规则中引用文件（Referencing files from a rule）

规则内容会按原文送达 Agent。类似 `@migration-template.sql` 的文件提及会告知 Agent 去何处查找，Agent 在需要该文件内容时会自行调用工具读取。文件内容并不会被内联展开到提示词中，这一行为在编辑器、Grok Build TUI 以及 Cloud Agents 中完全一致。凡是必须始终驻留在上下文中的内容，请直接写在规则正文中。

### Glob 模式示例（Glob pattern examples）

使用 `globs` 将规则的作用域限定到特定文件或目录。多个模式之间使用英文逗号分隔。

| 模式（Pattern） | 匹配范围（Matches） |
|---|---|
| `*` | 任意单个文件名片段 |
| `**` | 任意层级的目录（递归匹配） |
| `*.ts` | 根目录下的所有 `.ts` 文件 |
| `**/*.ts` | 任意目录下的所有 `.ts` 文件 |
| `src/**` | `src/` 之下任意位置的全部文件 |
| `src/**/*.tsx` | `src/` 之下任意位置的所有 `.tsx` 文件 |
| `docs/**/*.md, docs/**/*.mdx` | `docs/` 下的 `.md` 与 `.mdx` 文件（逗号分隔） |
| `tailwind.config.*` | 任意扩展名的 `tailwind.config` 文件 |

### 创建规则（Creating a rule）

有两种方式可以创建规则：

- **在对话中使用 `/create-rule`**：在 Agent 中输入 `/create-rule` 并描述你的需求，Agent 会自动生成带有规范前置元数据的规则文件并保存至 `.cursor/rules`。
- **通过 Customize 界面**：打开侧边栏中的 Customize，进入 Rules，点击对应项目旁的 New，即可在 `.cursor/rules` 中新建规则文件。在 Customize 中还可以查看所有规则及其当前状态。

---

## 规则在两个界面上的差异（How rules differ on the two surfaces）

规则在不同运行界面上的工作机制存在真实差异，这并非文档滞后或偏差：

| 维度 | Agents Window（智能体窗口） | Terminal UI（终端界面） |
|---|---|---|
| 读取的文件 | `.cursor/rules` 中的 `.mdc` 文件 | `.grok/rules/` 中的 `*.md` 文件，外加为兼容而读取的 `.cursor/rules/` 与 `.claude/rules/` 中的 `*.md` 文件 |
| `.cursor/rules` 中的普通 `.md` | 被忽略：缺少用于承载 `description`、`globs` 或 `alwaysApply` 的前置元数据 | 会被读取 |
| `.cursor/rules` 中的 `.mdc` | 会被读取 | 不会被读取，因此为 Agents Window 编写的规则集需要以 `*.md` 形式复制到 `.grok/rules/` |
| 激活机制 | 四种规则类型：始终应用、按 `globs` 自动附加、由 Agent 按 `description` 请求加载、手动触发 | 每次会话均全量加载所有规则 |

---

## 最佳实践（Best practices）

优质的规则应当主题聚焦、具备可操作性且作用域明确。

- 将每条规则控制在 500 行以内
- 将大型规则拆分为多个可组合的小规则
- 提供具体示例或被引用的参考文件
- 避免空泛宽泛的指导；像编写清晰的内部工程文档那样撰写规则
- 当你在对话中反复输入相同提示词时，将其沉淀为可复用的规则
- 引用文件而非复制其内容：这能让规则保持简短，并防止代码演进后规则过时；Agent 会在需要时读取被引用文件，因此只需在规则中指明应在其中查找什么即可

### 规则中应避免的内容（What to avoid in rules）

- **复制整套代码风格指南**：请改用 Linter，Agent 本身已熟知常见代码风格约定。
- **记录每条可能用到的命令**：Agent 已熟悉 `npm`、`git`、`pytest` 等常用工具。
- **为极少出现的边缘情况添加指令**：保持规则聚焦于高频使用的核心模式。
- **重复代码库中已有的内容**：直接指向典范示例文件，而非大段复制代码。

从简单开始。仅当你观察到 Agent 反复犯同一个错误时再补充规则。在尚未摸清自身工作模式前，切忌过度优化。

将规则提交至 Git，使整个团队都能受益。当你发现 Agent 犯错时，及时更新规则。你甚至可以在 GitHub Issue 或 PR 上标记 `@cursor`，让 Agent 自动为你更新规则。

---

## 规则文件格式（Rule file format）

每条规则都是一个包含前置元数据（frontmatter metadata）与正文的 Markdown 文件。前置元数据用于控制规则的应用方式，正文则为规则本身。

```markdown
---
description: "This rule provides standards for frontend components and API validation"
alwaysApply: false
---

...规则其余正文内容
```

若 `alwaysApply` 为 `true`，该规则将应用于每次对话会话；否则，该规则的 `description` 将呈递给 Grok Build Agent，由其判断是否应当引入该规则。

---

## 示例集（Examples）

### 前端组件与 API 校验标准（Standards for frontend components and API validation）

本规则为前端组件提供规范标准：

在 `components` 目录中工作时：

- 始终使用 Tailwind 进行样式编写
- 使用 Framer Motion 实现动画效果
- 遵循组件命名约定

本规则强制规范 API 端点的参数校验：

在 API 目录中：

- 所有输入校验均使用 `zod`
- 使用 `zod` schema 定义返回值类型
- 导出由 schema 推导生成的类型定义

### Express 服务与 React 组件模板（Templates for Express services and React components）

本规则为 Express 服务提供模板规范：

创建 Express 服务时，请阅读 `@express-service-template.ts` 并遵循其结构：

- 遵循 RESTful 设计原则
- 包含错误处理中间件
- 配置规范的日志记录

本规则定义 React 组件结构：

React 组件应遵循 `@component-template.tsx` 中的布局：

- Props 接口定义置于文件顶部
- 组件采用具名导出（named export）
- 样式置于文件底部

### 自动化开发工作流与文档生成（Automating development workflows and documentation generation）

本规则用于自动化应用分析：

当被要求分析应用时：

- 通过 `npm run dev` 启动开发服务器
- 从控制台获取运行日志
- 提出性能优化建议

本规则辅助生成项目文档：

通过以下方式协助起草文档：

- 提取代码注释
- 分析 `README.md`
- 生成 Markdown 格式文档

### 在 Grok Build 中新增一项设置（Adding a new setting in Grok Build）

首先在 `@reactiveStorageTypes.ts` 中创建一个用于切换开关的属性。

在 `@reactiveStorageService.tsx` 的 `INIT_APPLICATION_USER_PERSISTENT_STORAGE` 中添加默认值。

若为 Beta 特性，在 `@settingsBetaTab.tsx` 中添加开关；否则添加至 `@settingsGeneralTab.tsx`。通用复选框可通过 `<SettingsSubSection>` 组件添加，可参考同文件中的其他示例。

```tsx
<SettingsSubSection
  label="Your feature name"
  description="Your feature description"
  value={
    vsContext.reactiveStorageService.applicationUserPersistentStorage
      .myNewProperty ?? false
  }
  onChange={(newVal) => {
    vsContext.reactiveStorageService.setApplicationUserPersistentStorage(
      "myNewProperty",
      newVal,
    );
  }}
/>
```

在应用中使用时，导入 `reactiveStorageService` 并读取该属性：

```javascript
const flagIsEnabled =
  vsContext.reactiveStorageService.applicationUserPersistentStorage
    .myNewProperty;
```

更多规则示例可从各技术栈提供方及框架官方文档获取；社区贡献的规则亦广泛收录于互联网上的各类众包规则集与开源仓库中。

---

## 团队规则（Team rules）

Team 与 Enterprise 方案用户可通过 Grok Dashboard 在整个组织范围内创建并强制推行规则。管理员可配置每条规则对团队成员而言是否为强制必选。

Team Rules 与其他规则类型协同工作，且拥有最高优先级，以确保跨所有项目的组织级标准得以贯彻。它们为整个团队提供了统一编码规范、工程实践与工作流的强力机制，团队成员无需单独配置即可生效。

### 管理团队规则（Managing team rules）

团队管理员可直接从 Grok Dashboard 创建与管理规则。Team Rules 创建完成后，将自动应用于所有团队成员，并在控制台中可见。

### 激活与强制执行（Activation and enforcement）

- **立即启用此规则（Enable this rule immediately）**：勾选后，规则一经创建即刻生效；取消勾选时，规则保存为草稿状态，需待后续手动启用后才生效。
- **强制执行此规则（Enforce this rule）**：启用后，该规则对所有团队成员均为强制要求，且无法在 Customize 中被关闭。若未开启强制执行，团队成员可在 Customize 的 Team Rules 下自行切换关闭该规则。

默认情况下，非强制的 Team Rules 可由用户自行禁用；使用「强制执行此规则」可防止该行为。

### 格式与应用方式（Format and how team rules are applied）

- **内容格式**：Team Rules 为自由格式文本，不使用 Project Rules 的文件夹目录结构。
- **Glob 模式**：Team Rules 支持使用 glob 模式按文件作用域生效。当设置了 glob 模式（例如 `**/*.py`）时，仅当匹配文件处于上下文中时才应用该规则；未设置 glob 模式的规则将应用于每一次对话。
- **生效范围**：当一条 Team Rule 处于启用状态（且未被用户禁用，除非已设置为强制执行），它会被纳入该团队所有代码库与项目下 Agent（Chat）的模型上下文中。
- **优先级顺序**：规则按以下顺序应用：**Team Rules → Project Rules → User Rules**。所有适用规则均会被合并；当指导意见发生冲突时，排位靠前的来源优先。

部分团队将强制规则用作内部合规工作流的一部分。虽然平台支持此用法，但不应将 AI 指导作为唯一的安全控制手段。

---

## 从代码仓库导入规则（Importing rules from a repository）

规则无法脱离容器单独导入。若要从 GitHub 仓库引入规则，需将其打包在一个插件（plugin）中，并通过插件市场（marketplace）发布：在 Customize 中使用 `From GitHub Repository` 导入该仓库（该仓库需包含 `.cursor-plugin/marketplace.json`），或将其添加为团队市场（team marketplace），随后安装该插件。规则将随插件一同加载，并与你的其他规则一起显示在 Customize 中。

---

## `AGENTS.md`

`AGENTS.md` 是一个用于定义 Agent 指令的简洁 Markdown 文件。对于直观简洁的使用场景，可将其置于项目根目录，作为 `.cursor/rules` 的替代方案。

与 Project Rules 不同，`AGENTS.md` 是纯 Markdown 文件，不含前置元数据或复杂配置。它非常适合需要简单易读指令、且无需结构化规则管理开销的项目。

Grok Build 同时支持在项目根目录及各子目录中放置 `AGENTS.md`。

```markdown
# Project Instructions

## Code Style

- Use TypeScript for all new files
- Prefer functional components in React
- Use snake_case for database columns

## Architecture

- Follow the repository pattern
- Keep business logic in service layers
```

### 改进特性：嵌套 `AGENTS.md` 支持（Nested AGENTS.md support）

现已支持在子目录中使用嵌套的 `AGENTS.md`。你可以在项目的任意子目录中放置 `AGENTS.md` 文件；当处理该目录或其子目录中的文件时，相应的规则将被自动应用。

这使得你可以根据当前所处的代码库区域，对 Agent 指令进行更细粒度的控制：

```text
project/
  AGENTS.md              # 全局指令
  frontend/
    AGENTS.md            # 前端专用指令
    components/
      AGENTS.md          # 组件专用指令
  backend/
    AGENTS.md            # 后端专用指令
```

嵌套 `AGENTS.md` 文件中的指令会与父目录的指令合并，且**位置更具体（更靠近目标文件）的指令优先**。

---

## 用户规则（User rules）

User Rules 是在 `Customize → Rules` 中定义的全局偏好设置，应用于你的全部项目。它们由 Agent（Chat）使用，非常适合设定偏好的沟通风格或通用编码习惯：

```text
请以简洁的风格回复，避免不必要的重复或填充性套话。
```

---

## 常见问题解答（FAQ）

**为什么我的规则没有生效？**
请检查规则类型。对于「智能应用」（Apply Intelligently），请确认已定义了 `description`；对于「应用于特定文件」（Apply to Specific Files），请确认文件模式与所引用的文件相匹配。

**规则能否引用其他规则或文件？**
可以。通过路径提及文件（例如 `@service-template.ts`），当该规则生效且 Agent 需要其内容时，Agent 会调用自身工具去读取该文件。文件内容不会被内联到提示词中，因此若某段内容必须始终驻留于上下文中，请直接粘贴进规则正文（参阅上文「在规则中引用文件」一节）。你也可以在对话中通过 `@` 提及规则以手动应用它们。

**我能在对话中创建规则吗？**
可以，你可以直接要求 Agent 为你创建一条新规则。

**规则会影响 Tab 补全或其他 AI 功能吗？**
不会。规则不会影响 Tab 补全或其他 AI 功能。

---

## 相关内容（Related）

- 规则帮助（Rules help）

最后更新：2026 年 11 月 25 日
