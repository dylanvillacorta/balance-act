import * as fs from 'fs';
import * as path from 'path';
import { describe, expect, it } from 'vitest';

const ROOT_DIR = path.resolve(__dirname, '../..');

function readTextFile(relativePath: string): string {
  return fs.readFileSync(path.join(ROOT_DIR, relativePath), 'utf8');
}

function getYamlSection(content: string, sectionName: string): string {
  const lines = content.split(/\r?\n/);
  const startIndex = lines.findIndex((line) => line.trim() === `${sectionName}:`);
  if (startIndex === -1) {
    return '';
  }

  const collected: string[] = [];
  for (let i = startIndex + 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() !== '' && !line.startsWith(' ') && !line.startsWith('\t')) {
      break;
    }
    collected.push(line);
  }
  return collected.join('\n');
}

describe('Empaquetado (B7)', () => {
  it('configura electron-builder.yml para NSIS por usuario y portable sin elevación', () => {
    const yml = readTextFile('electron-builder.yml');

    expect(yml).toMatch(/^appId:\s*com\.balanceact\.app$/m);
    expect(yml).toMatch(/^productName:\s*BalanceAct$/m);
    expect(yml).toMatch(/^asar:\s*true$/m);

    const directories = getYamlSection(yml, 'directories');
    expect(directories).toMatch(/^\s+output:\s*release$/m);

    const win = getYamlSection(yml, 'win');
    expect(win).toMatch(/^\s+requestedExecutionLevel:\s*asInvoker$/m);
    expect(win).toMatch(/^\s+icon:\s*build\/icon\.ico$/m);
    expect(win).toMatch(/^\s+-\s*nsis$/m);
    expect(win).toMatch(/^\s+-\s*portable$/m);

    const nsis = getYamlSection(yml, 'nsis');
    expect(nsis).toMatch(/^\s+oneClick:\s*true$/m);
    expect(nsis).toMatch(/^\s+perMachine:\s*false$/m);
    expect(nsis).toMatch(/^\s+allowElevation:\s*false$/m);
    expect(nsis).toMatch(/^\s+artifactName:\s*"\$\{productName\}-Setup-\$\{version\}\.\$\{ext\}"$/m);

    const portable = getYamlSection(yml, 'portable');
    expect(portable).toMatch(/^\s+artifactName:\s*"\$\{productName\}-\$\{version\}-portable\.\$\{ext\}"$/m);
    expect(portable).toMatch(/^\s+requestExecutionLevel:\s*user$/m);
  });

  it('incluye artefactos compilados y excluye tests, docs y mapas de fuente', () => {
    const yml = readTextFile('electron-builder.yml');
    const files = getYamlSection(yml, 'files');

    expect(files).toMatch(/^\s+-\s*dist\/\*\*\/\*$/m);
    expect(files).toMatch(/^\s+-\s*dist-electron\/\*\*\/\*$/m);
    expect(files).toMatch(/^\s+-\s*package\.json$/m);
    expect(files).toMatch(/^\s+-\s*"!\*\*\/\*\.map"$/m);
    expect(files).toMatch(/^\s+-\s*"!tests\/\*\*"$/m);
    expect(files).toMatch(/^\s+-\s*"!docs\/\*\*"$/m);
  });

  it('verifica que build/icon.ico existe y es multi-tamaño hasta 256x256', () => {
    const iconPath = path.join(ROOT_DIR, 'build', 'icon.ico');
    expect(fs.existsSync(iconPath)).toBe(true);

    const buf = fs.readFileSync(iconPath);
    expect(buf.readUInt16LE(0)).toBe(0);
    expect(buf.readUInt16LE(2)).toBe(1);

    const count = buf.readUInt16LE(4);
    expect(count).toBeGreaterThanOrEqual(4);

    const sizes: number[] = [];
    for (let i = 0; i < count; i++) {
      const width = buf[6 + i * 16] || 256;
      sizes.push(width);
    }

    expect(sizes).toContain(16);
    expect(sizes).toContain(32);
    expect(sizes).toContain(48);
    expect(sizes).toContain(256);
  });

  it('ignora release/ en .gitignore y define el entrypoint correcto en package.json', () => {
    const gitignore = readTextFile('.gitignore');
    expect(gitignore).toMatch(/^release\/$/m);

    const pkg = JSON.parse(readTextFile('package.json')) as {
      main?: string;
      scripts?: Record<string, string>;
    };
    expect(pkg.main).toBe('dist-electron/electron/main.js');
    expect(pkg.scripts?.dist).toContain('electron-builder');
  });
});
