# Diseño oficial — BalanceAct

Referencia visual aprobada proveniente del tablero de Figma **BalanceAct** (24 pantallas a 1920×1080 en `01.png`–`24.png`).

## Mapa de pantallas (`01.png`–`24.png`)

| Captura | Pantalla / Estado |
| :--- | :--- |
| `01.png` | `SPLASH` (logotipo, barra de carga y `Cargando perfiles y ajustes de este equipo...`) |
| `02.png` | `USER_SELECT` (lista de perfiles con avatar, fecha de actividad y eliminar; panel `Ingresar o crear perfil`) |
| `03.png` | `USER_SELECT` con diálogo `Eliminar perfil` |
| `04.png` | `MENU` con partida en curso (`Continuar · Semana 7 de 16`) |
| `05.png` | `MENU` con diálogo `Empezar una partida nueva` |
| `06.png` | `MENU` sin partida en curso (`Jugar · Empezar semestre`) |
| `07.png` | `SETTINGS` (sonido, alto contraste, tamaño de texto, reducir movimiento, repaso de guía) |
| `08.png` | `RECORDS` lista de partidas y conteo de cierres por área |
| `09.png` | `RECORDS` detalle de partida |
| `10.png`–`12.png` | `GUIDE` pasos `OBSERVA`, `ELIGE`, `APRENDE` |
| `13.png` | `PRE` (estado inicial antes de empezar) |
| `14.png` | `GAME` esperando decisión |
| `15.png` | `GAME` retroalimentación inmediata |
| `16.png` | `GAME` con área en zona de riesgo |
| `17.png` | `GAME` cierre por mínimo |
| `18.png` | `GAME` cierre por máximo |
| `19.png` | `GAME` retroalimentación de la semana 16 (`Ver resumen del semestre`) |
| `20.png` | `GAME` cierre por semestre completo |
| `21.png` | `POST` (resumen breve de cierre antes de resultados) |
| `22.png` | `RESULTS` (resumen del semestre, gráfico de evolución y retroalimentación) |
| `23.png` | `RESULTS` detalle de decisiones |
| `24.png` | `RESULTS` variante de semestre completo |

## Paleta oficial

| Token | Hex | Uso principal |
| :--- | :--- | :--- |
| Fondo principal | `#FAF6EF` | Fondo crema base de toda la aplicación |
| Superficie panel | `#F6F3EC` | Paneles principales y contenedores |
| Superficie beige | `#EFE9DD` | Tarjetas internas y bloques secundarios |
| Superficie beige 2 | `#E3DED4` | Bordes suaves, separadores y fondos de control |
| Marca beige | `#E8DCC4` | Acentos cálidos de marca y contenedores destacados |
| Texto principal | `#16233F` | Títulos, texto base y etiquetas principales |
| Texto secundario | `#7B8499` | Subtítulos, pistas y etiquetas secundarias |
| Azul primario / sonido | `#3054A5` | Botón de sonido y acciones secundarias destacadas |
| Botón secundario | `#B9C0D4` | Botones secundarios en reposo |
| Encabezado de tabla | `#25252D` | Encabezado oscuro de tablas en `RECORDS` y `RESULTS` |
| Coral | `#E2603F` | Acentos cálidos, alertas y botones de acción |
| Rojo peligro | `#E43949` | Acciones destructivas y estado `Mínimo` |
| Zona de riesgo (fondo) | `#F7D4CB` | Fondo rosado de medidor en zona de riesgo |
| Turquesa | `#1F8A7A` | Estado `Máximo` e insignia `Semestre completo` |
| Turquesa claro (fondo) | `#E3FFFB` | Fondo claro de cierre por máximo |
| Lila claro | `#E7E4FF` | Fondo suave de paneles informativos |

### Colores de las tres áreas

| Área | Hex |
| :--- | :--- |
| Estudios | `#16233F` |
| Amigos | `#E8A71C` |
| Descanso | `#7A6BD6` |

## Tipografía oficial

- **Principal:** `Poppins` (`400` Regular y `700` Bold), incluida localmente en `src/renderer/assets/fonts/` bajo licencia OFL (`Poppins-OFL.txt`).

## Recursos gráficos

- `src/renderer/assets/brand/`: recursos en PNG con fondo transparente recortados de las capturas oficiales (`01.png` y `02.png`):
  - `logo.png`: logotipo completo (tres fichas más `BalanceAct` sobre su forma beige `#E8DCC4`).
  - `logo-header.png`: marca pequeña del encabezado (`BalanceAct` sobre su forma beige).
  - `tile-estudios.png`, `tile-amigos.png`, `tile-descanso.png`: fichas de las tres áreas recortadas en su porción visible.
  - Los SVG vectoriales (logotipo, fichas e íconos de área) quedan pendientes de entrega del diseñador o de exportación desde Figma cuando la API lo permita.
- `build/icon.png` y `build/icon.ico`: ícono oficial de la aplicación (`512×512` e `.ico` multitamaño `16`–`256`) compuesto a partir de las tres fichas recortadas sobre fondo transparente.
