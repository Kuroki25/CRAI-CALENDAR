# 026 · Plan

## Enfoque

Una carpeta local con las dos aplicaciones **intactas** (`reserva/`, `calendario/`) y una capa `fusion/` que las
une desde fuera: envuelve funciones globales (ADR-005) y añade archivos. A cada `index.html` solo se le agregan
etiquetas `<script>` y `<link>` (ADR-014). La portada `index.html` lleva a las dos.

## Piezas

| Archivo | Responsabilidad | FR |
|---|---|---|
| `index.html` (portada) | Elegir aplicación; control de tema | FR-001, FR-011 |
| `fusion/datos-crai.js` | Personas, áreas y servicios: la única fuente, como datos | FR-008, FR-010 |
| `fusion/fusion-calendario.js` | Siembra versionada en el Calendario sin pisar ediciones; correo al solicitante como borrador y constancia (`crai-fusion-correos`); tema en páginas públicas; enlace a Reserva | FR-004…FR-008, FR-011 |
| `fusion/puente.js` | Lectura (no escritura) de los datos del Calendario desde Reserva | FR-003, FR-008 |
| `fusion/fusion-reserva.js` | Vista `#asesorias`, enlace en el menú y en administración; botón flotante de tema | FR-003, FR-007, FR-011, FR-012 |
| `fusion/fusion.css` | Estilos con los tokens de cada aplicación, claros y oscuros | FR-013, NFR-004 |

## Decisiones

- Elegir fecha ocurre en el Calendario (A1): no se duplica el proceso de reserva.
- Tema compartido en `crai-prefs.tema`, que ya usaba el Calendario (FR-012).
- Control de tema flotante en Reserva para no partir su cabecera (A5).

## Riesgos

- Depende de nombres globales de dos bases de código ajenas (TD-003, TD-018).
- Datos personales reales en local (Q-062).
