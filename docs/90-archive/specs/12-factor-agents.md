# 开源规范档案 · 12-Factor Agents (生产级 LLM 应用十二要素)

> 来源：[humanlayer/12-factor-agents](https://github.com/humanlayer/12-factor-agents) ｜ 作者：Dex Horthy
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手 GitHub README 与 12 篇正文章节整理）

---

## 核心定位

调研百余位生产环境 SaaS 构建者后发现：真正能稳定交付给客户的产品，往往不是把 Prompt 和一袋子工具扔进 `while True` 黑盒框架里跑通的，而是**「以确定性软件工程为主体，把 LLM 精确嵌入关键决策节点」**的模块化软件。

---

## 十二要素全览与核心实践

| 编号 | 要素 | 核心机制与工程落点 |
|---|---|---|
| **Factor 1** | Natural Language to Tool Calls | 把自然语言意图稳定转化为结构化工具调用（JSON/函数意图） |
| **Factor 2** | **Own your prompts** | 提示词是一等公民代码，必须显式版本控制、可测试、可读，禁止藏在黑盒框架默认模板里 |
| **Factor 3** | **Own your context window** | 打破僵化的 `system/user/assistant/tool` 四角色消息套路；可用自定义 XML/YAML 单块结构把事件流喂给模型，最大化注意力效率 |
| **Factor 4** | Tools are just structured outputs | 工具调用本质上是确定性代码对 LLM 结构化输出的 `switch/case` 分发 |
| **Factor 5** | Unify execution state and business state | 将执行进度与业务状态统一存储在同一持久化状态机（如 Thread Events），不搞两套状态同步 |
| **Factor 6** | Launch/Pause/Resume with simple APIs | 支持用轻量 API（如 Webhook）随时挂起并从断点恢复长周期 Agent |
| **Factor 7** | Contact humans with tool calls | 向人类求助、澄清或请求审批本身就是一个标准 Tool Call（结构化载荷） |
| **Factor 8** | **Own your control flow** | 必须拥有**在「工具选择」与「工具执行」之间打断并保存状态**的能力——同步拉取直接 `continue`，高危写操作（如部署）发审批后 `break` 退出循环等待 Webhook 唤醒 |
| **Factor 9** | **Compact Errors into Context Window** | 把工具错误紧凑格式化注入上下文供模型自修正；同时设连续报错阈值（如连错 3 次）防止死循环 |
| **Factor 10** | **Small, Focused Agents** | **每个自主 Agent 控制在 3~10 步（最多 ~20 步）**——步数越多上下文越长、错误率越高；大任务用确定性代码串联多个小专注 Agent |
| **Factor 11** | Trigger from anywhere, meet users where they are | 支持从 Slack、邮件、Webhook、定时任务等多入口触发并回传结果 |
| **Factor 12** | Make your agent a stateless reducer | 把 Agent 抽象为无状态 Reducer：`(CurrentState, NewEvent) -> NextState` |

---

## 关键控制流模板（Factor 8 精要）

```python
while True:
  next_step = await determine_next_step(thread_to_prompt(thread))
  if next_step.intent == 'request_clarification':
    await send_message_to_human(next_step)
    await db.save_thread(thread)
    break  # 异步挂起等待人类回复
  elif next_step.intent == 'fetch_open_issues':
    issues = await linear_client.issues()
    thread.events.append({'type': 'fetch_result', 'data': issues})
    continue  # 只读查询立即回填上下文继续
  elif next_step.intent == 'deploy_prod':
    await request_human_approval(next_step)
    await db.save_thread(thread)
    break  # 在工具选择与执行之间断开源头拦截高危操作
```
