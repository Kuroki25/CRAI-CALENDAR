# Spec 017 · Página de bienvenida del CRAI

| Campo | Valor |
|---|---|
| Estado de la spec | **PROPOSED**. Propuesta de producto sin aprobación del CRAI (PDR-024) |
| Implementación | **Parcial**: solo los elementos absorbidos por el flujo unificado (F-20, spec 001). Lo propuesto en esta spec **no está construido** |
| Verificación | **No aplica**: no hay implementación propia que verificar. Los elementos absorbidos tienen su evidencia en [../001-unified-availability/acceptance-criteria.md](../001-unified-availability/acceptance-criteria.md) |
| Aprobación | PROPOSED (PDR-024). La aprobación del CRAI es el bloqueo principal: `PENDIENTE (sin Q asignada)` |
| Fuente | `references/source-documents/04-experiencia-bienvenida.txt` (S04, completa) y S00 §2 («Página de bienvenida… Propuesta en el lienzo, por aprobar») |
| Materialización | `references/original-prototype/lienzo-bienvenida/` (`Main.dc.html`, `Movil.dc.html`, `canvas.json`) y `references/original-prototype/paquete-CRAI-Reserva-UAO/propuesta-bienvenida/` (`index.html`, `movil.html`, `dc-lite.js`) |
| Código | **Ninguno propio.** Lo absorbido vive en `references/original-prototype/prototipo-unificado/js/unificado.js` y `css/unificado.css` |
| Estado por funcionalidad | F-21 en [../../docs/product/project-status.md](../../docs/product/project-status.md) |

## Principio

La bienvenida debe hacer que una persona entienda **qué puede reservar** sin saber el nombre del tipo de espacio, y debe hacerlo **dentro del inicio que ya existe**, con cifras reales de la base de datos.

## Problema

El inicio actual (`#inicio`) resuelve bien al usuario que ya sabe qué busca: hero, buscador, «Espacios por piso» y menú «Reservar espacio» (F-20). La propuesta de bienvenida de S04 agrega la capa de **descubrimiento** y de **contexto institucional** que hoy no existe: accesos por necesidad, cifras del CRAI, composición tipo bento y pie institucional.

El riesgo de esta spec no es técnico, es de duplicidad: S04 pide «construir una página de inicio completamente funcional», y una lectura literal llevaría a **reconstruir el inicio** y a crear un segundo proceso de búsqueda. La constitución lo prohíbe (art. 2, art. 9 y art. 11) y PDR-002 lo prohíbe. Por eso esta spec separa de forma explícita lo **absorbido** (no se vuelve a hacer) de lo **propuesto** (queda por hacer).

El segundo riesgo es de contenido: S04 §9 pide «El CRAI en cifras», y el lienzo deja los números como marcadores `[n]`. Publicar esa sección con cifras decorativas o escritas a mano **violaría PDR-003 y el art. 16**. Las cifras solo se publican si salen del catálogo y de la ocupación reales.

### AS-IS (lo que ya existe y no se reconstruye)

```mermaid
flowchart LR
  I["#inicio · shellInicio()"] --> H[".u-hero: ilustración del banner<br/>+ título + concepto"]
  I --> B["#uSearch: fecha, horario,<br/>tipo, personas · formHTML()"]
  I --> P[".u-pisos: «Espacios por piso»<br/>tipos del catálogo por piso"]
  I --> F[".u-foot: «Un espacio para<br/>aprender, crear y conectar» + horario"]
  N["#qresB «Reservar espacio»<br/>agrupado por piso"] --> Q(("Consulta única S.u"))
  B --> Q
  P --> Q
  Q --> R["#buscar · spec 001"]
```

### TO-BE propuesto (lo que falta, integrado en `#inicio`)

```mermaid
flowchart TD
  I["#inicio existente<br/>(hero · buscador · pisos · pie)"]
  I -.propuesto.-> A["«¿Qué necesitas hoy?»<br/>tarjetas desde las categorías activas"]
  I -.propuesto.-> M["«Cuéntanos qué vas a hacer»<br/>botones de necesidad"]
  I -.propuesto.-> K["Indicadores del inicio<br/>disponibles · reservados · fuera de servicio"]
  I -.propuesto.-> C["«El CRAI en cifras»<br/>conteos reales del catálogo"]
  I -.propuesto.-> X["«Tu próxima reserva»<br/>solo del usuario"]
  I -.propuesto.-> PI["Pie institucional completo<br/>logo · UAO · Ley 1581"]
  I -.propuesto.-> CU["Panel «Compromisos de uso»<br/>consultable, texto único de BR-021"]
  A --> Q(("Consulta única S.u · elegirTipo()"))
  M --> Q
  K --> Q
  Q --> R["#buscar · spec 001 (sin cambios)"]
```

## Requisitos funcionales

Estados: `ABSORBIDO` = ya resuelto por el flujo unificado, **no se reconstruye**; `PROPOSED` = propuesto y no construido; `BLOCKED` = propuesto y sin insumo para definirlo.

| ID | Requisito | Fuente | Estado | Código |
|---|---|---|---|---|
| FR-001 | Hero de primera impresión con la **ilustración original del banner**, la etiqueta de concepto y el título del inicio | S04 §4; PDR-024 | ABSORBIDO (001/FR-002) | `shellInicio`, `.u-hero`, `img/il-banner.jpg` |
| FR-002 | Tarjeta de búsqueda en el inicio con fecha, hora inicial, hora final, tipo de espacio y personas, con filtros secundarios bajo demanda | S04 §7; S05 §6 | ABSORBIDO (001/FR-002, 001/FR-003) | `formHTML`, `#uSearch`, `.u-go` |
| FR-003 | Exploración por pisos: ilustración por piso, tipos tomados del catálogo con su conteo, capacidad, duración máxima y si requieren aprobación | S04 §6 | ABSORBIDO (001/FR-001) | `.u-pisos`, `.u-piso`, `.u-pi`, `PISO_IL` |
| FR-004 | Botón destacado «Reservar espacio» en la barra superior con los tipos agrupados por piso | S04 §11 | ABSORBIDO (001/FR-021) | `montarAcceso`, `menu`, `#qresB` |
| FR-005 | Compromisos de uso obligatorios antes de confirmar la reserva, con aceptación registrada | S04 (modal del lienzo); S06; BR-021 | ABSORBIDO (F-15, 001/FR-017) | `abrirRec`, `#uRec`, `RECS` |
| FR-006 | Pie con el concepto de marca «CRAI-Biblioteca UAO. Un espacio para aprender, crear y conectar.» y el horario de servicio | S04 (pie del lienzo) | **PARCIAL**: el pie existe con la frase y el horario; falta el contenido institucional de FR-013 | `.u-foot` |
| FR-007 | Sección «¿Qué necesitas hoy?»: tarjetas de acceso **generadas desde las categorías activas del catálogo**. Las categorías inactivas no se muestran. Cada acción carga el tipo en la consulta única y lleva a los resultados existentes | S04 §5 | PROPOSED | — (reutilizaría `catsAct`, `elegirTipo`) |
| FR-008 | Cada tarjeta lleva ilustración original o ícono, título, descripción breve y una acción con verbo. Los títulos son los **nombres del catálogo** y respetan el vocabulario fijo: no se usan «Equipos tecnológicos» ni «Otros espacios» como títulos | S04 §5; PDR-008 | PROPOSED | — |
| FR-009 | Sección «El CRAI en cifras» con conteos calculados en vivo desde el catálogo y la ocupación reales: espacios disponibles, pisos y tipos de espacios. **Ninguna cifra se escribe en el código, ni de ejemplo ni decorativa** | PDR-003; S04 §9 | PROPOSED | — |
| FR-010 | Las cifras «Recursos tecnológicos» y «Espacios de aprendizaje» de S04 §9 **no se publican** mientras el CRAI no defina qué cuentan: ningún campo del modelo (`categorias`, `grupos`, `recursos`, `caracteristicas`) las determina hoy | S04 §9; [../../docs/architecture/data-model.md](../../docs/architecture/data-model.md) | BLOCKED · `PENDIENTE (sin Q asignada)` | — |
| FR-011 | Cada cifra e indicador indica a qué corresponde (fecha, horario y conjunto de recursos) y se actualiza al cambiar los datos | S04 §7, §9; 001/FR-006 | PROPOSED | — |
| FR-012 | Indicadores de disponibles, reservados y fuera de servicio en el inicio, calculados con la **misma función** del flujo unificado. No se escribe una segunda lógica de disponibilidad | S04 §7; BR-004 | PROPOSED | — (reutilizaría `evaluar`, `estadoRango`) |
| FR-013 | Pie institucional: logotipo oficial a color sobre fondo blanco, concepto de marca, «Universidad Autónoma de Occidente» y el aviso de tratamiento de datos (Ley 1581 de 2012) | S04 (pie del lienzo); S00 §3 | PROPOSED | — |
| FR-014 | Panel «Compromisos de uso» consultable desde la barra superior y aviso fijo en celular, con el **mismo texto único** de las recomendaciones (BR-021). No se crea una segunda lista de normas | S04 (encabezado del lienzo y `Movil.dc.html`) | PROPOSED | — |
| FR-015 | Sección «Cuéntanos qué vas a hacer»: botones de necesidad que cargan la consulta con el tipo correspondiente, sin formularios nuevos y sin ajustar en silencio la fecha ni el horario ya elegidos | S04 §10 | PROPOSED; el mapeo necesidad → tipo es `PENDIENTE (sin Q asignada)` | — |
| FR-016 | «Tu próxima reserva» en el inicio con espacio, piso, fecha, hora y estado, **solo del usuario**, con enlace a Mis reservas | S04 §12; BR-008 | PROPOSED | — (reutilizaría `S.mis`) |
| FR-017 | Composición tipo **bento grid**: tarjetas de distinto tamaño, equilibradas, sin radios excesivos ni sombras exageradas. El lienzo **no materializó** el bento (usa una rejilla uniforme), así que la composición queda por diseñar | S04 §8, §14 | PROPOSED; diseño `PENDIENTE (sin Q asignada)` | — |
| FR-018 | Toda la bienvenida vive en `#inicio` y reutiliza los componentes y servicios existentes: **no se crea** otra ruta, aplicación, tabla, catálogo ni proceso de búsqueda o de reserva | S04 §16; PDR-002 | PROPOSED (restricción de diseño) | `renderShell` (envoltorio existente) |

## Requisitos no funcionales

| ID | Requisito | Estado |
|---|---|---|
| NFR-001 | Accesibilidad WCAG 2.1 AA: contraste, teclado con foco visible, etiquetas accesibles, compatibilidad con lectores de pantalla y áreas táctiles ≥ 44 px | PROPOSED (S04 §15, art. 5) |
| NFR-002 | Adaptable a computador, tableta y celular de 390 px, sin desplazamiento horizontal de la página | PROPOSED. El inicio actual cumple: VERIFIED (prototipo) t25, t28 |
| NFR-003 | Identidad conservada: logotipo original sin redibujar ni recolorear, ilustraciones y fotografías originales, y **tokens de `design-system.md`**. El lienzo usa valores del documento de contexto y colores sin token (ver «Supuestos» A3): se resuelven antes de implementar | PENDING |
| NFR-004 | Microinteracciones y animaciones suaves, siempre dentro de `prefers-reduced-motion` | PROPOSED (el lienzo ya lo respeta) |
| NFR-005 | Sin lógica duplicada: la bienvenida extiende el módulo existente envolviendo funciones (ADR-005) y no modifica la base | PROPOSED |
| NFR-006 | Privacidad: ninguna sección muestra quién reservó; «Tu próxima reserva» solo muestra datos del propio usuario (BR-008, Ley 1581) | PROPOSED |
| NFR-007 | Rendimiento y tiempos de carga optimizados (S04 §16) | Sin métrica definida (PENDING) |

## Reglas de negocio aplicadas

| BR | Qué exige | Dónde se aplicaría |
|---|---|---|
| BR-002 | Horario general y por recurso; fuera de horario no es disponible | Pie (horario), cifras e indicadores del inicio |
| BR-004 | Disponible solo si está libre **todo** el rango consultado | FR-009, FR-011, FR-012 |
| BR-007 | Un recurso en mantenimiento o no activo no se puede reservar | FR-009, FR-012 (clase «fuera de servicio») |
| BR-008 | La vista pública muestra «ocupado», nunca quién reservó | FR-012, FR-016, NFR-006 |
| BR-021 | Recomendaciones (compromisos) de uso obligatorias, con texto y versión únicos | FR-005 (absorbido), FR-014 |
| BR-031 | Capacitaciones y Digicampus requieren aprobación | FR-003 (absorbido), FR-007 (la tarjeta lo advierte) |

## Dependencias con otros módulos

- **Spec 001** ([../001-unified-availability/spec.md](../001-unified-availability/spec.md)): el inicio, la consulta única `S.u` y los resultados ya existen. Esta spec **consume** `elegirTipo`, `evaluar` y `shellInicio`; no los reemplaza.
- **Spec 018** (plano interactivo): los botones «VER PLANOS INTERACTIVOS» y «EXPLORAR PLANO INTERACTIVO» del lienzo dependen de F-22 y de los planos reales (Q-002). Aquí solo se reserva su lugar.
- **Catálogo** (`categorias`, `grupos`, `recursos`, `ubicaciones`): única fuente de nombres y conteos (art. 10).
- **Mis reservas** (`S.mis`, `#mis-reservas`): origen de «Tu próxima reserva».
- **Autenticación**: el saludo con nombre, el acceso al perfil y el centro de notificaciones del lienzo dependen del SSO, que no está ejecutado (F-24, Q-007).

## Fuera de alcance

- El flujo unificado de búsqueda y los resultados: spec 001. La plantilla `Buscar.dc.html` del lienzo corresponde a la propuesta de resultados **rechazada por los usuarios** (PDR-022, DEPRECATED): no se implementa.
- El plano interactivo por piso: spec 018 (F-22, PDR-025, Q-002).
- La navegación completa de S04 §11. La barra actual tiene Inicio, Mis reservas, Tu experiencia, Mis solicitudes y Administración (t28 lo comprueba). «Ayuda», el centro de notificaciones y el acceso al perfil con SSO **no existen y no tienen spec**: `PENDIENTE (sin Q asignada)`.
- «Otros niveles configurados» de S04 §6: eliminado por PDR-004.
- Fotografías panorámicas reales del CRAI que S04 §4 prefiere a las ilustraciones: no se sustituye el material original (art. 3); hoy el hero usa la ilustración del banner.

## Supuestos

- **A1.** La bienvenida es una ampliación de `#inicio`, no una pantalla nueva: se monta como módulo que envuelve `shellInicio` (ADR-005), después de `unificado.js` en el orden de carga.
- **A2.** De las cinco cifras de S04 §9, hoy solo tres son calculables sin decisiones nuevas: espacios disponibles (ocupación real), pisos (3 `ubicaciones` activas) y tipos de espacios (9 `categorias` activas). Las otras dos quedan en FR-010.
- **A3.** El lienzo se diseñó contra la paleta del documento de contexto (tinta `#1F1A1C`, líneas `#E7E1E3`), no contra los tokens del código (`--ink #241E21`, `--line #E0DADD`), y usa colores sin token: `#FF8AA3` para las cifras, `#1F1A1C` como fondo de sección, `#E0A800` para «pendiente» (el token es `--pend #E2B227`) y `#D50032` tanto para «reservado» como para las etiquetas de sección, cuando el rojo está reservado a la acción «Reservar espacio» y al foco. Se reporta, no se normaliza en silencio.
- **A4.** El pie actual (`.u-foot`) se amplía; no se crea un pie nuevo.

## Preguntas abiertas de esta spec

| Pregunta | Estado |
|---|---|
| Aprobación del CRAI de la página de bienvenida (PDR-024). **Bloqueo principal**: sin ella no hay plan ni implementación (art. 17) | `PENDIENTE (sin Q asignada)` |
| **Q-021** · Ilustraciones: faltan las propias de Zona Audiovisual y Zona de Películas (hoy las dos usan `il-videojuego.jpg`) y hay errores en las existentes («DIGICAMPU», números repetidos de cubículos). Afecta de lleno a una página cuyo valor es visual | Abierta |
| **Q-018** · Logotipo blanco original y manual de marca UAO; necesario para el pie y para cualquier bloque sobre vinotinto | Abierta |
| **Q-012** · Metas y cifras institucionales acordadas: sin ellas, «El CRAI en cifras» solo puede mostrar conteos reales, nunca metas ni indicadores de gestión | Abierta |
| **Q-002** · Planos reales, para los accesos al plano por piso (spec 018) | Abierta |
| **Q-007** · SSO institucional, para el saludo con nombre y «Tu próxima reserva» | Abierta |
| **Q-003** · Decisión del rojo de acción, que la propuesta usa también en etiquetas de sección | Abierta |
| Definición de «Recursos tecnológicos» y «Espacios de aprendizaje» (FR-010) | `PENDIENTE (sin Q asignada)` |
| Descripción y fotografía por piso: `ubicaciones` solo tiene `nombre`, `piso`, `orden`, `activo` y `eliminado`; el lienzo las anuncia «editables en Administración › Pisos», que no existe | `PENDIENTE (sin Q asignada)` |
| Mapeo necesidad → tipo de espacio de FR-015: ¿quién lo define y dónde se administra? | `PENDIENTE (sin Q asignada)` |
| Composición del bento grid (FR-017), no materializada en el lienzo | `PENDIENTE (sin Q asignada)` |
