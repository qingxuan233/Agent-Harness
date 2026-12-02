# 工程实践档案 · Martin Fowler 专栏：驾驭框架值得付出算力成本吗？（成本经济学对照实验）

> 来源：[Naresh Jain: Are Harnesses Worth the Cost? (2026-10-13)](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/engineering/martinfowler-are-harnesses-worth-the-cost.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 实验设计：隔离双环对比（10 次独立运行 × 178 项外环验收）

作者构建了一个真实的 Java BFF 微服务需求（含消费者 HTTP API、下游 Order API 异步超时转 `202 Accepted` + monitor 轮询重试、Kafka 仅发首条商品且严守 Wire Contract、精细 HTTP 错误码 `400/429/502/503`），在隔离 Docker 中对比「无 Harness」与「内环行为 Harness（OpenAPI + AsyncAPI + 请求响应示例 + Specmatic Mock 与契约测试 Skill）」：
- **外环独立裁判**：178 项外部功能与故障恢复验收测试，内环 Agent 无法看到外环答案。

---

## 2. 颠覆预期的定量数据（GPT-6 Sol vs GPT-6 Luna）

| 模型（均低推理深度） | 条件 | 10 轮平均 Tokens | 平均耗时 | 单次估算成本 | 外环全通过率 |
|---|---|---|---|---|---|
| **GPT-6 Sol（旗舰）** | 无 Harness | 1,076,371 | 6m 51s | **~$0.406** | **10 / 10** |
| **GPT-6 Sol（旗舰）** | 有内环 Harness | 11,331,970（10.5×） | 19m 53s（2.9×） | ~$2.679（6.6×） | **10 / 10** |
| **GPT-6 Luna（轻量）** | 无 Harness | 5,860,736 | 15m 56s | ~$0.086 | **3 / 10** |
| **GPT-6 Luna（轻量）** | 有内环 Harness | 22,933,648（3.9×） | 35m 00s | **~$0.273** | **10 / 10** |

---

## 3. 无 Harness 失败根因：Attention Lapse（注意力衰减）

无 Harness 的 Luna 并非不会写代码（仍能通过 ≥144/178 项测试，94.8% 单点通过率），而是**系统性败在协议边界与集成接缝**：
1. **超时边界失守**：7 次未按需求把下游超时转为 `202` + monitor URL，而是错返 `503/400/429`；
2. **Wire Contract 违规**：3 次消息成功发到 Kafka，但 Spring 默认带出了 `__TypeId__` 头或将可选数组序列化为 `null`；
3. **精确错误码漂移**：用常规 `415` 替代需求明文要求的 `400`；
4. **环境配置名错配**：客户端读 `ORDER_API_API_KEY` 而启动注入 `ORDER_API_KEY`。

**核心隐喻**：**Harness 即「可执行注意力（Executable Attention）」**——它把书面需求变成亮红灯的环境变量与传感反馈，把 Agent 遗忘的边界拉回视野。

---

## 4. 工程经济结论与最佳实践

1. **模型能力改变的是传感器「何时运行」，而非「是否需要独立验收」**：
   - **旗舰 Frontier 模型**：内环全套重型交互会带来 10 倍成本浪费；改用「极简前馈 + **终局独立外环门禁**」即可兼顾低成本与客观验收；
   - **成本优化/轻量模型（或本地/隐私受限部署）**：全程开启内环连续行为 Harness，可用 **比裸跑旗舰模型低 33% 的成本（$0.273 vs $0.406）** 换取同等 10/10 交付可靠性。
2. **Guides 与 Sensors 同源校验**：测试运行前先跑 `examples validate` 校验示例与 OpenAPI 契约一致，防止 Guides 与 Sensors 自相矛盾搞糊涂 Agent；并且禁止实现 Agent 修改人类契约与夹具。
