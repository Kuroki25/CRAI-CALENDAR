# 025 · Corrección de defectos confirmados del prototipo

| | |
|---|---|
| **Estado de la spec** | `PENDING` · tres de las cuatro correcciones tocan textos que ve el personal del CRAI y conviene que los apruebe |
| **Implementación** | Sí, en [`../../app/js/correcciones.js`](../../app/js/correcciones.js) |
| **Verificación** | `VERIFIED` (local **y GitHub Pages**, 2026-12-07): 7 de 7 en los dos entornos. Evidencia en [`evidence/`](evidence/); los resultados del sitio publicado, en [`evidence/resultado-correcciones-publicado.json`](evidence/resultado-correcciones-publicado.json) |
| **Aprobación** | Pendiente |
| **Fuente** | Encargo del equipo del 2026-12-07: «completa las funcionalidades existentes y sus conexiones … no entregues recomendaciones». Cada defecto estaba ya registrado como `Q-xxx` o `TD-xxx` antes de esta spec |

## Problema

Cuatro defectos confirmados en el código hacen que la plataforma **afirme cosas que no
son ciertas**. Ninguno rompe una pantalla, y por eso ninguno se ve: el daño es que quien
lee los números decide con información equivocada.

No se corrigen aquí defectos «de estilo» ni se añade funcionalidad. Solo esto.

## Los cuatro defectos

### D1 · El periodo no filtra los comentarios (Q-017, TD-014)

`xComentarios()` en `modulos.js:613` abre con `const d=S.x.d` y después recorre `xResp()`
y `xCasos()` **completos**, sin volver a mirar `d`. El periodo se declara y no se usa.

Consecuencia: en la misma pantalla, los indicadores respetan el periodo elegido y las
pestañas «Respuestas abiertas» y «Oportunidades de mejora» no. El informe ejecutivo no se
ve afectado porque filtra por su cuenta (`modulos.js:669`).

Medido: **248 comentarios** en todo el histórico; al limitar el periodo a un solo día
deberían quedar 7. Antes quedaban los 248.

### D2 · «0 casos vencidos» sin tiempos objetivo (Q-011, TD-014)

`xVence()` devuelve `null` cuando el nivel no tiene `horas`, y en el catálogo los tres
niveles traen `"horas": null`, porque el CRAI **todavía no ha definido** sus tiempos de
respuesta (Q-011). Con eso `xVencido` es siempre falso y el panel «Alertas de vencimiento»
muestra siempre «0 caso(s) vencido(s)».

Es literalmente cierto y se lee al revés: como «ningún caso está atrasado», que es
precisamente lo que nadie puede saber.

### D3 · El pie del PDF afirma que no hay datos personales (SEC-10)

`xPDF()` escribe en el pie de **todas** las páginas de **todos** los informes
«Datos agregados, sin información personal».

Medido: de los **12 informes**, **3** incluyen la columna `Radicado`: el 7 (quejas y
reclamos), el 8 (casos resueltos y pendientes) y el 11 (mantenimiento de equipos). No
traen nombres ni correos, pero el radicado identifica un caso concreto y lleva a quien lo
puso. El pie es impreciso justo en los tres informes donde importa.

Además, la casilla «Incluir datos personales en la exportación» (`S.dash.pers`) existe,
pero **solo la lee `bResumen`**, es decir el CSV y el Excel del dashboard: los informes en
PDF no la consultan, así que no hay forma de desactivar esa columna.

### D5 · El logotipo de «Configuración» apunta fuera del sitio (TD-017)

`datos-catalogo.js:3` declara el logotipo institucional como
`"../recursos/imagenes/logo-uao-crai-color.png"`. Ese `..` **sale de la carpeta que se
publica**, así que bajo `https://usuario.github.io/<repo>/` la petición se va a la raíz del
dominio y responde **404**: el panel «Configuración» mostraba el logotipo roto.

No se detectó leyendo el código sino **auditando el sitio ya publicado**. El guardarraíl
miraba rutas absolutas y no las que llevan `..`; ahora mira las dos y exige que alguien
neutralice las segundas.

Comprobado: `app/img/logo.png` es **byte a byte** ese mismo archivo (73 676 bytes), así que
repuntarlo no cambia la imagen que ve nadie.

### D4 · Las solicitudes pendientes retienen la franja (Q-028)

Una solicitud que nadie aprueba ni rechaza mantiene su franja marcada como `pendiente`
para siempre. La ocupación no se libera y el espacio no se puede reservar en ese horario,
aunque la fecha ya pasó. En la lista aparecen revueltas con las vigentes y nada indica que
están reteniendo una franja del pasado.

## Requisitos funcionales

| ID | Requisito | Defecto | Fuente |
|---|---|---|---|
| FR-001 | `xComentarios()` devuelve solo los comentarios cuyo `fecha` cae dentro de `S.x.d`, con el mismo criterio que ya usa el informe ejecutivo | D1 | Q-017 |
| FR-002 | Cuando ningún nivel tiene tiempo objetivo configurado, el panel de alertas dice que no puede determinar vencimientos, en vez de contar cero | D2 | Q-011 |
| FR-003 | La vista previa de un informe indica si incluye columnas que identifican casos o personas, nombrándolas, antes de que se descargue | D3 | SEC-10, Ley 1581 |
| FR-004 | Las solicitudes pendientes cuya fecha y hora ya pasaron se señalan en la lista, con el total y la razón por la que importan | D4 | Q-028 |
| FR-005 | Ninguna corrección modifica un archivo del prototipo original: todas extienden por envoltura | ADR-005, `024/AC-029` |
| FR-006 | Ninguna corrección cambia una regla de negocio ni decide una pregunta abierta | — | `.claude/rules/business-rules.md` |
| FR-007 | El logotipo institucional del panel «Configuración» se sirve desde dentro de la carpeta publicada, en vez de una ruta que sale de ella y responde 404 | D5 | TD-017 |

## Requisitos no funcionales

| ID | Requisito | Fuente |
|---|---|---|
| NFR-001 | El módulo no introduce errores de página en ninguna vista | `.claude/rules/testing.md` |
| NFR-002 | Los avisos nuevos usan los tokens existentes y **no** el rojo `--rojo`, reservado para «Reservar espacio» y el foco | `.claude/rules/ui-ux.md` |
| NFR-003 | Sin desplazamiento horizontal en 390 px con los avisos presentes | `.claude/rules/testing.md` |
| NFR-004 | Todo dato interpolado se escapa con `esc()` | `.claude/rules/frontend.md` |

## Decisiones conscientes

- **D4 no caduca nada automáticamente.** Liberar la franja cancelaría solicitudes de
  personas, y Q-028 sigue sin respuesta del CRAI. Una corrección de defecto no decide una
  regla de negocio: se hace visible el problema y se deja la decisión donde corresponde.
- **D3 avisa, no censura.** Quitar la columna `Radicado` de tres informes cambiaría lo que
  el CRAI recibe, y puede que la necesiten. Lo que se corrige es la afirmación falsa.
- **El pie del PDF sigue diciendo lo mismo.** El texto está dentro de `xPDF()` y cambiarlo
  exige editar `modulos.js`, lo que rompería `024/AC-029` y necesita aprobación (T-011).

## Fuera de alcance

Las secciones 6, 7, 8 y buena parte de 10 y 12 del encargo del 2026-12-07 (reservas
múltiples, calendario y recurrencias del personal, bloqueos y mantenimiento, informes
avanzados, idiomas, tema oscuro) apuntan a **17 módulos que no están en este
repositorio**: ver Q-059 y el supuesto A2 de la spec [024](../024-static-hosting/spec.md).
No se escriben desde cero, porque el propio encargo lo prohíbe: «no amplíes el proyecto
con módulos nuevos que no estén respaldados por el ZIP».

Defectos confirmados que tampoco se corrigen, con su motivo, están al final de
[`correcciones.js`](../../app/js/correcciones.js): TD-013 (IIFE no envolvibles, lo que deja
fuera `previoMD()`), TD-015 (latente, exigiría tocar `base.js`) y la rama «Sin terminar»
de la exportación de la encuesta general, que es una decisión de producto.
