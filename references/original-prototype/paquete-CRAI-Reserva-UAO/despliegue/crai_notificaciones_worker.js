/**
 * CRAI · Servicio de envío de notificaciones por correo
 * ----------------------------------------------------
 * Despacha la tabla cola_correos (crai_reserva_schema.sql + crai_experiencia_schema.sql) mediante SMTP autenticado.
 * No simula envíos: solo marca "enviado" cuando el servidor SMTP acepta el mensaje.
 *
 * Requisitos: Node 18+, `npm i pg nodemailer`
 * Variables de entorno (ninguna dirección queda escrita en el código):
 *   DATABASE_URL      postgres://usuario:clave@host:5432/crai
 *   SMTP_HOST         smtp.office365.com           (o el relay institucional que autorice TI UAO)
 *   SMTP_PORT         587
 *   SMTP_USER         cuenta de servicio autorizada (p. ej. la del buzón del CRAI)
 *   SMTP_PASS         contraseña o contraseña de aplicación (guardar en el gestor de secretos)
 *   SMTP_FROM         "CRAI-Biblioteca UAO <buzón autorizado>"
 *   APP_URL           URL pública de la plataforma, para los enlaces de seguimiento
 *   MAX_INTENTOS      5 (opcional)
 * Ejecución: cada minuto con cron, systemd timer o una función programada (Supabase Edge Function / Netlify Scheduled Function).
 *
 * Alternativa sin SMTP: Microsoft Graph `POST /users/{buzón}/sendMail` con una app registrada en Entra ID
 * y permiso Mail.Send aprobado por TI. Sustituir `transport.sendMail` por esa llamada.
 */
const { Pool } = require('pg');
const nodemailer = require('nodemailer');

const env = (k, def) => { const v = process.env[k] ?? def; if (v === undefined) throw new Error(`Falta la variable ${k}`); return v; };
const pool = new Pool({ connectionString: env('DATABASE_URL') });
const transport = nodemailer.createTransport({
  host: env('SMTP_HOST'), port: Number(env('SMTP_PORT', '587')), secure: false, requireTLS: true,
  auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') },
});
const MAX = Number(env('MAX_INTENTOS', '5'));

const render = (tpl, vars) => tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => String(vars[k] ?? ''));

async function lote() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // SKIP LOCKED permite varios workers sin enviar dos veces el mismo correo
    const { rows } = await client.query(
      `SELECT q.id, q.para, q.variables, p.asunto, p.cuerpo
         FROM cola_correos q JOIN plantillas_correo p ON p.evento = q.evento
        WHERE q.estado = 'pendiente' AND q.intentos < $1
        ORDER BY q.creado LIMIT 20 FOR UPDATE OF q SKIP LOCKED`, [MAX]);
    for (const m of rows) {
      const vars = { ...m.variables, enlace: `${env('APP_URL')}#caso-${m.variables.radicado ?? ''}` };
      try {
        await transport.sendMail({ from: env('SMTP_FROM'), to: m.para, subject: render(m.asunto, vars), text: render(m.cuerpo, vars) });
        await client.query(`UPDATE cola_correos SET estado='enviado', enviado=now(), error=NULL WHERE id=$1`, [m.id]);
      } catch (e) {
        await client.query(
          `UPDATE cola_correos SET intentos=intentos+1, error=$2, estado=CASE WHEN intentos+1 >= $3 THEN 'fallido' ELSE 'pendiente' END WHERE id=$1`,
          [m.id, String(e.message).slice(0, 500), MAX]);
      }
    }
    await client.query('COMMIT');
    return rows.length;
  } catch (e) { await client.query('ROLLBACK'); throw e; } finally { client.release(); }
}

(async () => {
  await transport.verify();               // falla de inmediato si las credenciales no son válidas
  let n, total = 0;
  do { n = await lote(); total += n; } while (n === 20);
  console.log(`Correos procesados: ${total}`);
  await pool.end();
})().catch(e => { console.error(e); process.exit(1); });

/* Plantillas mínimas (editables desde administración en la versión institucional):
INSERT INTO plantillas_correo (evento, asunto, cuerpo) VALUES
 ('nueva_solicitud','[NUEVA SOLICITUD CRAI] Caso {{radicado}} – {{tipo}} sobre {{servicio}}',
  'Se ha recibido una nueva solicitud a través del módulo de experiencia del usuario.\n\nNúmero de caso: {{radicado}}\nNombre del usuario: {{nombre}}\nCorreo: {{correo}}\nTipo de usuario: {{tipo_usuario}}\nServicio relacionado: {{servicio}}\nTipo de solicitud: {{tipo}}\nFecha de recepción: {{fecha}}\nDescripción: {{descripcion}}\nGestionar el caso: {{enlace}}'),
 ('actualizacion_caso','[CRAI] Actualización de tu caso {{radicado}}','{{texto}}\n\nConsulta y responde en el mismo caso: {{enlace}}'),
 ('usuario_agrega','[ACTUALIZACIÓN CRAI] Caso {{radicado}} – El usuario agregó información','{{texto}}\n\nGestionar: {{enlace}}'),
 ('alerta_vencimiento','[ALERTA CRAI] Caso {{radicado}} superó su tiempo objetivo','El caso {{radicado}} superó el tiempo objetivo del nivel {{nivel}}.\n\n{{enlace}}');
*/
