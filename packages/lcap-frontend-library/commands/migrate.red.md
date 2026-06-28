---
description: Phase RED——将 spec.md 中的 Vue2 行为精确编码为 Vitest 单测 + Playwright E2E 测试，确认测试全部 FAIL，证明测试有意义且目标已定义。
---

## 用户输入

```text
$ARGUMENTS
```

用户输入为资产名称（如 `cw_audio_view`）。若为空，展示 `specs/manifest.md` 中所有 tasks-ready 状态的资产供选择。

## 必要知识（子集 Read）

- **§process-e2e** — storyId、选择器、pageerror 规则（component E2E）
- **`references/lcap-extension-component/workflow-guardrails.md`** — 测试分层

位于 `workflows/migrate/knowledge-base.md`（§process-e2e）。

## 核心纪律

> **本阶段的唯一目标：将 Vue2 行为翻译为测试代码。**
> 测试 = 行为的形式化编码 = 迁移的完成标准定义。
> 测试 FAIL = 行为尚未实现（这是预期结果）。

## 禁止条款

- ❌ 写任何生产代码（哪怕一行 api.ts、一行 index.vue）
- ❌ 跳过 spec.md 中记录的行为不写测试
- ❌ 写"容易通过"的弱断言（如 `expect(wrapper.exists()).toBe(true)`）
- ❌ 为了"好实现"而降低测试要求
- ❌ 在测试中写死实现细节（测试应验证行为，不锁定实现方式）
- ❌ 对 logic / shared-composable 资产编写 E2E 测试

---

## 工作流程

### 步骤 0：读取资产类型

1. 从 `specs/manifest.md` 读取当前资产的「类型」列
2. 打开本文「资产类型分支」，**仅**执行该分支步骤
3. 禁止执行其他类型步骤（例：logic 禁止 E2E / ideusage / §alignment-checklist）

### 0. 前置确认

1. 从 `specs/manifest.md` 确认资产状态为 `📋 tasks-ready`
2. 读取 `specs/<NN>-<资产名>/spec.md`（Vue2 行为真值）
3. 读取 `specs/<NN>-<资产名>/plan.md`（文件路径表 + 测试层标注）
4. 读取 `specs/<NN>-<资产名>/tasks.md`（Phase RED 任务组 + 行为等价矩阵）
5. 更新 `specs/manifest.md`：状态 → `🔴 red-in-progress`
6. 从 manifest 读取资产「类型」，决定测试路径与是否编写 E2E

### 测试路径（按资产类型）

| 类型 | Vitest 路径 | E2E |
|------|-------------|-----|
| component | `src/components/<name>/__tests__/index.spec.ts` + `e2e/<name>.spec.ts` | 必需 |
| logic | `src/logics/__tests__/<name>.spec.ts` | **禁止** |
| shared-composable | plan 指定的 `src/composables/__tests__/...` | **禁止** |

logic RED 优先级：P1 参数 nasl.* → P2 返回值边界 → P3 泛型/rest → P4 依赖 mock。

### 1. 检查测试依赖

```bash
npm list @vue/test-utils jsdom
```
若未安装：`npm install -D @vue/test-utils jsdom`

### 2. 编写 Vitest 单元/交互测试

按 tasks.md Phase RED 任务组的顺序编写。

**职责分层**（workflow-guardrails 第 8 条，严格遵守）：

| Vitest 允许 | Vitest 禁止 |
|-------------|-------------|
| DOM 结构（节点存在/class/attribute/data-testid） | `getComputedStyle` 取值 |
| Props 响应式（含动态 `element.style.xxx` 验证） | Canvas/SVG 渲染输出断言 |
| 事件 emit（参数正确性、触发条件） | 元素尺寸/位置断言 |
| 纯逻辑（composable 返回值） | 任何需要真实浏览器渲染的断言 |
| Slot 渲染（作用域变量传递） | |
| $attrs 透传 | |

**测试编写规则**：
- 每个 describe/it 名称可追溯到 spec.md 中的具体条目
- 按 tasks.md 中矩阵行号注释溯源：`// 矩阵 #3: Events.onPlay`
- 断言必须严格到能区分"正确实现"与"错误实现"

**测试文件路径**：plan.md 中规划的 `src/components/<name>/__tests__/index.spec.ts`

### 3. 编写 E2E 测试

**storyId 确认**（→ §process-e2e）：
1. stories 文件 `export default { title: '...' }` 使用纯 kebab-case
2. storyId = `<title-kebab>--<export-name-kebab>`
3. E2E 一律用 `/iframe.html?id=<storyId>&viewMode=story` 访问

**E2E 必须包含的监听**：
```typescript
const errors: string[] = [];
page.on('pageerror', (err) => errors.push(err.message));
page.on('console', (msg) => {
  if (msg.type() === 'error' && !msg.text().includes('404') && !msg.text().includes('net::ERR')) {
    errors.push(msg.text());
  }
});
// ... 访问 story 页面 + 功能验证 ...
expect(errors).toEqual([]);
```

**E2E 编写规则**：
- 每个 test 必须有明确 `expect()` 断言
- 选择器策略按 §process-e2e 优先级
- E2E 测试文件：plan.md 中规划的 `e2e/<name>.spec.ts`

### 4. 运行测试确认 RED 状态

```bash
npm run test
```

**预期结果**：测试失败（exit ≠ 0），因为生产代码还未写。

**异常处理**：
- 若测试意外全部通过 → 断言太宽泛，必须加强断言
- 若测试报"模块未找到" → 正常（组件文件不存在），记录为 RED 状态
- 若测试报语法错误 → 修复测试代码本身的语法问题

### 5. 填充行为等价矩阵

更新 `specs/<NN>-<资产名>/tasks.md` 中的行为等价矩阵：
- "RED 测试编码"列填充测试文件路径 + 行号
- 确认每行都有对应测试（无空行）

### 6. 标记完成

- tasks.md Phase RED 任务组全部标记 [x]
- 更新 `specs/manifest.md`：状态 → `🔴 red-done`

### 7. 报告

输出：
- Vitest 测试用例数
- E2E 测试用例数
- 行为等价矩阵覆盖率（已编码/总数）
- `npm run test` 输出摘要（多少个测试 FAIL）
- 下一步指引：`/migrate.green <资产名>` 开始实现代码

---

## 关键规则

- **RED 阶段不写生产代码**：这是 TDD 的数学保证基础——测试先于代码存在
- **测试必须可追溯**：每个测试用例 → tasks.md 矩阵行 → spec.md 行为条目
- **测试 FAIL 是成功**：RED 的成功标准是"测试存在且 FAIL"
- **矩阵无空行**：spec.md 中每个有调用点的行为必须有对应测试
- **职责分层严格执行**：Vitest 禁止做 E2E 的事（样式/尺寸），E2E 禁止做 Vitest 的事（逻辑断言）
- 必须使用中文进行状态更新与报告
