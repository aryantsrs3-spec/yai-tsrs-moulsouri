const {test}=require('node:test'),assert=require('node:assert/strict'),handler=require('./assistant-api');
test('Gemini endpoint selects low-cost Flash-Lite from actual list and never exposes a key in status',async()=>{
 const saved=process.env.GEMINI_API_KEY,original=global.fetch;process.env.GEMINI_API_KEY='test-secret-not-real';
 let calls=[];
 global.fetch=async (url,opts)=>{calls.push(String(url));assert.equal(opts.headers['x-goog-api-key'],'test-secret-not-real');return String(url).includes('pageSize=')?Response.json({models:[{name:'models/gemini-3.1-flash-lite',supportedGenerationMethods:['generateContent']},{name:'models/gemini-pro',supportedGenerationMethods:['generateContent']}]}):Response.json({candidates:[{content:{parts:[{text:'Evidence-based answer.'}]}}]})};
 let response=()=>({headers:{},setHeader(k,v){this.headers[k]=v},end(b){this.body=JSON.parse(b)}});
 try{let r=response();await handler({method:'GET',url:'/api/assistant',headers:{}},r);assert.equal(r.body.gemini,true);assert.ok(!JSON.stringify(r.body).includes('test-secret'));let a=response();await handler({method:'POST',url:'/api/assistant',headers:{},body:{provider:'gemini',messages:[{role:'user',content:'Compare supplied reports.'}]}},a);assert.equal(a.body.model,'gemini-3.1-flash-lite');assert.equal(a.body.answer,'Evidence-based answer.');assert.ok(calls.some(x=>x.includes('3.1-flash-lite:generateContent')))}finally{global.fetch=original;if(saved===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=saved}
});
