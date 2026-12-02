# Claude Code 最佳实践

> 原文存档：[英文原件](../../originals/spec-claudecode.md) ｜ 归档性质：完整汉化规范全文（供人类深度学习参考）

让 Claude Code 发挥更大效用：告诉 Claude 它「看不见」的信息，为它提供可运行的验证检查，并用机制强制约束那些不允许有例外的铁律。

Claude Code 的默认设计理念是：在绝大多数场景下，哪怕你在全新会话中不做任何前置配置、只输入一句直白的提示词，它也能直接做出正确的事情。例如：

- 为了让命令无需你逐条人工审批即可运行，新建终端与 VS Code 会话默认以 **Auto 模式（自动模式）** 启动；
- 为了在并行处理独立子任务的同时保持主对话聚焦，Claude 会自动委派给子智能体（Subagents），仅在必要时向你确认；
- 为了让长程会话持续运转而无需人工干预，系统会在上下文窗口填满前自动执行上下文压缩（Compaction）。

本文档聚焦于「当默认行为不足以满足需求时应当如何处理」。这类情况通常源于你的项目中存在**仅凭阅读代码无法获知**的知识、规范或约束：

- 仅存在于某人脑海中的部署流程；
- 绝不允许被读取的敏感文件；
- 任何工作被认定为完成之前必须通过的验证检查；
- 必须严格控制在上限以内的预算额度。

任何默认配置都无法预先知晓你项目的这些特质，因此在这方面投入少量配置将会带来极高回报。

当一次会话没有按预期推进时，原因几乎总是以下四类之一：

- Claude 构建出的东西与你的设想不符，或者每次开启新会话都不得不重新摸索同一事实——它缺少了仅靠读代码库无法获取的信息。请参阅下文「告诉 Claude 它看不见的信息」。
- Claude 宣称已完成任务但实际并未达标，通常是因为它缺乏手段来检验自己的工作成果。请参阅下文「为 Claude 提供可运行的验证检查」。
- Claude 做了仓库中绝对禁止的事情，或跳过了必须每次执行的步骤——单靠提示词无法保证这两点。请参阅下文「强制执行不允许例外的规则」。
- Claude 确实把事情做对了，但耗费了与任务价值不相称的时间、Token 或权限确认弹窗。请参阅下文「调整默认配置」。

「让 Claude 无人值守运行」一节将上述四点原则延伸至无人工看管的后台运行场景；「你可以停止沿用的旧习惯」一节则列出了伴随当前模型能力演进已不再必要的过时建议。

团队级配置部署请参阅独立文档：《为组织配置 Claude Code》。

---

## 确定性与非确定性指令

你提供给 Claude Code 的每一条指令都属于以下两类之一：

- **非确定性指令（Non-deterministic）**：你写下指令，由 Claude（模型本体）读取并理解，包括提示词、`CLAUDE.md` 或技能（Skill）。模型会自行判断如何处理这些信息。它通常能遵循你的要求，且当前模型擅长在上下文很少时理解意图，但**并不保证** 100% 严格遵守。
- **确定性指令（Deterministic）**：你配置规则，由 Claude Code（即驾驭框架 / Harness）强制执行，包括钩子（Hook）、拒绝规则（Deny rule）或托管配置（Managed setting）。无论模型作何决定，Claude Code 都会每次刚性执行。

Claude Code 中的大多数控制维度都同时具备这两种形态：

| 控制维度 | 非确定性（由 Claude 自主决定） | 确定性（由 Claude Code 强制执行） |
|---|---|---|
| 做什么（What to do） | 你的提示词、`CLAUDE.md`、Claude 自行触发的技能 | Hooks（钩子），以及仅允许由你手动启动的技能 |
| 能触碰什么（What it can touch） | Auto 模式的分类器（Classifier） | Deny 拒绝规则、严格模式（Strict mode）沙箱、托管配置 |
| 何时算完成（When it's done） | 要求提供证据、`/goal`、`/code-review` | 单元测试、类型检查（typecheck）、Stop 钩子、CI |
| 花费多少（How much it spends） | 推理力度（Effort level）、Claude 自身节奏 | 配合 `-p` 使用 `--max-turns` 或 `--max-budget-usd`、设定的消费上限 |
| 谁拍板（Who has the last word） | Claude 对所做改动的总结报告 | 分支保护规则（Branch protection）、人工审批合并 |

在大多数情况下，你应当让 Claude 自主决策。几乎每一条工程规范都有例外情况，而当前模型非常擅长阅读眼前的实际代码并判断某条规范是否适用当前情境——面对真实代码时，Claude 做出的权衡通常比你预先写死的规则更恰当。

**确定性机制**则专用于那些无论模型如何判断都「必须每次发生（或绝不允许发生）」的刚性约束。这些约束未必是惊天动地的大事——Auto 模式本身就已经拦截了诸如生产环境发布或强推覆盖他人提交之类的极端风险操作。需要确定性机制兜底的，往往是你项目特有的具体规则，哪怕再细微也无妨：

- 绝不编辑 `src/gen/` 下自动生成的客户端代码；
- 创建新文件后务必运行许可证头（license-header）注入脚本。

你当然可以把这两条写进 `CLAUDE.md` 或提示词里，Claude 几乎每次都会照做。但无论你措辞多么强烈，某一个回合里 Claude 是否真的遵守，决定权依然在模型手中。

如果你不断在 `CLAUDE.md` 中对同一句话加重语气，而 Claude 依然偶有遗漏，这就是一个明确信号：**这句话应该放进 Hook 里**。反之亦然：如果你为纯属风格偏好的事项配置了 Hook，请果断删掉它们，把裁量权还给 Claude。

---

## 告诉 Claude 它看不见的信息

只写下那些 Claude 无法通过阅读代码库发现的信息，或者它每次开启新会话都不得不花时间重新摸索的事实。

Claude 在开始每项任务时都会主动阅读你的代码，且当前模型极其擅长此道。它们能迅速掌握文件布局、代码约定、测试框架以及现有组件的构建方式——通常比你口头解释还要快。这意味着，你原本想在文档里苦口婆心写给它的内容，其实 Claude 早已通过读代码知道了。

它真正看不到的，是那些**从未写进代码库**的信息：

- 团队在会议中拍板的技术决策；
- 只存在于某位成员脑海中的部署步骤；
- 集成测试运行所依赖的环境变量。

还有另一类信息：虽然存在于仓库中，但每次都要花好几分钟深挖才能定位，导致 Claude 在每个新会话开局时都得重复挖掘一遍。

在为 Claude 写下任何说明文字之前，先用这两个问题检验一遍：

1. 它能通过阅读代码找到这项信息吗？
2. 它实际上真的会主动去查阅吗？

如果两项答案均为「是」，就把它删掉。

### 编写具体的提示词

具体的提示词之所以有效，原因完全相同：它向 Claude 提供了代码里原本没有的增量信息。如果你在开局就指明目标文件、描述故障现象并定义清楚「修好」的标准，通常能省去后续多轮纠偏。

对于两种同样合理的技术方案之间的偏好选择，也是同样道理：Claude 无法从代码里读出你的偏好，因此如果你在乎它选哪一种，请一开始就明确说明。

| 避免这样写 | 建议改写为 |
|---|---|
| `"fix the login bug"` | `"users report login fails after the session times out. look at token refresh in src/auth/, write a failing test that reproduces it, then fix it"`（用户反馈会话超时后登录失败。请检查 `src/auth/` 中的令牌刷新逻辑，先编写一个能复现该问题的失败测试，再修复它） |
| `"add a calendar widget"` | `"follow the pattern in HotDogWidget.php and build a calendar widget that lets you pick a month and page between years. no new libraries"`（遵循 `HotDogWidget.php` 的实现模式构建一个日历组件，支持选择月份及跨年翻页，不得引入新的第三方库） |

如果你手头已经有了 Claude 所需的原始材料，直接交给它，不要费力转述：

- **文件**：输入 `@` 加文件路径，即可在消息中直接引入文件内容；
- **图片**：直接将设计稿或报错截图粘贴到提示词中；
- **命令输出**：通过 Shell 管道直接传入，例如 `cat error.log | claude -p "what's going on here"`。

诸如 `think step by step`（一步步思考）或 `be thorough`（务必全面）之类的措辞，如今只是普通提示文本，而非能触发特殊模式的关键字。控制 Claude 思考深度的主要开关是 **推理力度（effort level）**，下文「调整模型与推理力度」一节将详述。这类措辞或许能在当前推理力度内微调其输出倾向，但无法突破该档位上限。

有一句短语至今依然十分管用，那就是 `be ambitious`（放开手脚做 / 追求完整度）。Claude 倾向于保守理解需求、只实现满足字面请求的最小可用版本，因为它并不知道你实际期望有多完整。当你希望得到包含边界情况处理与自然延伸功能的完整版本时，请明说：

```text
build the settings page from the mockup. be ambitious: empty and error states, the save flow wired up, keyboard navigation, not just the layout
```
（参考译文：基于设计稿构建设置页。请追求完整度：涵盖空状态与错误状态、接通保存流程、支持键盘导航，而不仅仅是静态布局。）

这是在向 Claude 明确「需求边界」——只有你知道的业务范围，而不是单纯催促它多思考。

而当你处于探索阶段、而非修复某个明确问题时，像 `what would you improve in this file?`（你觉得这个文件有哪些可改进之处？）这样宽泛的提示词完全可行。只是后续推进过程中你需要多做几次纠偏，这本身就是合理的权衡。

### 先与 Claude 头脑风暴

当你自己还没完全想清楚要什么时，不必非得在发提示词之前就梳理出全部细节。相反，你可以让 Claude 反过来采访你：

```text
I want to add rate limiting to the public API but haven't thought it through yet. Interview me until you could write the spec, then write it to SPEC.md.
```
（参考译文：我想为公开 API 增加限流功能，但还没想透彻。请向我提问访谈，直到你掌握足够信息能够编写规范为止，然后将其写入 `SPEC.md`。）

Claude 会针对你尚未敲定的细节抛出选择题：按用户限流还是按 API Key 限流、超限请求如何处置、哪些范围不在本期实现内。它会持续追问，直到所有答案足以拼出一份完整规范。

一旦 `SPEC.md` 生成，**开启一个全新会话**基于它开始编码——这样开发阶段就能以干净上下文（Clean Context）和白纸黑字的完成定义（Definition of Done）起步。此后，它也是你在「为 Claude 提供可运行的验证检查」阶段引导审查者进行对照验收的核心依据。

### 保持 `CLAUDE.md` 简短精炼

Claude Code 会在每次会话中加载 `CLAUDE.md`，这意味着其中的每一行文字都会在每一项任务中占据 Claude 的一部分注意力——无论它与当前任务是否相关。因此，只有当该文件仅保留 Claude 无法从代码本身推断出的**非显性增量（Non-Obvious Deltas）**时，它的效用才最高：

- **在本仓库中如何验证工作**：准确的测试、类型检查与 Lint 命令，以及如何单独运行某一个测试文件；
- **代码中具有误导性的区域**：随处可见但新代码绝不可效仿的旧模式，或者看似废弃实则仍在运行的目录；
- **未记录在代码中的团队决策**：团队选定的错误处理工具、部署运作方式、哪些变更需要数据库迁移审查；
- **任何你已经被迫纠正过两次的事项**。

一份经得起上述检验的 `CLAUDE.md` 应当非常精炼：

`CLAUDE.md`：
```markdown
# Commands
- Install: pnpm install
- Run one test file: pnpm vitest run path/to/file.test.ts
- Typecheck: pnpm tsc --noEmit

# Conventions
- Use the error helpers in src/lib/errors.ts, never throw raw strings
- src/legacy/ is still live but don't copy its patterns into new code

# Gotchas
- Integration tests need DATABASE_URL set, see .env.example
```

在会话中，可运行 `/context all` 来确认 Claude 已正确加载该文件。

请注意：示例中的 `Typecheck` 一行**仅写明了命令本身**。Claude 需要知道这条命令，才能在开发过程中随时自检。如果你还希望 Claude Code 在结束前**强制要求**类型检查通过，那是 `Stop` 钩子的职责。在 `CLAUDE.md` 里写上一句 `Always typecheck before you finish`（结束前务必运行类型检查），在绝大多数时候管用，但无法保证每一次都生效。

你不必从零手写 `CLAUDE.md`：

- `/init` 会基于你的代码库自动生成一份初始版本。生成之后，你的主要工作就是**做减法删行**。记忆管理指南建议将其控制在 200 行以内；
- `/doctor` 会针对任何 Claude 原本就能从代码自行看出的内容给出删减建议；
- `/doctor prompt-audit` 会标记出面向早期旧模型编写的指令、指向已不存在文件的引用，以及相互矛盾的条目。

你的个人偏好应写入 `CLAUDE.local.md` 而非 `CLAUDE.md`，并将前者加入 `.gitignore` 以避免提交至公共仓库。

如果 Claude 屡次忽略 `CLAUDE.md` 中的某一行，加上 `IMPORTANT` 往往无济于事。原因只有两个：要么文件已经冗长到该行被淹没，要么这条规则本身属于「不允许例外」的硬约束——如果是后者，它就该放进 Hook。

### 将规则限定在代码库的局部作用域

如果某条规则仅适用于代码库的特定子目录，请将其放入 `.claude/rules/` 并配置 `paths:` 过滤条件，使其仅在 Claude 实际操作该区域时加载。例如，下面这份 `.claude/rules/api.md` 仅针对 `src/api/` 下的 TypeScript 文件生效：

`.claude/rules/api.md`：
```markdown
---
paths:
  - "src/api/**/*.ts"
---
- Validate request bodies with the zod schemas in src/api/schemas/, don't hand-roll checks
- Every new endpoint needs an entry in openapi.yaml, CI fails without it
```

### 将团队作业程序沉淀为技能（Skills）

能力更强的模型掌握更多通用工程知识，但它仍然不知道你们团队如何发版、应急排障手册（runbook）写了什么，或者你们要求如何撰写 API 文档。这类流程性知识应当写入技能（Skill）：即保存在 `.claude/skills/<name>/SKILL.md` 中的标准作业程序或团队专属知识。

对于此类内容，Skills 对上下文的开销也远低于 `CLAUDE.md`。对于允许 Claude 自行触发的技能，模型在每个会话中只会看到其名称与简短描述（渐进披露），仅当任务确实需要时才读取完整正文。这样，一份冗长的发版规程放在技能里，绝不会像放在 `CLAUDE.md` 中那样拖累一个毫不相干的缺陷修复任务。

`CLAUDE.md` 的极简原则同样适用于 Skills：只写下 Claude 无法自行发现的内容。

对于会产生外部副作用的工作流（例如真正执行一次版本发布），请添加 `disable-model-invocation: true`。这样 Claude 便无法擅自触发该技能，只有当你亲自输入 `/release` 时才会执行。保存为 `.claude/skills/release/SKILL.md` 的示例如下：

`.claude/skills/release/SKILL.md`：
```markdown
---
name: release
description: Cut a new release. Bumps the version, writes the changelog entry, tags it and pushes the tag so CI can publish.
disable-model-invocation: true
---
1. Make sure you're on main with a clean tree. If not, stop and ask.
2. Run `pnpm changeset version` and commit the result.
3. Summarize the PRs merged since the last tag into CHANGELOG.md, one line each, user-facing changes only.
4. Tag `v<new version>` and push the tag. CI publishes from there, never publish from your machine.
```

### 接入 Claude 所需的外部工具

Claude 看不见的另一部分信息完全存在于代码库之外的系统，例如你的问题追踪系统（Issue Tracker）或错误监控面板。如果该系统提供了 CLI 工具，这通常是最省事的接入途径。例如只要本机安装了 `gh` 并已登录，Claude 无需你多做任何解释就能自行创建 Pull Request 并读取评审意见。面对它未曾见过的 CLI 工具，只需引导它查看 `--help` 即可。

对于没有 CLI 的外部系统，可以使用 **MCP（Model Context Protocol）**。在终端中添加 MCP 服务器：

```bash
claude mcp add --transport http notion https://mcp.notion.com/mcp
```

随后该服务器会在会话内的 `/mcp` 中列出。需要注意：已连接的 MCP 服务器即便在当前未使用时，也会将它们的工具名称与说明注入上下文，因此及时关闭当前不需要的服务器十分划算。

此外，如果你使用强类型语言开发，接入**代码智能（code intelligence）插件**可以让 Claude 直接跳转到符号定义，而无需翻遍大量文件去搜索定位。

---

## 为 Claude 提供可运行的验证检查

Claude 会在「工作看起来已经完成」时停下来。如果你没有给它提供任何能客观判定工作是否真正完成的运行手段，「看起来完成」就是它唯一的判断依据。在实践中，这相当于把**你**变成了人工测试套件，于是每一个潜在错误都会一直潜伏，直到你偶然发现为止。

如果你为它提供某种能返回明确 `pass` 或 `fail` 结果的检查（反馈传感器），Claude 就能自己闭环。它做出修改、运行检查；一旦发现报错，便读取输出并自行修复，随后再次运行检查。

**给 Claude 一项可以运行并返回通过/失败信号的检查工具。一旦拥有它，Claude 就能自主推进到底，你再也不必紧盯着屏幕。**

只要 Claude 能够读取执行结果，检查形式几乎不限：

- 一份测试文件；
- 构建命令的退出码（exit code）；
- 代码静态检查器（Linter）；
- 将实际输出与预设夹具（fixture）做比对的校验脚本；
- 将浏览器渲染截图与设计稿进行对比。

如果你的代码库已经具备上述检查之一，那么 `CLAUDE.md` 中最有价值的一行，就是运行它的那条命令。

检查的严格程度完全由你掌握，从「由 Claude 自行裁决」到「由 Claude Code 强制兜底」构成完整谱系：

- **写在提示词中**：`run the auth tests after, and keep going until they pass`（改完后运行鉴权测试，持续修改直到全部通过）。何时算满意由 Claude 自己判断。无需任何前置配置，任何任务立即可用。
- **设定为目标（Goal）**：`/goal all tests in tests/auth pass and lint is clean`（目标：`tests/auth` 下所有测试通过且 Lint 无警告）。该指令会设定一个由独立判别模型在每轮结束时对照对话进行核验的条件，未达标前 Claude 会被持续推回继续工作。日常交互会话中很少需要此项，它主要服务于无人值守的后台长程任务——在此类运行中，Claude 有时会在仍有未竟事项时输出一段进度总结便提前收尾，而 `/goal` 会将其打回继续执行。
- **配置为 `Stop` 钩子**：每当 Claude 试图结束当前回合时，`Stop` 钩子就会运行你的脚本；若脚本以退出码 `2` 退出，便会强制打回令其继续干活。该机制由 Claude Code（驾驭框架）刚性执行，因此在类型检查通过或达到拦截上限之前，回合绝不会终止。下文附有具体配置示例。
- **交由未参与编写的第三方审查**：在终端中运行 `/code-review`，系统会启动一个从未见过原对话历史的全新子智能体（Subagent）来审查 Diff。它不会受到「产出这段代码时的推理惯性」影响。

无论采用哪种方式，都请要求 Claude **出示证据**：实际运行的命令及其完整输出，或直观截图。单凭一句「所有测试均已通过」几乎不提供任何有效信息，而且直接阅读输出比你自己重新跑一遍命令快得多。对于你未能实时盯盘的后台会话而言，这些记录更是你唯一可靠的验真依据。

当 Claude 宣称大功告成后，你还可以在会话中运行 `/verify`，让 Claude 实际构建并运行应用、直接审视运行结果。这一步能捕捉到单元测试与类型检查往往遗漏的真实运行时缺陷。

### 对照你的规范文档进行审查

如果你更希望代码审查紧扣你的设计方案核验，而不是漫无目的地泛泛找 Bug，请亲自撰写审查提示词：

```text
use a subagent to review the rate limiter diff against SPEC.md, check every requirement is implemented and the listed edge cases have tests, report gaps that affect correctness and skip style
```
（参考译文：使用子智能体对照 `SPEC.md` 审查限流器模块的改动 Diff，核查每一项需求是否均已实现、列出的边界情况是否均有对应测试覆盖；仅报告影响正确性的缺口，跳过代码风格问题。）

切勿删掉末尾那句「跳过代码风格问题（`skip style`）」。被要求去「找茬」的审查者总能挑出点毛病。如果你对它指出的每条意见都照单全收地修改，最终往往会堆砌出多余的抽象层，以及针对根本不可能发生的极端场景的冗余测试。

### 用 `Stop` 钩子强制执行检查

将类型检查规则落地为 `Stop` 钩子，只需在 `.claude/settings.json` 中写入几行配置。退出码 `2` 代表「拦截此次停止」。命令打印到标准错误输出（`stderr`）的内容会被直接回传给 Claude，作为告知其尚不能结束回合的理由，这正是下面将编译器输出重定向至 `stderr`（`1>&2`）的原因：

`.claude/settings.json`：
```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          { "type": "command", "command": "pnpm tsc --noEmit 1>&2 || exit 2" }
        ]
      }
    ]
  }
}
```

要验证该钩子是否生效，只需让 Claude 做一个会破坏类型系统的改动：它不会直接宣布结束，而是会收到返回的编译器报错，并持续修复直至 `tsc` 通过。如果该钩子连续拦截了 8 次停止企图且期间未发生任何工具调用，Claude Code 将覆盖下一次拦截并强行结束当前回合。如需调高此上限，可设置环境变量 `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`。

---

## 强制执行不允许例外的规则

如果某件事情必须每次都发生，请将其配置为 **Hook（钩子）**、**Deny rule（拒绝规则）** 或 **Managed setting（托管配置）**。`CLAUDE.md` 仅用于存放指导性准则，Claude 被允许在具体语境下自行判断某条准则是否适用。

以你可能写在今天 `CLAUDE.md` 中的三条规则为例：`Never read .env`（绝不读取 `.env`）、`Always run the formatter after editing`（编辑后务必运行格式化工具）、`Don't touch the migrations folder`（不要改动 `migrations` 目录）。Claude 几乎每次都会乖乖照办。但对于那些连「几乎每次」都远远不够的零容忍要求，请把它们从 `CLAUDE.md` 移出，放进由 Claude Code（驾驭框架）亲自执行的配置中。自此之后，执行结果便不再取决于模型是否记得或作何判断。

### 用钩子（Hooks）强制执行固定步骤

Hooks 会在 Claude 执行循环的固定节点触发你定义的动作：工具调用之前或之后、Claude 尝试结束回合时、会话启动时等。该动作可以是：

- 一条 Shell 命令（最常见场景）；
- 向某个 HTTP 端点发送 POST 请求；
- 调用你某个 MCP 服务器上的工具；
- `prompt` 或 `agent` 类型的钩子——由另一个模型来做裁决。

`prompt` 或 `agent` 钩子本质上是让另一个模型做判断，因此同样**不是确定性的**。若要实现真正的刚性强制，请使用 `command`、`http` 或 `mcp_tool` 钩子，并加上 `onFailure: "block"`——这样即便钩子本身崩溃或超时，对应动作也会被一并阻断。举例而言，对于提交前扫描密钥泄露的钩子，你宁可阻止本次提交，也绝不愿在扫描器宕机时让未扫描的提交溜过去。

下面是将「编辑后自动格式化」规则落地为 `PostToolUse` 钩子的示例。它会在每次 `Edit` 或 `Write` 操作完成后自动运行；Claude 是否记得这条规范已不再重要，因为执行者根本不是 Claude：

`.claude/settings.json`：
```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "f=$(jq -r '.tool_input.file_path') && npx prettier --write --ignore-unknown \"$f\"" }
        ]
      }
    ]
  }
}
```

要验证这个钩子，可以让 Claude 往一个受 Prettier 管理的文件里写入一行缩进混乱的代码。你会看到落盘保存后的文件缩进已被自动修正。

至于保护 `migrations/` 目录的规则，则可以写成一个 `PreToolUse` 钩子：凡是目标路径位于 `migrations/` 下的工具调用，一律以退出码 `2` 退出阻断。你甚至不必亲自手写这段配置：直接对 Claude 下达提示词 `write a hook that blocks edits to the migrations folder`（写一个阻止编辑 migrations 目录的钩子），然后运行 `/hooks` 查看生成结果即可。不过也要注意克制，切勿滥用：钩子只服务于「零例外」的铁律，而像 `Prefer named exports`（优先使用具名导出）这类偏好总会存在合理例外，因此仍应留在 `CLAUDE.md` 中。

### 用权限规则与沙箱限制访问边界

权限规则（Permission rules）决定了允许 Claude 运行、读取和抓取哪些资源。`deny` 拒绝规则在**所有**权限模式下均强制生效，包括 `auto` 与 `bypassPermissions`——这正是 `.env` 禁读规则理应安放的位置：

`.claude/settings.json`：
```json
{
  "permissions": {
    "allow": ["Bash(pnpm tsc --noEmit)"],
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)", "Read(./.env.local)", "Read(./secrets/**)"]
  }
}
```

要测试 `deny` 规则，只需让 Claude 用 `Read` 工具打开 `.env`，Claude Code 会直接拦截该调用。

需要了解权限规则匹配的是**工具调用本身**，而非抽象意图，因此认清其边界十分重要：

- Claude Code 也会将 `Read` 规则延伸应用于部分等效 Bash 命令（例如 `cat .env`）；
- 但该规则无法拦截某个**间接打开该文件的脚本**；
- 针对某域名的 `WebFetch` 拒绝规则，若未开启沙箱，并不会阻止通过 `curl` 访问同一域名。

若要在操作系统层面硬性约束文件系统或网络访问权限，请在会话中输入 `/sandbox` 开启沙箱。沙箱会在 macOS、Linux 与 WSL2 上严格隔离 Claude 执行的 Shell 命令，并同步继承你的 `Read` 拒绝规则与 `WebFetch(domain:...)` 规则；因此对于任何安全敏感场景，建议**同时启用**权限规则与沙箱。

默认情况下，被沙箱拦截的命令仍可由 Claude 请求在沙箱外重试（该请求会走常规人工权限审批流）。在 `/sandbox` 的 Overrides 标签页中开启 **Strict sandbox mode（严格沙箱模式）** 可彻底关闭此类沙箱外重试通道。

再次提醒：Auto 模式本质上是由分类器模型对每个动作做风险评估，而非硬规则。它在绝大多数场景下表现出色，但正如所有主观判断一样，仍存在误判可能。你可以微调其风险判定边界，组织管理员也可以彻底禁用它——因此，真正「绝不允许」的红线必须放进 `deny` 规则或 Hooks 中。

### 选择规则的作用域与受众

规则存放在哪个文件中，决定了它对谁生效：

- **`.claude/settings.local.json` 与 `~/.claude/settings.json`**：仅属于你个人。当你在弹窗中选择「Yes, and don't ask again（允许且不再询问）」时，Claude Code 会将该条放行规则写入本地个人配置文件。
- **`.claude/settings.json` 及其中的 Hooks**：属于代码仓库。一旦提交入库，便对该仓库的所有协作者生效。其中的 `deny` 规则立即生效；`allow` 规则需待每位协作者确认该文件夹的工作区信任（trust dialog）弹窗后生效，且工作区信任同样决定了 Hooks 何时开始在对方机器上执行。
- **Managed settings（托管配置）**：属于整个组织。通过管理后台、MDM 或 `managed-settings.json` 文件下发，任何个人配置文件均无法覆盖它——这使其成为安全团队部署强制安全策略的唯一可靠位置。如果你负责为团队统一配发这些规则，请参阅《为组织配置 Claude Code》。

无论作用于哪一层级，请务必**保持强制规则集合精简**。每一条 Hook 与 Deny 规则都难免偶尔误伤正常操作，而且每一条都需要有人长期维护。如果你发现仓库里已经堆了四十条强制规则，那么其中绝大多数很可能只是本该交由 Claude 自行权衡的偏好而已。

---

## 调整默认配置

在任务耗费的时间、Token 或人工打断次数尚未明显超出合理范围之前，默认配置完全足够好用。一旦发现开销异常，首先在会话中运行 `/usage` 查看资源究竟消耗在了哪里。

一个新会话在启动时已经为你做好了以下几项默认设定：

- 交互式终端与 VS Code 会话默认处于 **Auto 模式**；
- 在绝大多数订阅方案与服务商下，默认使用 **Claude Opus 5.5** 并采用 **medium（中等）** 推理力度；
- 当识别到合适场景时，自动将子任务委派给子智能体（Subagents）；
- 随着对话增长，自动执行上下文压缩（Compaction）。

绝大多数时候你根本无需操心这些设定。而当某个任务确实成本过高时，症结通常就出在这四项之一。

### 调整权限模式

权限光谱的两端各自伴随着不同代价：

- **Manual mode（手动模式）**：每一处文件编辑和每一条非只读命令都需要你亲自批准。虽然安全，但连续审批十次之后，你往往会开始不看内容直接一路放行；而且只要你离开键盘，任务就会彻底停滞。
- **`bypassPermissions`**：自动放行除 `deny` 与 `ask` 规则之外的一切操作——这仅在用完即弃的隔离容器中才合理。

**Auto mode（自动模式）** 居于两者之间，也是交互式终端与 VS Code 会话的默认起点。Claude 无需频繁停下等待常规授权即可顺畅工作，同时由一个独立的分类器模型在动作执行前按固定顺序进行安全审计。它重点聚焦于那些你会希望人类出手拦下的高危行为：

- `curl | bash` 管道远程执行；
- 生产环境部署与数据库迁移；
- 强制推送（force push）覆盖他人工作成果；
- 将敏感数据外发至外部端点；
- 看起来并非由你下达、而是由 Claude 读到的外部文本（提示词注入）所驱动的动作。

当 Auto 模式拦截某个动作时，你会收到通知，该动作也会出现在 `/permissions` 的 `Recently blocked`（近期拦截）列表中，你可以在那里手动批准，让 Claude 重试该动作。如果连续发生 3 次拦截（或累计达到 20 次），Auto 模式会自动暂停并退回由你逐一审批。

同时，沙箱仍会继续约束其所包裹的所有 Shell 命令。

你也可以直接在对话中告诉它 `don't push until I've reviewed`（在我审阅前不要推送），分类器会将这句话视作拦截信号。不过这毕竟仍是模型在读取对话记录做判断，而且一旦会话发生上下文压缩，这句话就可能被摘要淡化——因此真正关键的红线仍然应该写入 `deny` 规则。

相反的问题是：分类器反复拦截你本地环境中完全常规的合法操作。与其每次手动点允许，不如将其加入 `autoMode.allow`，或在配置中用自然语言描述你受信任的基础设施。这里填写的是简洁英文描述而非正则模式，`/auto-mode-setup` 还能根据你的项目与近期会话为你自动起草 `environment` 部分：

`~/.claude/settings.json`：
```json
{
  "autoMode": {
    "environment": [
      "$defaults",
      "Source control: github.com/example-org and every repo under it",
      "Trusted internal domains: *.internal.example.com"
    ],
    "allow": [
      "$defaults",
      "Deploying to the staging namespace is fine, it's isolated from production and resets nightly"
    ]
  }
}
```

请务必在你配置的每一个列表中保留 `"$defaults"`——一旦遗漏，你的自定义条目将**替换**而非**追加**该列表的内置规则，从而可能意外丢失 `environment` 中的内置上下文、`allow` 中的默认豁免，以及 `soft_deny` 中对强制推送和生产部署的拦截保护。此外，`autoMode` 配置块必须放在 `~/.claude/settings.json` 而非项目级配置中，因为分类器会忽略项目级配置里的 `autoMode`。

如果你更希望每一处改动和命令在执行前都先经你过目，可在会话中按 `Shift+Tab` 循环切换权限模式（包含 Manual 模式），或在启动时直接运行 `claude --permission-mode manual`。如果 Manual 模式下询问过于频繁，运行 `/fewer-permission-prompts` 可自动扫描你近期的对话记录，提取常见的只读 Bash 与 MCP 调用，并将其加入 `.claude/settings.json` 的放行白名单。

### 调整模型与推理力度

**推理力度（Effort）** 是控制 Claude 思考时长的主开关，它已经取代了过去人们靠提示词措辞来调节思考深度的大部分做法。Claude Fable 5.2、Opus 5.5、Sonnet 5.5 与 Haiku 5.5 默认均设为 `medium`，对于范围清晰的日常功能开发已绰绰有余。在会话中使用 `/effort` 调整力度的典型时机如下：

- **调高至 `/effort high` 或 `/effort xhigh`**：当正确性高度依赖于容易被忽略的隐蔽边界时——例如排查他人代码中的深层 Bug、修复时好时坏的脆弱测试（flaky test），或是修改数据 Schema 并需要找出所有读取旧结构的代码路径。此时 Claude 在作答前会检查更多边界条件、执行更充分的自我核验，额外的时间与 Token 正是花在这里。
- **调低至 `/effort low`**：当你正处于高频交互试错阶段且每一步结果都会亲自把关时——例如头脑风暴、搭建初版草稿，或跨几个文件做批量重命名。Claude 会更快给出起点方案，既然你每一步都在亲自掌舵，多余的冗长推演除了增加等待毫无益处。
- **把 `max` 留给硬骨头**：专用于你想放手让 Claude 独立啃下的高难度问题（例如深挖安全漏洞）。在常规任务上启用 `max` 容易导致过度思考（overthink），花掉更多成本，却未必产出比 `high` 更好的答案。
- **单回合临时提档**：如果只有下一条消息特别棘手（例如常规工作流中突然冒出一个极难的架构问题），只需在该条提示词中加入 `ultrathink`，即可在不修改全局设置的情况下单次深度推理。

至于模型选择本身：默认的 **Opus 5.5** 能游刃有余地应对绝大多数编程工作，而 **Sonnet** 在常规任务上成本更低。如需切换至 Claude Fable 5.2，可运行 `/model fable`。**Haiku** 则是执行简单外围任务的子智能体的理想之选。各订阅方案与云服务商的完整可用模型列表请参阅《模型配置指南》。

### 了解子智能体（Subagents）的成本与收益

Claude 会在需要时自主向子智能体委派工作：

- 大范围代码库检索会交由内置的 `Explore` 智能体处理；
- 当 Fork 模式开启（默认开启）时，支线任务会被分叉出去执行；
- 启动的子智能体默认在后台运行，因此你的主对话流不会被阻塞。

你很少需要手动要求触发这些机制，但有必要清楚它为你带来了什么、又付出了什么代价。

子智能体在以下场景中物有所值：

- **并行推进相互独立的子任务**，显著缩短整体耗时；
- **隔离海量噪声输出**（如全量测试日志或大范围检索结果），避免其塞满主对话并拖累后续整个会话；
- **获取独立视角的代码审查**——一个从未见过实现过程的新鲜审查者；
- **收敛权限边界**：为特定子任务分配比主会话更少的工具权限，例如一个「只读不可编辑」的专用审查智能体。

子智能体的主要代价在于 **Token 消耗**：每一个子智能体都会发出独立的模型请求，且全部计入与主会话相同的用量配额。有时它也会耗费**额外时间**：一个全新的子智能体必须从头收集主对话早已掌握的上下文，因此对于小任务而言，甚至可能比直接在主会话里完成更慢。

此外，在默认设置下，子智能体使用的是同一个模型（或更小的模型）去处理同一类任务——你从中获得的是**并行度**或**旁观者清的新鲜视角**，而**不会凭空变出更聪明的答案**。

降低子智能体开销的实用技巧：

- **为简单任务指定 `model: haiku`**：如果某子智能体的职责很单纯（例如收集导入某模块的文件列表，或检查文档断链），无需动用大模型，Haiku 的单次请求成本低得多。
- **要求只返回简明摘要**：以免二十条冗长检索结果反过来把你的主上下文塞满。
- **查看 `/usage`**：观测各类子智能体在总用量中的占比，判断哪些真正物有所值。
- **限制自定义子智能体的工具集**：在 `.claude/agents/` 中为审查者仅授予 `tools: Read, Grep, Glob`。如此一来，它便成为一个物理上无法修改任何文件的纯审查智能体——且这一边界由 Claude Code 强制保证，而非靠提示词口头恳求。

该审查者只需一份简短的 `.claude/agents/reviewer.md` 定义文件：

`.claude/agents/reviewer.md`：
```markdown
---
name: reviewer
description: Reviews changed files against the spec they were built from. Use after implementing a feature, before opening the PR.
tools: Read, Grep, Glob
---
You're reviewing code you didn't write. Compare the changed files against the spec you're given,
check that every requirement is implemented and the listed edge cases have tests,
and report only the gaps that affect correctness. Skip style.
```

让 Claude 调用 `reviewer` 对照 `SPEC.md` 审查限流器实现，发现的缺陷缺口便会回传至你的主会话中，由主智能体直接动手修复。

### 控制成本与上下文体量

依托当前大多数模型配备的 1M Token 上下文窗口以及临近上限时的自动压缩机制，你如今很少会真正遇到「上下文彻底耗尽」。但你仍然可能为**根本不需要的冗余上下文**白白买单：每次请求都会发送完整对话历史，因此一个先后堆叠了三个无关任务的会话，到了第四个任务时每一轮都要把前三个任务的历史全部重读一遍。提示词缓存（prompt cache）尚温热时这笔费用有折扣，一旦缓存过期就得按全价计费。

发现开销偏高时，首先运行 `/usage`。在 Pro、Max、Ultra、Team 与 Enterprise 方案中，它会按技能、子智能体、插件与 MCP 服务器逐项拆解用量；当「超长上下文」或「频繁缓存未命中」等模式在总用量中占比超过 10% 时，还会主动发出预警。针对这些情况，常见优化手段如下：

- **在无关任务之间执行 `/clear`**：该操作零成本，且能避免下一个任务持续为上一项任务的历史买单。使用 `/clear oauth-migration` 可在离开前为当前会话命名，方便日后随时切回继续。
- **带聚焦指令执行 `/compact`**：例如 `/compact keep the API changes and the test commands`（压缩上下文，保留 API 变更与测试命令）。需要注意，在超长会话中，`/compact` 本身也是一次大请求——因为它必须通读整段对话才能生成摘要，尤其在缓存已过期之后成本更高。
- **留意后台持续运行的任务**：`/loop` 定时循环、每轮结束后触发的 `/goal` 核验以及 Claude 自行派发的子智能体，即便在你未敲键盘时也在持续发送模型请求。

提示词缓存的有效期在订阅制下约为 1 小时，在 API Key、云服务商或按量计费模式下约为 5 分钟；子智能体的缓存有效期默认同样为 5 分钟（除非手动调整）。在 1 小时缓存模式下，超过约 20 万 Token 的空闲会话会在缓存即将过期前自动执行压缩，因此你午休回来时可以直接基于摘要低成本续跑。不过如果你根本不需要保留历史记录，新开一个干净会话永远是更省钱的选择。

---

## 驾驭与纠偏会话（Steer the session）

紧盯开局第一分钟，一旦发现 Claude 走偏立刻按 `Esc` 打断；连续两次纠偏失败后，果断执行 `/clear` 重写一句更好的提示词，切勿盲目发起第三次纠偏。

再精妙的配置也无法替代「盯紧前 60 秒并在方向不对时果断介入」。控制会话方向只需牢记以下寥寥数个核心操作：

- **`Esc`**：在动作执行中途立即叫停 Claude，同时保留截至该时刻的所有成果，让你无需丢弃已有进度即可重新定向。
- **`/rewind`**（或在空输入框连续按两次 `Esc`）：打开回溯菜单，你可以选择将代码状态、对话历史或两者一并回滚至更早的某次提示节点。这让「先大胆试探激进方案、不行再一键回退」几乎毫无风险。同一菜单还支持在局部对话变得陈旧冗余时，仅对该段历史做摘要压缩。
- **`/clear`**：彻底清零重来。如果你就同一个问题纠正了两次依然不对，第三次纠偏只会让模型在每次请求中继续反复重读那两次失败尝试的污染上下文。此时执行 `/clear`，再把你从失败中学到的约束浓缩进一条全新的高质量提示词里，几乎每次都能立竿见影。

需要留意：检查点（Checkpoints）仅覆盖 Claude 在主会话中使用自身文件工具编辑过的文件，单纯通过 Bash 命令修改的文件不会被自动还原。检查点机制与 Git 是互补协同关系，而非替代 Git。

另外两个实用小命令：`/btw` 允许你临时追问一个快问快答的问题，且不会将这段问答写入主对话历史；对于跨越数天的长周期工作，在会话中运行 `/rename oauth-migration` 为其命名，之后只需在终端执行 `claude --resume oauth-migration` 即可完整恢复该会话（包含检查点状态），而 `claude --continue` 则可直接续接最近一次会话。

---

## 让 Claude 无人值守运行

在放手让任务无人值守运行之前，务必确保它清楚「完成」的标准是什么、拥有自我校验手段，且权限被严格限制在允许触碰的边界内。同时为回合数或费用设定硬上限，并在终点保留人工审批关卡。

当你不在屏幕前盯着时，本文前面提到的每一项原则都会变得更加关键。你实时看管时，Claude 漏掉某条上下文算不上大事——一两轮之内你就能发现并补齐；但如果你睡前启动了一个无人看管的后台任务，没人会去纠正它，第二天早上醒来你可能会发现它基于错误假设苦干了一整晚。

在把某项任务交给无人值守流程之前，请针对该具体任务逐一核对这五个问题：

1. **它知道「完成」长什么样吗？**（例如明确的 `/goal` 条件、设计规范文件，或一个它必须修绿的失败测试。）
2. **它能自己检验工作成果吗？**（完整测试套件、`Stop` 钩子，或独立代码审查步骤。）
3. **它被允许触碰哪些资源？**（权限规则、`dontAsk` 模式、沙箱、隔离 Worktree，以及唯一允许推送的目标分支。）
4. **什么机制能强制叫停它？**（`--max-turns`、`--max-budget-usd` 或账户消费上限。）
5. **产出物去往何处、由谁最终签字放行？**（是生成 PR、评论还是总结报告，并由人工最终审批合并、上线或任何不可逆操作。）

一旦启动步入正轨，Claude 就能独立扛起漫长的执行链路。真正始终掌握在你手中的核心职责有三件：**发起任务、定义本次的完成标准，以及在最后审批合并。**

### 在脚本中以非交互模式运行 Claude

`claude -p "prompt"` 执行一次任务后即退出，这也是将 Claude Code 嵌入 CI 流水线、Git 钩子与 Shell 循环的标准方式。

在脚本化调用中，你几乎总是需要配合以下参数：

- **`--bare`**：跳过你的 Hooks、Skills、Plugins、MCP 服务器以及来自代码仓库和个人主目录的 `CLAUDE.md` 文件；同时不读取你的 `claude.ai` 登录态，鉴权仅来源于 `ANTHROPIC_API_KEY`、通过 `--settings` 传入文件中的 `apiKeyHelper` 或云厂商凭证。
- **`--append-system-prompt`、`--mcp-config` 与 `--settings`**：显式注入该次脚本运行真正必需的配置。注意：在 `--bare` 模式下，通过 `--settings` 传入的 Hooks 同样不会运行；因此若脚本依赖 Hooks，请勿使用 `--bare`。
- **`--allowedTools`** 预先批准该次运行可调用的工具白名单；配合 **`--permission-mode dontAsk`**，则会直接拒绝任何未在白名单中、原本会弹出确认提示的操作。
- **`--output-format json`** 返回便于程序解析的单个 JSON 结果对象；而 **`stream-json` 配合 `--verbose`** 则实时流式输出事件流。

将这些参数组合起来，典型批处理脚本如下所示：

```bash
for file in $(cat files.txt); do
  claude --bare -p "Migrate $file to the new logger API and commit. Reply OK or FAIL." \
    --allowedTools "Read,Edit,Bash(git add *),Bash(git commit *)" \
    --permission-mode dontAsk \
    --max-turns 20
done
```

单次运行结束后，Claude 会回复 `OK` 或 `FAIL`；若触及 `--max-turns` 回合上限，则会以错误状态退出。实战建议：**先拿三个文件试跑**，观察出什么纰漏、打磨修正提示词，然后再全量批跑其余文件。

非交互 `-p` 模式同样支持配合 `--permission-mode auto` 使用 Auto 模式。但在非交互运行中，分类器拦截某一动作时仅拒绝该次操作、Claude 会继续往下走，连续拦截也不会像交互终端那样暂停挂起等待人工介入——在生产批处理中依赖该模式前，请先查阅其阈值在非交互模式下的具体生效规则。

### 基于定时或事件触发自动运行

一旦运行启动，Claude 自己就能搞定余下的全部步骤。它唯一做不到的事就是「自己决定何时启动」——必须有外部触发源：你本人、定时器，或是 CI 检查失败、新 PR 创建等事件。

在已打开的会话内部，可通过 `/loop` 按固定时间间隔重复执行一条提示词：

```text
/loop 15m check CI on this branch, and if it's red pull the failing job's log, fix it and push
```
（含义：每 15 分钟检查当前分支的 CI 状态，若变红则拉取失败任务日志、修复问题并推送。）

需要注意，`/loop` 的每一次触发都会成为同一个会话中的新一轮对话，因此切勿在已经很长的会话中长期挂着循环。如果希望在合上笔记本电脑后任务依然能按计划运行，请使用 `/schedule` 创建运行在云端的定时任务（该功能需要 `claude.ai` 登录态，不支持仅用 API Key）。你还可以直接让 Claude 为你添加 GitHub 事件触发器，或在 `claude.ai/code/routines` 中配置 API 触发器。

在让云端定时任务无人值守运行之前，**务必在 GitHub 上为 `main` 分支配置任务无法绕过的分支保护规则**；并且在彻底放手信任任何新配置的自动化流程之前，先人工盯看前几次实际运行情况。

### 并行运行多个会话

当你手头有多项彼此独立的任务同时推进时，请为每一项分配独立的代码检出工作区（checkout），彻底杜绝文件编辑互相踩踏。在命令行运行 `claude -w feature-auth` 会在一个新的 Git Worktree 中启动会话；桌面端应用支持将多个此类会话并排运行；而云端会话则直接在云端隔离执行，不占用本地机器。

由于 Worktree 是一个全新的代码检出目录，`.env` 等被 `.gitignore` 忽略的文件默认并不存在，依赖包也尚未安装。针对被忽略的配置文件，只需在仓库根目录创建一个 `.worktreeinclude` 文件（语法与 `.gitignore` 一致），列出需要携带的文件，Claude Code 就会在每次创建 Worktree 时自动将其复制进去：

`.worktreeinclude`：
```text
.env
.env.local
config/dev-credentials.json
```

请将 `.worktreeinclude` 严格限制于小文件：该机制执行的是**物理拷贝而非软链接**，如果把 `node_modules` 写进去，每个 Worktree 都会复制一份完整副本。对于大型目录，可使用 `worktree.symlinkDirectories` 配置项建立符号链接；或者干脆把安装命令写进 `CLAUDE.md`，让 Claude 在每次进入新检出目录时自行运行安装。

大多数情况下，你几乎不需要手动清理这些 Worktree：

- 当你退出一个未命名的 Worktree 会话时，只要 `git status` 干净且没有产生新提交，Claude Code 会自动移除它创建的 Git Worktree；若存在改动或你曾用 `-n`、`/rename` 命名过该会话，Claude Code 会先询问你的意见。
- 遗留下来的子智能体与后台会话 Worktree，在超过 `cleanupPeriodDays` 期限且内部无未保存工作时也会被自动清理。

唯一需要你自行手动清理的是 `claude -p --worktree` 启动的非交互任务，因为它在退出时不会交互询问。清理命令为 `git worktree remove <path>`；若 Git 因工作树被锁定而拒绝移除，先执行 `git worktree unlock <path>` 再删除即可。

针对跨大量文件的机械性重构任务，运行 `/batch migrate every handler to the v2 response helpers`（将所有处理器迁移至 v2 响应辅助函数）会将整体工作自动拆分为 5 至 30 个独立单元并向你展示拆分计划。一旦你批准计划，每个单元都会在各自独立的 Worktree 中并行推进，最终分别开启 PR 或汇报执行结果。在终端运行 `claude agents`（目前仍为研究预览特性）则可在一个统一面板中总览本机后台正在运行的所有智能体。

此外，开启第二个独立会话也是最唾手可得的「独立审查者」：让第一个会话编写限流器代码，再开第二个会话审查 `@src/middleware/rateLimiter.ts`——后者完全没有旁观过代码编写过程，而你只需把第二个会话找出的问题粘贴回第一个会话让它修复即可。这与 `/code-review` 原理完全一致，只是由你充当两者之间的消息传话筒。

---

## 你可以停止沿用的旧习惯

下表列出的每一条建议，在当年写就时都是极佳的工程经验——其中绝大多数是为了绕开当时模型尚不具备的能力短板。如今模型已经迎头赶上。如果其中几条仍是你保留至今的肌肉记忆，以下是可以放心舍弃它们的理由：

| 过时建议 | 废弃原因 |
|---|---|
| 「上下文窗口是核心瓶颈，必须极其激进地手动管理」 | 当前主流模型普遍拥有 1M Token 窗口且具备自动压缩能力，真正耗尽窗口已极为罕见。不过在无关任务之间执行 `/clear` 依然值得坚持——聚焦的上下文能换来更高质量的回答，也更省钱。 |
| 「对 Claude 老是漏掉的指令加上 `IMPORTANT` 或全大写强调」 | 早期旧模型有时确实需要靠加重语气来拉高注意力；而当前模型完全能读懂平实直白的语句，堆砌强调词反而更容易诱发机械式的过度执行。如果某条规则真的不可通融，请把它变成 Hook 或 Deny 规则；如果该行只是被埋没在超长文档里，真正需要的是精简文档。 |
| 「用子智能体来保护主上下文窗口不被撑爆」 | 上下文溢出早已不是主要矛盾。子智能体在并行处理、隔离噪声输出以及独立视角审查方面依然价值巨大，但切记每次委派都会产生额外的 Token 开销。 |
| 「把同一项任务外包给子智能体以期获得更聪明的答案」 | 把完全相同的任务丢给子智能体，并不会让模型突然变聪明。引入一个全新的审查者之所以有效，是因为它没见过你之前的推导过程（消除了路径依赖），这与单纯外包干活是两回事。 |
| 「在提示词里写 `think hard`、`think harder` 或 `be thorough`」 | 控制思考深度的真正开关是推理力度（Effort）。上述短语只是普通文本，仅在当前力度档位内轻微提示，并不会真正提升推理上限。不过 `ultrathink` 依然有效：它能在不修改全局 Effort 设置的前提下，单次请求更深度的推理。 |
| 「叮嘱 Claude `keep going`、`loop until done` 或 `don't be lazy`」 | 当前模型对于双方确认过的任务通常能够一以贯之推进到底，这类催促反而更容易引发画蛇添足的过度修改，未必能治好真正的卡壳。真正管用且仍应坚持的是**给 Claude 一项可运行的验证检查**。若某次运行确实中途停下，直接回复 `continue` 即可；若用于无人看管的任务，则应依靠 `/goal` 或 `Stop` 钩子刚性约束。 |
| 「在 `CLAUDE.md` 里事无巨细描述整个架构与目录布局」 | Claude 自己会去读代码库。只写下仓库代码里找不到的那部分信息。 |

如果本指南中的任何其他建议在未来的某一天也开始让你觉得像是在做无用功——那很可能正是它也该被移入上面这张表的信号。

---

## 相关资源

- **Claude Code 工作原理**：核心执行循环、内置工具以及启动时加载的内容；
- **探索上下文窗口**：会话中哪些内容占据了空间，以及它们何时被加载；
- **扩展 Claude Code**：在 Skills、Hooks、MCP、Subagents 与 Plugins 之间做出正确选型；
- **选择权限模式**与**配置细粒度权限**；
- **高效管理用量与成本**；
- **以编程方式运行 Claude Code** 与 **利用云端定时任务实现自动化**；
- **面向团队负责人与管理员**：《为组织配置 Claude Code》。
