# [资产名] — 迁移方案

**Date**：[YYYY-MM-DD]
**Input**：`specs/<NN>-<资产名>/spec.md`（行为真值）

---

## 摘要

[3～5 句话概括：迁移对象、核心复杂点、主要技术路线（Mixin 拆分策略、第三方处理、样式方案）。]

**资产类型**：component / logic / shared-composable

---

## 转换策略表

> 每项必须引用 KB 章节名（§mixin-composable、§vue3-children-clone、§pitfalls 等）。规则以 knowledge-base 为准，不得凭 AI 记忆。

| Vue2 模式 / 决策点 | Vue3 目标 | KB 章节 | 备注 |
|:---|:---|:---|:---|
| （按 spec 与 KB 填写） | | | |

**logic 资产**：以下节标 **N/A** — api.ts、ideusage、Stories、CSS 变量、Storybook。
**shared-composable**：以下节标 **N/A** — api.ts、ideusage、Stories。

### Mixin → Composable 映射（→ §mixin-composable）

| Mixin 文件 | 方法/属性 | 有调用点 | Composable 目标 | 拆分理由 |
|:---|:---|:---|:---|:---|
| [mixin.js] | [method] | ✓/✗ | useXxx.ts / 不迁移 | [业务边界说明] |

**规则确认**：
- [ ] 全量方法已列出，无调用点的标记「不迁移」
- [ ] 按业务边界拆分，非按生命周期
- [ ] defineExpose 仅暴露原版已有 methods
- [ ] 副作用配套 onUnmounted 销毁

### 样式转换（→ §css-vars + theme-variables-element-plus.md）

| 原始变量/硬编码值 | Element Plus 目标变量 | 验证状态 |
|:---|:---|:---|
| --cursor-pointer | `pointer`（直接值） | ✓ 存在于文档 |
| #409eff | `var(--el-color-primary)` | ✓ 存在于文档 |
| 14px (font-size) | `var(--el-font-size-base)` | ✓ 存在于文档 |

**样式隔离**：`<style scoped>`（→ workflow-guardrails 规则 9）

### 第三方库处理

| 库名 | Vue2 初始化方式 | Vue3 初始化方式 | 注意事项 |
|:---|:---|:---|:---|
| [库名] | [如 mounted 内 new Xxx()] | [如 onXxxReady 回调内] | [→ §pitfalls: 第三方 init 时机] |

---

## 风险与陷阱（→ KB §pitfalls 逐条核对）

| # | 陷阱摘要（来自 §pitfalls） | 是否命中 | 预防/处理 |
|:--|:---|:---|:---|
| 1 | | ✓/✗ | |
| … | （与 §pitfalls 叙事条数一致，plan 阶段逐条填写） | | |

**预估复杂度**：HIGH / MEDIUM / LOW
**主要复杂点**：[列出 1-3 个最关键的难点]

---

## 资产类型说明

| 类型 | 本模板使用的节 |
|------|----------------|
| component | 全文（含 ideusage、stories、css-vars） |
| logic | 跳过 ideusage、stories、css-vars、E2E；使用 logic 文件表 |
| shared-composable | 跳过 api.ts、ideusage、stories、css-vars、E2E；仅 composable + 测试 |

### logic 文件路径表（类型=logic 时使用）

| 模块 | 产出路径 | 测试层 |
|------|----------|--------|
| 逻辑函数 | `src/logics/<name>.ts` | Vitest(返回值) |
| 导出 | `src/logics/index.ts` | — |
| 单测 | `src/logics/__tests__/<name>.spec.ts` | — |

### shared-composable 文件路径表（类型=shared-composable 时使用）

| 模块 | 产出路径 | 测试层 |
|------|----------|--------|
| Composable | `src/composables/use<Xxx>.ts` | Vitest(返回值) |
| 单测 | `src/composables/__tests__/use<Xxx>.spec.ts` | — |

---

## 文件路径规划表（路径锁定）

> 路径为**相对扩展工程根目录**的完整路径，禁止模糊表述。

| 模块 | 职责 | 产出路径 | 测试层 | 操作 |
|:---|:---|:---|:---|:---|
| api.ts | NASL 接口声明 | `src/components/<name>/api.ts` | — | 新增 |
| ideusage.json | IDE 设计器配置 | `src/components/<name>/ideusage.json` | — | 新增 |
| index.vue | UI 组装 + 模板 | `src/components/<name>/index.vue` | Vitest(DOM) + E2E | 新增 |
| useXxx.ts | [业务逻辑描述] | `src/components/<name>/composables/useXxx.ts` | Vitest(返回值) | 新增 |
| index.ts | 桶文件导出 | `src/components/<name>/index.ts` | — | 新增 |
| block.stories | 画布拖拽 story | `src/components/<name>/stories/block.stories.js` | — | 新增 |
| example.stories | 功能 demo | `src/components/<name>/stories/example.stories.js` | — | 新增 |
| 单测 | Vitest | `src/components/<name>/__tests__/index.spec.ts` | — | 新增 |
| E2E | Playwright | `e2e/<name>.spec.ts` | — | 新增 |

**测试层说明**（→ workflow-guardrails §8）：
- `Vitest(返回值)` — 纯逻辑，直接断言返回
- `Vitest(调用参数)` — 调用浏览器 API，仅 mock 验证调用参数
- `Vitest(DOM) + E2E` — DOM 操作，Vitest 验证结构，E2E 验证渲染

---

## 复杂度评估

| 维度 | 评估 | 说明 |
|:---|:---|:---|
| Mixin 数量 | N | [列出] |
| Props 数量 | N | — |
| 第三方库 | N | [列出] |
| **综合复杂度** | HIGH/MEDIUM/LOW | — |

---

## 用户审批门禁

⛔ **以上方案需用户确认后方可进入 migrate.tasks。**

**确认要点**：
- [ ] 转换策略是否合理（每项有 §id 引用）
- [ ] 文件路径规划是否正确
- [ ] 已识别风险是否已有应对
- [ ] 复杂度评估是否准确

**隐式审批**：用户回复含 tasks/继续/开始/OK → 视为通过。
