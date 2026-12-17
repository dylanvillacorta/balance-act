# Verificación técnica — BalanceAct v0.1.3

Registro de la compilación, las pruebas automatizadas y la compilación documental de la versión `0.1.3`.

## 1. Verificación del código fuente (`balance-act`)

Comandos ejecutados sobre el árbol de trabajo (`0.1.3`):

| Verificación | Comando | Resultado | Detalle observado |
| :--- | :--- | :--- | :--- |
| Instalación de dependencias | `pnpm install --frozen-lockfile` | Correcto (código de salida `0`) | 394 paquetes verificados sin cambios en `pnpm-lock.yaml`. |
| Tipos TypeScript | `pnpm typecheck` | Correcto (código de salida `0`) | `tsc --noEmit` y `tsc -p tsconfig.electron.json --noEmit` sin errores. |
| Pruebas automatizadas | `pnpm test` | Correcto (código de salida `0`) | Vitest v2.1.9 (`vitest run`): **12 archivos de prueba aprobados (12/12)** y **126 pruebas aprobadas (126/126)**. |
| Compilación de producción | `pnpm build` | Correcto (código de salida `0`) | Vite v5.4.21 generó `dist/` (74 módulos transformados), `dist-electron/electron/preload.js` (2 módulos transformados) y `dist-electron/package.json`. |
| Capturas programáticas | `pnpm docs:screenshots` | Vigentes (verificadas contra `docs/capturas/` y `img/` de los submódulos) | Las capturas del menú (`fig-04` y `fig-05`) son idénticas byte a byte a `docs/capturas/06-menu-sin-partida.png` y `docs/capturas/04-menu-con-partida.png` (sin aviso de alcance en el menú). |

## 2. Compilación de los documentos LaTeX (`docs/documentacion-cliente/`)

Cada submódulo se compiló desde su propia carpeta utilizando `xelatex` y `biber` directamente:

```powershell
xelatex -interaction=nonstopmode -file-line-error -output-directory=build main.tex
biber --input-directory=build --output-directory=build main
xelatex -interaction=nonstopmode -file-line-error -output-directory=build main.tex
xelatex -interaction=nonstopmode -file-line-error -output-directory=build main.tex
```

| Documento | Submódulo / Rama | Páginas | Estado del `.log` y revisión visual del PDF |
| :--- | :--- | :--- | :--- |
| Memoria Descriptiva | `Memoria_Descriptiva` (`balance-act`, commit `fb490c3`) | 28 | Código de salida `0`; 0 errores, 0 citas ni referencias indefinidas, 0 figuras faltantes, 0 caracteres faltantes, 0 cajas *Overfull*. Versión `0.1.3` en el texto, menú sin aviso de alcance no clínico y figuras `fig-04`, `fig-05` y `fig-06` revisadas visualmente. |
| Manual de Usuario | `Manual_de_Usuario` (`balance-act`, commit `1ee2bdd`) | 21 | Código de salida `0`; 0 errores, 0 citas ni referencias indefinidas, 0 figuras faltantes, 0 caracteres faltantes, 0 cajas *Overfull*. Versión `0.1.3` en el texto y nombres de instaladores (`BalanceAct-Setup-0.1.3.exe` y `BalanceAct-0.1.3-portable.exe`), menú sin aviso de alcance no clínico y figuras `fig-04`, `fig-05` y `fig-06` revisadas visualmente. |
| Código Fuente | `Code` (`balance-act`, commit `185cbb6`) | 103 | Código de salida `0`; 0 errores, 0 referencias indefinidas, 0 caracteres faltantes, 0 cajas *Overfull*. Versión `0.1.3` en el texto y copias de `src/` y `electron/` (incluido `src/renderer/screens/MenuScreen.tsx`) verificadas byte a byte sin diferencias. |
