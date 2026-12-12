const path=require("path"),fs=require("fs");
const {chromium,devices}=require(process.env.PW);
const B="http://127.0.0.1:8777"; const R=[];
const ok=(i,c,d)=>{R.push(c);console.log(`${c?"PASA ":"FALLA"} ${i.padEnd(32)} ${d}`)};
const CAL=B+"/calendario/index.html", RES=B+"/reserva/index.html";
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:900}});
const p=await ctx.newPage(); let errs=[];
p.on("pageerror",e=>errs.push(String(e).slice(0,110)));

// --- 1. control visible en paginas publicas del Calendario
for(const [nom,ruta] of [["servicio","#reservar-de-cero-a-codigo"],["persona","#p-maira-vallejo"],["solicitar","#solicitar"]]){
  await p.goto(CAL+ruta,{waitUntil:"domcontentloaded"}); await p.waitForTimeout(2600);
  const r=await p.evaluate(()=>{const b=document.querySelector(".fus-tema-pub");
    if(!b) return {hay:false};
    const q=b.getBoundingClientRect();
    return {hay:true,visible:q.width>0&&q.height>0,txt:b.textContent.trim(),lab:b.getAttribute("aria-label")};});
  ok("T-pub "+nom, r.hay&&r.visible, r.hay?`«${r.txt}» · ${r.lab}`:"no aparece");
}

// --- 2. cambia de verdad en una publica y persiste
await p.goto(CAL+"#reservar-de-cero-a-codigo",{waitUntil:"domcontentloaded"}); await p.waitForTimeout(2600);
const a1=await p.evaluate(()=>getComputedStyle(document.body).backgroundColor);
await p.click(".fus-tema-pub"); await p.waitForTimeout(900);
const d1=await p.evaluate(()=>({bg:getComputedStyle(document.body).backgroundColor,t:document.documentElement.dataset.theme,
  txt:(document.querySelector(".fus-tema-pub")||{}).textContent}));
ok("T-cambia en publica", a1!==d1.bg&&d1.t==="dark", `${a1} -> ${d1.bg} · rotulo ahora «${(d1.txt||"").trim()}»`);
await p.reload({waitUntil:"domcontentloaded"}); await p.waitForTimeout(2600);
ok("T-persiste", await p.evaluate(()=>document.documentElement.dataset.theme==="dark"), "tras recargar sigue en oscuro");
await p.screenshot({path:"./fus/t-publica-oscuro.png"});

// --- 3. la preferencia viaja a Reserva
await p.goto(RES+"#asesorias",{waitUntil:"domcontentloaded"}); await p.waitForTimeout(2800);
const r3=await p.evaluate(()=>({t:document.documentElement.dataset.theme,
  bg:getComputedStyle(document.body).backgroundColor,
  btn:!!document.querySelector(".fus-tema-nav"),
  fila1:(()=>{const q=document.querySelector(".qres"),n=document.querySelector("#nav");
    return q&&n?Math.abs(q.getBoundingClientRect().top-n.getBoundingClientRect().top)<20:false})()}));
ok("T-compartida Cal->Reserva", r3.t==="dark", `Reserva abre en ${r3.t||"(sistema)"} · fondo ${r3.bg}`);
ok("T-cabecera de Reserva intacta", !r3.btn && r3.fila1, r3.fila1?"«Reservar espacio» sigue en la primera fila":"SE PARTIO la cabecera");

// --- 4. la fusion se ve bien en oscuro (sin colores claros fijos)
const con=await p.evaluate(()=>{const c=document.querySelector(".fus-card");
  if(!c) return null; const s=getComputedStyle(c);
  const lum=x=>{const m=x.match(/\d+/g);return m?(+m[0]*.299+ +m[1]*.587+ +m[2]*.114):null};
  return {card:s.backgroundColor,lumCard:lum(s.backgroundColor),body:lum(getComputedStyle(document.body).backgroundColor)};});
ok("T-tarjetas en oscuro", con&&con.lumCard<90, con?`fondo tarjeta ${con.card} (luz ${Math.round(con.lumCard)}, body ${Math.round(con.body)})`:"sin tarjetas");
await p.screenshot({path:"./fus/t-reserva-oscuro.png"});

// --- 5. volver a claro desde Reserva y que viaje al Calendario
await p.goto(CAL+"#reservar-de-cero-a-codigo",{waitUntil:"domcontentloaded"}); await p.waitForTimeout(2600);
await p.click(".fus-tema-pub"); await p.waitForTimeout(800);
const r5=await p.evaluate(()=>document.documentElement.dataset.theme);
await p.goto(RES+"#asesorias",{waitUntil:"domcontentloaded"}); await p.waitForTimeout(2600);
const r5r=await p.evaluate(()=>document.documentElement.dataset.theme);
await p.goto(CAL+"#fus-correos",{waitUntil:"domcontentloaded"}); await p.waitForTimeout(2600);
const r5b=await p.evaluate(()=>document.documentElement.dataset.theme);
ok("T-vuelta a claro en ambas", r5==="light"&&r5r==="light"&&r5b==="light", `Calendario -> ${r5} · Reserva ${r5r} · Calendario ${r5b}`);

// --- 6. constancia en oscuro, con los tokens ya corregidos
await p.evaluate(()=>{const p2=JSON.parse(localStorage.getItem("crai-prefs")||"{}");p2.tema="dark";localStorage.setItem("crai-prefs",JSON.stringify(p2))});
await p.reload({waitUntil:"domcontentloaded"}); await p.waitForTimeout(2800);
const r6=await p.evaluate(()=>{const t=document.querySelector(".fus-tabla");
  const lum=x=>{const m=x.match(/\d+/g);return m?(+m[0]*.299+ +m[1]*.587+ +m[2]*.114):null};
  const pre=document.querySelector(".fus-correo");
  return {tema:document.documentElement.dataset.theme,hayTabla:!!t,
    bordeTd:t?getComputedStyle(t.querySelector("td")||t).borderBottomColor:null,
    bodyLum:lum(getComputedStyle(document.body).backgroundColor)};});
ok("T-constancia en oscuro", r6.tema==="dark"&&r6.bodyLum<90, `tema ${r6.tema} · body luz ${Math.round(r6.bodyLum)} · borde ${r6.bordeTd}`);
await p.screenshot({path:"./fus/t-constancia-oscuro.png"});
ok("T-sin errores", errs.length===0, errs.length?errs[0]:"ninguno en toda la sesión");

// --- 7. movil
const pm=await (await b.newContext({...devices["iPhone 13"]})).newPage();
const em=[]; pm.on("pageerror",e=>em.push(String(e).slice(0,90)));
await pm.goto(CAL+"#reservar-de-cero-a-codigo",{waitUntil:"domcontentloaded"}); await pm.waitForTimeout(2600);
const m=await pm.evaluate(()=>{const b=document.querySelector(".fus-tema-pub");const q=b&&b.getBoundingClientRect();
  return {hay:!!b,dentro:q?q.right<=window.innerWidth+1&&q.left>=0:false,
    ov:document.documentElement.scrollWidth-document.documentElement.clientWidth};});
ok("T-movil 390px", m.hay&&m.dentro&&m.ov<=0&&!em.length, `visible:${m.hay} dentro:${m.dentro} exceso:${m.ov}px errores:${em.length}`);
await pm.screenshot({path:"./fus/t-movil-tema.png"});

await b.close();
const n=R.filter(Boolean).length; console.log(`\n==== ${n} de ${R.length} pasan ====`);
process.exit(n===R.length?0:1);})();
