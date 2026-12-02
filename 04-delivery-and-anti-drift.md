# 04 · 项目交付治理、防偏离（Anti-Drift）与传感遥测

> 版本：v3.3 ｜ 更新：2026-12-02 ｜ 上级索引：[README.md](README.md) ｜ 架构总纲：[01-harness-architecture.md](01-harness-architecture.md)
> 阅读收益（人）：掌握如何按 `Probability × Impact × Detectability` 风险矩阵缩放交付与审查力度、用棘轮管理豁免，并通过遥测与 GC 巡检防熵增。
> 理论基座：[OpenSSF Scorecard & KEP](docs/90-archive/specs/openssf-scorecard-and-kubernetes-kep.md)、[To Vibe or Not to Vibe](docs/90-archive/engineering/2025-09-martinfowler-to-vibe-or-not-to-vibe.md)、[OpenAI Harness Engineering](docs/90-archive/engineering/2026-02-openai-harness-engineering.md)、[Maintainability Sensors](docs/90-archive/engineering/2026-05-martinfowler-maintainability-sensors.md)。

---

## 1. 风险分级、动态审查矩阵与责任人

好的治理让流程复杂度严格匹配变更风险（任何人包括 Agent 可升档，降档须责任人说明依据），并结合 [To Vibe or Not to Vibe](docs/90-archive/engineering/2025-09-martinfowler-to-vibe-or-not-to-vibe.md) 的三维评估（`Probability × Impact × Detectability`）决定代码审查深度：

| 风险档 | 适用场景（三维特征） | 最小治理流与审查深度 |
|---|---|---|
| **L（低）** | 常见栈 + 低影响 + 高可发现性（文案、样式、局部重构或有完备单测的原型） | 任务卡 → 实现 → 门禁验证 → 抽检或免逐行审查 |
| **M（中）** | 新功能、跨模块修改、常规依赖升级、内部可见发布 | 轻量提案（Goals/Non-Goals/Owner/影响面）→ 重点审豁免与边界 → 验收 → 发布说明 |
| **H（高）** | 高概率/高影响/低可发现性（迁移、鉴权隐私、财务、无测试旧仓、外部 API、发布） | 完整 KEP 式提案 → 独立/SME/用户验收 → 运行就绪 PRR → 回滚演练 → Go/No-Go 签核 |

**最小责任矩阵**（小项目允许一人兼任，但不得填「Agent」或「待定」）：**DRI（结果负责人）**、**技术 Owner（可配合 `CODEOWNERS`）**、**业务/用户验收人（Agent 不可替代）**、**发布/运行 Owner**。

---

## 2. 需求基线、阶段门与发布底线

### 2.1 轻量需求基线与 G0~G7 阶段门

M/H 级改动在写代码前至少落盘：**Goals、Non-Goals、成功/失败场景、独立验收判据、依赖与影响面**。批准后即冻结为基线；基线后变更须走变更单并由 DRI 批准，禁止 Agent 在编码中私自降低验收标准。

| 阶段门 | 核心必答问题 | 不通过时 |
|---|---|---|
| **G0 立项发现** | 问题是否真实？已有证据与目标用户是谁？ | 暂停编码，补发现证据 |
| **G1 范围基线** | Goals/Non-Goals/验收判据/DRI 是否明确？ | 澄清后再排期，禁猜需求 |
| **G2 方案评估** | 接口/数据/兼容/隐私/运维成本是否评估？ | 高风险项需 Owner 签核 |
| **G3 实现验证** | 测试、反例、契约校验与文档联动是否完成？ | 不可标完成 |
| **G4 用户验收** | 关键 Happy Path 与失败恢复是否由代表用户走通？ | 技术测试不替代用户验收 |
| **G5 发布就绪** | 可重复部署、SLI/SLO 告警、Runbook、SBOM/来源追溯是否齐备？ | 判定 No-Go |
| **G6 发布观察** | 观察窗口、告警阈值、回滚触发条件与值班人是谁？ | 触发止损回滚与事故记录 |
| **G7 复盘健康度** | 里程碑评估 Continue / Pivot / Stop；清理债务并反哺 Harness | 避免沉没成本空转 |

每门记录 `PASS / FAIL / WAIVED`；`WAIVED` 须有批准人、理由、补偿控制与到期日，Agent 无权自行豁免。

### 2.2 兼容、隐私与供应链底线（M/H 级）

- **渐进弃用与兼容**：跨组件变更维护版本兼容矩阵；破坏性变更走 `新增兼容 → 双写迁移 → 切换 → 弃用窗口 → 移除`（`Experimental → Stable → Deprecated → Removed`）。
- **隐私全生命周期**：对个人/敏感业务数据登记「来源、合法依据、最小化脱敏、第三方边界（严禁把生产隐私输入未授权模型/测试集）、保留期与可验证删除」。
- **依赖与制品溯源**：锁死 lockfile、扫描高危漏洞（有期限与 Owner 才可豁免）、生成依赖清单/SBOM 并记录构建来源与哈希（参照 SLSA v1.2 分级渐进）。

---

## 3. 防偏离体系（Anti-Drift 四道防线与棘轮机制）

开发中最常见的偏离是「前 10 个 PR 很规范，第 50 个 PR 开始架构腐化、文档失真」。依靠以下四道防线锁死边界：

1. **防线一 · 独立基线锁定**：验收清单（`feature_list.json`）与 API 契约独立于实现存放，门禁禁止 Agent 删除或弱化验收条件。
2. **防线二 · 干净态微循环**：严格执行 `启动校准 → 单步切片 → 全量门禁 → 干净态提交`，阻断半成品跨会话累积。
3. **防线三 · 机械门禁左移（Shift Left）**：命名、体量、链接、版本一致、绝对路径/密钥扫描全部接入 `pre-commit` 与 CI；快速传感器跑在会话内，重型检查（全量回归/变异测试）跑在集成流水线。
4. **防线四 · 棘轮与可审计豁免（Ratchets & Auditable Suppressions）**：
   真实工程不是非黑即白。当规则存在合理例外（如某处确实需要 `any` 或局部高复杂度），一刀切报错会逼迫 Agent 绕过整个检查；完全放开又会失控。**解法**：
   - 在传感器提示中允许 Agent 添加**显式带理由的行级豁免**，或记录受控的局部阈值棘轮（只允许微调具体位置阈值，严禁关闭整条规则）；
   - **代码评审新焦距**：人类审查 AI PR 时，**第一眼直接看本次新增了哪些豁免注释与阈值调高**，高效率识别偷懒或设计坏味道。

```ts
// 正例（受控且可审计的豁免，评审一眼可见）
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- 兼容第三方 SDK 未导出类型的回调入参，计划在升级 v4 后移除
```

---

## 4. 传感器遥测与周期性垃圾回收（GC）

### 4.1 传感器有效性四象限诊断

借鉴 [Maintainability Sensors](https://martinfowler.com/articles/sensors-for-coding-agents.html)，记录门禁与传感器的历史触发趋势，避免「传感器失效而不自知」：

| 传感器状态 | 诊断结论 | 纠偏动作 |
|---|---|---|
| **长期 100% 绿灯** | 可能过于宽松或断言空洞，未拦截真实问题 | 造反例测试校验传感器有效性，必要时淘汰 |
| **持续红灯 / 高频被豁免** | 规则过噪、与业务冲突或缺少修复引导 | 优化 ACI 报错引导或精简规则，防反馈过载 |
| **先红后绿、触发率逐周下降** | 健康状态：Agent 正依据传感反馈自愈，Guides 有效 | 保留并归档典型案例 |
| **周期性复发同一种违规** | 仅靠局部提示未能根治上游习惯 | 将该模式补充进前馈规则或模板骨架 |

### 4.2 周期性垃圾回收（GC 巡检）

参照 [OpenAI Harness Engineering](https://openai.com/index/harness-engineering/)，每里程碑或每两周运行一次熵减扫描，清扫 6 类漂移：**`AGENTS.md` 超 120 行、孤儿文档与断链、失效命令契约、跨文档版本号/口径冲突、`CHANGELOG`/Playbook 超窗未归档、死代码与「只合代码未合知识」的遗留**。
