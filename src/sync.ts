import fs from 'node:fs';
import path from 'node:path';
import {
  TOOL_PATHS,
  GLOBAL_TOOL_PATHS,
  SKILL_NAME,
  getSkillSourceDir,
  getPackageVersion,
  readMarker,
  writeMarker,
  copyDirRecursive,
  chmodScripts,
  rmDirRecursive,
} from './utils.js';

export interface SyncOptions {
  tools?: string;
}

export function sync(projectDir: string, options: SyncOptions): void {
  const marker = readMarker(projectDir);
  if (!marker) {
    console.error(`错误：未找到 .lcap-skill.json，请先执行: npx ${SKILL_NAME} init`);
    process.exit(1);
  }

  const scope = marker.scope || 'project';
  const pathMap = scope === 'global' ? GLOBAL_TOOL_PATHS : TOOL_PATHS;

  // Determine target tools
  let tools: string[];
  if (options.tools) {
    tools = options.tools.split(',').map(t => t.trim()).filter(t => t in pathMap);
    if (tools.length === 0) {
      console.error(`错误：无效的工具名。可选: ${Object.keys(pathMap).join(', ')}`);
      process.exit(1);
    }
  } else {
    tools = marker.tools;
  }

  const skillSrc = getSkillSourceDir();
  if (!fs.existsSync(skillSrc)) {
    console.error(`错误：skill 源目录不存在: ${skillSrc}`);
    process.exit(1);
  }

  const oldVersion = marker.version;
  const newVersion = getPackageVersion();

  for (const tool of tools) {
    const targetDir = scope === 'global'
      ? GLOBAL_TOOL_PATHS[tool]
      : path.join(projectDir, TOOL_PATHS[tool]);

    // Backup LEARNINGS.md if it exists and has user content
    const learningsPath = path.join(targetDir, 'LEARNINGS.md');
    let learningsBackup: string | null = null;
    if (fs.existsSync(learningsPath)) {
      const content = fs.readFileSync(learningsPath, 'utf8');
      if (content.includes('### LEARN-')) {
        learningsBackup = content;
      }
    }

    // Remove old skill directory
    rmDirRecursive(targetDir);

    // Copy fresh skill
    const displayPath = scope === 'global' ? GLOBAL_TOOL_PATHS[tool] : TOOL_PATHS[tool];
    console.log(`  → ${displayPath}/`);
    copyDirRecursive(skillSrc, targetDir);
    chmodScripts(targetDir);

    // Restore LEARNINGS.md
    if (learningsBackup) {
      fs.writeFileSync(learningsPath, learningsBackup);
      console.log(`    ↳ LEARNINGS.md 已保留（含用户记录）`);
    }
  }

  // Update marker
  writeMarker(projectDir, {
    version: newVersion,
    tools,
    scope,
    installedAt: new Date().toISOString(),
  });

  if (oldVersion !== newVersion) {
    console.log(`\n✓ synced v${oldVersion} → v${newVersion}`);
  } else {
    console.log(`\n✓ synced (v${newVersion}，内容已同步)`);
  }
}
