# Harness（归因回流）

skill 自增强机制——用户主动将 create / evolve / migrate 执行中遇到的非平凡问题精炼为一行经验，写入 `LEARNINGS.md`；下次 skill 使用时自动读取，作为先验知识、checklist 与流程约束。

---

## 触发方式

**仅用户主动触发**。create / evolve / migrate 流程执行过程中不主动提示归因、不输出收尾回顾、不在 implement/green 中询问是否写入 LEARNINGS。

用户说「归因回流」「回流」「记录教训」「总结经验」等 → SKILL.md 路由到此。

Agent 执行：
1. 回顾当前对话全部上下文
2. 识别需要归因的问题：
   - 修复 ≥2 轮才通过的
   - 用户指出错误并指导修复的
   - 方案发生重大调整的
   - agent 之前判断被证明错误的
3. 对每个问题执行精炼
4. 写入 LEARNINGS.md

---

## 精炼与写入

### 精炼规则

每条写入 LEARNINGS.md 的内容格式：

```markdown
- **[场景关键词]**：[什么情况] + [什么坑/正确做法]
```

**要求**：
- 一条一行，控制在 1-2 句话内
- 必须包含：场景（什么时候碰到）+ 结论（正确做法或需避免的坑）
- 不记录日期、证据链、文件路径、调试过程等细节
- 目标读者是未来执行同类任务的 agent，需一眼就能理解并应用

**示例**：
```markdown
- **v-model 约定**：LCAP 用 `value` + `emit('update:value')`，非 Vue3 标准的 modelValue
- **桶文件导出**：`components/index.ts` 必须具名导出 `export { default as CwXxx }`，禁止 `export *`
- **IDE 高度塌陷**：依赖容器尺寸的组件须在 isDesigner 时加固定高度，简单容器不加
- **story title**：禁止中文/空格/斜杠，否则 storyId 解析失败导致 E2E 404
```

### 去重规则

写入前扫描 LEARNINGS.md 已有内容：
- 已有等价条目 → 不写入，告知用户"已有此经验"
- 已有但可补充 → 修改已有条目（扩展适用场景）
- 全新 → 追加到文件末尾

### 写入确认

写入完成后输出：
- 新增了 N 条经验
- 列出具体内容
- 告知用户「后续 create / evolve / migrate 各阶段执行时将读取 LEARNINGS，纳入 plan 风险、checklist 审计与实现守护」

---

## 消费方式（下游阶段如何使用 LEARNINGS）

LEARNINGS 是 skill 自增强的核心：**写入需用户主动，读取在下次 workflow 执行时自动发生**（不触发 harness，不自动写入）。

| 用途 | create | evolve | migrate | 落地方式 |
|------|--------|--------|---------|----------|
| **先验知识** | speckit.plan | speckit.plan | migrate.plan | plan 风险节 |
| **Checklist** | speckit.self-check | speckit.self-check | migrate.check | 额外审计项 |
| **流程约束** | speckit.implement | speckit.implement | migrate.green | 实现前内部比对 |

---

## 核心原则

- **精简优先**：LEARNINGS 是多阶段高频引用的文件，每条必须足够简短
- **用户控制**：所有写入都需用户主动触发归因回流命令，不自动写入
- **自动读取**：下游 plan / implement / self-check（及 migrate 对应阶段）执行时须读取 LEARNINGS，这是自增强的消费端，不等于自动归因
- **去重**：避免重复条目，保持文件精炼
