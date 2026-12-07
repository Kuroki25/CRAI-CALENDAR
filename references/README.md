# Referencias e inventario de recursos

> **Solo lectura.** Son los originales y snapshots tal como estaban el 2026-12-04, sin modificar. Las dos excepciones están documentadas abajo. Para trabajar, copia a otro directorio.

## original-prototype/

| Ruta | Contenido | Procedencia |
|---|---|---|
| `version-publicada/plataforma-estable.html` + `img/` | Plataforma estable publicada, versión 22 (diseño unificado), un solo HTML | Archivo publicado en el artefacto `6yThw1JHbXWktPi4c4AULZ` |
| `version-publicada/demo.html` | Demo publicada, versión 20 | Artefacto `3ghBUkib68vaVyfqgJwmjd` |
| `prototipo-unificado/` | Fuente modular: `index.html`, `css/`, `js/`, `img/` | Artefacto `XDq9udz4zEAgvWU8aMcZ8m`, versión 16 |
| `paquete-CRAI-Reserva-UAO/` | Paquete descargable completo: `plataforma/`, `demo/`, `datos/` (catálogo JSON, catálogos de perfil, códigos de barras CSV), `despliegue/` (SQL y worker), `propuesta-bienvenida/`, `recursos/` (imágenes procesadas), `documentacion.html`, `LEEME.md` | `CRAI-Reserva-UAO.zip` entregado el 2026-12-04 |
| `lienzo-bienvenida/` | Plantillas del lienzo de diseño (`Main.dc.html`, `Movil.dc.html`, `Buscar.dc.html`, `canvas.json`) | Propuesta de bienvenida (PROPOSED, PDR-024) |
| `modulos-retirados/recomendaciones.js` | Módulo de recomendaciones dentro del formulario, reemplazado por el flujo unificado | DEPRECATED (ADR-012) |

## brand-assets/

| Ruta | Contenido | Procedencia | Estado |
|---|---|---|---|
| `logos/logo-uao-crai-color-original.jpg` | Logotipo UAO + CRAI a color (8000 × 1809) | Adjunto de la usuaria, 2026-12-03 | Original |
| `logos/logo-uao-crai-blanco-aplanado.jpg` | Versión «blanca» recibida, aplanada (no utilizable sobre vinotinto) | Adjunto, 2026-12-03 | Falta el original (Q-018) |
| `logos/logo-uao-crai-color-web.png` | Versión para web, usada en la interfaz | Derivada del original | En uso |
| `fotografias-originales/foto-*.jpg` (12) | Fotografías reales de los espacios del CRAI (2576 × 1166 y 1166 × 2576) | Adjuntos, 2026-12-03 | Originales. Las versiones recortadas en uso están en `paquete…/recursos/imagenes/fotos/` y `prototipo-unificado/img/foto-*` |
| `ilustraciones-originales/ilustracion-*.png` (15) | Ilustraciones planas de los espacios y pisos (1672 × 941 y 941 × 1672, y un banner de 2172 × 724) | Adjuntos, 2026-12-03 | Originales; dos requieren corrección (Q-021). Versiones en uso en `prototipo-unificado/img/il-*` |

No se recreó ningún logotipo ni ilustración. No hay en las fuentes un manual de marca UAO, una versión SVG del logo ni ilustraciones de Zona Audiovisual o Zona de Películas.

## screenshots/

| Ruta | Contenido |
|---|---|
| `retroalimentacion-usuaria/MMDD-HHMM-<id>.png` (27) | Capturas enviadas por la usuaria con observaciones (fecha y hora local de recepción en el nombre). Muestran el estado de cada momento y algunas llevan marcas de la usuaria. Ejemplos: `1204-0912-e870aa0d` (botón «Siguiente» ilegible), `1204-1333-e1e35878` (plataforma antes del diseño unificado) |
| `estado-actual/` | Capturas de verificación del 2026-12-04: inicio y resultados unificados, formulario con perfil dinámico, «Mis datos», íconos de Tu experiencia, panel de evaluaciones, informes y la primera página del PDF |

Datos visibles en las capturas: los nombres que aparecen («Valentina Gómez Rojas» y otros) son **ficticios** de la demo.

## approved-designs/

Ver `approved-designs/README.md`: **no hay diseños con aprobación institucional formal**.

## source-documents/

Especificaciones y documentos de contexto que la usuaria entregó (S00–S12), sin modificar salvo el nombre del archivo. Hay **una excepción** en S00, que es una exportación del documento colaborativo: se reemplazó el nombre de la autora por «autoría del equipo CRAI; nombre omitido» para no incluir datos personales.

`catalogo-en-ejecucion-2026-12-04.json` es una exportación del catálogo y la configuración que carga el paquete, sin datos personales. Índice en [../docs/handoff/source-map.md](../docs/handoff/source-map.md).

## verification-evidence/

30 scripts de Playwright (`t1.js`…`t28.js`, `dump.js`, `chk.js`) usados el 2026-12-04. Usan rutas del directorio de trabajo de aquella sesión: ver [../docs/engineering/testing-strategy.md](../docs/engineering/testing-strategy.md#cómo-reejecutarlos). Los datos que manipulan son ficticios.

## Recursos no disponibles

| Recurso | Dónde se menciona |
|---|---|
| Capturas de LibCal | Spec S01 §3 |
| Planos arquitectónicos de los pisos | S03; Q-002 |
| Logo blanco original o SVG, manual de marca | S00 §3; Q-018 |
| Prototipo de referencia adjunto a S05 | S05 §1 |
| Tablero «Hoja de ruta» y video de presentación (artefactos `E6xTsVrJzunYLVza3JAeys` y `E7SY1aervVunt83xFrqd3T`) | `documentacion.html` §14 |
| Propuesta de bienvenida publicada (artefacto `QLDduBpJa8MroL5kQKB3vr`) | Disponible solo como plantillas en `lienzo-bienvenida/` y `paquete…/propuesta-bienvenida/` |
