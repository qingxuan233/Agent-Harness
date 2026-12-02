# 90 · 轻量模板集（全中文对照）、演进映射与文献出处

> 版本：v3.4 ｜ 更新：2026-12-02 ｜ 上级索引：[README.md](README.md) ｜ 术语基准：[06-glossary-and-terminology.md](06-glossary-and-terminology.md) ｜ 本地档案库：[docs/90-archive/README.md](docs/90-archive/README.md)
> 用途：按需复制中文对照工程模板、查询历史版本结构迁移映射、追溯前沿论文与一线团队文献来源。

---

## 附录 A：最小可落地模板集

### A1 `AGENTS.md` 极简增量骨架（推荐 ≤80~120 行）

```markdown
# AGENTS.md
> 规范基线：Agent-Harness v3.4 ｜ 更新：YYYY-MM-DD ｜ 门禁：`<校验命令>`

## 1. 权威顺序与阅读预算
- 用户指令 > 本文件 > 独立契约与门禁 > docs/ > 策略库 > 归档（默认不读）。
- 单任务主题文档 ≤3 份；先搜后读；改前必读原文。
- [压缩索引] `docs: <核心文件映射>`（优先检索本地版本索引而非凭预训练记忆推理）。

## 2. 非显性命令与三态退出码（仅写 README 查不到的定制命令）
| 命令 | 作用 | 退出码 |
|---|---|---|
| `<测试命令>` | 全量验证 | `0`=已验证通过，`1`=失败，`3`=已跳过未验证 |

## 3. 操作边界与特有禁区
| 可直接执行 | 须本轮明确授权 | 始终禁止 |
|---|---|---|
| 读、搜、跑测试/静态检查 | 写库/迁移/改钩子/删外部引用/推送 | 改校验器凑通过、泄露凭据/绝对路径、把退出码 3 当通过 |
- <本仓库特有陷阱或不可逆禁区，一行一条，可验证>

## 4. 停止条件与维护
- 权威冲突 / 须越权 / 证据不足 / 预算耗尽 / 同类连败 2 次 → 停下给出 2~3 个选项。
- 同一教训被纠正 2 次更新本文件，并同步精简等量旧行以守住 ≤120 行。
<!-- END-OF-PROTOCOL -->
```

### A2 `README.md` 与 `CHANGELOG.md` 最小骨架

- **`README.md`（≤200 行，面向人类）**：一句话定位 → 理念与架构概览 → 安装与快速启动步骤 → 全仓文档导航 → 维护入口。
- **`CHANGELOG.md`（窗口 ≤8 版，中英双标分组）**：`## [Unreleased]（待发布）` → `## [X.Y.Z] - YYYY-MM-DD`（仅列有内容的分组：`Added（新增）/ Changed（变更）/ Deprecated（已弃用）/ Removed（已移除）/ Fixed（修复）/ Security（安全）` + 验证输出）→ 底部「历史归档索引表」指向 `changelog/YYYY.md`。

### A3 不可变行为验收清单（`feature_list.json`，独立于实现）

```json
[
  {
    "id": "FEAT-001",
    "category": "契约超时语义",
    "description": "下游服务超时时返回 HTTP 202 状态码与可轮询监控链接",
    "verification": "npm run test:contract -- --grep FEAT-001",
    "passes": false
  }
]
```

### A4 ACE × A-Mem 策略库增量提案样例（配合 `scripts/playbook-curate.mjs`）

```json
{
  "votes": [{ "id": "PB-001", "verdict": "helpful" }],
  "links": [{ "from": "PB-001", "to": "PB-002" }],
  "sensor_upgrades": [{ "id": "PB-002", "sensor_path": "eslint/no-type-header" }],
  "adds": [
    {
      "domain": "api",
      "symptom": "下游超时错误返回 503 而非协议规定的 202",
      "root_cause": "异常拦截器遗漏捕获 SocketTimeoutException 异常类型",
      "fix": "将下游超时统一映射为 HTTP 202 并在响应头返回 Location 监控地址",
      "verify_cmd": "npm run test:contract -- timeout",
      "tags": ["timeout", "http-202", "contract"],
      "source": "PR-12"
    }
  ]
}
```

### A5 需求基线、发布签核卡与反思/飞轮提案卡

- **需求基线卡**：`编号 / 直接责任人(DRI) / 业务验收人 / 可观察目标(Goals) / 明确非目标(Non-Goals) / 成功与失败边界场景 / 独立验收判据 / 影响面(接口·数据库·权限·隐私·运维·文档)`。
- **发布签核卡（Go / No-Go）**：`DRI与发布负责人 / 源提交与制品哈希 / 迁移与回滚演练证据 / 监控告警与值班人 / 批准豁免项(含到期日) / 终局裁决(放行|暂缓)`。
- **任务内反思卡（Reflexion）**：`失效点（原假设 vs 实测结果）｜ 已排除根因 ｜ 下一轮单变量修正（第 N/2 次）`。
- **飞轮改进提案**：`触发来源(踩坑编号/摩擦信号 F-1~F-5/传感器遥测) ｜ 分流层级(计算型传感器/规则减法/技能/策略库/AGENTS.md) ｜ 风险×成本×收益评分 ｜ 反例验证命令`。

### A6 前沿技术与论文评估卡（用于跟踪前沿并迭代本框架）

```markdown
# 前沿技术评估：<论文/项目/文章中文译名（英文原名）>
- 一手来源与日期：<URL> ｜ 核实状态：已精读一手原文 / 仅摘要
- 核心结论与实证边界：<实验条件、基座模型、样本规模与适用局限>
- 对本体系的影响：[ ] 推翻旧假设 [ ] 填补空白 [ ] 仅特定场景参考 [ ] 暂不采纳
- 拟改造位置与反例验证：<对应 01~06 章节或 scripts/，改前与改后可验证差异>
```

---

## 附录 B：版本结构迁移映射（v1.x / v2.0 → v3.4）

| 历史旧文件 | 当前落位 | 演进摘要 |
|---|---|---|
| `01-core-spec.md`（v1） | [01 架构原理](01-harness-architecture.md) + [02 上下文治理](02-context-and-repo-design.md) + [05 自我演进](05-agent-evolution-and-playbook.md) | 拆解 673 行巨石文档，升级为控制论架构与可执行脚本体系 |
| `02-agent-workflow.md`（v1） | [03 执行与验收](03-execution-and-verification.md) | 融合微循环、反思内环、多智能体克制、`pass^k` 与安全底线 |
| `03-project-delivery.md` + `04-delivery-and-evolution.md`（v2） | [04 交付与防偏离](04-delivery-and-anti-drift.md) | 聚焦三维动态审查、棘轮与可审计豁免、传感器遥测与垃圾回收巡检 |
| `05-pitfalls-and-knowledge-loop.md`（v2） | [05 自我演进](05-agent-evolution-and-playbook.md) + [策略策展脚本](scripts/playbook-curate.mjs) | 升级为三尺度自演进体系（Reflexion / ACE × A-Mem / DGM） |

---

## 附录 C：文献归档与早期本地实践溯源

- **全部 42 份一手前沿论文、一线工程团队报告与开源协议原件**：均已完整汉化整理并归档于 [docs/90-archive/README.md](docs/90-archive/README.md)（按 `papers/`、`engineering/`、`specs/` 分类存放，支持离线查阅）。
- **早期本地项目经验溯源**：`[P1-FC]`、`[P2-ERP-R]`、`[P3-haydn]`、`[P4-QX]`、`[P5-ERP-S]` 初始调研底稿已随 v3.3.1 退役移除，其高价值机制（阅读预算、三态退出码、权威七级、反例五步法、归档窗口制度）已全部吸收并沉淀至本体系正文。
