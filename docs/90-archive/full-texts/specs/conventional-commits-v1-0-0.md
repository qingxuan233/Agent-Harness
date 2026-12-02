# 约定式提交规范 1.0.0（Conventional Commits 1.0.0）

> 原文存档：[英文原件](../../originals/spec-convcommits.md) ｜ 归档性质：完整汉化规范全文（供人类深度学习参考）

为提交信息（Commit Messages）赋予人类可读与机器可解析语义的轻量化规范。

---

## 摘要（Summary）

约定式提交规范（Conventional Commits）是一种建立在提交信息之上的轻量级约定。它提供了一套简明规则，用于构建清晰明确的提交历史，从而更易于在此之上编写自动化工具。该规范通过在提交信息中描述所做的**新特性（features）**、**缺陷修复（fixes）**以及**破坏性变更（breaking changes）**，与语义化版本控制（SemVer）无缝衔接。

提交信息应当采用如下结构：

```text
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

即：`<类型>[可选作用域]: <描述>`、空行、`[可选正文]`、空行、`[可选脚注]`。

一次提交包含以下结构要素，用于向软件库的使用方传达变更意图：

- **`fix`**：类型为 `fix` 的提交用于修补代码库中的缺陷（对应语义化版本控制中的 `PATCH` 修订号递增）。
- **`feat`**：类型为 `feat` 的提交用于向代码库引入新功能（对应语义化版本控制中的 `MINOR` 次版本号递增）。
- **`BREAKING CHANGE`**：在脚注中包含 `BREAKING CHANGE:`，或在类型/作用域之后紧跟 `!` 的提交，代表引入了破坏性 API 变更（对应语义化版本控制中的 `MAJOR` 主版本号递增）。`BREAKING CHANGE` 可作为任何类型提交的一部分。
- 除 `fix:` 与 `feat:` 之外，规范允许使用其他类型；例如 `@commitlint/config-conventional`（基于 Angular 提交约定）推荐使用 `build:`、`chore:`、`ci:`、`docs:`、`style:`、`refactor:`、`perf:`、`test:` 等类型。
- 除 `BREAKING CHANGE: <description>` 之外，还可提供其他脚注，其格式遵循类似于 `git trailer` 的约定。

约定式提交规范不强制规定上述额外类型；除非它们包含 `BREAKING CHANGE`，否则在语义化版本控制中没有隐含的版本升降效果。

可在提交类型后附带**作用域（scope）**以提供额外上下文信息；作用域须置于圆括号内，例如：`feat(parser): add ability to parse arrays`。

---

## 示例（Examples）

### 包含描述与破坏性变更脚注的提交信息

```text
feat: allow provided config object to extend other configs

BREAKING CHANGE: `extends` key in config file is now used for extending other config files
```

### 使用 `!` 提醒关注破坏性变更的提交信息

```text
feat!: send an email to the customer when a product is shipped
```

### 同时包含作用域与 `!` 以提醒破坏性变更的提交信息

```text
feat(api)!: send an email to the customer when a product is shipped
```

### 同时包含 `!` 与 `BREAKING CHANGE` 脚注的提交信息

```text
feat!: drop support for Node 6

BREAKING CHANGE: use JavaScript features not available in Node 6.
```

### 不含正文的提交信息

```text
docs: correct spelling of CHANGELOG
```

### 包含作用域的提交信息

```text
feat(lang): add Polish language
```

### 包含多段正文与多个脚注的提交信息

```text
fix: prevent racing of requests

Introduce a request id and a reference to latest request. Dismiss
incoming responses other than from latest request.

Remove timeouts which were used to mitigate the racing issue but are
obsolete now.

Reviewed-by: Z
Refs: #123
```

---

## 规范条款（Specification）

本文档中的关键词「必须（MUST）」、「严禁 / 不得（MUST NOT）」、「必需（REQUIRED）」、「应当 / 应（SHALL）」、「不应（SHALL NOT）」、「应该 / 建议（SHOULD）」、「不建议（SHOULD NOT）」、「推荐（RECOMMENDED）」、「可以 / 可（MAY）」以及「可选（OPTIONAL）」均应按照 RFC 2119 的定义进行解释。

1. 每次提交**必须（MUST）**以一个类型（type）作为前缀，该类型由名词构成（如 `feat`、`fix` 等），其后紧跟**可选（OPTIONAL）**的作用域（scope）、**可选（OPTIONAL）**的 `!`，以及**必需（REQUIRED）**的结尾冒号和空格。
2. 当提交为应用程序或软件库添加新功能时，**必须（MUST）**使用 `feat` 类型。
3. 当提交代表应用程序中的缺陷修复时，**必须（MUST）**使用 `fix` 类型。
4. 在类型之后**可以（MAY）**提供一个作用域。作用域**必须（MUST）**由一个名词构成，用于描述代码库中的某个部分，并用圆括号括起，例如：`fix(parser):`。
5. 在类型/作用域前缀的冒号和空格之后，**必须（MUST）**紧接着填写描述（description）。描述是对代码变更的简短摘要，例如：`fix: array parsing issue when multiple spaces were contained in string`。
6. 在简短描述之后**可以（MAY）**提供更长的提交正文（body），用于补充代码变更的上下文信息。正文**必须（MUST）**在描述之后空一行开始。
7. 提交正文是自由格式的，**可以（MAY）**由任意数量、以换行符分隔的段落组成。
8. 在正文之后空一行，**可以（MAY）**提供一个或多个脚注（footer）。每个脚注**必须（MUST）**由一个词元标识（word token）构成，后跟 `:<空格>` 或 `<空格>#` 分隔符，再后跟一个字符串值（该设计灵感来源于 `git trailer` 约定）。
9. 脚注的词元标识**必须（MUST）**使用连字符 `-` 代替空白字符，例如 `Acked-by`（此举有助于将脚注区段与多段落正文区分开来）。唯一的例外是 `BREAKING CHANGE`，它也**可以（MAY）**作为一个整体词元标识使用。
10. 脚注的值**可以（MAY）**包含空格与换行符；当解析器检测到下一个合法的脚注「词元/分隔符」对时，当前脚注的解析**必须（MUST）**终止。
11. 破坏性变更（Breaking changes）**必须（MUST）**在提交的类型/作用域前缀中标明，或作为一条记录出现在脚注中。
12. 若作为脚注包含，破坏性变更**必须（MUST）**由全大写文本 `BREAKING CHANGE` 构成，后跟冒号、空格及描述文本，例如：`BREAKING CHANGE: environment variables now take precedence over config files.`。
13. 若在类型/作用域前缀中标明，破坏性变更**必须（MUST）**通过在 `:` 之前紧贴放置一个 `!` 来指示。若使用了 `!`，则脚注区段中的 `BREAKING CHANGE:` **可以（MAY）**省略，且提交描述**应当（SHALL）**用于说明该破坏性变更。
14. 在提交信息中**可以（MAY）**使用除 `feat` 和 `fix` 之外的其他类型，例如：`docs: update ref docs`。
15. 组成约定式提交的各信息单元**严禁（MUST NOT）**被工具实现方按大小写敏感处理，唯一的例外是 `BREAKING CHANGE`，它**必须（MUST）**为全大写。
16. 当作为脚注中的词元标识使用时，`BREAKING-CHANGE` **必须（MUST）**与 `BREAKING CHANGE` 具有完全同等的语义。

---

## 为何使用约定式提交（Why Use Conventional Commits）

- 自动生成变更日志（CHANGELOG）。
- 自动判定语义化版本号的递增幅度（基于已合入提交的类型）。
- 向团队成员、公众及其他利益相关方清晰传达变更的性质。
- 自动触发构建与发布流程。
- 让人们更容易为项目做出贡献，使他们能够浏览并理解结构更清晰的提交历史。

---

## 常见问题（FAQ）

### 在项目初始开发阶段应如何处理提交信息？

我们建议按照「产品已经发布」的规范来对待提交历史。通常情况下，总会有人（即便只是同团队的软件开发者）正在使用你的软件，他们同样需要了解哪些问题被修复了、哪些接口发生了破坏性变化等。

### 提交标题中的类型应该大写还是小写？

任何大小写形式均可使用，但最好在项目内保持风格一致。

### 如果一次提交同时符合多个提交类型，该如何处理？

尽可能回退并拆分为多次独立提交。约定式提交的一大价值正是促使我们做出组织更清晰、粒度和职责更单一的提交（Commit）与拉取请求（PR）。

### 这会不会阻碍快速开发与高速迭代？

它阻碍的是「无序式的盲目赶工」，而能帮助你在多个项目与多元贡献者协作的长期演进中保持真正的高速推进。

### 约定式提交是否会导致开发者因局限于既有类型而限制其提交内容的种类？

约定式提交确实会鼓励我们更多地做出诸如缺陷修复（`fix`）这类明确类型的提交；除此之外，本规范的灵活性完全允许你的团队自定义专属类型，并随着时间推移演进调整这些类型。

### 本规范与语义化版本控制（SemVer）有何关联？

`fix` 类型的提交应当转换为 `PATCH`（修订版）发布；`feat` 类型的提交应当转换为 `MINOR`（次版本）发布；无论类型为何，只要包含 `BREAKING CHANGE` 的提交都应当转换为 `MAJOR`（主版本）发布。

### 应如何对约定式提交规范的个人扩展（例如 `@jameswomack/conventional-commit-spec`）进行版本管理？

我们建议使用 SemVer 来发布你对该规范的自定义扩展（我们也鼓励你构建此类扩展！）。

### 如果不小心用错了提交类型，该如何补救？

#### 当你使用了属于规范内但并非正确语义的类型（例如该用 `feat` 却写成了 `fix`）

在合并或发布该错误提交之前，我们建议使用 `git rebase -i` 编辑修改提交历史。若已完成发布，则需根据你所采用的工具链与流程采取相应的清理补救措施。

#### 当你使用了不属于规范的类型（例如把 `feat` 误拼为 `feet`）

在最坏情况下，即使有一条不符合约定式提交规范的提交落库，也并非世界末日——它仅仅意味着该提交会被基于本规范的自动化工具忽略。

### 是否要求所有项目贡献者都必须使用约定式提交规范？

不需要！如果你采用基于 Git 压缩合并（Squash）的工作流，主维护者（Lead Maintainers）可以在合并时统一清理并规范化提交信息——完全不给偶尔参与的贡献者增加额外负担。一种常见的工作流是：配置 Git 托管系统自动压缩来自 Pull Request 的全部提交，并弹出表单供主维护者填写符合规范的合并提交信息。

### 约定式提交如何处理回退（Revert）提交？

代码回退的情况往往较为复杂：你是在回退多个提交吗？如果你回退了一个新特性，下一次发布是否应该改作补丁版本（Patch）？

约定式提交并未刻意强制定义回退行为的统一标准，而是将空间留给工具链作者，使其能够利用类型与脚注的灵活性自行设计回退处理逻辑。

一种推荐做法是使用 `revert` 类型，并在脚注中引用被回退的提交哈希（SHA）：

```text
revert: let us never again speak of the noodle incident

Refs: 676104e, a215868
```
