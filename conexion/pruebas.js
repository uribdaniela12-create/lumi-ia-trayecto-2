const assert = require('node:assert/strict');
const {consultar,modelo} = require('./motor');
const {crearServidor} = require('./servidor');
async function probar(){
 let consultas=0;
 const simular=async(url,opt)=>{
   consultas++;
   assert.equal(url,'https://openrouter.ai/api/v1/chat/completions');
   const body=JSON.parse(opt.body);
   assert.equal(body.model,modelo);
   assert.equal(body.messages.length,2);
   assert.ok(!body.messages[1].content.includes('@'));
   return Response.json({choices:[{message:{content:'HTML estructura contenido. https://example.org'}}]});
 };
 const caso=await consultar('¿Qué es HTML? demo@example.org','prueba',simular);
 assert.equal(caso.origen,'IA');
 assert.ok(!caso.mensaje.includes('example.org'));
 assert.equal((await consultar('¿Apruebo por mis notas de HTML?','prueba',simular)).humano,true);
 assert.equal((await consultar('¿Cuándo es mi clase de CSS?','prueba',simular)).humano,true);
 assert.equal(consultas,1);
 assert.equal((await consultar('HTML')).estado,503);
 assert.equal((await consultar('HTML','prueba',async()=>new Response(null,{status:429}))).estado,429);
 assert.equal((await consultar('CSS','prueba',async()=>Response.json({}))).estado,503);
 const server=crearServidor();
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 try{
   const base='http://127.0.0.1:'+server.address().port;
   assert.equal((await fetch(base)).status,200);
   assert.equal((await fetch(base+'/motor.js')).status,404);
   const usuarios=await Promise.all(['calificación','dinero'].map(pregunta=>fetch(base+'/consulta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pregunta})}).then(r=>r.json())));
   assert.ok(usuarios.every(u=>u.humano));
   console.log('OK · servidor local, dos solicitudes concurrentes y API simulada. Sin consumo de créditos.');
 }finally{server.close()}
}
probar().catch(e=>{console.error(e);process.exitCode=1});
