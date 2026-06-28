# lcap-frontend-library 使用说明

> LCAP 前端扩展组件库 AI Skill 多平台分发器 —— 安装一个 npm 包，让 AI 编码助手立刻具备 LCAP 组件库全生命周期开发能力。


## 1. 概述

### 解决什么问题

AI 编码助手（Claude Code、Cursor、Codex）默认不具备 LCAP 扩展组件库的领域知识：

- 不了解 `api.ts` 的类型约束和装饰器规范
- 不知道平台 5 套 UI 框架的 CSS 变量体系
- 不清楚 `nasl.extension.json` 的产物结构
- 不理解 NASL 类型系统的限制（仅 `nasl.core.*`、`nasl.collection.*`）
- 不知道 IDE 适配的 `ideusage.json` 格式

每次开发都需手动提供大量上下文，效率低、易遗漏、不可复现。

### 核心价值

将**结构化领域知识**以 Skill（Markdown 指令集）形式注入 AI 工具，使其具备：

| 能力 | 说明 |
|------|------|
| 从零生成 | 从自然语言需求到完整可构建的 LCAP 扩展组件库项目 |
| 增量演进 | 在已有组件/逻辑上增加功能，保证零回归 |
| Vue2→Vue3 迁移 | TDD 驱动的行为等价迁移，含等价性证明 |
| 自增强 | 失败归因回流，Skill 越用越准确 |

### 工作原理

```
┌────────────────────────┐
│  npm 包（skill/ 目录）   │   ← 领域知识以 Markdown 形式打包
└───────────┬────────────┘
            │  npx lcap-frontend-library init
            ▼
┌────────────────────────────────────────────┐
│  AI 工具 skill 目录                          │
│  .claude/skills/lcap-frontend-library/     │
│  .cursor/skills/lcap-frontend-library/     │
│  .codex/skills/lcap-frontend-library/      │
└────────────────────────────────────────────┘
            │
            ▼  AI 自动加载并按 Skill 指令执行
┌────────────────────────────────────────────┐
│  用户输入自然语言 → AI 路由意图 → 执行工作流   │
└────────────────────────────────────────────┘
```

---

## 2. 多平台适配安装

### 2.1 前提条件

- Node.js >= 18
- 至少安装以下 AI 工具之一：Claude Code、Cursor、Codex

### 2.2 交互式安装（推荐）

```bash
npx lcap-frontend-library init
```

交互模式引导选择：
1. **安装范围**：当前项目（推荐）或全局
2. **目标工具**：Claude Code / Cursor / Codex（空格多选，回车确认）

```
? 安装范围 › 当前项目（推荐）
? 选择要安装的 AI 工具
  ✔ claude
  ✔ cursor
  ✔ codex

  → .claude/skills/lcap-frontend-library/
  → .cursor/skills/lcap-frontend-library/
  → .codex/skills/lcap-frontend-library/

✓ lcap-frontend-library v0.1.0 已安装（项目级）
```

### 2.3 非交互安装

```bash
# 指定工具，项目级
npx lcap-frontend-library init --tools claude,cursor

# 全部工具，项目级
npx lcap-frontend-library init --all

# 指定工具，全局
npx lcap-frontend-library init --global --tools claude

# 全部工具，全局
npx lcap-frontend-library init --global --all
```

### 2.4 CI/非 TTY 环境

在非 TTY 环境（如 CI）中，自动使用默认值：所有工具 + 项目级。

```bash
# CI 中自动部署
npx lcap-frontend-library init
```

### 2.5 全局安装

适用于多个项目共享同一份 Skill：

```bash
npx lcap-frontend-library init --global
```

全局模式将 Skill 部署到 `~/.{tool}/skills/lcap-frontend-library/`，所有项目均可访问。

### 2.6 平台路径对照表

| AI 工具 | 项目级路径 | 全局路径 |
|---------|-----------|---------|
| Claude Code | `.claude/skills/lcap-frontend-library/` | `~/.claude/skills/lcap-frontend-library/` |
| Cursor | `.cursor/skills/lcap-frontend-library/` | `~/.cursor/skills/lcap-frontend-library/` |
| Codex | `.codex/skills/lcap-frontend-library/` | `~/.codex/skills/lcap-frontend-library/` |

### 2.7 版本同步

```bash
# 更新到最新版本
npx lcap-frontend-library sync

# 仅同步指定工具
npx lcap-frontend-library sync --tools claude
```

`sync` 会保留用户编写的 `LEARNINGS.md`（含 `### LEARN-` 标记时），其余文件全量替换。

### 2.8 验证安装

```bash
# 检查项目级
ls .claude/skills/lcap-frontend-library/SKILL.md

# 检查 marker 文件
cat .lcap-skill.json
```

---

## 3. 核心能力

### 3.1 Create（从零生成）

从自然语言需求到完整可构建项目的 **7 阶段流程**：

```
INIT → SPECIFY → PLAN → TASKS → IMPLEMENT → SELF-CHECK → BUILD-VERIFY
```

| 阶段 | 命令 | 产出 |
|------|------|------|
| 1. INIT | `speckit.create` | 项目骨架 / 组件骨架 / 逻辑骨架 |
| 2. SPECIFY | `speckit.specify` | `spec.md` — 功能规格 + 验收标准 |
| 3. PLAN | `speckit.plan` | `plan.md` — 文件路径 + 样式映射 + 实现顺序 |
| 4. TASKS | `speckit.tasks` | `tasks.md` — 依赖拓扑排序的任务列表 |
| 5. IMPLEMENT | `speckit.implement` | 完整源码 + 通过的测试 |
| 6. SELF-CHECK | `speckit.self-check` | 五维审计报告（全 PASS） |
| 7. BUILD-VERIFY | 自动执行 | ZIP 产物 + nasl.extension.json 验证 |

**支持三种 init-context**：

| 场景 | 触发条件 | 行为 |
|------|---------|------|
| library-only | 用户仅要求初始化工程 | 创建项目骨架后短路结束 |
| library-and-asset | 当前不是 LCAP 项目 + 要求创建组件/逻辑 | 新建项目 + 全流程 |
| asset-append | 已在 LCAP 项目中，目标资产不存在 | 追加组件/逻辑 + 全流程 |

**支持两种资产类型**：

| 资产 | 门禁标准 |
|------|---------|
| component | `npm run test` + `npm run build` + `npm run test:e2e` + viewComponents 非空 + 五维审计 PASS |
| logic | `npm run test` + `npm run build` + 五维审计 PASS（无 e2e） |

### 3.2 Evolve（增量演进）

在已有组件/逻辑基础上迭代增强，与 create 共用 7 阶段结构，但有关键差异：

- **禁止 scaffold**：不调用脚手架脚本，不覆盖已有源码
- **增量规格**：spec 标注「现状摘要 → 本次增量 → 验收标准（仅本次）」
- **全量回归**：虽然聚焦增量，但门禁覆盖全量测试，确保零回归
- **前置门禁**：资产必须已存在，否则报错并建议改用 create

### 3.3 Migrate（Vue2→Vue3 迁移）

基于 Superpowers 等价性证明范式的 **7 命令流程**：

```
┌─── 库级（1 次）───────────────────────────────────────────┐
│ migrate.scan    全景扫描 + 工程创建 + 迁移清单初始化         │
└───────────────────────────────────────────────────────────┘
┌─── 资产级（每资产循环）───────────────────────────────────┐
│ migrate.spec    Vue2 行为真值提取 → spec.md               │
│ migrate.plan    转换映射 + 路径锁定 → plan.md  ⛔审批      │
│ migrate.tasks   TDD 编排 + 行为等价矩阵 → tasks.md        │
│ migrate.red     Phase RED：行为编码为测试（确认 FAIL）      │
│ migrate.green   Phase GREEN：代码收敛至 PASS               │
│ migrate.check   三门禁 + 等价性审计 → report.md            │
└───────────────────────────────────────────────────────────┘
```

**五大核心公理**：

1. Vue2 源码 = 唯一行为真值（不可推断、不可臆测）
2. 测试 = 真值的形式化编码（测试定义目标，非验证手段）
3. GREEN = 等价性的构造性证明（测试全通过 ⟹ 行为等价）
4. 断路器 = 不可能性的早期识别（路径不通 → 停止 → 质疑）
5. 证据铁律 = 每个声明须可验证（终端退出码 ≠ "应该通过"）

**支持三种资产类型**：component / logic / shared-composable

### 3.4 Harness（归因回流）

失败自动归因 → 经验沉淀 → Skill 自增强的闭环机制：

```
失败发生 → 用户触发归因 → 精炼为一行经验 → 写入 LEARNINGS.md
                                                    ↓
                              下次 plan/implement/self-check 自动读取
```

**消费方式**：

| 用途 | 落地阶段 | 作用 |
|------|---------|------|
| 先验知识 | plan | 纳入风险节 |
| Checklist | self-check / check | 额外审计项 |
| 流程约束 | implement / green | 实现前内部比对 |

---

## 4. 使用案例

### 4.1 从零生成组件（library-and-asset）

在空目录中启动 AI 工具：

```
生成一个支持自定义尺寸、颜色、容错等级的二维码组件
```

AI 自动执行：
1. 检测不是 LCAP 项目 → 创建完整项目骨架
2. 安装依赖 + 初始化测试基础设施（vitest + playwright）
3. 生成组件骨架（api.ts + index.vue + stories + tests）
4. 7 阶段全流程执行
5. 产出可直接注册到平台的 ZIP 包

### 4.2 在已有项目追加组件（asset-append）

```
再加一个签名板组件，支持手写签名、清除、导出 PNG
```

AI 自动执行：
1. 检测到已有项目且目标组件不存在 → asset-append 模式
2. 确保基础设施完备（playwright.config.ts 等）
3. 生成新组件骨架 → 全流程执行（不影响已有组件）

### 4.3 增强已有组件（evolve）

```
给水印组件增加图片水印功能
```

AI 自动执行：
1. 检测目标组件已存在 → evolve 模式
2. 读取现有实现，生成增量 spec
3. 仅规划变更文件，不触碰无关代码
4. 全量回归测试确保不破坏已有行为

### 4.4 新建逻辑函数

```
新建一个日期格式化逻辑函数，支持自定义 locale 和时区转换
```

AI 自动执行：
1. 生成 `src/logics/<name>.ts` + 测试文件
2. 遵循 `@NaslLogic` 装饰器规范
3. 仅要求 vitest + build 通过（无 e2e）

### 4.5 Vue2→Vue3 迁移

```
把 /path/to/cw_audio_library 迁移到 Vue3
```

AI 自动执行：
1. **SCAN**：扫描 Vue2 源码全部组件/逻辑，创建 Vue3 目标项目，初始化 manifest
2. **SPEC**：逐资产提取行为真值（纯观察，不判断）
3. **PLAN**：制定转换策略（引用知识库 §section-id），⛔ 用户审批
4. **TASKS**：初始化行为等价矩阵，编排 RED/GREEN 任务
5. **RED**：编写测试并确认 FAIL
6. **GREEN**：实现代码直到测试 PASS（断路器保护）
7. **CHECK**：三门禁 + 等价性审计 + 产物验证

### 4.6 归因回流

当遇到问题并解决后：

```
归因回流
```

AI 自动执行：
1. 回顾对话上下文，识别非平凡问题（修复 ≥2 轮 / 方案重大调整）
2. 精炼为一行经验（场景 + 正确做法）
3. 去重后写入 LEARNINGS.md
4. 下次执行工作流时自动读取

### 4.7 仅初始化项目骨架

```
新建一个 LCAP 扩展依赖库
```

AI 自动执行：
1. 创建项目骨架 + 安装依赖
2. 确认 `npm run dev` 可启动
3. **短路结束**（不进入 SPECIFY 及后续阶段）

---

## 5. Skill 内部机制

### 5.1 目录结构

```
skill/
├── SKILL.md                    # 顶层路由分发器（AI 入口）
├── LEARNINGS.md                # 经验库（归因回流写入）
├── commands/                   # 13 个阶段命令定义
│   ├── speckit.create.md       # INIT（create + evolve 共用）
│   ├── speckit.specify.md      # SPECIFY
│   ├── speckit.plan.md         # PLAN
│   ├── speckit.tasks.md        # TASKS
│   ├── speckit.implement.md    # IMPLEMENT
│   ├── speckit.self-check.md   # SELF-CHECK
│   ├── migrate.scan.md         # 迁移：全景扫描
│   ├── migrate.spec.md         # 迁移：行为真值提取
│   ├── migrate.plan.md         # 迁移：转换策略
│   ├── migrate.tasks.md        # 迁移：TDD 编排
│   ├── migrate.red.md          # 迁移：Phase RED
│   ├── migrate.green.md        # 迁移：Phase GREEN
│   └── migrate.check.md        # 迁移：三门禁 + 审计
├── workflows/                  # 流程编排
│   ├── create/flow.md          # create 流程定义
│   ├── evolve/flow.md          # evolve 流程定义
│   ├── migrate/flow.md         # migrate 流程定义
│   ├── migrate/knowledge-base.md  # 迁移领域知识（§section-id 索引）
│   └── harness/flow.md         # 归因回流机制
├── references/                 # 领域知识库
│   ├── lcap-extension-component/  # 组件开发全规范
│   │   ├── api.ts 规范
│   │   ├── IDE 适配（ideusage）
│   │   ├── block.stories 格式
│   │   └── 平台集成（slots/forms/events/datasource/theme）
│   ├── frontend-design/        # 前端设计与美学规范
│   └── nasl-logic-authoring/   # @NaslLogic 逻辑函数规范
├── templates/                  # 输出格式模板（11 个）
│   ├── component-template.md   # 组件 spec 模板
│   ├── logic-template.md       # 逻辑 spec 模板
│   ├── plan-template.md        # 实现计划模板
│   ├── tasks-template.md       # 任务列表模板
│   ├── self-check-report-template.md
│   ├── component-self-check.md
│   ├── migration-manifest-template.md
│   ├── migration-spec-template.md
│   ├── migration-plan-template.md
│   ├── migration-tasks-template.md
│   ├── migration-report-template.md
│   └── library-report-template.md
└── scripts/                    # 脚手架脚本
    ├── bash/
    │   ├── create-extension-project.sh
    │   ├── create-component-files.sh
    │   ├── create-logic-files.sh
    │   ├── create-spec.sh
    │   ├── get-available-port.sh
    │   └── list-specs.sh
    └── node/
        └── setup-extension-project.mjs
```

### 5.2 路由分发机制

`SKILL.md` 是 AI 的唯一入口。AI 读取用户意图后，路由到对应工作流：

| 用户意图关键词 | 路由目标 | 工作流 |
|--------------|---------|--------|
| 生成、新建、创建、追加 | `workflows/create/flow.md` | 7 阶段 speckit |
| 修改、增强、更新（资产已存在） | `workflows/evolve/flow.md` | 7 阶段 speckit（增量） |
| 迁移、升级、Vue2 转 Vue3 | `workflows/migrate/flow.md` | 7 命令 migrate |
| 归因回流、记录教训 | `workflows/harness/flow.md` | 经验精炼 |

**路由规则**：AI 识别意图后读取对应流程文件，**严格按其中步骤执行**，不可跳过或自行编排。

### 5.3 命令-阶段设计

每个命令文件（`commands/*.md`）是独立执行单元，统一结构：

```markdown
---
description: 命令描述
---

## User Input
$ARGUMENTS（参数定义）

## Required Knowledge
（必须先读取的参考文档列表 — 前置知识加载）

## Workflow
（严格按序执行的步骤）

## Key Rules
（不可违反的硬约束）
```

**设计意图**：类 sub-agent 隔离 —— 每个阶段有明确的输入/输出边界，AI 只关注当前阶段上下文，减少跨阶段干扰和信息过载。

### 5.4 模板驱动输出

每个阶段的产出都有对应模板锁定格式：

- **结构一致性**：无论什么组件，spec/plan/tasks 格式统一
- **可机器解析**：后续阶段从上一阶段产出中提取结构化信息
- **质量保证**：模板内置必填字段，防止遗漏
- **阶段间无损传递**：上游产出 = 下游输入，格式对齐

### 5.5 领域知识库前置加载

命令文件中的 `Required Knowledge` 声明了 AI **执行前必须先读取**的参考文档：

```markdown
## Required Knowledge
- references/lcap-extension-component/api-ts.md
- references/lcap-extension-component/platform-integration.md
- references/frontend-design/SKILL.md
```

确保：
- AI 不会凭空推测平台规范
- 关键约束不会被遗漏
- 知识库可独立更新，不影响命令逻辑

### 5.6 经验库与 Promote 机制

`LEARNINGS.md` 是一个随使用不断积累的活文档：

```markdown
- **[v-model 约定]**：LCAP 用 `value` + `emit('update:value')`，非 Vue3 标准的 modelValue
- **[桶文件导出]**：components/index.ts 必须具名导出，禁止 export *
- **[IDE 高度塌陷]**：依赖容器尺寸的组件须在 isDesigner 时加固定高度
```

**消费路径**：
- `plan` 阶段 → 纳入风险节，提前规避已知陷阱
- `implement/green` 阶段 → 实现前内部比对，避免重蹈覆辙
- `self-check/check` 阶段 → 作为额外审计项

### 5.7 Marker 文件

`.lcap-skill.json` 记录安装元信息：

```json
{
  "version": "0.1.0",
  "tools": ["claude", "cursor", "codex"],
  "scope": "project",
  "installedAt": "2026-06-25T03:46:20.000Z"
}
```

`sync` 命令依赖此文件确定同步目标和范围。

---

## 6. 工作流编排

### 6.1 Create/Evolve 流程规则

- **严格顺序**：1→7 逐阶段执行，禁止跳过、乱序、合并
- **library-only 短路**：INIT 后若仅建库，不进入后续阶段
- **阶段 6 零信任**：SELF-CHECK 前必须重新读取所有文件（禁止基于实现记忆判断），三门禁必须在本阶段重新执行
- **失败重试当前阶段**：不回退到前一阶段
- **独立 spec 目录**：每次操作在 `specs/NN-<name>/` 下创建独立编号目录
- **evolve 全量回归**：增量变更后全量运行测试，不得破坏已有行为

### 6.2 Migrate 流程规则

- **库级 + 资产级分离**：scan 执行一次，spec→check 每资产循环
- **TDD 物理分离**：RED 未完成不能进 GREEN（结构性强制）
- **三门禁**：`npm run test` + `npm run build` + `npm run test:e2e` 全部 exit 0
- **用户审批门禁**：plan 阶段结束后 ⛔ 等待用户确认
- **断路器**：同一错误模式连续 3 次修复失败 → 停止 → 质疑方案
- **知识库优先**：步骤标注「→ §xxx」时，必须先读对应章节
- **行为等价矩阵**：贯穿 tasks→red→green→check，确保无行为遗漏
- **证据铁律**：每个 PASS/FAIL 声明必须有终端执行证据

### 6.3 失败处理策略

| 场景 | 策略 |
|------|------|
| 测试失败 | 分析错误 → 修复代码 → 重跑测试 |
| Build 失败 | 循环修复（最多 100 次） |
| 同类连续 3 次失败 | 触发断路器 → 停止 → 归因 → 报告用户 |
| 不可恢复错误 | 记录 → 报告 → 终止 |
| 测试意外 PASS（RED 阶段） | 断言太宽泛 → 重写更严格的测试 |

### 6.4 五维审计（SELF-CHECK / CHECK）

| 维度 | 审计内容 | component | logic |
|------|---------|-----------|-------|
| 1. API vs 测试覆盖 | 每个 Prop/Method/Event 是否有测试 | ✓ | ✓（函数签名） |
| 2. 逻辑-样式冲突 | JS 尺寸逻辑与 CSS 约束矛盾 | ✓ | 跳过 |
| 3. 平台合规扫描 | 硬编码颜色/间距、CSS 变量合法性 | ✓ | nasl 类型合规 |
| 4. E2E 断言深度 | 是否有浅层断言 | ✓ | 跳过 |
| 5. 生命周期清理 | Observer/Listener 是否 onUnmounted 释放 | ✓ | 跳过 |

### 6.5 Harness 归因流程

1. **仅用户主动触发**（不自动提示、不自动写入）
2. 回顾对话全部上下文
3. 识别非平凡问题（修复 ≥2 轮 / 方案重大调整 / 判断被证明错误）
4. 精炼为一行经验（场景 + 正确做法）
5. 去重后写入 LEARNINGS.md
6. 后续工作流自动读取

---

## 7. 设计亮点

### 7.1 纯 Markdown 分发，零平台依赖

Skill 完全由 Markdown 文件构成，不调用任何 AI 平台专有 API。同一套文件被 Claude Code、Cursor、Codex 原生加载：

- **零平台锁定**：不存在供应商绑定
- **零适配层**：无需中间件或转换器
- **新平台接入**：仅需在 `src/utils.ts` 添加一行路径映射

### 7.2 npm 作为版本控制分发渠道

将 AI Skill 打包为 npm 包，而非复制粘贴或 Git submodule：

- **语义化版本**：遵循 semver，用户可控制升级节奏
- **分发一致性**：所有用户获得完全相同的 Skill 内容
- **零配置更新**：`npx lcap-frontend-library sync` 一键同步
- **CI 集成友好**：可直接写入 onboarding 脚本

### 7.3 模板驱动的结构化输出

每个阶段的输入/输出格式被模板锁定，实现**阶段间信息无损传递**。AI 不是"自由发挥"，而是在模板框架内填充领域知识。这避免了：

- 格式漂移导致下游解析失败
- 关键字段遗漏
- 不同执行间产出质量波动

### 7.4 TDD 铁律 + 断路器模式

迁移流程实现双重保护：

- **TDD 铁律**：强制 RED→GREEN 物理分离，先写失败测试再写实现
- **断路器**：同类错误连续 3 次即中止，防止 AI 陷入无效修复循环

这比简单的"重试 N 次"策略更智能——它识别**错误模式**而非计数。

### 7.5 自增强反馈环（LEARNINGS Promote）

**区别于静态 Skill 的核心创新**：Skill 随使用而进化。

- 每次失败被记录和分类
- 经验自动被下游阶段读取
- 知识从「个人踩坑」升级为「流程内建约束」
- 实现「经验积累 → 能力增强」的闭环

### 7.6 命令-阶段隔离（类 Sub-Agent）

每个命令文件是独立执行单元，声明了：
- 前置条件（Required Knowledge）
- 执行步骤（Workflow）
- 硬约束（Key Rules）
- 产出定义

这种设计模拟了多 Agent 协作模式：每个阶段的 AI 只看到该阶段需要的上下文，减少信息过载导致的幻觉。

### 7.7 双工作流覆盖（绿地 + 棕地）

一个 Skill 同时覆盖：
- **绿地开发**（Create/Evolve）：从零或增量
- **棕地迁移**（Migrate）：改造已有代码

通过顶层路由分发统一入口，用户无需关心该用哪个流程。

### 7.8 零信任验证协议

SELF-CHECK 和 CHECK 阶段强制执行零信任：
- **禁止基于记忆判断**：必须重新读取所有文件
- **必须重新执行门禁**：不能引用之前的测试结果
- **对抗性审计**：以"找问题"而非"确认正确"的心态检查

### 7.9 知识库 §section-id 索引

迁移知识库（`knowledge-base.md`）使用 `§section-id` 索引系统，命令文件通过 `→ §xxx` 精确引用所需章节，避免全文加载，实现**按需知识检索**。

### 7.10 脚本化 scaffold + 幂等性

- Shell/Node 脚本完成机械性工作（创建目录、写模板文件）
- `setup-extension-project.mjs` 幂等设计：多次执行不会重复添加依赖或覆盖配置
- AI 专注于"思考"而非"机械搬运"

---

## 8. 与同类工具对比

| 维度 | lcap-frontend-library | spec-kit | superpowers |
|------|----------------------|----------|-------------|
| **核心定位** | 领域 Skill 分发 | 通用 spec 生成框架 | 执行质量保证 |
| **领域绑定** | LCAP 组件库（强绑定） | 通用（无绑定） | 通用（无绑定） |
| **工作流** | 4 流程（create/evolve/migrate/harness） | 线性（specify→implement） | 自动调度 |
| **TDD 支持** | 强制（铁律 + 断路器） | 无内置 | 强制（铁律） |
| **自增强** | LEARNINGS promote | 无 | 无 |
| **分发方式** | npm 包（多平台） | pip/pipx | Claude 插件 |
| **多工具支持** | Claude/Cursor/Codex | 35+ 工具 | Claude 专属 |
| **知识库** | 内置 LCAP 全规范 | 用户自定义 | 无 |
| **模板体系** | 11 个结构化模板 | 用户可定制模板 | 无 |

**选型建议**：
- 开发 LCAP 扩展组件库 → **lcap-frontend-library**（唯一选择，含完整领域知识）
- 通用 spec 管理 → spec-kit
- TDD 纪律但无领域限制 → superpowers

---

## 9. FAQ

### Q: 安装后 AI 工具找不到 Skill？

```bash
# 确认文件存在
ls .claude/skills/lcap-frontend-library/SKILL.md
# 或全局
ls ~/.claude/skills/lcap-frontend-library/SKILL.md
```

如果文件存在但 AI 不识别，重启 AI 工具。

### Q: 多人协作版本不一致？

推荐项目级安装，将 `.lcap-skill.json` 提交到版本控制。在 CI 或 onboarding 脚本加入：

```bash
npx lcap-frontend-library sync
```

### Q: LEARNINGS.md 要提交到版本控制吗？

**推荐提交**。它是团队积累的领域经验，`sync` 会自动保留含 `### LEARN-` 标记的内容。

### Q: sync 会覆盖我的自定义吗？

`sync` 会替换除 LEARNINGS.md 以外的所有文件。如需持久化自定义内容：
- 团队约定 → 写入 LEARNINGS.md
- 规范扩展 → fork 上游 Skill 源

### Q: 支持 React 吗？

当前仅支持 Vue3 模板。`create-extension-project.sh` 使用 `--template vue3`，React 建库暂不支持。

### Q: 如何查看安装状态？

```bash
cat .lcap-skill.json
```

### Q: init 和 sync 的区别？

- `init`：首次部署，写入 marker 文件，有防重复保护
- `sync`：更新已部署内容，保留 LEARNINGS，刷新版本号

### Q: Skill 只能用于 LCAP 组件库吗？

是的。本 Skill 深度绑定 LCAP 平台规范（api.ts、nasl.extension.json、CSS 变量体系、NASL 类型系统等），不适用于通用前端开发。
