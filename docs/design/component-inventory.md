# Inventario de componentes

> Responsabilidad: componentes **existentes** en el prototipo, con sus variantes, estados y comportamiento adaptable. Rutas relativas a `references/original-prototype/prototipo-unificado/`. Los tokens están en [design-system.md](design-system.md).
>
> Convención de prefijos CSS:
> - sin prefijo: base (`estilos.css`)
> - `u-`, `uf-`, `qres-`: flujo unificado (`unificado.css`)
> - `fr-`: aviso y evaluación de fin de reserva (estilos dentro de `fin-reserva.js`)
> - `pf-`, `pr-`: perfil dinámico (`perfil-encuesta.js`)
> - `eg-`: encuesta general (`encuesta-general.js`)
>
> No existe una librería de componentes: son plantillas de texto generadas en funciones JS (TD-002).

## Navegación

| Componente | Clase o función | Variantes y estados | Adaptable |
|---|---|---|---|
| Barra superior | `.top`, `renderNav()` | Enlace activo con píldora vinotinto (`aria-current="page"`); insignia roja de casos nuevos | Los enlaces se envuelven en varias líneas |
| Acceso «Reservar espacio» | `.qres-b`, `.qres-m`, `montarAcceso()`, `menu()` | Cerrado o abierto (`aria-expanded`); grupos por piso con miniatura, capacidad y duración; enfoca el primer ítem al abrir | Menú a ancho completo en celular |
| Barra DEMO | `.demobar`, `demoBar()` | Vista del usuario o de administración; solo en la demo | — |
| Barra lateral de administración | `.side`, `renderSideNav()` | Grupos «Reservas» y «Experiencia del usuario»; pestaña activa; insignias de pendientes | Horizontal con desplazamiento ≤ 900px |
| Migas y pasos | `.u-crumb`, `.u-steps` | «1 · Busca, 2 · Elige, 3 · Recomendaciones, 4 · Confirma»; el paso activo en vinotinto | — |

## Botones

| Variante | Clase | Uso |
|---|---|---|
| Base | `.btn` | Secundario sobre blanco; 8px de radio |
| Principal | `.btn.pri` | Vinotinto con texto blanco |
| Peligro | `.btn.dan` | Cancelar o quitar |
| Pequeño | `.btn.sm` | Tablas y acciones de fila |
| Acción clave | `.qres-b` | Rojo UAO en píldora con sombra |
| Buscar | `.u-go` | «Buscar espacios disponibles» |
| Continuar | `.u-cont` / `.u-cgo` | Bloqueado (`aria-disabled`, título «Primero lee y acepta…») o habilitado en verde (`.on`) tras aceptar |
| Recomendaciones | `.u-recb` | Pendiente (alerta, «Obligatorio para continuar») o aceptado (`.is-ok`, «Volver a leerlas») |
| Enlace | `.linkbtn` | Acciones menores subrayadas |
| Evaluación | `.fr-send` | Verde `#1E7A4C` con texto blanco (PDR-016) |
| Segmentado | `.seg`, `.u-seg` | «Espacios disponibles» / «Horario del día»; «Vista del usuario» / «Vista de administración» |
| Paso numérico | `.stepper` | Personas: − valor + |

## Formularios y selectores

| Componente | Clase o función | Notas |
|---|---|---|
| Campo base | `label.f` + input o select | Etiqueta visible arriba; 38px de alto |
| Buscador unificado | `.uform`, `.uf-grid`, `formHTML()` | Tipo (agrupado por piso), fecha, horas (selects de 15 min), personas; «Más filtros» plegable; línea de duración; avisos `.uf-warn` con botón de corrección |
| Combobox con búsqueda | `combo()`, `.pf-cb`, `.pf-lb` | `role=combobox` / `listbox`; filtra por palabras sin tildes; grupos; flechas, Enter y Esc; marca `.bad` si el valor no está en la lista |
| Campo dinámico de perfil | `.pf-dyn` (encuesta y Mis datos), `.pr-din` (reserva) | Cambia según el tipo de usuario (BR-012); avisa el «Dato anterior» si no coincide con la lista |
| Chips de tipo de usuario | `.pf-chips` | Radio visual en encuestas |
| Identificación | `input[data-ident]` | Quita puntos, espacios y comas al escribir |
| Casilla | `.chk` | `accent-color` vinotinto |
| Selector de hora en el panel | `.timepick` (`#tIni`, `#tFin`) | Recalcula el estado («Horario libre») |
| Escalas de encuesta | `.scale`, `.scale.stars`, matrices Likert `eg-*` | Botones de 44px; matrices como tarjetas en celular |

## Tarjetas y listas

| Componente | Clase | Contenido |
|---|---|---|
| Indicadores (KPI) | `.u-kpis .kpi` (+ `.k-ok`, `.k-occ`, `.k-nop`), `.kpis` (admin) | Ícono, cifra y etiqueta; contexto «fecha · horario · conjunto» (`.kpi-ctx`) |
| Fila de tipo de espacio | `.u-type`, `.u-trow`, `tipoHTML()` | Miniatura, nombre, piso, capacidad, duración máxima, características, «x de y disponibles» con barra, aprobación previa (`.tag-ap`), acción «Ver N…» o «Seleccionar» |
| Mosaico de recursos | `.u-tiles .u-tile` | Número del recurso; estados libre, elegido, ocupado o fuera de servicio |
| Piso | `.u-piso` | Ilustración del piso y sus tipos |
| Reserva propia | `.ritem` | Fecha, recurso, estado (`.st-*`), QR, acciones |
| Caso | `.xcase` | Radicado, tipo, estado (`.xs-*`), conversación (`.tl`) |

## Grilla de disponibilidad

`renderGrid()` (base) reutilizada por `horario()` (unificado) con `filtrados()` sustituido temporalmente (TD-004).

- Filas: recursos. Columnas: franjas.
- El encabezado de recursos queda fijo a la izquierda (`position: sticky`) y la fila de horas, fija arriba.
- Cada celda es un `<button>` con `aria-label` completo.
- Selección enmarcada en rojo (`.c.sel.a.z`). Las columnas del horario consultado van marcadas.
- En el flujo unificado las horas pasadas de hoy no se muestran.
- Desplazamiento horizontal dentro de `.scroll` sin mover la página.

## Modales, paneles y avisos

| Componente | Clase o ID | Comportamiento |
|---|---|---|
| Panel de reserva | `#drawer` (`.dh`, `.db`, `.df`) | Lateral derecho de hasta 470px; en celular a ancho completo; «Paso 4 de 4» |
| Recomendaciones | `dialog#uRec` | Normas obligatorias y buenas prácticas; tarjetas «Aplica a tu reserva» para grupos; casilla de aceptación; foco devuelto al cerrar |
| Ficha del recurso | `ficha()` en `#dlg` | Foto real o de referencia (`.u-foto`), datos, horario, reglas; «Seleccionar este espacio» si está libre |
| Aviso de fin | `dialog.fr` `#frAviso` | «¡Tu reserva está por finalizar!»; «Finalizar mi uso» o «Entendido» |
| Evaluación | `dialog.fr` `#frEval` | 3 pasos con progreso; Anterior, Siguiente y Enviar; «Recordarme más tarde» |
| Confirmación | `confirmDlg()` | Diálogo con o sin texto obligatorio |
| Notificación breve | `#toast` | 4,2 s; `role=status` |
| Banner | `#banner` | Errores de conexión con la base |
| Alertas en línea | `.u-alert` (`ok`, `warn`), `.err`, `.okbox` | Mensajes contextuales |
| Aviso obligatorio | `.fr-ob` | «Diligenciar la valoración…» con conteo de pendientes |

## Estados vacíos y de carga

- **Carga:** «Cargando CRAI Reserva…», «Consultando la disponibilidad…», «Consultando encuestas…» (`.note`, `.u-load`).
- **Vacíos:**
  - `.empty` y `.u-empty`, con frase útil y acción: «Ningún recurso cumple estos filtros».
  - Sin resultados: alternativas reales (`alternativasHTML()`): otras horas con N recursos libres, otros tipos que sí cumplen y el siguiente día de servicio.
- **Error de base:** banner «Aún no es posible conectar con la base de datos…» a los 10 s.

## Tablas y gráficos

- **Tablas:** `.tbl` + `tbl()`, con desplazamiento horizontal.
- **Gráficos:** SVG propios (`hbars`, `vbars`) y barras horizontales `.hbar`, sin librería de gráficos.
- **Exportación:** SheetJS (Excel), CSV propio y jsPDF con AutoTable (PDF).

## Componentes de la propuesta (no implementados)

«¿Qué necesitas hoy?», «El CRAI en cifras», bento grid y pie institucional de la bienvenida. Ver `references/original-prototype/lienzo-bienvenida/`.

## Prototipo integrado local

Componentes que agrega `CRAI-App-Local/fusion/` (clases y reglas de contraste en
[design-system.md](design-system.md#componentes-añadidos-por-la-fusión-reserva)):

| Componente | Dónde | Qué hace |
|---|---|---|
| Tarjeta de persona (`fus-card`) | Reserva · Asesorías | Foto o iniciales, cargo, áreas como chips, servicios con «Elegir fecha», «Ver su agenda completa» |
| Filtros de Asesorías (`fus-filtros`) | Reserva · Asesorías | Buscador sin tildes, tipo de servicio, área, funcionario; conteo con `aria-live`; «Limpiar filtros» |
| Calendario de actividades (`fus-act-*`) | Reserva · Asesorías | Barra (Hoy, ‹ ›, rango, Semana/Día), cuadrícula con línea de hora, agenda del día, modal de detalle, estados de carga, error y vacío |
| Control de tema flotante (`fus-tema-flota`) | Reserva | Botón abajo a la derecha que se aparta del aviso de cookies |
| Control de tema público (`fus-tema-pub`) | Calendario · páginas públicas | Igual, en páginas sin menú |
| Cerrojo (`fus-cerrojo`) | Calendario | Tapa el panel a quien no es personal |
| Ingreso (`#fusIngreso`) | Reserva | Formulario de correo y contraseña con mensajes de bloqueo y vencimiento |
| Monitoreo de equipos | Reserva · administración | Tabla de 8 columnas, estado por equipo, «Finalizar sesión» |
| Pantalla del equipo (`eq-*`) | `equipo/` | Acceso, sesión con tiempos y acciones, cierre, franja SIMULADOR |
| Constancia de correos | Calendario · administración | Tabla de mensajes preparados con «Ver» y «Abrir en mi correo» |
| Avatares en administración (`fus-av`, `fus-prof`) | Calendario | Foto en integrantes y en «Áreas y profesionales» |
