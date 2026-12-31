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
