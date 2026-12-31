const {runBatch}=require('./news.js');
module.exports=async function(req,res){
 if(req.method!=="GET"){res.statusCode=405;return res.end('GET only')}
 const u=new URL(req.url,'http://localhost');
 const q=u.searchParams.get('q')||'',region=u.searchParams.get('region')||'GLOBAL',category=u.searchParams.get('category')||'All',mode=u.searchParams.get('mode')||'front',publisher=u.searchParams.get('publisher')||'',page=Number(u.searchParams.get('page')||'0')||0;
 try{const j=await runBatch({q,region,category,mode,publisher,page});res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(j))}catch(e){res.statusCode=502;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:'News request failed',detail:e.message}))}
}
