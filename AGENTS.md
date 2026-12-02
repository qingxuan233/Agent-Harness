# AGENTS.md

> 规范版本：v3.5 ｜ 更新：2026-12-02 ｜ 门禁：`node scripts/spec-check.mjs`
> 定位：本仓库为**规范与可执行 Harness 工具仓（Agent-Harness）**；兼顾中文深度学习参考与智能体高效执行（[README.md](README.md)），本文件仅记录运行所需的非显性硬约束。

## 1. 权威顺序与阅读预算

- **裁决顺序**：用户本轮指令 > 本文件 > `spec-check` 门禁 > `01~06` 规范分册 > `90-reference-and-templates.md` > `docs/90-archive/` 摘要层 > `full-texts/` 与 `originals/`（默认不读）。
- **预算**：单任务主题文档 ≤3 份；迭代框架需查文献时优先读 `docs/90-archive/{papers,engineering,specs}/` 摘要层（2~4KB），非溯源核查禁止将 `full-texts/` 或 `originals/` 整篇载入上下文；活跃规范单篇严格 ≤300 行。
- **压缩路由**：`01:控制论与成本调度` | `02:ACI与三层解耦` | `03:微循环/协作克制/pass^k` | `04:三维审查与棘轮GC` | `05:Reflexion/ACE/A-Mem/DGM` | `06:中英学术术语表`。

## 2. 校验与工具命令（三态退出码）

| 命令 | 作用 | 退出码契约 |
|---|---|---|
| `node scripts/spec-check.mjs` | 全仓门禁（命名/≤300行/<64KB/链接/路径卫生/版本/索引/SKILL/禁 emoji） | `0`=已验证通过，`1`=失败，`3`=已跳过 |
| `node scripts/spec-check.test.mjs` | 门禁反例自测套件（验证违规必被拦截） | `0`=已验证通过，`1`=失败 |
| `node scripts/playbook-curate.test.mjs` | ACE × A-Mem 策略策展引擎单元测试 | `0`=已验证通过，`1`=失败 |
| `git status --short` | 核对工作区与未跟踪文件 | `0`=正常 |

## 3. 操作边界与硬性不变量

| 可直接执行 | 须本轮明确授权 | 始终禁止 |
|---|---|---|
| 读文件、改文档、运行 `scripts/` 门禁与单测、只读 git 查询 | 删除/重命名外部引用文件、`git push`、改远程、调高体量阈值 | 弱化校验器使其变绿、将 `exit 3` 当通过、提交本机绝对路径或凭据、在正文中引入 emoji 或 `#anchor` 链接 |

1. **同步联动**：改动规范条款或版本号，必须同步 `AGENTS.md`、`README.md`、`01-harness-architecture.md`、`CHANGELOG.md` 并通过全部脚本。
2. **防坍塌演进**：跨任务经验更新采用 ACE 增量 Delta 机制，严禁 LLM 对长经验库做整文件重写。
3. **停止条件**：权威冲突、须越权、证据不足、预算耗尽、同类连续失败 2 次，或发现自己在弱化校验 → 立即停下给出 2~3 个选项。

## 4. 机器可读契约

```yaml
spec_version: "3.5"
exit_codes: { 0: VERIFIED, 1: FAILED, 3: SKIPPED }
limits:
  agents_md_warn_lines: 120
  agents_md_max_lines: 200
  active_doc_max_lines: 300
  single_file_max_bytes: 65536
  changelog_max_versions: 8
forbidden:
  - local_absolute_paths
  - markdown_anchor_links
  - emoji_in_active_specs
  - retired_v1_v2_filenames
  - mutating_validators_to_pass
```

## 5. 本文件维护

- **触发**：同一偏差被纠正 2 次、门禁命令变化或规范升版时同步更新；**新增一行优先精简等量旧行**，守住 ≤120 行推荐线。
- **改后必跑**：`node scripts/spec-check.mjs && node scripts/spec-check.test.mjs && node scripts/playbook-curate.test.mjs`。

<!-- END-OF-PROTOCOL -->
