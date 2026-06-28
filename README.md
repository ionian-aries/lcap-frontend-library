# lcap-frontend-library

> LCAP 前端扩展组件库 AI Skill 分发 CLI —— 将领域知识注入 AI 编码助手

[![Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org/)
[![npm](https://img.shields.io/badge/npm-lcap--frontend--library-blue)](https://www.npmjs.com/package/lcap-frontend-library)

---

## 这是什么

`lcap-frontend-library` 是一个 npm CLI 工具，将 LCAP 前端扩展组件库的 AI Skill（结构化 Markdown 指令集）部署到 AI 编码助手的 skill 目录中。

**核心理念**：AI Skill as npm package —— 安装即部署，升级即同步。同一份 Skill 内容通过路径映射适配 Claude Code、Cursor、Codex 三个平台，无需任何平台专有 API。

---

## 快速开始

```bash
# 部署 Skill 到 AI 工具目录
npx lcap-frontend-library init

# 交互选择：安装范围（项目/全局）+ 目标工具（claude/cursor/codex）

# 在 AI 工具中使用 —— 输入自然语言即可
# 「生成一个二维码组件」
# 「把这个库从 Vue2 迁移到 Vue3」
```

验证安装：

```bash
ls .claude/skills/lcap-frontend-library/SKILL.md
cat .lcap-skill.json
```

---

## CLI 命令

### `init`

首次部署 Skill。

```bash
npx lcap-frontend-library init [options]
```

| 选项 | 说明 | 示例 |
|------|------|------|
| `--tools <list>` | 指定目标工具（逗号分隔） | `--tools claude,cursor` |
| `--global` | 部署到全局目录（`~/.{tool}/skills/`） | `--global` |
| `--all` | 部署到所有支持的工具 | `--all` |

**行为**：
- 无 flag + TTY：交互模式（select + checkbox）
- 无 flag + 非 TTY（CI）：自动部署所有工具，项目级
- 已安装时：提示使用 `sync`

### `sync`

更新已部署的 Skill 到最新版本。

```bash
npx lcap-frontend-library sync [options]
```

| 选项 | 说明 |
|------|------|
| `--tools <list>` | 覆盖同步目标（默认同步所有已安装工具） |

**行为**：
1. 读取 `.lcap-skill.json` 获取安装信息
2. 删除旧 skill 目录 → 复制最新内容
3. 保留 `LEARNINGS.md`（含 `### LEARN-` 标记时）
4. 更新 marker 版本号

---

## 架构

```
lcap-frontend-library/
├── bin/
│   └── lcap-frontend-library.mjs   # CLI 入口（ESM shebang）
├── src/
│   ├── index.ts                     # Commander 程序定义（init + sync）
│   ├── init.ts                      # 初始化逻辑（交互/flag/非TTY 三路径）
│   ├── sync.ts                      # 同步逻辑（删旧→复新→恢复 LEARNINGS）
│   └── utils.ts                     # 工具函数（路径映射、文件操作、marker 读写）
├── skill/                           # AI Skill 内容（随包分发）
│   ├── SKILL.md                     # 顶层路由分发器
│   ├── LEARNINGS.md                 # 经验库
│   ├── commands/                    # 13 个阶段命令
│   ├── workflows/                   # 流程编排（create/evolve/migrate/harness）
│   ├── references/                  # 领域知识库
│   ├── templates/                   # 输出格式模板
│   └── scripts/                     # 脚手架脚本（bash + node）
├── dist/                            # TypeScript 编译产物
├── package.json
└── tsconfig.json
```

### 技术栈

| 依赖 | 用途 |
|------|------|
| `commander` ^12 | CLI 命令框架 |
| `@inquirer/prompts` ^7 | 交互式选择 |
| `typescript` ^5.5 | 类型安全 + 编译 |

### 分发模型

```
上游 Skill 源（monorepo）
        │  npm run sync-skill
        ▼
npm 包（skill/ 目录）
        │  npx lcap-frontend-library init/sync
        ▼
用户项目 AI 工具目录
  .claude/skills/lcap-frontend-library/
  .cursor/skills/lcap-frontend-library/
  .codex/skills/lcap-frontend-library/
```

---

## 多平台适配

### 路径映射

在 `src/utils.ts` 中定义：

```typescript
export const TOOL_PATHS: Record<string, string> = {
  claude: `.claude/skills/${SKILL_NAME}`,
  cursor: `.cursor/skills/${SKILL_NAME}`,
  codex: `.codex/skills/${SKILL_NAME}`,
};

export const GLOBAL_TOOL_PATHS: Record<string, string> = {
  claude: path.join(os.homedir(), '.claude', 'skills', SKILL_NAME),
  cursor: path.join(os.homedir(), '.cursor', 'skills', SKILL_NAME),
  codex: path.join(os.homedir(), '.codex', 'skills', SKILL_NAME),
};
```

### 添加新平台

仅需在 `TOOL_PATHS` 和 `GLOBAL_TOOL_PATHS` 中添加条目：

```typescript
windsurf: `.windsurf/skills/${SKILL_NAME}`,
```

`init.ts` 和 `sync.ts` 动态读取 key，无需额外修改。

### 平台路径对照

| 工具 | 项目级 | 全局级 |
|------|--------|--------|
| claude | `.claude/skills/lcap-frontend-library/` | `~/.claude/skills/lcap-frontend-library/` |
| cursor | `.cursor/skills/lcap-frontend-library/` | `~/.cursor/skills/lcap-frontend-library/` |
| codex | `.codex/skills/lcap-frontend-library/` | `~/.codex/skills/lcap-frontend-library/` |

---

## Marker 文件

`.lcap-skill.json` 记录安装状态：

```typescript
interface Marker {
  version: string;       // npm 包版本
  tools: string[];       // 已部署的工具列表
  scope: 'global' | 'project';
  installedAt: string;   // ISO 时间戳
}
```

- 项目级：写入项目根目录
- 全局级：写入 `~/`
- `init` 检查此文件防止重复安装
- `sync` 依赖此文件确定同步目标

---

## 开发

### 环境准备

```bash
git clone <repo-url>
cd npm/lcap-frontend-library
npm install
npm run build
```

### 本地测试

```bash
# 直接运行
node bin/lcap-frontend-library.mjs init --tools claude

# 或 npm link
npm link
lcap-frontend-library init
```

### Skill 内容更新

```bash
# 从上游 monorepo 同步 Skill 源
npm run sync-skill

# 验证后发布
npm version patch
npm publish
```

用户通过 `npx lcap-frontend-library sync` 获取更新。

### 项目构建

```bash
npm run build    # TypeScript 编译到 dist/
npm run prepare  # publish 前自动触发 build
```

---

## Skill 能力概览

部署后，AI 工具获得以下能力：

| 工作流 | 触发词 | 产出 |
|--------|--------|------|
| **Create** | 生成、新建、创建 | 完整可构建 LCAP 项目 + ZIP 产物 |
| **Evolve** | 修改、增强、更新 | 增量功能 + 零回归保证 |
| **Migrate** | 迁移、升级、Vue2→Vue3 | 行为等价的 Vue3 项目 |
| **Harness** | 归因回流、记录教训 | LEARNINGS.md 经验条目 |

详细说明参见 [USAGE.md](./USAGE.md)。

---

## 设计决策

| 决策 | 理由 |
|------|------|
| 纯 Markdown Skill | 零平台依赖，一份内容多平台复用 |
| npm 分发 | semver + 一致性 + CI 友好 |
| 路径映射而非配置文件 | 新增平台只改一行代码 |
| LEARNINGS.md 保留策略 | sync 不丢失用户积累的经验 |
| ESM + Node >= 18 | 使用原生 fs recursive、top-level await |
| 脚本 chmod 自动化 | 用户无需手动 `chmod +x` |
| marker 文件防重复 | init 幂等，sync 精准定位 |

---

## 相关文档

- [USAGE.md](./USAGE.md) — 完整使用说明（功能详解、使用案例、内部机制、设计亮点、对比分析）

---

## License

MIT
