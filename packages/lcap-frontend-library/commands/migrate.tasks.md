---
description: 将 plan.md 展开为 TDD 结构化执行步骤，初始化行为等价矩阵——确保 spec.md 中每个行为有对应的测试任务和实现任务，形成可追踪的等价性保证链。
---

## 用户输入

```text
$ARGUMENTS
```

用户输入为资产名称（如 `cw_audio_view`）。若为空，展示 `specs/manifest.md` 中所有 planned 状态的资产供选择。

## 必要知识（子集 Read）

- **§process-matrix** — 行为等价矩阵结构与三类型行差异
- **§process-e2e** — storyId/选择器（**仅 component** E2E 任务）

位于 `workflows/migrate/knowledge-base.md`。

## 核心职责

本命令回答 **"How & When"**——具体步骤是什么？按什么顺序？每步怎么验收？

这与 migrate.plan 的职责严格分离：
- plan = "Why & What"（转换决策、技术路线）
- tasks = "How & When"（执行调度、验收标准）

---

## 工作流程

### 步骤 0：读取资产类型

1. 从 `specs/manifest.md` 读取当前资产的「类型」列
2. 打开本文「资产类型分支」，**仅**执行该分支步骤
3. 禁止执行其他类型步骤（例：logic 禁止 E2E / ideusage / §alignment-checklist）

### 1. 确认资产与前置

- 从 `specs/manifest.md` 确认资产状态为 `🔄 planned`
- 读取 `specs/<NN>-<资产名>/spec.md`（Vue2 行为真值）
- 读取 `specs/<NN>-<资产名>/plan.md`（转换策略 + 文件路径表）

### 2. 初始化行为等价矩阵

从 spec.md 中提取**全部行为条目**，每个条目对应矩阵一行：

**提取规则**：
- 每个 Prop 的响应性行为 = 1 行
- 每个 Event 的触发行为 = 1 行
- 每个 Method 的暴露 = 1 行
- 每个 Slot 的渲染 = 1 行
- 每个有调用点的 Mixin 方法 = 1 行
- 每个生命周期关键行为（初始化/销毁/watch）= 1 行
- 第三方集成的初始化与销毁 = 各 1 行

**logic 矩阵行**：每个参数行为、返回值、泛型/rest、边界用例、依赖工具函数行为各 1 行（维度 Params/Return/Generic/Edge）。

**shared-composable 矩阵行**：每个 exported 方法、副作用注册/teardown、调用契约各 1 行。

**矩阵初始状态**：

| # | Vue2 行为（spec.md 条目） | RED 测试编码 | GREEN 实现 | 等价状态 |
|---|--------------------------|-------------|-----------|---------|
| 1 | [具体行为描述] | — | — | ⬜ |
| 2 | ... | — | — | ⬜ |

### 3. 编排 Phase RED 任务组

**资产类型分支**（manifest.类型）：

- **component**：现有 Vitest P1–P5 + E2E
- **logic**：仅 Vitest（`src/logics/__tests__/`），**禁止** E2E 任务；优先级 P1 参数 → P2 返回值 → P3 泛型/rest → P4 依赖 mock
- **shared-composable**：仅 Vitest 纯逻辑，**禁止** E2E

根据 plan.md 的"文件路径与模块化规划"表中的**测试层**标注，安排测试编写顺序：

**Vitest 单测**（按优先级）：
- P1: Props 响应性（默认值、类型、双向绑定 update:value）
- P2: Events 触发（emit 参数正确性、触发条件）
- P3: Composable 纯逻辑（返回值验证）
- P4: Slot 渲染（作用域变量传递）
- P5: $attrs 透传

**职责分层判定**（→ `references/lcap-extension-component/workflow-guardrails.md` 第 8 条）：
- 标注 `Vitest(返回值)` → 纯逻辑，直接断言返回
- 标注 `Vitest(调用参数)` → 调用浏览器 API，仅 mock 验证调用参数
- 标注 `Vitest(DOM) + E2E` → DOM 操作，Vitest 验证结构，E2E 验证渲染

**E2E 测试**：
- 列出 plan.md 中规划的每个 example.stories export
- 确定 storyId（→ §process-e2e）
- 标注验证目标

**RED 验收标准**：
```bash
npm run test → exit ≠ 0（测试存在且全部 FAIL）
```

### 4. 编排 Phase GREEN 任务组

按 plan.md 文件路径表的模块顺序编排实现步骤：

1. 创建骨架（按类型）：
   - component：`create-component-files.sh --library-dir ... --name ... --title ... --type pc|h5|both`
   - logic：`create-logic-files.sh`（同上参数）
   - shared-composable：按 plan 路径 Edit 创建 composable + 测试（无 scaffold）
2. component 继续 api.ts → ideusage → …；logic 仅实现函数体 + index 导出；shared 仅 composable 实现
3. api.ts（→ references/lcap-extension-component，component only）
4. ideusage.json（→ references/lcap-extension-component，component only）
5. composables/useXxx.ts（→ KB §mixin-composable）
6. index.vue template + logic（→ KB §implementation-order / §mixin-composable）
7. stories/block.stories.js（→ KB §stories-truth）
8. stories/example.stories.js
9. CSS/主题适配（→ KB §css-vars）
10. 迭代至测试通过

**GREEN 验收标准**：
```bash
npm run test → exit 0（全部 PASS）
```

### 5. 编排 Phase CHECK 执行清单

> migrate.check = 等价审计 + 产物验证。本节供 tasks 内追溯，不在 RED/GREEN 阶段执行。

| 序号 | 验证项 | component | logic | shared-composable |
|:--|:---|:---|:---|:---|
| V1 | 单测门禁 | `npm run test` exit 0 | 同左 | 同左 |
| V2 | 构建门禁 | `npm run build` exit 0 | 同左 | 同左 |
| V3 | E2E 门禁 | `npm run test:e2e` exit 0 | N/A | N/A |
| V4 | 行为等价矩阵 | 无 ❌ 行 | 同左 | 同左 |
| V5 | 等价审计维 | 五维（对齐/API/合规/Storybook/机制差异） | 三维 L1–L3 | 三维 S1–S3 |
| V6 | 产物验证 | 4 项清单（→ migrate.check §C） | build only | build only |
| V7 | 跨资产回归 | 全量 test + e2e | 全量 test | 全量 test |

### 6. 复杂度自适应

根据 plan.md 中的复杂度评估调整任务粒度：

**LOW**（Props ≤ 3，无 Mixin，无第三方）：
- RED 合并为 1-2 个任务
- GREEN 合并为 2-3 个任务

**MEDIUM**（1-2 Mixin，有第三方库）：
- RED 拆为 Vitest + E2E 两个独立任务
- GREEN 按模块逐步

**HIGH**（Mixin ≥ 3，Props ≥ 8，第三方库 ≥ 2）：
- RED 按 P1-P2 / P3-P5 / E2E 拆为 3 个任务
- GREEN 每个 composable 独立任务

### 7. 输出 tasks.md

写入 `specs/<NN>-<资产名>/tasks.md`（按 `templates/migration-tasks-template.md` 格式）。

### 8. 更新状态

更新 `specs/manifest.md`：该资产状态 `🔄 planned` → `📋 tasks-ready`

### 9. 报告

输出：
- 行为等价矩阵行数（= spec 行为总数）
- Phase RED 任务数
- Phase GREEN 任务数
- 预估 RED/GREEN 难度
- 下一步指引：`/migrate.red <资产名>` 开始编写测试

---

## 关键规则

- **矩阵完整性**：spec.md 中每个有调用点的行为必须在矩阵中有对应行（无遗漏）
- **结构约束**：RED 组全部完成 → 才能进入 GREEN 组（铁律，非建议）
- **职责分层**：按 workflow-guardrails 第 8 条严格判定 Vitest vs E2E 职责
- **不做实现决策**：任务描述中引用 plan.md 的决策，不在此重新判断
- **storyId 必须可确认**：E2E 任务中的 storyId 必须可从 stories title 推导（→ §process-e2e）
- 必须使用中文输出
