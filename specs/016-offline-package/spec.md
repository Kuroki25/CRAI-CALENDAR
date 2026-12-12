# Spec 016 · Paquete descargable con runtime local

| Campo | Valor |
|---|---|
| Estado de la spec | Documentada **a posteriori** sobre lo implementado. Revisión del CRAI: **PENDING** |
| Implementación | IMPLEMENTED: `references/original-prototype/paquete-CRAI-Reserva-UAO/` (2026-12-04) |
| Verificación | VERIFIED (prototipo) solo para los AC marcados en [acceptance-criteria.md](acceptance-criteria.md). La evidencia por `file://` (t9, t10, t11) se tomó sobre una versión del paquete **anterior** a ADR-012 |
| Aprobación | Entrega acordada como `CRAI-Reserva-UAO.zip` (S00 §13). **Aprobación formal del contenido: PENDING** |
| Fuente | S00 §2, §9 («Tres formas de ejecutarla») y §13; DOC (`LEEME.md`, `documentacion.html`); SQL (`despliegue/`); S12 (origen de este paquete de contexto) |
| Código | `paquete-CRAI-Reserva-UAO/{plataforma,demo}/js/runtime-local.js` (150 líneas), `…/{plataforma,demo}/index.html`, `…/{plataforma,demo}/js/base.js` línea 76 |
| Funcionalidad | F-25 en [../../docs/product/project-status.md](../../docs/product/project-status.md) |

## Principio

**La persistencia se puede reemplazar sin tocar la interfaz ni las reglas**: el paquete corre la plataforma completa con otra base de datos detrás de la misma interfaz `claude.use('db'|'user'|'assets'|'downloads')` (ADR-003), y eso la hace revisable y auditable por terceros sin cuenta, sin servidor y sin instalar nada.

## Problema

La plataforma se publicó dentro del entorno de artefactos de Claude, que le entrega sus cuatro servicios. De ahí tres consecuencias:

- **No es infraestructura institucional** (R-02): el acceso depende de cuentas Claude.
- Un tercero no podía revisar el producto ni leer el código sin esa cuenta.
- No había forma de entregar a TI UAO el catálogo, los esquemas y el comportamiento en un solo artefacto inspeccionable.

El paquete responde a las tres: se abre con doble clic por `file://`, guarda los datos en el navegador y lleva los esquemas y los datos listos para la conversación con TI (S00 §9).

## Flujo

```mermaid
flowchart TB
  subgraph UI["Interfaz y reglas · idénticas en los tres entornos"]
    B["base.js línea 76<br/>const use = n => window.claude.use(n)…"]
  end
  B --> P["Publicada: window.claude<br/>lo entrega el entorno de artefactos"]
  B --> L["Paquete: window.claude<br/>lo define runtime-local.js"]
  B -.objetivo.-> I["Institucional: implementar<br/>la misma interfaz (ADR-006)"]
  L --> LS["localStorage<br/>crai-plataforma-db · crai-demo-db"]
  L --> RL["user sin autenticación<br/>+ barra «Entorno local»"]
  P --> DB["Base compartida del entorno"]
  I -.-> PG["PostgreSQL UAO<br/>esquemas en despliegue/"]
```

## Requisitos funcionales

Todos IMPLEMENTED en el paquete, salvo que se indique otra cosa.

| ID | Requisito | Fuente | Código |
|---|---|---|---|
| FR-001 | El paquete tiene siete elementos de primer nivel: `plataforma/`, `demo/`, `datos/`, `despliegue/`, `propuesta-bienvenida/`, `recursos/`, `documentacion.html` y `LEEME.md`. `recursos/` contiene el logo, las fotografías y las ilustraciones **originales** y `documentacion.css` | S00 §9; DOC (`LEEME.md` «Estructura») | árbol del paquete |
| FR-002 | `plataforma/index.html` y `demo/index.html` se abren **con doble clic por `file://`**, sin servidor, compilación ni dependencias instaladas. Las rutas internas usan `#` | S00 §2, §9, §13 | `index.html`; ADR-001 |
| FR-003 | `runtime-local.js` define `window.claude = { use }` con los cuatro servicios. Por eso la línea 76 de `base.js` (`const use = n => (window.claude && typeof claude.use === 'function') ? …`) es **idéntica** a la de la versión publicada: la interfaz no cambia aunque cambie la persistencia | ADR-003 | `runtime-local.js:118`, `base.js:76` |
| FR-004 | El servicio `db` emula documentos y colecciones: `doc`, `collection`, `get`, `set`, `update` (fusión profunda, con `__delete__` para borrar una clave), `delete`, `add`, `where`, `orderBy`, `limit` y `onSnapshot` con avisos a todos los oyentes | ADR-003 | `docRef`, `colRef`, `fusionar`, `snapDoc`, `cmp` |
| FR-005 | `db` implementa *leases*: `acquire({holder, ttlMs})` devuelve `{acquired, expiresAt, release}` y rechaza mientras otro titular los tenga vigentes, con un mínimo de 1000 ms. Así BR-006 funciona en local sin modificar `withLease` ni `claim` | BR-006; ADR-004 | `docRef.acquire`, mapa `leases` |
| FR-006 | Los datos viven en `localStorage` bajo claves derivadas de `CRAI_LOCAL.clave`: `<clave>-db`, `<clave>-archivos` y `<clave>-rol`. La escritura se agrupa con 150 ms de retardo y va en try/catch; si falla, avisa por consola «No se pudo guardar en el navegador» | Implementación | `KDB`, `KAS`, `KROL`, `persistir`, `guardar` |
| FR-007 | La primera vez, y **solo si la base está vacía**, se siembra desde `window.CRAI_SEED` (`datos-catalogo.js`); las imágenes del catálogo, desde `window.CRAI_ASSETS` | Implementación | `runtime-local.js:25`, `urlDe` |
| FR-008 | El servicio `user` suple la falta de autenticación: `id()` devuelve `local-administrador` o `local-usuario`, `isOwner()` y `canEdit()` dependen del rol guardado, `can()` siempre concede, `profiles()` y `search()` devuelven vacío | S00 §9 | `rol`, `user` |
| FR-009 | Una barra fija abajo a la izquierda, con `role="region"` y `aria-label="Entorno local"`, rotula «Datos de ejemplo» y ofrece «Administración» y «Usuario» (solo si `modo` no es `demo`) y «Reiniciar datos» | S00 §9; DOC (`LEEME.md` «Modo local») | oyente de `DOMContentLoaded`, `bt` |
| FR-010 | Cambiar de rol guarda el valor en `<clave>-rol` y recarga la página; es el sustituto local del inicio de sesión | S00 §9 | `CRAI_LOCAL_API.cambiarRol` |
| FR-011 | «Reiniciar datos» pide confirmación («Se borrarán los datos guardados en este navegador y se cargará de nuevo el catálogo inicial.») y borra `<clave>-db` y `<clave>-archivos`. `CRAI_LOCAL_API.exportar()` descarga `crai-datos-locales.json` con toda la base local | Implementación | `reiniciar`, `exportar` |
| FR-012 | `assets.upload` convierte el archivo a *data URL* con `FileReader`, rechaza por encima de 3 MB («En el entorno local los archivos deben pesar menos de 3 MB.») y un `MutationObserver` traduce los `src` `/_blob/<id>` al archivo local. `downloads.save` crea un enlace temporal y revoca la URL | Implementación | `assets.upload`, `fijarImg`, `downloads.save` |
| FR-013 | `window.CRAI_LOCAL` separa los entornos: `plataforma/index.html` declara `{modo:"plataforma", clave:"crai-plataforma"}` y `demo/index.html`, `{modo:"demo", clave:"crai-demo"}`. Al ser claves distintas, las dos bases **no se mezclan** | PDR-003; ADR-010 | `index.html:30` de cada copia |
| FR-014 | Los datos ficticios existen **solo** en `demo/` (ADR-010): `DEMO_UID = 'demo-estudiante'` y `demoGenerar` solo están en `demo/js/modulos.js`; `demo/js/base.js:80` fija `S.uid = DEMO_UID` conservando `S.realUid`, mientras `plataforma/js/base.js:80` usa `await user.id()`. El generador de `runtime-local.js` solo corre con `CONF.modo === 'demo'` y únicamente si no hay ningún documento `reservas/` | PDR-003; ADR-010 | `base.js:80`, `modulos.js:1008`, bloque final de `runtime-local.js` |
| FR-015 | Rótulos de entorno: `demo/index.html` trae la `.demobar` con «DEMO» y «Datos de ejemplo ficticios para presentación». La etiqueta «PROTOTIPO» se aplica solo cuando `CRAI_LOCAL.clave` es `crai-prototipo-unificado`, clave que **ningún** `index.html` del paquete usa; por eso no aparece en el paquete | PDR-003 | `demo/index.html:24`, `unificado.js:601` |
| FR-016 | Las migraciones de datos solo corren en copias locales: `migrarServicios()` se invoca condicionada a `window.CRAI_LOCAL`, en **ambas** copias del paquete; la actualización de `encuestas/enc-general` se condiciona a `window.CRAI_EG_DEF`, que solo existe porque `enc-general-def.js` se carga como archivo aparte en las copias modulares | Implementación | `unificado.js:622`, `encuesta-general.js:190`, `fin-reserva.js:359` |
| FR-017 | Los dos `index.html` declaran el orden de carga completo: `datos-catalogo` → `runtime-local` → `base` → `modulos` → `unificado` → `fin-reserva` → `perfil-encuesta` → `enc-general-def` → `encuesta-general`. El runtime va **antes** de la base porque esta lo consume en `init()` | ADR-005; R-05 | `index.html:31-39` |
| FR-018 | `datos/catalogo.json` es el catálogo exportable: 241 documentos en 11 colecciones (`caracteristicas` 8, `categorias` 17, `cfg` 2, `encuestas` 11, `grupos` 5, `programas` 75, `recursos` 64, `servCategorias` 5, `servicios` 45, `tiposUsuario` 6, `ubicaciones` 3). **No incluye** `usuarios`, `reservas`, `ocupacion`, `casos` ni `respuestas`: no lleva datos personales | Implementación; CAT | `datos/catalogo.json` |
| FR-019 | `datos/catalogos-encuesta.json` lleva los catálogos de perfil y `datos/computadores-codigos.csv`, las columnas «No. PC», «Nombre», «Código interno», «Código de barras» y «Estado del código», con «Pendiente» en los 8 equipos sin código (BR-040) | S08, S11; S00 §8; BR-040 | `datos/` |
| FR-020 | `despliegue/` entrega `crai_reserva_schema.sql`, `crai_experiencia_schema.sql`, `crai_evaluaciones_reserva.sql` y `crai_notificaciones_worker.js`. Estado: **escritos, no ejecutados ni probados**; es `UNKNOWN` si compilan en el PostgreSQL de la UAO. Ninguna variable lleva valor: el worker las exige por entorno | SQL; ADR-006; ADR-008 | [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md) §2 |
| FR-021 | `LEEME.md` explica cómo abrir el paquete y el modo local, y `documentacion.html` es la documentación extensa. Hoy **ambos están desactualizados**: `LEEME.md` describe `recomendaciones.js`, retirado por ADR-012 (TD-009), tiene la tabla de «Módulos agregados» mal formada y no lista `datos/catalogos-encuesta.json` en «Estructura»; `documentacion.html` se rotula «versión del 3 de diciembre de 2026» (TD-010) | DOC; TD-009; TD-010 | `LEEME.md:32-63`, `documentacion.html:13` |
| FR-022 | `propuesta-bienvenida/` incluye `index.html`, `movil.html` y `dc-lite.js`, un intérprete mínimo de las plantillas del lienzo. Es una maqueta estática: no carga el runtime local ni escribe datos | PDR-024 | `dc-lite.js:1-5` |
| FR-023 | Las dependencias externas se cargan por CDN con versión exacta y **sin SRI** (qrcodejs 1.0.0, xlsx 0.18.5, jsPDF 2.5.1, AutoTable 3.8.2) más Google Fonts. Sin conexión el paquete **se abre y opera**, pero con degradación conocida: el QR se muestra como texto, Excel y PDF avisan «No se pudo cargar el generador de Excel.» / «No se pudo cargar el generador de PDF.», la importación avisa «No se pudo cargar el lector de Excel.» y la tipografía Hanken Grotesk cae al respaldo del sistema. La exportación en CSV sí funciona | ADR-007; SEC-05 | `index.html:7-13`, `qr`, `exportar`, `xPDF` |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Se abre por `file://` sin servidor, sin compilación y sin instalar dependencias, en las dos copias | VERIFIED (prototipo, t9) |
| NFR-002 | Con CDN y Google Fonts bloqueados no hay errores de página | VERIFIED (prototipo, t9, t10) |
| NFR-003 | Celular iPhone 13: sin desplazamiento horizontal de la página | VERIFIED (prototipo, t25, t28), pero sobre las versiones publicadas: para el paquete, No verificado |
| NFR-004 | Privacidad: ningún archivo del paquete contiene datos personales. El único correo presente es el buzón institucional `crai@uao.edu.co` en `cfg/experiencia` | IMPLEMENTED (revisión del código y de `datos/` el 2026-12-07). No cubre la base de la versión publicada (SEC-06, Q-019) |
| NFR-005 | Aislamiento: las dos copias usan claves de `localStorage` distintas y no comparten datos entre sí ni con la versión publicada | IMPLEMENTED |
| NFR-006 | El paquete no envía correos ni declara ninguna integración funcionando (BR-055) | IMPLEMENTED |
| NFR-007 | Accesibilidad de la barra local: `role="region"` y `aria-label="Entorno local"`; botones con `type="button"` y texto | IMPLEMENTED. Auditoría automática PENDING |
| NFR-008 | Identidad conservada: logo, ilustraciones y fotografías originales, sin redibujar ni sustituir | IMPLEMENTED; carga del logo comprobada en t25 y t28 |
| NFR-009 | Auditabilidad por terceros: el código es legible por archivo y el catálogo, exportable | IMPLEMENTED. **Sin evidencia de una revisión externa realizada** |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplica en esta spec |
|---|---|---|
| BR-005 | Ocupación por recurso y fecha en un único registro | El runtime local guarda `ocupacion/{recursoId}__{fecha}` como un documento más del mapa `docs` (FR-004) |
| BR-006 | *Lease* corto antes de escribir franjas | `acquire` del runtime local (FR-005); `withLease` y `claim` no se modifican |
| BR-008 | La vista pública no muestra quién reservó | El paquete no agrega vistas: hereda el comportamiento. `datos/catalogo.json` tampoco lleva reservas (FR-018) |
| BR-040 | Códigos de barras `PC-01`…`PC-40`, 8 pendientes | `datos/computadores-codigos.csv` (FR-019) |
| BR-055 | Los correos quedan en cola; no se marcan enviados sin SMTP | En local no hay correo; el despacho lo haría `crai_notificaciones_worker.js` (FR-020, NFR-006) |

## Dependencias con otros módulos

- `base.js` consume el runtime en `init()`: sin `window.claude` muestra «Inicia sesión para usar CRAI Reserva» y se detiene. De ahí el orden de carga de FR-017.
- `modulos.js` aporta `demoGenerar` y `DEMO_UID`, que el bloque de demo del runtime invoca solo en `demo/` (FR-014).
- `unificado.js` aplica la etiqueta «PROTOTIPO» y lanza `migrarServicios` (FR-015, FR-016).
- Las funcionalidades que el paquete contiene tienen cada una su spec: [001](../001-unified-availability/spec.md) a [015](../015-unified-profile/spec.md). Esta spec trata del **empaquetado y el runtime**, no de lo empaquetado.

## Fuera de alcance

- El comportamiento de cada funcionalidad empaquetada: specs 001 a 015.
- La elección del stack de producción y la **ejecución** de los esquemas: ADR-006 y spec [020-institutional-integrations](../020-institutional-integrations/spec.md).
- La suite de regresión versionada que reemplace los scripts con rutas de sesión: spec [022-regression-suite](../022-regression-suite/spec.md) (TD-011).
- La propuesta de bienvenida como diseño: spec [017-welcome-page](../017-welcome-page/spec.md).
- La decisión sobre los datos personales de la versión publicada: Q-019.

## Supuestos

- **A1.** «Funciona sin internet» (S00 §2) se interpreta como «se abre y opera sin servidor ni conexión, con la degradación de FR-023», no como independencia total de la red. Reversible: empaquetar las cuatro librerías y la tipografía en local lo volvería literal.
- **A2.** El rótulo «Datos de ejemplo» de la barra local se mantiene tal cual en `plataforma/`, aunque esa copia lleve el catálogo real; corregirlo es un cambio de texto menor y reversible (ver preguntas abiertas).
- **A3.** El paquete se entrega descomprimido en una carpeta; el ZIP (`CRAI-Reserva-UAO.zip`, S00 §13) es solo el medio de transporte.

## Preguntas abiertas de esta spec

- **Q-007:** sin la respuesta de TI UAO no se pueden ejecutar los esquemas de `despliegue/` ni pasar FR-020 de `UNKNOWN`.
- **Q-005:** los 8 códigos de barras pendientes de `datos/computadores-codigos.csv`.
- **Q-019:** qué se hace con los datos de la versión publicada antes de migrar; condiciona NFR-004 fuera del paquete.
- **Q-020:** cuál lista de programas es la institucional; `datos/catalogo.json` (75) y `datos/catalogos-encuesta.json` (98) la duplican (TD-001).
- **PENDIENTE (sin Q asignada):** la barra del entorno local rotula «Datos de ejemplo» también en `plataforma/`, que lleva el catálogo real del CRAI. ¿Se cambia el texto por entorno (por ejemplo, «Entorno local · catálogo real») o se deja?
- **PENDIENTE (sin Q asignada):** ¿se empaquetan localmente qrcodejs, xlsx, jsPDF, AutoTable y Hanken Grotesk para que el paquete sea verdaderamente autónomo y se cierre SEC-05, o se asume la degradación de FR-023?
- **PENDIENTE (sin Q asignada):** ¿el paquete debe incluir también `datos/catalogo.json` de la copia `demo/` o basta el catálogo real? Hoy hay un único `datos/` compartido por las dos copias.
