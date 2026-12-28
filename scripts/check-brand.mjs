// Control automático del isologo y del isotipo de BalanceAct.
// Uso:
//   pnpm check:brand
//   pnpm check:brand --release
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DEFAULT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const APPROVED_HASHES = {
  logoSvgLf: 'd637e536392f391b1eb67c0f8c0caf3b6229f3d4cdfe0cef82db138fc37f9b10',
  logoPortadaPng: '30097e02c9a77ff1b89eab19ca133794f25fc9388b0ba45fcb16151536619b45',
  iconPng: '973cb87f2cfe9447d5206385ea19834d76599675a2bf1bec43da92e6e4532bb5',
  iconIco: 'f84a44f2742192e58d73cbfe2eed26b9f5f6856ca511aa80c0efc80428adbb55',
};

export const IMAGE_EXTENSIONS = [
  '.svg',
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.avif',
  '.bmp',
  '.ico',
];

export const ALLOWED_SRC_IMAGES = [
  'src/renderer/assets/brand/logo.svg',
  'src/renderer/assets/brand/tile-amigos.png',
  'src/renderer/assets/brand/tile-descanso.png',
  'src/renderer/assets/brand/tile-estudios.png',
];

export const DOC_SUBMODULES = ['Memoria_Descriptiva', 'Manual_de_Usuario', 'Code'];

export const FIGURE_TO_CAPTURE = {
  '01': '01-splash.png',
  '02': '02-perfiles.png',
  '03': '03-dialogo-eliminar-perfil.png',
  '04': '06-menu-sin-partida.png',
  '05': '04-menu-con-partida.png',
  '06': '05-dialogo-nueva-partida.png',
  '07': '08-avance-lista.png',
  '08': '09-avance-detalle.png',
  '09': '07-ajustes.png',
  '10': '07b-ajustes-alto-contraste.png',
  '11': '07c-ajustes-texto-grande.png',
  '12': '10-guia-paso-1.png',
  '13': '11-guia-paso-2.png',
  '14': '12-guia-paso-3.png',
  '15': '13-autorreporte-inicial.png',
  '16': '14-juego-decision.png',
  '17': '15-juego-retroalimentacion.png',
  '18': '16-juego-area-en-riesgo.png',
  '19': '17-juego-cierre-minimo.png',
  '20': '18-juego-cierre-maximo.png',
  '21': '19-juego-retroalimentacion-semana-16.png',
  '22': '20-juego-semestre-completo.png',
  '23': '21-autorreporte-final.png',
  '24': '22-resultados.png',
  '25': '23-resultados-detalle.png',
  '26': '24-resultados-semestre-completo.png',
};

export function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export function sha256SvgNormalized(bufOrString) {
  const text = Buffer.isBuffer(bufOrString) ? bufOrString.toString('utf8') : String(bufOrString);
  const normalized = text.replace(/\r\n/g, '\n');
  return sha256Buffer(Buffer.from(normalized, 'utf8'));
}

export function listFilesRecursive(dir, baseDir = dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(full, baseDir));
    } else if (entry.isFile()) {
      results.push(path.relative(baseDir, full).replace(/\\/g, '/'));
    }
  }
  return results.sort();
}

export function isLogoFileName(relOrBasePath) {
  const base = path.basename(relOrBasePath);
  return /(^|[-_])(logo|isologo)/i.test(base);
}

export function isImageFileName(relOrBasePath) {
  const base = path.basename(relOrBasePath).toLowerCase();
  return IMAGE_EXTENSIONS.some((ext) => base.endsWith(ext));
}

/**
 * Punto 1: Huellas SHA-256 de logo.svg (LF), docs/diseno/logo-portada.png, build/icon.png y build/icon.ico.
 */
export function checkApprovedHashes(rootDir = ROOT_DEFAULT, expected = APPROVED_HASHES) {
  const errors = [];
  const checks = [
    { rel: 'src/renderer/assets/brand/logo.svg', expectedHash: expected.logoSvgLf, isSvg: true },
    { rel: 'docs/diseno/logo-portada.png', expectedHash: expected.logoPortadaPng, isSvg: false },
    { rel: 'build/icon.png', expectedHash: expected.iconPng, isSvg: false },
    { rel: 'build/icon.ico', expectedHash: expected.iconIco, isSvg: false },
  ];

  for (const item of checks) {
    const fullPath = path.join(rootDir, item.rel);
    if (!fs.existsSync(fullPath)) {
      errors.push(`[hash] Falta archivo de marca: ${item.rel}`);
      continue;
    }
    const buf = fs.readFileSync(fullPath);
    const actual = item.isSvg ? sha256SvgNormalized(buf) : sha256Buffer(buf);
    if (actual !== item.expectedHash) {
      errors.push(
        `[hash] Huella no coincide en ${item.rel}: esperada ${item.expectedHash}, actual ${actual}`,
      );
    }
  }

  return errors;
}

/**
 * Punto 2: En logo.svg ninguna unión del contorno puede formar picos,
 * y no hay imágenes, fuentes ni archivos externos.
 */
export function checkSvgIntegrity(svgContent, label = 'src/renderer/assets/brand/logo.svg') {
  const errors = [];

  // Prohibir elementos externos, embebidos o de texto/fuente
  const forbiddenTagPatterns = [
    { re: /<\s*image\b/i, msg: 'contiene elemento <image>' },
    { re: /<\s*text\b/i, msg: 'contiene elemento <text>' },
    { re: /<\s*tspan\b/i, msg: 'contiene elemento <tspan>' },
    { re: /<\s*font\b/i, msg: 'contiene elemento <font>' },
    { re: /<\s*font-face\b/i, msg: 'contiene elemento <font-face>' },
    { re: /<\s*foreignObject\b/i, msg: 'contiene elemento <foreignObject>' },
    { re: /<\s*script\b/i, msg: 'contiene elemento <script>' },
    { re: /<\s*use\b/i, msg: 'contiene elemento <use>' },
    { re: /@font-face/i, msg: 'contiene regla @font-face' },
    { re: /@import/i, msg: 'contiene regla @import' },
    { re: /\b(?:xlink:)?href\s*=/i, msg: 'contiene atributo href/xlink:href' },
    { re: /\bdata:/i, msg: 'contiene URI data:' },
  ];

  for (const rule of forbiddenTagPatterns) {
    if (rule.re.test(svgContent)) {
      errors.push(`[svg] ${label} ${rule.msg}`);
    }
  }

  // Verificar que no haya URLs externas (salvo el namespace oficial SVG)
  const urlMatches = svgContent.match(/https?:\/\/[^\s"'<>]+/gi) || [];
  for (const url of urlMatches) {
    if (url !== 'http://www.w3.org/2000/svg') {
      errors.push(`[svg] ${label} referencia URL externa: ${url}`);
    }
  }

  // Verificar uniones de trazo (stroke-linejoin / stroke-miterlimit) en cada etiqueta con trazo
  const tagRegex = /<([a-zA-Z][\w:-]*)(\s[^>]*?)?\/?>/g;
  let match;
  while ((match = tagRegex.exec(svgContent)) !== null) {
    const tagName = match[1];
    const attrs = match[2] || '';

    const hasStroke = /\bstroke\s*=\s*["'](?!none\b)[^"']+["']/i.test(attrs) ||
      /\bstyle\s*=\s*["'][^"']*\bstroke\s*:\s*(?!none\b)[^;"']+/i.test(attrs);
    const hasJoinAttr = /\bstroke-linejoin\s*=/i.test(attrs) ||
      /\bstyle\s*=\s*["'][^"']*\bstroke-linejoin\s*:/i.test(attrs);
    const hasMiterAttr = /\bstroke-miterlimit\s*=/i.test(attrs) ||
      /\bstyle\s*=\s*["'][^"']*\bstroke-miterlimit\s*:/i.test(attrs);

    if (!hasStroke && !hasJoinAttr && !hasMiterAttr) {
      continue;
    }

    // Un <rect> con esquinas redondeadas (rx o ry > 0) no forma picos por unión miter.
    if (tagName.toLowerCase() === 'rect' && !hasJoinAttr && !hasMiterAttr) {
      const rxMatch = attrs.match(/\brx\s*=\s*["']([-\d.]+)["']/i);
      const ryMatch = attrs.match(/\bry\s*=\s*["']([-\d.]+)["']/i);
      const rx = rxMatch ? Number(rxMatch[1]) : 0;
      const ry = ryMatch ? Number(ryMatch[1]) : 0;
      if (rx > 0 || ry > 0) {
        continue;
      }
    }

    // Un círculo o elipse no tiene esquinas en ángulo que formen picos.
    if ((tagName.toLowerCase() === 'circle' || tagName.toLowerCase() === 'ellipse') && !hasJoinAttr && !hasMiterAttr) {
      continue;
    }

    const joinMatch = attrs.match(/\bstroke-linejoin\s*=\s*["']([^"']+)["']/i) ||
      attrs.match(/\bstyle\s*=\s*["'][^"']*\bstroke-linejoin\s*:\s*([^;"'\s]+)/i);
    const miterMatch = attrs.match(/\bstroke-miterlimit\s*=\s*["']([^"']+)["']/i) ||
      attrs.match(/\bstyle\s*=\s*["'][^"']*\bstroke-miterlimit\s*:\s*([^;"'\s]+)/i);

    const join = joinMatch ? joinMatch[1].trim().toLowerCase() : 'miter';
    if (join === 'miter') {
      if (!miterMatch) {
        errors.push(`[svg] ${label} <${tagName}> usa stroke-linejoin="miter" sin stroke-miterlimit seguro (máx. 2).`);
      } else {
        const miterVal = Number(miterMatch[1]);
        if (!Number.isFinite(miterVal) || miterVal < 1 || miterVal > 2) {
          errors.push(`[svg] ${label} <${tagName}> tiene stroke-miterlimit=${miterMatch[1]} (debe estar entre 1 y 2), puede formar picos.`);
        }
      }
    } else if (join !== 'round' && join !== 'bevel') {
      errors.push(`[svg] ${label} <${tagName}> tiene stroke-linejoin inválido: ${join}`);
    }
  }

  return errors;
}

export function checkSvgFile(rootDir = ROOT_DEFAULT) {
  const rel = 'src/renderer/assets/brand/logo.svg';
  const fullPath = path.join(rootDir, rel);
  if (!fs.existsSync(fullPath)) {
    return [`[svg] Falta archivo: ${rel}`];
  }
  return checkSvgIntegrity(fs.readFileSync(fullPath, 'utf8'), rel);
}

/**
 * Punto 3: Las únicas imágenes permitidas en src/ son logo.svg y las tres fichas tile-*.png.
 */
export function checkSingleLogoInSrc(rootDir = ROOT_DEFAULT) {
  const srcDir = path.join(rootDir, 'src');
  if (!fs.existsSync(srcDir)) {
    return ['[src] No existe la carpeta src/.'];
  }
  const files = listFilesRecursive(srcDir, rootDir);
  const imageFiles = files.filter((rel) => isImageFileName(rel));
  const allowedSet = new Set(ALLOWED_SRC_IMAGES);
  const expected = 'src/renderer/assets/brand/logo.svg';
  const errors = [];

  if (!imageFiles.includes(expected)) {
    errors.push(`[src] Falta el isologo único esperado: ${expected}`);
  }
  for (const file of imageFiles) {
    if (!allowedSet.has(file)) {
      errors.push(`[src] Imagen no permitida en src/: ${file}`);
    }
  }

  return errors;
}

/**
 * Punto 4: Documentos de cliente (logo de portada, figuras y código transcrito).
 */
export function checkDocsSubmodules(rootDir = ROOT_DEFAULT, { requireSubmodules = false } = {}) {
  const errors = [];
  const warnings = [];

  const portadaRefPath = path.join(rootDir, 'docs', 'diseno', 'logo-portada.png');
  const portadaRefExists = fs.existsSync(portadaRefPath);
  const portadaRefHash = portadaRefExists ? sha256Buffer(fs.readFileSync(portadaRefPath)) : null;

  for (const sub of DOC_SUBMODULES) {
    const subDir = path.join(rootDir, 'docs', 'documentacion-cliente', sub);
    const mainTex = path.join(subDir, 'main.tex');
    if (!fs.existsSync(subDir) || !fs.existsSync(mainTex)) {
      const msg = `Submódulo no descargado: docs/documentacion-cliente/${sub}`;
      if (requireSubmodules) {
        errors.push(`[docs] ${msg}`);
      } else {
        warnings.push(`[docs] Aviso: ${msg} (se omite la comprobación de este submódulo).`);
      }
      continue;
    }

    // 4a. Logo de portada idéntico a docs/diseno/logo-portada.png
    const docLogoPath = path.join(subDir, 'img', 'logo-portada.png');
    if (!portadaRefExists) {
      errors.push('[docs] Falta docs/diseno/logo-portada.png');
    } else if (!fs.existsSync(docLogoPath)) {
      errors.push(`[docs] Falta docs/documentacion-cliente/${sub}/img/logo-portada.png`);
    } else {
      const docLogoHash = sha256Buffer(fs.readFileSync(docLogoPath));
      if (docLogoHash !== portadaRefHash) {
        errors.push(`[docs] docs/documentacion-cliente/${sub}/img/logo-portada.png difiere de docs/diseno/logo-portada.png`);
      }
    }

    // 4b. Figuras fig-NN-*.png idénticas a docs/capturas/
    const imgDir = path.join(subDir, 'img');
    if (fs.existsSync(imgDir)) {
      const imgs = fs.readdirSync(imgDir).filter((f) => /^fig-\d{2}-.*\.png$/i.test(f));
      for (const figName of imgs) {
        const nn = figName.match(/^fig-(\d{2})-/i)[1];
        const expectedCapture = FIGURE_TO_CAPTURE[nn];
        if (!expectedCapture) {
          errors.push(`[docs] Figura sin correspondencia definida: docs/documentacion-cliente/${sub}/img/${figName}`);
          continue;
        }
        const capPath = path.join(rootDir, 'docs', 'capturas', expectedCapture);
        if (!fs.existsSync(capPath)) {
          errors.push(`[docs] Falta captura de referencia docs/capturas/${expectedCapture} para ${sub}/img/${figName}`);
          continue;
        }
        const figHash = sha256Buffer(fs.readFileSync(path.join(imgDir, figName)));
        const capHash = sha256Buffer(fs.readFileSync(capPath));
        if (figHash !== capHash) {
          errors.push(
            `[docs] docs/documentacion-cliente/${sub}/img/${figName} difiere de docs/capturas/${expectedCapture}`,
          );
        }
      }
    }

    // 4c. Código transcrito (src/ y electron/) igual al del repositorio
    for (const codeDirName of ['src', 'electron']) {
      const subCodeDir = path.join(subDir, codeDirName);
      if (!fs.existsSync(subCodeDir)) continue;
      const subCodeFiles = listFilesRecursive(subCodeDir, subDir);
      for (const rel of subCodeFiles) {
        const repoFile = path.join(rootDir, rel);
        const docFile = path.join(subDir, rel);
        if (!fs.existsSync(repoFile)) {
          errors.push(`[docs] docs/documentacion-cliente/${sub}/${rel} no existe en el repositorio.`);
          continue;
        }
        const repoNorm = fs.readFileSync(repoFile, 'utf8').replace(/\r\n/g, '\n');
        const docNorm = fs.readFileSync(docFile, 'utf8').replace(/\r\n/g, '\n');
        if (repoNorm !== docNorm) {
          errors.push(`[docs] docs/documentacion-cliente/${sub}/${rel} difiere de ${rel}`);
        }
      }
    }
  }

  return { errors, warnings };
}

/**
 * Lee la cabecera y permite extraer archivos de un archivo ASAR sin dependencias externas.
 */
export function readAsarArchive(asarPath) {
  const buf = fs.readFileSync(asarPath);
  if (buf.length < 16) {
    throw new Error(`ASAR inválido o truncado: ${asarPath}`);
  }
  const headerPickleSize = buf.readUInt32LE(4);
  const headerSize = buf.readUInt32LE(8);
  const jsonLength = buf.readUInt32LE(12);
  const jsonStart = 16;
  const jsonEnd = jsonStart + jsonLength;
  if (jsonEnd > buf.length || headerSize <= 0) {
    throw new Error(`Cabecera ASAR inválida en: ${asarPath}`);
  }
  const header = JSON.parse(buf.subarray(jsonStart, jsonEnd).toString('utf8'));
  const dataOffset = 8 + headerPickleSize;

  const entries = [];
  function walk(node, prefix) {
    if (!node || !node.files) return;
    for (const [name, meta] of Object.entries(node.files)) {
      const rel = prefix ? `${prefix}/${name}` : name;
      if (meta.files) {
        walk(meta, rel);
      } else {
        entries.push({ path: rel, size: Number(meta.size), offset: meta.offset, unpacked: Boolean(meta.unpacked) });
      }
    }
  }
  walk(header, '');

  function readFile(entry) {
    if (entry.unpacked) {
      return fs.readFileSync(path.join(`${asarPath}.unpacked`, entry.path));
    }
    const start = dataOffset + Number(entry.offset);
    return buf.subarray(start, start + entry.size);
  }

  return { entries, readFile };
}

/**
 * Punto 5 (--release): Verifica que release/win-unpacked contiene como único isologo el aprobado.
 */
export function checkPackagedRelease(rootDir = ROOT_DEFAULT, expected = APPROVED_HASHES) {
  const errors = [];
  const unpackedDir = path.join(rootDir, 'release', 'win-unpacked');
  const asarPath = path.join(unpackedDir, 'resources', 'app.asar');

  if (!fs.existsSync(unpackedDir)) {
    return ['[release] No existe release/win-unpacked. Ejecute primero: pnpm run pack'];
  }
  if (!fs.existsSync(asarPath)) {
    return ['[release] No existe release/win-unpacked/resources/app.asar.'];
  }

  let asar;
  try {
    asar = readAsarArchive(asarPath);
  } catch (err) {
    return [`[release] Error al leer ${asarPath}: ${err.message}`];
  }

  const logoEntries = asar.entries.filter((e) => isLogoFileName(e.path));
  if (logoEntries.length === 0) {
    errors.push('[release] No se encontró ningún archivo de isologo dentro de app.asar.');
  } else {
    if (logoEntries.length > 1) {
      errors.push(
        `[release] Hay más de un archivo de isologo dentro de app.asar: ${logoEntries.map((e) => e.path).join(', ')}`,
      );
    }
    for (const entry of logoEntries) {
      if (!entry.path.toLowerCase().endsWith('.svg')) {
        errors.push(`[release] El isologo empaquetado no es SVG: ${entry.path}`);
        continue;
      }
      const content = asar.readFile(entry);
      const actualHash = sha256SvgNormalized(content);
      if (actualHash !== expected.logoSvgLf) {
        errors.push(
          `[release] Isologo en app.asar (${entry.path}) no coincide con el aprobado: esperada ${expected.logoSvgLf}, actual ${actualHash}`,
        );
      }
      errors.push(...checkSvgIntegrity(content.toString('utf8'), `app.asar:${entry.path}`));
    }
  }

  // Verificar que no haya isologos sueltos en release/win-unpacked fuera de app.asar
  const looseFiles = listFilesRecursive(unpackedDir, unpackedDir).filter(
    (rel) => isLogoFileName(rel) && !rel.startsWith('resources/app.asar.unpacked/'),
  );
  for (const rel of looseFiles) {
    errors.push(`[release] Archivo de isologo inesperado fuera de app.asar: release/win-unpacked/${rel}`);
  }

  return errors;
}

export function runBrandCheck({ rootDir = ROOT_DEFAULT, release = false } = {}) {
  const errors = [];
  const warnings = [];

  errors.push(...checkApprovedHashes(rootDir));
  errors.push(...checkSvgFile(rootDir));
  errors.push(...checkSingleLogoInSrc(rootDir));

  const docs = checkDocsSubmodules(rootDir, { requireSubmodules: release });
  errors.push(...docs.errors);
  warnings.push(...docs.warnings);

  if (release) {
    errors.push(...checkPackagedRelease(rootDir));
  }

  return { errors, warnings };
}

// Ejecución directa como CLI
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const release = process.argv.includes('--release');
  const { errors, warnings } = runBrandCheck({ rootDir: ROOT_DEFAULT, release });
  for (const warn of warnings) {
    console.warn(warn);
  }
  if (errors.length > 0) {
    console.error(`Control del isologo FALLÓ (${errors.length} error(es)):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }
  console.log(
    release
      ? 'Control del isologo (--release): OK'
      : 'Control del isologo: OK',
  );
}
