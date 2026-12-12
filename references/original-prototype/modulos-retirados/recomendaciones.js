/* CRAI Reserva · Recomendaciones obligatorias antes de reservar.
 * Se integra al formulario de reserva existente (openDrawer / crearReserva) sin cambiar sus reglas:
 * muestra el botón «Antes de reservar: lee nuestras recomendaciones», abre la ventana de recomendaciones
 * y no deja confirmar ninguna reserva hasta que el usuario acepte. La aceptación queda guardada en la reserva. */
(function(){
'use strict';
const P={
 alerta:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
 ok:'<path d="m5 12.5 4.2 4.2L19 7"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 der:'<path d="m9 6 6 6-6 6"/>',
 comida:'<path d="M5 3v8a2 2 0 0 0 2 2v8M9 3v8M7 3v4M17 21V3c-2 0-3 3-3 7h3"/><path d="M3 3l18 18"/>',
 botella:'<path d="M10 2h4v3l1.5 2.5V20a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V7.5L10 5z"/><path d="M8.5 12h7"/>',
 grupo:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0"/>',
 todos:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 10.5-4"/><path d="m15 18 2 2 4-4"/>',
 reloj:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 mueble:'<path d="M6 11V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v5"/><path d="M4 11h16v5H4zM6 16v4M18 16v4"/>',
 pc:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 limpio:'<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/><path d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
 volumen:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5M19 7a7 7 0 0 1 0 10"/>',
 reg:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/>',
 mochila:'<path d="M9 6V5a3 3 0 0 1 6 0v1"/><rect x="5" y="6" width="14" height="15" rx="4"/><path d="M9 13h6v3H9z"/>',
 reporte:'<path d="M4 5h16v11H9l-5 4z"/><path d="M12 8v3.5M12 13.5h.01"/>'
};
const ui=(n,c='')=>`<svg class="rq-i ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg>`;
const RECS=[
 ['comida','Prohibido ingresar y consumir alimentos','No está permitido ingresar ni consumir alimentos dentro de las instalaciones del CRAI.','prohibido'],
 ['botella','Bebidas permitidas','Solo se permite el ingreso de líquidos en botellas debidamente cerradas.','importante'],
 ['grupo','Salas grupales y Digicampus','Estos espacios se entregan únicamente cuando el grupo completo se encuentre presente.','importante','grupo'],
 ['todos','Presencia de todos los integrantes','Todos los integrantes deben estar presentes al momento de activar o recibir la sala.','importante','grupo'],
 ['reloj','Puntualidad','Llega a la hora establecida en tu reserva para aprovechar el tiempo asignado.'],
 ['mueble','Cuidado de los espacios','Mantén el mobiliario, equipos y elementos tecnológicos en buen estado. Evita moverlos sin autorización.'],
 ['pc','Uso adecuado de los recursos','Utiliza los equipos, computadores y herramientas disponibles exclusivamente para actividades académicas y autorizadas.'],
 ['limpio','Orden y limpieza','Al finalizar tu reserva, deja el espacio limpio y organizado, tal como lo encontraste.'],
 ['volumen','Respeto por los demás usuarios','Mantén un volumen de voz adecuado y evita generar ruidos que puedan afectar las actividades de otras personas.'],
 ['reg','Cumplimiento del horario','Respeta los horarios de inicio y finalización de tu reserva. No excedas el tiempo asignado.'],
 ['mochila','Responsabilidad sobre los objetos personales','El CRAI no se hace responsable por objetos personales olvidados en los espacios.'],
 ['reporte','Reporte de novedades','Informa al personal del CRAI sobre cualquier daño, inconveniente o situación presentada durante el uso del espacio.']
];
const VERSION='2026-12';
const esGrupo=r=>['c-sala-grupal','c-digicampus'].includes(r&&r.categoriaId)||/grupal|en grupo|digicampus/i.test(r&&r.nombre||'');
let acepto=null;
const ok=s=>!!(s&&acepto&&acepto.recursoId===s.recursoId&&acepto.fecha===s.fecha);

const css=`
.rq-i{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.rq-btn{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:1.5px solid color-mix(in srgb,var(--rojo) 55%,var(--line));background:color-mix(in srgb,var(--rojo) 7%,var(--bg));color:var(--ink);border-radius:12px;padding:9px 14px 9px 10px;cursor:pointer;font:inherit;line-height:1.2}
.rq-btn>.rq-i{width:34px;height:34px;padding:7px;border-radius:50%;background:var(--rojo);color:#fff;stroke-width:2.2}
.rq-btn span{display:flex;flex-direction:column;font-weight:800;font-size:14.5px}
.rq-btn small{font-weight:600;font-size:12.5px;color:var(--rojo);margin-top:2px}
.rq-btn:hover{background:color-mix(in srgb,var(--rojo) 12%,var(--bg))}
.rq-btn:focus-visible{outline:3px solid var(--rojo);outline-offset:2px}
@media (prefers-reduced-motion:no-preference){.rq-btn>.rq-i{animation:rqp 2s ease-in-out infinite}}
@keyframes rqp{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--rojo) 45%,transparent)}50%{box-shadow:0 0 0 7px transparent}}
.rq-ok{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0;padding:10px 12px;border-radius:10px;background:color-mix(in srgb,var(--ok) 12%,var(--bg));color:#1E7A4C;font-weight:700;font-size:14px}
.rq-ok button{background:none;border:0;padding:0;color:inherit;font:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
#rqBox{margin:0 0 6px}
#rgo.rq-lock{background:color-mix(in srgb,var(--vino) 45%,var(--bg));border-color:transparent;cursor:not-allowed}
dialog.rq{padding:0;border:0;border-radius:20px;width:min(880px,calc(100vw - 32px));max-width:none;max-height:min(90vh,860px);background:var(--bg);color:var(--ink);box-shadow:0 30px 80px rgba(31,26,28,.35);overflow:hidden}
dialog.rq::backdrop{background:rgba(31,26,28,.55);backdrop-filter:blur(2px)}
@media (prefers-reduced-motion:no-preference){dialog.rq[open]{animation:rqin .22s ease-out}}
@keyframes rqin{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}
.rq-f{display:flex;flex-direction:column;max-height:min(90vh,860px);margin:0}
.rq-h{position:relative;display:flex;gap:16px;align-items:center;padding:20px 60px 20px 24px;background:linear-gradient(120deg,var(--vino) 0%,#5C1426 100%);color:#fff;overflow:hidden}
.rq-h::after{content:"";position:absolute;right:-40px;top:-60px;width:200px;height:200px;border-radius:50%;background:rgba(255,255,255,.07)}
.rq-ic{flex:none;display:grid;place-items:center;width:56px;height:56px;border-radius:16px;background:#FFC93C;color:#5C1426}
.rq-ic .rq-i{width:30px;height:30px;stroke-width:2.2}
.rq-k{margin:0;font-size:11.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;opacity:.85}
.rq-h h2{margin:2px 0;font-size:clamp(21px,3vw,28px);letter-spacing:-.02em;font-weight:800;color:#fff}
.rq-s{margin:0;font-size:13.5px;opacity:.9}
.rq-x{position:absolute;right:14px;top:14px;z-index:1;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;display:grid;place-items:center;cursor:pointer}
.rq-x:hover{background:rgba(255,255,255,.28)}
.rq-x:focus-visible{outline:3px solid #FFC93C;outline-offset:2px}
.rq-b{overflow:auto;padding:18px 24px 8px;overscroll-behavior:contain}
.rq-in{margin:0 0 14px;font-size:15.5px;font-weight:600}
.rq-t{display:flex;gap:8px;align-items:center;margin:4px 0 10px;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--rojo)}
.rq-t.n{color:var(--muted);margin-top:18px}
.rq-t .rq-i{width:16px;height:16px}
.rq-g{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.rq-g.sm{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.rq-c{display:flex;gap:12px;align-items:flex-start;border:1px solid var(--line);border-radius:14px;padding:12px;background:var(--bg)}
.rq-c>.rq-i{width:38px;height:38px;padding:8px;border-radius:11px;background:var(--vino-soft);color:var(--vino)}
.rq-c b{display:block;font-size:14.5px;line-height:1.25}
.rq-c p{margin:3px 0 0;font-size:13px;line-height:1.45;color:var(--muted)}
.rq-g.sm .rq-c{padding:10px;border-radius:12px}
.rq-g.sm .rq-c>.rq-i{width:32px;height:32px;padding:6px}
.rq-g.sm .rq-c b{font-size:14px}
.rq-g.sm .rq-c p{font-size:12.5px}
.rq-c.prohibido{border:1.5px solid color-mix(in srgb,var(--rojo) 55%,var(--line));background:color-mix(in srgb,var(--rojo) 7%,var(--bg));grid-column:1/-1}
.rq-c.prohibido>.rq-i{background:var(--rojo);color:#fff}
.rq-c.prohibido b{color:var(--rojo);font-size:15.5px}
.rq-c.importante{border:1.5px solid color-mix(in srgb,#E8A317 55%,var(--line));background:color-mix(in srgb,#F2C964 14%,var(--bg))}
.rq-c.importante>.rq-i{background:#F2C964;color:#5A3B00}
.rq-c.aplica{box-shadow:0 0 0 2px var(--vino)}
.rq-tag{display:inline-block;margin-top:6px;font-size:11px;font-weight:800;color:#fff;background:var(--vino);border-radius:999px;padding:2px 8px}
.rq-ft{display:flex;gap:12px 18px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:14px 24px;border-top:1px solid var(--line);background:var(--surf)}
.rq-chk{display:flex;gap:10px;align-items:center;font-weight:800;font-size:14.5px;cursor:pointer;flex:1 1 300px}
.rq-chk input{width:22px;height:22px;margin:0;accent-color:#1E7A4C;flex:none}
.rq-a{display:flex;gap:10px;flex-wrap:wrap}
.rq-go{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:240px;border-radius:10px;padding:11px 16px;font-weight:800;background:var(--rojo);border:1px solid var(--rojo);color:#fff;cursor:pointer;transition:background .2s,border-color .2s}
.rq-go[disabled]{background:color-mix(in srgb,var(--rojo) 78%,var(--bg));border-color:transparent;cursor:not-allowed}
.rq-go.on{background:#1E7A4C;border-color:#1E7A4C}
.rq-go.on:hover{background:#17633D}
@media (max-width:640px){
 dialog.rq{width:100vw;height:100dvh;max-height:100dvh;border-radius:0;margin:0}
 .rq-f{max-height:100dvh;height:100%}
 .rq-h{padding:16px 54px 16px 16px;gap:12px}
 .rq-k{display:none}
 .rq-ic{width:44px;height:44px;border-radius:12px}
 .rq-b{padding:14px 16px 6px;flex:1}
 .rq-g,.rq-g.sm{grid-template-columns:1fr}
 .rq-ft{padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px))}
 .rq-a{width:100%}.rq-a button{flex:1}.rq-go{min-width:0}
}`;
const st=document.createElement('style');st.id='rqCss';st.textContent=css;document.head.appendChild(st);

function abrir(sel,origen){
  const r=sel&&get('recursos',sel.recursoId);if(!r)return;
  let d=document.getElementById('rqDlg');
  if(!d){d=document.createElement('dialog');d.id='rqDlg';d.className='rq';d.setAttribute('aria-labelledby','rqT');d.setAttribute('aria-describedby','rqIn');document.body.appendChild(d)}
  const ya=ok(sel),g=esGrupo(r);
  const card=([i,t,x,n,ap])=>`<li class="rq-c ${n||''}${ap==='grupo'&&g?' aplica':''}">${ui(i)}<div><b>${esc(t)}</b><p>${esc(x)}</p>${ap==='grupo'&&g?'<span class="rq-tag">Aplica a tu reserva</span>':''}</div></li>`;
  const lbl=on=>on?`Continuar con la reserva ${ui('der')}`:'Acepta para continuar';
  d.innerHTML=`<form method="dialog" class="rq-f">
   <header class="rq-h"><span class="rq-ic">${ui('alerta')}</span><div><p class="rq-k">Recomendaciones para el uso de los espacios del CRAI</p><h2 id="rqT">¡Importante antes de reservar!</h2><p class="rq-s">${esc(r.nombre)} · ${esc(fCorta(sel.fecha))} · ${hm(sel.ini)} – ${hm(sel.fin)}</p></div><button type="button" class="rq-x" id="rqX" aria-label="Cerrar y volver a la reserva">${ui('x')}</button></header>
   <div class="rq-b">
    <p class="rq-in" id="rqIn">¡Antes de reservar, ten en cuenta estas recomendaciones para disfrutar de nuestros espacios!</p>
    <h3 class="rq-t">${ui('alerta')}Normas de cumplimiento obligatorio</h3>
    <ul class="rq-g">${RECS.filter(x=>x[3]).map(card).join('')}</ul>
    <h3 class="rq-t n">${ui('ok')}Buenas prácticas durante tu reserva</h3>
    <ul class="rq-g sm">${RECS.filter(x=>!x[3]).map(card).join('')}</ul>
   </div>
   <footer class="rq-ft">
    <label class="rq-chk"><input type="checkbox" id="rqA"${ya?' checked':''}><span>He leído y acepto las recomendaciones de uso del CRAI</span></label>
    <div class="rq-a"><button type="button" class="btn" id="rqC">Cerrar</button><button type="button" class="rq-go${ya?' on':''}" id="rqGo"${ya?'':' disabled'}>${lbl(ya)}</button></div>
   </footer></form>`;
  const chk=d.querySelector('#rqA'),go=d.querySelector('#rqGo');
  chk.onchange=()=>{go.disabled=!chk.checked;go.classList.toggle('on',chk.checked);go.innerHTML=lbl(chk.checked)};
  d.querySelector('#rqX').onclick=()=>d.close();d.querySelector('#rqC').onclick=()=>d.close();
  d.onclose=()=>{d.onclose=null;if(origen&&document.contains(origen))origen.focus()};
  go.onclick=()=>{if(!chk.checked)return;
    acepto={recursoId:sel.recursoId,fecha:sel.fecha,t:new Date().toISOString()};
    d.onclose=null;d.close();marcar();if(typeof showErr==='function'&&document.getElementById('rerr'))showErr([]);
    const b=document.getElementById('rgo');if(b)b.focus()};
  d.showModal();d.querySelector('.rq-b').scrollTop=0;chk.focus({preventScroll:true});
}
function marcar(){
  const f=document.getElementById('rform'),go=document.getElementById('rgo');if(!f||!S.sel)return;
  const v=ok(S.sel);let box=document.getElementById('rqBox');
  if(!box||!f.contains(box)){box=document.createElement('div');box.id='rqBox';f.prepend(box)}
  if(box.dataset.ok!==String(v)){
    box.dataset.ok=String(v);
    box.innerHTML=v?`<p class="rq-ok">${ui('ok')}<span>Aceptaste las recomendaciones de uso del CRAI.</span> <button type="button" id="rqRe">Volver a leerlas</button></p>`
      :`<button type="button" class="rq-btn" id="rqRe" aria-haspopup="dialog">${ui('alerta')}<span>Antes de reservar: lee nuestras recomendaciones<small>Debes aceptarlas para confirmar la reserva</small></span></button>`;
    box.querySelector('#rqRe').onclick=e=>abrir({...S.sel},e.currentTarget)}
  if(go){go.classList.toggle('rq-lock',!v);go.setAttribute('aria-disabled',String(!v));if(!v)go.title='Primero lee y acepta las recomendaciones';else go.removeAttribute('title')}
}
{const o0=openDrawer;openDrawer=function(){const x=o0.apply(this,arguments);marcar();return x}}
{const s0=syncTimes;syncTimes=function(){const x=s0.apply(this,arguments);marcar();return x}}
/* ninguna reserva se confirma sin aceptar las recomendaciones */
{const k0=crearReserva;crearReserva=async function(){
  if(S.sel&&!ok(S.sel)){showErr(['Debes leer y aceptar las recomendaciones de uso del CRAI antes de confirmar la reserva.']);marcar();abrir({...S.sel},document.getElementById('rgo'));return}
  return k0.apply(this,arguments)}}
{const p0=putItem;putItem=function(uid,code,item){if(item&&ok(item)&&!item.recomendaciones)item={...item,recomendaciones:{aceptadas:true,fecha:acepto.t,version:VERSION}};return p0(uid,code,item)}}
{const c0=confirmacion;confirmacion=function(it){const v=ok(it);const x=c0.apply(this,arguments);acepto=null;
  const kv=document.querySelector('#drawer .kv');if(kv&&v)kv.insertAdjacentHTML('beforeend','<dt>Recomendaciones</dt><dd>Aceptadas</dd>');return x}}
window.CRAI_RECOMENDACIONES={abrir,aceptadas:()=>acepto};
})();
