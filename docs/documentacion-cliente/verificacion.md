# Verificación técnica — BalanceAct v0.1.1

Registro de la compilación, las pruebas automatizadas y la compilación documental de la versión `0.1.1`.

## 1. Verificación del código fuente (`balance-act`)

Comandos ejecutados sobre el árbol de trabajo (`0.1.1`):

| Verificación | Comando | Resultado | Detalle observado |
| :--- | :--- | :--- | :--- |
| Instalación de dependencias | `pnpm install --frozen-lockfile` | Correcto (código de salida `0`) | 394 paquetes verificados sin cambios en `pnpm-lock.yaml`. |
| Tipos TypeScript | `pnpm typecheck` | Correcto (código de salida `0`) | `tsc --noEmit` y `tsc -p tsconfig.electron.json --noEmit` sin errores. |
| Pruebas automatizadas | `pnpm test` | Correcto (código de salida `0`) | Vitest v2.1.9 (`vitest run`): **12 archivos de prueba aprobados (12/12)** y **126 pruebas aprobadas (126/126)**. |
| Compilación de producción | `pnpm build` | Correcto (código de salida `0`) | Vite v5.4.21 generó `dist/` (74 módulos transformados), `dist-electron/electron/preload.js` (2 módulos transformados) y `dist-electron/package.json`. |
| Capturas programáticas | `pnpm docs:screenshots` | Correcto (código de salida `0`) | Generadas las 26 capturas en `docs/capturas/` usando perfil temporal aislado. |

## 2. Compilación de los documentos LaTeX (`docs/documentacion-cliente/`)

Cada submódulo se compiló desde su propia carpeta utilizando `xelatex` y `biber` directamente (en lugar de `latexmk`, ya que este requiere Perl, no disponible en el entorno):

```powershell
xelatex -interaction=nonstopmode -file-line-error -output-directory=build main.tex
biber --input-directory=build --output-directory=build main
xelatex -interaction=nonstopmode -file-line-error -output-directory=build main.tex
xelatex -interaction=nonstopmode -file-line-error -output-directory=build main.tex
```

| Documento | Submódulo / Rama | Páginas | Estado del `.log` y revisión visual del PDF |
| :--- | :--- | :--- | :--- |
| Memoria Descriptiva | `Memoria_Descriptiva` (`balance-act`) | 28 | Código de salida `0`; 0 errores, 0 citas ni referencias indefinidas, 0 figuras faltantes, 0 caracteres faltantes, 0 cajas *Overfull*. Portada (`Diciembre -- 2026`), índice con nombres fijos, 26 figuras, 5 listados, tabla de derechos de autor, conclusiones y bibliografía revisados. |
| Manual de Usuario | `Manual_de_Usuario` (`balance-act`) | 21 | Código de salida `0`; 0 errores, 0 citas ni referencias indefinidas, 0 figuras faltantes, 0 caracteres faltantes, 0 cajas *Overfull*. Portada (`Diciembre -- 2026`), índice con nombres fijos y 26 figuras revisados. |
| Código Fuente | `Code` (`balance-act`) | 103 | Código de salida `0`; 0 errores, 0 referencias indefinidas, 0 caracteres faltantes, 0 cajas *Overfull*. Portada (`Diciembre -- 2026`), índice con orden y nombres homogéneos y listados de los 47 archivos funcionales revisados. |

Nota: Las 26 capturas en `docs/capturas/` se revisaron visualmente (todas corresponden a v0.1.1, sin recortes ni errores) y coinciden con las figuras de Memoria y Manual. En la pasada de QA posterior se verificó la paridad estructural con la plantilla de referencia, se revalidaron las 3 fuentes bibliográficas en Europe PMC (`verificacion-referencias.md`), se revisaron visualmente todas las páginas de los tres PDF (`28`, `21` y `103`) tras corregir textos y detalles de formato, y se recompilaron con 0 errores y 0 advertencias. Los tres PDF compilados y los dos instaladores `.exe` se copiaron a `C:\Users\dyfer\Downloads\entrega\balance-act\`.
