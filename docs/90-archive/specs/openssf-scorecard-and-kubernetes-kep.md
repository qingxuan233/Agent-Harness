# 开源规范档案 · OpenSSF Scorecard & Kubernetes KEP 治理原件

> 来源：[OpenSSF Scorecard Checks](https://github.com/ossf/scorecard/blob/main/docs/checks.md) ｜ [Kubernetes KEP Template](https://github.com/kubernetes/enhancements/blob/master/keps/NNNN-kep-template/README.md) ｜ [SLSA v1.2](https://slsa.dev/spec/v1.2/requirements)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手 GitHub 原件与官网整理）

---

## 1. OpenSSF Scorecard 20 项供应链安全检查清单（按风险视角）

| 类别 | 核心检查项 | 防护的核心风险 |
|---|---|---|
| **分支与评审门禁** | `Branch-Protection`、`Code-Review`、`CI-Tests` | 防恶意/未经评审代码直入主干、防强推改写公开历史 |
| **CI/CD 与构建卫生** | `Dangerous-Workflow`、`Token-Permissions`、`Pinned-Dependencies`、`Binary-Artifacts` | 防 GitHub Actions 注入与过度权限、依赖版本漂移、不可审查的二进制入仓 |
| **漏洞与依赖维护** | `Vulnerabilities`、`Dependency-Update-Tool`、`SAST`、`Fuzzing`、`Maintained` | 提前拦截已知 CVE、引入静态安全扫描与模糊测试 |
| **合规与制品溯源** | `License`、`SBOM`、`Signed-Releases`、`Packaging`、`Security-Policy`、`CII-Best-Practices`、`Contributors`、`Webhooks` | 确保许可证合规、提供 SBOM 与签名可验证制品、公开安全漏洞上报渠道（`SECURITY.md`） |

> 配合 **SLSA v1.2**（按 Build Track 与 Source Track 双轨分级推进，不再沿用已退役的 v1.1 单一等级）。

---

## 2. Kubernetes KEP 提案与生产就绪审查（PRR）标准骨架

高风险/跨模块特性提案直接裁剪沿用 KEP 的核心章节顺序：

1. **元数据（`kep.yaml`）**：Title、Authors、Owning-SIG、Status（`provisional / implementable / implemented`）、Approvers。
2. **Summary & Motivation（Goals / Non-Goals）**：先把「要达成的可观察目标」和「明确不做什么」讲透再谈设计；争议段落显式标记 `<<[UNRESOLVED]>>`。
3. **Proposal & Risks/Mitigations**：用户故事、边界约束、潜在风险及对策。
4. **Design Details & Test Plan**：必须涵盖单元测试、集成测试与端到端测试闭环。
5. **Graduation Criteria & Upgrade/Version Skew Strategy**：明确 `Alpha → Beta → GA` 毕业门禁，以及多组件版本偏差下的升降级先后顺序。
6. **Production Readiness Review (PRR) 问卷**：强制回答 **Feature Enablement & Rollback**（开关与安全回滚）、**Monitoring Requirements**（SLI/SLO 指标与告警）、**Dependencies / Scalability / Troubleshooting**（依赖影响、规模瓶颈与排障 Runbook）。
7. **Drawbacks & Alternatives**：记录否决掉的备选方案与已知缺点。
