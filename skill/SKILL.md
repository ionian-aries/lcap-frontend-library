---
name: lcap-frontend-library
description: LCAP 前端扩展组件库全生命周期工具。create/evolve：7 阶段 speckit 驱动；migrate：Vue2→Vue3 七命令流程；harness：LEARNINGS 归因回流。
---

# lcap-frontend-library

LCAP 前端扩展组件库全生命周期工具，覆盖「create → evolve → migrate → harness」闭环。

---

## 路由分发

识别用户意图后，**读取对应流程文件并严格按其中步骤执行**，不可跳过或自行编排。

---

### create

**路由** → `workflows/create/flow.md`

**触发场景**：
- 新建、创建、生成、添加（资产尚不存在）
- 初始化工程、新建库/组件/逻辑
- 用户想在已有项目中**追加**一个新组件/逻辑（目标资产目录尚不存在）
- 用户要求生成一个 Vue3 前端扩展组件（LCAP Extension Component）
- 用户描述了一个组件需求，期望产出完整可构建的扩展依赖库项目
- 用户说"生成扩展"、"生成组件库"、"新建组件"、"再加一个组件"

**能力摘要**：7 阶段 init→spec→plan→tasks→implement→check→build-verify，speckit.* 命令驱动，产出完整可构建项目（含单测 + E2E + 五维审计 + 构建产物验证）。

---

### evolve

**路由** → `workflows/evolve/flow.md`

**触发场景**：
- 更新、修改、增强（**目标资产已存在**）
- 用户想修改已有组件/逻辑（增加功能 / 修改行为）
- 用户说"给 XX 组件增加 XX 功能"、"优化 XX 逻辑"

**能力摘要**：同上 7 阶段 init→spec→plan→tasks→implement→check→build-verify，speckit.* 文内 evolve 分支，在已有资产基础上迭代增强。

---

### migrate

**路由** → `workflows/migrate/flow.md`

**触发场景**：
- 迁移、Vue2 转 Vue3、升级
- 用户要求将 Vue2 依赖库迁移到 Vue3
- 用户说"把这个库从 Vue2 转成 Vue3"、"迁移组件库"、"升级到 Vue3"

**能力摘要**：scan→spec→plan→tasks→red→green→check，migrate.* 命令驱动；支持 component / logic / shared-composable 三资产类型；check 含等价审计 + 产物验证 + 库级收尾（§E）；Superpowers 哲学（Vue2=真值、RED/GREEN 分离、行为等价矩阵、断路器）。

---

### harness

**路由** → `workflows/harness/flow.md`

**触发场景**：
- 归因回流、记录教训、总结经验
- 用户说"归因回流"、"记录教训"、"总结经验"、"回流"

**能力摘要**：回顾对话上下文 → 识别非平凡问题 → 精炼为一行经验 → 写入 LEARNINGS.md → 下次 create / evolve / migrate 执行时自动读取，作为先验知识（plan）、checklist（self-check/check）、流程约束（implement/green），实现 skill 自增强。不自动触发写入。

---

## 共享资源

下游流程文件中引用的共享资源均位于本 skill 目录内：

| 类型 | 路径 | 用途 |
|------|------|------|
| 命令 | `commands/speckit.*.md` | create + evolve 各阶段的详细执行指令 |
| 命令 | `commands/migrate.*.md` | migrate 流程各阶段的详细执行指令 |
| 知识库 | `references/lcap-extension-component/` | 视图组件规范（api.ts、ide、block、platform 等） |
| 知识库 | `references/frontend-design/SKILL.md` | 前端设计与观感规范 |
| 知识库 | `references/nasl-logic-authoring/SKILL.md` | 逻辑函数（@NaslLogic）规范 |
| 知识库 | `workflows/migrate/knowledge-base.md` | 迁移领域知识（§section-id 索引） |
| 脚本 | `scripts/bash/`、`scripts/node/` | 脚手架创建、工程初始化、Storybook 检测 |
| 模板 | `templates/` | spec / plan / tasks / self-check / migration 各阶段模板 |
| 经验库 | `LEARNINGS.md` | 用户主动 harness 写入；create/evolve/migrate 下次执行时只读引用（先验 + checklist + 流程约束） |
