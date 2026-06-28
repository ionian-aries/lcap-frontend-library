import fs from 'node:fs';
import path from 'node:path';
import { select, checkbox } from '@inquirer/prompts';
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
} from './utils.js';

export interface InitOptions {
  tools?: string;
  all?: boolean;
  global?: boolean;
}

export async function init(projectDir: string, options: InitOptions): Promise<void> {
  // Determine scope from flags
  let scope: 'global' | 'project' = options.global ? 'global' : 'project';

  // Check if already installed for this scope
  const marker = readMarker(projectDir, scope);
  if (marker) {
    console.log(`⚠ ${SKILL_NAME} 已安装 (v${marker.version})，范围: ${marker.scope}，工具: ${marker.tools.join(', ')}`);
    console.log(`  如需同步最新版本，请使用: npx ${SKILL_NAME} sync`);
    return;
  }

  let tools: string[];

  if (options.all) {
    // --all: select all tools for the determined scope
    tools = scope === 'global' ? Object.keys(GLOBAL_TOOL_PATHS) : Object.keys(TOOL_PATHS);
  } else if (options.tools) {
    // --tools provided: direct execution
    const pathMap = scope === 'global' ? GLOBAL_TOOL_PATHS : TOOL_PATHS;
    tools = options.tools.split(',').map(t => t.trim()).filter(t => t in pathMap);
    if (tools.length === 0) {
      console.error(`错误：无效的工具名。可选: ${Object.keys(pathMap).join(', ')}`);
      process.exit(1);
    }
  } else if (process.stdout.isTTY) {
    // Interactive mode
    scope = await select({
      message: '安装范围',
      choices: [
        { value: 'project' as const, name: '当前项目（推荐）' },
        { value: 'global' as const, name: '全局（所有项目共享）' },
      ],
    });

    const availableTools = scope === 'global'
      ? Object.keys(GLOBAL_TOOL_PATHS)
      : Object.keys(TOOL_PATHS);

    tools = await checkbox({
      message: '选择要安装的 AI 工具（空格选择，回车确认）',
      choices: availableTools.map(t => ({ value: t, name: t, checked: true })),
    });

    if (tools.length === 0) {
      console.error('错误：至少选择一个工具');
      process.exit(1);
    }
  } else {
    // Non-TTY fallback: project-level, all tools
    tools = Object.keys(TOOL_PATHS);
    console.log(`未检测到终端交互，将为所有工具创建: ${tools.join(', ')}`);
  }

  const skillSrc = getSkillSourceDir();
  if (!fs.existsSync(skillSrc)) {
    console.error(`错误：skill 源目录不存在: ${skillSrc}`);
    process.exit(1);
  }

  const version = getPackageVersion();

  // Deploy to each tool
  for (const tool of tools) {
    const targetDir = scope === 'global'
      ? GLOBAL_TOOL_PATHS[tool]
      : path.join(projectDir, TOOL_PATHS[tool]);
    console.log(`  → ${scope === 'global' ? GLOBAL_TOOL_PATHS[tool] : TOOL_PATHS[tool]}/`);
    copyDirRecursive(skillSrc, targetDir);
    chmodScripts(targetDir);
  }

  // Write marker
  writeMarker(projectDir, {
    version,
    tools,
    scope,
    installedAt: new Date().toISOString(),
  });

  console.log(`\n✓ ${SKILL_NAME} v${version} 已安装（${scope === 'global' ? '全局' : '项目级'}）`);
  console.log(`\n使用方式：在 AI 工具中输入 /${SKILL_NAME}`);
}
