# CRAI Reserva y Experiencia del Usuario · UAO

Plataforma web del CRAI-Biblioteca de la Universidad Autónoma de Occidente para reservar espacios y equipos y para medir y gestionar la experiencia de los usuarios (encuestas CSAT, NPS y CES, y quejas, peticiones, reclamos, sugerencias y felicitaciones con radicado).

La documentación completa (contexto, módulos, catálogo, modelo de datos, arquitectura, despliegue y pendientes) está en **documentacion.html**.

## Abrir

Descomprime la carpeta y abre con doble clic:

| Archivo | Contenido |
|---|---|
| `documentacion.html` | Documentación del proyecto |
| `plataforma/index.html` | Plataforma con el catálogo real del CRAI y el diseño unificado de búsqueda y disponibilidad |
| `demo/index.html` | Demo con datos ficticios para presentaciones, con el mismo diseño |
| `propuesta-bienvenida/index.html` | Propuesta de la página de entrada (computador) |
| `propuesta-bienvenida/movil.html` | Propuesta de la página de entrada (celular) |

## Modo local

La versión publicada guarda los datos en la base de datos compartida del entorno de artefactos de Claude. En esta descarga, `js/runtime-local.js` reemplaza esa base por el almacenamiento del navegador:

- los datos quedan solo en ese navegador y no se comparten;
- no hay inicio de sesión: la barra inferior derecha cambia entre Administración y Usuario, exporta los datos y reinicia;
- no se envían correos; quedan en cola.

Para el uso institucional se necesitan PostgreSQL, el inicio de sesión de la UAO y el servicio de correo (carpeta `despliegue/`).

## Estructura

```
plataforma/  index.html · css/{estilos, unificado}.css · js/{runtime-local, datos-catalogo, base, modulos, unificado, fin-reserva, perfil-encuesta, enc-general-def, encuesta-general}.js · img/ (ilustraciones, fotografías de referencia y logo)
demo/        igual, con generador de datos ficticios
propuesta-bienvenida/  index.html · movil.html · dc-lite.js
datos/       catalogo.json · computadores-codigos.csv
despliegue/  esquemas SQL y servicio de correo
recursos/    logo, fotografías, ilustraciones y estilos de la documentación
```

## Catálogo vigente

| Tipo | Piso | Cantidad | Capacidad | Tiempo |
|---|---|---|---|---|
| Sala de lectura | 1 | 1 | 10 | 2 h |
| Sala de capacitaciones | 2 | 1 | 35 | 1 h 30 min |
| Sala de estudio en grupo | 2 | 5 | 8 | 2 h |
| Cubículos individuales | 2 | 8 | 1 | 2 h |
| Computadores | 2 | 40 | 1 | 2 h |
| Zona Gamer/Videojuegos | 3 | 1 | 2 | 1 h 30 min |
| Zona Audiovisual | 3 | 4 | 2 | 2 h |
| Zona de Películas | 3 | 1 | 5 | 2 h |
| Sala Digicampus | 3 | 2 | 20 | 1 h 30 min |

## Módulos agregados (diciembre de 2026)

| Archivo | Qué hace |
|---|---|
| `js/recomendaciones.js` | Botón «Antes de reservar: lee nuestras recomendaciones» y ventana obligatoria: no se confirma ninguna reserva sin aceptarlas. La aceptación queda guardada en la reserva. | Desde la adopción del diseño unificado este paso lo hace `js/unificado.js` dentro del flujo de búsqueda (misma regla y mismo registro de aceptación); `recomendaciones.js` ya no se carga.
| `js/fin-reserva.js` | Aviso «¡Tu reserva está por finalizar!» 10 minutos antes del final y **Encuesta de experiencia del servicio de reserva de espacios**: 9 preguntas en 3 pasos, con el espacio identificado desde la reserva, una evaluación por reserva y pendientes recuperables en Mis reservas y Tu experiencia. Panel «Resultados de experiencia - Reservas CRAI» con indicadores, análisis por espacio y por piso, gráficos, filtros y descarga en Excel o CSV. Esquema institucional en `despliegue/crai_evaluaciones_reserva.sql`. |

Los avisos funcionan mientras la plataforma esté abierta en el navegador. Para avisar con el navegador cerrado se necesita el servicio de correo o notificaciones del servidor (`despliegue/`).
| `js/perfil-encuesta.js` | Encuesta de satisfacción general: tipo de usuario obligatorio y un solo campo según el perfil (programa, facultad / Instituto de Idiomas, dependencia o tipo de visitante), con búsqueda. Filtro por dependencia en el dashboard y pestaña «Resultados de la encuesta general». Catálogos en `datos/catalogos-encuesta.json`. |
| `js/encuesta-general.js` · `js/enc-general-def.js` | Las 18 preguntas de la encuesta general en 10 secciones con progreso, Anterior/Siguiente, matrices Likert (tarjetas en celular), campos condicionales, guardado del avance y envío final. Resultados por pregunta, por tipo de usuario, motivos de uso, frecuencia, oportunidades de mejora y descarga en Excel o CSV. |
