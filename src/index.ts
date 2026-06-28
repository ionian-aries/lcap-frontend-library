import { Command } from 'commander';
import { init } from './init.js';
import { sync } from './sync.js';

export async function main(): Promise<void> {
  const program = new Command();

  program
    .name('lcap-frontend-library')
    .description('LCAP 前端扩展组件库 AI Skill 分发器')
    .version('0.1.0');

  program
    .command('init')
    .description('首次安装：选择工具 → 投放 skill')
    .option('--tools <tools>', '指定工具（逗号分隔）：claude,cursor,codex')
    .option('--global', '安装到全局目录（~/.claude/skills/ 等）')
    .option('--all', '投放到所有支持的工具')
    .action(async (options) => {
      await init(process.cwd(), options);
    });

  program
    .command('sync')
    .description('同步：将包内最新 skill 投放到已记录的工具目录')
    .option('--tools <tools>', '指定工具（逗号分隔），默认使用 init 时的选择')
    .action((options) => {
      sync(process.cwd(), options);
    });

  await program.parseAsync();
}
