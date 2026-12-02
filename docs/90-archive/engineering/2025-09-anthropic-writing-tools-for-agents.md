# 工程实践档案 · Anthropic: 如何用 Agent 协同写出高质量 Agent 工具

> 来源：[Anthropic Engineering: Writing effective tools for agents — with agents](https://www.anthropic.com/research/writing-tools-for-agents)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/engineering/anthropic-writing-tools-for-agents.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 范式转换：工具是「确定性系统 × 非确定性 Agent」之间的契约

传统 API 面向确定性程序（`getWeather("NYC")` 行为恒定），而 Agent 工具面对的是会推理、也会误读或编造参数的概率模型。**人机协作中好用的工具，对人类通常也很直观**，关键迭代闭环是：

`快速原型 (本地 MCP) → 真实复杂任务评测集 (CoT + Interleaved Thinking) → 把失败轨迹喂给 Claude Code 自动重构工具定义与实现 → Held-out 集防过拟合验证`

---

## 2. 高效工具设计五大黄金法则

1. **合并高频多步操作，拒绝「API 1:1 透传包装」**：
   - 不要提供 `list_contacts` 让模型把几千条通讯录全部读进上下文；改提供 `search_contacts`；
   - 不要拆成 `list_users + list_events + create_event`；合并为一个高杠杆 `schedule_event`；
   - 不要给 `read_logs`；改给带上下文窗口的 `search_logs`；合并 `get_customer_context`。
2. **命名空间隔离（Namespacing）**：工具数一多（数十个 MCP Server），按服务与资源前缀分组（如 `asana_projects_search`、`jira_search`），降低选错工具概率。
3. **返回高信噪比自然语义，隐藏加密机器 ID**：
   - 优先返回 `name / image_url / file_type`，减少 `uuid / mime_type` 等无意义噪声；
   - 提供 `response_format: "detailed" | "concise"` 参数开关——`concise` 仅返回正文（72 tokens），需要下游 ID 时再传 `detailed`（206 tokens），实测省约 2/3 上下文。
4. **分页、截断与可操作错误引导**：
   - Claude Code 默认将单次工具返回限制在 **25,000 tokens** 内；截断时给出「改用更小过滤条件或分页」的引导提示；
   - 输入校验报错禁止丢裸堆栈，必须返回清晰可执行的参数示范。
5. **像给新同事写文档一样雕琢参数与描述**：
   - 把 `user` 改为 `user_id` 消除歧义；利用真实轨迹发现隐性怪癖（例如官方曾从轨迹发现 Claude 调 Web Search 时总爱擅自拼接年份 `2025`，通过精修描述修复）。
