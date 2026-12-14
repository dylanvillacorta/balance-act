// Arranque de desarrollo: servidor Vite del renderer + proceso Electron apuntando a él.
// Sin dependencias adicionales: usa la API de Vite y el binario de Electron ya instalados.
import { spawn, spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createServer, build } from 'vite';
import electronPath from 'electron';

const tsc = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.electron.json'], {
  stdio: 'inherit',
});
if (tsc.status !== 0) process.exit(tsc.status ?? 1);
await build({ configFile: 'vite.preload.config.ts', logLevel: 'warn' });
writeFileSync('dist-electron/package.json', JSON.stringify({ type: 'commonjs' }));

const server = await createServer();
await server.listen();
const url = server.resolvedUrls?.local[0];
if (!url) {
  console.error('No se pudo resolver la URL del servidor Vite');
  await server.close();
  process.exit(1);
}
server.printUrls();

const child = spawn(electronPath, ['.'], {
  stdio: 'inherit',
  env: { ...process.env, VITE_DEV_SERVER_URL: url },
});

const shutdown = async (code) => {
  await server.close();
  process.exit(code ?? 0);
};
child.on('exit', (code) => void shutdown(code));
process.on('SIGINT', () => child.kill());
process.on('SIGTERM', () => child.kill());
