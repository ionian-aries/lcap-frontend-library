# 组件提交前自检表

提交代码前请对照本清单逐项勾选，确保无遗漏。可与 plan.md 的「验收检查清单」及「鲁棒性检查」一并使用。

## 数据与状态

- [ ] 是否处理了**空数据 / 空 URL** 的情况？（如 `fileUrl`、`data`、`options` 为空或未传时的展示与不报错）
- [ ] 是否处理了**网络请求失败**或**加载失败**的情况？（有 Error 状态与用户可感知的提示，不白屏不静默）
- [ ] 异步加载组件是否具备 **Loading / Error / Empty** 的完整状态与 UI？

## 布局与交互

- [ ] **缩放、翻页、Resize** 等交互在不同容器宽度下是否均正常？（小容器不大面积错位，大容器不溢出或已按 spec 约定处理）
- [ ] 带工具栏的容器是否已按约定设置默认位置（建议顶部，除非 spec 另有要求）？

## 样式与主题

- [ ] 样式是否**完全使用** LCAP/平台提供的 **CSS 变量**（见 theme-variables-*.md），无写死颜色/间距？
- [ ] 是否会被外部 CSS（如父级 `max-width`、`overflow`）意外破坏？根节点透传是否正常？
- [ ] 组件是否使用 `<style scoped>` 或 `<style module>`？是否存在裸 `<style>` 污染全局？（见 workflow-guardrails 规则 9）
- [ ] 内联 `:style` 是否仅用于运行时动态计算的值（如 Canvas backgroundImage、prop 计算宽高）？

## 测试与验收

- [ ] 单测中 Mock 的三方组件事件是否与真实行为一致（经实测或文档确认）？
- [ ] E2E 是否存在被注释掉或**规避**的失败用例？若有 Timeout 是否已排查并修复？
- [ ] `npm run test`、`npm run test:e2e` 与 `npm run build` 是否**均已通过**？

---

> 可选：实现阶段可在 tasks 或自检验收时引用本表（`templates/component-self-check.md`）进行最后一轮勾选。
