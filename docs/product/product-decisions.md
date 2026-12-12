# Registro de decisiones de producto (PDR)

> Responsabilidad: registro único de decisiones de producto y UX, con fuente y estado. Las decisiones técnicas están en [../architecture/technical-decisions.md](../architecture/technical-decisions.md) (ADR).
>
> **Quién decide.** Las decisiones las tomó la persona del equipo CRAI que dirige el proyecto, en sesiones de trabajo entre el 2 y el 11 de diciembre de 2026. Una decisión `APPROVED` está aprobada por ella. Donde el CRAI debe dar una **aprobación institucional formal**, se indica como pendiente.
>
> **Fuentes:**
> - `S00`: `references/source-documents/00-contexto-completo-2026-12-03.md`
> - `S01`…`S12`: los demás documentos de `references/source-documents/`
> - `CONV-AAAA-MM-DD`: mensaje de la conversación de esa fecha. El historial verbatim anterior al 2026-12-04 no está disponible; ver [../handoff/source-map.md](../handoff/source-map.md).

| ID | Fecha | Decisión | Estado | Fuente |
|---|---|---|---|---|
| PDR-001 | 2026-12-02 | El producto se llama **CRAI Reserva**: plataforma propia inspirada en LibCal, Skedda, Affluences, Whatspot, Robin y LibreBooking, sin copiar sus interfaces | APPROVED | S01 §1–2 |
| PDR-002 | 2026-12-02 | Una sola aplicación con dos módulos integrados (Reservas y Experiencia del usuario). No crear aplicaciones independientes ni duplicar tablas, usuarios o funciones | APPROVED | S01, S02, S03 §12, S04 §16 |
| PDR-003 | 2026-12-02 | Nada decorativo ni simulado. Las cifras salen de la base de datos; los datos ficticios solo en la demo, rotulados | APPROVED | S01 §24, S04 §9 |
| PDR-004 | 2026-12-03 | Catálogo real: 9 tipos en 3 pisos, 63 recursos. **Sala CELEE fuera por ahora**; «Otros niveles» eliminado | APPROVED | S00 §6, §8 |
| PDR-005 | 2026-12-03 | Duración máxima de 2 h; 1 h 30 min para Capacitaciones, Zona Gamer y Digicampus. Mínimos por tipo (30 o 60 min). Si se pide más, se informa | APPROVED | S00 §7–8 |
| PDR-006 | 2026-12-03 | Sala de capacitaciones (hasta 30 días antes) y Sala Digicampus (14 días) requieren aprobación del CRAI | APPROVED | S00 §8 |
| PDR-007 | 2026-12-03 | Agrupación visible: Salas, Uso individual, Capacitaciones, Zonas de entretenimiento. Tipo de espacio agrupado por piso | APPROVED | S00 §8; S05 §7 |
| PDR-008 | 2026-12-03 | Vocabulario fijo («Cubículos individuales», «Identificación (sin puntos)», «Administrativo», «Invitado»…) | APPROVED | S00 §10 |
| PDR-009 | 2026-12-03 | Límites por tipo de usuario (anticipación, reservas por día y semana) como **valores iniciales editables** | APPROVED | S00 §8 |
| PDR-010 | 2026-12-04 | «Servicio relacionado» en «Cuéntanos cómo podemos mejorar»: se conservan los servicios de formación indicados; se **elimina** Comunicación oral y escrita; Espacios y tecnología queda con 9 servicios; «Extensión cultural» pasa a **Break Cultural** con 5 servicios. Lo retirado queda inactivo, no se borra | APPROVED | CONV-2026-12-04 |
| PDR-011 | 2026-12-04 | Antes de reservar, botón «Antes de reservar: lee nuestras recomendaciones» y ventana obligatoria. El botón de continuar pasa de rojo a verde al aceptar. No se confirma sin aceptar. Aplicado a plataforma, demo y paquete | APPROVED, IMPLEMENTED | S06; CONV-2026-12-04 («si») |
| PDR-012 | 2026-12-04 | Aviso «¡Tu reserva está por finalizar!» 10 minutos antes del fin y evaluación al terminar, con almacenamiento y vista administrativa | APPROVED, IMPLEMENTED | S07 |
| PDR-013 | 2026-12-04 | Perfiles dinámicos en la encuesta general: tipo de usuario → un solo campo (programa, facultad / Instituto de Idiomas, dependencia o visitante), con catálogos de la usuaria | APPROVED, IMPLEMENTED | S08 |
| PDR-014 | 2026-12-04 | Encuesta general de 18 preguntas en 10 secciones, con matrices Likert, condicionales, progreso, Anterior/Siguiente y guardado. Sin eliminar ni duplicar preguntas existentes; se conserva el histórico | APPROVED, IMPLEMENTED | S09 |
| PDR-015 | 2026-12-04 | «Encuestas abiertas» pasa a **«Encuesta de experiencia del servicio de reserva de espacios»**: 9 preguntas en 3 pasos, una por reserva, panel «Resultados de experiencia - Reservas CRAI» | APPROVED, IMPLEMENTED | S10; CONV-2026-12-04 |
| PDR-016 | 2026-12-04 | Botones «Siguiente» y «Enviar evaluación» del modal de evaluación: verde `#1E7A4C` con texto blanco (antes el texto no se veía) | APPROVED, IMPLEMENTED | CONV-2026-12-04 (captura) |
| PDR-017 | 2026-12-04 | Íconos «Diligenciar la valoración del servicio de reserva (Obligatorio cada vez que utilices cualquiera de los servicios)» y «Diligenciar "Encuesta de satisfacción general del CRAI-Biblioteca" (1 vez al semestre)» | APPROVED, IMPLEMENTED (rótulo; el límite semestral no se aplica, ver Q-013) | CONV-2026-12-04 |
| PDR-018 | 2026-12-04 | «Mis datos» usa el mismo campo dinámico por tipo de usuario | APPROVED, IMPLEMENTED | S11 |
| PDR-019 | 2026-12-04 | Filtros de Informes, Indicadores y Dashboard con los catálogos vigentes (programas, facultades, servicios por categoría). Lo histórico se conserva en grupos aparte. El PDF imprime los nombres completos de los filtros | APPROVED, IMPLEMENTED | CONV-2026-12-04 («corregir») |
| PDR-020 | 2026-12-04 | El formulario de reserva usa el mismo campo dinámico, **sincronizado** con «Mis datos» y las encuestas | APPROVED, IMPLEMENTED | CONV-2026-12-04 |
| PDR-021 | 2026-12-03 | Principio de la consulta: **múltiples puntos de entrada, una única experiencia de búsqueda, dos representaciones de disponibilidad y un único proceso de reserva** | APPROVED (como principio) | S05 §4 |
| PDR-022 | 2026-12-03 | La propuesta anterior de resultados agrupados con ilustraciones grandes y muchas tarjetas individuales **fue rechazada por los usuarios** | DEPRECATED | S05 §7 |
| PDR-023 | 2026-12-04 | El diseño unificado de búsqueda pasa a la **demo** y luego a la **plataforma estable** («actualizarlo con la última versión de lo trabajado») | IMPLEMENTED por instrucción de la usuaria. La aprobación institucional formal del CRAI sigue PENDING (Q-001) | CONV-2026-12-04 (16:01 y 18:33 UTC) |
| PDR-024 | 2026-12-03 | Página de bienvenida (lienzo, computador y celular): hero, «¿Qué necesitas hoy?», pisos, cifras en vivo, compromisos de uso | PROPOSED. Elementos absorbidos por el flujo unificado: hero con ilustración, «Espacios por piso», menú «Reservar espacio» | S04; S00 §2 |
| PDR-025 | 2026-12-02 | Plano interactivo por piso: fase 1 analizada (colecciones `pisos`, `planos`, editor de figuras) | PROPOSED; bloqueado por planos reales (Q-002) | S03; `documentacion.html` §10 |
| PDR-026 | 2026-12-03 | Rojo de acción: `#D50032` (interfaz) o `#FF051E` (logotipo) | PENDING (Q-003) | S00 §3, §12 |
| PDR-027 | 2026-12-04 | Preparar el proyecto para desarrollo asistido por IA con SDD y *context engineering*, sin reconstruir ni rediseñar | APPROVED | S12 |
| PDR-028 | 2026-12-09 | **Unir Reserva de espacios y el Calendario CRAI** en una carpeta local, conservando la interfaz y el comportamiento de cada una («regla fundamental»); elegir fecha de una asesoría ocurre en el Calendario | APPROVED, IMPLEMENTED (prototipo integrado) | S13 (encargo 2026-12-09), spec 026 |
| PDR-029 | 2026-12-09 | **Asesorías** en Reserva: el equipo con su foto y servicios, en dos pasos (con quién, cuándo). La confirmación se prepara para quien solicitó y se abre en su correo; nunca se dice «enviado» | APPROVED, IMPLEMENTED | S13, spec 026 |
| PDR-030 | 2026-12-11 | **Dos áreas**: «Servicios para el aprendizaje» y «Servicio de investigación». Solo se asignan quienes encajan claramente; las demás personas quedan sin área (Q-068). Las áreas anteriores quedan inactivas | APPROVED, IMPLEMENTED | CONV-2026-12-11 («Solo esas dos áreas»), spec 028 |
| PDR-031 | 2026-12-11 | En Asesorías, la cuadrícula «Servicios que atiende el área» se reemplaza por el **Calendario de actividades** (capacitaciones y eventos públicos). Los servicios no se convierten en eventos | APPROVED, IMPLEMENTED | CONV-2026-12-11, spec 028 |
| PDR-032 | 2026-12-10 | **Directorio de 14 personas** con nombre completo, cargo, temas y fotografía, tomados del directorio entregado por el CRAI. Nombres autorizados; fotografías pendientes de constancia escrita (Q-062). Correos y teléfonos no se copian | APPROVED (nombres), PENDING (fotos) | S14, spec 027 |
| PDR-033 | 2026-12-09/10 | **Cuentas y roles** (usuario, funcionario, administrador) y **sesiones de uso de los computadores** con pantalla del equipo, monitoreo para el personal y reporte de fallos desde el equipo | APPROVED, IMPLEMENTED (prototipo integrado; servicio simulado) | S13, spec 027 |

## Decisiones descartadas o reemplazadas

| ID | Qué se reemplazó | Por |
|---|---|---|
| PDR-022 | Resultados con ilustraciones grandes y tarjetas individuales | Resultados compactos por tipo con expansión progresiva (spec 001) |
| — | `recomendaciones.js` (gate dentro del formulario, plataforma estable) | Recomendaciones dentro del flujo unificado (`unificado.js`). El archivo retirado se conserva en `references/original-prototype/modulos-retirados/`: DEPRECATED |
| — | Campo «Programa académico o dependencia» en texto libre o lista de 75 | Campo dinámico por tipo de usuario (PDR-018, PDR-020) |
