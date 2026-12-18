const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {consultar} = require('./motor');
const paginas = {'/':'conexion/index.html','/reglas.js':'maqueta/reglas.js'};
const limites = new Map();
function crearServidor(){
 return http.createServer(async (req,res)=>{
  const enviar=(estado,datos)=>{
   res.writeHead(estado,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
   res.end(JSON.stringify(datos));
  };
  if(req.method==='GET' && Object.hasOwn(paginas,req.url)){
    res.writeHead(200,{'Content-Type':req.url==='/'?'text/html; charset=utf-8':'text/javascript; charset=utf-8'});
    return res.end(fs.readFileSync(path.resolve(__dirname,'..',paginas[req.url])));
  }
  if(req.url!=='/consulta'||req.method!=='POST')return enviar(404,{mensaje:'Ruta no disponible'});
  if(!req.headers['content-type']?.startsWith('application/json'))return enviar(415,{mensaje:'Se requiere JSON'});
  const ahora=Date.now(),ip=req.socket.remoteAddress;
  for(const [k,v] of limites)if(ahora>=v.fin)limites.delete(k);
  if(!limites.has(ip))limites.set(ip,{n:0,fin:ahora+60000});
  if(++limites.get(ip).n>12)return enviar(429,{mensaje:'Espera un minuto para continuar.'});
  let cuerpo='';
  try{
    req.setEncoding('utf8');
    for await(const parte of req){
      cuerpo+=parte;
      if(cuerpo.length>4096)return enviar(413,{mensaje:'Mensaje demasiado largo.'});
    }
    const {estado,...datos}=await consultar(JSON.parse(cuerpo).pregunta,process.env.OPENROUTER_API_KEY);
    enviar(estado,datos);
  }catch{enviar(400,{mensaje:'Solicitud inválida.'});}
 });
}
if(require.main===module)crearServidor().listen(3000,'127.0.0.1',()=>console.log('LUMI en http://127.0.0.1:3000'));
module.exports={crearServidor};
