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
