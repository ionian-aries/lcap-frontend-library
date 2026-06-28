# 对抗性自检报告：[组件名称]

- **自检时间**：[DATE]
- **组件目录**：[如 specs/xx-pdf-preview/ 或 src/components/pdf-preview]
- **自检范围**：api.ts、e2e、样式、plan.md

---

## 一、接口与测试覆盖率矩阵 (API vs. Test Coverage)

| 类型 | 名称 | 是否有 e2e 覆盖 | 备注 |
|:---|:---|:---|:---|
| Prop | [如 fileUrl] | 是 / 否 | [若无覆盖则写：缺用例，建议补充 xxx] |
| Method | [如 zoomIn] | 是 / 否 | |
| Method | [如 zoomOut] | 是 / 否 | |
| Event | [如 onPageChange] | 是 / 否 | |

**本维度结论**：通过 / 不通过（待修复项见下方）

**待修复项**（若无则填「无」）：
- [ ] [如：zoomIn/zoomOut 无测试覆盖] → 建议：[补充对应测试用例并断言关键可观测状态]

---

## 二、逻辑与样式冲突审计 (Logic-Style Conflict Audit)

| 逻辑描述 | 涉及属性/API | 可能冲突的 CSS | 冲突说明 | 结论 |
|:---|:---|:---|:---|:---|
| [如：scale 控制缩放] | [scale, transform] | [如 canvas 的 max-width: 100%] | [max-width 锁定宽度，scale 无法扩张] | 待修复 / 无冲突 |

**本维度结论**：通过 / 不通过（待修复项见下方）

**待修复项**（若无则填「无」）：
- [ ] [如：canvas 的 max-width: 100% 压制缩放] → 建议：[改为 max-width: none 或由 JS 控制，并复测缩放]

### 样式隔离检查（Style Isolation Inspection）

| 检查项 | 当前状态 | 结论 |
|:---|:---|:---|
| 是否使用 `<style scoped>` 或 `<style module>` | [scoped / module / 裸 style] | 通过 / 待修复 |
| 内联 `:style` 是否仅含动态计算值 | [是 / 存在静态属性内联（如 position/pointer-events/z-index）] | 通过 / 待修复 |
| 是否存在为迁就 Vitest 而内联的静态样式 | [否 / 是（列出具体属性）] | 通过 / 待修复 |

---

## 三、平台规范合规性扫描 (Platform Compliance Scan)

| 文件 | 位置（选择器/行） | 当前值 | 应替换为 | 状态 |
|:---|:---|:---|:---|:---|
| [如 PdfPreview.vue] | [.toolbar 或 行号] | [#f5f7fa] | [var(--el-fill-color-light)] | 待修复 / 已修复 |

**渲染引擎兼容性**：若组件涉及 Canvas/SVG 动态生成，传给绘图 API 的颜色须为**计算后的绝对值**，不得直接传入 `var(--*)` 字符串（见 implementation-rules 规则 4「例外：Canvas 与 JS 绘图」）。

| 检查项 | 动作 | 结论 |
|:---|:---|:---|
| **JS 绘图变量解析** | 检索 `canvas`、`ctx`、`qrcode` 等关键字，核对传入绘图 API 的颜色参数是否为绝对值 | 待修复 / 通过 |

**变量合法性校验**：组件内使用的 `var(--*)` 须在对应技术栈的 `platform/theme-variables-*.md` 中有定义；未在文档中出现的变量名记为待修复。

| 使用的变量 | 是否在 theme-variables-*.md 中定义 | 备注 |
|:---|:---|:---|
| [如 var(--el-fill-color-light)] | 是 / 否 | [若否：实际文档中为 --el-xxx，建议修正] |

**本维度结论**：通过 / 不通过（待修复项见下方）

**待修复项**（若无则填「无」）：
- [ ] [如：background-color: #f5f7fa] → 建议：[替换为 var(--el-fill-color-light)]
- [ ] [如：var(--el-color-primary-light) 在 theme-variables 中未定义] → 建议：[改为文档中存在的变量名，如 --el-color-primary-light-3]
- [ ] [如：Canvas 绘图传入了 var(--el-xxx)] → 建议：[用 getComputedStyle 取计算值或改用绝对值，见 implementation-rules 规则 4 例外]

---

## 四、E2E 断言深度评估 (Assertion Depth Audit)

| 功能点 | 当前断言类型 | 是否满足 spec 验收 | 建议 |
|:---|:---|:---|:---|
| [如：缩放] | [存在性：toBeVisible()] | 否 | [补充 getBoundingClientRect 或 scale 状态断言] |
| [如：翻页] | [物理状态：数量/文本] | 是 | - |

### Vitest 职责越界检查（workflow-guardrails 规则 8）

| 检查项 | 当前状态 | 结论 |
|:---|:---|:---|
| Vitest 中是否使用 `getComputedStyle` | [否 / 是（列出位置）] | 通过 / 待修复 |
| Vitest 中是否断言 Canvas/SVG 渲染产出 | [否 / 是（如 toDataURL、data:image）] | 通过 / 待修复 |
| Vitest 中是否断言 offsetWidth/getBoundingClientRect | [否 / 是] | 通过 / 待修复 |
| Mock 是否仅用于防崩溃+验证参数（非伪造返回值） | [是 / 存在断言 mock 返回值] | 通过 / 待修复 |
| Vitest 中是否验证 CSS 渲染效果（定位/穿透/层叠） | [否 / 是] | 通过 / 待修复 |

**本维度结论**：通过 / 不通过（待修复项见下方）

**待修复项**（若无则填「无」）：
- [ ] [如：缩放仅有 toBeVisible，未验证尺寸变化] → 建议：[补充对 canvas 宽高或 scale 的 expect]
- [ ] [如：Vitest 中使用了 getComputedStyle] → 建议：[改用 element.style.xxx 或移至 E2E]

**维度四动态验证说明**（若本维度修改了 e2e 用例）：须在下文「测试运行证据」中体现 `test:e2e` 的复跑结果且为**通过**；工程须已配置 `test:e2e`（见 speckit.plan / `setup-extension-project.mjs`），否则先补齐再测。

---

## 五、生命周期与资源清理审计 (Lifecycle & Cleanup Audit)

| 使用的 API/实例 | 是否在 onUnmounted/cleanup 中清理 | 结论 |
|:---|:---|:---|
| [如 ResizeObserver] | 是 / 否（缺 disconnect） | 待修复 / 通过 |
| [如 window.addEventListener] | 是 / 否（缺 removeEventListener） | 待修复 / 通过 |
| [如 PDF 实例 / pdfDoc.destroy()] | 是 / 否 | 待修复 / 通过 |

**本维度结论**：通过 / 不通过（待修复项见下方）

**待修复项**（若无则填「无」）：
- [ ] [如：ResizeObserver 未在 onUnmounted 中 disconnect] → 建议：[在 onUnmounted 中调用 resizeObserver.disconnect()]

---

## 六、汇总与修复验证

### 测试运行证据（日志摘要，必填）

**说明**：须根据**实际在终端执行的命令**填写；**禁止**在未执行或未看到成功输出时勾选下方「通过」。可脱敏路径、token；日志可截断为关键行。

| 命令 | 是否执行 | 退出码 | 结果摘要 |
|:---|:---|:---|:---|
| `npm run test` | 是 / 未执行（说明原因） | [如 0] | [如 vitest: 12 passed；或失败时 1～2 行关键错误] |
| `npm run build` | 是 / 未执行 / 不适用 | [如 0] | [简述] |
| `npm run test:e2e` | 是 | [须为 0] | [须为通过摘要，如 playwright: N passed] |

**环境/配置问题排查记录**（若曾失败）：简述现象 → 已采取的修复（端口、baseURL、启动 Storybook 等）→ **直至通过**。

---

**五维度通过情况**：
- 维度一（接口与覆盖率）：通过 / 不通过
- 维度二（逻辑-样式冲突）：通过 / 不通过
- 维度三（平台规范合规，含变量合法性）：通过 / 不通过
- 维度四（E2E 断言深度）：通过 / 不通过
- 维度五（生命周期与资源清理）：通过 / 不通过

**待修复项清单**（合并上述所有待修复项，若无则填「无」）：
1. [描述] → 文件/位置 → 建议
2. …

**修复后验证**（须与上表「测试运行证据」一致；**不得**仅勾选而无终端摘要）：
- [ ] 已对上述待修复项**全部**修复并复检通过
- [ ] `npm run test`：已在终端执行且上表为**通过**摘要
- [ ] `npm run build`：已执行且上表为**通过**摘要（或本工程不适用已注明）
- [ ] `npm run test:e2e`：已在终端执行且上表为**通过**摘要

**自检闭环声明**：本报告提交时，五维度均为**通过**，上表三项命令均为成功输出，**无**未关闭待修复项。
