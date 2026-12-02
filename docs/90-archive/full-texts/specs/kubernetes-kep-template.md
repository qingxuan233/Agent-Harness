# KEP-NNNN：简短且具描述性的标题（Kubernetes 增强提案模板）

> 原文存档：[英文原件](../../originals/spec-kep.md) ｜ 归档性质：完整汉化规范全文（供人类深度学习参考）

> **标题填写说明**：此处填写你的 Kubernetes 增强提案（KEP）标题。请保持简短、简洁且具描述性。一个好的标题有助于清晰传达该 KEP 的核心内容，并应作为所有评审环节的考察对象之一。
>
> **目录生成说明**：目录（TOC）有助于快速跳转至 KEP 的各个章节，并突出展示标准 KEP 模板之外补充的额外信息。在官方仓库中需确保目录由 `<!-- toc -->` 与 `<!-- /toc -->` 标签包裹，并使用 `hack/update-toc.sh` 自动生成（本归档按仓库规范去除 `#anchor` 锚点链接，保留完整结构清单）。

## 目录结构（Table of Contents）

- 发布签核清单（Release Signoff Checklist）
- 摘要（Summary）
- 动机（Motivation）
  - 目标（Goals）
  - 非目标（Non-Goals）
- 提案（Proposal）
  - 用户故事（可选）（User Stories (Optional)）
    - 故事 1（可选）
    - 故事 2（可选）
  - 备注、约束与注意事项（可选）（Notes/Constraints/Caveats (Optional)）
  - 风险与缓解措施（Risks and Mitigations）
- 设计细节（Design Details）
  - 测试计划（Test Plan）
    - 前置测试更新（Prerequisite testing updates）
    - 单元测试（Unit tests）
    - 集成测试（Integration tests）
    - 端到端测试（e2e tests）
  - 毕业准则（Graduation Criteria）
  - 升级 / 降级策略（Upgrade / Downgrade Strategy）
  - 版本偏移策略（Version Skew Strategy）
- 生产就绪审查问卷（Production Readiness Review Questionnaire, PRR）
  - 特性启用与回滚（Feature Enablement and Rollback）
  - 灰度发布、升级与回滚规划（Rollout, Upgrade and Rollback Planning）
  - 监控需求（Monitoring Requirements）
  - 依赖项（Dependencies）
  - 可扩展性（Scalability）
  - 故障排查（Troubleshooting）
- 实施历史（Implementation History）
- 局限与弊端（Drawbacks）
- 替代方案（Alternatives）
- 所需基础设施（可选）（Infrastructure Needed (Optional)）

---

## 发布签核清单（Release Signoff Checklist）

> **必须采取的行动（ACTION REQUIRED）**：为了将代码合并进入某个发行版，**必须在目标发行版的[增强功能冻结（Enhancement Freeze）](https://git.k8s.io/sig-release/releases)截止日期之前**，在 [kubernetes/enhancements](https://git.k8s.io/enhancements) 仓库中存在一个引用本 KEP 并指向该发行版里程碑（Milestone）的 Issue。
>
> 对于涉及 Kubernetes 核心代码或流程/规范变更的增强提案——即涉及 [kubernetes/kubernetes](https://git.k8s.io/kubernetes) 仓库的增强——我们要求完成以下「发布签核清单」。
>
> 请在完成每一项时打钩，以便发布团队（Release Team）跟踪进度。在增强提案正式发布前，这些清单项**必须**保持更新。

标有 `(R)` 的条目为**在归入里程碑 / 发行版之前必须完成**的前置要求。

- [ ] (R) 在目标发行版里程碑中存在对应的增强 Issue，且该 Issue 链接至 [kubernetes/enhancements](https://git.k8s.io/enhancements) 中的 KEP 目录（而非最初的 KEP PR）
- [ ] (R) KEP 审批人（Approvers）已将 KEP 状态批准为 `implementable`（可实施）
- [ ] (R) 设计细节已得到充分、恰当的文档化描述
- [ ] (R) 测试计划已制定就绪，且已充分吸纳 SIG Architecture 与 SIG Testing 的意见（包括测试重构需求）
  - [ ] 针对所有 Beta API 操作（端点 Endpoints）的端到端（e2e）测试
  - [ ] (R) 确保 GA 端到端测试满足[一致性测试（Conformance Tests）](https://github.com/kubernetes/community/blob/master/contributors/devel/sig-architecture/conformance-tests.md)的要求
  - [ ] (R) GA 端到端测试具备至少连续两周的无波动（flake-free）稳定运行窗口
- [ ] (R) 毕业准则（Graduation criteria）已制定就绪
  - [ ] (R) 晋升至 GA 后一个次版本内，[所有 GA 端点](https://github.com/kubernetes/community/pull/1806)必须被[一致性测试（Conformance Tests）](https://github.com/kubernetes/community/blob/master/contributors/devel/sig-architecture/conformance-tests.md)覆盖命中
- [ ] (R) 生产就绪审查（Production Readiness Review, PRR）已填写完成
- [ ] (R) 生产就绪审查（PRR）已获得批准
- [ ] 「实施历史（Implementation History）」章节已针对当前里程碑更新至最新
- [ ] 已在 [kubernetes/website](https://git.k8s.io/website) 中创建面向用户的文档，用于发布至 [kubernetes.io](https://kubernetes.io/)
- [ ] 配套支撑文档——例如补充设计文档、邮件列表讨论/SIG 会议链接、相关 PR/Issue 以及发行说明（Release Notes）

> **注**：本清单是迭代演进的；每当该增强提案被纳入某个新里程碑考量时，均应重新审视并更新本清单。

---

## 摘要（Summary）

> **填写说明**：本节对于生成高质量、以用户为中心的文档（如发行说明或开发路线图）至关重要。应当在编码实现开始之前就能收集到这些信息，从而避免让实施者在「撰写发行说明」和「实现特性本身」之间分散注意力。KEP 编辑者与 SIG Docs 应当协助确保 `Summary` 章节的语气与内容对广泛受众具有实用价值。
>
> 一份合格的摘要通常至少包含一个完整段落。

---

## 动机（Motivation）

> **填写说明**：本节用于显式列出本 KEP 的动机、目标与非目标。请描述为何此项变更为重要事项，以及它能为用户带来哪些收益。动机章节可选择性地提供[经验报告（Experience Reports）](https://github.com/golang/go/wiki/ExperienceReports)的链接，以佐证更广泛的 Kubernetes 社区对该 KEP 的现实需求。

### 目标（Goals）

> **填写说明**：列出本 KEP 的具体目标。它试图达成什么？我们将如何判断它已经取得了成功？

### 非目标（Non-Goals）

> **填写说明**：哪些内容不在本 KEP 的作用域之内？明确列出「非目标」有助于聚焦讨论并高效推进共识。

---

## 提案（Proposal）

> **填写说明**：此处开始阐述提案本身的具体内容。本节应当包含足够细节，使评审者能够准确理解你提议做什么，但**不应**包含 API 详细设计或具体实现细节。预期的结果是什么？我们如何度量成功？下文「设计细节（Design Details）」章节才是放置硬核技术细节的地方。

### 用户故事（可选）（User Stories (Optional)）

> **填写说明**：详述若本 KEP 得以实施，用户或运维人员将能够完成哪些工作。请尽可能包含充实细节，以便读者理解系统的运行方式（"how"）。此处的目标是让用户真切感受到特性的价值，同时避免陷入繁琐的实现泥潭。

#### 故事 1（可选）（Story 1 (Optional)）

#### 故事 2（可选）（Story 2 (Optional)）

### 备注、约束与注意事项（可选）（Notes/Constraints/Caveats (Optional)）

> **填写说明**：该提案存在哪些先决条件、边界约束或注意事项？有哪些前文尚未传达的重要细节？可根据需要在此展开详述；此处也是阐述核心概念及其相互关系的恰当位置。

### 风险与缓解措施（Risks and Mitigations）

> **填写说明**：本提案存在哪些风险？我们如何予以缓解？请从全局视角思考，例如同时考量安全性以及对更广泛 Kubernetes 生态系统的影响。
>
> - 安全性将如何接受审查，由谁负责审查？
> - 用户体验（UX）将如何接受审查，由谁负责审查？
> - 请考虑吸纳来自本 SIG 或子项目之外的成员参与评审。

---

## 设计细节（Design Details）

> **填写说明**：本节应当包含足够的技术信息，使你的变更细节清晰可理解。此处可包含 API 规范（尽管并非总是强制要求）甚至代码片段。如果关于提案「如何（HOW）实现」仍存在任何歧义，这里就是逐一澄清讨论的场所。

### 测试计划（Test Plan）

> **填写说明**：**注：在归入具体发行版之前非强制填写。**本节的目标是确保我们不会接纳测试不充分的增强提案。
>
> 所有代码都期望具备充分测试（并最终满足覆盖率期望）。编写本测试计划时，请严格遵循 [Kubernetes 测试指南](https://git.k8s.io/community/contributors/devel/sig-testing/testing.md)。

- [ ] 我/我们理解相关组件的所有者（Owners）可能会要求在提交实现本增强提案所需变更之前，先更新现有测试以使基础代码足够稳固。

##### 前置测试更新（Prerequisite testing updates）

> **填写说明**：根据评审者的反馈意见，描述在开始实施本增强提案之前需要补充哪些额外测试，以确保该增强具备坚实的测试底座。

##### 单元测试（Unit tests）

> **填写说明**：原则上每一处新增代码都应具备完整的单元测试覆盖，因此单纯罗列具体测试用例集合并不会带来额外价值。然而，如果无法实现完整的单元测试覆盖，请在此解释其原因，并说明为何该缺口是可以接受的。
>
> 此外，在 **Alpha** 阶段，请尝试枚举你为实现本增强而将修改的核心包（package），并按以下格式提供这些包当前的单元测试覆盖率（数据可从 [Testgrid 单元测试覆盖率看板](https://testgrid.k8s.io/sig-testing-canaries) 轻松获取，此举有助于确定在扩展生产代码前我们需要先行推进哪些覆盖率改进）：

- `<package>`：`<date>` - `<test coverage>`

##### 集成测试（Integration tests）

> **填写说明**：集成测试位于 [kubernetes/test/integration](https://git.k8s.io/kubernetes/test/integration)。集成测试允许控制用于启动被测二进制程序的配置参数，这一点与不允许自定义配置参数的端到端（e2e）测试不同。借此可以测试非默认选项以及多种不同甚至潜在冲突的命令行参数。更多细节请参阅 [Kubernetes 测试策略文档](https://github.com/kubernetes/community/blob/master/contributors/devel/sig-testing/testing-strategy.md)。
>
> 若集成测试不必要或无实际价值，请说明原因。
>
> 当提案指向具体发行版时必须回答此问题：
> - 对于 **Alpha** 阶段，描述将添加哪些测试以确保增强特性的应有质量。
> - 对于 **Beta 与 GA** 阶段，必须提供证据证明测试已编写完成、正在定期执行且运行稳定，可通过以下方式呈现：
>   - 指向 GitHub 源代码的永久链接（permalinks）；
>   - 指向周期性测试任务（通常为 `https://testgrid.k8s.io/sig-release-master-blocking` 中的 `integration-master`）并按测试名称过滤的链接；
>   - 在 Kubernetes 缺陷分诊工具（`https://storage.googleapis.com/k8s-triage/index.html`）中的检索链接。

- [测试名称](https://github.com/kubernetes/kubernetes/blob/2334b8469e1983c525c0c6382125710093a25883/test/integration/...)：[integration master](https://testgrid.k8s.io/sig-release-master-blocking)，[triage search](https://storage.googleapis.com/k8s-triage/index.html?test=MyCoolFeature)

##### 端到端测试（e2e tests）

> **填写说明**：当提案指向具体发行版时必须回答此问题：
> - 对于 **Alpha** 阶段，描述将添加哪些测试以确保增强特性的应有质量。
> - 对于 **Beta 与 GA** 阶段，必须提供证据证明测试已编写完成、正在定期执行且运行稳定，可通过以下方式呈现：
>   - 指向 GitHub 源代码的永久链接；
>   - 指向周期性测试任务（通常为负责该特性的 SIG 所拥有的任务）并按测试名称过滤的链接；
>   - 在 Kubernetes 缺陷分诊工具（`https://storage.googleapis.com/k8s-triage/index.html`）中的检索链接。
>
> 作为 **GA 毕业准则**，我们要求在最近一个月内不得出现任何非基础设施原因导致的测试波动（flakes）。若端到端测试不必要或无实际价值，请说明原因。

- [测试名称](https://github.com/kubernetes/kubernetes/blob/2334b8469e1983c525c0c6382125710093a25883/test/e2e/...)：[SIG ...](https://testgrid.k8s.io/sig-...?include-filter-by-regex=MyCoolFeature)，[triage search](https://storage.googleapis.com/k8s-triage/index.html?test=MyCoolFeature)

### 毕业准则（Graduation Criteria）

> **填写说明**：**注：在归入具体发行版之前非强制填写。**请定义各阶段的毕业里程碑。这些准则既可按 API 成熟度、[特性门控（Feature Gate）](https://git.k8s.io/community/contributors/devel/sig-architecture/feature-gates.md)晋升条件来定义，也可采用其他形式。KEP 应当保持在高层视角，聚焦于「依据哪些信号来判定准予毕业」。
>
> 制定本增强提案的毕业准则时，请综合考虑：
> - [成熟度等级（`alpha`、`beta`、`stable`）](https://git.k8s.io/community/contributors/devel/sig-architecture/api_changes.md)
> - [特性门控（Feature gate）生命周期](https://git.k8s.io/community/contributors/devel/sig-architecture/feature-gates.md)
> - [弃用策略（Deprecation policy）](https://kubernetes.io/docs/reference/using-api/deprecation-policy/)
>
> 请通过链接至 [API 文档中的版本定义](https://kubernetes.io/docs/concepts/overview/kubernetes-api/) 或自行重新明确界定「毕业」的含义。通常无论功能以何种方式暴露，我们都尽量沿用相同的阶段划分（alpha、beta、GA）。以下为除上述成熟度等级外可供参考的阶段样例：

#### Alpha

- 特性已实现并置于特性开关（feature flag / feature gate）保护之下
- 初始端到端（e2e）测试已完成并启用

#### Beta

- 收集来自开发者与用户调研的反馈意见
- 完成特性 A、B、C
- 补充测试已接入 Testgrid 并在 KEP 中建立链接
- 引入更严苛的测试形态——例如降级测试与可扩展性测试
- 全部功能已开发完成
- 全部安全强制控制已实施完成
- 全部监控需求已实施完成
- 全部测试需求已实施完成
- 所有已知预发布问题与缺口均已解决

**注**：Beta 准则必须涵盖所有功能性、安全性、监控与测试要求，并解决已识别的全部问题和缺口。

#### GA（正式可用）

- N 个真实生产环境使用案例
- N 次实际部署安装
- 留出充分的反馈收集时间窗口
- Beta 阶段通过反馈识别的所有问题与缺口均已解决

**注**：GA 准则绝不能再包含任何功能性、安全性、监控或测试类的前置要求——这些要求必须在 Beta 阶段即已完成。

**注**：通常情况下，在 Beta 与 GA/stable 之间至少间隔两个发行版窗口，因为连续紧邻的发行版之间没有留出让用户反馈乃至提交缺陷报告的时间窗口。

**对于所有迈向 GA 的非可选（non-optional）特性，毕业准则必须包含[一致性测试（Conformance Tests）](https://github.com/kubernetes/community/blob/master/contributors/devel/sig-architecture/conformance-tests.md)。**

#### 弃用（Deprecation）

- 发布既有标志位/特性的弃用公告与支持策略
- 自引入替代该标志位的新功能起，至少已经过两个版本（以妥善应对版本偏移问题）
- 响应并处理 GitHub Issue 上反馈的用法及行为变更问题
- 正式弃用该标志位

### 升级 / 降级策略（Upgrade / Downgrade Strategy）

> **填写说明**：如适用，相关组件应如何进行升级与降级？请确保这些内容已纳入测试计划之中。
>
> 在制定本增强提案的升级/降级策略时，请考虑以下问题：
> - 现有集群在升级后，为了**维持原有行为**，需要在调用方式、配置、API 使用等方面做出哪些更改？
> - 现有集群在升级后，为了**启用并使用本增强特性**，需要在调用方式、配置、API 使用等方面做出哪些更改？

### 版本偏移策略（Version Skew Strategy）

> **填写说明**：如适用，相关组件如何处理与其他组件之间的版本偏移（Version Skew）？提供哪些兼容性保证？请确保这些内容已纳入测试计划之中。
>
> 在制定本增强提案的版本偏移策略时，请考虑以下问题：
> - 本增强是否涉及控制平面（Control Plane）与工作节点（Nodes）之间的行为协调？
> - 当使用本特性时，未包含该特性的 `n-3` 版本 `kubelet` 或 `kube-proxy` 将如何表现？
> - 当使用本特性时，未包含该特性的 `n-1` 版本 `kube-controller-manager` 或 `kube-scheduler` 将如何表现？
> - 节点上的其他组件是否会发生变化？例如，CSI、CRI 或 CNI 的变更可能需要先于 `kubelet` 完成对应组件升级。

---

## 生产就绪审查问卷（Production Readiness Review Questionnaire, PRR）

> **填写说明**：生产就绪审查（PRR）旨在确保合入 Kubernetes 的特性具备可观测性、可扩展性与可维护性，能够在生产环境中安全运行，并且当它们在生产中引发故障率上升时可以被安全禁用或回滚。更多背景请参阅 [PRR 基准 KEP（1194-prod-readiness）](https://git.k8s.io/enhancements/keps/sig-architecture/1194-prod-readiness)。
>
> **生产就绪审查问卷必须填写完成并获得批准**，KEP 方可进入 `implementable` 状态并被纳入发行版。
>
> 在部分情形下，下列问题的答案还必须在 `kep.yaml` 中同步填写，以便自动化工具校验审查记录是否存在，并降低审查负担与审批延迟。
>
> KEP 必须由来自 [`prod-readiness-approvers`](http://git.k8s.io/enhancements/OWNERS_ALIASES) 团队的审批人批准。如需帮助或指导，请前往 Kubernetes Slack 的 `#prod-readiness` 频道（`https://kubernetes.slack.com/archives/CPNHUMN74`）联系。

### 特性启用与回滚（Feature Enablement and Rollback）

> **阶段要求**：当提案指向 **Alpha** 发行版时，本节**必须**填写完成。

###### 如何在运行中的集群（live cluster）中启用 / 禁用本特性？

> **填写说明**：在以下选项中保留适用项并删除其余项。关于[特性门控生命周期](https://git.k8s.io/community/contributors/devel/sig-architecture/feature-gates.md)及预期规范的文档与[现有特性门控列表](https://kubernetes.io/docs/reference/command-line-tools-reference/feature-gates/)可在线查阅。

- [ ] 特性门控（Feature gate，同时需在 `kep.yaml` 中填写对应值）
  - 特性门控名称（Feature gate name）：
  - 依赖该特性门控的组件（Components depending on the feature gate）：
- [ ] 其他机制（Other）
  - 描述该机制（Describe the mechanism）：
  - 启用 / 禁用该特性是否需要控制平面停机（downtime of the control plane）？
  - 启用 / 禁用该特性是否需要工作节点停机或重新置备（reprovisioning of a node）？

###### 启用该特性是否会改变任何默认行为？

> **填写说明**：任何默认行为的改变都可能令用户措手不及或破坏现有自动化脚本，因此此处务必极其审慎。

###### 该特性一旦启用后能否再被禁用（即能否回滚启用操作）？

> **填写说明**：描述这对现有工作负载造成的后果（例如：若这是一项运行时特性，回滚是否会破坏已在运行的应用？）。特性门控通常通过将标志设为 `false` 并重启组件来禁用，理想情况下不应需要其他额外修改即可完成禁用。
>
> **注**：同时须在 `kep.yaml` 中将 `disable-supported` 设置为 `true` 或 `false`。

###### 如果此前曾回滚禁用该特性，之后重新启用时会发生什么？

###### 是否存在针对特性启用/禁用的测试？

> **填写说明**：目前 e2e 测试框架尚不支持动态启用或禁用特性门控。然而，在负责管理带有及不带有该特性的数据的各个组件中，**必须**编写单元测试。至少应当考虑当 API 类型被修改时的版本转换测试（conversion tests）。
>
> 此外，对于引入了新 API 字段的特性，直接演练特性门控「开关切换（switch）」本身的单元测试（即测试：在已经写入包含新字段的对象之后，若禁用特性门控会发生什么）同样至关重要。此类测试的一个参考示例可参见 [Kubernetes PR 97058](https://github.com/kubernetes/kubernetes/pull/97058/files)。

### 灰度发布、升级与回滚规划（Rollout, Upgrade and Rollback Planning）

> **阶段要求**：当提案指向 **Beta** 发行版时，本节**必须**填写完成。

###### 灰度发布（rollout）或回滚（rollback）可能如何失败？是否会影响已经在运行的工作负载？

> **填写说明**：请尽可能保持「偏执级」的审慎推演——例如：如果部分组件在灰度过程中发生重启会怎样？务必充分考虑高可用（HA）集群场景（例如灰度期间部分 API Server 已开启特性标志而另一些尚未开启），同时考虑大规模集群场景以及特性启用/禁用如何在众多节点间分批推进。

###### 应当依据哪些具体指标（metrics）来触发回滚决策？

> **填写说明**：当该特性尚处于早期推广阶段时，用户/运维人员应当密切关注哪些信号来判断是否出现了严重问题？

###### 升级与回滚是否已经过测试？是否测试过「升级 -> 降级 -> 再升级」的完整路径？

> **填写说明**：请描述已完成的手工测试及其结果。从长远来看，我们希望能强制要求自动化升级/回滚测试，但目前仍缺少配套的基础设施与工具链，暂无法自动化实施。

###### 本次发布是否伴随任何特性、API、API 类型字段或命令行标志的弃用（deprecations）和/或移除（removals）？

> **填写说明**：即便严格遵循了弃用策略，此类变更仍可能令部分用户感到意外。

### 监控需求（Monitoring Requirements）

> **阶段要求**：当提案指向 **Beta** 发行版时，本节**必须**填写完成；进入 **GA** 阶段时本节同样为**必填**，审批人应当能够基于实际生产运行经验确认此前的回答。

###### 运维人员如何判断工作负载当前是否正在使用该特性？

> **填写说明**：理想情况下这应当是一个可观测指标（metric）。通过调用 Kubernetes API 查询状态（例如检查是否存在设置了字段 `X` 的对象）只能作为最后兜底手段。避免为此目的依赖日志或事件（Events）。

###### 正在使用该特性的终端用户如何确认该特性在其具体实例上正正常运行？

> **填写说明**：例如，若这是一项 Pod 相关特性，应当能够针对每一个具体 Pod 判断其是否正常运行。请在以下选项中保留适用项（可多选）并删除其余项。请在下方足够详尽地描述所有对终端用户可见的信号，以便其验证本特性的正确启用与运行；请牢记：终端用户通常无法查看组件内部日志或访问系统级指标。

- [ ] 事件（Events）
  - 事件原因（Event Reason）：
- [ ] API `.status` 字段
  - 状态条件名称（Condition name）：
  - 其他字段（Other field）：
- [ ] 其他方式（Other，仅作为最后手段）
  - 详情（Details）：

###### 本增强特性的合理服务等级目标（SLOs, Service Level Objectives）是什么？

> **填写说明**：此处用于定义该特性在「正常」状态下应呈现的服务质量水准。虽无法提供放之四海而皆准的完备指南，但在宏观层面（具体落地时需更精确定义）可参考如下形式：
> - 每日以 5XX 错误结束的 API 调用占比 `<= 1%`
> - 每日 CronJob「（作业实际创建时间 - 预期创建时间）」绝对值的 99 分位（P99）偏差 `<= 10%`
> - 每日 `/health` 健康检查请求中返回 200 状态码的占比 `>= 99.9%`
>
> 这些目标将直接帮助你在下一题中确定需要采集哪些度量指标（SLIs）。

###### 运维人员可使用哪些服务等级指标（SLIs, Service Level Indicators）来判定该服务的健康状况？

> **填写说明**：在以下选项中保留适用项并删除其余项。

- [ ] 指标（Metrics）
  - 指标名称（Metric name）：
  - [可选] 聚合方法（Aggregation method）：
  - 暴露该指标的组件（Components exposing the metric）：
- [ ] 其他方式（Other，仅作为最后手段）
  - 详情（Details）：

###### 是否存在任何缺失的指标（如果补充将会显著提升该特性的可观测性）？

> **填写说明**：请描述这些指标本身，以及它们当前未被添加的原因（例如性能开销、实现难度等）。

### 依赖项（Dependencies）

> **阶段要求**：当提案指向 **Beta** 发行版时，本节**必须**填写完成。

###### 本特性是否依赖集群中运行的任何特定服务？

> **填写说明**：请同时考虑集群级服务（如 `metrics-server`）以及节点级代理（如特定版本的 CRI）。重点关注所需的外部服务或可选服务——例如本特性是否依赖云厂商 API，或者外部软件定义存储/网络控制平面。针对每一项依赖，请按以下模板填写（同时考虑现有用户工作负载的运行、新工作负载的创建以及 DNS 等集群级基础设施服务）：

```text
  - [依赖服务名称]
    - 用途说明：
      - 该服务宕机中断对本特性的影响：
      - 该服务性能降级或高错误率对本特性的影响：
```

### 可扩展性（Scalability）

> **阶段要求**：**Alpha** 阶段强烈鼓励填写（评审人应考量并尝试回答）；**Beta** 阶段为**必填**（评审人必须回答）；**GA** 阶段为**必填**（审批人应能依据生产现场经验确认此前回答）。

###### 启用 / 使用该特性是否会产生任何新的 API 调用？

> **填写说明**：请描述新增调用，提供以下信息：
> - API 调用类型（例如 `PATCH pods`）
> - 预估吞吐量（estimated throughput）
> - 发起组件（例如 `Kubelet`、`Feature-X-controller`）
>
> 重点关注以下情形：
> - 组件开始对此前未曾 List/Watch 的资源执行 List 和/或 Watch；
> - 由某些 Kubernetes 资源变更所触发的级联 API 调用（例如对象 X 的更新触发对象 Y 的新更新）；
> - 用于状态对账的周期性 API 调用（例如定期拉取状态、心跳、选主 Leader Election 等）。

###### 启用 / 使用该特性是否会引入新的 API 类型？

> **填写说明**：请描述新增类型，提供以下信息：
> - API 类型（API type）
> - 单集群支持的对象数量上限（Supported number of objects per cluster）
> - 单命名空间支持的对象数量上限（针对命名空间作用域对象）

###### 启用 / 使用该特性是否会产生任何面向云厂商（Cloud Provider）的新调用？

> **填写说明**：请描述新增调用，提供：
> - 涉及哪些 API：
> - 预估增量规模：

###### 启用 / 使用该特性是否会增加现有 API 对象的体积或数量？

> **填写说明**：请描述变化情况，提供：
> - 涉及的 API 类型：
> - 预估单对象体积增长（例如：新增大小为 32B 的 annotation）：
> - 预估新增对象数量（例如：为每个现有 Pod 新增一个 Object X）：

###### 启用 / 使用该特性是否会增加现有 SLIs/SLOs 所覆盖操作的耗时？

> **填写说明**：请参阅 [Kubernetes 现有 SLIs/SLOs 规范](https://git.k8s.io/community/sig-scalability/slos/slos.md)。请思考是否增加了额外工作或在关键路径中插入了新步骤（例如启动容器前必须先执行 X 操作），并详述具体影响。

###### 启用 / 使用该特性是否会导致任何组件的资源占用（CPU、内存、磁盘、I/O 等）出现不可忽略的增长？

> **填写说明**：需要排查的要点包括：额外的内存驻留状态、额外的非平凡计算开销、对磁盘的频繁访问（包括日志量激增）、通过网络收发的大量数据等。请同时对照[系统支持规模阈值](https://git.k8s.io/community//sig-scalability/configs-and-limits/thresholds.md)，兼顾小规模与超大规模集群场景进行评估。

###### 启用 / 使用该特性是否可能导致某些节点资源（PID、Socket、Inode 等）耗尽？

> **填写说明**：请勿仅聚焦正常路径（happy cases），而应重点审视极端病理场景（pathological cases，例如探针耗时从毫秒变为分钟级、失败的 Pod 持续占用资源等）。如果任何资源存在被耗尽的可能，如何通过现有配额限制（例如单节点 Pod 上限）或本 KEP 新增的限制措施予以缓解？是否已运行或应当运行哪些压测来更好掌握性能特征并验证声明的上限？

### 故障排查（Troubleshooting）

> **阶段要求**：当提案指向 **Beta** 发行版时，本节**必须**填写完成；进入 **GA** 阶段时为**必填**，审批人应能依据现场经验确认此前回答。
>
> 本「故障排查」章节当前承担着**排障手册（Playbook）**的角色；未来可能会拆分为独立的 Playbook 文档（并可能附带更多监控细节），目前仍统一保留在此处。

###### 如果 API Server 和/或 etcd 不可用，本特性将作何反应？

###### 还有哪些其他已知故障模式（Failure Modes）？

> **填写说明**：针对每一种已知故障模式，请复制以下模板填写详细信息：

```text
  - [故障模式简述]
    - 检测方法（Detection）：如何通过监控指标发现？换言之，运维人员如何在不登录 Master 或 Worker 节点的前提下完成排查定位？
    - 缓解措施（Mitigations）：如何立即止血（尤其是针对已经在运行中的用户工作负载）？
    - 诊断信息（Diagnostics）：有助于排查问题的关键日志信息及所需的日志级别（Log Level）。在特性晋升至 Beta 前非强制要求。
    - 测试覆盖（Testing）：是否针对该故障模式编写了测试？若无，请说明原因。
```

###### 当 SLO 未能达标时，应当采取哪些排查步骤来定位问题根因？

---

## 实施历史（Implementation History）

> **填写说明**：本节应追踪记录 KEP 生命周期中的重要里程碑，例如：
> - `Summary` 与 `Motivation` 章节合入（标志着 SIG 正式立项接纳）；
> - `Proposal` 章节合入（标志着各方就拟议设计达成一致）；
> - 编码实现启动日期；
> - 首次提供本 KEP 初始实现的 Kubernetes 发行版；
> - 本 KEP 正式毕业为一般可用（GA）的 Kubernetes 发行版；
> - 本 KEP 退役（retired）或被取代（superseded）的时间节点。

---

## 局限与弊端（Drawbacks）

> **填写说明**：为什么本 KEP **不应该**被实施？（客观陈述该方案的固有代价、维护负担或潜在负面影响。）

---

## 替代方案（Alternatives）

> **填写说明**：你还考虑过哪些其他替代方案？为什么最终排除了它们？替代方案无需像正式提案那样详尽，但应当包含足够信息以清晰表达其设计思路及为何不被采纳。

---

## 所需基础设施（可选）（Infrastructure Needed (Optional)）

> **填写说明**：如果你需要由项目/SIG 提供的配套基础设施资源，请使用本节列明——例如新建子项目（subproject）、申请新代码仓库或 GitHub 相关配置权限。在此列出可使对应 SIG 尽早启动相关资源的申请流程。
