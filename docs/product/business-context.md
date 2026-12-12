# Contexto institucional y de negocio

> Responsabilidad: describir la institución, el problema y los actores. Las reglas operativas están en [business-rules.md](business-rules.md); el estado de cada funcionalidad, en [project-status.md](project-status.md).

## Institución

| Dato | Valor | Fuente |
|---|---|---|
| Institución | Universidad Autónoma de Occidente (UAO), Cali, Colombia | `references/source-documents/01-crai-reserva-plataforma.txt` §2 |
| Dependencia | CRAI-Biblioteca (Centro de Recursos para el Aprendizaje y la Investigación) | Ídem; logotipo oficial en `references/brand-assets/logos/` |
| Producto | **CRAI Reserva** — en la versión publicada se titula «CRAI Reserva y Experiencia del Usuario» | Código: `<title>` de `references/original-prototype/version-publicada/plataforma-estable.html` |
| Instalaciones | 3 pisos (CRAI piso 1, 2 y 3) | Catálogo: colección `ubicaciones` |
| Horario de servicio configurado | Lunes a sábado, 7:00 a 21:00 | `cfg/general`: `aperturaMin` 420, `cierreMin` 1260, `dias` [1..6] |

No existe en las fuentes un modelo comercial ni de monetización: es un servicio institucional interno. No se debe inventar uno.

## Problemas que resuelve

Fuente: especificación original (`01-…` §1, §2, §11, §13) y documento de contexto (`00-…` §1).

1. **Consultar antes de desplazarse.** Hoy los usuarios no saben qué espacio está libre hasta llegar. La referencia previa es el sistema LibCal del CRAI (capturas mencionadas en `01-…` §3, **no disponibles** en este paquete).
2. **Reservas fantasma.** Reservas que no se usan. Se responde con ingreso por QR, tolerancia y registro de inasistencias.
3. **Control de ocupación real.** El CRAI necesita saber cuántas personas usan las salas en grupo frente a las que declaran.
4. **Fallas de computadores.** Hay que identificar cada equipo (1 a 40) por número y código de barras y canalizar su mantenimiento.
5. **Experiencia del usuario sin medición sistemática.** Faltan encuestas CSAT, NPS y CES, PQRSF con radicado y seguimiento, e indicadores con planes de acción (`02-…`).

## Objetivos

| Para | Objetivo | Fuente |
|---|---|---|
| Usuario | Saber en segundos qué espacio está libre, reservarlo sin errores, registrar el ingreso con QR y seguir sus solicitudes hasta la respuesta | `00-…` §1 |
| CRAI | Controlar la ocupación real, reducir inasistencias, medir el uso de salas en grupo, atender fallas de computadores y tener indicadores de satisfacción con planes de acción | `00-…` §1 |
| Institución | Plataforma administrable sin programar, que crezca con el CRAI (nuevos pisos, salas y servicios) | `01-…` §17, instrucción final |

## Propuesta de valor

«Encuentra tu espacio. Haz que las ideas sucedan.» Una sola aplicación con dos módulos integrados, **Reservas** y **Experiencia del usuario**, con información real tomada de la base de datos, reglas aplicadas antes de reservar y privacidad: el usuario ve que un espacio está ocupado, nunca quién lo ocupa.

## Actores

| Actor | Rol en el sistema | Necesidad principal |
|---|---|---|
| Estudiante | `usuario` (tipo `t-est`) | Encontrar rápido un espacio libre y cumplir las reglas |
| Profesor | `usuario` (`t-prof`) | Reservar salas o capacitaciones con más anticipación |
| Investigador | `usuario` (`t-inv`) | Ídem profesor |
| Administrativo | `usuario` (`t-col`) | Reservar para su dependencia |
| Egresado | `usuario` (`t-egr`) | Acceso limitado a espacios |
| Invitado (visitante) | `usuario` (`t-ext`) | Acceso limitado a espacios |
| Personal de atención | `atencion` | Registrar ingresos, validar QR, entregas y devoluciones, novedades |
| Responsable de servicio | `responsable` | Atender y cerrar los casos asignados |
| Analista | `analista` | Ver indicadores e informes sin editar |
| Administrador CRAI | `admin` | Catálogo, reservas, aprobaciones, bloqueos, experiencia |
| Superadministrador | `superadmin` | Todo, incluidas políticas, usuarios, roles, configuración y auditoría |
| Profesional del CRAI (prototipo integrado) | `funcionario` en las cuentas de demostración; perfil en el Calendario CRAI | Publicar servicios y disponibilidad, atender asesorías y capacitaciones |
| TI UAO | Externo al sistema | Proveer SMTP, inicio de sesión institucional, PostgreSQL y alojamiento |

En el prototipo integrado las cuentas tienen solo tres roles (`usuario`, `funcionario`, `admin`), que se traducen a los roles de Reserva (BR-073…BR-076). Los tipos de usuario y sus límites están en [business-rules.md](business-rules.md#tipos-de-usuario-y-límites). Los permisos por pestaña están en [../architecture/current-architecture.md](../architecture/current-architecture.md#roles-y-pestañas).

## Procesos actuales (AS-IS institucional)

- Las reservas de espacios se hacían en **LibCal** (`01-…` §3). Las capturas de LibCal no se conservan en este paquete: ver [../handoff/open-questions.md](../handoff/open-questions.md).
- No hay evidencia en las fuentes de procesos formales para PQRSF, plazos legales de respuesta ni niveles de escalamiento. Los plazos son configurables y **no se inventan** (`02-…` §8).
- El correo institucional del CRAI está registrado en la configuración del prototipo (`xcfg().correoCRAI`). El envío real requiere SMTP o Microsoft Graph autorizado por TI.

## Servicios y espacios

Hay 9 tipos de espacio reservables, con 63 recursos activos, y 45 servicios evaluables en 5 categorías: 4 activas y 1 inactiva. El detalle está en [business-rules.md](business-rules.md#catálogo-vigente) y en `references/source-documents/catalogo-en-ejecucion-2026-12-04.json`.

## Restricciones institucionales

Reglas acordadas durante el proyecto. Fuentes: `00-…` §11 y especificaciones `01` a `11`.

- Ley 1581 de 2012 (protección de datos personales): no mostrar datos personales en vistas públicas; pedir solo lo necesario; reportes agregados.
- No inventar ni redibujar el logotipo institucional.
- No usar planos genéricos ni inventar la ubicación de los espacios.
- No asumir que todos los espacios son reservables.
- No usar cifras inventadas; los datos ficticios viven solo en la demo, señalados como tales.
- No simular el envío de correos.
- No afirmar que una integración funciona sin credenciales, API y autorización institucional.
- No inventar tiempos legales de respuesta.
- Los usuarios normales no modifican planos ni información administrativa.
- No crear aplicaciones independientes ni duplicar funcionalidades.
