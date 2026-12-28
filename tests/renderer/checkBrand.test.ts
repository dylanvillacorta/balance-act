import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  APPROVED_HASHES,
  checkApprovedHashes,
  checkSingleLogoInSrc,
  checkSvgFile,
  checkSvgIntegrity,
} from '../../scripts/check-brand.mjs';

const ROOT_DIR = path.resolve(__dirname, '../..');

const tempDirs: string[] = [];

function makeTempProject(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'balanceact-brand-test-'));
  tempDirs.push(dir);

  fs.mkdirSync(path.join(dir, 'src', 'renderer', 'assets', 'brand'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'build'), { recursive: true });

  fs.copyFileSync(
    path.join(ROOT_DIR, 'src', 'renderer', 'assets', 'brand', 'logo.svg'),
    path.join(dir, 'src', 'renderer', 'assets', 'brand', 'logo.svg'),
  );
  fs.copyFileSync(
    path.join(ROOT_DIR, 'build', 'icon.png'),
    path.join(dir, 'build', 'icon.png'),
  );
  fs.copyFileSync(
    path.join(ROOT_DIR, 'build', 'icon.ico'),
    path.join(dir, 'build', 'icon.ico'),
  );

  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('Control del isologo (C2)', () => {
  it('el repositorio actual pasa los controles 1 a 3', () => {
    expect(checkApprovedHashes(ROOT_DIR, APPROVED_HASHES)).toEqual([]);
    expect(checkSvgFile(ROOT_DIR)).toEqual([]);
    expect(checkSingleLogoInSrc(ROOT_DIR)).toEqual([]);
  });

  it('normaliza saltos de línea CRLF/LF al verificar logo.svg', () => {
    const dir = makeTempProject();
    const logoPath = path.join(dir, 'src', 'renderer', 'assets', 'brand', 'logo.svg');
    const lf = fs.readFileSync(logoPath, 'utf8').replace(/\r\n/g, '\n');
    fs.writeFileSync(logoPath, lf.replace(/\n/g, '\r\n'), 'utf8');

    expect(checkApprovedHashes(dir, APPROVED_HASHES)).toEqual([]);
  });

  it('falla si logo.svg o los íconos fueron alterados', () => {
    const dir = makeTempProject();
    const logoPath = path.join(dir, 'src', 'renderer', 'assets', 'brand', 'logo.svg');
    fs.writeFileSync(logoPath, fs.readFileSync(logoPath, 'utf8') + '<!-- cambio -->', 'utf8');

    const hashErrors = checkApprovedHashes(dir, APPROVED_HASHES);
    expect(hashErrors.length).toBe(1);
    expect(hashErrors[0]).toContain('logo.svg');
  });

  it('falla si logo.svg tiene uniones que pueden formar picos', () => {
    const spikedWithoutLimit =
      '<svg xmlns="http://www.w3.org/2000/svg"><path fill="#E8DCC4" stroke="#E8DCC4" stroke-width="56" stroke-linejoin="miter" d="M0 0L10 10"/></svg>';
    expect(checkSvgIntegrity(spikedWithoutLimit, 'spiked.svg').length).toBeGreaterThan(0);

    const spikedHighLimit =
      '<svg xmlns="http://www.w3.org/2000/svg"><path fill="#E8DCC4" stroke="#E8DCC4" stroke-width="56" stroke-linejoin="miter" stroke-miterlimit="10" d="M0 0L10 10"/></svg>';
    expect(checkSvgIntegrity(spikedHighLimit, 'spiked10.svg').length).toBeGreaterThan(0);

    const safeMiter =
      '<svg xmlns="http://www.w3.org/2000/svg"><path fill="#E8DCC4" stroke="#E8DCC4" stroke-width="56" stroke-linejoin="miter" stroke-miterlimit="2" d="M0 0L10 10"/></svg>';
    expect(checkSvgIntegrity(safeMiter, 'safe.svg')).toEqual([]);

    const safeRound =
      '<svg xmlns="http://www.w3.org/2000/svg"><path fill="#E8DCC4" stroke="#E8DCC4" stroke-width="56" stroke-linejoin="round" d="M0 0L10 10"/></svg>';
    expect(checkSvgIntegrity(safeRound, 'round.svg')).toEqual([]);
  });

  it('falla si logo.svg contiene imágenes, texto, fuentes o enlaces externos', () => {
    const withImage = '<svg xmlns="http://www.w3.org/2000/svg"><image href="x.png"/></svg>';
    expect(checkSvgIntegrity(withImage, 'img.svg').length).toBeGreaterThan(0);

    const withText = '<svg xmlns="http://www.w3.org/2000/svg"><text>BalanceAct</text></svg>';
    expect(checkSvgIntegrity(withText, 'txt.svg').length).toBeGreaterThan(0);

    const withExternal = '<svg xmlns="http://www.w3.org/2000/svg"><path href="https://example.com/a.svg"/></svg>';
    expect(checkSvgIntegrity(withExternal, 'ext.svg').length).toBeGreaterThan(0);
  });

  it('falla si existe un archivo de isologo duplicado en src/', () => {
    const dir = makeTempProject();
    const dupPath = path.join(dir, 'src', 'renderer', 'assets', 'brand', 'logo-header.png');
    fs.writeFileSync(dupPath, 'fake', 'utf8');

    const errors = checkSingleLogoInSrc(dir);
    expect(errors.length).toBe(1);
    expect(errors[0]).toContain('logo-header.png');
  });
});
