# [资产名] — TDD 执行编排

**Date**：[YYYY-MM-DD]
**Input**：`specs/<NN>-<资产名>/plan.md`（迁移方案）
**资产类型**：component / logic / shared-composable
**复杂度**：HIGH / MEDIUM / LOW

---

## 行为等价矩阵

> 每行 = spec.md 中一个可测试行为。矩阵是迁移完成度的唯一判定依据。
> - **RED 测试编码**列：由 migrate.red 填充（测试文件路径 + 行号）
> - **GREEN 实现**列：由 migrate.green 填充（实现文件路径 + 函数名）
> - **等价状态**列：由 migrate.check 填充（最终验证）

| # | 行为描述（来自 spec.md） | 维度 | RED 测试编码 | GREEN 实现 | 等价状态 |
|:--|:---|:---|:---|:---|:---|
| 1 | [如：Props.value 接收 URL 并渲染] | Props | — | — | — |
| 2 | [如：Events.onPlay 在播放开始时触发] | Events | — | — | — |
| 3 | [如：Methods.reload 重新加载音频源] | Methods | — | — | — |
| 4 | [如：Slots.slotItem 传递 :item :index] | Slots | — | — | — |
| 5 | [如：响应式状态 isPlaying 跟踪播放] | State | — | — | — |
| 6 | [如：mounted 时初始化 Howl 实例] | Lifecycle | — | — | — |
| 7 | [如：beforeDestroy 时销毁实例] | Lifecycle | — | — | — |

**等价状态值**：
- ✅ 等价 — 测试通过，实现与 spec 行为一致
- ⚠️ 有意差异 — Vue3 框架限制导致（须记录原因，归入 report 维度 5）
- ❌ 缺失 — 无测试 / 测试未通过 / 实现遗漏（必须修复）
- `—` — 尚未填充

<!-- logic 资产示例行 -->
<!-- | 1 | 参数 date 接受 nasl.core.DateTime | Params | — | — | — | -->
<!-- | 2 | 返回值格式 YYYY-MM-DD | Return | — | — | — | -->
<!-- shared-composable 示例行 -->
<!-- | 1 | emitPrevent 返回 cancel 布尔 | Methods | — | — | — | -->

---

## Phase RED 任务组

> 目标：将 spec.md 行为编码为测试。完成后所有测试 FAIL（证明测试有意义）。

### Vitest 单元/交互测试

| 序号 | 任务 | 对应矩阵行 | 测试层 | 状态 |
|:--|:---|:---|:---|:---|
| R1 | Props 响应性测试（默认值 + 类型 + 双向绑定） | #1 | Vitest(DOM) | [ ] |
| R2 | Events 触发测试（参数 + 触发条件） | #2 | Vitest(emit) | [ ] |
| R3 | Methods expose 测试（调用 + 返回值） | #3 | Vitest(返回值) | [ ] |
| R4 | Slots 渲染测试（作用域变量传递） | #4 | Vitest(DOM) | [ ] |
| R5 | 响应式状态测试（computed/watch 链路） | #5 | Vitest(返回值) | [ ] |
| R6 | 生命周期行为测试（初始化/销毁） | #6, #7 | Vitest(调用参数) | [ ] |

### E2E 测试

| 序号 | 任务 | 对应矩阵行 | Story ID | 状态 |
|:--|:---|:---|:---|:---|
| RE1 | 基础渲染 + 零 console error | 全部 | `<name>--default` | [ ] |
| RE2 | [主要交互功能] | #2 | `<name>--<story>` | [ ] |

### RED 完成标准

- [ ] `npm run test` exit ≠ 0（测试存在且 FAIL）
- [ ] 矩阵"RED 测试编码"列无空行
- [ ] 每个 describe/it 可追溯到矩阵行号

---

## Phase GREEN 任务组

> 目标：实现代码让测试从 FAIL 收敛到 PASS。禁止修改测试。

### 实现步骤

> **资产类型分支**：component → G1 使用 `create-component-files.sh`；logic → `create-logic-files.sh`；shared-composable → 按 plan 路径 Edit 创建（无 scaffold）。

| 序号 | 任务 | 产出文件（plan.md 路径表） | 验收 | 状态 |
|:--|:---|:---|:---|:---|
| G1 | 创建组件骨架 | `create-component-files.sh` | 文件存在 | [ ] |
| G2 | 编写 api.ts | `src/components/<name>/api.ts` | 类型正确 | [ ] |
| G3 | 编写 ideusage.json | `src/components/<name>/ideusage.json` | 与 api.ts 一致 | [ ] |
| G4 | 迁移模板 + 逻辑 | `src/components/<name>/index.vue` + composables | — | [ ] |
| G5 | 编写 block.stories | `src/components/<name>/stories/block.stories.js` | 1:1 静态 | [ ] |
| G6 | 编写 example.stories | `src/components/<name>/stories/example.stories.js` | 功能 demo | [ ] |
| G7 | CSS/主题适配 | scoped style | 无硬编码 | [ ] |
| G8 | 桶文件导出 | `src/components/<name>/index.ts` | 具名导出 | [ ] |
| G9 | 迭代修复至测试全过 | — | `npm run test` exit 0 | [ ] |

### GREEN 完成标准

- [ ] `npm run test` exit 0
- [ ] 矩阵"GREEN 实现"列已填充
- [ ] 无修改测试文件的 git diff

---

## Phase CHECK 执行清单（由 migrate.check 执行，非独立命令）

> migrate.check = 等价审计 + 产物验证。本节供 tasks 内追溯，不在 RED/GREEN 阶段执行。

| 序号 | 验证项 | component | logic | shared-composable |
|:--|:---|:---|:---|:---|
| V1 | 单测门禁 | `npm run test` exit 0 | 同左 | 同左 |
| V2 | 构建门禁 | `npm run build` exit 0 | 同左 | 同左 |
| V3 | E2E 门禁 | `npm run test:e2e` exit 0 | N/A | N/A |
| V4 | 行为等价矩阵 | 无 ❌ 行 | 同左 | 同左 |
| V5 | 等价审计维 | 五维（对齐/API/合规/Storybook/机制差异） | 三维 L1–L3（→ migrate.check） | 三维 S1–S3 |
| V6 | 产物验证 | 4 项清单（→ migrate.check §C） | build only | build only |
| V7 | 跨资产回归 | 全量 test + e2e | 全量 test | 全量 test |

---

## 复杂度自适应说明

根据 plan.md 复杂度评估调整粒度：

- **LOW**：R1-R6 可合并为 2-3 个任务；G4 一步到位
- **MEDIUM**：按上表标准粒度执行
- **HIGH**：R 和 G 任务进一步拆分（如 Mixin 多时按 composable 拆）

---

## 断路器记录（如触发）

| 触发时间 | 错误模式 | 已尝试方案 | 决策 |
|:---|:---|:---|:---|
| — | — | — | — |
