# Reglas de seguridad y privacidad

## Obligatorio

- Nunca escribas credenciales, tokens, contraseñas, cadenas de conexión ni correos personales en el código, la documentación, las pruebas o los commits. Usa variables de entorno documentadas sin valor.
- Nunca incluyas datos personales reales en pruebas, capturas, documentos o datos de ejemplo. Usa datos ficticios rotulados.
- Las vistas públicas no muestran quién reservó ni datos de otros usuarios (BR-008, Ley 1581).
- Cada validación nueva en el cliente debe tener prevista su validación en el servidor, anotada en `docs/engineering/security.md`.
- No amplíes reglas de acceso (`view`, `interact`, `admin`) sin un ADR y la revisión `security-reviewer`.
- No declares un control como verificado sin evidencia reproducible.
- No conectes ni declares funcionando ninguna integración (SSO, SMTP, Graph, PostgreSQL) sin credenciales, autorización institucional y prueba.
- No envíes correos desde el cliente: van a la cola (ADR-008).
- Las dependencias nuevas se registran con versión exacta y se revisan sus avisos de seguridad.

## Recomendado

- Pedir la revisión `security-reviewer` en todo cambio que toque autenticación, autorización, reglas de acceso, datos personales o reservas.
