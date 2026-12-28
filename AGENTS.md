# AGENTS.md

Este archivo complementa las reglas globales de `agent-rules` (instaladas en `~/.claude/CLAUDE.md` y `~/.gemini/GEMINI.md`)
y solo contiene lo específico de **BalanceAct**, que prevalece en lo específico. Las 3 puertas (G1–G3) y la sección
*Prohibido* globales no se relajan aquí.

---

# Parte II — Este repositorio: BalanceAct

## 5. Fuentes de verdad

| Documento | Contiene |
| :--- | :--- |
| [`README.md`](README.md) | Descripción ejecutiva: qué es y para qué sirve. Sin detalles técnicos. |
| [`docs/SPECIFICATION.md`](docs/SPECIFICATION.md) | Todo lo técnico y funcional: stack y dependencias aprobadas, pantallas, reglas, datos, persistencia, convenciones de código y empaquetado. |
| [`docs/BACKLOG.md`](docs/BACKLOG.md) | Backlog con un sprint. Cada ítem se marca como completado en la misma rama que lo integra; con todos completados se prepara el release (reglas globales de `agent-rules`, §3). |
| [`docs/diseno/`](docs/diseno/README.md) | Diseño oficial de Figma (24 pantallas, paleta, tipografía y recursos). Manda en estética y disposición. |
| [`docs/wireframe/wireframe-balanceact.html`](docs/wireframe/wireframe-balanceact.html) | Referencia de flujo e interfaz funcional en lo que no contradiga al diseño oficial. |

La estética (colores, tipografía, iconos, ilustraciones de las cartas) la define el diseñador externo: ningún agente la
inventa. Los textos y efectos de las cartas son contenido del equipo de programación.

## 6. Concreciones de las reglas globales

- **G3:** aplica a `package.json`. Las dependencias que `docs/SPECIFICATION.md` lista como aprobadas no requieren puerta.
- **Gestor de paquetes:** solo `pnpm`; prohibido `npm`/`yarn` y sus lockfiles.
- **Archivos compartidos que obligan a secuenciar worktrees:** `package.json`, `pnpm-lock.yaml`, `src/shared/types.ts`,
  `src/shared/deck.ts`.
- **Sin producción remota:** no hay scripts que escriban en producción ni stack local de servicios. Publicar es solo el
  GitHub Release con los instaladores.

## 7. Verificación obligatoria

| Tipo de tarea | Verificación |
| :--- | :--- |
| Código | `pnpm typecheck` · `pnpm test` · `pnpm build`, y la app abre sin errores en la consola de Electron. |
| Persistencia o flujo de usuario | Además, probar con una carpeta de datos temporal (nunca `%LOCALAPPDATA%\BalanceAct` real): (1) desde cero, (2) con datos previos, (3) reingresando con el mismo perfil. |
| Interfaz | Además, regenerar las capturas con `pnpm docs:screenshots` (perfil temporal) y revisarlas. |
| Marca, capturas o documentos de cliente | Además, `pnpm check:brand` en verde ([Control del isologo](docs/diseno/README.md#control-del-isologo)). |
| Contenido de cartas | Además, la prueba de validación del mazo en verde (cantidad, identificadores únicos y rangos de efectos). |
| Solo documentación | Todo enlace relativo apunta a un archivo existente. |

## 8. Release

- Versión en `package.json`. Artefactos con `pnpm dist` en `release/`: instalador por usuario (sin administrador) y
  portable, ambos compartiendo la carpeta de datos.
- Antes de la Puerta de producción: `pnpm check:brand --release` en verde, con los submódulos de `docs/documentacion-cliente/`
  actualizados a la versión que se publica. Su resultado se incluye en el mensaje de la puerta.
- Notas del release en español, orientadas al usuario final.
- En la Puerta de producción, `Artefactos:` lista las rutas de ambos `.exe` en el worktree de release, y
  `gh release create` adjunta esos dos archivos.
