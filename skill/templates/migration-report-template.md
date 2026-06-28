# [资产名] — 迁移验证报告

**自检时间**：[DATE]
**资产**：[组件目录名]
**资产类型**：component / logic / shared-composable
**状态**：✅ PASS / ⚠️ CONDITIONAL PASS / ❌ FAIL
**输入**：`specs/<NN>-<资产名>/spec.md`（行为真值）+ `specs/<NN>-<资产名>/tasks.md`（行为等价矩阵）

---

> **审计维分支**：component 使用维度 1–5（下文）；logic 使用 L1–L3（→ migrate.check.md）；shared-composable 使用 S1–S3（方法对齐 / 副作用清理 / 测试覆盖）。非 component 跳过 Storybook 维与 api.ts 覆盖表。

## §B 等价审计

**资产类型**：<!-- component | logic | shared-composable -->

### component — 维度 1

按 **`knowledge-base.md` §alignment-checklist** 逐项勾选（24 条）。结论列：PASS / FAIL / N/A + 证据。

### logic — L1–L3

按 `migrate.check.md` 定义填写 L1 签名 / L2 测试覆盖 / L3 NASL 合规。**禁止**使用 §alignment-checklist。

### shared-composable — S1–S3

按 `migrate.check.md` 定义填写 S1 行为等价 / S2 副作用清理 / S3 调用契约。

**维度 1 / L1–L3 / S1–S3 结论**：PASS / FAIL
**发现与修复记录**：
- [如有修复，记录修改内容]

---

## 维度 2：API 覆盖矩阵

> 从 api.ts 提取所有 Props（展示/交互相关）、Methods、Events，逐一核对测试覆盖。

| API 项 | 类型 | Vitest 覆盖 | E2E 覆盖 | 覆盖状态 |
|:---|:---|:---|:---|:---|
| value | Prop | ✓ 响应式 | ✓ 渲染 | PASS |
| onPlay | Event | ✓ emit | ✗ | 需补 E2E |
| reload | Method | ✗ | ✗ | 需补两层 |

**未覆盖项修复**：
- [补充的测试描述 + 验证结果]

**维度 2 结论**：PASS / FAIL

---

## 维度 3：平台合规扫描

### 3.1 硬编码颜色/间距

| 文件 | 位置 | 当前值 | 应替换为 | 状态 |
|:---|:---|:---|:---|:---|
| index.vue | .toolbar | #f5f7fa | var(--el-fill-color-light) | 已修复 / 待修复 |

### 3.2 CSS 变量合法性

| 使用的变量 | 是否在 theme-variables-element-plus.md 中定义 | 备注 |
|:---|:---|:---|
| var(--el-color-primary) | ✓ | — |

### 3.3 NASL 类型检查

| api.ts 位置 | 当前类型 | 应修改为 | 状态 |
|:---|:---|:---|:---|
| [如有 Object/any] | Object | nasl.core.String | 已修复 |

### 3.4 Vue2 残留检查

| 残留模式 | 文件/位置 | 状态 |
|:---|:---|:---|
| this.$emit | — | 无残留 ✓ |
| this.$refs | — | 无残留 ✓ |
| Options API | — | 无残留 ✓ |
| process.env | — | 无残留 ✓ |
| export * from | — | 无残留 ✓ |

### 3.5 样式隔离检查

| 文件 | 当前样式标签 | 是否合规 | 状态 |
|:---|:---|:---|:---|
| index.vue | `<style scoped>` | ✓ | PASS |

**维度 3 结论**：PASS / FAIL

---

## 维度 4：Storybook 运行时证据

### 执行记录

| 项 | 内容 |
|:---|:---|
| 退出码 | 0 |
| 检查 story 数 | N |
| 结果 | ✅ 全部通过 / ❌ x/N 失败 |

### Storybook 迭代记录（来自 migrate.exec + 本次复检）

#### 轮次 1

| 字段 | 内容 |
|:---|:---|
| 轮次 | 第 1 次 |
| 时间 | [ISO 时间] |
| 脚本/命令 | [完整命令] |
| 结果 | ❌ x/y 失败 / ✅ 全部通过 |
| 分类码 | GLOBAL_DEP / IMPORT_ORDER / HMR / ELEMENT_NOT_REG / ... |
| 错误详情 | [按 story 列出 console.error / pageerror] |
| 根因分析 | [为什么出错] |
| 修复描述 | [改了什么文件，怎么改] |
| 复检状态 | → 轮次 2 / ✅ 最终通过 |

#### 轮次 N（最终）

| 字段 | 内容 |
|:---|:---|
| 轮次 | 第 N 次 |
| 结果 | ✅ 全部通过 |
| 通过 story 数 | M/M |

**维度 4 结论**：PASS / FAIL

---

## 维度 5：机制差异标注

> 记录 Vue3 实现与 Vue2 行为之间的**有意差异**（维度 1 中标注 ⚠️ 的项汇总于此）。

| 差异项 | 分类 | Vue2 行为 | Vue3 行为 | 原因 |
|:---|:---|:---|:---|:---|
| beforeDestroy | 框架差异 | beforeDestroy hook | onBeforeUnmount | Vue3 重命名 |
| $listeners | 框架差异 | 透传事件监听器 | 合并到 $attrs | Vue3 移除 |

**分类说明**：
- `框架差异`：Vue3 框架本身的变化（不可避免）
- `优化`：利用 Vue3 新能力的改进
- `简化`：移除不再需要的兼容代码
- `限制`：Vue3 不支持的能力（需标注替代方案）

**维度 5 结论**：PASS（机制差异已标注且合理）

---

## 行为等价矩阵验证

> 从 tasks.md 复制矩阵最终状态。矩阵有 ❌ 行则 FAIL。

| # | 行为描述 | 维度 | RED 测试编码 | GREEN 实现 | 等价状态 |
|:--|:---|:---|:---|:---|:---|
| 1 | [行为] | [维度] | [文件:行号] | [文件:函数] | ✅/⚠️/❌ |

**矩阵统计**：
- ✅ 等价：X 项
- ⚠️ 有意差异：Y 项（详见维度 5）
- ❌ 缺失：Z 项（必须为 0）

**矩阵结论**：PASS（无 ❌ 行）/ FAIL（存在 ❌ 行）

---

## 产物验证（migrate.check §C）

> component：build 成功后逐项检查；logic/shared：仅 build exit 0。

| # | 检查项 | 结果 | 证据 |
|:--|:---|:---|:---|
| 1 | package.json name/version 非空 | PASS/FAIL/N/A | |
| 2 | nasl.extension.json 存在 | PASS/FAIL/N/A | |
| 3 | {package}@{version}.zip 存在 | PASS/FAIL/N/A | |
| 4 | viewComponents 含本资产组件名 | PASS/FAIL/N/A | |

**§C 结论**：PASS / FAIL / N/A（logic/shared 为 N/A 除 build 外）

---

## 跨资产回归证据（migrate.check §D）

| 命令 | 退出码 | 结果摘要 |
|:---|:---|:---|
| `npm run test`（全量） | | |
| `npm run test:e2e`（全量，component 库） | | N/A |

---

## 测试运行证据（终端证据，必填）

> **铁律**：每个 PASS 声明必须有终端执行证据。禁止「应该通过」「看起来正确」。

| 命令 | 是否执行 | 退出码 | 结果摘要 |
|:---|:---|:---|:---|
| `npm run test` | 是 | 0 | vitest: N passed |
| `npm run build` | 是 | 0 | 编译成功 |
| `npm run test:e2e` | 是 | 0 | playwright: N passed |

---

## 总体结论

| 维度 | 结论 |
|:---|:---|
| 行为等价矩阵 | PASS / FAIL |
| 1. 对齐验证 | PASS / FAIL |
| 2. API 覆盖矩阵 | PASS / FAIL |
| 3. 平台合规扫描 | PASS / FAIL |
| 4. Storybook 运行时 | PASS / FAIL |
| 5. 机制差异标注 | PASS |
| 产物验证 §C | PASS / FAIL / N/A |
| 跨资产回归 §D | PASS / FAIL / N/A |

**最终判定**：
- **✅ PASS** — 矩阵无 ❌ + 五维度全部通过 + 三门禁 exit 0
- **⚠️ CONDITIONAL PASS** — 通过但有已标注的机制差异（⚠️ 项）
- **❌ FAIL** — 矩阵有 ❌ 行或维度未通过（禁止标记 verified）

---

## 待用户处理（仅 FAIL 时填写）

- [未解决问题列表]
- [建议操作]

**经验沉淀**（可选）：如需将本次迁移经验写入 LEARNINGS，请用户主动执行「归因回流」。
