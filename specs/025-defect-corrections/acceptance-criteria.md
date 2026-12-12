# 025 · Criterios de aceptación

Verificados el **2026-12-07** sobre `app/` servida por HTTP, Chromium 1255 (Playwright
1.62.1), escritorio 1366 × 900 y celular 390 × 844. Script y capturas en
[`evidence/`](evidence/); resultados crudos en
[`evidence/resultado-correcciones.json`](evidence/resultado-correcciones.json).

| ID | FR / NFR | Criterio | Estado |
|---|---|---|---|
| AC-001 | FR-001 | **Dado** un periodo de un solo día, **cuando** se piden los comentarios, **entonces** ninguno cae fuera de ese periodo | `VERIFIED (prototipo local)` · G1: 248 en todo el histórico, 7 en el día elegido, **0 fuera** |
| AC-002 | FR-001 | **Dado** un periodo que abarca todo, **entonces** se devuelven todos: el filtro no recorta de más | `VERIFIED (prototipo local)` · G1: 248 con 1990-2099 |
| AC-003 | FR-002 | **Dado** que ningún nivel tiene tiempo objetivo, **cuando** se abre el panel de alertas, **entonces** dice que no puede determinar vencimientos y **no** muestra un conteo | `VERIFIED (prototipo local)` · G2: horas por nivel `[null,null,null]`; la nota ya no dice «caso(s) vencido(s)» |
| AC-004 | FR-003 | **Dado** un informe con una columna que identifica casos, **cuando** se abre su vista previa, **entonces** se avisa y se nombra la columna | `VERIFIED (prototipo local)` · G3: 3 de 12 avisados (quejas, casos, mantenimiento), columna `Radicado` |
| AC-005 | FR-003 | **Dado** un informe sin esas columnas, **entonces** se rotula como agregado, sin alarma | `VERIFIED (prototipo local)` · G3: los 9 restantes |
| AC-006 | FR-004 | **Dado** una solicitud pendiente cuya fecha ya pasó, **cuando** se abre «Solicitudes pendientes», **entonces** aparece el total y su fila queda señalada | `VERIFIED (prototipo local)` · G4: 1 fila marcada «Franja retenida» |
| AC-007 | FR-004, FR-006 | **Entonces** la solicitud **no** se cancela ni se libera su franja: solo se hace visible | `VERIFIED (prototipo local)` · G4: la solicitud sigue en estado `pendiente` tras el render |
| AC-008 | FR-005 | **Entonces** ningún archivo del prototipo original cambia | `VERIFIED (prototipo local)` · `cmp`: 30 iguales; `index.html` solo suma dos `<script>` |
| AC-009 | NFR-001 | **Cuando** se carga la aplicación con el módulo activo, **entonces** no hay errores de página ni de consola | `VERIFIED (prototipo local)` · G0 y G6: 0 errores en escritorio y celular |
| AC-010 | NFR-002 | **Entonces** la insignia de «Franja retenida» no usa el rojo reservado | `VERIFIED (prototipo local)` · G5: `rgb(201,51,63)` (`--blk`), no `#D50032` |
| AC-011 | NFR-003 | **Dado** un ancho de 390 px con los avisos presentes, **entonces** no hay desplazamiento horizontal | `VERIFIED (prototipo local)` · G6: exceso 0 px |
| AC-013 | FR-007 | **Cuando** se abre el panel «Configuración» en el sitio publicado, **entonces** el logotipo institucional carga y no hay ninguna petición con error | `VERIFIED (prototipo local)` · 0 peticiones fallidas; `img/logo.png` con `naturalWidth>0`. Antes: `404` en `/recursos/imagenes/logo-uao-crai-color.png` |
| AC-014 | FR-007 | **Dado** que se quite el repunte, **cuando** se ejecuta la comprobación previa, **entonces** bloquea la publicación | `VERIFIED (prototipo local)` · con el repunte: 6/6 pasan; sin él: falla y no publica |
| AC-012 | FR-003 | **Entonces** el pie del PDF descargado sigue diciendo «Datos agregados, sin información personal» | **Conocido y no corregido** · requiere editar `modulos.js` (T-011). El aviso de AC-004 existe precisamente por esto |
