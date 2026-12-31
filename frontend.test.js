const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('frontend renders every view and actual comparison lanes in a DOM fixture',()=>{
 const elements=new Map();
 function elem(k){if(!elements.has(k))elements.set(k,{innerHTML:'',textContent:'',value:'',className:'',style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},scrollTop:0,scrollHeight:0});return elements.get(k)}
 const document={querySelector:elem,querySelectorAll:()=>[],documentElement:{dataset:{}},addEventListener(){},body:{}};
 const context={window:{scrollTo(){}},document,location:{protocol:'http:'},localStorage:{getItem(){return null},setItem(){}},navigator:{},console,setTimeout(){},clearTimeout(){},URL,URLSearchParams,AbortSignal,fetch:()=>new Promise(()=>{}),confirm:()=>false};
 context.globalThis=context;vm.createContext(context);
 vm.runInContext(fs.readFileSync('catalog.js','utf8'),context);context.window.CATALOG=context.CATALOG;
 vm.runInContext(fs.readFileSync('snapshot.js','utf8'),context);
 vm.runInContext(fs.readFileSync('cluster.js','utf8'),context);context.window.CLUSTER=context.CLUSTER;
 vm.runInContext(fs.readFileSync('app.js','utf8'),context);
 assert.match(elem('#workspace').innerHTML,/See the whole story/);
 vm.runInContext("openStory('s-chip-export',false)",context);
 assert.match(elem('#workspace').innerHTML,/Left \/ lean left/);assert.match(elem('#workspace').innerHTML,/Right \/ lean right/);assert.match(elem('#workspace').innerHTML,/CNN/);assert.match(elem('#workspace').innerHTML,/New York Post/);
 for(let [view,word] of [['gaps','Coverage gaps'],['sources','Source directory'],['saved','Reading list'],['settings','News connections'],['ai','AI desk'],['about','How Parallax works']]){vm.runInContext('state.view='+JSON.stringify(view)+';render()',context);assert.ok(elem('#workspace').innerHTML.includes(word),view)}
 vm.runInContext("state.view='sources';state.sourceQuery='Reuters';render()",context);assert.match(elem('#workspace').innerHTML,/Reuters/);
 vm.runInContext("toggleSave('s-chip-export');state.view='saved';render()",context);assert.match(elem('#workspace').innerHTML,/China AI chip restrictions/);
});
test('automatically schedules the next feed batch, then restarts a completed rotation',async()=>{
 const elements=new Map(),timers=[];
 function elem(k){if(!elements.has(k))elements.set(k,{innerHTML:'',textContent:'',value:'',className:'',style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){}});return elements.get(k)}
 let calls=0;const context={window:{scrollTo(){}},document:{querySelector:elem,querySelectorAll:()=>[],documentElement:{dataset:{}},addEventListener(){},body:{}},location:{protocol:'http:'},localStorage:{getItem(){return null},setItem(){}},navigator:{},console,setTimeout(fn,delay){timers.push({fn,delay});return timers.length},clearTimeout(){},URL,URLSearchParams,AbortSignal,fetch:async u=>({ok:true,json:async()=>String(u).includes('/api/assistant')?{gemini:false}:{articles:[{title:'A new test headline',url:'https://test.example/story',domain:'test.example',publisher:'Test',date:'2026-12-31T10:00:00Z',image:'https://test.example/photo.jpg'}],statuses:[{id:'t',name:'Test RSS',connector:'Direct RSS',state:'live',count:1}],hasMore:++calls<2,loadedAt:'2026-12-31T10:00:00Z'}}),confirm:()=>false};context.globalThis=context;vm.createContext(context);
 for(let file of ['catalog.js','snapshot.js','cluster.js','app.js']){vm.runInContext(fs.readFileSync(file,'utf8'),context);if(file==='catalog.js')context.window.CATALOG=context.CATALOG;if(file==='cluster.js')context.window.CLUSTER=context.CLUSTER}
 await new Promise(r=>setImmediate(r));assert.equal(vm.runInContext('state.page',context),1);assert.ok(timers.some(t=>t.delay===1800));assert.match(elem('#workspace').innerHTML,/test.example\/photo.jpg/);
 let next=timers.find(t=>t.delay===1800);next.fn();await new Promise(r=>setImmediate(r));assert.equal(vm.runInContext('state.page',context),2);assert.ok(timers.some(t=>t.delay===45000));timers.find(t=>t.delay===45000).fn();await new Promise(r=>setImmediate(r));assert.equal(vm.runInContext('state.page',context),1);
});
