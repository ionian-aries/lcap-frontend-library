---
description: 从 Vue2 源码中完整提取单个资产的行为真值——Props/Events/Methods/Slots/响应式/生命周期/Mixin调用点/第三方集成/Stories，产出纯事实文档，禁止推断与转换建议。
---

## 用户输入

```text
$ARGUMENTS
```

用户输入为资产名称（如 `cw_audio_view`）。若为空，展示 `specs/manifest.md` 中所有 pending 状态的资产供选择。

## 必要知识（必须在执行前 Read，不可跳过）

1. **`workflows/migrate/knowledge-base.md` 全文** — 仅用于提取 Vue2 行为真值与 stories 溯源
2. **logic 资产额外**：`references/nasl-logic-authoring/SKILL.md` — 识别 @NaslLogic 元数据

## 核心纪律

> **只记录、不判断。"它现在做什么" ≠ "它应该怎么转"。**

> 本命令的认知模式是"观察者"——完整、精确、客观地记录 Vue2 源码的行为事实。
> 任何转换方案、质量评价、优化建议都属于 migrate.plan 的职责。

## 禁止条款

- ❌ 按 KB 编写 Vue3 转换方案、替换代码或 pitfalls 应对
- ❌ 评价 Vue2 代码质量
- ❌ 推断源码未写出的行为
- ❌ 判断某个行为"不重要可以不迁移"
- ❌ 遗漏 Mixin 方法（必须全量列出再标注是否有调用点）
- ❌ 跳过 stories 真值提取
- ✅ component：仅使用 KB 中 Instructions、Stories 溯源（§stories-truth）、Mixin 清单、第三方集成相关节
- ✅ logic：仅提取 @NaslLogic 元数据、参数/rest/泛型、返回值与边界行为（参照 nasl-logic-authoring）
- ✅ shared-composable：仅提取 Mixin 导出方法、副作用注册点、各组件调用契约

> 全文 Read KB 后，按 KB §asset-applicability 跳过不适用章节（logic 跳过 §stories-truth 等）。

---

## 工作流程

### 步骤 0：读取资产类型

1. 从 `specs/manifest.md` 读取当前资产的「类型」列
2. 打开本文「资产类型分支」，**仅**执行该分支步骤
3. 禁止执行其他类型步骤（例：logic 禁止 E2E / ideusage / §alignment-checklist）

### 1. 确认资产

- 从 `specs/manifest.md` 确认资产存在且状态为 `⏳ pending`
- 读取 manifest 该资产 `depends_on` 列；若非空，逐项检查依赖资产状态：
  - 全部为 `✅ verified` → 继续
  - 存在 `🚫 blocked` → 使用 AskUserQuestion 确认是否跳过阻塞依赖
  - 存在未 verified 且非 blocked → **报错终止**，提示先迁移依赖资产
- 读取 manifest「类型」列，后续 spec 结构按类型分支
- 若未指定资产名：列出所有 pending 资产，使用 **AskUserQuestion** 让用户选择
- 确定 Vue2 源码中该资产的完整路径

### 2. 完整读取 Vue2 源码

读取该资产在 Vue2 库中的**全部**源文件：

**组件资产**：
- `index.vue`（template + script + style 全部内容）
- `api.ts` / `api.yaml`（接口定义）
- `stories/block.stories.js`（或 .tsx/.jsx）
- `stories/example.stories.*`（若存在）
- 所有引用的 Mixin 文件（完整内容）
- 关联的 CSS/SCSS/Less 文件
- `index.ts`（桶文件导出）
- `install.ts` / `plugin.ts`（全局注册，若存在）

**逻辑资产**：
- 逻辑函数文件（含 JSDoc 元数据）
- 关联的类型定义文件
- 依赖的工具函数

### 3. 系统性提取行为规格

从源码中提取以下维度，写入 spec.md（**必须按 `templates/migration-spec-template.md` 格式输出**）：

**组件规格**：

| 维度 | 提取内容 |
|------|----------|
| Props | 名称、类型（nasl.*）、默认值（以 api.yaml 为准）、是否双向绑定、验证规则 |
| Events | 事件名（on+PascalCase）、参数签名（单一 event 对象）、触发条件 |
| Methods | 方法名、参数、返回值、副作用描述 |
| Slots | 插槽名、作用域变量（Current<T> 模式）、用途 |
| 响应式状态 | data/computed 关键状态及其依赖关系链 |
| 生命周期 | mounted/destroyed/watch 中的初始化与清理逻辑 |
| Mixin 调用点 | 每个 Mixin 的每个方法在本组件中的实际调用位置 |
| 第三方集成 | 库名、版本、初始化方式、配置项、销毁方式 |
| 全局注册 | install 中注册的组件名与对应导出 |

**逻辑规格**（参照 nasl-logic-authoring）：
- 函数名 / JSDoc 元数据（@NaslLogic @title @description）
- 参数列表（名称、类型 nasl.*、是否 rest）
- 返回值类型
- 泛型与 @typeParam
- 依赖的工具函数

**shared-composable 规格**：

| 维度 | 提取内容 |
|------|----------|
| Exported 方法 | 方法名、参数、返回值、副作用 |
| 调用点 | 哪些组件在何处调用（引用 manifest） |
| 副作用 | listener / observer / timer 注册与预期 teardown |
| 纯函数 | 无副作用的方法清单 |

### 4. 记录 Stories 真值（→ §stories-truth）

**完整记录**（非摘要）block.stories 和 example.stories 的源码内容：
- 每个 export 的 name、render/template
- 使用的 Vue2 平台标签（u-button 等，原样记录，不做替换建议）
- 变量、事件绑定（原样记录）

### 5. 输出 spec.md

写入 `specs/<NN>-<资产名>/spec.md`（若目录不存在则创建）。

### 6. 更新状态

更新 `specs/manifest.md`：该资产状态 `⏳ pending` → `🔍 spec-done`

### 7. 报告

输出：
- 资产名称与类型
- spec.md 路径
- 行为维度统计（N props / M events / K methods / ...）
- 复杂度初判（高/中/低，基于 Mixin 数 + 第三方库 + Props 数量）
- 下一步指引：`/migrate.plan <资产名>` 制定转换策略

## 关键规则

- Vue2 源码是行为的唯一真值——本命令只做"翻译"（代码→结构化文档），不做"创作"
- Mixin 全量方法必须列出，即使看起来"不会用到"——判断调用点是客观事实，不是主观猜测
- Prop 默认值以 api.yaml 为准（api.yaml 是 LCAP 平台的权威来源）
- Stories 原样记录，包括 Vue2 特有标签——替换决策属于 plan 阶段
- spec.md 中允许标注"注意事项"（如边界条件、已知 hack），但不允许写解决方案
- 必须使用中文输出
