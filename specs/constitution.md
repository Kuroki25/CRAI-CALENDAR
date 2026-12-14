# Constitución del proyecto CRAI Reserva UAO

> Principios que orientan toda especificación y decisión técnica. Se cambian solo con la aprobación del equipo CRAI, registrada como PDR. Cada artículo es verificable: indica qué se revisa.

**Art. 1 · Desarrollo guiado por especificaciones (SDD).** Toda funcionalidad nueva o cambio de comportamiento tiene una spec en `specs/NNN-nombre/` con requisitos trazables. Se recorre Context → Specify → Clarify → Plan → Tasks → Implement → Verify → Review → Document ([../docs/engineering/development-workflow.md](../docs/engineering/development-workflow.md)). No se implementa con ambigüedades críticas de negocio, seguridad o arquitectura.
*Se verifica:* el cambio referencia su spec y sus FR y AC.

**Art. 2 · Preservación del conocimiento existente.** Lo construido (reglas, flujos, textos, identidad, datos de catálogo) se conserva salvo una decisión explícita en contra. No se reconstruye ni se reconceptualiza lo que ya funciona.
*Se verifica:* criterios de equivalencia de [../docs/engineering/migration-strategy.md](../docs/engineering/migration-strategy.md).

**Art. 3 · Respeto por la identidad institucional.**
- No se redibuja ni recolorea el logotipo.
- No se sustituyen las ilustraciones ni las fotografías originales.
- No se inventa una identidad nueva.

Los tokens vigentes están en [../docs/design/design-system.md](../docs/design/design-system.md).
*Se verifica:* revisión `review-ui-ux`.

**Art. 4 · Experiencia centrada en las personas.** Dos pasos para reservar, una sola forma de buscar, reglas antes y no después, nunca empezar de cero, sin ajustes silenciosos. No se cambia una interfaz solo para que parezca más moderna.
*Se verifica:* principios de [../docs/design/ux-guidelines.md](../docs/design/ux-guidelines.md).

**Art. 5 · Accesibilidad.** Objetivo WCAG 2.1 AA:
- el estado nunca se comunica solo con color;
- todo se puede usar con teclado y con foco visible;
- cada campo tiene etiqueta visible;
- hay una alternativa a la grilla;
- se respeta la preferencia de reducir movimiento.

*Se verifica:* prueba de accesibilidad de la funcionalidad.

**Art. 6 · Seguridad desde el diseño.**
- Toda regla que proteja recursos o datos tiene su validación prevista en el servidor.
- Permisos mínimos para roles y agentes.
- No hay secretos en el repositorio.

*Se verifica:* [../docs/engineering/security.md](../docs/engineering/security.md) actualizado; revisión `security-reviewer` cuando aplica.

**Art. 7 · Privacidad (Ley 1581 de 2012).**
- Las vistas públicas no muestran quién reservó.
- Se piden solo los datos necesarios.
- Los reportes son agregados.
- Las encuestas confidenciales no guardan identidad.
- No hay datos personales reales en documentos, pruebas ni capturas.

*Se verifica:* revisión del cambio y de la evidencia.

**Art. 8 · Separación de responsabilidades.** La interfaz, las reglas de negocio, la persistencia, la autenticación, las notificaciones y los reportes se tratan como capas separables (S01 §20). La frontera de datos actual es `claude.use()` (ADR-003).
*Se verifica:* el plan nombra la capa afectada.

**Art. 9 · Modularidad.** Cada cambio se integra en el módulo existente correspondiente; no se crean aplicaciones paralelas (PDR-002). Calendarios CRAI es una aplicación distinta de Reservas CRAI, con acceso común, y no duplica sus funciones (PDR-034).
*Se verifica:* el plan identifica el módulo.

**Art. 10 · Única fuente de verdad.**
- Cada regla, decisión, catálogo y texto tiene un solo lugar. La documentación cita por ID en lugar de copiar.
- Los catálogos son datos administrables, no código.

*Se verifica:* sin duplicados nuevos; TD-001 no crece.

**Art. 11 · Prevención de duplicidades.** No se duplican funcionalidades, tablas, usuarios, preguntas de encuestas ni procesos de reserva. Antes de crear, se busca lo existente.
*Se verifica:* el plan incluye la búsqueda de lo existente.

**Art. 12 · Validación mediante pruebas.** Nada pasa a `VERIFIED` sin evidencia reproducible (script, fecha, entorno). Los escenarios de regresión se mantienen en verde.
*Se verifica:* [../docs/engineering/testing-strategy.md](../docs/engineering/testing-strategy.md).

**Art. 13 · Cambios incrementales.** Cambios pequeños y reversibles, una tarea a la vez, con verificación entre pasos.
*Se verifica:* `tasks.md` con tareas acotadas.

**Art. 14 · Trazabilidad de decisiones.** Toda decisión de producto es un PDR y toda decisión técnica, un ADR, con fecha, fuente y estado. Los requisitos citan su fuente.
*Se verifica:* los registros se actualizan en la etapa Document.

**Art. 15 · Documentación mantenible.** Documentos cortos con una responsabilidad clara, enlazados entre sí y actualizados en el mismo cambio que el código.
*Se verifica:* skill `update-context`.

**Art. 16 · Prohibido inventar requisitos o datos.**
- No hay cifras, plazos legales, ubicaciones, integraciones, usuarios ni resultados de prueba inventados.
- Lo que falta se registra como pregunta (`Q-xxx`) con lo que depende de ella.
- Los datos ficticios solo existen en la demo, rotulados.

*Se verifica:* cada dato tiene fuente.

**Art. 17 · Revisión humana de decisiones críticas.** Las decisiones de negocio, seguridad, privacidad, arquitectura de producción, publicación y migración de datos las aprueba una persona del equipo CRAI. Los agentes proponen y no aprueban.
*Se verifica:* PDR o ADR con estado APPROVED antes de implementar.

**Art. 18 · Protección de la versión estable.**
- La plataforma estable solo cambia por instrucción explícita del equipo CRAI.
- Las propuestas se evalúan primero en el prototipo o en la demo.
- Toda publicación registra la versión anterior para poder volver atrás ([../docs/handoff/progress.md](../docs/handoff/progress.md)).
- Los originales de `references/` no se modifican.

*Se verifica:* entrada en progress.md con las versiones.
