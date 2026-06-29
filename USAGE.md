# lcap-frontend-library 使用说明

> LCAP 前端扩展组件库 AI Skill 多平台分发器 —— 安装一个 npm 包，让 AI 编码助手立刻具备 LCAP 组件库全生命周期开发能力。

---

## 1. 概述

### 1.1 解决什么问题

AI 编码助手（Claude Code、Cursor、Codex）默认不具备 LCAP 扩展组件库的领域知识：

- 不了解 `api.ts` 的类型约束和装饰器规范
- 不知道平台 UI 框架的 CSS 变量体系
- 不清楚 `nasl.extension.json` 的产物结构
- 不理解 NASL 类型系统的限制（仅 `nasl.core.*`、`nasl.collection.*`）
- 不知道 IDE 适配的 `ideusage.json` 格式

每次开发都需手动提供大量上下文，效率低、易遗漏、不可复现。

### 1.2 核心价值

将**结构化领域知识**以 Skill（Markdown 指令集）形式注入 AI 工具，使其具备：

| 能力 | 说明 |
|------|------|
| 从零生成 | 从自然语言需求到完整可构建的 LCAP 扩展组件库项目 |
| Vue2→Vue3 迁移 | TDD 驱动的行为等价迁移，含等价性证明 |
| 自增强 | 失败归因回流，Skill 越用越准确 |

### 1.3 工作原理

```
┌──────────────────────────────────────────┐
│  npm 包（packages/lcap-frontend-library/）│  ← 领域知识以 Markdown 形式打包
└───────────────────┬──────────────────────┘
                    │  npx lcap-frontend-library init
                    ▼
┌──────────────────────────────────────────┐
│  AI 工具 skill 目录                        │
│  .claude/skills/lcap-frontend-library/   │
│  .cursor/skills/lcap-frontend-library/   │
│  .codex/skills/lcap-frontend-library/    │
└───────────────────┬──────────────────────┘
                    │  AI 自动加载
                    ▼
┌──────────────────────────────────────────┐
│  用户输入自然语言 → AI 路由意图 → 执行工作流 │
└──────────────────────────────────────────┘
```

---

## 2. 安装与配置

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
npx lcap-frontend-library init
```

### 2.5 全局安装

适用于多个项目共享同一份 Skill：

```bash
npx lcap-frontend-library init --global
```

全局模式将 Skill 部署到 `~/.{tool}/skills/lcap-frontend-library/`，所有项目均可访问。

### 2.6 版本同步

```bash
# 更新到最新版本
npx lcap-frontend-library sync

# 仅同步指定工具
npx lcap-frontend-library sync --tools claude
```

`sync` 会保留用户编写的 `LEARNINGS.md`（含 `### LEARN-` 标记时），其余文件全量替换。

### 2.7 平台路径对照表

| AI 工具 | 项目级路径 | 全局路径 |
|---------|-----------|---------|
| Claude Code | `.claude/skills/lcap-frontend-library/` | `~/.claude/skills/lcap-frontend-library/` |
| Cursor | `.cursor/skills/lcap-frontend-library/` | `~/.cursor/skills/lcap-frontend-library/` |
| Codex | `.codex/skills/lcap-frontend-library/` | `~/.codex/skills/lcap-frontend-library/` |

### 2.8 验证安装

```bash
# 检查项目级
ls .claude/skills/lcap-frontend-library/SKILL.md

# 检查 marker 文件
cat .lcap-skill.json
```

`.lcap-skill.json` 记录安装元信息，`sync` 命令依赖此文件确定同步目标：

```json
{
  "version": "0.1.0",
  "tools": ["claude", "cursor", "codex"],
  "scope": "project",
  "installedAt": "2026-06-25T03:46:20.000Z"
}
```

---

## 3. 使用案例

安装完成后，在 AI 工具中输入自然语言即可触发对应工作流。
推荐：使用lcap-frontend-library skill时，使用计划模式生成任务计划后再执行

### 3.1 从零生成组件

在空目录中启动 AI 工具：

```
/lcap-frontend-library 生成一个支持自定义尺寸、颜色、容错等级的二维码组件
```

AI 自动执行：

1. 检测不是 LCAP 项目 → 创建完整项目骨架
2. 安装依赖 + 初始化测试基础设施（vitest + playwright）
3. 生成组件骨架（api.ts + index.vue + stories + tests）
4. 7 阶段全流程执行
5. 产出可直接注册到平台的 ZIP 包

### 3.2 在已有项目追加组件

```
/lcap-frontend-library 再加一个签名板组件，支持手写签名、清除、导出 PNG
```

AI 自动执行：

1. 检测到已有项目且目标组件不存在 → asset-append 模式
2. 确保基础设施完备（playwright.config.ts 等）
3. 生成新组件骨架 → 全流程执行（不影响已有组件）

### 3.3 新建逻辑函数

```
/lcap-frontend-library 新建一个日期格式化逻辑函数，支持自定义 locale 和时区转换
```

AI 自动执行：

1. 生成 `src/logics/<name>.ts` + 测试文件
2. 遵循 `@NaslLogic` 装饰器规范
3. 仅要求 vitest + build 通过（无 e2e）

### 3.4 Vue2→Vue3 迁移

```
/lcap-frontend-library 把 /path/to/cw_audio_library 迁移到 Vue3
```

AI 自动执行：

1. **SCAN**：扫描 Vue2 源码全部组件/逻辑，创建 Vue3 目标项目，初始化 manifest
2. **SPEC**：逐资产提取行为真值（纯观察，不判断）
3. **PLAN**：制定转换策略（引用知识库 §section-id），⛔ 用户审批
4. **TASKS**：初始化行为等价矩阵，编排 RED/GREEN 任务
5. **RED**：编写测试并确认 FAIL
6. **GREEN**：实现代码直到测试 PASS（断路器保护）
7. **CHECK**：三门禁 + 等价性审计 + 产物验证

### 3.5 归因回流

当遇到问题并解决后：

```
/lcap-frontend-library 归因回流
```

AI 自动执行：

1. 回顾对话上下文，识别非平凡问题（修复 ≥2 轮 / 方案重大调整）
2. 精炼为一行经验（场景 + 正确做法）
3. 去重后写入 `LEARNINGS.md`
4. 下次执行工作流时自动读取

### 3.6 仅初始化项目骨架

```
/lcap-frontend-library 新建一个 LCAP 扩展依赖库
```

AI 自动执行：

1. 创建项目骨架 + 安装依赖
2. 确认 `npm run dev` 可启动
3. 短路结束（不进入 SPECIFY 及后续阶段）

### 3.7 多平台实际运行案例

#### 3.7.1 Claude Code

##### 运行结果：


#### 3.7.2 Cursor

##### 运行结果：


#### 3.7.3 Codex

##### 运行结果：


ps:因为要求只是创建了单一依赖库，所以运行storybook后，内容是空的，无组件

---

## 4. 核心能力与工作流

### 4.1 Create（从零生成）

从自然语言需求到完整可构建项目的 7 阶段流程：

```
INIT → SPECIFY → PLAN → TASKS → IMPLEMENT → SELF-CHECK → BUILD-VERIFY
```

| 阶段 | 命令 | 产出 |
|------|------|------|
| 1. INIT | speckit.create | 项目骨架 / 组件骨架 / 逻辑骨架 |
| 2. SPECIFY | speckit.specify | spec.md — 功能规格 + 验收标准 |
| 3. PLAN | speckit.plan | plan.md — 文件路径 + 样式映射 + 实现顺序 |
| 4. TASKS | speckit.tasks | tasks.md — 依赖拓扑排序的任务列表 |
| 5. IMPLEMENT | speckit.implement | 完整源码 + 通过的测试 |
| 6. SELF-CHECK | speckit.self-check | 五维审计报告（全 PASS） |
| 7. BUILD-VERIFY | 自动执行 | ZIP 产物 + nasl.extension.json 验证 |

**三种 init-context：**

| 场景 | 触发条件 | 行为 |
|------|---------|------|
| library-only | 用户仅要求初始化工程 | 创建项目骨架后短路结束 |
| library-and-asset | 当前不是 LCAP 项目 + 要求创建组件/逻辑 | 新建项目 + 全流程 |
| asset-append | 已在 LCAP 项目中，目标资产不存在 | 追加组件/逻辑 + 全流程 |

**两种资产类型：**

| 资产 | 门禁标准 |
|------|---------|
| component | `npm run test` + `npm run build` + `npm run test:e2e` + viewComponents 非空 + 五维审计 PASS |
| logic | `npm run test` + `npm run build` + 五维审计 PASS（无 e2e） |

### 4.2 Migrate（Vue2→Vue3 迁移）

基于等价性证明范式的 7 命令流程：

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

**五大核心公理：**

1. Vue2 源码 = 唯一行为真值（不可推断、不可臆测）
2. 测试 = 真值的形式化编码（测试定义目标，非验证手段）
3. GREEN = 等价性的构造性证明（测试全通过 ⟹ 行为等价）
4. 断路器 = 不可能性的早期识别（路径不通 → 停止 → 质疑）
5. 证据铁律 = 每个声明须可验证（终端退出码 ≠ "应该通过"）

支持三种资产类型：component / logic / shared-composable

### 4.3 Harness（归因回流）

**独立路由**，非 create 或 migrate 的收尾步骤。create / migrate 执行中踩坑后，用户可**事后**主动触发 harness 写入经验；下次两条业务线对称消费。

```
create 或 migrate 执行中遇到问题
        ↓
用户主动说「归因回流」（非流程自动触发）
        ↓
写入 LEARNINGS.md
        ↓
下次 create / migrate 的 plan → implement → check 自动只读引用
```

**LEARNINGS 消费对照**（写入仅 harness；读取自动发生）：

| 用途 | create | migrate | 作用 |
|------|--------|---------|------|
| **先验知识** | speckit.plan | migrate.plan | 纳入 plan 风险节 |
| **流程约束** | speckit.implement | migrate.green | 实现前内部比对 |
| **Checklist** | speckit.self-check | migrate.check | 额外审计项 |

create 与 migrate 流程/report 模板中**均不提示**归因回流，保持「零自动提示」原则。

### 4.4 流程规则与失败策略

**Create 规则**

- **严格顺序**：1→7 逐阶段执行，禁止跳过、乱序、合并
- **library-only 短路**：INIT 后若仅建库，不进入后续阶段
- **阶段 6 零信任**：SELF-CHECK 前必须重新读取所有文件，三门禁必须重新执行
- **失败重试当前阶段**：不回退到前一阶段

**Migrate 规则**

- **TDD 物理分离**：RED 未完成不能进 GREEN（结构性强制）
- **三门禁**：`npm run test` + `npm run build` + `npm run test:e2e` 全部 exit 0
- **用户审批门禁**：plan 阶段 ⛔ 等待用户确认
- **断路器**：同一错误模式连续 3 次 → 停止 → 质疑方案
- **行为等价矩阵**：贯穿 tasks→red→green→check，确保无行为遗漏
- **证据铁律**：每个 PASS/FAIL 声明必须有终端执行证据

**失败处理**

| 场景 | 策略 |
|------|------|
| 测试失败 | 分析 → 修复 → 重跑 |
| Build 失败 | 循环修复（最多 100 次） |
| 同类连续 3 次失败 | 断路器 → 根因分析 → 报告用户（非 harness 路由） |
| 测试意外 PASS（RED） | 断言太宽泛 → 重写 |

---

## 5. 路由分发与处理流程

### 5.1 全局路由与工作流编排

**create / migrate / harness 为三条并列路由**（按意图择一，非顺序流水线）。**LEARNINGS** 为横切经验库：harness 写入，create 与 migrate 在 plan / implement / check 阶段只读消费。

从用户输入到最终产出的完整处理机制：

```mermaid
flowchart TB
    %% ===== 入口 =====
    UserInput["用户自然语言输入"]
    Router["SKILL.md 路由分发器"]
    UserInput --> Router

    %% ===== 意图识别 =====
    Router --> IntentDetect{"意图识别"}
    IntentDetect -->|"生成/新建/创建/追加"| CreateFlow
    IntentDetect -->|"迁移/升级/Vue2→Vue3"| MigrateFlow
    IntentDetect -->|"归因回流/记录教训"| HarnessFlow

    %% ===== Create 流程 =====
    subgraph CreateFlow["Create 工作流"]
        direction TB
        C_INIT["① INIT<br>speckit.create"]
        C_INIT --> C_Context{"init-context?"}
        C_Context -->|"library-only"| C_Short["短路结束<br>仅建库"]
        C_Context -->|"library-and-asset<br>asset-append"| C_SPEC
        C_SPEC["② SPECIFY<br>speckit.specify<br>→ spec.md"]
        C_SPEC --> C_PLAN["③ PLAN<br>speckit.plan<br>→ plan.md"]
        C_PLAN --> C_TASKS["④ TASKS<br>speckit.tasks<br>→ tasks.md"]
        C_TASKS --> C_IMPL["⑤ IMPLEMENT<br>speckit.implement<br>逐 Task 执行 + 测试"]
        C_IMPL --> C_CHECK["⑥ SELF-CHECK<br>speckit.self-check<br>五维审计"]
        C_CHECK --> C_BUILD["⑦ BUILD-VERIFY<br>产物验证 + ZIP"]
    end

    %% ===== Migrate 流程 =====
    subgraph MigrateFlow["Migrate 工作流"]
        direction TB
        M_SCAN["① SCAN (库级·1次)<br>migrate.scan<br>全景扫描 + Vue3 工程创建<br>→ manifest.md"]
        M_SCAN --> M_LOOP

        subgraph M_LOOP["每资产循环"]
            direction TB
            M_SPEC["② SPEC<br>migrate.spec<br>Vue2 行为真值提取"]
            M_SPEC --> M_PLAN["③ PLAN<br>migrate.plan<br>转换策略 + ⛔用户审批"]
            M_PLAN --> M_TASKS["④ TASKS<br>migrate.tasks<br>TDD 编排 + 行为等价矩阵"]
            M_TASKS --> M_RED["⑤ RED<br>migrate.red<br>写测试 → 确认 FAIL"]
            M_RED --> M_GREEN["⑥ GREEN<br>migrate.green<br>写代码 → 收敛至 PASS"]
            M_GREEN --> M_CB{"断路器<br>同错误 3次?"}
            M_CB -->|"是"| M_STOP["⛔ 停止<br>等待用户决策"]
            M_CB -->|"否"| M_CHECK
            M_CHECK["⑦ CHECK<br>migrate.check<br>三门禁 + 等价审计 + 产物"]
        end
    end

    %% ===== Harness 流程 =====
    subgraph HarnessFlow["Harness 工作流"]
        direction TB
        H_REVIEW["回顾对话上下文"]
        H_REVIEW --> H_IDENTIFY["识别非平凡问题<br>修复≥2轮 / 方案调整 / 判断错误"]
        H_IDENTIFY --> H_DISTILL["精炼为一行经验<br>[场景关键词]: 情况 + 正确做法"]
        H_DISTILL --> H_DEDUP{"去重检查"}
        H_DEDUP -->|"已有等价"| H_SKIP["跳过，告知用户"]
        H_DEDUP -->|"新经验"| H_WRITE["写入 LEARNINGS.md"]
        H_WRITE --> H_CONSUME["后续 workflow 自动读取<br>plan(风险) / implement(约束) / check(审计)"]
    end

    %% ===== 共享资源 =====
    subgraph SharedRes["共享资源层"]
        direction LR
        Refs["references/<br>领域知识库"]
        Templates["templates/<br>输出模板"]
        Scripts["scripts/<br>脚手架脚本"]
        Learnings["LEARNINGS.md<br>经验库"]
        KB["knowledge-base.md<br>§section-id 索引"]
    end

    CreateFlow -.->|"读取"| SharedRes
    MigrateFlow -.->|"读取"| SharedRes
    HarnessFlow -.->|"写入"| Learnings
```

### 5.2 路由判定逻辑

```mermaid
flowchart LR
    Input["用户输入"] --> KW{"关键词匹配"}

    KW -->|"生成/新建/创建<br>初始化/追加"| AssetCheck{"目标资产<br>是否存在?"}
    AssetCheck -->|"不存在"| CREATE["→ Create"]
    AssetCheck -->|"存在"| REJECT["→ Create 前置报错<br>资产已存在"]

    KW -->|"迁移/升级<br>Vue2转Vue3"| MIGRATE["→ Migrate"]

    KW -->|"归因/回流<br>记录教训/总结"| HARNESS["→ Harness"]
```

### 5.3 Migrate 资产级 TDD 循环

```mermaid
flowchart LR
    subgraph TDD["TDD 循环（每资产）"]
        direction LR
        RED["RED<br>写测试<br>确认 FAIL"] --> GREEN["GREEN<br>写代码<br>收敛至 PASS"]
        GREEN --> GATE{"三门禁"}
        GATE -->|"test ✓<br>build ✓<br>e2e ✓"| AUDIT["等价审计<br>+ 产物验证"]
        GATE -->|"失败"| FIX["修复"] --> GREEN
    end

    SPEC["SPEC<br>行为真值"] --> PLAN["PLAN<br>⛔审批"] --> TASKS["TASKS<br>矩阵初始化"] --> TDD
    TDD --> REPORT["report.md<br>verified"]
```

### 5.4 五维审计流程

```mermaid
flowchart TD
    Start["SELF-CHECK / CHECK 开始<br>(零信任：重新读取所有文件)"] --> D1

    D1["维度1: API vs 测试覆盖<br>每个 Prop/Method/Event 有测试?"]
    D1 --> D2["维度2: 逻辑-样式冲突<br>JS 尺寸逻辑 vs CSS 约束"]
    D2 --> D3["维度3: 平台合规扫描<br>CSS 变量合法性 / NASL 类型合规"]
    D3 --> D4["维度4: E2E 断言深度<br>是否有浅层断言?"]
    D4 --> D5["维度5: 生命周期清理<br>Observer/Listener 在 onUnmounted 释放?"]

    D5 --> Result{"全部 PASS?"}
    Result -->|"是"| Done["审计通过"]
    Result -->|"否"| Fix["修复问题"] --> ReRun["重跑门禁"] --> Start
```

---

## 6. Skill 目录结构

```
packages/lcap-frontend-library/
├── SKILL.md                    # 顶层路由分发器（AI 入口）
├── LEARNINGS.md                # 经验库（归因回流写入，sync 时保留）
├── commands/                   # 13 个阶段命令定义
│   ├── speckit.create.md       # INIT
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
│   ├── migrate/flow.md         # migrate 流程定义
│   ├── migrate/knowledge-base.md  # 迁移领域知识（§section-id 索引）
│   └── harness/flow.md         # 归因回流机制
├── references/                 # 领域知识库
│   ├── lcap-extension-component/  # 组件开发全规范
│   ├── frontend-design/        # 前端设计与美学规范
│   └── nasl-logic-authoring/   # @NaslLogic 逻辑函数规范
├── templates/                  # 输出格式模板（11 个）
└── scripts/                    # 脚手架脚本
    ├── bash/                   # Shell 脚本（项目创建、组件骨架等）
    └── node/                   # Node 脚本（工程 setup）
```

---

## 7. 设计亮点

| 亮点 | 说明 |
|------|------|
| 纯 Markdown，零平台依赖 | Skill 完全由 Markdown 构成，不调用平台专有 API。Claude/Cursor/Codex 原生加载同一份文件，新平台接入仅需一行路径映射 |
| npm 分发 + semver | Skill 打包为 npm 包而非复制粘贴。语义化版本、分发一致性、`npx sync` 一键更新、CI 友好 |
| 模板驱动结构化输出 | 每阶段输入/输出格式被模板锁定，实现阶段间信息无损传递。AI 在框架内填充而非自由发挥，消除格式漂移和字段遗漏 |
| TDD 铁律 + 断路器 | 迁移流程强制 RED→GREEN 物理分离；同类错误连续 3 次即中止——识别错误模式而非简单计数 |
| 自增强反馈环 | `LEARNINGS.md` 横切自增强：harness 写入 → create / migrate 的 plan / implement / check 自动只读 → Skill 越用越准确（非 create→migrate→harness 顺序流程） |
| 命令-阶段隔离 | 每个命令文件声明前置知识 + 执行步骤 + 硬约束 + 产出定义，模拟多 Agent 协作——减少信息过载导致的幻觉 |
| 零信任验证 | SELF-CHECK/CHECK 阶段禁止基于记忆判断，必须重新读取文件并重新执行门禁，以"找问题"心态对抗性审计 |

---

## 8. FAQ

**安装后 AI 找不到 Skill？** — 确认 `.claude/skills/lcap-frontend-library/SKILL.md` 存在（或 `~/.claude/...` 全局路径）。文件存在但不识别则重启 AI 工具。

**多人协作版本不一致？** — 推荐项目级安装 + 将 `.lcap-skill.json` 提交版本控制。CI 中加 `npx lcap-frontend-library sync`。

**sync 会覆盖自定义内容吗？** — 会替换除 `LEARNINGS.md` 以外的所有文件。团队约定写入 `LEARNINGS.md` 即可保留。

**init 和 sync 的区别？** — `init` 首次部署（写 marker、防重复），`sync` 更新内容（保留 LEARNINGS、刷新版本）。

**支持 React 吗？** — 当前仅 Vue3。Skill 深度绑定 LCAP 平台规范，不适用于通用前端开发。
