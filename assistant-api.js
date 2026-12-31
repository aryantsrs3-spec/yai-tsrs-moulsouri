// This endpoint is only useful when a local Ollama server is installed.
const HOST='http://127.0.0.1:11434';
module.exports=async function(req,res){
 res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');
 if(process.env.VERCEL){res.statusCode=503;return res.end(JSON.stringify({error:'Local Ollama is only available when running Parallax on your computer. Use the browser-local engine instead.'}))}
 try{
  if(req.method==='GET'){let response=await fetch(HOST+'/api/tags',{signal:AbortSignal.timeout(2000)});if(!response.ok)throw Error('Local service unavailable');const data=await response.json();return res.end(JSON.stringify({models:(data.models||[]).map(x=>x.name)}))}
  if(req.method!=='POST'){res.statusCode=405;return res.end(JSON.stringify({error:'Use GET or POST'}))}
  let raw='';for await(const c of req){raw+=c;if(raw.length>120000)throw Error('Request too large')}
  let b=JSON.parse(raw),model=String(b.model||'');if(!/^[\w.\-/:]{1,90}$/.test(model))throw Error('Choose an installed model');
  const r=await fetch(HOST+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,stream:false,messages:(b.messages||[]).slice(0,12).map(x=>({role:['system','user','assistant'].includes(x.role)?x.role:'user',content:String(x.content||'').slice(0,20000)})),options:{temperature:.25,num_predict:550}}),signal:AbortSignal.timeout(90000)});
  if(!r.ok)throw Error('Ollama returned HTTP '+r.status);const j=await r.json();if(!j.message?.content)throw Error('No response from local model');res.end(JSON.stringify({answer:j.message.content,model}))
 }catch(e){res.statusCode=503;res.end(JSON.stringify({error:e.message||'Local AI unavailable'}))}
}
