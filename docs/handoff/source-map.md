# Mapa de fuentes

> Responsabilidad: de dónde sale cada bloque de conocimiento de este paquete y qué fuentes **no** estuvieron disponibles. Las rutas son relativas a la raíz del repositorio.

## Fuentes usadas

| Código | Fuente | Ubicación | Fecha | Qué aporta |
|---|---|---|---|---|
| S00 | Documento «CRAI Reserva UAO · Contexto completo, identidad visual, UI y UX» (exportado del documento colaborativo) | `references/source-documents/00-contexto-completo-2026-12-03.md` | 2026-12-03 | Resumen, identidad, UI, UX, reglas, catálogo, arquitectura, restricciones, pendientes |
| S01 | Especificación «CRAI Reserva» | `references/source-documents/01-crai-reserva-plataforma.txt` | 2026-12-02 | Alcance original, roles, fases, escenarios de prueba |
| S02 | Especificación «Estadísticas de usabilidad y experiencia del usuario» | `…/02-estadisticas-experiencia-usuario.txt` | 2026-12-02 | Encuestas, indicadores, PQRSF, escalamiento, notificaciones |
| S03 | Especificación «Plano interactivo» | `…/03-plano-interactivo.txt` | 2026-12-02 | Plano por piso, constructor, restricciones de planos |
| S04 | Especificación «Experiencia digital de bienvenida» | `…/04-experiencia-bienvenida.txt` | 2026-12-03 | Bienvenida, hero, accesos, pisos, cifras |
| S05 | Especificación «Unificación funcional y visual de la consulta de disponibilidad» | `…/05-unificacion-consulta-disponibilidad.txt` | 2026-12-03 | Base de la spec 001. **Truncada en la §11** |
| S06 | «Alerta de recomendaciones antes de reservar» | `…/06-alerta-recomendaciones.txt` | 2026-12-04 | BR-021 |
| S07 | «Alerta de finalización de reserva y calificación» | `…/07-alerta-fin-reserva-y-calificacion.txt` | 2026-12-04 | BR-036, primera versión de la evaluación |
| S08 | Perfiles de usuario de la encuesta general (catálogos) | `…/08-perfiles-encuesta-general.txt` | 2026-12-04 | 98 programas, 29 dependencias, 6 facultades |
| S09 | «Actualización de la encuesta de satisfacción general» | `…/09-actualizacion-encuesta-general.txt` | 2026-12-04 | BR-058 |
| S10 | «Encuesta de experiencia del servicio de reserva de espacios» | `…/10-encuesta-experiencia-reserva.txt` | 2026-12-04 | BR-037, panel de resultados |
| S11 | Perfiles para «Mis datos» | `…/11-perfiles-mis-datos.txt` | 2026-12-04 | PDR-018 (mismo contenido que S08) |
| S12 | «Preparación del contexto de ingeniería para desarrollo asistido por IA» | `…/12-contexto-ingenieria-ia.txt` | 2026-12-04 | Origen de este paquete |
| CODE | Código del prototipo | `references/original-prototype/` | 2026-12-04 | Tokens, componentes, reglas implementadas, modelo de datos, rutas, roles |
| CAT | Catálogo en ejecución (exportado con Playwright desde el paquete) | `references/source-documents/catalogo-en-ejecucion-2026-12-04.json` | 2026-12-04 | Pestañas, configuración, catálogo, servicios, encuestas |
| DOC | `documentacion.html` y `LEEME.md` del paquete | `references/original-prototype/paquete-CRAI-Reserva-UAO/` | 2026-12-03 y 04 | Historia, estructura, arquitectura, pendientes, versiones publicadas |
| SQL | Esquemas y worker de despliegue | `…/paquete-CRAI-Reserva-UAO/despliegue/` | 2026-12-03 y 04 | Modelo relacional objetivo |
| CONV | Conversación del 2026-12-04 (mensajes de la usuaria y resumen de la sesión) | No versionada; extracto en [progress.md](progress.md) | 2026-12-04 | PDR-010…PDR-023 |
| EVID | Scripts de verificación y capturas | `references/verification-evidence/`, `references/screenshots/` | 2026-12-04 | Estados VERIFIED (prototipo) |
| BRAND | Logo, fotografías e ilustraciones originales | `references/brand-assets/` | 2026-12-03 | Identidad visual |
| S13 | Encargos del equipo del 2026-12-09 y 10: fusión de Reserva y Calendario CRAI (con los dos ZIP), cuentas, sesiones de uso, reporte de fallos | Mensajes de las sesiones de trabajo; resumen en [progress.md](progress.md) | 2026-12-09 y 10 | Specs 026, 027; PDR-028, PDR-029, PDR-033 |
| S14 | Directorio del CRAI «Equipo CRAI fotos y perfiles.zip» (CSV de equipo y perfiles, fotos recortadas) | **No versionado** (datos personales); procesado en `CRAI-App-Local/fusion/datos-crai.js` sin correos ni teléfonos | 2026-12-10 | PDR-032, Q-061, Q-065 |
| CONV-2026-12-11 | Pedido de fotos en administración, nombres de las dos áreas y encargo «Calendario de actividades» | Resumen en [progress.md](progress.md) | 2026-12-11 | Spec 028, PDR-030, PDR-031 |
| CONV-2026-12-12b | Aclaraciones del responsable del producto: dos aplicaciones con acceso común (referencia LibCal), prototipo como referencia, finalidad de Calendarios CRAI, áreas y servicios, dimensionamiento y operación, continuidad | Instrucción del responsable del producto, resumida en [progress.md](progress.md) | 2026-12-12 | PDR-034…PDR-036; 030; Q-073…Q-084 |
| CONV-2026-12-13 | Cuestionario de Calendarios CRAI respondido por el responsable del producto: catálogo, atención, capacidades, integraciones, notificaciones, plataforma compartida, datos y operación | [cuestionario-calendarios-crai.md](cuestionario-calendarios-crai.md), resumen en [progress.md](progress.md) | 2026-12-13 | PDR-037…PDR-042; ADR-021; 030 |
| CONV-2026-12-12 | Contexto confirmado de Calendarios CRAI (miles de usuarios; consulta y administración; crecimiento, alta demanda, usabilidad, accesibilidad, integridad, mantenibilidad), propuesta de arquitectura y tecnologías, metas iniciales por validar | Instrucción del equipo, resumida en [progress.md](progress.md) | 2026-12-12 | Spec 030, ADR-019, ADR-020, Q-073…Q-081 |
| CODE-LOCAL | Código del prototipo integrado | `CRAI-App-Local/` (fuera del repositorio) | 2026-12-12 | [../architecture/integrated-prototype.md](../architecture/integrated-prototype.md), BR-073…BR-088, spec 029 |

## Qué documento usa qué fuente

| Documento | Fuentes principales |
|---|---|
| `docs/product/*` | S00, S01, S02, CAT, CONV |
| `docs/design/brand-identity.md`, `design-system.md` | CODE (CSS), S00 §3, BRAND |
| `docs/design/ux-guidelines.md`, `user-flows.md`, `component-inventory.md` | CODE, S00 §4–6, §10, S05 |
| `docs/architecture/*` | CODE, CAT, SQL, DOC §8–9 |
| `docs/engineering/*` | CODE, SQL, EVID, S01 §19–23, S12 |
| `specs/001-unified-availability/*` | S05, CODE (`unificado.js`), EVID |
| `specs/026…029/*`, `docs/architecture/integrated-prototype.md` | S13, S14, CONV-2026-12-11, CODE-LOCAL |

## Fuentes no disponibles

| Fuente | Mencionada en | Efecto |
|---|---|---|
| Historial verbatim de la conversación del 2026-12-02 y 03 | — | Las decisiones de esas fechas se toman de S00 y DOC; su redacción exacta y su autoría no se pueden citar |
| Texto completo de S05 desde la §11 | S05 | La spec 001 no cubre lo que la usuaria pudo pedir después de «Selección de un…» (Q-001) |
| Prototipo de referencia con datos simulados adjunto a S05 | S05 §1, §5 | Solo se conoce la implementación propia |
| Capturas de LibCal | S01 §3 | Sin referencia visual del sistema anterior |
| Tablero «Hoja de ruta» y video de presentación (artefactos publicados) | DOC §14 | La hoja de ruta de [../product/scope.md](../product/scope.md) se reconstruye desde las specs |
| Manual de marca UAO y logo blanco original | S00 §3 | Q-018 |
| Planos arquitectónicos | S03 | Q-002 |
| Documentación oficial de Anthropic citada en S12 (context engineering, best practices, memory, skills, sub-agents, harnesses) | S12 §4 | La búsqueda web no estaba habilitada. Las convenciones de Claude Code (CLAUDE.md, `.claude/rules` con `paths`, skills con `SKILL.md`, subagentes con frontmatter) se aplicaron según el conocimiento del modelo a junio de 2026. **Validar contra la documentación vigente** |

## Memoria de agentes frente a decisiones oficiales

La memoria automática de un agente (por ejemplo, la de Claude) **no** es fuente oficial. Las decisiones oficiales son las de [../product/product-decisions.md](../product/product-decisions.md) y [../architecture/technical-decisions.md](../architecture/technical-decisions.md), versionadas en este repositorio.
