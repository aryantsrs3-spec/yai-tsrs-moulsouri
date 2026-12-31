const http=require('http'),fs=require('fs'),path=require('path'),cp=require('child_process');
const publicDir=__dirname;
// Read local configuration if present. Never serve or commit the file.
try{for(let line of fs.readFileSync(path.join(__dirname,'.env'),'utf8').split(/\r?\n/)){let m=line.match(/^([A-Z][A-Z0-9_]*)=(.*)$/);if(m&&process.env[m[1]]===undefined)process.env[m[1]]=m[2].trim().replace(/^(['"])(.*)\1$/,'$2')}}catch{}
const news=require('./news-api'),assistant=require('./assistant-api');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon'};
const server=http.createServer((req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost');if(u.pathname==='/api/news')return news(req,res);if(u.pathname==='/api/assistant')return assistant(req,res);
  let name=decodeURIComponent(u.pathname);if(name==='/')name='/index.html';const allowed=new Set(['/index.html','/OPEN_PARALLAX.html','/styles.css','/app.js','/catalog.js','/cluster.js','/snapshot.js']);const f=path.resolve(publicDir,'.'+name);if(!allowed.has(name)||!f.startsWith(publicDir+path.sep)){res.statusCode=403;return res.end('Forbidden')}
  if(!fs.existsSync(f)||!fs.statSync(f).isFile()){res.statusCode=404;return res.end('Not found')}
  res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Cache-Control','no-cache');fs.createReadStream(f).pipe(res)
 }catch(e){res.statusCode=500;res.end('Server error')}
});
const port=Number(process.env.PORT)||8787;
server.listen(port,'127.0.0.1',()=>{const url='http://127.0.0.1:'+port;console.log('\nPARALLAX NEWS\nOpen '+url+'\nKeep this window running. No API keys required.\n');if(process.argv.includes('--open')){try{let cmd=process.platform==='win32'?'start "" "'+url+'"':process.platform==='darwin'?'open "'+url+'"':'xdg-open "'+url+'"';cp.exec(cmd,()=>{})}catch{}}});
server.on('error',e=>{console.error('Could not start: '+e.message);process.exitCode=1});
