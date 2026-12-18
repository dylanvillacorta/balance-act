# Verificación técnica — BalanceAct v0.1.4

Registro de la compilación, las pruebas automatizadas y la compilación documental de la versión `0.1.4`.

## 1. Verificación del código fuente (`balance-act`)

Comandos ejecutados sobre el árbol de trabajo (`0.1.4`):

| Verificación | Comando | Resultado | Detalle observado |
| :--- | :--- | :--- | :--- |
| Instalación de dependencias | `pnpm install --frozen-lockfile` | Correcto (código de salida `0`) | 394 paquetes verificados sin cambios en `pnpm-lock.yaml`. |
| Tipos TypeScript | `pnpm typecheck` | Correcto (código de salida `0`) | `tsc --noEmit` y `tsc -p tsconfig.electron.json --noEmit` sin errores. |
| Pruebas automatizadas | `pnpm test` | Correcto (código de salida `0`) | Vitest v2.1.9 (`vitest run`): **12 archivos de prueba aprobados (12/12)** y **126 pruebas aprobadas (126/126)**. |
| Compilación de producción | `pnpm build` | Correcto (código de salida `0`) | Vite v5.4.21 generó `dist/` (74 módulos transformados), `dist-electron/electron/preload.js` (2 módulos transformados) y `dist-electron/package.json`. |
| Arranque de Electron | `electron .` (perfil temporal) | Correcto | La aplicación abrió sin errores en `stdout` ni `stderr`. |
| Empaquetado Windows | `pnpm dist` | Correcto (código de salida `0`) | Generados `release/BalanceAct-Setup-0.1.4.exe` y `release/BalanceAct-0.1.4-portable.exe`. |

## 2. Ajuste de documentos a la plantilla (v0.1.4)

- **Memoria Descriptiva — Introducción:** 4 párrafos sin listas ni subsecciones, **609 palabras** totales (**600 palabras** sin comandos LaTeX; límite $\le 650$). Eliminada la referencia interna por número hacia `sec:conclusiones` al final del cuarto párrafo (conservando la etiqueta `\label{sec:conclusiones}`).
- **Manual de Usuario — Introducción:** 4 párrafos sin listas ni subsecciones, **212 palabras** (límite $\le 225$).
- **Memoria Descriptiva — Sección III (Código Fuente), 5 fragmentos ($\le 40$ líneas cada uno):**
  1. `src/shared/deck.ts` (líneas `9--38`): 30 líneas.
  2. `src/logic/rules.ts` (líneas `52--86`): 35 líneas.
  3. `src/logic/game.ts` (líneas `72--110`): 39 líneas.
  4. `src/logic/summary.ts` (líneas `50--84`): 35 líneas.
  5. `electron/storage/atomicStore.ts` (líneas `599--626`): 28 líneas.

## 3. Compilación de los documentos LaTeX (`docs/documentacion-cliente/`)

Cada submódulo se compiló desde su propia carpeta utilizando `xelatex` y `biber` directamente:

```powershell
xelatex -interaction=nonstopmode -file-line-error -output-directory=build main.tex
biber --input-directory=build --output-directory=build main
xelatex -interaction=nonstopmode -file-line-error -output-directory=build main.tex
xelatex -interaction=nonstopmode -file-line-error -output-directory=build main.tex
```

| Documento | Submódulo / Rama | Páginas | Estado del `.log` y revisión visual del PDF |
| :--- | :--- | :--- | :--- |
| Memoria Descriptiva | `Memoria_Descriptiva` (`balance-act`, commit `6869f1f`) | 28 | Código de salida `0`; 0 errores, 0 citas ni referencias indefinidas, 0 figuras faltantes, 0 caracteres faltantes, 0 cajas *Overfull*. Versión `0.1.4` en el texto; introducción de 4 párrafos y 5 fragmentos en páginas 21–24 revisados visualmente sin cortes anómalos. |
| Manual de Usuario | `Manual_de_Usuario` (`balance-act`, commit `eb93c8c`) | 21 | Código de salida `0`; 0 errores, 0 citas ni referencias indefinidas, 0 figuras faltantes, 0 caracteres faltantes, 0 cajas *Overfull*. Versión `0.1.4` en el texto y nombres de instaladores (`BalanceAct-Setup-0.1.4.exe` y `BalanceAct-0.1.4-portable.exe`). |
| Código Fuente | `Code` (`balance-act`, commit `25395a0`) | 103 | Código de salida `0`; 0 errores, 0 referencias indefinidas, 0 caracteres faltantes, 0 cajas *Overfull*. Versión `0.1.4` en el texto y copias de `src/` y `electron/` verificadas byte a byte sin diferencias. |
