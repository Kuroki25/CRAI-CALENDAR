# 025 · Plan

## Enfoque

Un solo archivo, cargado al final, que envuelve funciones globales. Nada más.

La restricción que manda es `024/AC-029`: los archivos del prototipo original quedan byte
a byte iguales a `references/`, que es de solo lectura. Eso descarta editar `modulos.js` o
`base.js` y obliga a trabajar por envoltura (ADR-005), que es además lo que ya hace el
propio prototipo: `modulos.js` envuelve a `base.js`.

El efecto secundario es bueno: cuando llegue el ZIP con los 26 módulos (Q-059), estas
correcciones **siguen aplicando**, porque no dependen de las líneas de los archivos que
parchean sino de los nombres de las funciones globales.

## Cómo se corrige cada defecto

| Defecto | Función envuelta | Técnica |
|---|---|---|
| D1 | `xComentarios()` | Se filtra el arreglo devuelto por `S.x.d`, replicando el criterio del informe ejecutivo. Si no hay periodo, no se filtra |
| D2 | `xbCorreo(el)` | Se deja renderizar y después se reescribe la nota del panel «Alertas de vencimiento», solo si **ningún** nivel tiene `horas` |
| D3 | `xbInformes(el)` | Se deja renderizar y se añade un aviso calculado desde las columnas reales de `xReporte(tipo)` |
| D4 | `bSolicitudes(el)` | Se deja renderizar y se marcan las filas cuyo código corresponde a una pendiente con fecha u hora pasadas |

Tres de las cuatro son post-proceso del DOM, no reimplementación: el render original se
ejecuta entero y después se corrige lo que afirma. Así no se duplica lógica ni se queda
desincronizado cuando el original cambie.

## Límites de la técnica, y qué deja fuera

Envolver solo alcanza a funciones **globales**. `unificado.js` y `perfil-encuesta.js` son
IIFE (TD-013), así que sus funciones internas no son accesibles. Eso deja sin corregir
`previoMD()`, que adivina la facultad a partir del programa y la guarda como si la hubiera
dicho el usuario. Corregirlo exige tocar esos archivos, con aprobación.

El pie del PDF (SEC-10) está dentro de `xPDF()` y por la misma razón no se puede cambiar
sin editar la base. Por eso D3 avisa en la vista previa en vez de corregir el pie.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Que el post-proceso del DOM dependa de marcado que cambie | Se busca por texto del `h2` y por clases estables (`.panel`, `tbody tr`), no por posición; todo va en `try/catch` y, si no encuentra el nodo, no hace nada |
| Que D1 filtre de más y oculte comentarios legítimos | AC-002 comprueba que con un periodo amplio siguen saliendo los 248 |
| Que D4 se lea como que el sistema ya caduca solicitudes | El texto dice explícitamente que eso no está decidido (Q-028) |
| Que el aviso de D3 banalice el riesgo al aparecer en 12 informes | Solo alarma en los 3 que lo merecen; en los otros 9 confirma que son agregados |
| Que choque con el ZIP de 26 módulos | Al envolver por nombre, sobrevive; si una función desaparece, el `if (typeof … === "function")` la salta sin romper |

## Lo que falta para cerrar la spec

- Que el CRAI apruebe los tres textos nuevos que verá el personal.
- Decidir SEC-10: corregir el pie del PDF exige editar `modulos.js` (T-011).
- Responder Q-011 (tiempos objetivo) y Q-028 (caducidad de pendientes), que son las
  decisiones de negocio que estas correcciones dejan a la vista sin tomar.
