# 027 · Plan

## Enfoque

Todo se añade desde `CRAI-App-Local/fusion/`, envolviendo funciones globales (ADR-005).
Las dos aplicaciones originales solo ganan etiquetas `<script>`. Es la misma regla de 026:
si llega una versión nueva de Reserva o del Calendario, lo añadido sigue aplicando, porque
depende de los nombres de las funciones y no de sus líneas.

No se elige stack ni backend (ADR-006). Lo que en producción haría un servidor se
implementa como un servicio en el navegador **con la forma de un servidor**: una sola
autoridad, operaciones atómicas y respuestas con motivo. Así la interfaz no cambia cuando
llegue el real (`CRAI-App-Local/CONTRATO-AGENTE.md`).

## Orden de carga en Reserva

| Archivo | Después de | Por qué |
|---|---|---|
| `adjuntos-local.js` | `runtime-local.js` | Reemplaza el servicio de archivos antes de que `init()` lo pida |
| `cuentas.js`, `sesion-reserva.js` | `modulos.js` | La identidad debe existir antes de `init()` (final de `unificado.js`) |
| `datos-crai.js`, `puente.js`, `fusion-reserva.js` | el resto de módulos | Leen el catálogo ya cargado |
| `sesiones-uso.js`, `equipos-reserva.js` | `fusion-reserva.js` | Envuelven `route`, `stBase`, `opOcup`, `xCrearCaso`, `xAdjuntar` |
| `acceso-reserva.js` | todo lo anterior | Su protección de rutas debe quedar por fuera |

En el Calendario: `cuentas.js` y `acceso-calendario.js` después de `fusion-calendario.js`.

## Decisiones de diseño

| Tema | Decisión | Alternativa descartada |
|---|---|---|
| Identidad en Reserva | Propiedades de solo lectura sobre `S.uid`, `S.owner`, `S.edit` derivadas de la cuenta | Editar `init()` en `base.js` |
| Contraseñas | PBKDF2-SHA256, 120 000 iteraciones, sal por cuenta, comparación en tiempo constante | Guardarlas en claro «porque es una demo» |
| Atomicidad de sesiones | `navigator.locks` por equipo | Comparar y escribir sin candado (dos pestañas ganaban las dos) |
| Ocupación de una sesión | Franjas **virtuales** añadidas al leer (`stBase`) y al reservar (`opOcup`) | Escribir franjas reales: quedarían huérfanas si la sesión se cierra en otro navegador |
| Llegada por sesión | Se escribe sobre el documento conservando el historial | `patchItem()`: reconstruye el historial desde memoria y lo borraría si la reserva no está cargada |
| Adjuntos | IndexedDB, binario | Bajar el aviso del formulario a 3 MB |
| Reporte de fallo | El formulario único de solicitudes, abierto con `xIrMantenimiento()` | Un formulario nuevo (duplicaría un proceso, lo prohíbe el proyecto) |

## Riesgos

- **R-05 (orden de carga).** Mitigado con la tabla de arriba y con las suites, que cargan la
  aplicación completa.
- **Rendimiento de `stBase`.** Se llama miles de veces por cuadrícula; la lectura de sesiones
  se guarda en caché 1,5 s y se invalida con cada escritura del servicio.
- **Seguridad.** Todo control vive en el cliente: ver SEC-11 a SEC-14 en
  `docs/engineering/security.md`.
