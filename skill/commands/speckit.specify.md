---
description: 根据用户输入的完整规格内容创建功能规格说明（spec.md）。
---

## 用户输入

```text
$ARGUMENTS
```

在继续之前**必须**充分考虑用户输入（若为空则报错「未提供需求内容」）。

## 范式分支

读取 init 阶段报告的 `paradigm` 与 `asset`：

- **create + component** → 走下方「create · component」；模板 `templates/component-template.md`
- **create + logic** → 走「create · logic」；模板 `templates/logic-template.md`
- **evolve** → 走「evolve」；必须先读取现有实现再写增量 spec

## create · component

触发消息中用户在 `/speckit.specify` 之后输入的内容**即**需求内容，假定本对话中始终可用。

- **简单需求**：用户仅用一两句话或简短描述说明想要什么（如「做一个二维码组件」「需要一个用户登录的弹窗」），未包含完整的概述、功能、验收标准、接口定义等结构。
- **完整需求**：用户已提供与 `templates/component-template.md` 结构一致的内容，包含：标题、概述、功能列表（含描述、验收标准、接口设计、使用示例）、**视觉与交互契约**、接口定义、样式定制、注意事项。

**处理规则**：

1. 若判定为**简单需求**：必须参考 `templates/component-template.md` 的**结构与字段**，将用户的简短描述扩展为一份**标准规格**。需补全：
   - 标题、概述、功能（含描述、验收标准、接口设计、使用示例）
   - **视觉与交互契约**：按模板逐项填充「视觉表现」与「交互副作用」；复杂展示/容器类组件为**必填**，简单组件可简述「不适用」。
   - 接口定义、样式定制、注意事项、生成时间。
2. 若判定为**完整需求**：**契约完整性优先于原文保持度**。
   - 若**不属于**复杂展示/容器类组件，或**已包含**完整的「视觉与交互契约」（初始状态、响应式行为、溢出规则、Resize 行为、可观测 DOM 状态）且验收标准中已含可观测的 DOM/状态描述 → 将用户**原文**写入 `spec.md`。
   - **否则**（属于复杂组件但缺失契约或验收中无可观测状态）：**严禁**直接透传原文。必须在保留用户原文核心内容的基础上，**强制补全**缺失的「视觉与交互契约」与验收标准中的可观测项（如：某元素存在、尺寸随参数变化、某 class 出现），再写入 `spec.md`。
3. 自动流程约定（不追问/不澄清）：当用户未提供足够细节但属于复杂展示/容器类组件时，按常规最优方案补齐契约（如：容器驱动、占满容器、Resize 重绘、溢出规则按语义选择），并在「注意事项」中写明默认假设。

## create · logic

参考 `templates/logic-template.md` 的结构与字段。触发消息中用户在 `/speckit.specify` 之后输入的内容**即**需求内容。

- **简单需求**：用户仅用简短描述说明想要什么逻辑函数（如「日期格式化，支持多种输出格式」），未包含完整的函数签名、@NaslLogic 元数据、验收标准等结构。
- **完整需求**：用户已提供与 `templates/logic-template.md` 结构一致的内容。

**处理规则**：

1. 若判定为**简单需求**：必须参考 `templates/logic-template.md` 的**结构与字段**，将用户的简短描述扩展为一份**标准规格**。需补全函数签名、@NaslLogic 元数据、参数/返回值说明、验收标准、注意事项、生成时间。
2. 若判定为**完整需求**：在满足 logic-template 结构完整的前提下，将用户**原文**写入 `spec.md`；缺失关键字段时补全后再写入。
3. 短名规则与 create · component 相同（2–4 个英文词 kebab-case）。

## evolve

1. **evolve 上下文加载**（必须先于写 spec 执行）：
   - **component**：读取现有 `api.ts`（当前接口定义）、`index.vue`（当前实现结构）、`specs/` 下该组件最近的 `spec.md`（已有功能规格）
   - **logic**：读取 `src/logics/<name>.ts` 或 `src/logics/index.ts` 中对应导出（当前实现与 @NaslLogic 元数据）
   - 以上作为增量规格的**基础上下文**，后续仅描述新增/修改的部分
2. spec 标题：`# [资产名] — 增量需求（基于现有实现）`
3. 正文结构：## 现状摘要（事实）→ ## 本次增量 → ## 验收标准（仅本次）
4. 接口表标注「新增 / 修改」
5. 仍执行 create-spec.sh 创建独立 specs 目录

## 工作流程

按 `paradigm` 与 `asset` 选择上方对应章节（create · component / create · logic / evolve），然后：

1. **生成短名**：从规格标题或概述中提取 2–4 个英文词的短名（kebab-case），例如：
   - 「特殊组件-二维码组件（qrCodeComponent）」→ `qr-code-component`
   - 「用户认证」→ `user-auth`
   - **evolve**：短名应反映**本次变更**而非资产本身，如「给水印增加图片水印」→ `watermark-image`

2. **执行脚本**：**确认 cwd 为工程目录**（含 package.json 且依赖 @lcap/builder）后，执行
   `bash scripts/bash/create-spec.sh --json --short-name "你生成的短名"`
   解析 JSON 输出得到 SPEC_FILE、FEATURE_DIR（均为绝对路径）。脚本仅执行一次。
   > 脚本自动编号递增（扫描现有最大编号 +1），无论是新资产还是 evolve 增量都会创建独立目录。

3. **写入规格**：
   - **create + component**：按「create · component」处理规则写入 SPEC_FILE（简单需求扩展后写入；完整需求经契约完整性检查后写入）。
   - **create + logic**：按「create · logic」处理规则与 `templates/logic-template.md` 结构写入 SPEC_FILE。
   - **evolve**：先完成「evolve」§1 上下文加载，再按 §2–§4 写入 SPEC_FILE。

4. **报告**：输出规格文件路径，以及可进入下一阶段（`/speckit.plan`）。

## 通用准则

- 规格聚焦**做什么**与**为什么**，避免写实现细节（技术栈、API、代码结构）。
- 面向业务与产品，表述清晰可验收。
- create · component 扩展简单需求时，保持与 component-template 的章节和表格格式一致，内容基于用户描述合理推断，勿编造与需求无关的接口。
- create · logic 扩展简单需求时，保持与 logic-template 的章节和格式一致，内容基于用户描述合理推断，勿编造与需求无关的函数签名。
- 规格允许并鼓励写“契约级”内容（如：初始视觉状态、Resize 行为、溢出/裁剪规则、可观测的 DOM 结果），但避免写到代码与文件结构层面；这些契约将用于 plan 阶段输出「技术架构方案」与 tasks 阶段的可观测验收标准。
- 验收标准必须使用 checkbox 列表格式（`- [ ]`），属性表格必须包含「可选值」与「是否双向绑定」列，事件表格必须包含「参数类型」列，方法表格必须包含「返回值」列。
