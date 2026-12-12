# Spec 008 · Criterios de aceptación

> Formato Dado / Cuando / Entonces. Estado de verificación:
> - **VERIFIED (prototipo)**: con un script concreto en `references/verification-evidence/`.
> - **No verificado**: implementado, sin evidencia conservada.
>
> **Ningún criterio de esta spec está verificado.** F-09 figura como «Reportada» en [../../docs/product/project-status.md](../../docs/product/project-status.md): se documentó que se probó, pero los scripts no se conservaron. Se revisaron t1…t28 y ninguno entra en la pestaña `resumen` ni ejecuta `exportar`; `t22` recorre `xresumen`, que es el resumen de **experiencia**, no el de reservas.
>
> Los casos de prueba están en [test-cases.md](test-cases.md).

| ID | FR | Criterio | Verificación |
|---|---|---|---|
| AC-001 | FR-001 | **Dado** un usuario con rol `atencion`, **cuando** abre `#admin`, **entonces** el menú lateral muestra «Calendario de reservas» y **no** muestra «Resumen general»; con rol `admin` o `superadmin` muestra las dos | No verificado |
| AC-002 | FR-002 | **Dado** un periodo del 1 al 15 del mes y reservas en los días 14, 15 y 16, **cuando** se lee «Total de reservas», **entonces** cuenta solo las de los días 14 y 15, por **fecha de uso** y no por fecha de creación | No verificado |
| AC-003 | FR-002 | **Dado** el filtro Piso = 3 y Categoría = Zona Audiovisual, **cuando** se aplica, **entonces** todos los indicadores y gráficas se recalculan solo con esas reservas, sin recargar la página | No verificado |
| AC-004 | FR-003, FR-007 | **Dado** el filtro Recurso = un cubículo, **entonces** el denominador de la utilización corresponde solo a ese recurso: `(cierreMin − aperturaMin)` por cada día de servicio del periodo | No verificado |
| AC-005 | FR-004 | **Dado** «Periodo rápido» = Semestre actual en un mes anterior a julio, **cuando** se elige, **entonces** «Desde» queda en `AAAA-01-01` y «Hasta» en `AAAA-06-30`, y el panel se repinta | No verificado |
| AC-006 | FR-005 | **Dado** un periodo de tres meses, **cuando** se cambia «Agrupar por» de Día a Mes, **entonces** la gráfica de reservas pasa a tres barras etiquetadas `AAAA-MM` y el título dice «Reservas por mes» | No verificado |
| AC-007 | FR-006 | **Dado** un periodo con 1 reserva `confirmada`, 1 `en_curso`, 1 `finalizada`, 1 `pendiente`, 1 `cancelada`, 1 `rechazada` y 1 `inasistencia`, **entonces** Total = 7, Confirmadas = 3, Pendientes = 1, Canceladas = 1, Rechazadas = 1, Inasistencias = 1 | No verificado |
| AC-008 | FR-006 | **Dado** un periodo con una reserva en estado `justificada`, **entonces** «Inasistencias» **no** la cuenta | No verificado |
| AC-009 | FR-007 | **Dado** un único recurso con horario 7:00 a 21:00 (840 min/día), un periodo de un solo día de servicio y una reserva confirmada de 2 h, **entonces** «Utilización» muestra `14.3%` | No verificado |
| AC-010 | FR-008 | **Dado** el filtro Piso = 1 y una reserva en curso en el piso 3, **entonces** «Ocupados ahora» la cuenta igual, porque el indicador no respeta los filtros ni el periodo (comportamiento actual, documentado) | No verificado |
| AC-011 | FR-009 | **Dado** un periodo con datos, **entonces** el panel pinta las ocho gráficas en el orden especificado, cada una con su título y su texto explicativo | No verificado |
| AC-012 | FR-009 | **Dado** un recurso con 3 reservas, de las cuales 2 están canceladas, **entonces** «Espacios con mayor demanda» le asigna 3 y «Espacios con menor utilización» calcula su porcentaje solo con la reserva que ocupó | No verificado |
| AC-013 | FR-010 | **Dado** un periodo con 1 `inasistencia` y 3 reservas ya iniciadas en total, **entonces** el texto de «Cancelaciones e inasistencias» dice «Tasa de inasistencia del periodo: 33.3%» | No verificado |
| AC-014 | FR-011 | **Dado** 4 reservas de sala en grupo del periodo: 1 cancelada, 2 con llegada registrada (5 y 3 asistentes, declaradas 8 y 6) y 1 en inasistencia, **entonces** «Reservas utilizadas» = 2, «Personas que asistieron» = 8, «Tasa de uso» = `66.7%` y «Asistencia frente a lo declarado» = `57.1%` | No verificado |
| AC-015 | FR-011 | **Dado** una llegada registrada sin número de asistentes, **entonces** la nota del bloque indica cuántas llegadas se registraron sin ese dato | No verificado |
| AC-016 | FR-013 | **Dado** reservas de salas en grupo, **entonces** la gráfica «Personas declaradas frente a asistentes, por sala» muestra dos series, con la leyenda «Declaradas» y «Asistieron» | No verificado |
| AC-017 | FR-014 | **Dado** un periodo sin reservas, **entonces** aparece «Aún no hay reservas en este periodo», cada gráfica dice «Sin datos en el periodo.» y ningún indicador muestra una cifra inventada | No verificado |
| AC-018 | FR-015, FR-017 | **Dado** un periodo con 3 reservas, **cuando** se pulsa «Exportar CSV», **entonces** se descarga `crai-reservas_{desde}_{hasta}.csv` con BOM, 1 fila de encabezado con las 19 columnas, 3 filas de datos, todos los valores entre comillas y saltos CRLF | No verificado |
| AC-019 | FR-016, FR-017 | **Dado** el mismo periodo, **cuando** se pulsa «Exportar Excel», **entonces** se descarga `…xlsx` con una hoja llamada `Reservas` y las mismas columnas y filas que el CSV | No verificado |
| AC-020 | FR-018 | **Dado** la casilla «Incluir datos personales en la exportación» apagada, **entonces** el archivo **no** contiene Nombre, Identificación ni Correo; **cuando** se enciende y se exporta, **entonces** las tres columnas aparecen al final y la auditoría registra «Exportó reservas» con el formato, el número de filas y «con datos personales» | No verificado |
| AC-021 | FR-019 | **Dado** un periodo sin reservas, **cuando** se pulsa «Exportar CSV», **entonces** no se descarga nada y aparece «No hay reservas en el periodo seleccionado.» | No verificado |
| AC-022 | FR-020, BR-008 | **Dado** el «Calendario de reservas» con una franja reservada, **cuando** el personal la pulsa, **entonces** se abre el detalle con recurso, horario, usuario, identificación, correo, motivo, personas y estado; **y** ninguna vista de usuario (grilla pública, resultados, ficha) muestra esos datos | No verificado |
| AC-023 | FR-020 | **Dado** el calendario, **cuando** se cambia el intervalo a 60 min y la fecha al día siguiente, **entonces** la grilla se repinta con todos los recursos activos ordenados por código y la leyenda de los siete estados | No verificado |
| AC-024 | FR-021 | **Dado** cualquier periodo, **entonces** ningún indicador muestra meta, umbral, color condicional ni semáforo (Q-012 abierta) | No verificado |
| AC-025 | NFR-005 | **Dado** el CDN bloqueado (sin `window.XLSX`), **cuando** se pulsa «Exportar Excel», **entonces** aparece «No se pudo cargar el generador de Excel.», el panel sigue funcionando y «Exportar CSV» funciona igual | No verificado |
| AC-026 | NFR-006, NFR-007 | **Dado** el resumen en un iPhone 13 emulado, **entonces** la página no desplaza horizontalmente, las gráficas SVG tienen `role="img"` y cada barra tiene su `<title>` con etiqueta y valor | No verificado |
| AC-027 | NFR-008 | **Dado** un conjunto de reservas fijo, **entonces** los diez indicadores y las ocho gráficas dan exactamente los mismos valores que la implementación de referencia, con **diferencia 0** | No verificado (criterio para la migración) |
