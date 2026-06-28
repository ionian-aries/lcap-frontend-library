# npm 发布脚本与 packages 目录重构 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 Skill 内容从 `skill/` 迁移到 `packages/lcap-frontend-library/`，删除 `sync-skill`，更新 CLI 路径解析，并新增 npm 发布脚本。

**Architecture:** CLI 功能层（`src/`、`bin/`、`dist/`）保持不变；Skill 内容作为独立内容包放在 `packages/lcap-frontend-library/`。`getSkillSourceDir()` 是唯一需要改的代码路径。发布通过 `package.json` scripts + `files` 字段控制 tarball 内容。

**Tech Stack:** Node.js >= 18, TypeScript 5.5, Commander 12, npm, Node.js 内置 `node:test` 测试运行器

**Spec:** `docs/superpowers/specs/2026-06-28-npm-publish-and-packages-design.md`

---

## 文件变更总览

| 文件 | 操作 | 职责 |
|------|------|------|
| `skill/` → `packages/lcap-frontend-library/` | 迁移 | Skill Markdown 内容（73 个文件） |
| `src/utils.ts` | 修改 | `getSkillSourceDir()` 指向新路径 |
| `package.json` | 修改 | 删除 sync-skill；更新 files；新增 publish 脚本和 test 脚本 |
| `tests/getSkillSourceDir.test.mjs` | 创建 | 验证 skill 源目录路径与 SKILL.md 存在 |
| `README.md` | 修改 | 目录树、分发模型、发布流程 |
| `USAGE.md` | 修改 | 工作原理图、§5.1 目录结构 |

---

### Task 1: 迁移 Skill 内容目录

**Files:**
- Move: `skill/` → `packages/lcap-frontend-library/`

- [ ] **Step 1: 创建 packages 目录并 git mv**

```bash
cd /Users/zhuanghengheng/my-project/lcap-frontend-library/npm/lcap-frontend-library
mkdir -p packages
git mv skill packages/lcap-frontend-library
```

- [ ] **Step 2: 验证迁移结果**

Run:
```bash
test -f packages/lcap-frontend-library/SKILL.md && echo "OK"
test ! -d skill && echo "OK: skill/ removed"
ls packages/lcap-frontend-library/
```

Expected: 两个 `OK`；目录包含 `SKILL.md`、`commands/`、`workflows/` 等

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "refactor: move skill content to packages/lcap-frontend-library"
```

---

### Task 2: 添加 getSkillSourceDir 测试（TDD — 先写失败测试）

**Files:**
- Create: `tests/getSkillSourceDir.test.mjs`
- Modify: `package.json`（仅添加 `test` 脚本）

- [ ] **Step 1: 创建测试文件**

Create `tests/getSkillSourceDir.test.mjs`:

```javascript
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getSkillSourceDir } from '../dist/utils.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(__dirname, '..');

test('getSkillSourceDir points to packages/lcap-frontend-library', () => {
  const expected = path.join(packageRoot, 'packages', 'lcap-frontend-library');
  assert.equal(getSkillSourceDir(), expected);
});

test('skill source directory contains SKILL.md', () => {
  const skillMd = path.join(getSkillSourceDir(), 'SKILL.md');
  assert.equal(fs.existsSync(skillMd), true, `missing: ${skillMd}`);
});
```

- [ ] **Step 2: 在 package.json 添加 test 脚本**

在 `scripts` 中添加（其他 scripts 暂不动）：

```json
"test": "npm run build && node --test tests/"
```

- [ ] **Step 3: 运行测试确认失败**

Run:
```bash
npm test
```

Expected: FAIL — `getSkillSourceDir()` 仍返回 `.../skill`，与 expected 不匹配

- [ ] **Step 4: Commit**

```bash
git add tests/getSkillSourceDir.test.mjs package.json
git commit -m "test: add getSkillSourceDir regression tests"
```

---

### Task 3: 更新 getSkillSourceDir 实现

**Files:**
- Modify: `src/utils.ts:31-34`

- [ ] **Step 1: 修改 getSkillSourceDir**

将 `src/utils.ts` 第 31-34 行替换为：

```typescript
export function getSkillSourceDir(): string {
  return path.resolve(__dirname, '..', 'packages', 'lcap-frontend-library');
}
```

- [ ] **Step 2: 运行测试确认通过**

Run:
```bash
npm test
```

Expected: 2 tests passed

- [ ] **Step 3: Commit**

```bash
git add src/utils.ts
git commit -m "fix: resolve skill source from packages/lcap-frontend-library"
```

---

### Task 4: 更新 package.json 发布配置

**Files:**
- Modify: `package.json`

- [ ] **Step 1: 更新 files 和 scripts**

完整 `package.json` scripts 和 files 段：

```json
  "files": [
    "dist",
    "bin",
    "packages/lcap-frontend-library"
  ],
  "scripts": {
    "build": "tsc",
    "prepare": "npm run build",
    "prepublishOnly": "npm run build",
    "test": "npm run build && node --test tests/",
    "publish:dry-run": "npm pack --dry-run",
    "publish:npm": "npm publish"
  },
```

确认 `sync-skill` 脚本已删除。

- [ ] **Step 2: 验证 dry-run 打包内容**

Run:
```bash
npm run publish:dry-run 2>&1 | tee /tmp/pack-output.txt
grep 'packages/lcap-frontend-library/SKILL.md' /tmp/pack-output.txt
grep 'skill/' /tmp/pack-output.txt && echo "UNEXPECTED skill/ in tarball" && exit 1 || echo "OK: no skill/ in tarball"
```

Expected: 第一行 grep 匹配成功；第二行输出 `OK: no skill/ in tarball`

- [ ] **Step 3: Commit**

```bash
git add package.json
git commit -m "feat: add publish scripts and update npm files field"
```

---

### Task 5: 更新 README.md

**Files:**
- Modify: `README.md`

- [ ] **Step 1: 更新项目结构目录树（约第 85-103 行）**

将 `├── skill/` 块替换为：

```markdown
├── packages/
│   └── lcap-frontend-library/       # AI Skill 内容（随包分发，可直接复制分享）
│       ├── SKILL.md                 # 顶层路由分发器
│       ├── LEARNINGS.md             # 经验库
│       ├── commands/                # 13 个阶段命令
│       ├── workflows/               # 流程编排（create/evolve/migrate/harness）
│       ├── references/              # 领域知识库
│       ├── templates/               # 输出格式模板
│       └── scripts/                 # 脚手架脚本（bash + node）
```

- [ ] **Step 2: 更新分发模型（约第 113-126 行）**

替换为：

```markdown
### 分发模型

```
packages/lcap-frontend-library/     ← Skill 内容（仓库内直接维护）
        │  npx lcap-frontend-library init/sync
        ▼
用户项目 AI 工具目录
  .claude/skills/lcap-frontend-library/
  .cursor/skills/lcap-frontend-library/
  .codex/skills/lcap-frontend-library/
```

**手动分享：** 复制 `packages/lcap-frontend-library/` 到目标 skill 目录即可，无需重命名。
```

- [ ] **Step 3: 更新 Skill 内容更新 / 发布章节（约第 212-223 行）**

替换为：

```markdown
### Skill 内容维护与发布

Skill 内容直接在 `packages/lcap-frontend-library/` 目录内编辑维护。

```bash
# 编辑 Skill 内容后，验证 CLI 部署
npm run build
node bin/lcap-frontend-library.mjs init --tools cursor

# 发布到 npm
npm version patch              # 手动 bump 版本
npm run publish:dry-run        # 可选：预览 tarball 内容
npm run publish:npm            # 发布
```

用户通过 `npx lcap-frontend-library sync` 获取 npm 更新。
```

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "docs: update README for packages layout and publish scripts"
```

---

### Task 6: 更新 USAGE.md

**Files:**
- Modify: `USAGE.md`

- [ ] **Step 1: 更新工作原理图（第 35 行）**

将：
```
│  npm 包（skill/ 目录）   │   ← 领域知识以 Markdown 形式打包
```
改为：
```
│  npm 包（packages/lcap-frontend-library/）│   ← 领域知识以 Markdown 形式打包
```

- [ ] **Step 2: 更新 §5.1 目录结构（约第 341-342 行）**

将开头的：
```
skill/
```
改为：
```
packages/lcap-frontend-library/
```

目录树内其余子目录结构不变。

- [ ] **Step 3: Commit**

```bash
git add USAGE.md
git commit -m "docs: update USAGE.md skill path references"
```

---

### Task 7: 端到端验证

**Files:** 无新文件

- [ ] **Step 1: 完整构建与测试**

Run:
```bash
npm run build
npm test
```

Expected: build 无错误；2 tests passed

- [ ] **Step 2: 验证 CLI init 部署**

Run:
```bash
rm -rf /tmp/lcap-test-project
mkdir -p /tmp/lcap-test-project
cd /tmp/lcap-test-project
node /Users/zhuanghengheng/my-project/lcap-frontend-library/npm/lcap-frontend-library/bin/lcap-frontend-library.mjs init --tools cursor
test -f .cursor/skills/lcap-frontend-library/SKILL.md && echo "OK: init deployed skill"
```

Expected: `OK: init deployed skill`

- [ ] **Step 3: 验证 CLI sync**

Run:
```bash
cd /tmp/lcap-test-project
node /Users/zhuanghengheng/my-project/lcap-frontend-library/npm/lcap-frontend-library/bin/lcap-frontend-library.mjs sync --tools cursor
test -f .cursor/skills/lcap-frontend-library/SKILL.md && echo "OK: sync succeeded"
```

Expected: `OK: sync succeeded`

- [ ] **Step 4: 验证手动分享路径**

Run:
```bash
rm -rf /tmp/lcap-share-test
mkdir -p /tmp/lcap-share-test/.cursor/skills
cp -R /Users/zhuanghengheng/my-project/lcap-frontend-library/npm/lcap-frontend-library/packages/lcap-frontend-library /tmp/lcap-share-test/.cursor/skills/lcap-frontend-library
test -f /tmp/lcap-share-test/.cursor/skills/lcap-frontend-library/SKILL.md && echo "OK: share copy works without rename"
```

Expected: `OK: share copy works without rename`

- [ ] **Step 5: 清理临时目录**

Run:
```bash
rm -rf /tmp/lcap-test-project /tmp/lcap-share-test
```

---

## Spec 覆盖自检

| Spec 要求 | 对应 Task |
|-----------|-----------|
| 删除 sync-skill | Task 4 |
| skill/ → packages/lcap-frontend-library/ | Task 1 |
| getSkillSourceDir 更新 | Task 2, 3 |
| files 字段更新 | Task 4 |
| publish:dry-run / publish:npm | Task 4 |
| prepublishOnly | Task 4 |
| README 更新 | Task 5 |
| USAGE 更新 | Task 6 |
| 验证清单全部项 | Task 7 |

无遗漏，无 TBD 占位符。
