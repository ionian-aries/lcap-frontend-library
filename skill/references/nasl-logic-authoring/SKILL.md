---
name: nasl-logic-authoring
description: >-
  Authors dependency-library logic for LCAP/NASL using @nasl/types, JSDoc
  @NaslLogic metadata, generics, rest parameters, and higher-order function
  signatures; entry at logics/index.ts. Use when writing or refactoring
  NaslLogic, logics/index.ts, nasl.collection types, dependency library TS, or
  platform-exposed functions.
---

# NASL 依赖库逻辑编写规范

## When to apply

编写或改造 **依赖库逻辑**、需接入平台的 **`@NaslLogic`** 函数、使用 **`nasl.*` 类型**、**可变参数 / 泛型 / 函数类型入参** 时遵循本文。

## 代码位置

- **逻辑目录入口**：`logics/index.ts`（在此集中导出需接入平台的逻辑，或 `export * from './xxx'` 聚合子模块）。
- 具体实现可拆到 `logics/` 下其他文件，但**对外暴露给平台的导出**应与 `logics/index.ts` 的约定一致（以项目规范为准）。

## 环境要求（可变参数、泛型、高阶函数相关能力）

- IDE **≥ 3.8**
- Node **≥ 18**
- lcap **> 0.4.x**

## Instructions（Agent 必须遵守）

1. **路径**：新增或调整对外逻辑时，以 **`logics/index.ts`** 为入口，与仓库既有 `logics/` 结构保持一致。
2. 文件顶部 **`import '@nasl/types';`**，参数与返回值用 **`nasl` 命名空间类型** 声明，勿随意用原生 `any` 替代平台语义类型。
3. 每个需接入平台的导出函数使用 **`/** @NaslLogic ... */`** JSDoc；其余注解用于 IDE/文档展示，与平台绑定一致。
4. **可变参数**：仅允许**一个** rest，且**必须在参数列表最后**；语义上对应列表，类型多用 `nasl.collection.List<...>`。
5. **泛型**：`@typeParam` 与 TS 泛型一致；可与可变参数、函数类型参数组合。
6. **高阶函数**：回调/映射函数类型写在参数或返回值上，并在 `@param` / `@returns` 中说明含义。

---

## JSDoc：`@NaslLogic` 与常用标签

| 标签 | 作用 |
|------|------|
| `@NaslLogic` | 声明该函数需接入平台（必填） |
| `@type` | 绑定端，如 `pc` / `h5` / `both` |
| `@title` | 逻辑标题（展示用） |
| `@description` / `@desc` | 逻辑描述；**优先使用 `@description`**，与历史文档 `@desc` 等价时统一一种即可 |
| `@typeParam` | 泛型形参说明 |
| `@param` | 参数说明；**写了参数名则按名称与形参匹配**，否则按**参数顺序（index）**匹配 |
| `@returns` | 返回值说明 |

---

## 基础示例

### 泛型：过滤列表中的空值

```typescript
import '@nasl/types';

/**
 * @NaslLogic
 * @title 过滤列表
 * @description 过滤列表中的 null / 假值
 * @typeParam T 元素类型
 * @param list 列表
 * @returns 过滤后的列表
 */
export function filterNull<T>(list: nasl.collection.List<T>): nasl.collection.List<T> {
  return list.filter((n) => !!n);
}
```

### 异步：并发执行若干任务

```typescript
import '@nasl/types';

/**
 * @NaslLogic
 * @title 并发执行异步任务
 * @description 按并发上限分批执行无参任务函数，收集结果
 * @param count 最大并发数
 * @param taskList 任务函数列表
 * @returns 各任务返回值按完成批次展开后的列表
 */
export async function asyncExecuteTask(
  count: nasl.core.Integer,
  taskList: nasl.collection.List<() => nasl.core.Any>
): Promise<nasl.collection.List<nasl.core.Any>> {
  const asyncTaskCount = count || 5;
  let waitExecuteTasks = [...taskList];
  const results: nasl.collection.List<nasl.core.Any> = [];

  while (waitExecuteTasks.length > 0) {
    const executeTasks =
      waitExecuteTasks.length > asyncTaskCount
        ? waitExecuteTasks.slice(0, asyncTaskCount)
        : waitExecuteTasks;

    const batch = await Promise.all(executeTasks.map((fn) => Promise.resolve(fn())));
    results.push(...batch);
    waitExecuteTasks = waitExecuteTasks.slice(executeTasks.length);
  }

  return results;
}
```

> 若平台侧需「可变参数」形式传入多个任务函数，可将 `taskList` 改为 rest（见下节），并与 IDE 的「添加可变参数」配合使用。

---

## 可变参数（rest）

- **本质**：在 NASL/TS 侧按**列表**处理；IDE 中可通过 **「添加可变参数」** 逐个追加实参。
- **规则**：
  - 可变参数**只能出现一次**；
  - 必须位于**最后一个**形参；
  - 可与泛型、高阶函数类型组合。

**示例：字符串拼接**

```typescript
import '@nasl/types';

/**
 * @NaslLogic
 * @title 字符串拼接
 * @description 可变参数示例：拼接多个字符串
 * @param str 参与拼接的字符串（可变）
 * @returns 拼接结果
 */
export function concatenateStrings(
  ...args: nasl.collection.List<nasl.core.String>
): nasl.core.String {
  return args.join('');
}
```

**反例（不合法）**：两个 rest 或 rest 不在最后。

```typescript
// 不合法：两个可变参数
export function bad(
  ...a: nasl.collection.List<nasl.core.String>,
  ...b: nasl.collection.List<nasl.core.Integer>
): nasl.core.String {
  return '';
}
```

---

## 泛型

- 入参、返回值可使用同一泛型形参，便于在 IDE 中选择具体数据结构（如 `List` 元素类型）。
- 与 **可变参数**、**函数类型** 可组合使用；为每个泛型写清 `@typeParam`。

（示例见上文 `filterNull<T>`。）

---

## 高阶函数（函数类型入参 / 返回值）

- 将 **回调、映射、谓词** 等声明为函数类型参数（或返回函数），与普通 `@param` 一样写说明，便于平台生成连线与文档。
- 可与泛型、可变参数组合；注意 rest 仍须在最后。

**示例：列表映射**

```typescript
import '@nasl/types';

/**
 * @NaslLogic
 * @title 列表映射
 * @description 对列表中每个元素应用映射函数
 * @typeParam T 源元素类型
 * @typeParam U 目标元素类型
 * @param list 源列表
 * @param mapper 将 T 转为 U 的函数
 * @returns 新列表
 */
export function mapList<T, U>(
  list: nasl.collection.List<T>,
  mapper: (item: T) => U
): nasl.collection.List<U> {
  return list.map(mapper);
}
```

---

## 自检清单

- [ ] 对外逻辑已从 **`logics/index.ts`**（或经其 re-export）暴露
- [ ] 已 `import '@nasl/types'`
- [ ] 公开给平台的函数带 `@NaslLogic` 及 `@title`、参数/返回值说明
- [ ] 类型以 `nasl.*` 为主，与平台数据结构一致
- [ ] 使用可变参数时：仅一处 rest，且在最后
- [ ] 泛型已用 `@typeParam` 说明
- [ ] 函数类型参数在 `@param` 中描述清用途
