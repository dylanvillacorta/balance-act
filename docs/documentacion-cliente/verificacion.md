# Verificación técnica — BalanceAct v0.1.5

Registro de la compilación, las pruebas automatizadas, el control del isologo y la compilación documental de la versión `0.1.5`.

## 1. Verificación del código fuente (`balance-act`)

Comandos ejecutados sobre el árbol de trabajo (`0.1.5`):

| Verificación | Comando | Resultado | Detalle observado |
| :--- | :--- | :--- | :--- |
| Instalación de dependencias | `pnpm install --frozen-lockfile` | Correcto (código de salida `0`) | 394 paquetes verificados sin cambios en `pnpm-lock.yaml`. |
| Tipos TypeScript | `pnpm typecheck` | Correcto (código de salida `0`) | `tsc --noEmit` y `tsc -p tsconfig.electron.json --noEmit` sin errores. |
| Pruebas automatizadas | `pnpm test` | Correcto (código de salida `0`) | Vitest v2.1.9 (`vitest run`): **14 archivos de prueba aprobados (14/14)** y **138 pruebas aprobadas (138/138)**. Incluye `tests/renderer/checkBrand.test.ts` (10 pruebas). |
| Compilación de producción | `pnpm build` | Correcto (código de salida `0`) | Vite v5.4.21 generó `dist/` (73 módulos transformados, `logo-*.svg` de 47.72 kB), `dist-electron/electron/preload.js` (2 módulos transformados) y `dist-electron/package.json`. |
| Empaquetado sin instalador | `pnpm run pack` | Correcto (código de salida `0`) | Generado `release/win-unpacked` con `resources/app.asar`. |
| Control del isologo | `pnpm check:brand` | Correcto (código de salida `0`) | `Control del isologo: OK` (huellas SHA-256 incluyendo `docs/diseno/logo-portada.png`, integridad SVG sin picos ni recursos externos, imágenes permitidas en `src/`, portada, 26 figuras y código en los tres submódulos). |
| Control del isologo (release) | `pnpm check:brand --release` | Correcto (código de salida `0`) | `Control del isologo (--release): OK` (submódulos obligatorios y verificación del único `logo-*.svg` dentro de `release/win-unpacked/resources/app.asar`). |

## 2. Ajuste de documentos a la plantilla (v0.1.5)

- **Portada de los tres documentos:** actualizado `img/logo-portada.png` con la copia idéntica de `docs/diseno/logo-portada.png` (`2067×657`, fondo transparente, generado con Electron desde `src/renderer/assets/brand/logo.svg`). Fecha de portada: `Diciembre -- 2026`.
- **Figuras (`Memoria_Descriptiva` y `Manual_de_Usuario`):** actualizadas las 26 figuras (`fig-01` a `fig-26`) desde `docs/capturas/` según la correspondencia aprobada.
- **Código (`Code`):** actualizadas las copias de `src/renderer/components/ScreenHeader.tsx` y `src/renderer/screens/SplashScreen.tsx` (importando `logo.svg`).
- **Memoria Descriptiva — Sección III (Código Fuente), 5 fragmentos ($\le 40$ líneas cada uno):** líneas verificadas sin desplazamientos respecto al repositorio:
  1. `src/shared/deck.ts` (líneas `9--38`, archivo de 333 líneas): 30 líneas.
  2. `src/logic/rules.ts` (líneas `52--86`, archivo de 291 líneas): 35 líneas.
  3. `src/logic/game.ts` (líneas `72--110`, archivo de 153 líneas): 39 líneas.
  4. `src/logic/summary.ts` (líneas `50--84`, archivo de 241 líneas): 35 líneas.
  5. `electron/storage/atomicStore.ts` (líneas `599--626`, archivo de 644 líneas): 28 líneas.

## 3. Compilación de los documentos LaTeX (`docs/documentacion-cliente/`)

Cada submódulo se compiló desde su propia carpeta utilizando `xelatex` (y `biber` en `Memoria_Descriptiva`):

```powershell
xelatex -interaction=nonstopmode -file-line-error -output-directory=build main.tex
biber --input-directory=build --output-directory=build main   # solo Memoria_Descriptiva
xelatex -interaction=nonstopmode -file-line-error -output-directory=build main.tex
xelatex -interaction=nonstopmode -file-line-error -output-directory=build main.tex
```

| Documento | Submódulo / Rama | Páginas | Estado del `.log` y revisión visual del PDF |
| :--- | :--- | :--- | :--- |
| Memoria Descriptiva | `Memoria_Descriptiva` (`balance-act`, commit `3f6d495`) | 28 | Código de salida `0` en todas las pasadas (`x1=0 biber=0 x2=0 x3=0`); 0 errores, 0 citas ni referencias indefinidas, 0 figuras faltantes, 0 caracteres faltantes, 0 cajas *Overfull*. Portada (pág. 1) y páginas con figuras (págs. 6 y 13) revisadas visualmente sin picos en el isologo. Versión `0.1.5` en el texto. |
| Manual de Usuario | `Manual_de_Usuario` (`balance-act`, commit `8f69931`) | 21 | Código de salida `0` en todas las pasadas (`x1=0 x2=0 x3=0`); 0 errores, 0 referencias indefinidas, 0 figuras faltantes, 0 caracteres faltantes, 0 cajas *Overfull*. Portada (pág. 1) y páginas con figuras (págs. 6 y 13) revisadas visualmente sin picos en el isologo. Versión `0.1.5` en el texto y en los nombres de instaladores (`BalanceAct-Setup-0.1.5.exe` y `BalanceAct-0.1.5-portable.exe`). |
| Código Fuente | `Code` (`balance-act`, commit `8e38839`) | 103 | Código de salida `0` en todas las pasadas (`x1=0 x2=0 x3=0`); 0 errores, 0 referencias indefinidas, 0 caracteres faltantes, 0 cajas *Overfull*. Portada (pág. 1) revisada visualmente sin picos en el isologo. Versión `0.1.5` en el texto y copias de `src/` y `electron/` verificadas por `pnpm check:brand`. |
