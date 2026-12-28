# Backlog — BalanceAct

Un solo sprint. Cada ítem se marca `[x]` en la misma rama que lo integra a `develop`. Con todos los ítems completados se
prepara el release sin preguntar (reglas globales de `agent-rules`, §3); solo su publicación espera aprobación (G1).

Fuente funcional y técnica: [`docs/SPECIFICATION.md`](SPECIFICATION.md). Ante una duda de flujo, manda el
[wireframe](wireframe/wireframe-balanceact.html) salvo donde el diseño oficial lo cambia.

La estética visual oficial del diseñador (tablero de Figma [`docs/diseno/`](diseno/README.md), paleta crema/azul/coral/turquesa, tipografía local `Poppins`, logotipo e ícono de aplicación) ya está definida y sirve de referencia para toda la interfaz.

---

## Sprint 1 → v0.1.0

Las olas se ejecutan en orden. Los ítems de una misma ola pueden ir en paralelo porque sus fronteras no se cruzan.

### Ola 1 — Base

- [x] **B0 · Diseño oficial, especificación alineada y backlog.** Incorporación de las 24 pantallas de Figma en
  `docs/diseno/`, íconos oficiales en `build/`, fuentes locales en `src/renderer/assets/fonts/`, alineación de
  `docs/SPECIFICATION.md` y creación de este backlog.
- [x] **B1 · Scaffold.** `package.json` con las dependencias aprobadas y scripts del parágrafo 12, `pnpm-lock.yaml`,
  `tsconfig`, configs de `vite`, `electron-builder.yml`, `.gitignore`, `electron/main.ts` y `preload.ts` mínimos con
  la seguridad del parágrafo 11, `src/shared/types.ts` e `ipcChannels.ts` completos, `src/renderer/main.tsx` y `App.tsx`
  mínimos, tokens CSS del diseño con las fuentes locales y variante de alto contraste y texto grande,
  `src/logic/profileName.ts` con tests y un test de humo.
  *Acepta:* `pnpm install`, `pnpm typecheck`, `pnpm test` y `pnpm build` en verde; `pnpm dev` abre la ventana sin
  errores.

### Ola 2 — Núcleo (paralelo)

- [x] **B2 · Persistencia e IPC.** Frontera: `electron/storage/`, `electron/ipcValidation.ts`, handlers en
  `electron/main.ts`, `electron/preload.ts`, `tests/storage/`.
  *Acepta:* tests con carpeta temporal en los tres escenarios, aislamiento entre perfiles, argumentos inválidos rechazados.
- [x] **B3 · Lógica pura, mazo y retroalimentación.** Frontera: `src/logic/` salvo `profileName.ts`,
  `src/shared/deck.ts` con las 24 cartas, `src/shared/feedback.ts`, `tests/logic/` y `tests/deck/`.
  *Acepta:* cada regla del parágrafo 5 y validación del mazo (cantidad, IDs únicos, rangos) cubiertas por tests.
- [x] **B4 · Interfaz base y navegación.** Frontera: `src/renderer/` salvo `GameScreen` y audio: componentes, diálogo
  modal accesible, hook de estado sobre `window.balanceActApi` y las pantallas `SPLASH`, `USER_SELECT`, `MENU`, `GUIDE`,
  `SETTINGS`, `RECORDS`, `PRE`, `POST` y `RESULTS` según el diseño.
  *Acepta:* navegación completa sin callejones sin salida, teclado completo, ajustes aplicados al instante.

### Ola 3 — Juego

- [x] **B5 · Pantalla GAME y sonido.** Frontera: `src/renderer/screens/GameScreen*`, componentes propios del juego,
  `src/renderer/audio/`.
  *Acepta:* partida completa jugable con mouse y teclado; cerrar en la semana 7 y reabrir ofrece `Continuar · Semana 7 de 16`.

### Ola 4 — Cierre

- [x] **B6 · Capturas programáticas** (`scripts/capture-screenshots*`, `docs/capturas/`).
  *Acepta:* `pnpm docs:screenshots` genera todas las pantallas y estados sin tocar la carpeta real.
- [x] **B7 · Empaquetado** (`electron-builder.yml`, `build/`, `tests/packaging/`).
  *Acepta:* `pnpm dist` genera instalador por usuario y portable con el ícono oficial, sin administrador y con la misma
  carpeta de datos.
- [x] **B8 · QA integral.** Recorrer los criterios de aceptación del parágrafo 14 sobre la app empaquetada en los tres
  escenarios de datos, compararla con `docs/diseno/` y corregir.
  *Acepta:* todos los criterios cumplidos con evidencia.

---

## Correcciones → v0.1.5

- [x] **C1 · Isologo sin picos.** Frontera: `src/renderer/assets/brand/`, `ScreenHeader.tsx`, `SplashScreen.tsx`, las
  reglas `.brand-header-logo` y `.splash-logo` de los estilos, `tests/renderer/` y `docs/capturas/`.
  *Acepta:* se cumple la sección Isologo de [`docs/diseno/README.md`](diseno/README.md#isologo) en `SPLASH` y en todos los
  encabezados, también con texto grande y alto contraste; `logo.png` y `logo-header.png` ya no existen ni se referencian.
- [ ] **C2 · Control del isologo.** Frontera: `scripts/`, `package.json` (solo el script `check:brand`), `tests/`,
  `docs/diseno/logo-portada.png`.
  *Acepta:* se cumple la sección Control del isologo de [`docs/diseno/README.md`](diseno/README.md#control-del-isologo);
  las pruebas demuestran que un isologo con picos, distinto del aprobado o duplicado hace fallar el control.
- [ ] **C3 · Documentos de cliente al día (v0.1.5).** Frontera: `docs/documentacion-cliente/` (submódulos, rama `balance-act`).
  *Acepta:* los tres documentos llevan el logo de portada, las figuras, el código y la versión `0.1.5`; compilan sin
  errores, la portada se revisó en el PDF, `verificacion.md` está actualizado y `pnpm check:brand` termina en verde.
