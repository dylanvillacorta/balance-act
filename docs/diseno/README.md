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

## Isologo

Las capturas de Figma muestran picos en el contorno beige de `BalanceAct`. Son un defecto de exportación, no parte de la
marca: el contorno es un trazo con uniones en punta sin límite, y los ángulos agudos de la `a` y la `A` se prolongan. En
el encabezado se ven más porque el trazo conserva el grosor de `SPLASH` con una letra casi tres veces menor. En este
punto esta sección manda sobre las capturas `01.png` a `24.png`.

- **Un solo archivo:** `src/renderer/assets/brand/logo.svg`. `SPLASH` y todos los encabezados muestran ese archivo a
  distinto tamaño, siempre con su proporción original; el contorno escala junto con las letras.
- **Texto:** `BalanceAct` en `Poppins` Bold, `#16233F`, convertido a trazados (sin depender de una fuente instalada),
  con la posición y el tamaño relativos de `01.png`.
- **Contorno:** `#E8DCC4`, con el grosor de `01.png` (unos 28 px alrededor de letras de 75 px de alto de mayúscula).
  Conserva la silueta escalonada que sigue a las letras y sus esquinas rectas, pero ninguna unión se prolonga en punta:
  sin picos sobre la `A`, ni sobre o bajo las `a`, ni a la izquierda. Los huecos interiores de las letras quedan
  rellenos de beige, sin grietas.
- **Fichas:** las tres de `01.png`, con su posición, inclinación, orden, colores e íconos, detrás del contorno. Llegan
  enteras hasta el contorno, sin muescas donde antes había picos. Los íconos se toman de los recursos oficiales
  (`01.png` o `build/icon.png`), sin redibujarlos con otro estilo.
- **Fondo:** transparente y sin halos ni restos de recorte.
- **Encabezado:** el texto del isologo mantiene un tamaño similar al anterior (unos `147` unidades `--u` de ancho) y el
  isologo completo cabe dentro del encabezado, sin tapar la línea inferior ni cambiar la altura del encabezado.
- **Fuera de alcance:** el isotipo (`build/icon.png` y `build/icon.ico`) es correcto y no cambia.

### Control del isologo

- **Fuente única:** todo isologo que se entregue (app, capturas, documentos de cliente) sale de `logo.svg`. Está prohibido
  recortarlo de las capturas de Figma, que conservan los picos, o de cualquier otra imagen.
- **Portada de los documentos:** `docs/diseno/logo-portada.png` se genera desde `logo.svg` con `pnpm docs:screenshots`, con
  fondo transparente, la proporción original y al menos 1500 px de ancho. Los tres documentos usan una copia idéntica.
- **Cambios de marca:** el isologo y el isotipo aprobados quedan registrados por su huella (SHA-256, sin depender del tipo
  de salto de línea en el SVG). Cambiarlos exige mostrar la imagen al usuario, obtener su aprobación y actualizar la
  huella en el mismo commit.
- **`pnpm check:brand`** comprueba, sin modificar nada, y termina con error indicando cada archivo que falle:
  1. `logo.svg`, `docs/diseno/logo-portada.png`, `build/icon.png` y `build/icon.ico` coinciden con las huellas aprobadas.
  2. En `logo.svg` ninguna unión del contorno puede formar picos, y no hay imágenes, fuentes ni archivos externos.
  3. Las únicas imágenes en `src/` son `logo.svg` y las tres fichas `tile-*.png`, sin importar cómo se llame el archivo.
     Agregar otra imagen exige sumarla a esa lista en el mismo commit.
  4. En los documentos de cliente, `img/logo-portada.png` es idéntico a `docs/diseno/logo-portada.png`; cada figura
     `fig-NN-*.png` es idéntica a su captura de `docs/capturas/`; y el código que transcriben es igual al del repositorio.
     Si los submódulos no están descargados, avisa y omite este punto.
- **`pnpm check:brand --release`** exige además los submódulos descargados y comprueba que la app empaquetada en
  `release/win-unpacked` contiene como único isologo el aprobado. Es obligatorio antes de la Puerta de producción.
- Los puntos 1 a 3 también corren dentro de `pnpm test`.

## Recursos gráficos

- `src/renderer/assets/brand/`: recursos en PNG con fondo transparente recortados de las capturas oficiales (`01.png` y `02.png`):
  - `logo.svg`: isologo completo (tres fichas más `BalanceAct` sobre su contorno beige `#E8DCC4`), único para `SPLASH` y encabezados. Se rige por la sección [Isologo](#isologo).
  - `tile-estudios.png`, `tile-amigos.png`, `tile-descanso.png`: fichas de las tres áreas recortadas en su porción visible.
  - Los SVG vectoriales oficiales (fichas e íconos de área) quedan pendientes de entrega del diseñador o de exportación desde Figma cuando la API lo permita.
- `build/icon.png` y `build/icon.ico`: ícono oficial de la aplicación (`512×512` e `.ico` multitamaño `16`–`256`) compuesto a partir de las tres fichas recortadas sobre fondo transparente.
