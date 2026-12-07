# Preguntas abiertas

> Responsabilidad: registro único de lo que falta decidir o recibir. Cada pregunta indica qué depende de ella. Cuando se resuelve, se marca `RESUELTA` con fecha, la decisión pasa a PDR o ADR y la fila no se borra.

**Prioridad:**
- **A:** bloquea trabajo o producción.
- **M:** afecta la calidad o el alcance.
- **B:** mejora.

| ID | Pregunta | Prioridad | Responsable | Qué depende | Estado |
|---|---|---|---|---|---|
| Q-001 | ¿El CRAI aprueba formalmente el flujo unificado (spec 001), ya publicado por instrucción de la usuaria? Además, falta el texto desde la §11 «Selección de un…» de la especificación de origen (`05-…`, truncada) | A | Equipo CRAI | Estado APPROVED de la spec 001; FR pendientes de la §11+ | Abierta |
| Q-002 | Planos arquitectónicos reales de los pisos 1, 2 y 3 | A (para F-22) | CRAI / Planta física | Plano interactivo (PDR-025) | Abierta |
| Q-003 | Rojo de acción: `#D50032` (interfaz) o `#FF051E` (logotipo) | M | CRAI / Comunicaciones UAO | Token `--rojo` | Abierta |
| Q-004 | Relación de cada programa con su facultad | M | CRAI / Registro académico | Facultad automática del estudiante; filtro de reservas por facultad | Abierta |
| Q-005 | Códigos de barras de los computadores 4, 11, 13, 23, 25, 28, 31 y 38 | M | CRAI | BR-040, etiquetas | Abierta |
| Q-006 | Numeración real de salas en grupo, cubículos y zonas; equipamiento de las salas Digicampus | M | CRAI | Catálogo y fichas | Abierta |
| Q-007 | TI UAO: SMTP o Microsoft Graph, protocolo del SSO, PostgreSQL y alojamiento | A (producción) | TI UAO | ADR-006, F-24, envío de correos | Abierta |
| Q-008 | Escala de las preguntas 10 a 13 de la encuesta general: hoy usan la escala de servicio (Excelente…Muy malo), pero son afirmaciones. ¿Pasar a escala de acuerdo? | M | CRAI | Validez del instrumento (BR-058) | Abierta |
| Q-009 | ¿El aviso de 10 minutos y la encuesta de reserva deben limitarse a reservas con ingreso registrado (check-in)? | M | CRAI | BR-036, BR-037 | Abierta |
| Q-010 | ¿Liberación **automática** de inasistencias o se mantiene el proceso manual del personal? | M | CRAI | BR-034; requiere un servicio de servidor | Abierta |
| Q-011 | Plazos y responsables por nivel de escalamiento de casos (sin inventar tiempos legales) | M | CRAI / Jurídica | BR-054, alertas de vencimiento | Abierta |
| Q-012 | Metas institucionales de indicadores (CSAT, NPS, CES, inasistencia, utilización) | B | CRAI | Semáforos e informes | Abierta |
| Q-013 | ¿Se aplica el límite «1 vez al semestre» de la encuesta general (enero–junio y julio–diciembre)? | M | CRAI | BR-060, U-05 | Abierta |
| Q-014 | ¿Qué significa «Obligatorio cada vez que utilices cualquiera de los servicios» para la encuesta de reserva, si la spec S10 pide no bloquear nuevas reservas? | M | CRAI | BR-037, U-06 | Abierta |
| Q-015 | Nomenclatura: ¿«PQRSF» con «petición» como tipo propio, o los 6 tipos actuales (queja, reclamo, sugerencia, felicitación, información, inconveniente)? | B | CRAI | BR-050 | Abierta |
| Q-016 | ¿Se requiere clasificación de comentarios con un modelo de IA (con su autorización y protección de datos) o basta la de palabras clave? | B | CRAI | BR-057 | Abierta |
| Q-017 | ¿El «Análisis de comentarios» del PDF debe respetar los filtros del informe? | B | CRAI | F-14 | Abierta |
| Q-018 | Logotipo blanco original (PNG con transparencia o SVG) y manual de marca UAO | M | Comunicaciones UAO | Uso del logo sobre vinotinto | Abierta |
| Q-019 | ¿Qué hacer con los datos de reservas, perfiles y respuestas de la versión publicada (datos de prueba de personas reales)? | A (antes de migrar) | CRAI / Jurídica | Migración; SEC-06 | Abierta |
| Q-020 | ¿Cuál es la lista institucional de programas: los 98 de la usuaria (que pide validarla con el catálogo vigente) o los 75 de la colección `programas`? | M | CRAI / Registro académico | TD-001, ADR-009 | Abierta |
| Q-021 | Ilustraciones: corregir «DIGICAMPU» y los números repetidos de cubículos; faltan ilustraciones propias de Zona Audiovisual y Zona de Películas (hoy reutilizan la de videojuegos) | B | CRAI / Diseño | Identidad visual | Abierta |
| Q-022 | Servicios evaluables: ¿agregar Sala de capacitaciones?, ¿agrupar formación por ruta?, ¿hay un duplicado de Curso Piloso? | B | CRAI | PDR-010 | Abierta |
| Q-023 | La encuesta general tiene estructura por secciones que el editor de administración no maneja. ¿Bloquear su edición desde el editor? | M | CRAI + desarrollo | Integridad de `enc-general` | Abierta |
| Q-024 | ¿Se desea el modo oscuro (implementado en CSS pero nunca revisado)? | B | CRAI | design-system | Abierta |
| Q-025 | Calendario de festivos y cierres del CRAI | M | CRAI | BR-002 | Abierta |
| Q-026 | Fuentes no disponibles: capturas de LibCal (S01 §3), tablero «Hoja de ruta», video de presentación, prototipo de referencia mencionado en S05 §1 | B | Equipo | Trazabilidad histórica | Abierta |
| Q-027 | ¿Siguen requeridas las vistas de calendario por semana y mes de la spec original §7? | B | CRAI | F-01 | Abierta |
