
# CRAI Reserva UAO · Contexto completo, identidad visual, UI y UX
2026-12-03 · (autoría del equipo CRAI; nombre omitido)
## 1. Resumen del proyecto
CRAI Reserva es la plataforma web del CRAI-Biblioteca de la Universidad Autónoma de Occidente (UAO), en Cali, para reservar espacios y equipos y para medir y gestionar la experiencia de los usuarios. Es una sola aplicación con dos módulos integrados: Reservas y Experiencia del usuario.
Para quién: estudiantes, profesores, administrativos, egresados, invitados e investigadores (usuarios), y el equipo del CRAI (administración, atención, responsables de casos y analistas).
Objetivo para el usuario: saber en segundos qué espacio está libre, reservarlo sin errores, llegar y registrar su ingreso con QR, y poner una queja o sugerencia que pueda seguir hasta su respuesta sin volver a empezar.
Objetivo para el CRAI: controlar la ocupación real, reducir inasistencias, conocer cuántas personas usan las salas en grupo, atender fallas de los computadores y tener indicadores de satisfacción (CSAT, NPS, CES) con planes de acción.
Concepto creativo: «Tu espacio para aprender, crear y compartir». Lema de portada: «Encuentra tu espacio. Haz que las ideas sucedan.». Cierre de marca: «CRAI-Biblioteca UAO. Un espacio para aprender, crear y conectar.»
Carácter de la experiencia: moderna, cercana, institucional sin ser rígida, clara y accesible en computador, tableta y celular.
Regla de oro: nada decorativo ni simulado. Cada botón hace algo real, cada cifra sale de la base de datos y lo ficticio vive solo en la demo, señalado como tal.
## 2. Alcance y estado de los módulos
La plataforma creció por etapas. Cada etapa se integró a la misma aplicación sin duplicar funciones ni romper lo anterior.
 | 
Módulo | 
Qué hace | 
Estado
 | 
Catálogo y disponibilidad | 
9 tipos de espacio en 3 pisos, 63 recursos activos, disponibilidad en franjas de 15 minutos | 
Funcionando
 | 
Reservas | 
Reservar, modificar, cancelar, ingreso con QR, inasistencias, aprobaciones | 
Funcionando
 | 
Salas en grupo | 
Personas declaradas al reservar frente a personas que asistieron | 
Funcionando
 | 
Computadores 1 a 40 | 
Número, código de barras y solicitud de mantenimiento por falla | 
Funcionando (8 códigos pendientes)
 | 
Encuestas | 
CSAT, NPS y CES después del uso, con enlace único por reserva | 
Funcionando
 | 
PQRSF | 
Peticiones, quejas, reclamos, sugerencias y felicitaciones con radicado y conversación continua | 
Funcionando
 | 
Panel de experiencia | 
Indicadores, casos, tiempos de respuesta y planes de acción | 
Funcionando
 | 
Administración | 
Catálogo, usuarios, roles, programas, facultades, horarios y reglas | 
Funcionando
 | 
Página de bienvenida | 
Entrada con ilustraciones, pisos, compromisos de uso y búsqueda | 
Propuesta en el lienzo, por aprobar
 | 
Flujo integrado de búsqueda | 
Une la tarjeta de búsqueda de la bienvenida con la grilla de disponibilidad | 
Propuesta en el lienzo, por aprobar
 | 
Plano interactivo | 
Mapa por piso con estados de los espacios | 
Fase 1 analizada; espera los planos reales
 | 
Correo, inicio de sesión UAO y PostgreSQL | 
Envío real de correos, ingreso institucional y base de datos de la universidad | 
Preparado en despliegue/; espera credenciales de TI
Versiones que existen hoy
Plataforma con el catálogo real, publicada y privada.
Demo con datos ficticios para presentaciones, compartida con la organización.
Paquete descargable CRAI-Reserva-UAO.zip en HTML, CSS y JavaScript, que funciona sin internet guardando los datos en el navegador.
Lienzo de diseño con la bienvenida en computador y celular y el flujo integrado de búsqueda.
Hoja de ruta y video de presentación.
## 3. Identidad visual
La identidad parte de la marca institucional UAO y la adapta a un producto digital: el vinotinto manda, el rojo se reserva para la acción principal y el resto es blanco cálido con mucho aire.
### Logotipo
Se usa el logotipo oficial UAO | CRAI a color, sobre fondo blanco, en la barra superior y en el pie. No se redibuja ni se recolorea.
La versión blanca para fondos vinotinto está pendiente: la que llegó era una imagen aplanada en blanco. Hace falta el archivo original (PNG con transparencia, SVG o el manual de marca).
Zona de protección: al menos la altura de la letra «U» alrededor; tamaño mínimo 32 px de alto en pantalla.
### Paleta
 | 
Token | 
Color | 
Uso
 | 
Vinotinto | 
#7B1C34 | 
Color de marca: encabezados, botones principales, navegación activa, enlaces
 | 
Vino oscuro | 
#5C1426 | 
Estados hover y presionado, fondos del hero
 | 
Rojo UAO | 
#D50032 | 
Solo el botón «Reservar espacio» y alertas importantes
 | 
Rojo del logo | 
#FF051E | 
Aparece en el logotipo; por decidir si reemplaza a #D50032
 | 
Rosa suave | 
#F6E9EC | 
Fondos de chips, seleccionado, avisos suaves
 | 
Tinta | 
#1F1A1C | 
Texto principal
 | 
Gris texto | 
#4A4246 · #6B6166 | 
Texto secundario y ayudas
 | 
Líneas | 
#E7E1E3 | 
Bordes y separadores
 | 
Fondo | 
#FBFAF9 · #F6F1F3 | 
Fondo de página y de secciones
 | 
Blanco | 
#FFFFFF | 
Tarjetas y formularios
### Colores de estado
 | 
Estado | 
Texto o borde | 
Fondo
 | 
Disponible | 
Verde #1E7A4C | 
#EEF7F1
 | 
Reservado u ocupado | 
#8E0F2C · #C2264B | 
#FBEAEE
 | 
Pendiente de aprobación | 
Ámbar #F2C964 | 
Ámbar claro
 | 
Fuera de servicio | 
Gris #7A7275 | 
Gris claro
 | 
Hora ya pasada | 
— | 
#ECE8EA
En el plano interactivo se usará el código pedido en la especificación: verde disponible, rojo ocupado, amarillo pendiente, gris fuera de servicio, azul seleccionado y naranja restringido. El estado nunca se comunica solo con color: siempre lleva texto o ícono.
### Tipografía
Hanken Grotesk (Google Fonts), pesos 400, 500, 600, 700 y 800. Si no carga, cae a la fuente del sistema.
Títulos en 800 con espaciado negativo (−0,02 em); el título principal va de 40 a 56 px en computador y de 30 a 34 px en celular.
Texto de lectura en 15 a 16 px con interlineado 1,5; ayudas y etiquetas en 12 a 13 px; etiquetas de sección en mayúsculas con espaciado amplio.
Cifras con números tabulares para que no salten al cambiar.
### Imágenes
Ilustraciones planas de los espacios reales del CRAI: banner principal, sala de lectura, sala de estudio en grupo, cubículos, computadores, sala de capacitaciones, sofás con televisor, zona de videojuegos y una por piso (estudio académico en el piso 1, referencia en el 2 y hemeroteca en el 3). Son el lenguaje visual principal de la bienvenida y del buscador.
Fotografías reales para la ficha de cada espacio, donde el usuario necesita ver cómo es de verdad.
Dos ilustraciones necesitan corrección: una dice «DIGICAMPU» y otra repite los números de los cubículos.
No se usan fotos de banco ni planos genéricos.
### Iconografía
Íconos de línea (trazo de 1,75 a 2 px, puntas redondeadas) en un solo color, dentro de cajas redondeadas con fondo rosa suave cuando acompañan una tarjeta.
### Formas, profundidad y movimiento
Radios de 6 a 8 px en campos y botones pequeños, 12 a 16 px en tarjetas, y forma de píldora en chips y botones de acción.
Sombras suaves y cálidas en capas (por ejemplo 0 1px 2px más 0 12px 32px con vinotinto al 8 a 12 %), que dan profundidad sin dureza.
Hero vinotinto con círculos decorativos translúcidos y la ilustración del banner.
Movimiento breve: aparición desde abajo al cargar y elevación de 2 a 4 px al pasar el cursor. Todo se desactiva si el usuario pidió reducir el movimiento.
## 4. Interfaz (UI): pantallas y componentes
### Pantallas principales
 | 
Pantalla | 
Qué contiene
 | 
Bienvenida (propuesta) | 
Barra superior con logo, «Compromisos de uso», nombre del usuario y botón rojo «Reservar espacio» con menú por pisos; hero claro con el título «Reserva tu espacio en el CRAI» y el lema; tarjeta de búsqueda; 6 tarjetas ilustradas de espacios; pisos 1 a 3 con su ilustración y sus espacios en chips; accesos por necesidad («Necesito concentrarme», «Trabajar en grupo»…); cifras en vivo; pie con datos del CRAI
 | 
Buscar y elegir espacio (propuesta integrada) | 
Hero vinotinto; paso 1 «Qué y cuándo» en una tarjeta elevada; indicadores; selector Lista / Horario; paso 2 con tarjetas por tipo o grilla de horas
 | 
Inicio de la plataforma (#inicio) | 
Filtros (tipo agrupado por piso, fecha, desde, hasta, personas), aviso de tiempo y capacidad del tipo, grilla de disponibilidad y ficha del espacio
 | 
Mis reservas | 
Próximas e historial, QR de ingreso, modificar, cancelar, declarar asistentes, encuesta pendiente
 | 
Solicitud y Mis solicitudes | 
Formulario PQRSF y seguimiento de cada caso con su conversación
 | 
Administración | 
Pestañas de reservas, catálogo, usuarios, reglas, programas, mantenimiento y reportes
 | 
Experiencia | 
Indicadores CSAT, NPS y CES, casos, tiempos, planes de acción y análisis de comentarios
### Componentes
Botones
Principal: fondo vinotinto, texto blanco, 44 a 48 px de alto, radio de 10 px o píldora.
Acción clave: «Reservar espacio» en rojo UAO, con flecha.
Secundario: contorno vinotinto sobre blanco.
Fantasma: solo texto, para acciones menores.
Selector segmentado: Lista / Horario, con la opción activa en blanco elevado sobre fondo gris claro.
Botón de compromisos: rojo y desactivado («Acepta para continuar») hasta marcar la casilla; entonces pasa a verde («Continuar con la reserva») y queda la marca «Compromisos aceptados».
Campos
46 a 48 px de alto, ícono a la izquierda, etiqueta visible arriba (nunca solo el texto de ejemplo), borde gris que pasa a vinotinto con anillo suave al enfocarse.
El tipo de espacio es una lista agrupada con el piso en negrilla: Piso 1, Piso 2, Piso 3.
Identificación con la etiqueta «Identificación (sin puntos)»; borra solos los puntos, espacios y comas.
Programa académico como lista agrupada en Pregrado, Posgrado y Otro.
Tarjetas
De espacio: ilustración arriba, insignia del piso, nombre, capacidad y tiempo de préstamo, barra «x de y libres» y botones verdes de los recursos libres.
Indicadores: ícono en caja rosa, cifra grande y etiqueta corta.
Ficha: fotografía real, piso, capacidad, tiempo de reserva, equipamiento y normas.
Chips e insignias: píldoras para estado, piso, tipo de usuario y filtros rápidos.
Grilla de disponibilidad: filas de recursos y columnas de franjas de 15 minutos de 7:00 a 21:00; celdas redondeadas con el color de estado; la franja elegida va enmarcada en vinotinto; leyenda en chips encima.
Ventanas y avisos: modal de compromisos de uso, ventana de confirmación de reserva con QR, mensajes cortos abajo (por ejemplo, cuando la duración supera el máximo del tipo) y estados vacíos con una frase útil.
Navegación: barra superior fija con logo, enlaces por rol y menú de usuario; en celular, menú compacto y botón «Reservar» siempre visible.
### Diseño adaptable
Computador: contenedor de 1200 a 1280 px, tarjetas en 3 columnas.
Tableta: 2 columnas.
Celular (390 px): 1 columna, márgenes de 16 px, la grilla de horas se desplaza de lado dentro de su caja sin mover la página.
## 5. Experiencia (UX): usuarios y recorridos
### Principios
Dos pasos para reservar: primero qué y cuándo, luego cuál. Nada de formularios largos antes de ver disponibilidad.
Una sola forma de buscar: la tarjeta de búsqueda de la bienvenida y la grilla de la plataforma son el mismo flujo, con los mismos filtros, para que el usuario no se confunda.
El sistema hace las cuentas: al elegir el tipo se muestran capacidad y tiempo máximo y se completa la hora final; si se pide más, se ajusta y se avisa.
Reglas antes, no después: los compromisos de uso se aceptan antes de reservar, no se descubren al llegar.
Nunca empezar de cero: una solicitud se continúa en la misma conversación con su radicado.
Privacidad: el usuario ve si un espacio está ocupado, nunca quién lo ocupa.
### Perfiles
 | 
Perfil | 
Necesita | 
Ve
 | 
Estudiante, egresado, invitado | 
Encontrar rápido un espacio libre y cumplir las reglas | 
Bienvenida, búsqueda, Mis reservas, Solicitud, Mis solicitudes, encuestas
 | 
Profesor e investigador | 
Reservar salas para grupos o capacitaciones con anticipación | 
Lo mismo, con límites y anticipación propios de su tipo de usuario
 | 
Atención (personal del CRAI) | 
Registrar ingresos, resolver en mostrador, atender casos | 
Reservas del día, check-in, casos asignados
 | 
Responsable de caso | 
Responder y cerrar solicitudes a tiempo | 
Casos asignados con su conversación y plazos
 | 
Analista | 
Medir y proponer mejoras | 
Panel de experiencia y reportes, sin datos personales innecesarios
 | 
Administrador y superadministrador | 
Configurar todo | 
Catálogo, reglas, usuarios, roles, programas y mantenimiento
### Recorridos
Buscar y reservar
El usuario entra a la bienvenida, ve los pisos y espacios y pulsa «Reservar espacio» o usa la tarjeta de búsqueda.
Paso 1: elige tipo (agrupado por piso), fecha, hora y personas. Aparecen capacidad y tiempo máximo del tipo.
Paso 2: ve los espacios de ese tipo en lista (tarjetas con «x de y libres») o en horario (grilla de 15 minutos).
Elige un espacio libre y abre la ficha con foto real, equipamiento y normas.
Lee y acepta los compromisos de uso; el botón pasa de rojo a verde.
Confirma con su identificación (sin puntos), tipo de usuario y programa. Si es sala en grupo, declara cuántas personas van.
Recibe el QR y la reserva queda en Mis reservas. Si el tipo pide aprobación (capacitaciones y Digicampus) queda pendiente hasta que el CRAI la apruebe.
Usar el espacio
Llega y registra el ingreso con el QR dentro de los 15 minutos de tolerancia; si no llega, la reserva se marca como inasistencia y el espacio se libera.
En salas en grupo, el personal registra cuántas personas asistieron, para comparar con las declaradas.
Si un computador falla, el usuario o el personal elige el equipo por número y código de barras y crea la solicitud de mantenimiento.
Después del uso
Llega una encuesta corta de satisfacción (CSAT), recomendación (NPS) y esfuerzo (CES) con enlace único.
Si algo salió mal, el usuario crea una PQRSF, recibe un radicado CRAI-AAAA-NNNNN y sigue la conversación hasta el cierre.
Cambios
Puede modificar o cancelar desde Mis reservas hasta 30 minutos antes del inicio.
## 6. Arquitectura de información y navegación
### Rutas
 | 
Ruta | 
Pantalla | 
Quién entra
 | 
#inicio | 
Buscar, disponibilidad y reservar | 
Todos
 | 
#mis-reservas | 
Reservas propias, QR, cambios y declaración de asistentes | 
Usuario
 | 
#solicitud | 
Nueva PQRSF | 
Usuario
 | 
#mis-solicitudes | 
Seguimiento de solicitudes propias | 
Usuario
 | 
#caso-<radicado> | 
Conversación de un caso | 
Dueño del caso y personal asignado
 | 
#encuesta-<id> | 
Encuesta de una reserva | 
Dueño de la reserva
 | 
#admin | 
Administración | 
Superadmin, admin y atención (según pestaña)
 | 
#experiencia | 
Panel de experiencia | 
Superadmin, admin, responsable y analista
### Roles
 | 
Rol | 
Puede
 | 
Superadmin | 
Todo, incluidos roles y reglas globales
 | 
Admin | 
Catálogo, reglas, usuarios, reservas, mantenimiento y experiencia
 | 
Atención | 
Reservas del día, ingresos, asistentes, crear casos en mostrador
 | 
Responsable | 
Atender y cerrar los casos asignados
 | 
Analista | 
Ver indicadores y reportes; sin edición
 | 
Usuario | 
Reservar, ver lo propio, responder encuestas y crear solicitudes
Los usuarios normales no ven ni pueden cambiar la configuración, los planos ni la información de otros usuarios.
### Estructura de la bienvenida (de arriba abajo)
Barra superior: logo, Compromisos de uso, usuario, Reservar espacio (menú por pisos).
Hero: título, lema, ilustración y tarjeta de búsqueda.
Espacios: 6 tarjetas ilustradas.
Pisos: Piso 1, Piso 2 y Piso 3 con su ilustración y sus espacios.
¿Qué necesitas hoy?: accesos por necesidad.
Cifras en vivo.
Pie: datos del CRAI, horarios y enlaces.
### Menú «Reservar espacio»
Piso 1: Sala de lectura.
Piso 2: Sala de estudio en grupo, Cubículos individuales, Computadores, Sala de capacitaciones.
Piso 3: Sala Digicampus, Zona Gamer/Videojuegos, Zona Audiovisual, Zona de Películas.
La Sala CELEE queda fuera por ahora y «Otros niveles» se eliminó.
## 7. Lógica de negocio y reglas
### Disponibilidad
El día se divide en franjas de 15 minutos. La ocupación de cada recurso por fecha se guarda en un solo registro (ocupacion/{recurso}__{fecha}), para responder rápido si hay espacio.
Al reservar se toma un bloqueo corto sobre ese registro, se verifica que todas las franjas sigan libres y se escriben juntas. Dos personas no pueden quedarse con la misma franja.
Horario de servicio: lunes a sábado de 7:00 a 21:00, configurable por la administración. Domingos, festivos y cierres no aparecen como disponibles.
### Validaciones al reservar
 | 
Regla | 
Comportamiento
 | 
Duración máxima por tipo | 
2 h para la mayoría; 1 h 30 min para Capacitaciones, Zona Gamer y Digicampus. Si se pide más, se recorta y se avisa
 | 
Duración mínima | 
30 o 60 minutos según el tipo (ver catálogo)
 | 
Capacidad | 
Las personas declaradas no pueden superar la capacidad del espacio
 | 
Anticipación | 
Días máximos de anticipación según el tipo de usuario y el espacio
 | 
Límites por usuario | 
Reservas activas y horas por día o semana según el tipo de usuario
 | 
Aprobación | 
Sala de capacitaciones y Sala Digicampus quedan pendientes hasta que el CRAI apruebe
 | 
Compromisos | 
No se puede confirmar sin aceptar los compromisos de uso
 | 
Identificación | 
Solo números y letras, sin puntos ni espacios
### Ciclo de una reserva
Pendiente (si requiere aprobación) → Confirmada → En curso (ingreso con QR) → Finalizada. Otros finales: Cancelada por el usuario (hasta 30 minutos antes), Cancelada por el CRAI, Inasistencia (sin ingreso a los 15 minutos de tolerancia), Rechazada.
En salas en grupo se guardan las personas declaradas al reservar y las que asistieron, para medir el uso real.
### Compromisos de uso
Norma destacada: «Prohibido ingresar y consumir alimentos. Solo se permite agua en botella cerrada.» Junto a ella, llegar a tiempo, cuidar los equipos, respetar el silencio y la capacidad, y dejar el espacio en orden. El usuario los acepta antes de reservar y la aceptación queda registrada.
### Computadores y mantenimiento
Cada computador tiene número (1 a 40) y código de barras.
La solicitud de mantenimiento guarda el equipo, su código de barras y la falla, y crea un caso para el responsable. Si el código aún es provisional, la solicitud lo dice.
Un equipo en mantenimiento pasa a «fuera de servicio» y no se puede reservar.
### Encuestas
Al finalizar una reserva se crea una encuesta con enlace único: satisfacción (CSAT, 1 a 5), recomendación (NPS, 0 a 10), esfuerzo (CES) y un comentario. El análisis de comentarios con IA solo sugiere categorías; el personal las revisa.
### PQRSF
Tipos: petición, queja, reclamo, sugerencia y felicitación.
Radicado con formato CRAI-AAAA-NNNNN, consecutivo por año.
El caso se asigna a un responsable y se escala si vence su plazo. Los plazos los define el CRAI; la plataforma no inventa tiempos legales.
El usuario y el responsable conversan dentro del mismo caso hasta cerrarlo.
### Correos
Los avisos (confirmación, recordatorio, aprobación, respuesta de un caso) quedan en una cola con su estado. No se marcan como enviados hasta que exista el servicio de correo institucional (SMTP).
## 8. Catálogo vigente
### Espacios y recursos (9 tipos)
 | 
Piso | 
Tipo | 
Cantidad | 
Capacidad | 
Tiempo máximo | 
Tiempo mínimo | 
Aprobación
 | 
1 | 
Sala de lectura (audiovisual, con televisor y DVD) | 
1 | 
10 | 
2 h | 
1 h | 
No
 | 
2 | 
Sala de estudio en grupo | 
5 | 
8 | 
2 h | 
1 h | 
No
 | 
2 | 
Cubículos individuales | 
8 | 
1 | 
2 h | 
30 min | 
No
 | 
2 | 
Computadores | 
40 | 
1 | 
2 h | 
30 min | 
No
 | 
2 | 
Sala de capacitaciones | 
1 | 
35 | 
1 h 30 min | 
1 h | 
Sí (hasta 30 días antes)
 | 
3 | 
Sala Digicampus | 
2 | 
20 | 
1 h 30 min | 
1 h | 
Sí (hasta 14 días antes)
 | 
3 | 
Zona Gamer/Videojuegos | 
1 | 
2 | 
1 h 30 min | 
30 min | 
No
 | 
3 | 
Zona Audiovisual | 
4 | 
2 | 
2 h | 
30 min | 
No
 | 
3 | 
Zona de Películas | 
1 | 
5 | 
2 h | 
1 h | 
No
En total, 63 recursos activos. La Sala CELEE queda fuera por ahora. Los espacios se agrupan en Salas, Uso individual, Capacitaciones y Zonas de entretenimiento.
### Computadores 1 a 40
Cada equipo tiene número, código interno (PC-01 a PC-40) y código de barras. 32 tienen código asignado; los equipos 4, 11, 13, 23, 25, 28, 31 y 38 siguen pendientes. Los números van del 112837 al 121124 (la mayoría entre 115325 y 115364). La lista completa está en datos/computadores-codigos.csv del paquete.
### Tipos de usuario
 | 
Tipo | 
Anticipación | 
Reservas por día | 
Reservas por semana
 | 
Estudiante | 
7 días | 
2 | 
6
 | 
Profesor | 
14 días | 
3 | 
10
 | 
Administrativo | 
14 días | 
3 | 
10
 | 
Egresado | 
7 días | 
1 | 
3
 | 
Invitado | 
7 días | 
1 | 
2
 | 
Investigador | 
14 días | 
3 | 
10
Estos límites son valores iniciales que la administración puede cambiar.
### Programas y facultades
75 programas académicos: 36 de pregrado (profesionales y tecnologías) y 39 de posgrado (especializaciones, maestrías y doctorados). Se eligen en una lista agrupada; la opción «Otro» cubre dependencias administrativas y otros programas.
4 facultades: Ingeniería y Ciencias Básicas; Arquitectura, Urbanismo y Diseño; Ciencias Empresariales y Jurídicas; Comunicación Social, Humanidades y Artes.
Falta la relación de cada programa con su facultad; por ahora el campo está vacío y la administración puede completarlo.
### Horario y parámetros generales
Lunes a sábado, 7:00 a 21:00.
Tolerancia de llegada: 15 minutos. Cancelación: hasta 30 minutos antes.
Motivos de reserva: estudio individual, trabajo en grupo, preparación de exposición, asesoría o tutoría, clase o capacitación, actividad cultural y reunión.
Correo: no configurado (los avisos quedan en cola).
## 9. Datos y arquitectura técnica
### Cómo está hecha
Una aplicación web de una sola página en HTML, CSS y JavaScript sin marcos externos. Dos bloques de código: la base (estado, rutas, catálogo, reservas) y los módulos (experiencia, PQRSF, computadores, programas, facultades), que extienden la base sin modificarla.
Las rutas usan el símbolo # (por ejemplo #mis-reservas), así funciona sin servidor propio.
Toda la interfaz se dibuja desde un estado común que escucha la base de datos en tiempo real: si alguien reserva, la grilla de los demás se actualiza sola.
### Colecciones principales
 | 
Colección | 
Guarda
 | 
ubicaciones, grupos, categorias, recursos, caracteristicas | 
Pisos, grupos, los 9 tipos, los 63 recursos y su equipamiento
 | 
ocupacion | 
Las franjas ocupadas de cada recurso por fecha
 | 
reservas | 
Cada reserva con su estado, personas declaradas y asistentes
 | 
usuarios, tiposUsuario, programas | 
Perfiles, límites y programas académicos
 | 
encuestas y respuestas | 
Cuestionarios y respuestas CSAT, NPS y CES
 | 
casos y mensajes | 
PQRSF y solicitudes de mantenimiento con su conversación
 | 
servicios, servCategorias | 
Servicios del CRAI que se evalúan
 | 
cfg | 
Horario, tolerancia, cancelación, motivos, estado del correo
 | 
Cola de correos | 
Avisos pendientes de envío
Acceso: el usuario solo lee y escribe lo suyo (sus reservas, sus casos, sus respuestas). La configuración y los datos de otros solo los ve el personal según su rol. La disponibilidad pública muestra franjas ocupadas, no personas.
### Tres formas de ejecutarla
 | 
Versión | 
Base de datos | 
Ingreso | 
Uso
 | 
Publicada (plataforma y demo) | 
Base compartida del entorno de artefactos de Claude | 
Cuenta de la persona | 
Pruebas y presentaciones con varias personas a la vez
 | 
Paquete descargable | 
Almacenamiento del navegador (runtime-local.js) | 
Sin ingreso; barra para cambiar entre Administración y Usuario | 
Revisar sin internet, mostrar el código, entregar a TI
 | 
Institucional (objetivo) | 
PostgreSQL de la UAO (esquemas en despliegue/) | 
Inicio de sesión UAO | 
Operación real
El paso a la versión institucional cambia solo la capa de datos: la interfaz y las reglas son las mismas.
### Paquete descargable CRAI-Reserva-UAO.zip
### Pruebas
Cada cambio se probó con pruebas automatizadas (reservas en grupo, duraciones por tipo, identificación, programas, mantenimiento de computadores, demo y agrupación por piso) y en un navegador real para el paquete.
## 10. Contenido, tono y accesibilidad
### Voz y tono
Se trata al usuario de tú, con frases cortas y verbos de acción: «Reserva tu espacio», «Encuentra tu espacio», «Continuar con la reserva».
Cercano pero institucional: sin jerga técnica y sin exceso de signos de exclamación.
Los botones dicen lo que pasa al pulsarlos, en vez de «Aceptar» o «Enviar» genéricos.
Los errores explican qué pasó y cómo seguir: «Este tipo permite hasta 1 h 30 min. Ajustamos la hora final.»
Español de Colombia, siempre con tildes y ñ.
### Vocabulario fijo
 | 
Se dice | 
No se dice
 | 
Cubículos individuales | 
Puestos individuales
 | 
Sala de lectura | 
Espacios para eventos
 | 
Zona Gamer/Videojuegos, Zona Audiovisual, Zona de Películas | 
Otros espacios
 | 
Computadores | 
Equipos tecnológicos (como título)
 | 
Identificación (sin puntos) | 
Código
 | 
Administrativo, Invitado | 
Colaborador, Externo
 | 
Compromisos de uso | 
Términos y condiciones
### Accesibilidad (objetivo WCAG 2.1 AA)
Contraste mínimo de 4,5:1 en texto; vinotinto sobre blanco y blanco sobre vinotinto lo cumplen.
El estado nunca se comunica solo con color: siempre va con texto o ícono.
Todo se puede usar con teclado, con foco visible (anillo vinotinto).
Etiqueta visible en cada campo y mensaje de error junto al campo.
Áreas táctiles de al menos 44 px en celular.
Texto alternativo en ilustraciones y fotos; las decorativas se marcan como tales.
Respeta la preferencia de reducir movimiento.
La grilla de horas tiene una vista en lista equivalente para lectores de pantalla y pantallas pequeñas.
## 11. Cumplimiento y restricciones del proyecto
### Datos personales (Ley 1581 de 2012)
No se muestran datos personales en vistas públicas: la disponibilidad dice «ocupado», no quién.
Se pide solo lo necesario para reservar y atender: identificación, nombre, correo, tipo de usuario y programa.
Los indicadores y reportes se presentan agregados.
El análisis de comentarios con IA solo sugiere una clasificación; el personal la revisa y decide.
### Restricciones acordadas
No usar planos genéricos ni inventar la ubicación de los espacios; el plano interactivo espera los planos reales.
No asumir que todos los espacios son reservables.
No alterar el funcionamiento actual del módulo de reservas ni crear una aplicación aparte o funciones duplicadas.
Datos de demostración solo en el entorno de pruebas (la demo).
Los usuarios normales no pueden modificar planos ni información administrativa.
No inventar ni redibujar el logotipo institucional.
No usar cifras inventadas: las cifras salen de la base de datos; en las propuestas de diseño los estados son de ejemplo y se dice.
No exponer reservas de otros usuarios.
No simular el envío de correos.
No afirmar que una integración funciona sin credenciales, API y autorización institucional.
No inventar tiempos legales de respuesta.
## 12. Decisiones y material pendientes
### Decisiones del CRAI
Aprobar la página de bienvenida (computador y celular).
Aprobar el flujo integrado «Buscar y elegir espacio» para llevarlo a la plataforma, la demo y el paquete.
Validar la fase 1 del plano interactivo.
Elegir el rojo de acción: #D50032 o el #FF051E del logotipo.
### Material por recibir
Planos reales de los pisos 1, 2 y 3.
Logotipo blanco original (PNG con transparencia o SVG) o el manual de marca.
Códigos de barras de los computadores 4, 11, 13, 23, 25, 28, 31 y 38.
Relación de cada programa con su facultad.
Numeración real de salas en grupo, cubículos y zonas.
Equipamiento de las salas Digicampus.
Ilustraciones propias para Zona Audiovisual y Zona de Películas.
Corrección de dos ilustraciones: el texto «DIGICAMPU» y los números repetidos de los cubículos.
### Por parte de TI
Servidor de correo (SMTP) para enviar los avisos.
Inicio de sesión institucional UAO.
Base de datos PostgreSQL y alojamiento.
## 13. Enlaces y entregables
 | 
Entregable | 
Dónde
 | 
Plataforma con el catálogo real | 
CRAI Reserva
 | 
Demo con datos ficticios | 
CRAI Reserva · Demo
 | 
Lienzo de diseño: bienvenida y flujo de búsqueda | 
Bienvenida CRAI Reserva
 | 
Hoja de ruta | 
Hoja de ruta
 | 
Video de presentación | 
Video
 | 
Paquete en HTML, CSS y JavaScript | 
CRAI-Reserva-UAO.zip, entregado en la conversación
Este documento resume el estado al 3 de diciembre de 2026. Cuando cambie algo del catálogo, la identidad o las reglas, conviene actualizarlo aquí para que siga siendo la referencia del equipo.