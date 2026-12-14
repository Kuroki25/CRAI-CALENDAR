# Flujo de trabajo (Spec-Driven Development)

> Responsabilidad: cómo se trabaja en este proyecto, etapa por etapa, y la convención de identificadores. Los principios están en [../../specs/constitution.md](../../specs/constitution.md). Los procedimientos ejecutables están en las skills de `.claude/skills/`.

## Flujo

```mermaid
flowchart LR
  C[Context] --> S[Specify] --> Q[Clarify] --> P[Plan] --> T[Tasks] --> I[Implement] --> V[Verify] --> R[Review] --> D[Document]
  Q -- ambigüedad crítica --> S
  V -- falla --> I
  R -- cambios --> I
```

| Etapa | Objetivo | Entradas | Actividades | Entregable | Termina cuando | Responsable | Validación |
|---|---|---|---|---|---|---|---|
| **Context** | Entender el estado real antes de proponer | `CLAUDE.md`, [project-status.md](../product/project-status.md), [progress.md](../handoff/progress.md), documentos del área | Leer solo lo pertinente; ubicar código y reglas afectadas; revisar el prototipo (flujos, navegación, identidad, separación administrativa) y, si algo no se puede determinar, pedir una demostración o aclaración concreta (PDR-036) | Lista de documentos, reglas (BR) y funcionalidades (F) involucradas | Se puede nombrar qué existe y qué falta | Agente o persona que inicia | Ninguna afirmación sin fuente |
| **Specify** | Describir **qué** y **por qué** | Pedido del equipo CRAI, contexto | Skill `create-spec`: `specs/NNN-nombre/spec.md` con FR, NFR, BR citadas, AS-IS y TO-BE | `spec.md` | Requisitos con ID, fuente y estado | Product (agente `product-analyst`) | Sin requisitos inventados; cada FR con fuente |
| **Clarify** | Resolver ambigüedades | `spec.md` | Registrar preguntas en [open-questions.md](../handoff/open-questions.md); preguntar al equipo | Spec sin ambigüedades críticas | No quedan preguntas críticas de negocio, seguridad o arquitectura abiertas | Product + persona del CRAI | Las menores se resuelven con un supuesto documentado |
| **Plan** | Decidir **cómo** | `spec.md` aprobada | Skill `plan-feature`: componentes afectados, estado, datos, riesgos, ADR si aplica | `plan.md` | Cada FR tiene un enfoque técnico | Arquitectura (`software-architect`) | Respeta ADR vigentes; no elige stack sin ADR aprobado |
| **Tasks** | Dividir en pasos verificables | `plan.md` | Tareas `T-NNN` pequeñas, ordenadas, con el FR y el AC que cubren | `tasks.md` | Toda tarea traza a FR y AC | Arquitectura | Sin tareas huérfanas |
| **Implement** | Construir lo aprobado | `tasks.md` | Skill `implement-feature`: una tarea a la vez, cambios mínimos, sin tocar `references/` | Código y cambios | Tareas marcadas | Frontend (`frontend-ux`) o la persona desarrolladora | Reglas de `.claude/rules/` |
| **Verify** | Demostrar que cumple | `acceptance-criteria.md`, `test-cases.md` | Skill `verify-feature`: ejecutar TC, guardar evidencia | Informe con resultado por AC | Todos los AC en pasa, o falla documentada | QA (`qa-verifier`) | Evidencia reproducible; nada se marca VERIFIED sin evidencia |
| **Review** | Revisión independiente | Cambios + evidencia | `review-ui-ux`, `security-reviewer` cuando aplique; revisión humana de decisiones críticas | Observaciones | Observaciones cerradas o aceptadas | Persona del CRAI + agentes revisores | Aprobación humana registrada (PDR o ADR) |
| **Document** | Dejar el contexto al día | Todo lo anterior | Skills `update-context` y `prepare-handoff` | Documentos actualizados y [progress.md](../handoff/progress.md) | Estado, decisiones y preguntas reflejan la realidad | Quien implementó | Sin contradicciones entre documentos |

**Regla de parada:** no se pasa a Plan ni a Implement con ambigüedades críticas de negocio, seguridad o arquitectura (constitución, artículo 1). Las decisiones menores y reversibles pueden tomarse documentando el supuesto en la spec, en la sección «Supuestos».

## Identificadores

| Prefijo | Qué identifica | Dónde vive | Alcance |
|---|---|---|---|
| `F-xx` | Funcionalidad del producto | [project-status.md](../product/project-status.md) | Global |
| `BR-xxx` | Regla de negocio | [business-rules.md](../product/business-rules.md) | Global |
| `PDR-xxx` | Decisión de producto | [product-decisions.md](../product/product-decisions.md) | Global |
| `ADR-xxx` | Decisión técnica | [technical-decisions.md](../architecture/technical-decisions.md) | Global |
| `Q-xxx` | Pregunta abierta | [open-questions.md](../handoff/open-questions.md) | Global |
| `TD-xx`, `R-xx` | Deuda técnica, riesgo | [prototype-inventory.md](../handoff/prototype-inventory.md) | Global |
| `FR-xxx`, `NFR-xxx` | Requisito funcional o no funcional | `specs/NNN-*/spec.md` | **Por spec**. Se cita como `001/FR-003` fuera de la spec |
| `AC-xxx` | Criterio de aceptación | `specs/NNN-*/acceptance-criteria.md` | Por spec |
| `TC-xxx` | Caso de prueba | `specs/NNN-*/test-cases.md` | Por spec |
| `T-xxx` | Tarea | `specs/NNN-*/tasks.md` | Por spec |

Los ID no se reutilizan. Un elemento retirado se marca `DEPRECATED` y no se borra.

## Estados

`APPROVED` · `IMPLEMENTED` · `VERIFIED` · `PROPOSED` · `PENDING` · `DEPRECATED` · `UNKNOWN`.

- Una funcionalidad implementada **no** se considera aprobada, verificada ni lista para producción por ese solo hecho.
- `VERIFIED` siempre indica el entorno: prototipo o producción.

## Definición de terminado

Una tarea o funcionalidad está terminada cuando:

1. **Funcionalidad:** cumple sus AC con evidencia guardada (script, fecha, entorno y resultado).
2. No rompe los escenarios de regresión ([testing-strategy.md](testing-strategy.md)).
3. **Permisos:** cada operación protegida se probó con un rol autorizado y con uno no autorizado; cuando exista servidor, la prueba negativa se hace contra el servidor, no solo contra la interfaz ([security.md](security.md)).
4. **Usabilidad y accesibilidad:** escritorio (1366 × 900) y celular (390 px) sin desplazamiento horizontal; teclado y foco; estados de carga, vacío y error con recuperación; contraste y etiquetas; el estado no depende solo del color; identidad respetada (revisión `review-ui-ux` si toca la interfaz).
5. **Calidad aplicable:** los NFR de la spec que apliquen (rendimiento, concurrencia, observabilidad, respaldos) tienen su medición registrada o quedan marcados explícitamente como «no medido». Una prueba **planificada** no se reporta como ejecutada.
6. Se actualizaron el estado, las decisiones y las preguntas.
7. Se agregó una entrada en [progress.md](../handoff/progress.md).
8. Si cambió la versión publicada, se registró en [progress.md](../handoff/progress.md) la versión nueva y la anterior que permite volver atrás (constitución, artículo 18). Los snapshots de `references/` no se sobrescriben: un snapshot nuevo se agrega con fecha en su nombre.
