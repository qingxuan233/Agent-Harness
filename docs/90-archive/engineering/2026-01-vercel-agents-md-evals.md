# 工程实践档案 · Vercel: 在框架知识评测中 AGENTS.md 为何击败了 Skills

> 来源：[Vercel Blog: AGENTS.md outperforms skills in our agent evals](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals)
> 作者：Jude Gao ｜ 日期：2026-01-27 ｜ 归档日期：2026-12-02 ｜ 状态：只读参考档案

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/engineering/vercel-agents-md-evals.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 评测背景：解决模型训练数据滞后的新版 API 陷阱

当项目使用模型预训练截止日期之后的新 API（如 Next.js 16 的 `'use cache'`、`connection()`、`forbidden()`）时，Agent 常凭过时记忆生成错误代码。Vercel 团队针对这些新 API 构建了严苛的行为评测集，对比「按需加载的 Skill」与「常驻在 `AGENTS.md` 中的压缩索引」。

---

## 2. 惊人的量化对比结果

| 配置方案 | 总通过率 | Build | Lint | Test | 核心问题 / 现象 |
|---|---|---|---|---|---|
| **Baseline（无文档）** | 53% | 84% | 95% | 63% | 凭过时预训练记忆瞎写 |
| **Skill（默认按需触发）** | **53%（+0pp）** | 84% | 89% | 58% | **56% 的评测中 Agent 根本没调用 Skill**；闲置 Skill 甚至引入了轻微干扰 |
| **Skill + 显式触发指令** | **79%（+26pp）** | 95% | 100% | 84% | 触发率升至 95%+，但**极度脆弱于措辞**："先调 Skill" 会漏掉改 `next.config.ts`，"先探项目再调 Skill" 才能全过 |
| **`AGENTS.md` 内嵌 8KB 压缩索引** | **100%（+47pp）** | **100%** | **100%** | **100%** | **零决策点、每轮稳定可见、无调用顺序冲突** |

---

## 3. 为什么「被动上下文（索引）」胜过「主动检索（Skill）」

1. **消除决策门（No Decision Point）**：Agent 无需判断「我此刻要不要去查文档」——关键路径图已经摆在眼前。
2. **恒定可用性（Consistent Availability）**：每轮推理都在系统上下文中，不会因异步拉取遗漏。
3. **无顺序冲突（No Ordering Issues）**：不会因为「先看文档还是先看代码」的措辞微小差异引发大面积波动。

### 体积控制秘诀：管道符极简压缩索引（40KB → 8KB，压缩 80%）

Vercel 没有把 40KB 全文塞进 `AGENTS.md`，而是只塞入 **8KB 的目录-文件映射表** + 一句核心提示：
`IMPORTANT: Prefer retrieval-led reasoning over pre-training-led reasoning`，指示 Agent 到 `.next-docs/` 按需精确读取对应文件。

**适用边界划分**：**横向、全局性的版本与框架知识索引**适合压缩进 `AGENTS.md`；**纵向、有副作用或人工显式发起的动作工作流**（如版本升级、发布、迁移）更适合封装为 Skills。
