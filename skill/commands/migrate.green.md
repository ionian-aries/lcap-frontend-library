---
description: Phase GREEN——按 plan.md 路径表逐步实现代码，让测试从 FAIL 收敛至 PASS。目标已由 RED 定义，本阶段只做"让测试通过"，禁止多做。
---

## 用户输入

```text
$ARGUMENTS
```

用户输入为资产名称（如 `cw_audio_view`）。若为空，展示 `specs/manifest.md` 中所有 red-done 状态的资产供选择。

## 必要知识（必须在执行前 Read，不可跳过）

### 共通（所有资产类型）
1. **`workflows/migrate/knowledge-base.md`** — Vue2→Vue3 迁移先验知识（全文）
2. **`LEARNINGS.md`** — 先验/约束/checklist（若存在）

### 按 manifest.类型 附加（步骤 0 读取类型后加载）

**component** 额外 Read：
- `references/lcap-extension-component/SKILL.md`
- `references/lcap-extension-component/implementation-rules.md`
- `references/lcap-extension-component/workflow-guardrails.md`

**logic** 额外 Read：
- `references/nasl-logic-authoring/SKILL.md`
- `references/lcap-extension-component/workflow-guardrails.md`

**shared-composable**：无 extension-component / nasl-logic-authoring；额外 Read `references/lcap-extension-component/workflow-guardrails.md`

> 转换与验收：component 以 KB + lcap-extension-component 为准；logic 以 KB §discipline + nasl-logic-authoring 为准。不得凭 AI 记忆。
> 全文 Read KB 后，按 KB §asset-applicability 与本文「资产类型分支」跳过不适用章节。

## 核心纪律

> **目标已定义（RED 的测试），我在收敛到目标。**
> 不是在创作，是在证明。让测试从 FAIL 变 GREEN 就是等价性的构造性证明。

### 断路器
> **同一错误模式连续 3 次修复失败 → 停止 → 质疑当前迁移方案。**

### 零容忍
> **失败的测试不可删除、不可跳过、不可注释。必须修复至通过。**

## 禁止条款

- ❌ 修改测试文件让测试通过（除非测试本身有 bug，须在 tasks.md 中记录原因）
- ❌ 删除/跳过/注释失败测试
- ❌ 增加 spec.md 未记录的额外功能（不多做）
- ❌ 重构代码结构追求"优雅"（只求测试通过）
- ❌ 增加 plan.md 未规划的新文件（除修复过程中发现的必要工具文件）

---

## 工作流程

### 步骤 0：读取资产类型

1. 从 `specs/manifest.md` 读取当前资产的「类型」列
2. 打开本文「资产类型分支」，**仅**执行该分支步骤
3. 禁止执行其他类型步骤（例：logic 禁止 E2E / ideusage / §alignment-checklist）

### 0. 前置确认

1. 从 `specs/manifest.md` 确认资产状态为 `🔴 red-done`
2. 读取 `specs/<NN>-<资产名>/plan.md`（文件路径表 + 转换策略）
3. 读取 `specs/<NN>-<资产名>/tasks.md`（Phase GREEN 任务组 + 行为等价矩阵）
4. 确认测试文件存在且处于 FAIL 状态
5. 更新 `specs/manifest.md`：状态 → `🟢 green-in-progress`
6. 从 manifest 读取「类型」，选择 scaffold 分支

### 1. 创建骨架（按资产类型）

**component**：

```bash
bash <skill>/scripts/bash/create-component-files.sh \
  --library-dir "<工程目录绝对路径>" \
  --name "<资产名>" --title "<标题>" --type pc
```

**logic**：

```bash
bash <skill>/scripts/bash/create-logic-files.sh \
  --library-dir "<工程目录绝对路径>" \
  --name "<函数名 snake_case>" --title "<标题>" --type pc
```

**shared-composable**：

按 plan.md 路径表 Edit 创建 composable 与测试文件（无 scaffold 脚本）。

> 后续只能 Edit 增量修改，禁止 Write 全量重写（→ KB §process-scaffold）

> **类型跳过**：logic / shared-composable 跳过步骤 2 api.ts、步骤 3 ideusage、步骤 5 Stories、步骤 6 CSS；仅执行对应实现与步骤 7 测试迭代。

### component 实现顺序

按 KB **§implementation-order** 1–8 步对照执行；模式细节见 KB §mixin-composable、§vue3-children-clone、§css-vars、§plugin-barrel、§pitfalls。

- api.ts / ideusage / block.stories：以 `references/lcap-extension-component/` 为准（不在 KB 扩写）
- 测试迭代：遵守 `workflow-guardrails.md` 分层规则

### logic 实现

`create-logic-files.sh` 生成骨架 → 按 `nasl-logic-authoring/SKILL.md` 实现函数体 → vitest 迭代。**跳过** api/ide/stories/css 步骤。

### shared-composable 实现

按 plan 锁定路径 Edit composable + vitest。**跳过** scaffold/api/ide/stories。

### 2–6. 按类型执行实现步骤

**component** 按 §implementation-order 与 references 完成 api.ts → ideusage → composables → index.vue → stories → CSS。

**logic / shared-composable** 按上文对应分支执行，跳过 component 专属步骤。

### 7. 迭代直到测试通过

```bash
npm run test
```

- 逐个修复失败测试对应的实现代码
- 每修复一个测试，确认其他测试未回归
- **路径以 plan.md 为基准**——路径失败时优先核对是否放错目录

**全量回归（强制）**：

```bash
npm run test   # 全量 vitest，非仅当前资产目录
```

**Advisory 预检（component 且 manifest 已有其他 verified 组件时，非阻断）**：

```bash
npm run build
npm run test:e2e
```

记录 exit 码于 green 报告「Advisory 预检」节；失败不阻止 `green-done`，但须 warn 用户 check 可能失败。

### 8. 填充行为等价矩阵

更新 tasks.md 中矩阵的"GREEN 实现"列：
- 填入实现文件路径 + 行号/函数名

### 9. 标记完成

- tasks.md Phase GREEN 任务组全部标记 [x]
- 更新 `specs/manifest.md`：状态 → `🟢 green-done`

### 10. 报告

输出：
- 已实现文件列表（与 plan 文件路径表对照）
- `npm run test` 通过证据（退出码 + 用例数）
- 断路器是否触发（若触发，记录详情）
- Advisory 预检结果（如有）：build / e2e exit 码
- 下一步指引：`/migrate.check <资产名>` 执行等价性审计

---

## 断路器处理

**触发条件**：同一错误模式连续 3 次修复失败。

**处理流程**：
1. **立即停止**当前修复循环
2. **根因调查**：迁移方案本身有问题？第三方库不兼容 Vue3？
3. **报告**：输出错误模式 + 已尝试方案 + 失败分析
4. **等待用户决策**：
   - 调整方案 → 回到 `/migrate.plan` 修改
   - 标记为已知差异 → 在 tasks.md 矩阵中标注 ⚠️
   - 标记资产 blocked → `specs/manifest.md` 标 🚫

---

## 关键规则

- **目标已锁定**：RED 的测试定义了"什么是正确"，GREEN 只负责到达目标
- **测试不可篡改**：禁止修改测试来让它通过——这会摧毁等价性保证
- **路径以 plan 为准**：失败时优先核对是否放错目录
- **骨架 Edit only**：`create-component-files.sh` 创建的文件后续只能 Edit（→ KB §process-scaffold）
- **知识库优先**：不确定时以 knowledge-base 为准
- **回归安全**：`npm run test` 全量运行，确保新增不破坏已有
- **断路器不可忽视**：3 次同错必须停止，禁止第 4 次尝试相同思路
- 必须使用中文进行状态更新与报告
