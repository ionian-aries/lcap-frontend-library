---
description: 基于 spec.md 与 plan.md，生成前端 UI 组件的可执行任务清单。
---

## 用户输入

```text
$ARGUMENTS
```

执行前请充分考虑用户输入（若不为空）。执行任何操作前，先理解当前工程架构与规范需求、实现计划。

## 必要知识

任务拆分须考虑 LCAP 扩展组件规范。**必须先阅读** `references/lcap-extension-component/SKILL.md`，确保任务涵盖 api.ts、block.stories、ideusage 等必要配置，与 component 目录下详细文档对齐。

## 产出路径约束（与 `/speckit.implement` 对齐）

任务清单是执行期的**直接指令**：除「做什么」外，必须写清「**落到哪个路径**」，否则易出现路径歧义、import 漂移或与 LCAP 工程约定不一致。

- **硬性要求**：凡涉及新增或修改文件的任务，在 **「产出」** 中列出 **相对扩展工程根目录** 的完整路径（如 `src/components/workshop-floor-plan-drawer/api.ts`），并标注 **必须在此路径**（或等价表述）。禁止仅用「编写 api.ts」「改样式」等模糊说法。
- **路径来源**：与 `plan.md` 中「文档与源码产出」的组件目录、`stories/`、`e2e/` 等规划**一致**，并与 **「文件路径与模块化规划」** 表**逐行对齐**（任务产出路径须能映射到该表中的模块）；若 `plan.md` 已写死组件目录，任务里须用**同一字符串**展开，不得换目录名。
- **多文件任务**：可列多条路径；若某步只改一个文件，产出只列该文件即可。
- **自检**：每项任务完成后，应用 `ls` / 编辑器或项目搜索确认**文件存在于约定路径**；若测试报 import 失败，优先核对是否**放错目录**，而非随意改路径迁就 import。

## 工作流程

1. **定位规范**：在 `specs/` 下找到对应规范需求目录，完整阅读 `spec.md` 与 `plan.md`（重点核对「文档与源码产出」「**文件路径与模块化规划**」「内置 UI 控件清单」与组件目录、stories 位置）。

2. **加载模板**：读取 `templates/tasks-template.md`。

3. **生成任务清单**：按 `plan.md` 中的「实现顺序」表格，逐行生成任务项，写入 `specs/<id>-<name>/tasks.md`（若项目约定使用 `tasks/` 子目录，则生成 `tasks/01-xxx.md`、`02-xxx.md` 等）。**前提**：组件文件基础骨架已存在，任务以**在现有文件上修改**为主，无需“创建组件目录与骨架”类任务。每项任务包含：
   - **标题**：与实现顺序中的任务描述对应
   - **描述**：实现要点（在现有骨架基础上补充/修改 Props、模板、方法、样式等，勿写成从零创建）
   - **依赖**：按实现顺序表格
   - **产出**（**必填，且含确定性路径**）：列出相对扩展工程根的路径列表，与上节「产出路径约束」一致；供 `/speckit.implement` 按图索骥
   - **验收**：与 spec、plan.md 对齐；含「约定路径上文件存在且内容符合要求」；**适用时**增加「代码质量」项：`index.vue`/`index.tsx` 仅保留 UI 组装与编排，复杂逻辑落在 `plan.md` 已规划路径；内置 UI 与 spec 交互一致（参见 tasks-template「代码质量验收」）
   - **测试任务要求**（涉及 Vitest/E2E/stories 的任务）：
     - **Vitest 任务**：对 plan.md 测试层标注为 `Vitest(调用参数)` 的模块，须在任务描述中写明需 mock 的具体 API 名及「仅验证参数，禁止断言返回值」
     - **E2E 任务**：须写明目标 storyId（来自 plan.md 锁定列表，格式 `<组件名-kebab>-example--<story导出名-kebab>`）
     - **example.stories 任务**：title 字段必须为 `<组件名 PascalCase> Example`（单数）

4. **报告**：输出任务清单路径与任务数量，以及可进入下一阶段（`/speckit.implement`）。

## 关键规则

- 必须使用中文进行任务编排与回复。
- 任务按依赖顺序排列，可独立执行，避免遗漏或循环依赖。
- **产出路径为硬性交付物**：不因篇幅省略；与 `plan.md` 目录规划冲突时，应先澄清或回写 `plan.md`，再写 `tasks.md`。
- 本项目仅处理前端 UI 组件，任务聚焦：在**已有组件骨架**上修改与实现（Props/Events/Slots、模板与样式、导出方法等），不包含从零创建目录与骨架。
- **测试任务须写明约束**：涉及 jsdom 不支持 API（Canvas/ResizeObserver/getBoundingClientRect 等）的模块，Vitest 任务须写明需 mock 的 API 名、「仅验证参数，禁止断言返回值或渲染产出」；样式验证归 E2E 任务，禁止在 Vitest 任务中要求验证 CSS 渲染效果。

## evolve 模式补充

- 每条变更任务后追加「回归验证」子任务：`npm run test`（component 另加 test:e2e）
- 产出路径仍必填；仅列变更相关路径
- logic：禁止生成 stories/e2e 任务

## asset=logic

- 任务清单禁止包含 stories、block.stories、e2e 相关任务；测试任务仅 vitest
