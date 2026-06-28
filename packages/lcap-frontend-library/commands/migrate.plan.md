---
description: 基于 spec.md 行为真值，按 knowledge-base §id 映射转换策略，规划文件路径，逐条核对陷阱，产出含路径锁定与风险评估的迁移方案。⛔需用户审批。
---

## 用户输入

```text
$ARGUMENTS
```

用户输入为资产名称（如 `cw_audio_view`）。若为空，展示 `specs/manifest.md` 中所有 spec-done 状态的资产供选择。

## 必要知识（必须在执行前 Read，不可跳过）

### 共通（所有资产类型）
1. **`workflows/migrate/knowledge-base.md`** — Vue2→Vue3 迁移先验知识（全文）
2. **`LEARNINGS.md`** — 先验/约束/checklist（若存在）

### 按 manifest.类型 附加（步骤 0 读取类型后加载）

**component** 额外 Read：
- `references/lcap-extension-component/SKILL.md`
- `references/lcap-extension-component/implementation-rules.md`

**logic** 额外 Read：
- `references/nasl-logic-authoring/SKILL.md`

**shared-composable**：无 extension-component / nasl-logic-authoring

> 转换与验收：component 以 KB + lcap-extension-component 为准；logic 以 KB §discipline + nasl-logic-authoring 为准。不得凭 AI 记忆。
> 全文 Read KB 后，按 KB §asset-applicability 与本文「资产类型分支」跳过不适用章节。

## 核心纪律

> **每个转换决策必须引用 KB 章节或 references 文档。**
> 不允许凭 AI 知识做决策。不确定时以 knowledge-base 为准。

## 禁止条款

- ❌ 凭 AI 知识做转换决策（必须引用 KB 章节或 references）
- ❌ 跳过 §pitfalls 核对（§pitfalls 叙事列表逐条确认是否命中）
- ❌ 使用 theme-variables 文档中不存在的 CSS 变量名
- ❌ 在 plan 中写 TDD 步骤编排（那属于 migrate.tasks）
- ❌ 在 plan 中重新提取 Vue2 行为（那属于 migrate.spec，已完成）

---

## 工作流程

### 步骤 0：读取资产类型

1. 从 `specs/manifest.md` 读取当前资产的「类型」列
2. 打开本文「资产类型分支」，**仅**执行该分支步骤
3. 禁止执行其他类型步骤（例：logic 禁止 E2E / ideusage / §alignment-checklist）

### 1. 确认资产

- 从 `specs/manifest.md` 确认资产存在且状态为 `🔍 spec-done`
- 读取 `specs/<NN>-<资产名>/spec.md`（Vue2 行为真值）

### 2. 映射转换策略

逐项制定转换策略，**每项必须引用对应 knowledge-base 章节**：

#### 2.1 架构转换

按 `migration-plan-template.md`「转换策略表」填写；每项必须引用 KB 章节（§mixin-composable、§vue3-children-clone、§pitfalls 等），不得凭 AI 记忆。

#### 2.2 Mixin → Composable（→ §mixin-composable）

对照 spec.md 中的 Mixin 调用点分析：
1. 列出所有方法 → spec.md 已标注是否有调用点
2. 按业务边界拆 `composables/useXxx.ts`（非按生命周期）
3. `defineExpose` 仅暴露原版已有 methods
4. 副作用（定时器/监听器/SDK）→ `onUnmounted` 显式销毁
5. 第三方 init → 放库的 `ready/onXxxReady` 回调

#### 2.3 样式转换（→ §css-vars + theme-variables-element-plus.md）

- 对照 §css-vars 映射表
- **交叉核对** `platform/theme-variables-element-plus.md` 确认变量名存在
- scoped style 强制

#### 2.4 风险与陷阱（→ §pitfalls 逐条核对）

逐条对照 §pitfalls 叙事列表（源 SKILL 17 条），标记本资产命中项：

| # | 陷阱 | 是否命中 | 预防措施 |
|---|------|---------|---------|
| 1 | （从 KB §pitfalls 逐条填写） | ✓/✗ | … |
| … | … | | |

### 2.0 确定资产类型分支

从 manifest 读取「类型」列：

| 类型 | plan 输出 |
|------|-----------|
| component | 现有文件路径表（api/ide/stories/e2e） |
| logic | 使用 `migration-plan-template.md` logic 文件表；ideusage/stories/css-vars 节标 N/A |
| shared-composable | 使用 shared 文件表；api/ide/stories 节标 N/A |

输出 plan.md 时必须含 `**资产类型**` 字段（与模板一致）。

### 3. 规划文件结构（路径锁定）

**文件路径规划表**：

| 模块 | 职责 | 产出路径 | 测试层 | 操作 |
|------|------|----------|--------|------|
| api.ts | NASL 接口声明 | `src/components/<name>/api.ts` | — | 新增 |
| ideusage.json | IDE 设计器配置 | `src/components/<name>/ideusage.json` | — | 新增 |
| index.vue | UI 组装 | `src/components/<name>/index.vue` | Vitest(DOM) + E2E | 新增 |
| useXxx.ts | 业务逻辑 | `src/components/<name>/composables/useXxx.ts` | Vitest(返回值) | 新增 |
| index.ts | 桶文件导出 | `src/components/<name>/index.ts` | — | 新增 |
| block.stories | 画布拖拽 | `src/components/<name>/stories/block.stories.js` | — | 新增 |
| example.stories | 功能 demo | `src/components/<name>/stories/example.stories.js` | — | 新增 |
| 单测 | Vitest | `src/components/<name>/__tests__/index.spec.ts` | — | 新增 |
| E2E | Playwright | `e2e/<name>.spec.ts` | — | 新增 |

**测试层说明**（→ `references/lcap-extension-component/workflow-guardrails.md`）：
- `Vitest(返回值)` — 纯逻辑，直接断言返回
- `Vitest(调用参数)` — 调用浏览器 API，仅 mock 验证调用参数
- `Vitest(DOM) + E2E` — DOM 操作，Vitest 验证结构，E2E 验证渲染

### 4. 复杂度评估

根据 spec.md 内容评估：
- **HIGH**：Mixin ≥ 3 或 Props ≥ 8 或第三方库 ≥ 2
- **MEDIUM**：1-2 Mixin 或有第三方库
- **LOW**：无 Mixin，Props ≤ 3，无第三方

### 5. ⛔ 用户审批门禁

展示方案摘要，等待用户确认后方可继续：
- 转换策略概要（关键决策点表格）
- 文件路径规划表
- 已识别风险（命中的 §pitfalls 陷阱）
- 复杂度评估 + 主要复杂点

**隐式审批判定**：
- 用户回复含 tasks/继续/开始/OK 等意图 → 视为审批通过
- 用户回复 `/migrate.tasks <资产名>` → 直接视为审批 + 进入 tasks
- 用户提出修改意见 → 按意见修改后重新展示

### 6. 写入方案

用户确认后：
- 将方案按 **`templates/migration-plan-template.md`** 格式写入 `specs/<NN>-<资产名>/plan.md`
- 更新 `specs/manifest.md`：状态 `🔍 spec-done` → `🔄 planned`

### 7. 报告

输出：
- 资产名称与类型
- 转换策略摘要（关键 3-5 项决策）
- 复杂度评估
- 下一步指引：`/migrate.tasks <资产名>` 编排 TDD 执行步骤

## 关键规则

- Vue2 源码是行为的唯一真值——本命令基于 spec.md 做映射，不重新解读源码
- 每个转换决策必须引用 KB 章节或 references（不凭 AI 知识猜）
- 文件路径规划表必须给出完整相对路径（禁止模糊描述）
- 样式映射必须交叉验证 `platform/theme-variables-element-plus.md` 中变量确实存在
- §pitfalls 叙事列表逐条核对不可跳过
- 用户审批门禁不可跳过
- plan.md 不包含 TDD 步骤编排（那是 tasks 的职责）
- 必须使用中文进行编排与报告
