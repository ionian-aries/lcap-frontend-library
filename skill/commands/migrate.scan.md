---
description: 扫描 Vue2 源码库，识别所有待迁移资产（组件 + 逻辑），创建/检测 Vue3 目标工程，初始化迁移清单 manifest.md。
---

## 用户输入

```text
$ARGUMENTS
```

执行前**必须**充分考虑用户输入。用户输入通常包含：

- Vue2 源码库路径（如 `/path/to/cw_audio_library`）
- 输出目录（可选，默认 cwd）
- 指定迁移范围（可选，如"只迁移 audio 相关组件"）

**输入为空**时报错：「请提供 Vue2 依赖库源码路径」。

## 必要知识（子集 Read，禁止 Read KB 全文）

- **§process-scaffold** — 工程创建与 scaffold 脚本
- **§process-asset-types** — 三资产类型与 depends_on
- **§stories-truth** — Block/Example 溯源（component 扫描）
- **§process-doc** — manifest 职责
- **§logics-boundary** — 扫 logics/ 时；必要时 Read `references/nasl-logic-authoring/SKILL.md` 识别 @NaslLogic

以上章节均位于 `workflows/migrate/knowledge-base.md`。

> **scan 为库级命令**，无 per-asset 步骤 0；资产类型在扫描阶段写入 manifest，供后续资产级命令使用。

## 工作流程

### 1. 解析输入

| 要素 | 提取规则 | 示例 |
|------|----------|------|
| **sourceDir** | Vue2 依赖库源码根目录（必填） | `/path/to/cw_audio_library` |
| **outputDir** | 输出目录（默认 cwd） | `./output` |
| **scope** | 指定迁移范围（默认全部） | `[cw_audio_view, cw_audio_record]` |
| **库名** | 从 sourceDir 的 package.json 或目录名提取 | `cw_audio_library` |
| **中文标题** | 从 package.json title/description 或用户指定 | `音频组件库` |

**命名约束**：库名 `--name` 参数仅允许小写字母与下划线。

### 2. 全景扫描（→ §stories-truth）

扫描 `sourceDir`，识别：

**视图组件**（含 `api.ts`/`api.yaml` + `index.vue` 的目录）：
- 组件目录路径
- Props / Events / Methods / Slots 数量（快速评估复杂度）
- Mixin 依赖列表
- 第三方库依赖

**逻辑函数**（`logics/` 下具有 `@NaslLogic` 导出的文件）：
- 函数名、参数签名
- 依赖的工具函数

**共享依赖**：
- Mixin 全量方法清单 + 各方法被引用次数
- 第三方 dependencies 及版本
- 全局注册的组件/指令

**Stories 真值定位**（→ §stories-truth）：
- 判定源项目类型（Vite 工程 / 旧工程）
- Vite 工程：`block.stories.js/.ts` + `example.stories.js/.ts`
- 旧工程：`docs/blocks.md` + `docs/examples.md`

**复杂度评估**（每资产）：
- HIGH：Mixin ≥ 3 或 Props ≥ 8 或第三方库 ≥ 2
- MEDIUM：1-2 Mixin 或有第三方库
- LOW：无 Mixin，Props ≤ 3，无第三方

### 2.5 识别 shared-composable（→ §process-asset-types）

对每个 Mixin 文件统计被哪些组件 import：

- 引用数 ≥ 2 → manifest 新增一行：类型 `shared-composable`，资产名 = mixin 基名，`depends_on` 空
- 引用数 = 1 → 不新增资产；在该 component 的 Mixin 依赖列标注「内联 composable」

对每个 component，若依赖 shared-composable 资产，填写 `depends_on` 列（逗号分隔资产名）。

### 3. 环境预检

| 检查项 | 命令 | 失败处理 |
|---|---|---|
| outputDir 可写 | `mkdir -p <outputDir>` | 自动创建 |
| Node.js 版本 | `node --version`（≥18） | 报错提示 |

### 4. 创建/检测目标 Vue3 工程（→ §process-scaffold）

目标库 scaffold 与 create flow 的 library-only / library-and-asset 使用同一 `create-extension-project.sh` + `setup-extension-project.mjs`。

**若目标工程不存在**：

```bash
bash <skill>/scripts/bash/create-extension-project.sh \
  --name "<库名>" --title "<中文标题>" \
  --target-dir "<outputDir>" \
  --template vue3

# stdout: libraryDir=<outputDir>/<库名>
npm install --prefix "<outputDir>/<库名>"
```

**若目标工程已存在**：

```bash
node <skill>/scripts/node/setup-extension-project.mjs "<工程目录绝对路径>"
npm install --prefix "<工程目录绝对路径>"
```

**验证**：`npm run dev` 可启动 Storybook。

**Playwright 浏览器适配**：工程创建/setup 后，**必须**立即检查系统可用浏览器并配置 `playwright.config.ts` 的 `channel`：
1. 检查系统浏览器（如 `which google-chrome`、检查 `/Applications/Google Chrome.app`、`which microsoft-edge` 等）
2. 在 `playwright.config.ts` 的 `projects[0].use` 中取消注释并设置 `channel: '<检测到的浏览器>'`（如 `'chrome'`、`'msedge'`）
3. **禁止** `npx playwright install`——必须使用系统已安装的浏览器

### 5. 初始化迁移清单

在 `<工程目录>/specs/` 下创建 `manifest.md`，按 `templates/migration-manifest-template.md` 格式：

- 所有已识别资产填入表格（含 shared-composable 行）
- 列含：类型、推荐序号、depends_on、状态均为 `⏳ pending`
- 库级状态：`library_status: ⏳ in-progress`
- 计算推荐迁移顺序（shared → logic → component，拓扑排序；环则报错终止）
- 写入「推荐迁移顺序」节
- 复杂度评估已标注
- 当前阶段均为 `—`

### 6. 报告

输出：
- 检测到的库信息（名称、类型、组件数、逻辑函数数）
- 扫描发现的资产清单（表格：名称/类型/复杂度/Stories来源/Mixin依赖）
- 目标工程状态（新建 / 已存在已补全）
- 测试基础设施状态（vitest ✓ / playwright ✓ / storybook ✓）
- 迁移清单路径
- 推荐迁移顺序表 + **首个应迁移资产名**（推荐序号 1）
- 下一步指引：`/migrate.spec <资产名>` 对第一个资产提取行为真值

## 关键规则

- 本阶段**只读不写代码**（仅创建工程骨架和迁移清单文件）
- 组件名命名约束：仅允许小写字母与下划线
- Stories 来源必须按 §stories-truth 规则确定，不可猜测
- 工程创建必须使用指定脚本（→ §process-scaffold），不可手动 `npm init`
- 若 scope 参数指定了范围，仅将范围内资产纳入清单
- 所有文档落入工程内部 `specs/` 目录
- 必须使用中文进行报告输出
