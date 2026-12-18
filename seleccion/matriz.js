// Escala 1 a 5. Una nota alta significa mejor desempeño para este caso.
const criterios = ["calidad","costo","privacidad","latencia"];
const perfiles = [
  {nombre:"API comercial de frontera", calidad:5,costo:2,privacidad:3,latencia:4},
  {nombre:"Modelo abierto en servidor propio", calidad:3,costo:4,privacidad:5,latencia:3},
  {nombre:"Modelo abierto vía intermediario", calidad:4,costo:4,privacidad:3,latencia:3}
];
const pesos = {calidad:0.4,costo:0.2,privacidad:0.3,latencia:0.1};
function puntaje(opcion, p=pesos) {
  const suma = criterios.reduce((s,k)=>s+p[k],0);
  if (!Number.isFinite(suma) || Math.abs(suma-1)>1e-8 ||
      criterios.some(k=>p[k]<0 || !Number.isFinite(opcion[k]) || opcion[k]<1 || opcion[k]>5))
    throw Error("Revisa los pesos y calificaciones");
  return Math.round(100*criterios.reduce((s,k)=>s+opcion[k]*p[k],0))/100;
}
function ranking(opciones,p=pesos) {
  return [...opciones].sort((a,b)=>puntaje(b,p)-puntaje(a,p)).map(o=>o.nombre);
}
function elegir(opciones,p,minimo) {
  return ranking(opciones.filter(o=>o.privacidad>=minimo),p)[0] ?? null;
}
const modelos = [
 {nombre:"google/gemma-4-26b-a4b-it:free",calidad:4,costo:5,privacidad:3,latencia:3},
 {nombre:"openai/gpt-oss-120b",calidad:5,costo:2,privacidad:3,latencia:2},
 {nombre:"openai/gpt-oss-20b",calidad:4,costo:3,privacidad:3,latencia:4}
];
if(require.main===module){
 const assert=require("node:assert/strict");
 const antes=JSON.stringify(perfiles);
 const calidad={calidad:0.6,costo:0.1,privacidad:0.2,latencia:0.1};
 assert.equal(elegir(perfiles,pesos,3),perfiles[1].nombre);
 assert.equal(elegir(perfiles,calidad,3),perfiles[0].nombre);
 assert.equal(elegir(modelos,pesos,4),null);
 assert.equal(elegir(modelos,pesos,3),modelos[0].nombre);
 assert.equal(JSON.stringify(perfiles),antes);
 for (const grupo of [perfiles,modelos]) {
  console.table(grupo.map(o=>({...o,base:puntaje(o),prioridadCalidad:puntaje(o,calidad)})));
  console.log("Preferencia con privacidad mínima 3",elegir(grupo,pesos,3));
 }
}
module.exports={puntaje,ranking,elegir,modelos,perfiles,pesos};

