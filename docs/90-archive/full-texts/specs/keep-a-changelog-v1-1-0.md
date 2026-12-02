# Keep a Changelog v1.1.0 完整规范

> 原文存档：[英文原件](../../originals/spec-kac.md) ｜ 归档性质：完整汉化规范全文（供人类深度学习参考）

---

# 维护一份变更日志（Keep a Changelog）

## 别让你的朋友把 Git 日志直接倒进变更日志里。（Don’t let your friends dump git logs into changelogs.）

版本：1.1.0

---

## 一、标准变更日志模板与完整范例（CHANGELOG.md）

# Changelog

本项目的所有重要变更都将记录在此文件中。

本格式基于 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)，
且本项目遵循[语义化版本控制（Semantic Versioning）](https://semver.org/spec/v2.0.0.html)。

## [Unreleased]

## [1.1.2] - 2024-09-27

### Added（新增）

- v1.1 德语翻译。
- v1.1 意大利语翻译。
- v1.1 简体中文翻译。
- v1.1 波斯语翻译。
- v1.1 波兰语翻译。
- v1.1 斯洛文尼亚语翻译。
- v1.1 繁体中文翻译。
- v1.1 西班牙语翻译。
- v1.1 巴西葡萄牙语翻译。
- v1.1 捷克语翻译。
- v1.1 罗马尼亚语翻译。
- v1.1 瑞典语翻译。
- v1.1 乌克兰语翻译。
- v1.1 韩语翻译。
- v1.1 印度尼西亚语翻译。

### Fixed（修复）

- 改进法语翻译。
- 改进荷兰语翻译。

## [1.1.1] - 2023-03-05

### Added（新增）

- v1.1 阿拉伯语翻译。
- v1.1 法语翻译。
- v1.1 荷兰语翻译。
- v1.1 俄语翻译。
- v1.1 日语翻译。
- v1.1 书面挪威语（Norwegian Bokmål）翻译。
- v1.1「不一致的变更」（Inconsistent Changes）一节的土耳其语翻译。
- 默认优先展示各语言当前可用的最新版本。
- 展示可用翻译的总数量（迄今已达 26 种！）。
- 将所有链接集中收纳至 `/data/links.json` 以便统一维护更新。

### Fixed（修复）

- 改进法语翻译。
- 改进印度尼西亚语（id-ID）翻译。
- 改进波斯语翻译。
- 改进俄语翻译。
- 改进瑞典语标题。
- 改进简体中文（zh-CN）翻译。
- 改进法语翻译。
- 改进繁体中文（zh-TW）翻译。
- 改进西班牙语（es-ES）翻译。
- 修复荷兰语翻译中的折叠菜单问题。
- 补齐每条变更记录末尾缺失的句号。
- 修复 1.1 版本页面中缺失的徽标（logo）。
- 当译文并非对应最新版本时展示提示公告。
- 修复多处失效链接、页面版本号标注及缩进问题。

### Changed（变更）

- 升级依赖项：Ruby 3.2.1、Middleman 等。

### Removed（移除）

- 未使用的 `normalize.css` 文件。
- 每个翻译文件中各自重复定义的相同链接。
- 英文版本重复的索引文件。

## [1.1.0] - 2019-02-15

### Added（新增）

- 丹麦语翻译。
- 格鲁吉亚语翻译。
- 在「不良实践」中新增「变更日志不一致」一节。

### Fixed（修复）

- 意大利语翻译。
- 印度尼西亚语翻译。

## [1.0.0] - 2017-06-20

### Added（新增）

- 由 [@tylerfortune8] 设计的全新视觉标识。
- 版本导航功能。
- 在历史版本页面中添加指向最新发布版本的链接。
- 「为什么需要维护变更日志？」一节。
- 「谁需要变更日志？」一节。
- 「如何编写一份变更日志？」一节。
- 「常见问题解答」一节。
- 在「如何编写一份变更日志？」下新增「指导原则」子节。
- 来自 [@tianshuo] 的简体中文与繁体中文翻译。
- 来自 [@mpbzh] 与 [@Art4] 的德语翻译。
- 来自 [@azkidenz] 的意大利语翻译。
- 来自 [@magol] 的瑞典语翻译。
- 来自 [@emreerkan] 的土耳其语翻译。
- 来自 [@zapashcanon] 的法语翻译。
- 来自 [@Webysther] 的巴西葡萄牙语翻译。
- 来自 [@amielucha] 与 [@m-aciek] 的波兰语翻译。
- 来自 [@aishek] 的俄语翻译。
- 来自 [@h4vry] 的捷克语翻译。
- 来自 [@jkostolansky] 的斯洛伐克语翻译。
- 来自 [@pierceh89] 的韩语翻译。
- 来自 [@porx] 的克罗地亚语翻译。
- 来自 [@Hameds] 的波斯语翻译。
- 来自 [@osadchyi-s] 的乌克兰语翻译。

### Changed（变更）

- 统一使用 `changelog` 而非 `change log`，以符合更普遍的拼写习惯。
- 基于当前英文版本 0.3.0 起实行版本编号，以帮助各语种译者保持内容同步。
- 重写「是什么让独角兽哭泣？（不良示例）」一节。
- 重写「忽视废弃通知（Ignoring Deprecations）」子节，阐明理想的处理场景。
- 完善「提交日志差异（Commit log diffs）」子节，进一步论证为何不应直接使用提交日志。
- 将「为什么大家不能直接用 `git log diff`？」与「提交日志差异」两节合并。
- 修正简体中文与繁体中文翻译中的拼写错误。
- 修正巴西葡萄牙语翻译中的拼写错误。
- 修正土耳其语翻译中的拼写错误。
- 修正捷克语翻译中的拼写错误。
- 修正瑞典语翻译中的拼写错误。
- 改善法语翻译的措辞表达。
- 修正德语翻译的措辞与拼写问题。

### Removed（移除）

- 移除关于 `changelog` 与 `CHANGELOG` 命名的讨论章节。

## [0.3.0] - 2015-12-03

### Added（新增）

- 来自 [@aishek] 的俄语（RU）翻译。
- 来自 [@tallesl] 的巴西葡萄牙语（pt-BR）翻译。
- 来自 [@ZeliosAriex] 的西班牙语（es-ES）翻译。

## [0.2.0] - 2015-10-06

### Changed（变更）

- 移除仅限于「开源」的排他性表述，因为本规范能够同等惠及「开源」与「闭源」项目。

## [0.1.0] - 2015-10-06

### Added（新增）

- 回答「是否应当重写变更日志？」。

### Changed（变更）

- 加强反对直接使用提交日志（commit logs）的论证。
- 开始严格遵循 [SemVer]（语义化版本规范）。

## [0.0.8] - 2015-02-17

### Changed（变更）

- 更新所有 README 示例中的年份，使其保持一致。
- 勉强停止只调侃英国人的日期写法，毕竟世界上大多数地区写日期的方式都很奇怪。

### Fixed（修复）

- 修正近期 README 修改中的拼写错误。
- 更新过时的未发布版本差异对比链接。

## [0.0.7] - 2015-02-16

### Added（新增）

- 添加相关链接，并明确指出日期格式采用 ISO 8601。

### Changed（变更）

- 澄清了「是否存在标准的变更日志格式？」一节的阐述。

### Fixed（修复）

- 使用脚注式链接修复指向版本标签对比 URL 的 Markdown 链接。

## [0.0.6] - 2014-12-12

### Added（新增）

- 在 README 中新增关于「被撤回（yanked）」版本的说明章节。

## [0.0.5] - 2014-08-09

### Added（新增）

- 在发布标题上添加指向版本标签（version tags）的 Markdown 链接。
- 新增 `Unreleased`（未发布）章节，用于归集尚未发布的变更并鼓励在正式发版前持续记录变更笔记。

## [0.0.4] - 2014-08-09

### Added（新增）

- 更清晰地阐释文件本身（`CHANGELOG`）与其功能（「变更日志 / the change log」）之间的区别。

### Changed（变更）

- 全站统一改用 `change log` 而非 `CHANGELOG` 指代变更日志概念，以区分文件实体与文件用途（即记录变更）。

### Removed（移除）

- 移除 `CHANGELOG` 中的空章节，因为空章节会占用过多篇幅并在文件中制造过多噪声。读者可以自然地推断：未出现的分类之所以被省略，正是因为该版本在该分类下没有任何值得记录的变更。

## [0.0.3] - 2014-08-09

### Added（新增）

- 新增「我为什么要关心变更日志？」一节，其中提及了 *The Changelog* 播客节目。

## [0.0.2] - 2014-07-10

### Added（新增）

- 补充关于推荐采用按时间倒序（reverse chronological）排列发布版本的说明。

## [0.0.1] - 2014-05-31

### Added（新增）

- 创建本 `CHANGELOG` 文件，期望其能成为一个标准化开源项目 `CHANGELOG` 的持续演进范本。
- 添加 `CNAME` 文件以启用 GitHub Pages 自定义域名。
- `README` 现已收录关于 `CHANGELOG` 常见问题的解答。
- 收录正面示例与基础编写指南，包括规范的日期格式。
- 收录反面示例：「是什么让独角兽哭泣？（What makes unicorns cry?）」。

[unreleased]: https://github.com/olivierlacan/keep-a-changelog/compare/v1.1.2...HEAD
[1.1.2]: https://github.com/olivierlacan/keep-a-changelog/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/olivierlacan/keep-a-changelog/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/olivierlacan/keep-a-changelog/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/olivierlacan/keep-a-changelog/compare/v0.3.0...v1.0.0
[0.3.0]: https://github.com/olivierlacan/keep-a-changelog/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/olivierlacan/keep-a-changelog/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/olivierlacan/keep-a-changelog/compare/v0.0.8...v0.1.0
[0.0.8]: https://github.com/olivierlacan/keep-a-changelog/compare/v0.0.7...v0.0.8
[0.0.7]: https://github.com/olivierlacan/keep-a-changelog/compare/v0.0.6...v0.0.7
[0.0.6]: https://github.com/olivierlacan/keep-a-changelog/compare/v0.0.5...v0.0.6
[0.0.5]: https://github.com/olivierlacan/keep-a-changelog/compare/v0.0.4...v0.0.5
[0.0.4]: https://github.com/olivierlacan/keep-a-changelog/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/olivierlacan/keep-a-changelog/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/olivierlacan/keep-a-changelog/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/olivierlacan/keep-a-changelog/releases/tag/v0.0.1
[SemVer]: https://semver.org
[@tylerfortune8]: https://github.com/tylerfortune8
[@tianshuo]: https://github.com/tianshuo
[@mpbzh]: https://github.com/mpbzh
[@Art4]: https://github.com/Art4
[@azkidenz]: https://github.com/azkidenz
[@magol]: https://github.com/magol
[@emreerkan]: https://github.com/emreerkan
[@zapashcanon]: https://github.com/zapashcanon
[@Webysther]: https://github.com/Webysther
[@amielucha]: https://github.com/amielucha
[@m-aciek]: https://github.com/m-aciek
[@aishek]: https://github.com/aishek
[@h4vry]: https://github.com/h4vry
[@jkostolansky]: https://github.com/jkostolansky
[@pierceh89]: https://github.com/pierceh89
[@porx]: https://github.com/porx
[@Hameds]: https://github.com/Hameds
[@osadchyi-s]: https://github.com/osadchyi-s
[@tallesl]: https://github.com/tallesl
[@ZeliosAriex]: https://github.com/ZeliosAriex

---

## 二、规范正文与指导原则

### 什么是变更日志？（What is a changelog?）

变更日志（changelog）是一个包含项目每个版本所有**重要变更（notable changes）**的文件，这些变更经过人工精选并按时间顺序排列。

### 为什么要维护变更日志？（Why keep a changelog?）

为了使用户和贡献者能够清晰、准确地了解项目在每一次发布（或版本）之间究竟发生了哪些重要变更。

### 谁需要变更日志？（Who needs a changelog?）

**人**需要。无论是软件消费者还是开发者，软件的最终使用者都是关心软件内部变化的人类。当软件发生变动时，人们希望知道变更的**原因（why）**与**方式（how）**。

### 如何编写一份优秀的变更日志？（How do I make a good changelog?）

#### 指导原则（Guiding Principles）

- **变更日志是写给人看的，而不是写给机器看的。**
- **每一个版本都应当有一条独立的条目。**
- **相同类型的变更应当归类分组。**
- **版本号与各个章节应当是可链接的（linkable）。**
- **最新版本置于最上方。**
- **每个版本的发布日期都应当明确标出。**
- **明确声明项目是否遵循语义化版本控制（Semantic Versioning）。**

#### 变更类型（Types of changes）

- **`Added`**（新增）：用于记录新添加的功能特性。
- **`Changed`**（变更）：用于记录对现有功能的修改。
- **`Deprecated`**（废弃）：用于记录即将被移除的功能。
- **`Removed`**（移除）：用于记录已经被移除的功能。
- **`Fixed`**（修复）：用于记录任何缺陷（bug）修复。
- **`Security`**（安全）：用于记录安全漏洞相关的修复与公告。

### 如何降低维护变更日志的工作量？（How can I reduce the effort required to maintain a changelog?）

在文件顶部始终保留一个 `Unreleased`（未发布）章节，用于持续追踪即将到来的变更。

这有两个核心作用：

- 人们可以提前看到即将发布的版本中预计包含哪些变更；
- 到了正式发版时，只需将 `Unreleased` 章节下的变更直接移入新发布的版本号章节即可。

### 变更日志也会写得很糟糕吗？（Can changelogs be bad?）

会的。以下是几种让变更日志沦为无效甚至有害信息的常见反模式：

#### 提交日志差异（Commit log diffs）

将提交日志差异直接当作变更日志是一个糟糕的主意：里面充斥着大量噪声——诸如合并提交（merge commits）、标题含糊不清的提交、文档微调等。

单次提交（commit）的目的是记录源代码演化过程中的某一步骤；有些项目会整理提交历史，有些则不会。

而变更日志条目的目的，则是记录往往横跨多个提交的**值得关注的差异**，并将其清晰地传达给最终用户。

#### 忽视废弃通知（Ignoring Deprecations）

当用户从一个版本升级到另一个版本时，任何可能产生破坏性影响的变动都应当显而易见。理想情况下，用户应当能够先升级到一个列出废弃项（deprecations）的版本，移除已废弃的用法，然后再升级到这些废弃项被正式移除的版本。

哪怕你什么其他内容都不写，至少也要在变更日志中明确列出所有废弃项、移除项以及任何破坏性变更（breaking changes）。

#### 令人困惑的日期格式（Confusing Dates）

世界各地的地区性日期格式差异极大，很难找到一种对所有人都直观友好的本地格式。采用类似 `2017-07-17` 这种格式的优势在于它遵循从大到小的单位顺序：**年、月、日**。这种格式也不会像某些把月和日对调的地区格式那样产生歧义性重叠。基于上述原因，加之该格式本身即为 ISO 标准（ISO 8601），它成为了变更日志条目的推荐日期格式。

#### 不一致的变更记录（Inconsistent Changes）

一份只记录部分变更的变更日志，其危害程度不亚于完全没有变更日志。虽然许多细微改动并不相关——例如在所有场景下都记录删除一个空格并无必要——但任何重要变更都必须写入变更日志。如果记录标准前后不一致，用户可能会误以为这份变更日志就是唯一的权威事实来源（single source of truth）——而它本就应当是。能力越大，责任越大——拥有一份优秀的变更日志，意味着你必须始终如一地持续更新它。

此类反模式远不止这些。欢迎通过提交 Issue 或 Pull Request 协助我收集更多反模式。

---

### 常见问题解答（Frequently Asked Questions）

#### 是否存在标准的变更日志格式？（Is there a standard changelog format?）

严格来说没有。过去存在 GNU changelog 风格指南，或仅有两段话篇幅的 GNU NEWS 文件「指南」，但两者要不不够完善，要不流于简陋。

本项目旨在成为一套更好的变更日志约定。它源于对开源社区优秀实践的长期观察与提炼。

欢迎一切建设性的批评、讨论与改进建议。

#### 变更日志的文件应该叫什么名字？（What should the changelog file be named?）

将其命名为 `CHANGELOG.md`。部分项目会使用 `HISTORY`、`NEWS` 或 `RELEASES`。

虽然人们很容易觉得文件名无关紧要，但何必人为增加最终用户稳定找到重要变更记录的难度呢？

#### 如何看待 GitHub Releases？（What about GitHub Releases?）

这是一个很棒的机制。Releases 可以通过手动编写发行说明，或拉取带附注的 Git 标签信息（annotated git tag messages），将简单的 Git 标签（例如名为 `v1.0.0` 的标签）转化为内容丰富的发行说明。

但 GitHub Releases 创建的是一种**不可移植**的变更日志，仅能在 GitHub 平台语境下展示给用户。虽然也可以将其排版得非常接近 Keep a Changelog 格式，但往往需要额外折腾。

此外，目前 GitHub Releases 在界面上的可发现性也不如典型的大写根目录文件（如 `README`、`CONTRIBUTING` 等）那样对最终用户友好。另一个小问题是，其界面目前并不直接提供相邻两个发行版之间的提交日志对比链接。

#### 变更日志可以被程序自动解析吗？（Can changelogs be automatically parsed?）

这比较困难，因为人们遵循着千差万别的文件格式与命名方式。

`Vandamme` 是 Gemnasium 团队开发的一个 Ruby gem，能够解析许多（但并非全部）开源项目的变更日志。

#### 如何处理被撤回的发布版本？（What about yanked releases?）

被撤回的版本（yanked releases）是指因严重缺陷或安全问题而不得不下架的版本。这类版本往往甚至不会出现在变更日志中——但它们**应当**出现。你应当按照如下方式展示它们：

```markdown
## [0.0.5] - 2014-12-13 [YANKED]
```

`[YANKED]` 标签之所以如此醒目是有原因的：让用户注意到该版本已被撤回至关重要。同时由于它被方括号包裹，也更便于程序化解析。

#### 是否应当重写变更日志？（Should you ever rewrite a changelog?）

当然可以。改善变更日志总是有充分理由的。我经常向缺少维护的开源项目提交 Pull Request，为其补全遗漏版本的变更记录。

另外，你也可能事后发现自己在某个版本的说明中遗漏了对破坏性变更的交代。在这种情况下，及时更新补充变更日志显然非常重要。

#### 我该如何参与贡献？（How can I contribute?）

本文档并非绝对真理；它是我经过审慎思考后形成的观点，并汇集了诸多参考信息与范例。

之所以公开它，是因为我希望整个社区能够就此达成共识。我相信讨论过程本身与最终结果同样重要。

因此，请踊跃参与贡献！

---

### 对谈交流（Conversations）

我曾受邀做客 *The Changelog* 播客节目，探讨为什么维护者与贡献者应当重视变更日志，以及发起本项目的初衷。
