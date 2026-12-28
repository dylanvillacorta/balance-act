// Genera docs/diseno/logo-portada.png desde src/renderer/assets/brand/logo.svg usando Electron.
// Uso: node scripts/generate-logo-portada.mjs
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';

const require = createRequire(import.meta.url);
const electronPath = require('electron');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'balanceact-portada-'));

const child = spawn(
  electronPath,
  [path.join(root, 'scripts', 'generate-logo-portada-main.cjs')],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      BALANCEACT_DATA_DIR: path.join(tmpProfile, 'Local', 'BalanceAct'),
    },
  },
);

function cleanup() {
  try {
    fs.rmSync(tmpProfile, { recursive: true, force: true });
  } catch {
    // ignore
  }
}

child.on('error', (err) => {
  cleanup();
  console.error('Error al lanzar Electron:', err);
  process.exit(1);
});

child.on('exit', (code) => {
  cleanup();
  process.exit(code ?? 1);
});
