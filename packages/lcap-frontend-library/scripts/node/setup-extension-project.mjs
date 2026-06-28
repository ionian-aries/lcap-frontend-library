#!/usr/bin/env node
/**
 * 扩展依赖库工程初始化：合并 package.json（keywords、Vitest、Playwright devDeps）、
 * 写入 playwright.config.ts、scripts/get-available-port.sh、e2e 目录、合并 .gitignore（Playwright 产物）、注入 Vitest exclude 配置。
 * 用法: node setup-extension-project.mjs <项目根目录>
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, chmodSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const projectDir = process.argv[2];
if (!projectDir) {
  console.error('用法: node setup-extension-project.mjs <项目根目录>');
  process.exit(1);
}

function detectFramework(projectDirPath, pkg) {
  const keywords = (pkg.keywords || []).map((k) => String(k).toLowerCase());
  if (keywords.includes('react')) return 'react';
  if (keywords.includes('vue3')) return 'vue3';
  if (keywords.includes('vue')) return 'vue2';

  for (const name of ['vite.config.mjs', 'vite.config.js']) {
    const vitePath = join(projectDirPath, name);
    if (!existsSync(vitePath)) continue;
    const content = readFileSync(vitePath, 'utf8');
    if (content.includes("framework: 'react'")) return 'react';
    if (content.includes("framework: 'vue3'")) return 'vue3';
    if (content.includes("framework: 'vue2'")) return 'vue2';
  }
  return 'vue3';
}

// ─── 1. package.json ───────────────────────────────────────────────────────────
const pkgPath = join(projectDir, 'package.json');
const raw = readFileSync(pkgPath, 'utf8');
const pkg = JSON.parse(raw);
const framework = detectFramework(projectDir, pkg);

if (!Array.isArray(pkg.keywords)) pkg.keywords = [];
if (!pkg.keywords.includes('AIGC')) pkg.keywords.push('AIGC');

pkg.scripts = pkg.scripts && typeof pkg.scripts === 'object' ? pkg.scripts : {};
pkg.scripts.test = 'vitest run --silent';
pkg.scripts['test:e2e'] =
  "HTTP_PROXY='' http_proxy='' HTTPS_PROXY='' https_proxy='' E2E_PORT=$(bash scripts/get-available-port.sh) playwright test";

pkg.devDependencies =
  pkg.devDependencies && typeof pkg.devDependencies === 'object' ? pkg.devDependencies : {};

const ADD_DEV_DEPENDENCIES = {
  '@playwright/test': '^1.58.2',
  jsdom: '^29.0.0',
};

if (framework === 'vue3') {
  ADD_DEV_DEPENDENCIES['@vue/test-utils'] = '^2.4.6';
} else if (framework === 'vue2') {
  if (!pkg.devDependencies['@vue/test-utils']) {
    ADD_DEV_DEPENDENCIES['@vue/test-utils'] = '^1.3.5';
  }
}

Object.entries(ADD_DEV_DEPENDENCIES).forEach(([name, version]) => {
  if (!pkg.devDependencies[name]) {
    pkg.devDependencies[name] = version;
  }
});

writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

// ─── 2. scripts/get-available-port.sh（从 skill 源文件复制到项目内）────────────
const scriptsDir = join(projectDir, 'scripts');
if (!existsSync(scriptsDir)) mkdirSync(scriptsDir, { recursive: true });

const portScriptSrc = join(__dirname, '..', 'bash', 'get-available-port.sh');
const portScriptDest = join(scriptsDir, 'get-available-port.sh');
writeFileSync(portScriptDest, readFileSync(portScriptSrc, 'utf8'));
chmodSync(portScriptDest, 0o755);

// ─── 3. playwright.config.ts ───────────────────────────────────────────────────
const playwrightConfig = `import { defineConfig, devices } from '@playwright/test';

const port = parseInt(process.env.E2E_PORT || '60000', 10);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  use: { baseURL: \`http://localhost:\${port}\` },
  webServer: {
    command: \`npm run start -- -p \${port}\`,
    url: \`http://localhost:\${port}\`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // channel: 'chrome', // TODO: 配置为系统已安装的浏览器 channel（chrome / msedge 等）
      },
    },
  ],
});
`;

writeFileSync(join(projectDir, 'playwright.config.ts'), playwrightConfig);

// ─── 4. .gitignore（追加 Playwright 产物忽略规则）──────────────────────────────
const gitignorePath = join(projectDir, '.gitignore');
let gitignoreContent = '';
if (existsSync(gitignorePath)) {
  gitignoreContent = readFileSync(gitignorePath, 'utf8');
}
const gitignoreLinesToAdd = [];
if (!gitignoreContent.includes('playwright-report')) gitignoreLinesToAdd.push('playwright-report');
if (!gitignoreContent.includes('test-results')) gitignoreLinesToAdd.push('test-results');
if (gitignoreLinesToAdd.length > 0) {
  const prefix =
    gitignoreContent === '' ? '' : gitignoreContent.endsWith('\n') ? '\n' : '\n\n';
  const header = gitignoreContent.includes('# Playwright') ? '' : '# Playwright\n';
  writeFileSync(
    gitignorePath,
    gitignoreContent + prefix + header + gitignoreLinesToAdd.join('\n') + '\n',
  );
}

// ─── 5. e2e/ 目录（Playwright 测试文件存放位置）───────────────────────────────
const e2eDir = join(projectDir, 'e2e');
if (!existsSync(e2eDir)) mkdirSync(e2eDir, { recursive: true });

const gitkeep = join(e2eDir, '.gitkeep');
if (!existsSync(gitkeep)) writeFileSync(gitkeep, '');

// ─── 6. vite.config: 注入 Vitest exclude 配置 ───────────────────────────
function injectVitestExclude(viteConfigPath) {
  if (!existsSync(viteConfigPath)) return;
  let viteConfig = readFileSync(viteConfigPath, 'utf8');
  if (viteConfig.includes('exclude:')) return;
  const replaced = viteConfig.replace(
    /test:\s*\{[\s\S]*?environment:\s*'jsdom',?\s*\}/,
    `test: {\n      environment: 'jsdom',\n      exclude: ['**/node_modules/**', '**/e2e/**', '**/dist-theme/**'],\n    }`,
  );
  if (replaced !== viteConfig) {
    writeFileSync(viteConfigPath, replaced);
  }
}

injectVitestExclude(join(projectDir, 'vite.config.mjs'));
injectVitestExclude(join(projectDir, 'vite.config.js'));

const frameworkNote =
  framework === 'vue2'
    ? '（vue2：Storybook7 + vite-plugin-vue2；e2e 配置已注入，与 vue3 行为一致）'
    : framework === 'react'
      ? '（react 依赖库暂不在本 skill 脚手架支持范围内）'
      : '（vue3：默认模板）';

console.log(
  `✅ [${framework}] 已写入 playwright.config.ts、scripts/get-available-port.sh、e2e/、.gitignore，并更新 package.json。${frameworkNote}`,
);
