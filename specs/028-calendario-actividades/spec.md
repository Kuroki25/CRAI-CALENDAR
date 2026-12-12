# 028 · Calendario de actividades en Asesorías, dos áreas y fotos en administración

| | |
|---|---|
| **Estado de la spec** | `PENDING`: falta la aprobación del equipo CRAI |
| **Implementación** | `IMPLEMENTED` en `CRAI-App-Local/` (prototipo local, fuera de este repositorio) |
| **Verificación** | `VERIFIED (prototipo local, 2026-12-11)`: 41 pruebas nuevas, 198 en 10 suites. Ver [acceptance-criteria.md](acceptance-criteria.md) |
| **Aprobación** | Pendiente |
| **Fuente** | `CONV-2026-12-11`: «también en la parte administrativa deben ir las fotos»; «los nombres de los servicios son Servicio de investigación, Servicios para el aprendizaje»; encargo «Calendario de actividades» (reemplazar los cuadros de servicios por un calendario semanal con agenda del día). Decisión del equipo: «Solo esas dos áreas» (PDR-030) |
| **Depende de** | 026 (fusión), 027 (cuentas), ADR-005, ADR-014, ADR-015 |

## Problema

En Reserva → Asesorías, debajo de las personas, había una cuadrícula «Servicios que atiende
el área» con tarjetas y «Elegir fecha». No dejaba ver **qué actividades programa el CRAI**
(capacitaciones, eventos) ni cuándo. Las áreas eran cuatro y no coincidían con los nombres
que usa el CRAI. Las listas de personas de la administración del Calendario no tenían foto.

## AS-IS y TO-BE

```mermaid
flowchart LR
  subgraph AS-IS
    A1[Asesorías] --> A2[Tarjetas por persona]
    A1 --> A3[Servicios que atiende el área<br/>tarjetas + Elegir fecha]
  end
  subgraph TO-BE
    B1[Asesorías] --> B2[Tarjetas por persona<br/>sin cambios]
    B1 --> B3[Calendario de actividades<br/>semana / día + agenda]
    B3 --> B4[Detalle] --> B5[Inscripción existente<br/>del Calendario CRAI]
  end
```

## Requisitos

| Id | Requisito | Fuente |
|---|---|---|
| FR-001 | En Reserva → Asesorías, la sección «Servicios que atiende el área» se reemplaza, en el mismo lugar, por **«Calendario de actividades»**. El resto de Asesorías no cambia | CONV-2026-12-11 (encargo §1) |
| FR-002 | Vista semanal de lunes a domingo: día abreviado y fecha en cada encabezado, horas a la izquierda, día actual destacado, línea de hora actual solo en hoy, bloques ubicados por inicio y fin | Encargo §2 |
| FR-003 | Actividades simultáneas repartidas en columnas, sin taparse | Encargo §2 |
| FR-004 | Barra con «Hoy», anterior/siguiente, rango visible y selector Semana/Día. Al entrar: semana actual y agenda de hoy; seleccionar un día actualiza la agenda | Encargo §3 |
| FR-005 | Agenda del día con fecha, actividades ordenadas, inicio y fin, nombre, área o calendario, responsable con foto, modalidad y lugar. Vacía: «No hay actividades programadas para este día» | Encargo §4 |
| FR-006 | Misma fuente que la agenda pública del Calendario (capacitaciones `publicada` y eventos de calendarios públicos), leída del almacenamiento del Calendario, sin listas duplicadas. Un servicio no se convierte en evento; no se inventa nada | Encargo §5; PDR-003 |
| FR-007 | Respeta los filtros de área y de funcionario y el buscador de Asesorías. «Tipo de servicio» no aplica y se dice | Encargo §5 |
| FR-008 | Detalle en modal: nombre, descripción, fecha y horario, área, responsable con foto, modalidad y lugar, a quién va dirigida, cupos. **Inscribirme** abre la inscripción existente (`#inscripciones-<id>`), que pide la sesión al confirmar | Encargo §6; spec 027 FR-003 |
| FR-009 | America/Bogota, formato en español, fechas calculadas (no fijas) | Encargo §7 |
| FR-010 | Semana en escritorio, día en móvil (≤ 720 px). Teclado (flechas entre días), foco visible, contraste AA en ambos temas; estados de carga, error con «Reintentar» y vacío | Encargo §8; `.claude/rules/ui-ux.md` |
| FR-011 | Rango horario configurado en Reserva (`aperturaMin`–`cierreMin`), ampliado si hay actividades fuera de él | Encargo §8 |
| FR-012 | Dos áreas: «Servicios para el aprendizaje» (`area-servicio-usuario`) y «Servicio de investigación» (`area-servicio-investigacion`). Las anteriores pasan a `activo:false`, sin borrarse (siembra v6) | CONV-2026-12-11; PDR-030; borrado lógico (`CLAUDE.md`) |
| FR-013 | Fotos en las listas de administración del Calendario: integrantes de «Mi calendario» y «Áreas y profesionales» | CONV-2026-12-11 |
| NFR-001 | Sin datos de asistentes (solo el conteo de cupos) ni notas, participantes o enlaces de eventos. Sin editar ni mover nada desde Reserva | Encargo §9; BR-008; Ley 1581 |
| NFR-002 | Los originales no se editan: todo desde `fusion/` (solo etiquetas `<script>`) | ADR-005 |

## Supuestos

- **A1.** La actividad responsable se identifica por `facilitadorId` (perfil). Si el facilitador se escribió a mano y coincide exactamente con alguien del directorio, se trata como esa persona (foto, filtro).
- **A2.** «Servicios para el aprendizaje» conserva el id `area-servicio-usuario` (antes «Servicio al usuario») para no romper datos guardados.
- **A3.** Leidy Yuliana Galeano, Marlyn Adriana Perdomo, Nayive Lasso, Adriana Córdoba, Hugo Alberto Gallo, Irlendy Ruiz y el servicio BREAK cultural quedan sin área hasta que el CRAI decida (Q-068).

## Decisiones

- **Corrección de la agenda pública:** `eventosPublicos` incluía capacitaciones en **borrador**. Se envuelve desde `fusion/` (BR-085).
- **Ruta temprana:** el Calendario lee el hash de forma síncrona al arrancar y manda al asistente si no reconoce la ruta; `fusion/ruta-temprana-calendario.js` se carga **antes** (ADR-015).

## Fuera de alcance

- Crear, editar o mover actividades desde Reserva.
- Convertir servicios agendables en eventos.
- Notificaciones o recordatorios de actividades.

## Evidencia

- `evidence/probar_actividades.js`: 41/41 (V1–V9 del encargo, A-1…A-3, F-1/F-2, P-1). Crea datos rotulados «[PRUEBA]» en un navegador aislado de Playwright.
- Regresión: `fusion` 19/19, `a` 24/24, `f` 15/15, `b` 14/14, `bc` 13/13, `cde` 33/33, `g` 18/18, `tema` 12/12, `tema_reserva` 9/9. Se cambiaron tres pruebas de 027 que comprobaban el modelo anterior (cuatro áreas, siembra v5, tarjetas de servicio retiradas por FR-001).

## Pendiente

- Q-068: área de las personas y del servicio listados en A3.
- Con tres actividades a la misma hora, el bloque semanal mide unos 55 px a 1366 px: el título se corta y se ve completo al pasar el cursor, en el detalle y en la agenda.
