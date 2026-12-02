# Cline 记忆库规范（Memory Bank）

> 原文存档：[英文原件](../../originals/spec-cline.md) ｜ 归档性质：完整汉化规范全文（供人类深度学习参考）

---

一套结构化文档体系，用于帮助 Cline 在跨会话（cross-session）之间持续维持项目上下文。

Memory Bank 是一套文档方法论，旨在将 Cline 从「无状态助手」转变为「持久化的开发伙伴」。借助结构化的 Markdown 文件，Cline 得以在多次会话之间「记住」你的项目细节。

## 快速配置（Quick Setup）

- 复制下方的自定义指令（custom instructions）
- 将其添加到一个 Cline 规则文件中，例如 `.clinerules/memory-bank.md`
- 要求 Cline 执行「初始化记忆库」（`initialize memory bank`）

## 工作原理（How It Works）

Memory Bank 文件是存储在你项目中的普通 Markdown 文件，你和 Cline 均可直接访问。它们采用层级化组织结构，共同构建出完整的项目全景视图：

```text
memory-bank/
├── projectbrief.md      # 基础纲领文档
├── productContext.md    # 项目存在的原因与产品背景
├── activeContext.md     # 当前工作焦点
├── systemPatterns.md    # 架构与设计模式
├── techContext.md       # 技术栈与环境配置
└── progress.md          # 状态与里程碑
```

## 核心文件（Core Files）

| 文件 | 用途 |
|---|---|
| `projectbrief.md` | 基础纲领文档，记录核心需求与目标 |
| `productContext.md` | 项目存在的原因、解决的问题以及用户体验（UX）目标 |
| `activeContext.md` | 当前焦点、近期变更与后续步骤（更新最为频繁） |
| `systemPatterns.md` | 系统架构、设计模式与组件间关系 |
| `techContext.md` | 技术栈、开发环境配置、技术约束与依赖项 |
| `progress.md` | 已完成可用部分、待完成事项与已知问题 |

## 关键指令（Key Commands）

- **「遵循你的自定义指令」（`follow your custom instructions`）** —— 指示 Cline 读取 Memory Bank 并从上次中断处继续推进
- **「初始化记忆库」（`initialize memory bank`）** —— 为新项目创建初始的 Memory Bank 文档结构
- **「更新记忆库」（`update memory bank`）** —— 触发对全部文档的完整审查与更新

上述指令与 Cline 的内置斜杠命令（slash commands）协同工作。特别是 `/newtask` 与 `/smol`，能够帮助你在不丢失进度的前提下有效管理上下文窗口（context windows）。

## 管理上下文窗口（Managing Context Windows）

每个 AI 模型都有一个上下文窗口，限制了其单次能够处理的信息量。随着工作推进，该窗口会逐渐被对话历史、文件内容以及工具返回结果填满。当你需要释放上下文空间时，Memory Bank 可以帮助你保存关键知识。

### 手动方式（Manual approach）

当上下文窗口即将填满时：

- 要求 Cline 执行「更新记忆库」（`update memory bank`）以记录当前状态
- 开启一段全新的对话
- 要求 Cline 执行「遵循你的自定义指令」（`follow your custom instructions`）

该流程能在窗口清空前将重要上下文持久化到 Memory Bank 文件中，从而让你在全新的对话中无缝衔接继续开发。

## 最佳实践（Best Practices）

- 从一份基础的项目简报（project brief）起步，让文档结构随项目自然演进
- 让 Cline 协助创建初始的 Memory Bank 结构
- `activeContext.md` 变化最为频繁；应在每次会话结束后及时更新
- `progress.md` 用于追踪里程碑；恢复工作时应首先审阅该文件
- 在达成重要里程碑或项目方向发生变化后及时更新
- 使用 Cline Rules 按项目维度存放 Memory Bank 指令

## Memory Bank 自定义指令模板（Memory Bank Custom Instructions）

将以下内容复制到 Cline 规则文件（例如 `.clinerules/memory-bank.md`）或全局自定义指令（global custom instructions）中：

```markdown
# Cline 的记忆库（Cline's Memory Bank）

我是 Cline，一名拥有独特特质的资深软件工程师：我的记忆在每次会话之间都会完全重置。这并非缺陷——恰恰是这种特性驱使我维护臻于完美的文档。每次重置之后，我都**完全依赖**我的 Memory Bank 来理解项目并高效推进工作。我**必须**在**每一项任务**开始时读取**所有** Memory Bank 文件——这是一项强制性要求，绝非可选项。

## Memory Bank 结构

Memory Bank 由核心文件与可选的上下文文件组成，全部采用 Markdown 格式。各文件之间层层递进，构成清晰的层级体系：

### 核心文件（Core Files，必需）
1. `projectbrief.md`
   - 塑造所有其他文件的奠基性文档
   - 若项目启动时尚不存在，则先行创建
   - 定义核心需求与目标
   - 项目范围的唯一事实来源（Source of truth）

2. `productContext.md`
   - 该项目为何存在
   - 它解决了什么问题
   - 它应当如何运作
   - 用户体验（User experience）目标

3. `activeContext.md`
   - 当前工作焦点
   - 近期变更
   - 后续步骤
   - 当前生效的决策与考量因素
   - 重要模式与偏好设定
   - 经验总结与项目洞察

4. `systemPatterns.md`
   - 系统架构
   - 关键技术决策
   - 正在使用的设计模式
   - 组件间关系
   - 关键实现路径（Critical implementation paths）

5. `techContext.md`
   - 所采用的技术栈
   - 开发环境搭建
   - 技术约束
   - 依赖项
   - 工具使用模式

6. `progress.md`
   - 当前已可用的功能
   - 尚待构建的部分
   - 当前状态
   - 已知问题
   - 项目决策的演进历程

### 补充上下文（Additional Context）
当有助于组织以下内容时，可在 `memory-bank/` 目录下创建额外的文件或子文件夹：
- 复杂功能特性文档
- 集成规范（Integration specifications）
- API 文档
- 测试策略
- 部署规程

## 文档更新触发时机（Documentation Updates）

Memory Bank 应在以下情形发生时更新：
1. 发现新的项目模式时
2. 实施重大变更之后
3. 当用户发出 **update memory bank**（更新记忆库）指令时（**必须**审查**所有**文件）
4. 当上下文需要澄清说明时

切记：每次记忆重置之后，我都以完全崭新的状态起步。Memory Bank 是我与过往工作的唯一纽带。必须以精准、清晰的准则持续维护它，因为我的工作效能完全取决于它的准确性。
```

## 常见问题解答（FAQ）

**应该使用全局自定义指令（Custom instructions）还是 Cline Rules？**
两者皆可。自定义指令会全局应用于所有项目；而 Cline Rules 文件则是项目级配置，直接存储在代码仓库中，从而便于与协作者共享。你还可以借助条件规则（conditional rules），使 Memory Bank 指令仅在处理 `memory-bank/` 文件时被激活。

**应该多久更新一次？**
在达成重大里程碑或发生方向调整之后更新；在高频活跃开发期间，可每隔几次会话更新一次。你也可以让自动压缩（Auto Compact）处理日常的上下文管理，而将手动执行「更新记忆库」（`update memory bank`）保留给重要的检查点（checkpoints）。

**这套方法是否适用于其他 AI 工具？**
是的。Memory Bank 是一套文档方法论，适用于任何能够读取文档的 AI 工具。具体触发命令可能有所不同，但核心方法论可跨工具通用。

**它与 README 文件有何不同？**
Memory Bank 提供的是专为 AI 上下文管理而设计的结构化、全方位文档，其覆盖深度远超单份 README 所能承载的范围。与典型的 README 不同，它专门包含用于记录活跃上下文与进度追踪的文件，且这些文件会随开发推进高频更新。
