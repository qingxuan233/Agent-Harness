# 开源规范档案 · OpenSSF Scorecard 供应链安全与 Kubernetes KEP 提案规范

> 来源：[OpenSSF Scorecard Checks](https://github.com/ossf/scorecard/blob/main/docs/checks.md) ｜ [Kubernetes KEP Template](https://github.com/kubernetes/enhancements/blob/master/keps/NNNN-kep-template/README.md) ｜ [SLSA v1.2](https://slsa.dev/spec/v1.2/requirements)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手 GitHub 原件与官网严谨汉化）

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/specs/openssf-scorecard-checks.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. OpenSSF Scorecard 20 项供应链安全检查清单（完整汉化对照）

| 安全维度 | 原始检查项与严谨中文译名 | 防护的核心供应链风险 |
|---|---|---|
| **分支与评审门禁** | `Branch-Protection`（分支保护规则）<br>`Code-Review`（强制代码评审）<br>`CI-Tests`（持续集成测试验证） | 防止未经审查或恶意注入的代码直接进入受保护主干分支；防止强制推送改写公开历史 |
| **CI/CD 与构建卫生** | `Dangerous-Workflow`（危险工作流模式检测）<br>`Token-Permissions`（最小化令牌权限）<br>`Pinned-Dependencies`（依赖哈希锁定）<br>`Binary-Artifacts`（禁止二进制制品入仓） | 防止工作流脚本注入与权限过高；防止上游依赖静默漂移及不可审计的黑盒可执行文件混入源码仓 |
| **漏洞与依赖维护** | `Vulnerabilities`（已知漏洞扫描）<br>`Dependency-Update-Tool`（自动依赖更新工具）<br>`SAST`（静态应用安全测试）<br>`Fuzzing`（模糊测试）<br>`Maintained`（项目活跃维护度） | 提前阻断公开高危漏洞（CVE）；通过静态分析与模糊测试发现边界安全缺陷 |
| **合规与制品溯源** | `License`（开源许可证声明）<br>`SBOM`（软件物料清单）<br>`Signed-Releases`（发行版密码学签名）<br>`Packaging`（标准化打包工作流）<br>`Security-Policy`（安全漏洞上报政策 `SECURITY.md`）<br>`CII-Best-Practices`（OpenSSF 最佳实践徽章）<br>`Contributors`（贡献者多样性）<br>`Webhooks`（安全配置钩子） | 保证分发许可合规、提供可追溯的物料清单与可验签的官方构建产物、建立负责任的安全漏洞披露渠道 |

> 配合 **SLSA v1.2（供应链制品等级规范）**：按构建轨道（Build Track）与源码轨道（Source Track）双轨分级推进来源证明（Provenance），不将已退役的 v1.1 单一等级当作当前合规基线。

---

## 2. Kubernetes KEP（增强提案）与生产就绪审查标准骨架

高风险或跨模块架构特性提案，推荐按以下严谨结构编写：

1. **提案元信息（`kep.yaml`）**：标题（Title）、作者（Authors）、责任小组（Owning-SIG）、状态（`provisional 草案 / implementable 可实施 / implemented 已落地`）、批准人列表（Approvers）。
2. **摘要与动机（Summary & Motivation）**：
   - **目标（Goals）**：明确列出可观察、可验证的预期收益；
   - **非目标（Non-Goals）**：显式划定本期坚决不做的边界，防止范围蔓延；
   - 尚存争议的段落显式标记为 `<<[UNRESOLVED（未决争议）]>>`。
3. **详细方案与风险对策（Proposal & Risks/Mitigations）**：典型用户故事、约束条件、潜在故障风险及缓解预案。
4. **设计细节与测试计划（Design Details & Test Plan）**：必须覆盖单元测试、集成测试与端到端测试闭环。
5. **毕业标准与升降级兼容策略（Graduation Criteria & Version Skew Strategy）**：明确从试验期（Alpha）→ 公测期（Beta）→ 正式版（GA）的量化毕业门槛，以及多组件版本偏差下的升级与回退顺序。
6. **生产就绪审查问卷（Production Readiness Review, PRR）**：上线前强制回答五类运维问题——
   - 特性开关与安全回滚路径（Feature Enablement & Rollback）；
   - 渐进发布与回滚演练计划（Rollout & Upgrade Planning）；
   - 核心健康指标与可观测告警需求（Monitoring Requirements）；
   - 外部依赖与扩展性瓶颈评估（Dependencies & Scalability）；
   - 线上故障排查与排障手册（Troubleshooting）。
7. **已知缺点与被否决备选方案（Drawbacks & Alternatives）**：忠实记录架构取舍理由，避免后人重复踏入已否决的误区。
