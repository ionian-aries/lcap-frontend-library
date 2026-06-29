# create：从无到有（LCAP 扩展依赖库）

---

## 输入

用户的**自然语言需求描述**（`requirement`），例如：
> 新建一个 LCAP 扩展依赖库
> 生成一个支持自定义尺寸、颜色、容错等级的二维码组件
> 新建一个日期格式化逻辑函数

Agent 从用户话术解析（详见 `commands/speckit.create.md`）：

| 字段 | 默认 | 说明 |
|------|------|------|
| `targetDir` | 用户指定或当前目录 | 建库放置目录，**不含库名** |
| `template` | `vue3` | `vue2` 可覆盖；**react 建库暂不支持** |
| `libraryDir` | INIT stdout | 后续阶段工程根 |

## 输出

输出随**资产类型**而异：

| 资产类型 | 交付标准 |
|----------|----------|
| **component** | 完整门禁：`npm run test`、`npm run build`、`npm run test:e2e` 均通过；`nasl.extension.json` 存在且 `frontends[0].viewComponents` 非空；五维自检报告全部 PASS |
| **logic** | `npm run test`、`npm run build` 均通过；五维自检报告全部 PASS（**无** e2e；**不**要求 viewComponents） |
| **library-only** | 依赖库工程已创建，依赖已安装，`npm run dev` 可正常启动（**不**进入 specify 及后续 speckit 阶段） |

---

## 资产类型

| 资产 | 含义 | 检测规则 |
|------|------|----------|
| `library` | 仅建依赖库，不立即创建组件/逻辑 | 用户仅要求初始化工程 |
| `component` | 新建扩展组件 | 目标 `src/components/<name>/` 尚不存在 |
| `logic` | 新建 NASL 逻辑函数 | 目标 `src/logics/` 下 `@NaslLogic` 函数尚未导出 |

检测逻辑在阶段 1（INIT）中执行，详见 `commands/speckit.create.md`。

---

## init-context

阶段 1 完成后，`speckit.create` 输出 `init-context`，供后续阶段读取：

| init-context | 触发条件 | 含义 |
|--------------|----------|------|
| **library-only** | 资产类型 = `library` | 只建库 + setup，INIT 后短路结束 |
| **library-and-asset** | cwd 不是 LCAP 扩展项目，且资产类型为 component/logic | 新库 + 首个 component/logic 骨架 |
| **asset-append** | 已在 LCAP 项目中，目标 component/logic 尚不存在 | 已有库 + 新 component/logic 骨架 |

---

## 执行规则

- **严格顺序**：按 1→7 顺序执行，禁止跳过、乱序、合并阶段
- **阶段 1 完成后**：从 init 报告读取 **`libraryDir`（绝对路径）**；后续 specify→build-verify 的工作目录均为该路径。脚本调用使用 `--library-dir "$libraryDir"` 或 `npm install --prefix "$libraryDir"`，**禁止**假设 Agent 已 `cd`。
- **library-only 短路**：INIT 后若 `init-context=library-only`，报告 dev 可启后**立即结束**，不得进入阶段 2
- **阶段 6 执行前**：遵循零信任验证协议——必须重新读取所有文件（禁止基于实现记忆判断），test/build（及 component 的 test:e2e）必须在本阶段重新执行
- **失败处理**：修复后重试当前阶段，不回退到前一阶段
- **不可恢复错误**：记录错误信息，报告给用户，终止流程
- **每次变更独立 spec 目录**：无论 `library-and-asset` 还是 `asset-append`，每次操作都在 `specs/` 下创建独立编号目录

---

## LEARNINGS 消费（只读）

create **不写入** `LEARNINGS.md`。以下阶段执行对应命令时，若经验库存在须只读引用（详见 `LEARNINGS.md` 与 `workflows/harness/flow.md`）：

| 阶段 | 命令 | 用途 |
|------|------|------|
| 3 PLAN | `speckit.plan` | 先验知识 → plan「风险与注意事项」 |
| 5 IMPLEMENT | `speckit.implement` | 流程约束 → 实现前内部比对 |
| 6 SELF-CHECK | `speckit.self-check` | Checklist → 额外审计项 |

**写入**：仅用户事后主动触发 **harness**（「归因回流」等）。create 执行中**不提示**归因、**不询问**是否写入 LEARNINGS。

---

## 阶段 1：INIT

执行 `commands/speckit.create.md`（传入 `requirement`，`paradigm=create`）

**成功标准**（按 init-context）：
- **library-only**：新项目目录已创建（含 `package.json`、`src/`、`node_modules/`），`npm run dev` 可启动
- **library-and-asset**：新项目目录已创建，依赖已安装，首个 component/logic 骨架已生成；component 时 Playwright 基础设施已就绪
- **asset-append**：基础设施完备（component 时含 `playwright.config.ts`、`e2e/`、`test:e2e` 脚本），新 component/logic 骨架已生成

**library-only 短路**：若 `init-context=library-only` → 向用户报告「依赖库已就绪，`npm run dev` 可启动」→ **流程结束**（不进入阶段 2）

---

## 阶段 2：SPECIFY

前置：已在工程目录内，且 `init-context` 不为 `library-only`。执行 `commands/speckit.specify.md`（传入 `requirement`，`paradigm=create`）

**成功标准**：
- `specs/NN-<name>/spec.md` 文件已创建
- 包含完整的 Feature 列表（每个 Feature 含验收标准 checkbox）
- component：复杂组件（展示类/容器类）包含「视觉与交互契约」章节
- logic：使用 `logic-template.md` 结构，含函数签名、@NaslLogic 元数据、验收标准

---

## 阶段 3：PLAN

前置：spec.md 已存在。执行 `commands/speckit.plan.md`（`paradigm=create`）

**成功标准**：
- `specs/NN-<name>/plan.md` 文件已创建
- 包含「文件路径与模块化」表格（每个产出文件有确定性相对路径）
- component：包含「样式变量映射表」（组件变量 → 平台主题变量）
- 包含三大计划契约（功能内聚 / 逻辑抽取 / 路径锁定）
- 包含实现顺序表

---

## 阶段 4：TASKS

前置：plan.md 已存在。执行 `commands/speckit.tasks.md`（`paradigm=create`）

**成功标准**：
- `specs/NN-<name>/tasks.md` 文件已创建
- 每条任务包含：标题、描述、依赖关系、输出路径（必填）、验收标准
- 所有输出路径与 `plan.md` 的文件表逐行对齐
- 任务按依赖拓扑排序

---

## 阶段 5：IMPLEMENT

前置：tasks.md 已存在。执行 `commands/speckit.implement.md`（`paradigm=create`）

**执行逻辑**：
1. 按依赖顺序逐个执行 Task
2. 每个 Task：写代码 → 验收检查 → 运行 `npm run test` → 标记完成
3. 全部 Task 完成后：
   - **component**：运行 `npm run build` + `npm run test:e2e`
   - **logic**：运行 `npm run build`（跳过 stories/ideusage/e2e 相关任务）
4. 失败时自动修复代码 → 重新运行 → 直到通过
5. **全量运行测试**确保新增不引入回归

**成功标准**：
- `tasks.md` 中所有 Task 标记为 `[X]`
- **component**：`npm run test`、`npm run build`、`npm run test:e2e` 退出码均为 0
- **logic**：`npm run test`、`npm run build` 退出码均为 0

---

## 阶段 6：SELF-CHECK

前置：implement 完成。执行 `commands/speckit.self-check.md`（`paradigm=create`）

**五个审计维度**：
1. **API vs 测试覆盖** — component：api.ts 中每个 Prop/Method/Event 是否都有测试；logic：@NaslLogic 函数签名与测试覆盖
2. **逻辑-样式冲突** — component：JS 尺寸逻辑与 CSS 约束是否矛盾；logic：N/A 或跳过
3. **平台合规扫描** — 硬编码颜色/间距、CSS 变量合法性；logic：nasl 类型系统合规
4. **E2E 断言深度** — component：是否有浅层断言（仅 `toBeVisible`）；logic：跳过
5. **生命周期清理** — component：Observer/Listener/实例是否在 `onUnmounted` 中释放；logic：N/A 或跳过

**成功标准**：
- `self-check-report.md` 已生成，适用维度结论均为 PASS
- 所有发现的问题已修复并重新验证
- **component**：`npm run test`、`npm run build`、`npm run test:e2e` 最终退出码均为 0
- **logic**：`npm run test`、`npm run build` 最终退出码均为 0

---

## 阶段 7：BUILD-VERIFY

前置：self-check 通过。按资产类型执行验证。

### 按资产类型

| 资产类型 | 验证内容 |
|----------|----------|
| **component** | 见下方「component 验证清单」+ `npm run test` + `npm run build` + `npm run test:e2e` |
| **logic** | `npm run test` + `npm run build`（**跳过** viewComponents 检查与 e2e） |
| **library-only** | N/A（已在阶段 1 短路结束） |

### component 验证清单

前置：self-check 通过。执行 `npm run build`，然后逐项验证产物完整性。

1. `package.json` 中 `name` 和 `version` 字段存在且非空
2. `nasl.extension.json` 文件存在
3. `{packageName}@{version}.zip` 文件存在（packageName 中 `@` 去掉、`/` 替换为 `-`）
4. `nasl.extension.json` 中 `frontends[0].viewComponents` 数组非空

**失败处理**：
```
循环（最多 100 次）:
  1. npm run build
  2. 逐项检查上述验证清单
  若全部通过 → 结束
  若失败 → 将错误信息反馈给 Agent 修复代码 → 重新循环
```

**成功标准**：
- **component**：验证清单 4 项全部通过，产物 ZIP 可用于平台注册；输出最终交付报告
- **logic**：`npm run test`、`npm run build` 退出码均为 0；输出最终交付报告

---

## 核心约束

- 所有文件路径使用相对于项目根目录的相对路径
- 严格遵循 NASL 类型系统：仅允许 `nasl.core.*`、`nasl.collection.*`，禁止自定义 class
- 组件必须使用 CSS 变量实现主题适配，禁止硬编码颜色/间距
- 图标必须 SVG，禁止位图/base64/emoji
- 测试零容忍：禁止删除/跳过失败用例，Timeout 按逻辑 Bug 排查修复
