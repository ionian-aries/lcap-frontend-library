# 已拆分：请勿直接执行本文件

本 skill 已将「生成 / 修改」拆分为两个范式：

| 意图 | 读取 |
|------|------|
| 新建 / 创建 / 添加（资产尚不存在） | `workflows/create/flow.md` |
| 更新 / 修改 / 增强（资产已存在） | `workflows/evolve/flow.md` |

**Agent 必须**根据 SKILL.md 路由读取上表对应 flow，严格按其中步骤执行。
