---
description: 初始化 LCAP 扩展依赖库工程环境（检测 paradigm/asset → init-context → 按需创建项目/组件/逻辑骨架或列出现有资产）。
---

## 用户输入

```text
$ARGUMENTS
```

在继续之前**必须**充分考虑用户输入（若不为空）。用户输入为自然语言，通常包含以下信息的一项或多项：

- 组件功能描述（如「水印组件，支持设置文字、旋转角度、透明度」）
- 逻辑功能描述（如「日期格式化逻辑，支持多种输出格式」）
- 依赖库名称（如「库名叫 watermark」）
- 目标目录（如「在 /path/to/dir 下创建」）
- 修改意图（如「给水印组件增加图片水印功能」——此类由 evolve flow 路由，本命令在 paradigm=evolve 时处理）

Flow 传入的上下文（由 create/evolve flow 约定，写入 Agent 内部状态）：

- `paradigm`: `create` | `evolve`
- `asset`: `library` | `component` | `logic`（library 仅 create 且用户仅要建库时）

## 工作流程

### 1. 解析用户输入，确定要素

从用户输入中提取：

| 要素 | 提取规则 | 示例 |
|------|----------|------|
| **资产短名** | 用户明确指定时直接使用；否则从功能描述中提取核心词，转为小写下划线格式 | 「二维码组件」→ `qr_code`；「水印」→ `watermark` |
| **资产中文标题** | 用户明确指定时直接使用；否则取功能描述中的核心中文名词 | `qr_code` → 「二维码」；`watermark` → 「水印」 |
| **目标父目录（targetDir）** | 用户明确指定路径时使用；建库时**不含库名** | 「在 ~/projects 下」→ `~/projects` |
| **template** | 无提及默认 vue3；vue2 可覆盖 | vue2 → `vue2`；**react → 报错（暂不支持）** |
| **libraryDir** | 建库脚本 stdout `libraryDir=` 或 `targetDir/libraryName` | scaffold/setup 必填 |

**命名约束**：资产短名（`--name`）**仅允许小写字母与下划线**（如 `qr_code`、`watermark`、`format_date`）。

**输入为空**时报错：「请提供功能描述或依赖库名称」。

若 flow 未传入 `asset`，按以下规则解析：

| 用户意图 | asset |
|----------|-------|
| 仅初始化依赖库、不创建组件/逻辑 | `library` |
| 明确要创建逻辑函数 | `logic` |
| 其他（默认） | `component` |

### 2. 资产与 init-context 检测

在**当前工作目录**（或用户指定目录）按以下顺序检测：

| 步骤 | 检查 | 结果 |
|------|------|------|
| ① 是否在 LCAP 项目中 | `package.json` 存在 且 `(dev)dependencies` 含 `@lcap/builder` | 是 / 否 |
| ② 解析 `asset` | flow 传入或按 §1 规则推断 | `library` / `component` / `logic` |
| ③ 资产是否存在 | component：`src/components/<短名>/` 目录存在；logic：`src/logics/` 下目标 `@NaslLogic` 导出已存在 | 是 / 否 |

**分支判定**（输出 `init-context` 后按对应章节执行）：

**若 `paradigm=evolve`：**

| 资产存在 | init-context | 否则 |
|----------|--------------|------|
| 是 | `asset-evolve` | — |
| 否 | — | **报错退出**：「目标资产不存在，请使用 create flow」 |

**若 `paradigm=create`：**

| LCAP 项目 | asset | 资产存在 | init-context | 否则 |
|-----------|-------|----------|--------------|------|
| 否 | `library` | — | `library-only` | — |
| 否 | `component` / `logic` | — | `library-and-asset` | — |
| 是 | `component` / `logic` | 否 | `asset-append` | — |
| 是 | `component` / `logic` | 是 | — | **报错退出**：「资产已存在，请使用 evolve flow」 |
| 是 | `library` | — | `library-only`（仅 setup，不 scaffold） | — |

输出检测结果（`paradigm`、`asset`、`init-context`）后按 init-context 分支执行。

### 3. init-context = `library-only`

当前目录不是 LCAP 扩展项目（或已在 LCAP 项目中但用户仅要建库），只创建依赖库工程：

```bash
# 创建项目（含 setup-extension-project.mjs 自动执行）
bash <skill-abs>/scripts/bash/create-extension-project.sh \
  --name "<libraryName>" \
  --title "<libraryTitle>" \
  --target-dir "<targetDir>" \
  --template vue3

# 从 stdout 捕获 libraryDir=... 与 template=...
npm install --prefix "<libraryDir>"
```

- **不**调用 `create-component-files.sh` 或 `create-logic-files.sh`
- 创建完成后**必须**执行 Playwright 浏览器适配（见 §「Playwright 浏览器适配」）

### 4. init-context = `library-and-asset`

当前目录不是 LCAP 扩展项目，需从零创建库并追加首个 component 或 logic：

```bash
bash <skill-abs>/scripts/bash/create-extension-project.sh \
  --name "<libraryName>" \
  --title "<libraryTitle>" \
  --target-dir "<targetDir>" \
  --template vue3

# libraryDir 来自 stdout；libraryName 可与 assetName 不同
npm install --prefix "<libraryDir>"

bash <skill-abs>/scripts/bash/create-component-files.sh \
  --library-dir "<libraryDir>" --name "<assetName>" --title "<assetTitle>" --type pc

# logic 资产：
bash <skill-abs>/scripts/bash/create-logic-files.sh \
  --library-dir "<libraryDir>" --name "<assetName>" --title "<assetTitle>" --type pc
```

> **资产短名默认与依赖库名称相同**（一个依赖库通常承载一个主组件或逻辑）。
>
> 创建完成后**必须**执行 Playwright 浏览器适配（见 §「Playwright 浏览器适配」；logic 资产可跳过 e2e 相关步骤）。

### 5. init-context = `asset-append`

当前目录已是 LCAP 项目，目标 component/logic 尚不存在：

```bash
node <skill-abs>/scripts/node/setup-extension-project.mjs "<libraryDir>"
npm install --prefix "<libraryDir>"

bash <skill-abs>/scripts/bash/create-component-files.sh \
  --library-dir "<libraryDir>" --name "<assetName>" --title "<assetTitle>" --type pc
# 或
bash <skill-abs>/scripts/bash/create-logic-files.sh \
  --library-dir "<libraryDir>" --name "<assetName>" --title "<assetTitle>" --type pc
```

**基础设施补全说明**：`setup-extension-project.mjs` 是幂等的——已存在的配置不会被覆盖。它确保：

- `playwright.config.ts` 存在
- `e2e/` 目录存在
- `package.json` 含 `test:e2e` 脚本
- `vite.config.mjs` 含 Vitest exclude 配置
- `@vue/test-utils`、`jsdom` 已在 devDependencies

setup 完成后**必须**立即执行 Playwright 浏览器适配（见下方；logic 资产可跳过 e2e 相关步骤）。

### 6. init-context = `asset-evolve`

当前目录已是 LCAP 项目，目标资产已存在（`paradigm=evolve`）：

```bash
node <skill-abs>/scripts/node/setup-extension-project.mjs "<libraryDir>"
npm install --prefix "<libraryDir>"
```

- **不**调用 `create-component-files.sh` 或 `create-logic-files.sh`
- **不**创建任何 scaffold 文件

输出现有资产信息：

- **component**：组件目录路径（如 `src/components/watermark/`）；已有文件列表（api.ts、index.vue、stories/、__tests__/ 等）
- **logic**：逻辑文件路径（如 `src/logics/format_date.ts` 或 `src/logics/index.ts` 中对应导出）；已有测试文件
- 已有 `specs/` 目录中与该资产相关的历史 spec（供后续阶段参考）

### Playwright 浏览器适配（setup 后立即执行）

在 `library-only`、`library-and-asset`、`asset-append` 分支中，执行 `setup-extension-project.mjs` 后**必须**立即检查系统可用浏览器并配置 `playwright.config.ts` 的 `channel`（component 资产；logic 可跳过）：

1. 检查系统浏览器（如 `which google-chrome`、检查 `/Applications/Google Chrome.app`、`which microsoft-edge` 等）
2. 在 `playwright.config.ts` 的 `projects[0].use` 中取消注释并设置 `channel: '<检测到的浏览器>'`（如 `'chrome'`、`'msedge'`）
3. **禁止** `npx playwright install`——必须使用系统已安装的浏览器

### 7. 报告

输出：

- `paradigm`（create / evolve）
- `asset`（library / component / logic）
- `init-context`（library-only / library-and-asset / asset-append / asset-evolve）
- `targetDir`、`libraryDir`（绝对路径）、`template`（建库场景）
- 资产短名与目录/文件路径
- 基础设施状态（已完备 / 已补全）
- **下一步指引**：
  - `init-context=library-only` → 提示 create flow 在此结束（`npm run dev` 可启），**不**进入 `speckit.specify`
  - 其他 init-context → 下一步：`/speckit.specify`

## 关键规则

- 资产短名（`--name`）**仅允许小写字母与下划线**，不符合则报错。
- 所有 bash/node 脚本路径：使用 skill 目录绝对路径（`<skill-abs>/scripts/...`）。
- **禁止**依赖 Agent 会话 `cd` 调用 scaffold；建库用 `--target-dir`，资产/setup 用 `--library-dir`。
- **禁止**使用已删除参数 `--project-dir`。
- 建库**不**调用 `lcap install`（组件库选择暂不在 skill 脚手架范围内）。
- 用户要求 **react** 依赖库时：**报错**，说明暂不支持，请使用 vue2 或 vue3。
- 创建完成后，后续 specify/plan/tasks/implement 均以 `libraryDir` 为工程目录。
- `asset-evolve` 不创建任何 scaffold 文件，仅确认环境并输出现有资产信息。
- `paradigm=create` 时若目标 component/logic 已存在，**必须**报错并提示走 evolve flow，不得继续 scaffold。
