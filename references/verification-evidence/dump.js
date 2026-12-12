const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.route(/googleapis|gstatic|cdnjs/,r=>r.abort());
await p.goto('file://'+process.cwd()+'/paquete/CRAI-Reserva-UAO/plataforma/index.html#inicio');await p.waitForTimeout(4500);
const d=await p.evaluate(()=>{const pick=(o,ks)=>Object.fromEntries(ks.filter(k=>k in o).map(k=>[k,o[k]]));
 return{TABS:TABS.map(t=>[t[0],t[1],t[2].join('|'),t[3]||'']),ROLN,cfg:S.cfg,
 grupos:S.col.grupos,ubicaciones:S.col.ubicaciones,caracteristicas:S.col.caracteristicas,tiposUsuario:S.col.tiposUsuario,
 categorias:S.col.categorias,
 recursosPorCat:Object.entries(S.col.recursos.reduce((a,r)=>{a[r.categoriaId]=(a[r.categoriaId]||0)+(r.activo!==false?1:0);return a},{})),
 recursoEjemplo:S.col.recursos.find(r=>r.categoriaId==='c-puesto-pc'),recursoSala:S.col.recursos.find(r=>r.categoriaId==='c-sala-grupal'),
 nRecursos:S.col.recursos.length,nActivos:S.col.recursos.filter(r=>r.activo!==false).length,
 encuestas:(S.col.encuestas||[]).map(e=>pick(e,['id','titulo','tipo','estado','activa','identificacion','servicioIds','versionPreguntas','asistente'])).concat(Object.keys(S.col).filter(k=>!['grupos','categorias','ubicaciones','caracteristicas','recursos','tiposUsuario','roles','bloqueos'].includes(k)).map(k=>'COL:'+k)),
 servCategorias:(S.col.servCategorias||[]).map(c=>pick(c,['id','nombre','activo','orden'])),
 servicios:(S.col.servicios||[]).map(s=>pick(s,['id','nombre','categoriaId','activo'])),
 xcfg:typeof xcfg==='function'?xcfg():null,
 programasCol:(S.col.programas||[]).length}});
fs.writeFileSync('ctx/runtime-dump.json',JSON.stringify(d,null,1));console.log(Object.keys(d).join(','),d.TABS.length);await b.close()})();
