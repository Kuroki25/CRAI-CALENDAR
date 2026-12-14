# 026 · Fusión de Reserva de espacios y Calendario CRAI

| | |
|---|---|
| **Estado de la spec** | `PENDING` · falta la aprobación del equipo y la autorización de las personas cuyos datos aparecen |
| **Implementación** | `IMPLEMENTED` en `CRAI-App-Local/` (prototipo integrado local, fuera de este repositorio; ver [../../docs/architecture/integrated-prototype.md](../../docs/architecture/integrated-prototype.md)) |
| **Verificación** | `VERIFIED (prototipo local)`: `probar_fusion.js` 19/19, `probar_tema.js` 12/12, `probar_tema_reserva.js` 9/9 (reejecutadas el 2026-12-11). Ver [acceptance-criteria.md](acceptance-criteria.md) |
| **Aprobación** | Pendiente |
| **Fuente** | Encargo del equipo del 2026-12-09, con los dos ZIP adjuntos |

## Qué llegó, y qué cambia

El equipo entregó por fin los dos proyectos:

- **`CRAI Reserva · Búsqueda unificada proyecto principal.zip`** — 60 archivos, **26 módulos
  JS**. Esto **resuelve Q-059**: los 17 módulos que faltaban existen. Además es una versión
  **más reciente** que la del repositorio: `base.js`, `modulos.js`, `unificado.js`,
  `fin-reserva.js`, `datos-catalogo.js` y `css/unificado.css` difieren.
- **`Calendario CRAI · prototipo administracion y formularios.zip`** — un `index.html` de
  901 KB, autocontenido, más 4 fotografías. Es una agenda de asesorías y servicios.

## Problema

Son dos aplicaciones separadas que comparten el mismo equipo y las mismas personas. Quien
quiere una asesoría no tiene cómo llegar a ella desde donde reserva un espacio, y el
personal tiene que saltar entre dos administraciones sin puente.

## Alcance

**Cubre:** una aplicación local que ejecuta las dos, un acceso de Reserva al Calendario con
la cara de quien atiende, la confirmación por correo a quien solicita, su constancia en
administración, y la navegación entre ambos paneles.

**No cubre:**

- **Modificar ninguna de las dos aplicaciones.** La fusión envuelve funciones y añade
  archivos; no edita una sola línea de las existentes (ADR-005).
- **Modificar los paneles de administración**, por instrucción expresa del equipo. Se añadió
  una entrada nueva y un enlace; nada de lo que había se tocó.
- **Enviar correo de verdad desde el navegador.** No se puede sin servidor. Ver FR-004.
- **Publicar en GitHub.** El equipo lo aplazó el 2026-12-09.

## Requisitos funcionales

| ID | Requisito | Fuente |
|---|---|---|
| FR-001 | Las dos aplicaciones corren en la misma carpeta local y se abren con un doble clic, sin instalar nada | Encargo §1 |
| FR-002 | La interfaz y el comportamiento de cada una se conservan sin cambios | Encargo §1.2 («regla fundamental») |
| FR-003 | Reserva ofrece **Asesorías**: el equipo con su fotografía y los servicios de cada quien, y de ahí un clic lleva a elegir fecha | Encargo §3 |
| FR-004 | Al confirmar una asesoría se prepara la confirmación **para quien la solicitó**, con los datos de la cita, y se puede abrir en su programa de correo ya redactada | Encargo §2 |
| FR-005 | Esa confirmación queda registrada, con su fecha, en el módulo de administración | Encargo §2 |
| FR-006 | En ningún momento se afirma que el correo se envió, porque no se envía | ADR-008, `.claude/rules/business-rules.md` |
| FR-007 | Desde la administración de cada aplicación se llega a la de la otra | Encargo §4 («prioridad») |
| FR-008 | Se publican los servicios que ofrece el personal, con su responsable | Encargo §4 |
| FR-009 | Quien no tiene fotografía se muestra con sus iniciales, nunca con la de otra persona | Encargo §6, Ley 1581 |
| FR-010 | Personas y servicios son datos editables en un archivo, no código | TD-001 |
| FR-011 | El modo claro/oscuro se puede cambiar **desde cualquiera de las tres páginas**: portada, Reserva y Calendario, panel y páginas públicas | Pedido del 2026-12-09 |
| FR-012 | La preferencia de tema es **una sola para las dos aplicaciones**: elegirla en una vale en la otra | NFR-001 |
| FR-013 | Los componentes de la fusión siguen el tema; ningún color queda fijo en claro | NFR-004 |

## Requisitos no funcionales

| ID | Requisito | Fuente |
|---|---|---|
| NFR-001 | El recorrido para pedir asesoría es de dos pasos: con quién, y cuándo | Encargo §3 («regla de oro») |
| NFR-002 | Sin errores de página en ninguna de las dos aplicaciones | `.claude/rules/testing.md` |
| NFR-003 | Sin desplazamiento horizontal en 390 px | `.claude/rules/testing.md` |
| NFR-004 | El rojo `--rojo` sigue reservado para «Reservar espacio» y el foco | `.claude/rules/ui-ux.md` |

## Supuestos

- **A1.** Elegir la fecha ocurre en el Calendario, no en Reserva. Esa pantalla ya existe,
  conoce la disponibilidad real y está hecha para eso; rehacerla en Reserva duplicaría el
  proceso de reserva, que el proyecto prohíbe expresamente.
- **A2.** `eq-diego-pelaez-web.jpg` **no se asignó** a Diego Armando Rosero: el archivo dice
  «Peláez» y el servicio es de «Rosero». Son apellidos distintos y poner la cara de una
  persona sobre el nombre de otra no es un detalle menor. Queda como Q-061.
- **A3.** `eq-yuliana-galeano-web.jpg` no se usó: Yuliana Galeano no aparece en la lista de
  servicios que se entregó. Q-061.
- **A4.** Los correos de cada persona se dejaron vacíos: no se inventan direcciones.
- **A5.** **El control de tema de Reserva va flotante, no en su cabecera.** Se midió: su
  `.wrap` está topado en 1320 px y ya va lleno exacto, así que cualquier control dentro
  —incluso uno de 30 px— empuja «Reservar espacio» a un segundo renglón, y también a
  1800 px, porque el tope no depende del ancho de la ventana. Fijo y fuera del flujo, su
  cabecera queda intacta. **Decisión del equipo, 2026-12-09**, entre tres opciones
  presentadas con sus consecuencias.

## Datos personales

Los nombres y las fotografías son de **personas reales**. Mientras la aplicación corra en
el equipo de quien la abre, no salen de ahí. **Antes de publicarla en una URL hace falta la
autorización de cada persona** para el tratamiento de sus datos y su imagen (Ley 1581 de
2012). Queda como Q-062, prioridad A, y bloquea cualquier publicación.
