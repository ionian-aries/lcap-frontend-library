# npm 发布脚本与 packages 目录重构设计

**日期：** 2026-06-28  
**状态：** 已批准，待实现

## 背景

当前 npm 包 `lcap-frontend-library` 的 Skill 内容存放在 `skill/` 目录，通过 `sync-skill` 脚本从 monorepo 上游 `../../claude/.claude/skills/lcap-frontend-library/` 同步。存在以下问题：

1. 分享 Skill 给他人时，需手动将 `skill/` 重命名为 `lcap-frontend-library/`
2. 缺少标准化的 npm 发布脚本
3. 内容与 CLI 代码混在同一层级，不利于后续扩展更多内容包

## 目标

1. 删除 `sync-skill`，Skill 内容直接在仓库内维护（内聚）
2. 将 `skill/` 迁移至 `packages/lcap-frontend-library/`，文件夹名与部署目标一致，复制即可分享
3. 新增 npm 发布脚本（仅发布，不含版本 bump 自动化）
4. CLI 功能层（`src/`、`bin/`、`dist/`）组织形式保持不变

## 非目标

- 不将仓库根目录重构为 monorepo workspace
- 不拆分 CLI 为独立 npm 包
- 不修改 `init` / `sync` 命令逻辑及部署目标路径
- 不在发布脚本中自动化 `npm version`

## 目录结构

### 变更后

```
npm/lcap-frontend-library/
├── bin/                              # CLI 入口（不变）
├── src/                              # CLI 功能层（不变）
├── dist/                             # TypeScript 编译产物（不变）
├── packages/
│   └── lcap-frontend-library/        # Skill 内容（原 skill/）
│       ├── SKILL.md
│       ├── commands/
│       ├── references/
│       ├── scripts/
│       ├── templates/
│       └── workflows/
├── docs/
│   └── superpowers/specs/            # 设计文档
├── package.json
├── tsconfig.json
├── README.md
└── USAGE.md
```

### 分享用法

```bash
cp -R packages/lcap-frontend-library ~/.cursor/skills/lcap-frontend-library
```

复制后无需重命名，路径与 AI 工具期望的 skill 目录名一致。

## 发布脚本

### package.json scripts

```json
{
  "scripts": {
    "build": "tsc",
    "prepare": "npm run build",
    "prepublishOnly": "npm run build",
    "publish:dry-run": "npm pack --dry-run",
    "publish:npm": "npm publish"
  }
}
```

| 脚本 | 作用 |
|------|------|
| `publish:dry-run` | 预览 tarball 内容，不实际上传 |
| `publish:npm` | 执行 `npm publish`；`prepublishOnly` 确保先 build |

**命名说明：** 不使用 `publish` 作为脚本名，避免与 npm 内置 `npm publish` 命令混淆。

### 典型发布流程

```bash
npm version patch          # 手动 bump 版本
npm run publish:dry-run    # 可选：预览打包内容
npm run publish:npm        # 发布到 npm
```

## 代码变更

### src/utils.ts

```typescript
export function getSkillSourceDir(): string {
  return path.resolve(__dirname, '..', 'packages', 'lcap-frontend-library');
}
```

### package.json

- **删除：** `sync-skill` 脚本
- **更新 files 字段：** `"skill"` → `"packages/lcap-frontend-library"`
- **新增：** `prepublishOnly`、`publish:dry-run`、`publish:npm` 脚本

### 文件迁移

使用 `git mv skill packages/lcap-frontend-library` 保留 git 历史。

## 文档变更

| 文件 | 变更 |
|------|------|
| `README.md` | 更新目录树；删除 `sync-skill` 说明；补充发布脚本与分享路径 |
| `USAGE.md` | 将 `skill/` 引用更新为 `packages/lcap-frontend-library/` |

## 数据流（不变）

```
packages/lcap-frontend-library/  ──init/sync──►  .cursor/skills/lcap-frontend-library/
                                                 .claude/skills/lcap-frontend-library/
                                                 .codex/skills/lcap-frontend-library/
```

CLI 通过 `getSkillSourceDir()` 读取内容源，复制到用户项目的工具 skill 目录。部署目标路径由 `TOOL_PATHS` / `GLOBAL_TOOL_PATHS` 中的 `SKILL_NAME` 决定，与包内目录结构调整无关。

## 错误处理

- `getSkillSourceDir()` 指向的新路径不存在时，`init` / `sync` 现有错误提示保持不变（`错误：skill 源目录不存在`）
- `publish:dry-run` 失败时 npm 自身返回非零 exit code，无需额外处理
- `prepublishOnly` 中 build 失败会阻止 publish

## 验证清单

- [ ] `npm run build` 成功
- [ ] `node bin/lcap-frontend-library.mjs init --tools cursor` 能正确部署 skill
- [ ] `node bin/lcap-frontend-library.mjs sync` 能从新路径同步
- [ ] `npm run publish:dry-run` 输出包含 `packages/lcap-frontend-library/SKILL.md`，不包含 `skill/`
- [ ] `cp -R packages/lcap-frontend-library ~/.cursor/skills/lcap-frontend-library` 可直接使用

## 方案决策记录

| 决策 | 选择 | 理由 |
|------|------|------|
| 外层 packages/ | 采用 | CLI 与内容分层；预留后续内容包扩展位 |
| 内容目录名 | `lcap-frontend-library` | 与部署目标一致，分享无需重命名 |
| 发布脚本范围 | 仅发布（方案 A） | 版本 bump 保持手动，简单可控 |
| 仓库根 monorepo | 不采用 | 用户要求 CLI 功能组织形式保持不变 |
