# CRAI Reserva UAO · Contexto de ingeniería

Repositorio de conocimiento para continuar el desarrollo de **CRAI Reserva**, la plataforma de reservas y experiencia del usuario del CRAI-Biblioteca de la Universidad Autónoma de Occidente. Usa Spec-Driven Development (SDD) con personas y agentes de IA (Claude Code u otros).

No contiene una aplicación nueva. Preserva el prototipo existente (`references/`), la versión desplegable de Reserva (`app/`) y convierte lo aprendido en documentación, especificaciones e instrucciones verificables. Corte de la información: **2026-12-12**.

Desde el 2026-12-09 existe además un **prototipo integrado local** (`CRAI-App-Local/`, fuera de este repositorio) que une Reserva con el **Calendario CRAI** (asesorías, capacitaciones, agenda del personal) y agrega cuentas, sesiones de uso de los computadores y reporte de fallos. Está documentado aquí (specs 026–029 y [docs/architecture/integrated-prototype.md](docs/architecture/integrated-prototype.md)); su código no se migra al repositorio sin instrucción del equipo.

El proyecto está **especificado por completo** en [specs/](specs/README.md): cada funcionalidad `F-01`…`F-32` tiene una spec responsable, incluidas las no implementadas y la deuda pendiente. Las specs no eligen el stack de producción: esa decisión sigue abierta (ADR-006).

## Por dónde empezar

| Si eres… | Lee |
|---|---|
| Agente de IA | `CLAUDE.md` (se carga solo en Claude Code) y luego lo que indique según la tarea |
| Persona nueva en el proyecto | Este README → [docs/product/product-context.md](docs/product/product-context.md) → [docs/product/project-status.md](docs/product/project-status.md) → [docs/handoff/progress.md](docs/handoff/progress.md) |
| Equipo CRAI (decisiones) | [docs/handoff/open-questions.md](docs/handoff/open-questions.md) y [docs/product/product-decisions.md](docs/product/product-decisions.md) |
| TI UAO | [docs/engineering/migration-strategy.md](docs/engineering/migration-strategy.md), [docs/engineering/security.md](docs/engineering/security.md), [docs/architecture/data-model.md](docs/architecture/data-model.md) |

## Estructura

```
CLAUDE.md                      punto de entrada para agentes (< 200 líneas)
README.md                      este archivo
docs/
  product/                     negocio, producto, alcance, reglas (BR), decisiones (PDR), estado (F)
  design/                      identidad, tokens, pautas UX, flujos, componentes
  architecture/                arquitectura actual, dominio, datos, estado compartido, ADR
  engineering/                 flujo SDD, migración, seguridad, pruebas
  handoff/                     inventario del prototipo, fuentes, preguntas, progreso
specs/
  README.md                    índice de specs y su correspondencia con las funcionalidades F-xx
  constitution.md              principios del proyecto
  001-unified-availability/    consulta unificada (spec, plan, tasks, AC, TC)
  002…016-*/                   el resto de lo implementado, especificado a posteriori
  017…020-*/                   propuestas no implementadas (bienvenida, plano, fase 3, integraciones)
  021…023-*/                   deuda y preparación para producción
  024…025-*/                   despliegue en GitHub Pages y correcciones
  026…029-*/                   prototipo integrado: fusión, cuentas y sesiones de uso, actividades, Calendario CRAI
app/                           Reserva desplegable (GitHub Pages)
.claude/
  rules/                       reglas para agentes (algunas limitadas por ruta)
  skills/                      7 procedimientos reutilizables (create-spec … prepare-handoff)
  agents/                      5 subagentes especializados
references/                    originales sin modificar (ver references/README.md)
```

## Estado en una frase

El prototipo de Reserva funciona y está publicado (plataforma estable, demo, prototipo, paquete y GitHub Pages) con lo pedido hasta el 2026-12-07; el prototipo integrado con el Calendario CRAI funciona en local con lo pedido hasta el 2026-12-11 (198 pruebas automáticas pasan). **Ninguno es producción institucional.** El stack de producción, la integración con TI y varias decisiones del CRAI están pendientes ([open-questions](docs/handoff/open-questions.md)).

## Agentes, skills y automatizaciones

**Subagentes:**
- `product-analyst`
- `software-architect` (incluye backend y datos, porque aún no hay backend propio)
- `frontend-ux`
- `security-reviewer` (solo lectura)
- `qa-verifier` (independiente de quien implementa)

No se crearon agentes de backend ni de datos por separado para no duplicar responsabilidades sin código que los justifique.

**Skills:**
- `create-spec` → `plan-feature` → `implement-feature` (solo a pedido explícito) → `verify-feature`;
- `review-ui-ux` y `update-context` en cualquier momento;
- `prepare-handoff` al cerrar sesión.

**No configurados a propósito.** Ninguno tiene hoy una dependencia real que lo justifique.

| Elemento | Cuándo aportaría valor | Qué necesita |
|---|---|---|
| Hooks (por ejemplo, ejecutar la regresión al editar `*.js`) | Cuando exista una suite de pruebas versionada (TD-011) | `package.json` y comandos de prueba reales |
| MCP de base de datos | Cuando exista el PostgreSQL de la UAO | Credenciales de solo lectura entregadas por TI |
| MCP de correo | Para probar el worker de notificaciones | SMTP o Graph autorizados (Q-007) |
| Configuración de permisos (`settings.json`) | Cuando haya un repositorio de código con comandos | Lista de comandos permitidos |

## Limitaciones conocidas de este paquete

Detalle en [docs/handoff/source-map.md](docs/handoff/source-map.md#fuentes-no-disponibles):
- historial verbatim de los días 2 y 3 de diciembre no disponible;
- especificación de unificación truncada en la §11;
- sin capturas de LibCal, hoja de ruta ni video;
- documentación oficial de Anthropic no consultada en línea, porque la búsqueda web no estaba habilitada: validar el formato de `.claude/` contra la documentación vigente de Claude Code.

## Ramas

- `Master`: rama estable (producción).
- `develop`: rama de integración para el desarrollo.
