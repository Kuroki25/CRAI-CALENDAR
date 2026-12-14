# 030 · Casos de prueba (planificados)

**Ninguno se ha ejecutado.** No hay implementación. Selectores: **por definir en la implementación** (constitución, art. 16). Herramientas propuestas en ADR-020: Vitest (frontend), Jest (backend), Playwright (recorridos), axe-core (accesibilidad) y una herramienta de carga por elegir.

**Entorno:** el que se acuerde en Q-076. **Datos:** ficticios y rotulados; para volumen, un generador con el tamaño de Q-075.

| ID | AC | Nivel | Caso | Resultado esperado |
|---|---|---|---|---|
| TC-001 | AC-001, AC-011 | Integración (API) | Sembrar actividades en 24 meses; pedir la semana actual | Respuesta solo con la semana; tamaño independiente del histórico |
| TC-002 | AC-002 | Recorrido | Filtrar por área y avanzar dos semanas | Filtro conservado; conteo anunciado (`aria-live`) |
| TC-003 | AC-003 | Recorrido | Cancelar una actividad publicada y abrir su detalle como público | Texto «Cancelada» y fecha del cambio |
| TC-004 | AC-004 | Recorrido (celular 390 px) | Abrir el calendario | Vista de agenda; `scrollWidth` igual al ancho de la ventana |
| TC-005 | AC-005 | Recorrido | Crear en borrador, comprobar que no es pública, publicar | Visible solo después de publicar |
| TC-006 | AC-006 | Integración (API) | Llamar a crear, editar, publicar y cancelar con un usuario sin rol | Acceso denegado en las cuatro; datos sin cambios |
| TC-007 | AC-007 | Integración (API) | Cambiar el estado y luego intentar modificar el registro de auditoría | Registro completo; modificación rechazada |
| TC-008 | AC-008 | Recorrido | Guardar con un campo inválido; simular corte de red y reintentar | Error junto al campo, foco en él, datos conservados |
| TC-009 | AC-009 | Componente (frontend) | Simular respuesta lenta, vacía y con error | Carga, vacío y error con «Reintentar» |
| TC-010 | AC-010 | Recorrido (dos contextos) | Dos sesiones editan la misma actividad y guardan en orden | Segunda recibe conflicto; ningún cambio perdido |
| TC-011 | AC-012 | Recorrido | Listado con más elementos que una página | Paginación operable con teclado |
| TC-012 | AC-013 | Integración | Forzar un error de servidor | Error registrado con identificador y sin datos personales |
| TC-013 | AC-014 | Operación | Restaurar el último respaldo en un entorno de prueba | Datos coinciden; tiempo registrado |
| TC-014 | AC-015 | Accesibilidad | Recorrido con teclado y axe-core en calendario, detalle y formulario | Sin violaciones serias o críticas; foco correcto |
| TC-015 | AC-016 | Recorrido + revisión | Escritorio y celular en claro y oscuro | Sin desplazamiento horizontal; identidad sin cambios no aprobados |
| TC-016 | AC-017 | Rendimiento | Medir la primera vista útil según la definición de Q-076 | ≤ 2,5 s (meta) |
| TC-017 | AC-018 | Rendimiento (API) | Medir el p95 de las operaciones acordadas | < 500 ms (meta) |
| TC-018 | AC-019 | Carga | Escalones de 100, 500 y 1.000 concurrentes con pausas y acciones realistas | Informe por escalón; primer cuello de botella identificado |
| TC-019 | AC-020 | Recorrido | Buscar un funcionario ficticio por área y agendar uno de sus servicios | Solo horarios de su disponibilidad; cita registrada; franja ocupada |
| TC-020 | AC-021 | Recorrido | Abrir un evento programado publicado | Datos del evento; sin «Elegir fecha» |
| TC-021 | AC-022 | Recorrido | Agregar un funcionario adicional desde administración | Visible en la búsqueda pública |
| TC-022 | AC-023 | Recorrido con reloj fijado | Abrir la aplicación un domingo por la noche | Consulta disponible; sin horarios para agendar ese día |
| TC-023 | AC-024 | Integración | Borrar un servicio con una cita; intentar borrar un contacto | La cita sigue contando con el nombre del servicio; el contacto solo se desactiva |
| TC-024 | AC-025 | Integración con reloj fijado | Cancelar con el enlace del correo a 3 h y a 1 h de la cita | Acepta a 3 h; rechaza a 1 h con el mensaje del plazo |
| TC-025 | AC-026 | Integración | Cambiar el plazo a 24 h y cancelar a 10 h | Rechazo con el plazo nuevo |
| TC-026 | AC-027 | Unitaria y recorrido | Semana con un festivo; buscar horarios, incluido el sábado | Festivo sin horarios; sábado de 8:00 a 18:00 |
| TC-027 | AC-028 | Integración (API) | Funcionario A edita un servicio de B por la API; luego administración | 403 para A; éxito para administración |
| TC-028 | AC-029 | Integración | Cupo lleno, cancelar una inscripción; escanear el QR con una persona no inscrita | Promoción y correo encolado; QR rechazado |
| TC-029 | AC-030 | Recorrido | Suite de equivalencia de cada herramienta frente al prototipo | Mismo resultado observable |
| TC-030 | AC-031 | Integración | Confirmar una cita | Dos correos en la cola con el remitente configurado |
| TC-031 | AC-032 | Recorrido | Abrir integraciones sin credenciales | Estado «no conectada» |
| TC-032 | AC-033 | Recorrido y accesibilidad | Recorrer las páginas de cada aplicación con teclado | Enlace al punto de acceso en todas |
| TC-033 | AC-034 | Integración | Registrar una temporada alta | Se guarda y se lista |
| TC-034 | AC-035 | Revisión | Revisar el registro de errores conocidos de la versión candidata | Vacío |
