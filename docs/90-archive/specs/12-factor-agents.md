# 开源规范档案 · 12-Factor Agents（生产级大语言模型应用十二要素）

> 来源：[humanlayer/12-factor-agents](https://github.com/humanlayer/12-factor-agents) ｜ 作者：Dex Horthy
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手 GitHub 仓库与 12 篇正文章节严谨汉化）

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/specs/12-factor-agents.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 核心工程判断

作者调研百余位生产环境 SaaS 构建团队后得出关键结论：真正能够在真实客户场景稳定交付的智能体系统，绝非把「提示词 + 一堆工具」塞进黑盒 `while True` 循环的结果，而是**「以确定性传统软件工程为主体架构，仅在最关键的语义决策节点嵌入大模型推理」**的模块化工程体系。

---

## 十二要素全景对照表

| 编号 | 英文要素名 | 严谨中文译名与核心工程机制 |
|---|---|---|
| **要素 1** | Natural Language to Tool Calls | **自然语言转结构化工具调用**：将模糊的用户自然语言意图稳定解析为强类型 JSON 或函数调用参数 |
| **要素 2** | Own your prompts | **完全掌控你的提示词**：提示词是一等公民源码，必须显式入库版本管理与测试，严禁深埋在黑盒框架的默认模板里 |
| **要素 3** | Own your context window | **完全掌控你的上下文窗口**：不必受限于僵化的四角色聊天消息数组，可采用紧凑的自定义 XML/YAML 单块事件流喂给模型，最大化注意力密度 |
| **要素 4** | Tools are just structured outputs | **工具本质上只是结构化输出**：工具调用不过是确定性代码对模型输出的结构化 JSON 进行 `switch/case` 分支路由 |
| **要素 5** | Unify execution state and business state | **统一执行状态与业务状态**：将 Agent 的执行进度日志与业务数据库状态统一存入同一持久化事件流（Thread Events），消灭两套状态同步分裂 |
| **要素 6** | Launch/Pause/Resume with simple APIs | **用极简接口实现启动、暂停与恢复**：支持通过标准 API 或 Webhook 随时挂起长任务并从精确断点无缝恢复 |
| **要素 7** | Contact humans with tool calls | **通过工具调用联系人类**：向人类澄清歧义、请求审批或上报阻塞本身就是一个标准结构化工具调用 |
| **要素 8** | Own your control flow | **完全掌控你的控制流**：系统必须拥有**在「模型选择工具」与「实际执行工具」之间打断并挂起**的能力——只读查询立即回填上下文继续，高危写操作（如生产部署）发出审批后退出当前循环，等待外部回调唤醒 |
| **要素 9** | Compact Errors into Context Window | **将报错紧凑压缩回上下文**：把工具失败堆栈提纯为核心错误原因注入上下文供模型自修正，同时严控连续失败阈值防死循环 |
| **要素 10** | Small, Focused Agents | **小而专注的智能体**：**每个自主智能体仅负责 3~10 步（最多约 20 步）的局部子任务**；上下文越长错误率越高，宏大流程应由确定性代码串联多个小专注智能体 |
| **要素 11** | Trigger from anywhere, meet users where they are | **随处触发，直达用户所在现场**：支持从 Slack、邮件、工单、定时任务等工作流原生入口触发与回传 |
| **要素 12** | Make your agent a stateless reducer | **将智能体设计为无状态归约器**：把单步决策抽象为纯函数 `(当前状态, 新事件) -> 下一状态`，彻底解耦状态与算力 |

---

## 要素 8 关键控制流代码范式（含中文注释）

```python
while True:
  # 由模型基于当前事件流决定下一步结构化意图
  next_step = await determine_next_step(thread_to_prompt(thread))

  if next_step.intent == 'request_clarification':
    # 需要人类澄清：发消息并持久化状态，立即跳出循环等待异步回复
    await send_message_to_human(next_step)
    await db.save_thread(thread)
    break
  elif next_step.intent == 'fetch_open_issues':
    # 安全只读查询：同步执行并将结果追加进上下文后继续下一轮
    issues = await linear_client.issues()
    thread.events.append({'type': 'fetch_result', 'data': issues})
    continue
  elif next_step.intent == 'deploy_prod':
    # 高危不可逆操作：在工具选择与执行之间断开源头，发起人工审批并挂起
    await request_human_approval(next_step)
    await db.save_thread(thread)
    break
```
