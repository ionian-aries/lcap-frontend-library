---
description: 基于任务清单与 spec，按顺序实现前端 UI 组件代码。
---

## 用户输入

```text
$ARGUMENTS
```

执行前请充分考虑用户输入（若不为空）。执行任何操作前，先理解当前工程架构、spec、实现计划与任务清单。

## 必要知识（必须执行，不可跳过）

**实现前必须完整阅读**以下文档，否则易导致实现不符合平台规范、需返工：

- **必读**：`references/lcap-extension-component/SKILL.md`（api.ts 结构、ideusage、block.stories、e2e 规范等）
- **必读**：`references/lcap-extension-component/implementation-rules.md`（组件实现规则六条及详细说明、实现要点与验收清单）
- **必读**：`references/lcap-extension-component/workflow-guardrails.md`（工作流护栏：脚本权限、CSS Modules 定位、浮点断言、E2E strict mode、Storybook 事件隔离等）
- **必读**：`references/frontend-design/SKILL.md`（前端设计与观感：设计取向、版式与动效、配色与字体等，避免泛化 AI 审美；须在符合 LCAP/CodeWave 约束前提下落地）
- **必读**：`references/lcap-extension-component/` 下的 api.md、ide/*.md（按 idetype 读对应文档）、block.md、platform/slot.md、platform/form.md（表单组件）等
- **必读**：`LEARNINGS.md`（流程约束，只读）：开始任务前内部比对，遇到已记录场景时主动守护，避免重蹈覆辙

严格按 api.ts、ideusage、block.stories、上述实现规则与 frontend-design 指引编写组件代码，不得违背 LCAP/CodeWave 扩展组件约定；**未阅读即动手写代码视为违规**。

## 工作流程

1. **定位任务**：在 `specs/<id>-<name>/` 下找到 `tasks.md`（或 `tasks/*.md`），按依赖顺序确定待办任务。

2. **按序实现**：逐项执行任务，每项完成后自检验收列表。**路径以 `tasks.md` 与 `plan.md`「文件路径与模块化规划」为准**：每条任务的「产出」须落在约定路径；失败时优先核对是否**放错目录**，勿随意改路径迁就 import。**功能内聚**：优先实现 `plan.md`「内置 UI 控件清单」中的交互，勿默认省略再用 Method/插槽兜底。
   - 创建/**修改**组件文件（Vue 单文件组件等）——evolve 时任务通常是修改已有文件而非创建新文件
   - 实现 Props、Events、Slots 与 spec 接口定义一致
   - 实现模板、样式、方法（如 exportPng）；复杂逻辑在 `composables/`、`utils/` 等 **plan.md 已规划路径**
   - **example.stories**：在组件目录下 `stories/example.stories.{js|tsx|jsx}` 中为**每个功能**添加一个 demo story，与 spec 验收一一对应，供本地调试与 e2e 使用
   - **测试**：每个功能任务完成后，使用 Vitest 编写单元/交互测试；**e2e**：扩展工程**须**具备 `package.json.scripts.test:e2e`（见 `setup-extension-project.mjs` 或等价配置）。须遵循**探测优先**：**必须先**执行 `npm run test:e2e`，**禁止**未执行就下结论。针对 **example.stories 中各功能 demo** 编写 e2e；**`npm run test` 与 `npm run test:e2e` 均须通过**；失败则修复代码、配置或测试后重跑直至通过，再标记任务完成
   - 完成一项后再进入下一项，禁止跳过依赖

3. **状态更新**：执行过程中**必须**同步更新 `tasks.md` 与 `plan.md` 中的任务状态：
   - 开始执行某任务时：将该任务状态改为 `[>] 执行中`
   - 任务完成并通过验收后：将该任务状态改为 `[X] 已完成`
   - 未开始的任务保持 `[ ] 待执行`

4. **验收**：每项任务完成后，对照 spec 与 plan.md 的验收标准逐条检查，未通过则修正后再继续；执行 `npm run build` 命令无异常则继续，反之根据报错修复问题。全部任务完成后、提交前可对照 `templates/component-self-check.md` 做最后一轮自检。

5. **测试与自动修复**：每项功能任务完成后，必须完成以下测试并**在失败时自动修复**：
   - **单元与交互测试（Vitest）**：
     - **单测前检查基础依赖**：执行 `npm run test` 前，先检查项目是否已安装单测基础依赖 `@vue/test-utils`、`jsdom`（可通过 `npm list @vue/test-utils jsdom` 或查看 package.json 的 devDependencies）；若未安装或解析失败（如报 `Failed to resolve import “@vue/test-utils”`），须先执行 `npm install -D @vue/test-utils jsdom`，再执行单测。
     - **职责边界**：Vitest 仅测试 DOM 结构（节点存在/class/attribute/data-testid）、Props 响应式（含动态内联样式可通过 `element.style.xxx` 验证）、事件 emit、纯逻辑、Slot 渲染、$attrs 透传、条件渲染。**禁止**在 Vitest 中使用 `getComputedStyle`、断言 Canvas/SVG 渲染输出、元素尺寸位置（offsetWidth/getBoundingClientRect 始终为 0）、CSS 渲染效果、滚动行为、动画完成状态。
     - **Mock 决策原则**：mock jsdom 不支持的 API（Canvas/WebGL/ResizeObserver/IntersectionObserver/getBoundingClientRect/matchMedia/Clipboard 等）是为了**防崩溃 + 验证调用逻辑**。Vitest 仅验证 mock API 被调用时的**参数**是否与 props 对应。**禁止断言 mock 后的返回值**（如 toDataURL 的值）或由其驱动的渲染产出（如 background-image 包含 data:image）——这些在 E2E 中验证。
     - **样式放置互锁**：静态样式写在 `<style scoped>`，**禁止**为迁就 Vitest 而将 position/pointer-events/z-index 等内联；Vitest 验证 class 存在（`classes().toContain`）和 props 直传的内联值（`element.style.xxx`），渲染效果归 E2E。
     - **编写测试前必须查看 plan.md「文件路径与模块化规划」表的”测试层”列**：标注为 `Vitest(调用参数)` 的模块，Vitest 仅验证 API 调用参数（mock 后），禁止断言其返回值或渲染产出。
     - 验证 Props、Methods、计算逻辑等；使用 @vue/test-utils 的 mount、trigger 等验证用户操作与事件
     - 测试文件放在组件目录或 `__tests__/` 下，如 `qr-code/index.spec.ts`
     - 执行 `npm run test`，用例需覆盖 spec 验收标准（DOM 结构与逻辑部分）
   - **端到端测试（Playwright）—— 负责渲染结果与 CSS 效果验证**：
     - **探测优先**：与 speckit.plan 一致——**必须先**在终端执行 `npm run test:e2e`，**禁止**未执行就下结论。**用例失败、断言失败须修复代码或测试**，不得以「环境」为由不修复。
     - **E2E 职责**：验证渲染结果（Canvas/SVG 输出、**所有 CSS 样式效果**如 position/pointer-events/z-index/background-image 是否生效、元素尺寸位置）、用户交互完整流程、响应式行为。**样式验证全部归 E2E**。
     - **脚手架与配置**：若工程由 `create-extension-project.sh` 创建，已含 `scripts/node/setup-extension-project.mjs` 写入的 `playwright.config.ts`、Vitest exclude 配置（e2e 目录不被 vitest 收集）、合并 `.gitignore`、固定 `test` / `test:e2e`及 `e2e/` 目录，执行 `npm install` 后编写 `e2e/` 用例直至通过。否则须完成 **(1) 添加依赖与基础配置**：安装 Playwright（`npm install -D @playwright/test`）；**禁止**使用 `npx playwright install` 安装浏览器。playwright.config.ts 根据系统浏览器配置`channel`为`chrome`、`msedge`等；将 `package.json` 的 `start` 与 `playwright.config.ts` 的 `webServer` 端口策略对齐；可参考 `setup-extension-project.mjs`；**(2) 编写 e2e 测试代码**（见下）；**(3) 配置 `package.json` 的 `test:e2e`**：与初始化一致时使用固定命令（清代理 + `playwright test`）。
     - **须执行 e2e 时**：使用 Playwright 在真实浏览器中验收每个功能的完整流程（渲染、交互、事件、数据更新等）；**e2e 测试用例须与 spec 验收标准一一对应**
     - **先有 example.stories**：在组件目录下 `stories/example.stories.{js|tsx|jsx}` 中为各功能添加 demo story，再**针对 example.stories 中的各功能 story** 编写 e2e 测试；访问时 **storyId 遵循 Storybook 规则**：`<kind（kebab-case）>--<story 导出名（kebab-case）>`，如 `funnel-chart-example--default`
     - **必须监听控制台与页面报错**：在用例中通过 `page.on('pageerror')` 捕获 JS 运行时异常；通过 `page.on('console')` 监听 error 级别日志，**过滤网络资源 404**（如 `msg.text().includes('404')` 或 `msg.text().includes('net::ERR')` 的排除），仅捕获组件自身的 JS 错误
     - **每个 test 必须有对应断言**：每条用例须包含明确的 `expect(...)` 断言，验证该条验收标准是否达成，禁止只执行操作、不断言结果或仅”确保不崩溃”
     - e2e 测试文件建议放在 `e2e/` 或项目约定的 e2e 目录，与组件/功能一一对应
     - 执行 e2e：须**探测执行** `npm run test:e2e`，并修复至通过。
   - **运行时报错处理**：**`npm run test`、`npm run build` 与 `npm run test:e2e` 均须通过**；若出现错误须**自动修复**并重跑直至通过。禁止在任一项未通过时标记任务完成。

6. **报告**：全部任务完成后，输出已实现任务列表、变更文件路径、测试覆盖情况，以及组件就绪状态。

## 关键规则

- 必须使用中文进行任务编排与回复。
- 严格按照任务清单的依赖顺序执行，完成一项再进入下一项。
- 实现内容须符合 spec 与 plan.md 的接口定义与验收标准。
- 禁止在未阅读任务文件与规范的情况下修改代码。
- 本项目仅处理前端 UI 组件，不涉及后端、数据库或 API 开发；e2e 须**探测优先**，与 speckit.plan 一致，**直至 `test:e2e` 通过**。
- **回归安全**：测试全量运行（`npm run test` + `npm run test:e2e`），确保新增/修改不破坏已有功能。evolve（修改已有组件）时，修改后须先确认已有测试仍通过，再编写新增用例。

## evolve

- implement 完成后须全量 regression test（component：`npm run test` + `npm run test:e2e`；logic 仅全量 vitest）
- implement 前读取 `LEARNINGS.md`；修改已有文件时先确认已有测试仍通过，再编写新增用例

## asset=logic

- 必读 `references/nasl-logic-authoring/SKILL.md`
- 跳过：api.ts、ideusage、stories、block.stories、e2e
- 完成条件：`npm run test` + `npm run build` 通过即可
- evolve：implement 前读取 LEARNINGS；完成后全量 vitest
