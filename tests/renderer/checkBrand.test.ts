import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  APPROVED_HASHES,
  DOC_SUBMODULES,
  IMAGE_EXTENSIONS,
  checkApprovedHashes,
  checkDocsSubmodules,
  checkSingleLogoInSrc,
  checkSvgFile,
  checkSvgIntegrity,
  runBrandCheck,
} from '../../scripts/check-brand.mjs';

const ROOT_DIR = path.resolve(__dirname, '../..');

const tempDirs: string[] = [];

function makeTempProject(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'balanceact-brand-test-'));
  tempDirs.push(dir);

  fs.mkdirSync(path.join(dir, 'src', 'renderer', 'assets', 'brand'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'docs', 'diseno'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'build'), { recursive: true });

  for (const brandFile of ['logo.svg', 'tile-amigos.png', 'tile-descanso.png', 'tile-estudios.png']) {
    fs.copyFileSync(
      path.join(ROOT_DIR, 'src', 'renderer', 'assets', 'brand', brandFile),
      path.join(dir, 'src', 'renderer', 'assets', 'brand', brandFile),
    );
  }
  fs.copyFileSync(
    path.join(ROOT_DIR, 'docs', 'diseno', 'logo-portada.png'),
    path.join(dir, 'docs', 'diseno', 'logo-portada.png'),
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

    const invalidLowLimit =
      '<svg xmlns="http://www.w3.org/2000/svg"><path fill="#E8DCC4" stroke="#E8DCC4" stroke-width="56" stroke-linejoin="miter" stroke-miterlimit="0.5" d="M0 0L10 10"/></svg>';
    expect(checkSvgIntegrity(invalidLowLimit, 'low05.svg').length).toBeGreaterThan(0);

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

  it('falla si falta docs/diseno/logo-portada.png', () => {
    const dir = makeTempProject();
    fs.unlinkSync(path.join(dir, 'docs', 'diseno', 'logo-portada.png'));

    const hashErrors = checkApprovedHashes(dir, APPROVED_HASHES);
    expect(hashErrors.length).toBe(1);
    expect(hashErrors[0]).toContain('docs/diseno/logo-portada.png');
  });

  it('falla si logo-portada.png y las copias de los documentos se reemplazan a la vez por un logo viejo', () => {
    const dir = makeTempProject();
    const oldLogo = Buffer.from('logo-viejo-con-picos');

    fs.writeFileSync(path.join(dir, 'docs', 'diseno', 'logo-portada.png'), oldLogo);
    for (const sub of DOC_SUBMODULES) {
      const subDir = path.join(dir, 'docs', 'documentacion-cliente', sub);
      fs.mkdirSync(path.join(subDir, 'img'), { recursive: true });
      fs.writeFileSync(path.join(subDir, 'main.tex'), '\\documentclass{article}', 'utf8');
      fs.writeFileSync(path.join(subDir, 'img', 'logo-portada.png'), oldLogo);
    }

    // Por sí solo el punto 4 solo compara copias entre sí; el punto 1 debe atrapar el reemplazo simultáneo.
    expect(checkDocsSubmodules(dir, { requireSubmodules: true }).errors).toEqual([]);

    const result = runBrandCheck({ rootDir: dir, release: false });
    expect(result.errors.length).toBe(1);
    expect(result.errors[0]).toContain('docs/diseno/logo-portada.png');
  });

  it('falla si existe un archivo de isologo duplicado en src/', () => {
    const dir = makeTempProject();
    const dupPath = path.join(dir, 'src', 'renderer', 'assets', 'brand', 'logo-header.png');
    fs.writeFileSync(dupPath, 'fake', 'utf8');

    const errors = checkSingleLogoInSrc(dir);
    expect(errors.length).toBe(1);
    expect(errors[0]).toContain('logo-header.png');
  });

  it('falla si existe cualquier imagen no permitida en src/ sin importar su nombre', () => {
    const dir = makeTempProject();
    const marcaPath = path.join(dir, 'src', 'renderer', 'assets', 'brand', 'marca.png');
    const extraTilePath = path.join(dir, 'src', 'renderer', 'assets', 'brand', 'tile-extra.png');
    fs.writeFileSync(marcaPath, 'fake', 'utf8');
    fs.writeFileSync(extraTilePath, 'fake', 'utf8');

    const errors = checkSingleLogoInSrc(dir);
    expect(errors.length).toBe(2);
    expect(errors.some((e) => e.includes('src/renderer/assets/brand/marca.png'))).toBe(true);
    expect(errors.some((e) => e.includes('src/renderer/assets/brand/tile-extra.png'))).toBe(true);
  });

  it('falla con todas las extensiones de imagen, mayúsculas, subcarpetas y dotfiles', () => {
    const dir = makeTempProject();
    const badFiles: string[] = [];

    for (const ext of IMAGE_EXTENSIONS) {
      const rel = `src/renderer/assets/brand/extra${ext}`;
      badFiles.push(rel);
      fs.writeFileSync(path.join(dir, rel), 'fake', 'utf8');
    }

    const edgeCases = [
      'src/renderer/assets/brand/MARCA.PNG',
      'src/renderer/components/subcarpeta/fondo.WEBP',
      'src/renderer/assets/brand/.png',
      'src/assets/tile-amigos.png',
    ];
    for (const rel of edgeCases) {
      badFiles.push(rel);
      const full = path.join(dir, rel);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, 'fake', 'utf8');
    }

    // Archivos que no son imágenes no deben disparar error.
    fs.writeFileSync(path.join(dir, 'src', 'renderer', 'assets', 'brand', 'notas.txt'), 'ok', 'utf8');
    fs.writeFileSync(path.join(dir, 'src', 'renderer', 'assets', 'brand', 'respaldo.png.bak'), 'ok', 'utf8');

    const errors = checkSingleLogoInSrc(dir);
    expect(errors.length).toBe(badFiles.length);
    for (const rel of badFiles) {
      expect(errors.some((e) => e.includes(rel))).toBe(true);
    }
  });
});
