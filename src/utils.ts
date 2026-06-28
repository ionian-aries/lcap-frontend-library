import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const SKILL_NAME = 'lcap-frontend-library';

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

export const MARKER_FILE = '.lcap-skill.json';

export interface Marker {
  version: string;
  tools: string[];
  scope: 'global' | 'project';
  installedAt: string;
}

export function getSkillSourceDir(): string {
  // skill/ is at package root, two levels up from dist/
  return path.resolve(__dirname, '..', 'skill');
}

export function getPackageVersion(): string {
  const pkgPath = path.resolve(__dirname, '..', 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  return pkg.version;
}

export function getMarkerPath(projectDir: string, scope: 'global' | 'project'): string {
  if (scope === 'global') return path.join(os.homedir(), MARKER_FILE);
  return path.join(projectDir, MARKER_FILE);
}

export function readMarker(projectDir: string, scope?: 'global' | 'project'): Marker | null {
  // If scope is specified, only check that scope
  if (scope) {
    const markerPath = getMarkerPath(projectDir, scope);
    if (!fs.existsSync(markerPath)) return null;
    try {
      return JSON.parse(fs.readFileSync(markerPath, 'utf8'));
    } catch {
      return null;
    }
  }
  // Try project first, then global
  for (const s of ['project', 'global'] as const) {
    const markerPath = getMarkerPath(projectDir, s);
    if (fs.existsSync(markerPath)) {
      try {
        return JSON.parse(fs.readFileSync(markerPath, 'utf8'));
      } catch {
        continue;
      }
    }
  }
  return null;
}

export function writeMarker(projectDir: string, marker: Marker): void {
  const markerPath = getMarkerPath(projectDir, marker.scope);
  fs.writeFileSync(markerPath, JSON.stringify(marker, null, 2) + '\n');
}

export function detectTools(projectDir: string): string[] {
  const detected: string[] = [];
  for (const tool of Object.keys(TOOL_PATHS)) {
    const toolRoot = path.join(projectDir, `.${tool}`);
    if (fs.existsSync(toolRoot)) {
      detected.push(tool);
    }
  }
  return detected;
}

export function copyDirRecursive(src: string, dest: string): void {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export function chmodScripts(skillDir: string): void {
  const bashDir = path.join(skillDir, 'scripts', 'bash');
  if (!fs.existsSync(bashDir)) return;
  const files = fs.readdirSync(bashDir);
  for (const file of files) {
    if (file.endsWith('.sh')) {
      fs.chmodSync(path.join(bashDir, file), 0o755);
    }
  }
}

export function rmDirRecursive(dir: string): void {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
