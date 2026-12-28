# Criterios para la documentación de cliente

Criterios reutilizables para producir la documentación de cliente de cualquier software: memoria descriptiva, manual de usuario y documento de código fuente. Este archivo es la referencia a copiar en otros proyectos. Se redactó de forma general; los nombres concretos de un proyecto solo aparecen como ejemplo.

La plantilla de referencia es la documentación aceptada por el cliente para FaceMatch. Sus esquemas están descritos en la sección 2 de este archivo, para que el criterio sea autosuficiente y no dependa de ninguna rama ni de ningún otro proyecto.

## 1. Fuentes de verdad

- La única fuente de verdad es el **código** y sus **comentarios**.
- Los documentos derivados (markdown, tex previos, plantillas de otros programas) no son fuente. Si contradicen el código, se corrigen con el código, nunca al revés.
- Antes de escribir una afirmación, comprobarla contra el archivo, la función o la configuración que la respalda.

## 2. Estructura por documento

Cada documento tiene su propio esquema. Lo que sigue es la representación abstracta de cada uno, con un ejemplo mínimo. Lo que no aparezca en el esquema no se añade.

### 2.1 Memoria descriptiva

Esquema abstracto (nombres de sección fijos; `[Software]` es el nombre del producto):

```
Portada                                  (sección 15)
Índice                                   (\tableofcontents, una sola vez)

I.   Introducción                        solo párrafos; sin subsecciones ni listas
II.  Desarrollo del Software Aplicativo [Software]
       un párrafo de arquitectura y tecnologías, sin encabezado
       una frase de transición hacia las pantallas
       una subsección por pantalla, en el orden de la sección 2.4
III. Código Fuente del Aplicativo [Software]   un párrafo y cinco fragmentos representativos
IV.  Derechos de Autor                   la tabla de la sección 13
V.   Conclusiones                        tres párrafos con citas
VI.  Bibliografía                        \printbibliography
```

Ejemplo mínimo:

```latex
\section{Introducción}

ArrowMatch es un software educativo de escritorio, en su versión 1.3.1, para ...

\section{Desarrollo del Software Aplicativo ArrowMatch}

ArrowMatch es una aplicación de escritorio desarrollada con ..., que se ejecuta de manera local ...

A continuación, se describen las pantallas y funciones clave diseñadas para cumplir con los objetivos del proyecto:

\subsection{Pantalla de Inicio (Splash)}

Pantalla que identifica el producto al abrirlo ...

\subsection{Menú Principal}

Distribuye la navegación tras elegir un perfil ...
```

Reglas de la memoria descriptiva:
- La sección III (Código Fuente) nombra el documento de código y los archivos, pero no cita sus números de sección. La correspondencia se da por función (F), regla (R) y archivo.
- La sección II no lleva bloques de catálogo de funciones (F01 a F09), de reglas (R01 a R12), de datos y conectividad ni de alcance y limitaciones: la plantilla no los tiene. Tampoco se anotan códigos de pantalla, función o regla en el texto de las pantallas. Si una limitación importa al lector, se dice en prosa dentro de la sección donde corresponde.
- La sección III lleva un párrafo sobre las capas del código y cinco fragmentos representativos del código real, como en la plantilla («A continuación, se presentan cinco fragmentos representativos…»). Cada fragmento es un extracto literal con ruta y líneas en el título, con el formato de listado de la sección 8 (numeración «Código N»), y se indica si es parcial. Se eligen funciones que expliquen el funcionamiento (parámetros de los niveles, cálculo geométrico, generación del ítem, registro del intento). Los archivos de origen se copian al submódulo de la memoria. No lleva lista de correspondencia entre funciones y archivos.
- La sección V no lleva validación, limitaciones ni propuestas futuras: son tres párrafos que replican la plantilla.
- El orden de las pantallas lo fija la plantilla (sección 2.4), no la numeración. En FaceMatch «Álbum de niveles» va antes que «Instrucciones»; por eso la Rosa de Niveles (P07) se presenta antes que la Teoría Breve (P06). Los códigos P01 a P12 siguen el flujo del software y no se renumeran para ordenar el documento.
- La redacción replica la estructura y el sentido de la plantilla. Introducción en cuatro párrafos: (1) la habilidad y su importancia, con el dato citado; (2) la limitación de la práctica actual y la evidencia de que practicar sirve; (3) «Frente a esta necesidad surge [Software]…», con la descripción del ítem, los niveles y la retroalimentación; (4) «En conjunto, [Software] busca aportar…». Cada pantalla abre con «Es…» o una frase equivalente que dice su función, y los controles se enumeran en listas como en la plantilla (Menú, Configuración, Resultado).
- Conclusiones: tres párrafos que vuelven a citar la bibliografía (la necesidad, el respaldo del formato y la síntesis), como en la plantilla.
- En la introducción, cada término técnico de una cita (por ejemplo, «eficiencia señal-ruido» o «parches de Gabor») se explica en una frase, y cada dato se acompaña de su alcance (población y entorno del estudio) y de lo que implica para el software.
- Las capturas y el texto que las acompaña corresponden a la versión documentada; no se menciona otra versión.

### 2.2 Manual de usuario

Esquema abstracto:

```
Portada                                  (sección 15)
Índice                                   (\tableofcontents, una sola vez)

I.   Introducción                        solo párrafos; sin subsecciones ni listas
II.  Consideraciones Técnicas
       Entorno de Desarrollo
       Requisitos del Sistema
       Instalación de la Aplicación
       Inicio de la Aplicación
III. Objetivo                            párrafos
IV.  Desarrollo del Manual de Usuario
       una subsección por pantalla, en el orden de la sección 2.4
```

Ejemplo mínimo:

```latex
\section{Introducción}

ArrowMatch 1.3.1 es un juego educativo para ...

\section{Consideraciones Técnicas}

\subsection{Requisitos del Sistema}

Windows de 64 bits; ratón; sin conexión a internet ...

\section{Desarrollo del Manual de Usuario}

\subsection{Pantalla de Inicio (Splash)}

Muestra el logotipo y pasa sola a la selección de perfil ...
```

No lleva tablas (sección 3).

Reglas del manual de usuario, según la plantilla FaceMatch:
- Introducción en cuatro párrafos: qué es el programa y qué hace el estudiante en cada ejercicio; la corrección inmediata de cada respuesta; la metodología (práctica repetida y progresiva por niveles); a quién va dirigido y qué guarda.
- Las capturas solo aparecen en Desarrollo del Manual de Usuario, en la subsección de su pantalla. Ni la Introducción, ni Consideraciones Técnicas (incluido «Inicio de la Aplicación») ni Objetivo llevan figuras ni las citan; ahí se describe en texto.
- Consideraciones Técnicas abre con una frase («Para garantizar que el software se ejecute de forma correcta…») y sus cuatro subsecciones usan listas: entorno de desarrollo, requisitos, las dos modalidades de instalación y los pasos para iniciar. Solo se indican requisitos que el software documenta; no se inventan cifras de memoria ni de disco.
- Objetivo: un párrafo y la frase «El software busca alcanzar los siguientes objetivos:» seguida de la lista.
- Desarrollo: cada pantalla abre con una frase que dice qué es o cuándo aparece y enumera sus controles en una lista. No hay secciones aparte de reglas, de configuración, de interrupción y salida, ni códigos de procedimiento, función o regla en el texto. Lo que el usuario necesita de esas secciones (desbloqueo con 7 aciertos, significado de los indicadores, pausa, ajustes) va en la pantalla donde ocurre.
- No se cita ninguna sección por número ni se enumeran limitaciones: la plantilla no las trae.

### 2.3 Documento de código fuente

Esquema abstracto:

```
Portada                                  (sección 15)
Índice                                   (\tableofcontents, una sola vez)

I.   Introducción                        solo párrafos
II.  Arquitectura General                párrafos
III. ... una sección por capa del software, en el orden de dependencias
       (proceso principal, persistencia, dominio, estado, audio, componentes, pantallas, punto de entrada)
       cada sección: párrafos y, después, los archivos incluidos con \lstinputlisting
```

Ejemplo mínimo:

```latex
\section{Introducción}

Este anexo transcribe el árbol \texttt{src/} completo de [Software] ...

\section{Proceso Principal}

Acá vive todo lo que corre con privilegios de Node ...

\lstinputlisting[caption={\texttt{src/main/index.ts} -- crea la ventana ...}]{src/main/index.ts}
```

Los archivos se copian dentro del submódulo (carpetas `src/` y `electron/`, sección 16), y no se usan transcripciones generadas. No lleva tablas (sección 3).

Reglas de la sección I, Introducción (documento de código), según el párrafo de la plantilla FaceMatch:
- Exactamente dos párrafos, sin listas ni subsecciones. El primero dice qué se transcribe (las carpetas de código, respetando la carpeta de origen de cada archivo) y el recorrido de lectura por dependencias, de lo que no depende de nada más hasta lo que el usuario ve. El segundo enumera lo que queda afuera, con su ruta o patrón entre paréntesis.
- Lo excluido es lo mecánico o repetitivo: pruebas, hoja de estilos, gráficos vectoriales, HTML de la interfaz, archivos de configuración del proyecto y recursos binarios. Los archivos de configuración se mencionan solo en esa enumeración; no se anuncia que se describen en otro apartado ni se les dedica un apartado.
- La enumeración debe coincidir con lo que el documento realmente hace: no se declara excluido un archivo que se transcribe (por ejemplo, el archivo de tipos del entorno de Vite), ni se transcribe uno declarado excluido.
- No se repite el alcance en dos párrafos distintos ni se abre con una frase de límite («Este documento se limita a…»).

Reglas del cierre y del contenido transcrito (documento de código):
- El documento termina con la última sección de capa (Punto de Entrada), como en la plantilla. No lleva apartados finales de validación técnica, limitaciones y mantenimiento ni referencia al código completo: la validación se registra fuera de los documentos de cliente (sección 9).
- Solo se transcribe lógica funcional. Quedan fuera los archivos de declaración de tipos del entorno (por ejemplo, `vite-env.d.ts`), de configuración, de estilos, de gráficos y de pruebas. Si un archivo se excluye, se retira también su copia del submódulo.

Reglas de la sección II, Arquitectura General:
- Se redacta en prosa, en el mismo nivel de descripción que la plantilla: cómo se separa la aplicación en procesos, dónde se guardan los datos, qué contiene el dominio compartido y cómo se gestiona el estado.
- No lleva listas de componentes, recorridos numerados ni inventarios de archivos (estructura del proyecto, catálogo de módulos). Los archivos aparecen en los listados de cada sección.
- Si un contenido no tiene equivalente en la plantilla, se omite o se redacta como párrafo dentro de la sección que le corresponde; no se crea una sección nueva.

### 2.4 Pantallas y funciones

Se aplica a la memoria descriptiva (sección II) y al manual de usuario (sección IV):

- **Orden**: las pantallas siguen el orden de la plantilla de referencia.
- **Equivalencias 1 a 1**: cada pantalla de la plantilla se presenta con su equivalente del software que se entrega, con su propio nombre y su propia función. Ejemplo con la plantilla FaceMatch: «Mi colección» → Compás Personal; «Álbum de niveles» → Rosa de Niveles; «Instrucciones» → Teoría Breve; «Transición Enfócate» → Alinea la Brújula; «Actividad» → Juego; «Resultados» → Resultado.
- **Pantallas sin equivalente**: si la plantilla tiene una pantalla que el software no tiene, no se incluye ni se menciona. Ejemplo: el aviso «Álbum cerrado (tiempo agotado)», porque el software no tiene límite de tiempo.
- **Pantallas propias**: las pantallas que solo tiene el software (Selección de Perfil, Demostración, Compás Actualizado) se insertan en el punto del flujo donde ocurren, sin nombre de equivalente.
- **Un solo nombre por pantalla**: las pantallas equivalentes usan el nombre fijo en todos los proyectos (sección 2.5) y la app debe rotularlas igual.

### 2.5 Nombres fijos

Para homogeneizar la documentación de cliente entre proyectos, las pantallas equivalentes usan exactamente estos nombres fijos (con sus tildes correctas):

- **Pantalla de Inicio (Splash)**
- **Pantalla de Selección de Perfil**
- **Menú Principal**
- **Pantalla de Configuración**
- **Pantalla de Instrucciones**
- **Juego** (pantalla de actividad)
- **Pantalla de Resultados**

Las pantallas propias de cada software (avance, mapa o niveles, autorreportes, demostración, transiciones, retroalimentación) conservan su nombre propio. El orden de las pantallas sigue la sección 2.4.

En el documento de código fuente (`Code`), las secciones siguen exactamente estos nombres y orden:

1. **Introducción**
2. **Arquitectura General**
3. **Proceso Principal**
4. **Puente de Preload**
5. **Persistencia** (archivo JSON o SQLite según el caso)
6. **Dominio Compartido**
7. *(Secciones propias del software solo si las necesita, por ejemplo Escena 3D)*
8. **Estado de la Aplicación**
9. **Hooks Personalizados** (los hooks van aquí, no dentro de Estado)
10. **Audio**
11. **Recursos del Bundle** *(solo si existen)*
12. **Componentes de Interfaz**
13. **Pantallas**
14. **Punto de Entrada**

## 3. Reglas generales de estructura

Aplican a los tres documentos.

- Mantener el esquema de la sección 2 de cada documento: secciones, subsecciones y orden. No añadir secciones ni subsecciones fuera de ese esquema. Un contenido que no encaje se redacta como párrafo con encabezado en negrita.
- Secciones excluidas por decisión del cliente: el manual de usuario no incluye «Guardado de los Datos» ni «Resolución de Problemas», y no se menciona su contenido en ninguna otra parte del documento. Quedan registrados como decisión, no como omisión.
- Tablas: la memoria descriptiva lleva una única tabla, la de Derechos de Autor (sección 13). El manual de usuario y el documento de código fuente **no llevan tablas**. Su contenido se redacta en párrafos o listas (`itemize`).
- Índice: se genera una sola vez con `\tableofcontents`. No se añade ningún encabezado de índice manual ni una lista que duplique el índice.
- Cada documento se identifica con el mismo nombre de producto y la misma versión.
- Cada documento es autosuficiente y poco acoplado: no cita números de sección, apartados ni páginas de otro documento (memoria, manual o código). Las referencias se hacen por nombre de función, de regla (R01 a R12), de pantalla (P01 a P12), de función (F01 a F09) o de procedimiento (PR01 a PR08), y solo a elementos definidos en el propio documento o en el software.
- Introducción del documento de código: describe la aplicación y, en prosa, el recorrido de lectura por dependencias (de lo que no depende de nada más a lo que el usuario ve), y declara el alcance: qué se transcribe y qué queda fuera (pruebas, hojas de estilo, gráficos vectoriales, HTML de la interfaz, recursos binarios y archivos de configuración del proyecto). No incluye listas de archivos.
- Cada submódulo o carpeta de documento compila por sí solo: incluye dentro sus fuentes, fuentes tipográficas, logo, figuras y bibliografía (sección 16).

## 4. Datos del cliente

- No incluir autor, fechas, licencia, canal de soporte ni canal de distribución cuando el cliente lo haya excluido. Quedan registrados como decisión, no como omisión.
- La versión del producto aparece en el texto, no en la portada, y debe coincidir con la versión del código (por ejemplo, `package.json`).

## 5. Capturas y figuras

- Las capturas se generan desde la aplicación compilada de la versión documentada, no a mano.
- Las capturas se muestran únicamente en la sección de pantallas de cada documento (Desarrollo), como en la plantilla; las secciones previas no llevan figuras.
- Cada captura debe corresponder a la versión y a la función que describe; si una función cambia, la captura se regenera.
- Las figuras se referencian por nombre de archivo y se copian dentro del propio documento.

## 6. Referencias bibliográficas

- Mínimo tres referencias, y cada una debe citarse en el texto. Una referencia sin cita no se incluye.
- Antigüedad: cada referencia tiene como máximo tres años respecto a la fecha de entrega del documento (por ejemplo, con entrega en 2026, el año de publicación es 2023 o posterior).
- Las referencias tratan sobre lo que hace el software (la habilidad que practica, su método, sus efectos documentados), no sobre las tecnologías con que está construido. No se citan la documentación de Electron, React, TypeScript ni otras herramientas. Pueden nombrarse en el texto, sin cita.
- Solo se citan fuentes verificadas en fuentes externas: año, revista o editorial, DOI y autores.
- Todo estudio citado debe ser público y de libre acceso, y debe poder consultarse en internet. Cada referencia incluye un enlace estable (DOI o URL oficial) que lleve al texto completo. Si una fuente solo está disponible de pago o no tiene versión en línea, no se cita.
- Verificación: cada referencia se contrasta con búsqueda en fuentes primarias (DOI, editorial, repositorio de la revista). Se registra la fecha de la comprobación y qué campos se confirmaron (título, autores, año, volumen, DOI).
- Si un dato (año, volumen o lista de autores) no se puede confirmar, la referencia se corrige o se retira antes de entregar; no se completa con datos de memoria.
- Los autores se escriben como los confirma la fuente. Si no se puede confirmar la lista completa, se usa «et al.» en la cita, no nombres supuestos.
- No se afirma nada que la fuente no diga. Si el resumen no basta, la afirmación se reduce o se elimina.
- Las cifras (porcentajes, coeficientes, tamaños de efecto) se copian de la fuente verificada, con su contexto (población, tamaño de muestra, tipo de estudio).
- Solo se usan referencias en la bibliografía que se citan en el texto (`\parencite` o equivalente). Las citas en el texto deben apuntar a una entrada existente.

## 7. Reglas de LaTeX

- Compilar con XeLaTeX (o LuaLaTeX) y biber para la bibliografía.
- Escapar en el texto los caracteres especiales: `%` como `\%`, `&`, `_`, `#`. Un `%` sin escapar comenta el resto de la línea y oculta citas o palabras.
- Tablas: usar `colortbl` y `\arrayrulecolor{black}` para que todas las líneas (horizontales, verticales e internas) sean negras; restaurar el color al final de la tabla. No se usan colores de marca en las líneas de las tablas.
- Figuras con `[H]` para que queden en el sitio del texto.
- Verificar los errores y las advertencias del registro (`.log`), no solo el código de salida.
- Una línea de comentario (`%`) no debe ir pegada a un `\section` o `\subsection` en la misma línea: el comentario oculta el comando.

## 8. Código fuente en el documento

- Los fragmentos son extractos literales del archivo real, con su ruta y líneas en la leyenda.
- Los listados se presentan como cuadros enmarcados (marco completo, fondo gris claro) con numeración de línea y título «Código N», como en la plantilla de referencia. Parámetros de la plantilla: letra `scriptsize`, margen izquierdo de 1,8 em para la numeración, espacio de 14 pt encima y 10 pt debajo del cuadro, y 6 pt y 16 pt entre el cuadro y su título. La fuente de los listados puede diferir de la plantilla solo cuando la plantilla no contiene algún símbolo que el código usa; en ese caso se indica en la introducción.
- Si un fragmento es parcial, se indica. No se presenta pseudocódigo como código real.
- Los archivos fuente incluidos deben corresponder a la versión documentada.

## 9. Validación antes de entregar

- Ejecutar la verificación de tipos, la compilación y las pruebas automatizadas de la versión documentada, y registrar el resultado (número de pruebas y archivos) fuera de los documentos de cliente, porque la plantilla no tiene un apartado de validación.
- Si algún paso no se ejecutó en la versión actual, se deja constancia en ese registro.
- Revisar los documentos en el PDF compilado: que no falte ninguna cita, ninguna palabra y ninguna figura.

## 10. Git

- Los commits no llevan atribución a herramientas de IA (`Co-Authored-By`, `Generated with`). La autoría es de las personas.
- `develop` es la rama de integración. `main` solo recibe lo que se compila o publica; si una herramienta externa compila desde `main`, ese contenido se sincroniza con `develop`, no al revés.
- Ramas del repositorio principal: `main` es la rama de lo que se compila o publica (la que usa Overleaf); `develop` es la de integración; las ramas `feature/<nombre>` se crean desde `develop` y se integran con `--no-ff`.
- Ramas de los submódulos: cada submódulo tiene una rama con el nombre del repositorio padre o, si no aplica, el nombre del software (por ejemplo, `<nombre-del-software>`). El `.gitmodules` del padre apunta siempre a esa rama. Antes de integrar en el repositorio principal, la rama de cada submódulo debe estar publicada.
- Puntero del repositorio principal: el padre apunta al último commit de la rama que indica el `.gitmodules` de cada submódulo, no a `main` ni a otra rama. Antes de actualizar el puntero, esa rama se avanza hasta el commit deseado con un fast-forward (por ejemplo, `git push origin main:<rama-del-submodulo>`), sin `--force`. Luego se hace el commit del puntero en el padre y se publica.
- Ramas de los submódulos que se usan como documento independiente (por ejemplo, para importar en Overleaf): su `main` contiene el documento compilable. Mantener sincronizado con la rama del padre sin reescribir historia.
- Las ramas integradas o superadas se borran tras verificar que su contenido está en la rama de destino. Las copias de seguridad temporales también.
- No se borran ramas publicadas sin autorización explícita.
- No se usa `git push --force` en ramas compartidas.

## 11. Lo que este archivo no decide

- Las herramientas para convertir a Word: la conversión es manual. Desde LaTeX, un convertidor automático pierde el formato de código y de tablas; no se considera un paso automatizable.
- El formato de entrega del cliente: se pacta por proyecto.

## 12. Redacción y presentación de datos

- Un dato no se presenta sin explicarlo. Antes de cada cifra se define qué mide (por ejemplo, qué es un coeficiente de correlación y qué significa su valor) y en qué contexto se obtuvo (población, tipo de estudio). Una oración suelta con una cifra sin contexto no es válida, aunque el dato sea correcto.
- Cada dato debe acompañarse de por qué es una ventaja o una limitación para el lector. Un dato sin esa lectura no aporta.
- Tono: informativo y sobrio, sin sonar sesgado ni exagerado. El documento acompaña al software para venderlo, así que debe ser útil y creíble; evitar un tono promocional o pretencioso.
- No inventar. Solo se afirman datos de la bibliografía verificada o del propio software. Si no hay datos, no se inventan: se dice que no existen.
- Si el software es beneficioso en un punto, se puede decir, siempre que se apoye en una fuente o en una función concreta del software.

## 13. Derechos de autor y registro de patente (memoria descriptiva)

- La sección se titula **«Derechos de Autor»** y va en la propia sección, antes de Conclusiones. No se mezcla con la sección siguiente.
- Va acompañada de una tabla en `tablas/tabla_derechos_autor.tex`, con dos columnas: **Componente** (ancho fijo de 3,3 cm, en negrita) y **Descripción** (el resto del ancho). Tiene exactamente cinco filas, en este orden: Código fuente; Contenido pedagógico; Recursos gráficos y sonoros; Diseño de interfaz; Documentación técnica.
- Estructura de referencia (sustituir solo los marcadores entre corchetes):

```latex
\renewcommand{\arraystretch}{1.5}
\begin{table}[H]
\centering
\arrayrulecolor{black}
\begin{tabularx}{\textwidth}{|>{\bfseries\raggedright\arraybackslash}p{3.3cm}|X|}
  \hline
  \textbf{Componente} & \textbf{Descripción} \\
  \hline
  Código fuente & [lenguaje y capas de la aplicación: proceso principal, puente seguro, pantallas, lógica de dominio y persistencia]. \\
  \hline
  Contenido pedagógico & [contenido propio: niveles, catálogo de elementos, criterios de evaluación]. \\
  \hline
  Recursos gráficos y sonoros & [ilustraciones, logotipo y sonidos producidos para el proyecto]. \\
  \hline
  Diseño de interfaz & [sistema de diseño propio y disposición de cada pantalla]. \\
  \hline
  Documentación técnica & [memoria descriptiva, manual de usuario y documento de código fuente de [software]]. \\
  \hline
\end{tabularx}
\arrayrulecolor{black}
\par\medskip
{\centering\textbf{Tabla 1:} Componentes de [software] cubiertos por derechos de autor\par}
\end{table}
```

- Lo que cambia entre software es el contenido de cada celda, no la estructura: por ejemplo, la persistencia (JSON o SQLite), los niveles, las pantallas o las figuras concretas.
- Solo cambian el nombre del software y los detalles técnicos o de contenido propios de cada software. No se reescriben los puntos ni se cambia el orden de las filas.
- Para que la tabla no se mueva al compilar, la sección «Derechos de Autor» va en hoja nueva, al igual que «Conclusiones» y «Bibliografía» (`\newpage` antes de cada `\section`). La tabla usa el especificador `[H]`, que la fija en el lugar del código, no `[h!]`.
- El título de la tabla va debajo de ella, como texto final, con el formato «Tabla 1: Componentes de [software] cubiertos por derechos de autor». Se coloca después de `\end{tabularx}`, no encima.
- El software se registrará con patente. No se presenta como derivado, inspirado o equivalente a otro producto o prueba. Por eso no se incluyen filas del tipo «inspirado en», «referencia conceptual» ni menciones a software o pruebas de terceros dentro de esa tabla.

## 14. Tipografía de encabezados

- Los encabezados de sección, subsección y subsubsección usan Arial en **11 pt** (igual que el cuerpo del texto), en negrita. Esta es la medida fijada para el cliente; no se cambia sin registrarlo aquí.
- Todos los textos de la carátula (tipo de documento, «Software Educativo», nombre del software y fecha) van en negrita y con el mismo tamaño que el cuerpo del texto. Solo el logotipo tiene otro tamaño. El bloque de textos va dos líneas por debajo del borde superior de la carátula, para quedar centrado. El logotipo mide 12,6 cm de ancho. Toda la carátula va con interlineado 1,5 (`\onehalfspacing`) y los textos a 14 pt en negrita (`\fontsize{14}{21}\selectfont\bfseries`). Los cuatro textos de la carátula (tipo de documento, «Software Educativo», nombre y fecha) llevan el mismo espaciado: sin huecos extra entre tipo, «Software Educativo» y nombre.
- Si una revisión considera que los subtítulos deben verse más grandes, el cambio se hace de forma explícita (por ejemplo, `\Large` en el `titleformat`) y se registra aquí.

## 15. Portada

La carátula tiene cinco elementos, en este orden:

1. Tipo de documento, en negrita: «Memoria Descriptiva», «Manual de Usuario» o «Código Fuente» (macro `\TipoDocumento`).
2. «Software Educativo», en negrita. Es fijo para este cliente.
3. Nombre del software, grande y en negrita (macro `\NombreSoftware`).
4. Logotipo (`img/logo-portada.png`), centrado. Es una copia idéntica de `docs/diseno/logo-portada.png`; nunca un recorte de Figma ni de una captura.
5. Mes y año de generación, en negrita, con la forma «Mes -- AAAA» (macro `\MesAnioDoc`), por ejemplo «Noviembre -- 2026».

Plantilla (sustituir solo los marcadores entre corchetes):

```latex
\begin{titlepage}
\onehalfspacing\fontsize{14}{21}\selectfont\bfseries\vspace{2\baselineskip}
\begin{center}
  \vspace*{1.5cm}
  \textbf{[tipo de documento]}\par
  \textbf{Software Educativo}\par
  \textbf{[nombre del software]}\par
  \vspace{1cm}
  \makebox[\textwidth][c]{\includegraphics[width=12.6cm]{\LogoPortada}}\par
  \vfill
  \textbf{[mes -- año]}\par
  \vspace{1cm}
\end{center}
\end{titlepage}
```

Reglas:
- No se añade ningún otro elemento a la carátula (subtítulo, encabezado, índice, versión ni texto adicional).
- Los valores variables van en macros del preámbulo, no escritos a mano en el bloque.
- Verificación: la primera página del PDF compilado debe mostrar exactamente estos cinco elementos, en este orden.

## 16. Estructura de los repositorios de documentación

Cada documento es un submódulo independiente con la misma estructura. Así cualquiera de ellos compila sin depender de otro.

- **Entrada:** `main.tex`. Tiene siempre ese nombre, en todos los repositorios de documentación.
- **Bibliografía:** `referencias.bib`, solo si el documento cita fuentes (memoria descriptiva).
- **Tablas:** carpeta `tablas/`, con cada tabla en su propio archivo `.tex` que se incluye con `\input`. Ejemplo: `tablas/tabla_derechos_autor.tex`.
- **Tipografía:** carpeta `font/`, con los `.ttf` que usa `fontspec` (Arial).
- **Imágenes:** carpeta `img/`. Contiene `logo-portada.png`, que es el logo de la portada, y las figuras. Las figuras de capturas siguen el nombre `fig-NN-descripcion.png`, con el número en orden de aparición.
- **Código fuente (solo documento de código):** carpetas `src/` y `electron/` con una copia del código de la versión documentada, incluida con `\lstinputlisting` (sección 2.3).
- **`.gitignore`:** ignora los artefactos de LaTeX (`*.aux`, `*.log`, `*.out`, `*.toc`, `*.pdf`, entre otros) y la carpeta `build/`.
- **`build/`:** salida de la compilación local. No se versiona, por eso aparece en el `.gitignore` de cada submódulo. Se crea con `latexmk ... -outdir=build`.

Para compilar cualquiera de ellos: `latexmk -xelatex -bibtex -interaction=nonstopmode -file-line-error -outdir=build main.tex`, con `build/` creada antes (sección 7).
