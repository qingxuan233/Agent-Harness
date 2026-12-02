# 开源规范档案 · Conventional Commits v1.0.0 & SemVer v2.0.0

> 来源：[Conventional Commits v1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) ｜ [Semantic Versioning v2.0.0](https://semver.org/)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手官网规范整理）

---

## 1. Conventional Commits v1.0.0 语法与语义映射

提交消息格式：`<type>[optional scope][!]: <description>`，可选附加正文与 Footer（如 `BREAKING CHANGE: <说明>` 或 `Refs: #123`）。

| 类型 | 语义含义 | 与 SemVer 联动规则 |
|---|---|---|
| `fix:` | 修复既有代码缺陷 | 对应 **PATCH**（`0.0.X`） |
| `feat:` | 向代码库引入新功能或新规则 | 对应 **MINOR**（`0.X.0`） |
| `BREAKING CHANGE:`（Footer）或 `type!:` | 引入不兼容的 API / 红线变更 | 对应 **MAJOR**（`X.0.0`） |
| `docs:` / `refactor:` / `test:` / `chore:` / `ci:` / `build:` / `perf:` | 文档、重构、测试、杂项等补充类型 | 按团队约定归类（默认不单独升功能号，除非含 `!`） |

**核心价值**：让人类、Agent 与自动化脚本能够直接从 Git 提交历史解析破坏性变更并自动生成 `CHANGELOG.md` 草案。

---

## 2. Semantic Versioning (SemVer) v2.0.0 核心契约

版本号格式 `MAJOR.MINOR.PATCH`（可带预发布 `-alpha.1` 与构建元数据 `+001`）：
1. **MAJOR**：当你做了**不兼容的 API / 规范红线变更**时递增（并同时将 MINOR 和 PATCH 清零）。
2. **MINOR**：当你**向下兼容地新增功能或条款**时递增（清零 PATCH）；旧特性标为 `Deprecated` 时也应升 MINOR 提醒用户。
3. **PATCH**：当你做了**向下兼容的问题修正或文案澄清**时递增。
4. **不可变原则**：某个版本一旦正式发布，**严禁原地修改该版本制品内容**；任何修复必须发布新版本号。
5. **先行版 `0.y.z`**：用于初期快速迭代，公开接口尚未稳定，随时可能不兼容变更；`1.0.0` 起正式确立公开契约。
