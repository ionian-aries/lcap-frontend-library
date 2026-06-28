---
description: 基于 spec.md 生成前端 UI 组件的实现计划（plan.md）。
---

**产物与分工**：生成文件为规范目录下的 **`plan.md`**（与 [spec-kit](https://github.com/github/spec-kit/blob/main/templates/plan-template.md) 命名一致）。模板（`templates/plan-template.md`）负责**结构与章节**；**测试/e2e 的执行级要求**以本文「工作流程」与 SKILL 为准，避免在模板中重复长文。

## 用户输入

```text
$ARGUMENTS
```

执行前请充分考虑用户输入（若不为空）。执行任何操作前，先理解当前工程架构与规范需求目录中的 spec.md。

## 必要知识

扩展组件实现计划须符合 LCAP/CodeWave 规范。**必须先阅读**以下文档：

- `references/lcap-extension-component/SKILL.md`（api.ts、ideusage、block.stories 等）
- `references/lcap-extension-component/implementation-rules.md`（组件实现规则六条及详细说明，生成计划时须在实现顺序或验收标准中体现）
- `references/lcap-extension-component/workflow-guardrails.md`（工作流护栏：样式映射、测试定位、浮点断言、E2E strict mode 等）
- `references/lcap-extension-component/` 下的 api.md、ide/index.md、block.md 等
- **`LEARNINGS.md`**（先验知识，只读）：筛选与本组件相关的条目，将可能命中的经验纳入实现计划的「风险与注意事项」中，起到预防作用

生成计划时不得忽略上述规范与实现规则。

## 计划契约（内聚 · 模块化 · 路径）

生成 `plan.md` 时须同时满足下列准则（写入模板对应章节，勿仅用口头概括）：

1. **功能内聚**：若 `spec.md` 定义了**可独立感知的交互能力**（如导入、删除、绘制、缩放、导出等），计划中须落实**组件内置 UI**（如工具栏按钮、内置操作区、遮罩与提示等）的实现说明，**禁止**把默认体验完全推给外部插槽、或仅以「调用方自己拼 UI + Method」替代组件自有交互面。若确需插槽/Method，须在计划中写明**边界**：哪些由内置 UI 覆盖、哪些由外部扩展。
2. **逻辑抽离**：以**主组件文件**（`index.vue` / `index.tsx`）为计，若预估实现将超过 **约 100 行**（不含空行与仅 import，复杂组件宜从严），须在计划中列出 **Composable（Vue3）或 Hooks（React）** 等抽离方案及文件粒度假设，**禁止**在计划中默认可将全部逻辑堆在主文件。
3. **路径锁定**：须完整填写模板中的 **「文件路径与模块化规划」** 表：每一行给出 **相对扩展工程根目录的完整路径**（如 `src/components/foo-bar/composables/useXxx.ts`），**禁止**仅用「某 composable」「api 文件」等模糊描述；并与「文档与源码产出」中的组件目录一致。**「测试层」列必填**：根据模块是否内部调用浏览器 API（Canvas/WebGL/getBoundingClientRect 等）标注 `Vitest(返回值)` 或 `Vitest(调用参数) + E2E(产出值)`，IMPLEMENT 阶段严格按此列决定测试范围。

## 工作流程

1. **定位规范**：在 `specs/` 下找到对应规范需求目录（通常为最近创建或用户指定的 `xx-<组件短名>/`），完整阅读其中的 `spec.md`。

2. **evolve 上下文加载**（`paradigm=evolve` 时）：
   - 读取目标组件已有的 `plan.md`（如 `specs/01-watermark/plan.md`）了解已有架构
   - 读取目标组件当前的 `api.ts`、`index.vue` 了解现有实现
   - 本次 plan 仅规划**增量变更**，不重复已有内容

2b. **evolve 模式**（paradigm=evolve）：
   - plan 仅规划**变更文件**；文件表增加「操作」列（新增/修改）
   - 必须包含「回归测试范围」：列出现有 test/e2e 文件及需全量重跑的门禁
   - logic 资产：无 stories/e2e 规划节，测试仅 vitest

3. **加载模板**：读取 `templates/plan-template.md`，按其中 **摘要、技术上下文、规范门禁、文档与源码产出、文件路径与模块化规划、内置 UI 规划（见技术架构方案）** 与各编号章节完整填充（勿留占位符）。

4. **生成实现计划**：基于 spec 中的「概述」「功能」「验收标准」「接口定义」等章节，按 plan-template 结构生成 `plan.md`，写入对应规范需求目录：
   - 组件信息与 MVP 约定
   - **开发前置检查 / 技术调研**（涉及三方库或复杂布局时必填）：在计划中输出当前依赖版本、该版本下 Props/Events 的确切列表（对照 node_modules 或文档）、默认布局方案（如工具栏在顶部）；见 plan-template「技术架构方案」。
   - **内置 UI 与模块化**：按「计划契约」填写 **内置 UI 控件清单**、**文件路径与模块化规划** 表；复杂逻辑须落到已命名路径（composables/utils 等）。
   - 接口设计（Props / Events / Slots / Methods）与 spec 对齐，并遵守模板中 **Methods** 前的内聚性说明；**若依赖的三方库存在必填参数未在 spec 中体现，须在接口设计中补充**。
   - **样式与主题适配**：在编写样式相关部分时，**必须主动读取** `references/lcap-extension-component/platform/` 下对应技术栈的主题变量文档（如 Vue3 用 `theme-variables-element-plus.md`，React 用 `theme-variables-ant-design.md`），在计划中输出完整的「样式变量映射表」（plan-template 第三节），不得推迟至实现阶段再决定。
   - 实现顺序按功能点拆分，每项任务对应 spec 验收标准
   - **测试要求**（实现顺序中须包含并明确）：
     - **对照验收列表**：测试须**对照 spec 与 plan.md（实现计划）的验收列表**逐条验证，确保所有功能均正常、无遗漏。
     - **example.stories 功能 demo**：在**组件目录下** **`stories/example.stories.{js|tsx|jsx}`** 中为 spec 的**每个功能**各添加一个 demo story，与验收标准一一对应，供本地调试与 Playwright e2e 使用；实现顺序中须包含「编写 example.stories 各功能 demo」任务。
     - **单元与交互测试（Vitest）**：对每个功能编写单元测试与交互测试（@vue/test-utils），验证 Props、Methods、计算逻辑及用户操作与事件，测试用例与 spec 验收标准一一对应；测试文件放在组件目录或 `__tests__/` 下。Vitest 仅测试 DOM 结构、Props 响应式、事件 emit、纯逻辑、Slot 渲染、$attrs 透传；**禁止**在 Vitest 中断言 Canvas/SVG 渲染输出、使用 getComputedStyle、断言元素尺寸/位置（jsdom 不支持）。对使用浏览器 API 的模块，mock 后仅验证调用参数，渲染产出由 E2E 验证。静态样式写 `<style scoped>` 或 `<style module>`，禁止为迁就 Vitest 内联。
     - **端到端测试（Playwright）**：
       - **探测优先**：若 `package.json` 已定义 `test:e2e`，**必须先**在终端**实际执行** `npm run test:e2e`，**禁止**未执行就下结论。**禁止**将用例断言失败、组件逻辑错误误称为「环境问题」逃避修复。
       - **验收要求**：**`npm run test`**、**`npm run build`** 与 **`npm run test:e2e`**（当工程已配置该脚本时）**均须通过**；失败则根据报错修复并重跑，直至全部通过后再标记相关任务完成。e2e 须与 spec 验收一一对应；详见 SKILL.md「Playwright e2e 测试规范」。E2E 负责验证渲染结果（Canvas 输出、CSS 效果、元素尺寸位置）、用户交互完整流程。
       - **通过 `create-extension-project.sh` 创建的工程**：初始化阶段已由 `scripts/node/setup-extension-project.mjs` 写入 `playwright.config.ts`（无头 Chromium、`webServer` 与 `E2E_PORT`）、合并 `.gitignore`（Playwright 报告目录）、`e2e/` 目录，以及固定的 `test` / `test:e2e`；实现计划可引用该文件。**禁止**使用 `npx playwright install` 安装浏览器。
       - **脚手架若无上述产物**：实现顺序中须包含**完整的 e2e 安装与配置**，直至具备可执行的 `test:e2e` 与通过用例：
          1. **添加依赖与基础配置**：安装 Playwright（`npm install -D @playwright/test`）；**禁止**使用 `npx playwright install` 安装浏览器。playwright.config.ts 根据系统浏览器配置`channel`为`chrome`、`msedge`等；**端口**：将 `package.json` 的 `start` 与 `playwright.config.ts` 的 `webServer` 使用同一端口策略；可参考仓库内 `setup-extension-project.mjs`。
         2. **编写 e2e 测试代码**：针对**组件目录下** example.stories 中各功能 demo 编写 e2e 测试，通过 Storybook iframe 访问，**storyId 遵循 Storybook 规则**：`<kind（kebab-case）>--<story 导出名（kebab-case）>`，如 `funnel-chart-example--default`；须监听控制台与页面报错（`page.on('pageerror')` + `page.on('console')`，**过滤网络资源 404**：排除 `msg.text().includes('404')` 或 `net::ERR` 的条目，仅捕获组件自身 JS 错误），每个 test 必须有对应断言。详见 SKILL.md「Playwright e2e 测试规范」。
         3. **package.json 配置 `test:e2e`**：与初始化脚本一致时使用固定命令：`HTTP_PROXY='' http_proxy='' HTTPS_PROXY='' https_proxy='' playwright test`（端口由 `playwright.config.ts` 内部自动分配）。
     - **运行时报错与自动修复**：计划中须明确「**`npm run test`**、**`npm run build`** 与 **`npm run test:e2e`**（工程已配置时）**均须通过**；若失败则修复后重跑直至通过，再标记任务完成」。
5. **报告**：输出 `plan.md` 路径，以及可进入下一阶段（`/speckit.tasks`）。

## 关键规则

- 必须使用中文进行任务编排与回复。
- 实现计划与 spec 的接口定义、验收标准保持一致，不增删或改写需求；在**不删减 spec 功能**的前提下落实 **功能内聚**（内置 UI）与 **逻辑抽离**（模块化路径）。
- 本项目仅处理前端 UI 组件，不涉及后端 API、数据模型；实现顺序聚焦组件实现、样式、导出、测试等功能。
- 实现顺序须包含测试任务：使用 **Vitest + @vue/test-utils** 编写单元测试与交互测试；**Playwright e2e** 须配置 `test:e2e` 并**探测执行**直至通过；计划中须写明单测、构建与 e2e 失败时均需修复后重跑直至通过，再标记任务完成。
- **evolve**（`paradigm=evolve`）：文件路径表须包含"操作"列（`新增` / `修改`），仅列本次变更涉及的文件；实现顺序中任务描述为"修改 xxx"而非"创建 xxx"；测试全量运行确保无回归。
