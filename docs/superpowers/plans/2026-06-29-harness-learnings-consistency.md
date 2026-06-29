# Harness / LEARNINGS 文档一致性修复 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 消除 harness 被误解为 migrate 专属或顺序收尾阶段的文档歧义，并在 flow 层对称声明 LEARNINGS 消费。

**Architecture:** create / migrate / harness 为三条并列路由；LEARNINGS 为横切层（harness 写、create+migrate 读）。统一 SKILL / flow / USAGE / README 表述，移除 migrate 报告模板中的归因提示以保持「零自动提示」原则。

**Tech Stack:** Markdown Skill 文档

---

## 修复项对照

| # | 问题 | 修复动作 | 文件 |
|---|------|----------|------|
| 1 | 「闭环」像顺序流程 | 改为「三条并列路由 + LEARNINGS 横切」 | SKILL.md, USAGE.md §3.1, README.md |
| 2 | migrate report 有归因提示 | 删除可选归因段落 | migration-report-template.md |
| 3 | flow 层未声明 LEARNINGS | 新增对称「LEARNINGS 消费」节 | create/flow.md, migrate/flow.md |
| 4 | USAGE harness 表未分 create/migrate | 替换为双列消费表 | USAGE.md §4.3 |
| 5 | 断路器「归因」歧义 | 改为「根因分析」（非 harness） | USAGE.md 失败处理表 |

---

### Task 1: 修正顶层路由表述

**Files:**
- Modify: `packages/lcap-frontend-library/SKILL.md`
- Modify: `USAGE.md`（§3.1 导语）
- Modify: `README.md`（工作流一览后）

- [x] SKILL.md：「create → migrate → harness 闭环」→ 三条并列路由 + LEARNINGS 横切说明
- [x] USAGE §3.1：补充并列路由说明
- [x] README：工作流表后补充 harness 定位一句

### Task 2: flow 层声明 LEARNINGS 消费

**Files:**
- Modify: `packages/lcap-frontend-library/workflows/create/flow.md`
- Modify: `packages/lcap-frontend-library/workflows/migrate/flow.md`

- [x] create/flow.md：在「执行规则」后新增「LEARNINGS 消费（只读）」节（plan / implement / self-check）
- [x] migrate/flow.md：对称新增（plan / green / check）

### Task 3: 移除 migrate 专属归因提示

**Files:**
- Modify: `packages/lcap-frontend-library/templates/migration-report-template.md`

- [x] 删除「经验沉淀（可选）…归因回流」段落

### Task 4: 更新 USAGE Harness 章节

**Files:**
- Modify: `USAGE.md` §4.3、失败处理表

- [x] §4.3：明确 harness 独立路由、create+migrate 均可写入来源
- [x] 消费表拆分为 create | migrate 两列
- [x] 失败表「归因」→「根因分析（非 harness 路由）」

### Task 5: 验证

- [x] `rg -i 'create → migrate → harness|经验沉淀.*归因'` 无残留歧义表述
- [x] `npm test` 通过
