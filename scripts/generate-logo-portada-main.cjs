// Entrada Electron para generar docs/diseno/logo-portada.png desde src/renderer/assets/brand/logo.svg.
// Renderiza el SVG en un <canvas> con fondo transparente y proporción original.
/* eslint-disable @typescript-eslint/no-var-requires */
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const svgPath = process.env.BALANCEACT_LOGO_SVG || path.join(root, 'src', 'renderer', 'assets', 'brand', 'logo.svg');
const outPath = process.env.BALANCEACT_LOGO_OUT || path.join(root, 'docs', 'diseno', 'logo-portada.png');
const targetScale = 3; // 689x219 -> 2067x657 (exacta proporción original, >= 1500 px de ancho)

function parseViewBox(svgText) {
  const match = svgText.match(/viewBox\s*=\s*["']\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*["']/i);
  if (!match) {
    throw new Error('logo.svg no contiene un atributo viewBox válido.');
  }
  const width = Number(match[3]);
  const height = Number(match[4]);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error(`viewBox inválido en logo.svg: ${match[0]}`);
  }
  return { width, height };
}

async function run() {
  await app.whenReady();

  const svgText = fs.readFileSync(svgPath, 'utf8');
  const vb = parseViewBox(svgText);
  const outW = Math.round(vb.width * targetScale);
  const outH = Math.round(vb.height * targetScale);
  const svgBase64 = Buffer.from(svgText, 'utf8').toString('base64');

  const win = new BrowserWindow({
    width: 100,
    height: 100,
    show: false,
    transparent: true,
    webPreferences: {
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  await win.loadURL('data:text/html;charset=utf-8,<!doctype html><html><body style="margin:0;background:transparent"></body></html>');

  const dataUrl = await win.webContents.executeJavaScript(`
    (async () => {
      const img = new Image();
      img.src = 'data:image/svg+xml;base64,${svgBase64}';
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('No se pudo decodificar logo.svg en Chromium.'));
      });
      const canvas = document.createElement('canvas');
      canvas.width = ${outW};
      canvas.height = ${outH};
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/png');
    })()
  `, true);

  const prefix = 'data:image/png;base64,';
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith(prefix)) {
    throw new Error('Salida inesperada al generar el PNG de portada.');
  }

  const png = Buffer.from(dataUrl.slice(prefix.length), 'base64');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, png);
  console.log(`logo-portada.png generado: ${outPath} (${outW}x${outH}, ${png.length} bytes)`);

  if (!win.isDestroyed()) {
    win.destroy();
  }
}

run()
  .then(() => app.exit(0))
  .catch((err) => {
    console.error('Error al generar logo-portada.png:', err);
    app.exit(1);
  });
