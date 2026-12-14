import { defineConfig } from 'vite';

// Empaqueta el preload en un único archivo CommonJS autocontenido.
// Requisito de `sandbox: true`: un preload en sandbox solo puede hacer `require('electron')`
// (y unos pocos módulos integrados), por lo que las importaciones locales
// (p. ej. `src/shared/ipcChannels`) deben quedar incrustadas en el bundle.
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'dist-electron/electron',
    emptyOutDir: false,
    minify: false,
    sourcemap: false,
    lib: {
      entry: 'electron/preload.ts',
      formats: ['cjs'],
      fileName: () => 'preload.js',
    },
    rollupOptions: {
      external: ['electron'],
    },
  },
});
