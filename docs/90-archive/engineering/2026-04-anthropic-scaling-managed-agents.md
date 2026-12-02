# 工程实践档案 · Anthropic：规模化托管智能体——将「决策大脑」与「执行手脚」彻底解耦

> 来源：[Anthropic Engineering: Scaling Managed Agents: Decoupling the brain from the hands](https://www.anthropic.com/engineering/managed-agents)
> 作者：Lance Martin, Gabe Cemaj, Michael Cohen ｜ 日期：2026-04-08 ｜ 归档日期：2026-12-02 ｜ 状态：只读参考档案

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/engineering/anthropic-scaling-managed-agents.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 核心警示：Harness 假设会过期，且「别把组件养成了宠物」

- **Harness 假设过期实例**：Claude Sonnet 4.5 曾有「上下文焦虑（临近上限过早收尾）」，团队在 Harness 加了上下文重置；但升级到 Opus 4.5 后该缺陷消失，重置逻辑直接变成了**负重死代码（Dead Weight）**。
- **Pets vs Cattle 灾难**：早期把 Session、Harness 与 Sandbox 塞进同一容器——一旦容器挂掉或卡死，整个会话丢失，工程师甚至必须进容器抢救（把容器养成了「宠物」），还被迫在客户 VPC 网络打通上妥协。

---

## 2. 操作系统级虚拟化：Brain / Hands / Session 三层解耦

| 抽象接口 | 职责定位 | 工程收益 |
|---|---|---|
| **Brain（Harness 循环）** | 无状态调模型与路由工具调用的「大脑」 | 变成可随时重启的「牛群」；崩了直接 `wake(sessionId)` 从日志恢复 |
| **Hands（Sandbox & Tools）** | 通过统一接口 `execute(name, input) -> string` 调用的执行环境 | **按需延迟拉起**：不碰代码的回合不启容器，**p50 首字延迟 (TTFT) 降约 60%，p95 降超 90%**；支持一脑多手（多容器/手机/模拟器） |
| **Session（Append-Only 日志）** | 独立于上下文窗口外的持久事件流 `emitEvent / getEvents` | **Session 不等于 Context Window**：无需不可逆销毁旧消息，Harness 按需切片重组发给模型（兼顾 Prompt Cache 命中率） |

---

## 3. 结构化安全边界：凭证绝不进入 Sandbox

在耦合架构中，AI 生成的不可信代码与 API Token/私钥共处同一沙箱容器——一次 Prompt Injection 就能读出环境变量并发起无限制攻击。**结构性根治方案**：
- **Git 凭证隔离**：在沙箱初始化阶段由外部宿主完成仓库克隆与远端配置，容器内 Agent 正常 `git push/pull` 却永远接触不到原始 Token；
- **MCP Vault 代理**：OAuth Token 存放在沙箱外的安全 Vault；Agent 只拿会话凭证调 MCP 代理，由代理查 Vault 后转发外部请求，**Harness 与 Sandbox 本身永远见不到真实秘钥**。
