# Evidencia · spec 026

| | |
|---|---|
| **Fecha** | 2026-12-09 |
| **Entorno** | Aplicación local, `http://127.0.0.1:8777`, servida con `python -m http.server` |
| **Herramienta** | Playwright 1.62.1, Chromium |
| **Resultado** | **19 de 19 comprobaciones pasan** |

## Cómo reejecutarla

```bash
cd CRAI-App-Local   # carpeta del prototipo integrado
python -m http.server 8777 --bind 127.0.0.1 &
PW=<ruta a playwright> node probar_fusion.js http://127.0.0.1:8777 ./salida
```

## Qué comprueba

| ID | Comprobación | Requisito |
|---|---|---|
| P1 | La portada abre las dos aplicaciones y el logotipo carga | FR-001 |
| R1 | Reserva carga sus 26 módulos, sin errores ni peticiones fallidas | FR-002, NFR-002 |
| R2 | `--vino` sigue siendo `#7B1C34` | NFR-004 |
| R3 | **Asesorías** aparece en el menú | FR-003 |
| A1 | La vista muestra 5 tarjetas con el equipo | FR-003, FR-008 |
| A2 | Las dos fotografías asignadas cargan; las otras dos salen con iniciales | FR-009 |
| A3 | Los 5 servicios enlazan a elegir fecha | FR-003, NFR-001 |
| X1 | Desde el panel de Reserva se llega al del Calendario | FR-007 |
| C1 | El Calendario carga sin errores | FR-002, NFR-002 |
| C2 | Las 4 personas quedan registradas | FR-008 |
| C3 | Los 5 servicios quedan registrados | FR-008 |
| C4 | Desde el Calendario se vuelve a Reserva | FR-007 |
| C5 | **Constancia de correos** aparece en Administración | FR-005 |
| B1 | La página pública del servicio abre y lo identifica | FR-003 |
| M1 | Al confirmar, la confirmación se prepara **para quien solicitó** | FR-004 |
| M2 | El mensaje lleva servicio, quién atiende, fecha y duración | FR-004 |
| M3 | El estado es `en_cola`; **nunca dice «enviado»** | FR-006 |
| M4 | Queda registrada en administración, con «Abrir en mi correo» | FR-005 |
| D1 | En 390 px no hay desplazamiento horizontal ni errores | NFR-003 |

### Modo claro / oscuro · `probar_tema.js` · **12 de 12 pasan**

| ID | Comprobación | Requisito |
|---|---|---|
| T-pub × 3 | El control aparece y se ve en las tres páginas públicas (servicio, persona, solicitar) | FR-011 |
| T-cambia | Al pulsarlo el fondo pasa de `rgb(251,245,236)` a `rgb(27,12,15)` y el rótulo cambia a «Modo claro» | FR-011 |
| T-persiste | Tras recargar sigue en oscuro | FR-011 |
| T-compartida | Puesto oscuro en el Calendario, **Reserva abre en oscuro** | FR-012 |
| T-cabecera | «Reservar espacio» sigue en la primera fila: la cabecera de Reserva no se alteró | FR-002, A5 |
| T-tarjetas | Las tarjetas de Asesorías se oscurecen (luminancia 27 sobre fondo 18) | FR-013 |
| T-vuelta | Volver a claro en el Calendario vale en las dos | FR-012 |
| T-constancia | La constancia se ve en oscuro | FR-013 |
| T-sin errores | Ningún error de página en toda la sesión | NFR-002 |
| T-móvil | En 390 px el control cabe, sin desplazamiento horizontal | NFR-003 |

### Control en Reserva y portada · `probar_tema_reserva.js` · **9 de 9 pasan**

| ID | Comprobación | Requisito |
|---|---|---|
| F1 | El botón flotante existe, se ve y es `position:fixed` | FR-011, A5 |
| F2 | **«Reservar espacio» sigue en la primera fila**: su cabecera no se alteró | FR-002, A5 |
| F3 | Cambia el tema: `rgb(255,255,255)` → `rgb(21,17,19)`, rótulo a «Modo claro» | FR-011 |
| F4 | Persiste tras recargar | FR-011 |
| F5 | La elección llega al Calendario y a la portada | FR-012 |
| F6 | Presente en `#inicio`, `#mis-reservas`, `#asesorias` y `#admin` | FR-011 |
| F7 | Sin errores de página | NFR-002 |
| F8 | En 390 px cabe y no desborda | NFR-003 |

**Segundo defecto propio corregido:** la portada no leía la preferencia y se quedaba en
blanco (luminancia 248) mientras las dos aplicaciones estaban en oscuro (17–18). Ahora lee
la misma llave `crai-prefs` y tiene su propio control.

**Defecto propio corregido en el camino:** `fusion.css` usaba `--linea` y `--fondo2`, que no
existen en ninguna de las dos aplicaciones. Caían a colores claros fijos, así que la tabla de
la constancia y el cuerpo del correo se habrían visto en claro sobre fondo oscuro. Los
tokens reales son `--line`, y `--surface-2` / `--mnt` según la aplicación.

M1 reserva un horario que la propia aplicación declara libre (`slotsDia`), no uno inventado:
una primera versión de la prueba fijaba las 10:00 y la reserva fallaba sin que se notara.

## Lo que esta evidencia **no** demuestra

- **Que un correo llegue.** No se envía ninguno: se redacta y se encola. Lo que se
  comprobó es que el mensaje se arma bien y que nunca se afirma que salió.
- **Concurrencia.** Cada navegador tiene sus propios datos; no se puede probar qué pasa
  si dos personas reservan el mismo horario.
- **Que las reglas protejan algo.** Se validan solo en el cliente.
