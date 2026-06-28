# [库名] 迁移清单

> 资产级状态追踪。每个命令执行时自动更新对应行。
> 详细报告 → 各资产 `specs/<NN>-<资产名>/report.md`。

**源码库**：[Vue2 源码路径]
**目标工程**：[Vue3 工程路径]
**最后更新**：[DATE]

---

## 迁移进度

总资产: N | ✅ 完成: X | 🔨 进行中: Y | ⏳ 待开始: Z | 🚫 阻塞: W
进度: [████████░░] X/N (XX%)

---

## 库级状态

| 字段 | 值 |
|------|-----|
| library_status | ⏳ in-progress |
| library_verified_at | — |
| 末次库级三门禁 | — |

---

## 资产状态表

| # | 资产名 | 类型 | 复杂度 | 推荐序号 | depends_on | 状态 | Stories 来源 | Mixin 依赖 |
|:--|:---|:---|:---|:---|:---|:---|:---|:---|
| 01 | [资产名] | component / logic / shared-composable | HIGH/MED/LOW | 1 | — | ⏳ pending | block.stories.js | [列表] |

---

## 状态流转

| 状态 | 含义 | 由哪个命令设置 |
|:---|:---|:---|
| ⏳ pending | 已识别，未开始 | migrate.scan |
| 🔍 spec-done | 行为真值已提取 | migrate.spec |
| 🔄 planned | 迁移方案已制定 | migrate.plan |
| 📋 tasks-ready | TDD 编排已完成 | migrate.tasks |
| 🔴 red-in-progress | RED 阶段进行中 | migrate.red |
| 🔴 red-done | 测试已编码（全 FAIL） | migrate.red |
| 🟢 green-in-progress | GREEN 阶段进行中 | migrate.green |
| 🟢 green-done | 实现完成（测试全 PASS） | migrate.green |
| ✅ verified | 等价性验证通过 | migrate.check |
| 🚫 blocked | 阻塞（需用户介入） | 断路器触发 |

---

## 推荐迁移顺序

> 由 migrate.scan 计算：shared-composable → logic → component（depends_on 拓扑序）。

1. [资产名]（类型，推荐序号 1）
2. ...

---

## 共享依赖

### Mixin 全量清单

| Mixin 文件 | 方法数 | 被引用次数 | 引用组件 |
|:---|:---|:---|:---|
| [mixin.js] | N | M | [组件1, 组件2] |

### 第三方依赖

| 库名 | 版本 | 引用组件 |
|:---|:---|:---|
| [lib] | ^x.y.z | [组件列表] |

---

## 更新规则

- 仅改本表对应行的状态列
- 状态变更由各 migrate 命令自动驱动
- 🚫 blocked 时须在对应资产 report.md 中记录详情
- 禁止手动跳跃状态（必须按流转顺序）
