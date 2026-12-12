# 024 · Prototipo desplegable como sitio estático

| | |
|---|---|
| **Estado de la spec** | `PENDING` · publicado el 2026-12-07 por instrucción del equipo en https://kuroki25.github.io/CRAI-Calendar-Test/ ; la aprobación formal del CRAI sigue pendiente (Q-060) |
| **Implementación** | Sí, en [`../../app/`](../../app/README.md) |
| **Verificación** | `VERIFIED` (local **y GitHub Pages**, 2026-12-07): 25 de 25 en los dos entornos. Evidencia local en [`evidence/`](evidence/); del sitio publicado, en [`evidence/publicado/`](evidence/publicado/) |
| **Aprobación** | Pendiente |
| **Fuente** | Petición del equipo el 2026-12-07: «un prototipo completamente funcional … poder subirlo a GitHub Pages y generar la URL para realizar pruebas en vivo … debe respetar la identidad visual» |

## Problema

El prototipo solo se podía ver de dos maneras: abriendo archivos por `file://`, que obliga
a tener el paquete y rompe los adjuntos, o entrando al entorno de artefactos de Claude, que
exige una cuenta. Ninguna de las dos sirve para que el CRAI lo revise desde su navegador ni
para una prueba en vivo con varias personas.

Hace falta una URL. El prototipo es un sitio estático, así que puede alojarse tal cual.

## Alcance

**Cubre:** una copia de trabajo servible por HTTP, su publicación reproducible en GitHub
Pages, el control de datos personales previo a publicar y los dos modos de datos.

**No cubre, y conviene decirlo:**

- **El stack de producción:** es ADR-006, que sigue `PENDING`. Alojar un sitio estático no
  lo decide. Ver [ADR-013](../../docs/architecture/technical-decisions.md).
- **La validación en el servidor:** spec [023](../023-server-side-validation/spec.md). Un
  sitio estático no puede ejecutarla; todas las reglas siguen solo en el cliente (TD-006).
- **La concurrencia real:** cada visitante tiene su propio `localStorage`, así que dos
  personas con la misma URL no comparten reservas (`001/TC-020`, Q-056).
- **Las integraciones:** spec [020](../020-institutional-integrations/spec.md). Sin SSO,
  sin correo, sin base institucional.
- **Los 17 módulos del ZIP del 2026-12-07** (`multiples.js`, `cuadricula.js`,
  `reservas-personal.js`, `idiomas.js`, `informes.js`, `accesibilidad.js` y otros), que
  **no están en este repositorio**: ver «Supuestos» y Q-059.

## Requisitos funcionales

| ID | Requisito | Fuente | Dónde |
|---|---|---|---|
| FR-001 | La carpeta publicable contiene una copia de `references/original-prototype/prototipo-unificado/`, que es de solo lectura: **30 archivos byte a byte idénticos**, y `index.html` con la única diferencia de las etiquetas `<script>` de los módulos añadidos | `.claude/rules/frontend.md` | `app/` |
| FR-002 | Todas las rutas de recursos son relativas, de modo que el sitio funciona bajo `https://<usuario>.github.io/<repositorio>/` | Implementación | `app/index.html` |
| FR-003 | `index.html` sirve el modo **demo**, con datos ficticios generados al abrir y rotulados como tales | PDR-003, BR-045 | `app/index.html` |
| FR-004 | `plataforma.html` sirve el modo **plataforma**, solo con el catálogo real y sin reservas de ejemplo | PDR-003 | `app/plataforma.html` |
| FR-005 | Los dos modos usan claves de `localStorage` distintas y no mezclan datos | BR-045 | `window.CRAI_LOCAL.clave` |
| FR-006 | La publicación es reproducible desde la rama `main` y publica **solo** `app/`: no expone `docs/`, `specs/` ni `references/` | Petición; Ley 1581 | `.github/workflows/pages.yml` |
| FR-007 | Antes de publicar se ejecuta una comprobación que **bloquea** la publicación si encuentra archivos no declarados, correos no autorizados, datos de personas en la semilla, credenciales o rutas absolutas | SEC-06, SEC-09, Ley 1581 | `app/verificar-publicacion.sh` |
| FR-008 | Los adjuntos `/_blob/<id>` se abren también fuera del entorno de artefactos. Hoy `runtime-local.js` solo traduce `<img src>`, así que los enlaces fallan por `file://` y bajo un subdirectorio | TD-016 | `app/js/pages-adaptacion.js` |
| FR-009 | La barra del entorno local dice la verdad sobre los datos que muestra: «Datos de ejemplo ficticios» en demo y «Catálogo real · datos de este navegador» en plataforma. Hoy dice «Datos de ejemplo» en los dos | Q-058, PDR-003 | `app/js/pages-adaptacion.js` |
| FR-010 | La adaptación no modifica `base.js`, `modulos.js` ni `unificado.js`: es un módulo que se carga al final | ADR-005, `.claude/rules/architecture.md` | `app/js/pages-adaptacion.js` |
| FR-011 | Se conserva la identidad: logotipo original, tokens `--vino #7B1C34` y `--rojo #D50032`, Hanken Grotesk e ilustraciones originales | `.claude/rules/ui-ux.md` | `app/css/`, `app/img/` |
| FR-012 | La página explica sus límites: sin autenticación, sin base compartida, sin correo y sin validación en servidor | `.claude/rules/ui-ux.md` | `app/README.md`, barra «PROTOTIPO» |

## Requisitos no funcionales

| ID | Requisito | Fuente |
|---|---|---|
| NFR-001 | Sin desplazamiento horizontal en 1366 × 900 ni en 390 px | `.claude/rules/testing.md` |
| NFR-002 | Sin errores de página al cargar en ninguno de los dos modos | `.claude/rules/testing.md` |
| NFR-003 | La aplicación carga y es utilizable **con las dependencias de CDN bloqueadas**; se degradan QR, Excel y PDF, y la tipografía cae al respaldo | `.claude/rules/testing.md`, SEC-05 |
| NFR-004 | Las dependencias externas se cargan con versión exacta | `.claude/rules/frontend.md`, ADR-007 |
| NFR-005 | El estado de cada recurso no se comunica solo con color | `.claude/rules/ui-ux.md` |
| NFR-006 | El repositorio sigue sin `package.json` ni compilación: el sitio se sirve tal cual | TD-011 |

## Supuestos

- **A1.** Se parte de `prototipo-unificado/` y no de `plataforma/` porque incluye
  `demoGenerar` (166 líneas más en `modulos.js`), sin el cual la cuadrícula se ve vacía y
  no se aprecian los estados de ocupación. Verificado: genera 761 documentos, 37 reservas,
  347 franjas de ocupación y 14 casos.
- **A2.** El ZIP «CRAI Reserva · Búsqueda unificada prototipo.zip» del 2026-12-07 descrito
  por el equipo tiene **26 módulos JS**; este repositorio tiene **9**. Faltan 17. Esta spec
  cubre lo que existe en el repositorio. Incorporar el ZIP es Q-059.
- **A3.** El rótulo de FR-009 se redactó aquí porque publicar una URL con un rótulo falso
  sería peor que esperar; si el CRAI prefiere otro texto, se cambia (Q-058).

## Fuera de alcance

Rediseñar cualquier pantalla. No se tocó ni una regla de CSS ni una plantilla: el único
código nuevo es `pages-adaptacion.js`, y no pinta interfaz.
