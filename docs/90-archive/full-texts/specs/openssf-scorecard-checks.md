# OpenSSF Scorecard 检查项规范文档（Check Documentation）

> 原文存档：[英文原件](../../originals/spec-scorecard.md) ｜ 归档性质：完整汉化规范全文（供人类深度学习参考）

本页面详细描述 OpenSSF Scorecard 的每一项安全检查，包括评分标准、用于提升分数的修复步骤，以及低分所关联的安全风险说明。各检查项处于持续演进之中，社区欢迎反馈；若你有新增检查或检测技术的建议，请参阅上游 [贡献指南](https://github.com/ossf/scorecard/blob/main/CONTRIBUTING.md)。

---

## 1. Binary-Artifacts（二进制产物）

**风险等级**：`High`（高风险——不可审查的代码）

本检查用于判定项目源代码仓库中是否包含由构建生成的（二进制）可执行产物。

在源码仓库中纳入生成的可执行文件会显著增加用户风险。许多编程语言体系都能从源代码生成可执行产物（例如 C/C++ 编译生成的机器码、Java `.class` 文件、Python `.pyc` 文件以及压缩混淆后的 JavaScript）。若源码仓库中包含可执行文件，用户往往会直接使用它们，从而引发多种危险行为。

源码仓库中存在生成可执行（二进制）产物的问题在于：

- **二进制产物无法进行代码审查**，可能混入过时或被恶意篡改的可执行程序。代码审查通常面向源代码而非可执行文件，因为极难审计二进制文件以确保其与源代码完全一致；随着时间推移，仓库中留存的可执行文件也可能不再与源码同步。
- **生成的可执行文件会导致构建生成流程退化萎缩**，最终可能令人无法从源码重新构建出可用的可执行程序。虽然可以通过「经过验证的可重现构建（Verified Reproducible Builds）」来应对此类问题，但当源码仓库中不存放二进制产物时，实现可重现构建会容易得多（因为构建流程更不易退化）。

**Scorecard 允许的情况**：

- 源码仓库中同时作为「可审查源代码」与「可执行文件」的文件，因为此类文件本身可被审查。（部分解释型系统——如许多操作系统 Shell——并不存在与源文件分离的独立生成可执行产物机制。）
- 源码仓库中由其他工具生成的源代码（例如由 `bison`、`yacc`、`flex` 和 `lex` 生成的代码）。生成源码虽存在一定弊端，但通常比二进制产物更容易审查，因此风险较低；此外，外部工具往往也很难准确识别生成的源码。
- 源码仓库中生成的文档。生成文档面向人类读者而非计算机执行，人类可以结合上下文进行甄别评估，因此不构成同等程度的风险。

**修复步骤（Remediation steps）**：

- 从代码仓库中移除生成的可执行产物。
- 改为从源代码进行构建。

---

## 2. Branch-Protection（分支保护）

**风险等级**：`High`（高风险——易受蓄意恶意代码注入攻击）

本检查用于判定项目的默认分支与发布分支是否启用了 GitHub 的[分支保护（Branch Protection）](https://docs.github.com/github/administering-a-repository/defining-the-mergeability-of-pull-requests/about-protected-branches)或[仓库规则集（Repository Rules）](https://docs.github.com/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)设置。分支保护允许维护者定义强制执行特定工作流的规则，例如要求代码进入主分支前必须经过审查或通过特定状态检查，或禁止重写公开提交历史。

> 注：Branch-Protection 检查所查询的以下配置项需要管理员权限令牌（admin token）：`DismissStaleReviews`、`EnforceAdmins`、`RequireLastPushApproval`、`RequiresStatusChecks` 与 `UpToDateBeforeMerge`。若所提供的令牌不具备管理员权限，检查将仅查询非管理员可见的分支设置并仅据此给出结果。不过，上述所有设置均可通过 Repo Rules 获取。`EnforceAdmins` 的计算方式略有不同：如果在任何规则中定义了任意[绕过参与者（Bypass Actors）](https://docs.github.com/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository)，无论其是否为管理员，该项均被判定为 `false`。

不同类型的分支保护分别抵御不同风险：

- **强制代码审查（Require code review）**：
  - 要求至少 1 名审查者，可大幅降低账户失陷的贡献者注入恶意代码的风险。审查还能提高在变更合入前发现并修复无意引入漏洞的概率。
  - 要求 2 名或以上审查者可进一步防范内部人员风险——即攻击者利用被攻陷的贡献者账号为攻击者的 PR 回复 LGTM 并以看似合法的方式注入恶意代码。
- **禁止强制推送（Prevent force push）**：禁止在公开分支上执行 `--force` 命令（该操作会不可逆地覆盖代码），从而防止在无外部察觉的情况下篡改公开历史记录。
- **强制[状态检查（Status Checks）](https://docs.github.com/en/github/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/about-status-checks)**：确保在变更被接受前，所有必需的 CI 测试均已通过。

尽管对所有变更强制代码审查能显著降低无意缺陷或恶意代码进入 `main` 分支的概率，但这并非对所有项目都切实可行（例如活跃参与者极少的项目）。更多讨论请参阅上游「Code-Review」检查文档。此外，在少数特殊情况下这些规则需要临时暂停；例如，若历史提交中包含非法内容（如儿童色情内容），则必须使用强制推送彻底重写历史，而非仅仅隐藏该提交。

本测试采用**分级评分机制（Tiered Scoring）**。你在当前层级内满足部分要求即可获得部分分数，但必须完全满足某一层级的所有要求后，才能获得下一层级的分数。例如，若你满足了 Tier 3 的检查项，但未完全满足 Tier 2 的所有检查项，你将无法获得 Tier 3 的任何分数。

> 注：如果在运行 Scorecard 时未使用管理员访问令牌，标明「针对管理员（For administrators）」的要求可安全忽略，评分将视同所有此类管理员要求均已满足来计算。

- **Tier 1 要求（3/10 分）**：
  - 禁止强制推送（Prevent force push）
  - 禁止删除分支（Prevent branch deletion）
- **Tier 2 要求（6/10 分）**：
  - 合并前至少需要 1 名审查者批准（对于管理员可见视角，该项权重是本层级其他项的两倍）
  - 针对管理员：在做出任何代码更改前必须先发起 Pull Request
  - 针对管理员：合并前要求分支保持最新（或通过仓库规则集强制使用[合并队列 Merge Queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue)）
  - 针对管理员：要求对最近一次可审查的推送（most recent reviewable push）予以批准
- **Tier 3 要求（8/10 分）**：
  - 合并前要求分支至少通过 1 项状态检查
- **Tier 4 要求（9/10 分）**：
  - 合并前至少需要 2 名审查者批准
  - 要求来自代码所有者（code owners）的审查
- **Tier 5 要求（10/10 分）**：
  - 针对管理员：当有新提交推送时，驳回（失效）旧的审查与批准记录
  - 针对管理员：将管理员本人也纳入强制审查规则适用范围

**GitLab 集成状态**：
- GitLab 将发布（Releases）关联至提交（commit）而非分支。因此在此部分评分中忽略发布分支。

**Azure DevOps 集成状态**：
- 默认分支与命名分支使用相同的适用 PR 策略，包括继承策略及后续分页结果。
- 仅已启用、强制必需且未删除的 PR 策略才构成分支保护；仓库推送限制（如密钥扫描）不构成 PR 保护。
- 审查者计数采用保守的独立批准下限；自投赞成票与路径过滤策略不获得无条件审查计分。
- 必需的构建上下文使用 `azure-pipelines/<definition-id>`，它标识的是策略要求，而非测试运行成功与否。
- 权限评估仅反映调用方视角：经证实的调用方例外可证明允许强行更新，但调用方被拒绝并不证明对所有人均受保护。
- 不可读或不受支持的权限控制保持未知状态，不推断管理员强制执行或 CODEOWNERS 强制执行。
- 未知的删除保护或强推保护无法获得 Tier 1 分数，因此即便映射了 PR 策略，总分仍可能为零。

**修复步骤（Remediation steps）**：

- 在你的源码托管平台中启用分支保护设置，防止对重要分支执行强制推送或删除操作。
- 若托管于 GitHub，请分别参阅[创建仓库规则集指南](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository)与[管理分支保护规则指南](https://docs.github.com/en/github/administering-a-repository/managing-a-branch-protection-rule)。

---

## 3. CI-Tests（持续集成测试）

**风险等级**：`Low`（低风险——可能存在未知漏洞）

本检查试图判定项目是否在合并 Pull Request 之前运行测试。目前仅支持托管在 GitHub 上的仓库，暂不支持其他源码托管平台（Forges）。本检查仅采信运行成功的测试。

运行测试有助于开发者尽早捕获错误，从而减少最终进入项目的漏洞数量。

该检查通过在最近（约 30 个）提交的 GitHub `CheckRuns` 与 `Statuses` 中检索一组知名 CI 系统名称来工作。若名称包含以下任一关键字，即被视为知名 CI 系统：`appveyor`、`buildkite`、`circleci`、`e2e`、`github-actions`、`jenkins`、`mergeable`、`test`、`travis-ci`、`woodpecker`。

> 注：使用其他工具满足此准则的项目仍可能在本测试中得到低分。实现 CI 测试的方式多种多样，像 Scorecard 这样的自动化工具很难全部识别；因此低分并不构成项目存在风险的决定性证据。如果项目使用的 CI 系统未被检测到而你认为应当支持，请在 [scorecard 项目中提交 Issue](https://github.com/ossf/scorecard/issues/new/choose)。

**修复步骤（Remediation steps）**：

- 在仓库中提交能够运行全部测试的脚本。
- 将这些脚本集成到 CI/CD 平台中，使其在每次 Pull Request 时自动运行（例如托管在 GitHub 上时，可使用 [GitHub Actions](https://docs.github.com/en/actions/learn-github-actions/introduction-to-github-actions)、[Prow](https://github.com/kubernetes/test-infra/tree/master/prow) 等）。

---

## 4. CII-Best-Practices（CII/OpenSSF 最佳实践徽章）

**风险等级**：`Low`（低风险——可能未遵循安全最佳实践）

本检查用于判定项目是否已获得通过（passing）、银牌（silver）或金牌（gold）级别的 [OpenSSF（原 CII）最佳实践徽章](https://www.bestpractices.dev/)。OpenSSF 最佳实践徽章表明项目采用了一套以安全为核心的开源软件开发最佳实践。该检查使用 Git 仓库 URL 与 OpenSSF 最佳实践徽章 API 进行查询。

OpenSSF 最佳实践徽章分为 3 个等级：passing、silver 与 gold。Scorecard 对满足[金牌标准（gold criteria）](https://www.bestpractices.dev/criteria/2)的项目给予满分——这对项目而言是一项重大成就，且要求项目具备多名开发者参与。满足银牌标准、通过标准或正在推进申请通过徽章的项目会按所满足准则的增多获得相应梯度分数；即便仅达到通过标准本身也是一项显著成就。

- [金牌徽章（gold badge）](https://www.bestpractices.dev/criteria/2)：10 分
- [银牌徽章（silver badge）](https://www.bestpractices.dev/criteria/1)：7 分
- [通过徽章（passing badge）](https://www.bestpractices.dev/criteria/0)：5 分
- 申请进行中（in progress badge）：2 分

其中部分准则与其他 Scorecard 检查存在重叠。但请注意：在这些重叠场景下，Scorecard 只能报告其能自动检测到的内容，而 OpenSSF 最佳实践徽章还可以纳入人类提供的声明与正当性说明（这有助于减少误报与漏报，但代价是需要付出额外的人工工作）。

**修复步骤（Remediation steps）**：

- 前往 [OpenSSF Best Practices 计划](https://www.bestpractices.dev/)注册并申报项目。

---

## 5. Code-Review（人工代码审查）

**风险等级**：`High`（高风险——可能存在无意引入的漏洞或恶意代码注入）

本检查用于判定项目在合并 Pull Request（或 Merge Request）之前是否要求人工代码审查。

代码审查能够发现各类无意引入的问题（包括可在合并前即时修复的漏洞），从而提升代码质量。同时，审查也能发现或威慑试图插入恶意代码的攻击者（无论是恶意贡献者，还是劫持了贡献者账户的攻击者），因为审查者可能会识破篡改行为。

本检查核查最近变更（过去约 30 次提交）在 GitHub/GitLab 上是否拥有批准记录（approval），或者合并者（merger）是否不同于提交者（committer，即隐式审查）。它也会针对 [Prow](https://github.com/kubernetes/test-infra/tree/master/prow)（`lgtm` 或 `approved` 标签）以及 [Gerrit](https://www.gerritcodereview.com/)（`Reviewed-on` 与 `Reviewed-by`）执行类似核查。若近期变更全部由机器人活动发起（例如 Dependabot、Renovate bot 或自定义机器人），该检查将返回「无法确定（inconclusive）」。

本项采用**阶梯扣分（leveled scoring）**而非线性比例扣分，以使结果更具可预测性：如果存在任何机器人发起的未审查变更，扣 3 分；如果存在人类发起的未审查变更，单次未审查扣 7 分，若存在多次未审查变更则再扣 3 分。

**由机器人（包括由人工智能 / 机器学习 AI/ML 驱动的机器人）执行的审查不计入代码审查**。此类审查无法提供「存在第二位理解该代码变更的人类（例如当原作者突然无法联系时）」的信心保证；不过，机器人的分析结果可能在一定程度上满足「SAST（静态应用安全测试）」准则。

> 注：对所有变更强制审查对于某些项目并不现实，例如仅有 1 名活跃参与者的项目。即便拥有多名活跃贡献者的项目，也可能没有足够的活跃人力对所有提案变更进行审查。活跃人数较少的项目有时会改为设定比例目标（例如「至少一半的提案变更经过审查」）。
>
> 此外，强制审查并不能消除所有风险。其他审查者可能未能察觉无意漏洞或恶意代码、与恶意开发者串通合谋，甚至干脆就是同一自然人（使用「[傀儡账号 Sock Puppet](https://en.wikipedia.org/wiki/Sock_puppet_account)」）。

**修复步骤（Remediation steps）**：

- 如果项目仅有一名贡献者，或没有足够审查者切实满足全量审查要求，应尝试为项目招募更多愿意相互审查工作的维护者；理想情况下，其中至少部分成员来自不同组织（参见「Contributors（贡献者）」检查项）。如果项目实用范围极窄，可考虑拓展其目标适用场景以吸引更多参与者，并在面向潜在贡献者的说明中明确这种更广的定位。
- 遵循安全最佳实践，对每一个新的 Pull Request / Merge Request 执行严格的代码审查。
- 在仓库配置中将「代码审查（code reviews）」设为强制要求（参见 [GitHub 配置说明](https://docs.github.com/en/github/administering-a-repository/about-protected-branches)）。
- 同样对管理员与代码所有者强制执行该规则（参见 [GitHub 禁止绕过配置说明](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)）。

---

## 6. Contributors（多组织贡献者）

**风险等级**：`Low`（低风险——受信任的代码审查者数量较少）

本检查试图判定项目近期是否拥有来自多个组织（如不同公司）的贡献者。目前仅支持托管在 GitHub 上的仓库，暂不支持其他源码托管平台（Forges）。

本检查查看最近提交作者在 GitHub 个人资料中的 `Company` 字段。要获得最高分，项目在最近 30 次提交中必须拥有来自至少 3 家不同公司的贡献者，且其中每位贡献者在最近 30 次提交中至少各有 5 次提交。

> 注：部分项目无法满足此要求，例如仅有单一活跃参与者的小型项目，或作用域狭窄、难以吸引多个组织参与的项目。关于评估参与者较少的项目，请参阅[Code Reviews（代码审查）](https://github.com/ossf/scorecard/blob/main/docs/checks.md)中的更多讨论。

**修复步骤（Remediation steps）**：

- 若贡献者尚未在其 GitHub 资料中关联所属组织，请邀请他们[加入各自对应的组织](https://docs.github.com/en/organizations/managing-membership-in-your-organization/inviting-users-to-join-your-organization)。除此之外，本检查没有特定的「修复动作」；它仅用于提供关于哪些组织参与了贡献的洞察信息，以便使用者据此做出基于信任的评估决策。

---

## 7. Dangerous-Workflow（危险工作流）

**风险等级**：`Critical`（严重风险——仓库易被攻破控制）

本检查用于判定项目的 GitHub Actions 工作流中是否存在危险代码模式。此类模式的典型示例包括：检出不受信任的代码（untrusted code checkouts）、在日志中打印 GitHub 上下文与机密（secrets），或在脚本中使用潜在不受信任的输入。具体检测以下模式：

1. **不受信任的代码检出（Untrusted Code Checkout）**：即滥用潜在危险的触发器。检测是否在 `pull_request_target` 或 `workflow_run` 工作流触发器下显式执行了对 Pull Request 代码的检出（checkout）。由 `pull_request_target` / `workflow_run` 触发的工作流拥有对目标仓库的写权限及目标仓库机密的访问权限；一旦检出 PR 代码，PR 作者即可借助自己控制的构建脚本或读取内存中的令牌（token）来攻破目标仓库。本检查不识别「是否仅在安全条件下使用不受信任检出」（例如仅针对已打特定标签的 PR 执行）。
2. **使用不受信任上下文变量的脚本注入（Script Injection with Untrusted Context Variables）**：该模式检测工作流的内联脚本是否可能执行来自攻击者的不受信任输入。当攻击者将恶意命令和脚本写入某些上下文属性时，工作流运行期间这些字符串可能被 Runner 解释为代码执行。攻击者可以向特定被视为不受信任的 GitHub 上下文变量（例如 `github.event.issue.title`）中注入自定义内容，因此这些值绝不应直接流入可执行代码。

当所有工作流均避开上述危险代码模式时，获得最高分。

**修复步骤（Remediation steps）**：

- 规避危险工作流模式。关于如何防范不受信任代码检出，请参阅[防止 Pwn Requests 的研究文章](https://securitylab.github.com/research/github-actions-preventing-pwn-requests/)；关于如何避免和缓解脚本注入风险，请参阅 [GitHub 脚本注入安全文档](https://docs.github.com/en/actions/concepts/security/script-injections)。

---

## 8. Dependency-Update-Tool（依赖自动更新工具）

**风险等级**：`High`（高风险——可能易受已知漏洞攻击）

本检查试图判定项目是否使用了依赖更新工具，具体检测以下工具之一：

- [Dependabot](https://docs.github.com/en/code-security/supply-chain-security/keeping-your-dependencies-updated-automatically/configuration-options-for-dependency-updates)
- [Renovate bot](https://docs.renovatebot.com/configuration-options/)

过时的依赖会使项目暴露于已知缺陷之下并容易遭受攻击。这类工具通过扫描过时或不安全的依赖要求并自动开启 Pull Request 来更新依赖，从而实现依赖更新自动化。

本检查仅能判定依赖更新工具是否已启用，并不保证该工具实际成功运行或工具发起的 PR 已被合并。

> 注：使用其他工具满足此准则的项目仍可能在本测试中得到低分。实现依赖更新的方式多种多样，自动化工具 Scorecard 难以全部覆盖；因此低分不代表项目必然存在风险。

**修复步骤（Remediation steps）**：

- 注册并启用上述任一依赖更新工具，并将配置文件放置在工具推荐的目录位置。需注意，受 [dependabot-core issue 2804](https://github.com/dependabot/dependabot-core/issues/2804) 影响，只要曾经开启过安全更新，Dependabot 可能会在 Fork 仓库上被启用；因此维护稳定分支 Fork 的项目在开启前应评估该行为是否符合预期。
- 与 Dependabot 不同，Renovate bot 原生支持通过 [`pinDigests` 配置项](https://docs.renovatebot.com/configuration-options/)将 Dockerfile 依赖从版本固定自动迁移为哈希固定（hash pinning），无需额外手工操作。

---

## 9. Fuzzing（模糊测试）

**风险等级**：`Medium`（中等风险——代码中可能存在漏洞）

本检查试图判定项目是否使用了[模糊测试（Fuzzing）](https://owasp.org/www-community/Fuzzing)，具体核查以下三条：

1. 仓库名称是否已收录于 [OSS-Fuzz](https://github.com/google/oss-fuzz) 项目列表；
2. 仓库中是否部署了 [ClusterFuzzLite](https://google.github.io/clusterfuzzlite/)；
3. 仓库中是否存在用户定义的特定语言模糊测试函数：
   - 目前支持 [Go 原生模糊测试](https://go.dev/doc/fuzz/)；
   - Haskell 的部分基于属性的测试（property-based testing）库，包括 [QuickCheck](https://hackage.haskell.org/package/QuickCheck)、[Hedgehog](https://hedgehog.qa/)、[validity](https://hackage.haskell.org/package/validity) 或 [SmallCheck](https://hackage.haskell.org/package/smallcheck)；
   - JavaScript 与 TypeScript 的部分基于属性的测试库，包括 [fast-check](https://fast-check.dev/)；
   - Erlang 的部分基于属性的测试库，包括 `proper` 与 `quickcheck`；
   - C# 与 F# 的部分基于属性的测试库，包括 [FsCheck](https://github.com/fscheck/FsCheck)。

模糊测试（Fuzzing / Fuzz Testing）是指向程序持续输入非预期或随机数据以暴露潜在缺陷的工程实践。定期开展模糊测试对于发现可能被他人利用的漏洞至关重要——尤其是攻击者同样会使用模糊测试去挖掘相同的缺陷。

> 注：使用其他工具满足此准则的项目仍可能在本测试中得到低分。实现模糊测试的方式多种多样，自动化工具 Scorecard 难以全部检测；低分并非项目存在风险的最终定论。

**修复步骤（Remediation steps）**：

- 按照 [OSS-Fuzz 官方指南](https://google.github.io/oss-fuzz/) 将项目接入 OSS-Fuzz。

---

## 10. License（开源许可证）

**风险等级**：`Low`（低风险——可能阻碍安全审查）

本检查试图判定项目是否发布了开源许可证。它通过调用托管平台 API 或在标准位置检索符合常见命名约定的许可证文件来工作。

许可证能够告知用户源代码可以及不可以如何使用。缺乏许可证将阻碍任何形式的安全审查或审计，并为潜在使用方带来法律风险。

对于托管在 GitHub 上的项目，Scorecard 使用 [GitHub License API](https://docs.github.com/en/rest/licenses/licenses)；对于其他平台，Scorecard 则使用自带的启发式规则检测已发布的许可证文件。

在独立检测模式下，本检查会在仓库顶层目录中查找由以下名称与常见扩展名（如 `.html`、`.txt` 或 `.md`）任意组合而成的文件：`LICENSE`、`LICENCE`、`COPYING`、`COPYRIGHT`。它也会检测位于 `LICENSES` 目录中的此类文件（按照 [REUSE 规范](https://reuse.software/spec/) 的描述，`LICENSES` 目录下的文件通常以其 [SPDX](https://spdx.org/licenses/) 许可证标识符加相应文件扩展名来命名）。

**许可证评分要求（License Requirements）**：

- 检测到 `LICENSE`、`COPYRIGHT` 或 `COPYING` 文件名，或在 `LICENSES` 目录中存在许可证文件（6/10 分）
- 检测到的文件位于仓库顶层目录（3/10 分）
- 明确指定了 [FSF 或 OSI](https://spdx.org/licenses/) 认可的许可证（1/10 分）

**修复步骤（Remediation steps）**：

- 确定适用于你项目的[许可证类型](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)；若项目托管在 GitHub 上，按该文档指引为项目配置许可证。
- 对于其他托管环境，以 `.adoc`、`.asc`、`.docx`、`.doc`、`.ext`、`.html`、`.markdown`、`.md`、`.rst`、`.txt` 或 `.xml` 格式创建许可证文件，命名为 `LICENSE`、`COPYRIGHT` 或 `COPYING`，并置于顶层目录。为明确标识具体许可证，请在文件名中使用 [SPDX 许可证标识符](https://spdx.org/licenses/)，例如 `LICENSE.md`、`Apache-2.0-LICENSE.md` 或 `LICENSE-Apache-2.0`。
- 或者创建一个 `LICENSES` 目录，并在其中添加文件名与你的 [SPDX 许可证标识符](https://spdx.org/licenses/) 一致的许可证文件，例如 `LICENSES/Apache-2.0.txt`。

---

## 11. Maintained（持续维护状态）

**风险等级**：`High`（高风险——可能存在未修补漏洞）

本检查用于判定项目是否处于积极维护状态。如果项目已归档（archived），则获得最低分。如果在过去 90 天内平均每周至少有一次提交，项目获得最高分。如果协作者、组织成员或项目所有者在 Issue 上有活跃互动，项目获得部分分数。

不活跃的项目可能未获得漏洞修补、未能更新其自身依赖，或缺乏持续测试与实际验证。然而，缺乏频繁维护并不总是问题：部分软件（尤其是小型工具函数库）通常并不需要频繁维护。例如，一个仅用于判断整数是否为偶数的库，除非底层语言定义发生变化，否则通常无需维护。缺乏积极维护应被视为一个信号，提示潜在使用者进一步调查以评估实际情况。

本检查仅在 GitHub 项目存在时间超过 90 天时才可能得分通过；成立不足 90 天的项目过于年轻，尚无法判断其是否持续维护，用户应当自行审阅此类项目的内容以确保符合预期。

**修复步骤（Remediation steps）**：

- 得分较低的项目本身无需为此执行「修复」工作；本检查仅用于透出项目活跃度与维护投入度的参考信号。外部使用者应自行判断该软件是否属于本来就无需高频积极维护的类型。

---

## 12. Packaging（软件包发布）

**风险等级**：`Medium`（中等风险——用户可能错过安全更新）

本检查试图判定项目是否以软件包（Package）形式发布。目前仅支持托管在 GitHub 上的仓库，暂不支持其他源码托管平台（Forges）。

软件包为用户提供了一条通过包管理器轻松下载、安装、更新和卸载软件的途径；尤为重要的是，它使用户能够便捷地以版本更新的形式获取安全补丁。

本检查当前查找 [GitHub 软件包发布工作流](https://docs.github.com/en/packages/learn-github-packages/publishing-a-package) 以及将软件包上传至对应中心（如 [Npm](https://www.npmjs.com/)）的语言特定 GitHub Actions。官方计划在未来增加直接查询包管理器中心（如 [Npm](https://www.npmjs.com/)、[PyPi](https://pypi.org/)）的能力。

你可以通过多种方式创建软件包：

- 许多编程语言生态都拥有由语言级包管理器工具及公共包仓库支持的通用打包格式。
- 许多操作系统平台也至少拥有一种包格式、工具与公共仓库（某些情况下，源码仓库仅生成跨系统源码包，再由下游方据此构建系统级可执行安装包）。
- 使用容器镜像（Container images）。

> 注：使用其他工具满足此准则的项目仍可能在本测试中得到低分。软件打包发布途径众多，自动化工具 Scorecard 难以全部检测；低分并不构成项目有风险的定论。若 Scorecard 未能识别你的打包发布方式且你希望获得支持，请[提交 Issue](https://github.com/ossf/scorecard/issues/new/choose) 告知。

**修复步骤（Remediation steps）**：

- 将项目发布为可下载的软件包；例如若托管在 GitHub，可使用 [GitHub 软件包发布机制](https://docs.github.com/en/packages/learn-github-packages/publishing-a-package)。
- 若托管在 GitHub，可使用 GitHub Action 将软件包发布至对应语言生态的公共仓库中心。

---

## 13. Pinned-Dependencies（固定依赖版本/哈希）

**风险等级**：`Medium`（中等风险——依赖项可能遭篡改投毒）

本检查试图判定项目是否固定（Pin）了其在构建与发布流程中使用的依赖。「固定依赖（Pinned dependency）」指将依赖显式锁定为特定的不可变哈希值，而非允许可变版本号或版本范围。本检查目前仅支持托管在 GitHub 上的仓库，暂不支持其他源码托管平台（Forges）。

本检查通过扫描项目构建与发布过程中使用的 Dockerfile、Shell 脚本以及 GitHub 工作流，排查未固定的依赖。对于 Go 模块（Go modules）存在特殊考量：由于 Go 工具链会在任意人首次下载模块时将下载内容与校验和哈希比对验证，因此完整的语义化版本号在 Go 中即视为已固定。对于 GitHub Actions，当 `uses:` 引用的标签（tag）背后关联了已发布的[不可变发行版（immutable release）](https://docs.github.com/en/actions/how-tos/create-and-publish-actions/using-immutable-releases-and-tags-to-manage-your-actions-releases)时，该标签同样被视为已固定，因为 GitHub 保证此类发行版一经发布，标签及其内容均不可更改。

固定依赖能够降低多项安全风险：

- 确保测试验证与生产部署使用完全一致的软件构件，降低部署风险、简化调试定位并实现构建可重现性。
- 在你已审查确认某固定版本未受损的前提下，若后续发布了遭投毒的更新版本，固定依赖能防止受感染依赖破坏项目安全性。
- 固定依赖是[抵御依赖混淆攻击（Dependency Confusion，又称替换攻击）](https://azure.microsoft.com/en-us/resources/3-ways-to-mitigate-risk-using-private-package-feeds/)的手段之一——在该攻击中，应用使用多个源获取软件包（「混合配置」），攻击者诱使用户从非预期源拉取恶意包。

然而，固定依赖也可能阻碍软件及时获取安全漏洞修复或替换受损的固定版本。可通过以下方式缓解此副作用：

- 使用自动化工具在依赖过期时通知应用维护者；
- 对已固定依赖的应用保持快速响应与升级更新。

对于托管在 GitHub 上的项目，可利用 [GitHub 依赖图（Dependency Graph）](https://docs.github.com/en/code-security/supply-chain-security/understanding-your-software-supply-chain/about-the-dependency-graph) 深入了解项目依赖关系。

**修复步骤（Remediation steps）**：

- 如果你的项目产物是应用程序，请在包清单文件中为所有依赖声明精确版本（如 npm 的 `package.json`、Python 的 `requirements.txt`、NuGet 的 `packages.config`）。对于 C/C++，从可信来源检入源码，并附带 `README` 说明所使用的具体版本（及压缩包 SHA 哈希）。
- 如果项目产物是应用程序且包管理器支持锁文件（Lock File，例如 npm 的 `package-lock.json`），务必将锁文件一并提交至源码仓库。这类文件保存了整个依赖树的签名校验，可在上游包被篡改时防范后续风险。
- 对于构建和发布项目所用的 Dockerfile，请按哈希固定基础镜像与依赖（示例参见 [Scorecard Dockerfile](https://github.com/ossf/scorecard/blob/main/Dockerfile)）。若使用多架构镜像清单列表（manifest list），可固定至清单列表哈希而非单一架构镜像哈希；可使用 [crane](https://github.com/google/go-containerregistry/blob/main/cmd/crane/README.md) 等工具获取清单列表哈希（参见 [此示例讨论](https://github.com/ossf/scorecard/issues/1773)）。
- 对于构建和发布项目所用的 GitHub 工作流，请按完整提交哈希固定依赖（示例参见 [main.yml](https://github.com/ossf/scorecard/blob/f55b86d6627cc3717e3a0395e03305e81b9a09be/.github/workflows/main.yml)）。如需确定工作流所需权限，可使用 [StepSecurity 在线工具](https://app.stepsecurity.io/secureworkflow/) 并勾选「Pin actions to a full length commit SHA」；同时也可勾选「Restrict permissions for GITHUB_TOKEN」以一并修复 `Token-Permissions` 检查发现的问题。
- 为在固定依赖后持续保持依赖更新，请配合使用 `Dependency-Update-Tool` 检查中列出的自动化更新工具。

---

## 14. SAST（静态应用安全测试）

**风险等级**：`Medium`（中等风险——可能存在未知缺陷）

本检查试图判定项目是否使用了静态应用安全测试（SAST，亦称[静态代码分析](https://owasp.org/www-community/controls/Static_Code_Analysis)）。目前仅支持托管在 GitHub 上的仓库，暂不支持其他源码托管平台（Forges）。

SAST 是在应用程序实际运行前针对源代码执行的静态检测。使用 SAST 工具可以防止已知类别的程序缺陷被无意引入代码库。

本检查目前在最近（约 30 个）已合并 PR 中检索知名的 GitHub 应用，例如 [CodeQL](https://codeql.github.com/)（`github-code-scanning`）或 [SonarCloud](https://sonarcloud.io/)，或者检查 GitHub 工作流中是否使用了 `github/codeql-action`。

> 注：使用其他工具满足此准则的项目仍可能在本测试中得到低分。实施 SAST 的方式众多，自动化工具 Scorecard 难以全部检测；低分不代表项目必然处于风险之中。

**修复步骤（Remediation steps）**：

- 按照 [CodeQL Action 使用说明](https://github.com/github/codeql-action) 在你的 CI/CD 流水线中运行 CodeQL 检查。

---

## 15. SBOM（软件物料清单）

**风险等级**：`Medium`（中等风险——依赖或漏洞报告可能不准确）

本检查试图判定项目是否维护了软件物料清单（Software Bill of Materials, SBOM），无论是作为源码仓库中的文件还是作为发布产物（release artifact）。

SBOM 能够向用户清晰提供项目所含全部依赖的信息，从而使其能够识别软件供应链中的潜在漏洞。

**检查采用的标准**：

- OpenSSF SBOM Everywhere SIG 命名与目录规范：[SBOM 一致性命名规范](https://github.com/ossf/SBOM-everywhere/blob/main/reference/sbom_naming.md)

本检查当前在项目源码以及流水线/发布产物中查找 SBOM 的存在：

- **存在 SBOM（一处或多处）（5/10 分）**：
  - 无论在源码、流水线还是发布产物中发现任何 SBOM，均计入此项。
  - 将 SBOM 随源代码一同存储虽非最理想方案，但仍是良好的第一步；建议随发布产物一并发布。
- **SBOM 作为发布产物发布（5/10 分）**：
  - 这是存储 SBOM 的首选方式，可获得满分。
  - 核查发布产物中是否包含符合既定标准的 SBOM 文件。

**修复步骤（Remediation steps）**：

- 若使用 GitLab，请参阅 [GitLab CycloneDX SBOM 文档](https://docs.gitlab.com/user/application_security/dependency_scanning/dependency_scanning_sbom/)。
- 若使用 GitHub，请参阅 [GitHub 供应链安全文档](https://docs.github.com/en/code-security/supply-chain-security/understanding-your-software-supply-chain/about-supply-chain-security)。
- 此外，也可使用第三方工具生成 [CycloneDX](https://cyclonedx.org/tool-center/) 或 [SPDX](https://spdx.dev/use/spdx-tools/) 格式的 SBOM。

---

## 16. Security-Policy（安全披露策略）

**风险等级**：`Medium`（中等风险——漏洞报告渠道可能不安全）

本检查试图判定项目是否发布了安全策略。它通过在几个常见目录中查找名为 `SECURITY.md`（不区分大小写）的文件来工作。

安全策略（通常为 `SECURITY.md` 文件）能够向用户阐明什么构成安全漏洞以及如何以安全私密的方式报告漏洞，避免漏洞细节在修复前被公开暴露。

本检查审阅安全策略文件的内容，对阐明了漏洞处理流程、披露时间表以及提供支持用户联系的链接（如 URL 与电子邮件）的策略予以加分：

- **联系链接要求（满足一项或多项）（6/10 分）**：
  - 用于联系上报漏洞的有效格式电子邮件地址
  - 用于支持漏洞上报的有效格式 `http`/`https` 网址
- **自由文本说明要求（3/10 分）**：
  - 安全策略文件中除了包含 `http`/`https` 网址和/或邮箱之外，还存在实质性的自由说明文本
  - 任何链接字符串本身的长度不计入自由文本检测长度
- **安全策略特定文本要求（1/10 分）**：
  - 包含阐述漏洞披露实践、预期响应或时间表的特定基本/通用文本
  - 文本中应当合计出现至少 2 处匹配（不区分大小写）：`vuln`（如「Vulnerability」或「vulnerabilities」）、`disclos`（如「Disclosure」或「disclose」），以及表达时间预期的数字（如 `30 days` 或 `90 days`）

**修复步骤（Remediation steps）**：

- 在仓库根目录放置安全策略文件 `SECURITY.md`，便于漏洞报告者轻松发现。
- 文件中应包含「何为安全漏洞」以及「安全上报渠道」（如支持私密 Issue 的追踪系统、附带公开密钥的加密电子邮件）等信息，并遵循[协调漏洞披露维护者指南](https://github.com/ossf/oss-vulnerability-guide/blob/main/maintainer-guide.md)响应漏洞披露。
- 若托管于 GitHub，请参阅 [GitHub 添加安全策略文档](https://docs.github.com/en/code-security/getting-started/adding-a-security-policy-to-your-repository)。

---

## 17. Signed-Releases（加密签名发布）

**风险等级**：`High`（高风险——可能安装遭到篡改的恶意发行版）

本检查试图判定项目是否对发布产物（release artifacts）进行加密签名。目前仅支持托管在 GitHub 上的仓库，暂不支持其他源码托管平台（Forges）。

经过签名的发布产物能够证明构建产物的来源真实性（provenance）。

本检查在项目最近 5 个[发行版附件（release assets）](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)中检索以下扩展名文件：[`.minisig`](https://github.com/jedisct1/minisign)、`*.asc`（PGP）、`*.sig`、`*.sign`、`*.sigstore`、`*.sigstore.json`、[`.intoto.jsonl`](https://slsa.dev)。

- 若每个发行版的附件中均包含签名文件，得 8 分；
- 若每个发行版的附件中均包含 [SLSA 来源证明文件](https://slsa.dev/spec/v0.1/index)（`*.intoto.jsonl`），获得满分 10 分。

本检查扫描最近 30 个关联有产物的发行版，忽略 GitHub 自动生成的仅含源码的打包发行版。

> 注：本检查仅验证签名文件是否存在，并不实际校验签名密码学有效性。

**修复步骤（Remediation steps）**：

- 发布版本（Release）。
- 生成签名密钥。
- 将发布归档包下载到本地。
- 使用该密钥对发布归档包进行签名（应输出签名文件）。
- 将签名文件作为附件上传至发布归档包旁。
- 若源码托管在 GitHub，可参阅 [Debian 签名 GitHub 发行版创建指南](https://wiki.debian.org/Creating%20signed%20GitHub%20releases)。

---

## 18. Token-Permissions（令牌最小权限）

**风险等级**：`High`（高风险——易遭恶意代码添加攻击）

本检查用于判定项目自动化工作流令牌是否遵循**最小权限原则（principle of least privilege）**。这一点至关重要，因为攻击者一旦劫持拥有写权限的令牌，就可能借此向项目推送恶意代码。

目前仅支持托管在 GitHub 上的仓库，暂不支持其他源码托管平台（Forges）。

当每个工作流 YAML 文件在[顶层（top level）](https://docs.github.com/en/actions/reference/workflow-syntax-for-github-actions)将权限设置为只读（read-only），并在[作业运行级（run-level / job-level）](https://docs.github.com/en/actions/reference/workflow-syntax-for-github-actions)精确声明所需的写权限时，获得最高分。如果所有作业均各自定义了权限但顶层权限未定义，总分将扣减 1 分——这种配置当前虽仍安全，但未来新增作业时极易因人为疏忽遗漏作业权限定义。

尽管以下敏感的作业级权限不会扣除项目得分，但检查详情中会给出安全告警：

- **`actions`**：可能允许攻击者通过批准原本需要审批的 Action 来窃取 GitHub 机密（secrets）。
- **`checks`**：可能允许攻击者移除预提交检查并引入缺陷。
- **`contents`**：允许攻击者提交未经审查的代码。不过，若该作业使用了受认可的打包发布 Action 或命令，则不扣分。
- **`deployments`**：可能允许攻击者触发虚拟机运行从而向仓库所有者产生计费，且在极少数情况下，若服务端未对代码/位置变量做过滤校验，攻击者可利用自有代码触发远程服务。
- **`packages`**：允许攻击者发布软件包。不过，若该作业使用了受认可的打包发布 Action 或命令，则不扣分。
- **`security-events`**：可能允许攻击者先于补丁发布前读取漏洞报告。不过，若该作业使用了受认可的 SARIF 结果上传 Action，则不扣分。
- **`statuses`**：可能允许攻击者篡改预提交检查结果并强行合并 PR。

这种折中机制既能体现维护者已尽力安全地约束权限，又能让外部用户清晰识别工作流实际使用了哪些敏感权限。

本检查无法检测仓库级 GitHub 默认令牌「read-only」全局设置是否已开启，因为尚无对应 API 可供查询。

**修复步骤（Remediation steps）**：

- 按照 GitHub [工作流权限语法文档](https://docs.github.com/en/actions/reference/workflow-syntax-for-github-actions) 将顶层权限设置为 `read-all` 或 `contents: read`。
- 在作业级（job-level）按需配置必需的写权限；仅授予该作业实际需要的最小权限，切勿在作业级设置 `permissions: write-all`。
- 如需辅助确定工作流所需权限，可使用 [StepSecurity 在线工具](https://app.stepsecurity.io/secureworkflow/) 并勾选「Restrict permissions for GITHUB_TOKEN」；同时也可勾选「Pin actions to a full length commit SHA」以修复 `Pinned-Dependencies` 检查发现的问题。

---

## 19. Vulnerabilities（已知漏洞）

**风险等级**：`High`（高风险——存在已知漏洞）

本检查使用 [OSV（Open Source Vulnerabilities，开源漏洞数据库）](https://osv.dev/) 服务，判定项目自身代码库或其依赖项中是否存在未关闭、未修复的公开已知漏洞。未修复的公开漏洞极易被攻击者利用，应当尽快修复。

**修复步骤（Remediation steps）**：

- 修复自身代码库中的漏洞；每个漏洞的详细信息均可在 [osv.dev](https://osv.dev) 上查阅。
- 若漏洞位于依赖项中，请将该依赖升级至无漏洞的安全版本；若暂无可用更新，请评估是否移除该依赖。
- 若经核实确认某漏洞并不影响你的项目，可将其声明忽略：在依赖清单文件（例如 `package-lock.json`）同级目录创建 `osv-scanner.toml` 文件，并在其中指定要忽略的漏洞 ID 及理由。关于 `osv-scanner.toml` 的结构细节，请参阅 [OSV-Scanner 忽略漏洞配置文档](https://google.github.io/osv-scanner/configuration/)。

---

## 20. Webhooks（Webhook 密钥认证）

**风险等级**：`Critical`（严重风险——服务可能暴露给任意第三方调用）

本检查用于判定仓库中配置的 Webhook 是否设置了用于验证请求来源真实性的密钥令牌（Secret Token）。

**修复步骤（Remediation steps）**：

- 检查你所配置的 Webhook 接收服务是否支持密钥验证（Secrets）。
- 若支持令牌认证，请在 Webhook 配置中设置 Secret（参见 [GitHub 创建仓库 Webhook 指南](https://docs.github.com/en/webhooks/using-webhooks/creating-webhooks)）。
- 若暂不支持令牌认证，请要求该 Webhook 服务实现方参照 [GitHub 安全校验 Webhook 指南](https://docs.github.com/en/developers/webhooks-and-events/webhooks/securing-your-webhooks) 补齐令牌认证能力。
