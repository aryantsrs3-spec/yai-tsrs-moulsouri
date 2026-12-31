(function(root){
 const STOP=new Set('a an the to of in on for by from with and or but at is are was were will would could should can has have had be been being new latest news update updates live report reports reportedly says said say amid over after before during as it its how why what who when where this that these those more most less than into about out up down not no all some may might their his her our your they them we you he she us world today yesterday tomorrow year years day days first last one two three people video watch read breaking exclusive analysis opinion explained'.split(' '));
 const norm=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/['’]s\b/g,'').replace(/[^\p{L}\p{N}\s]/gu,' ').trim().replace(/\s+/g,' ');
 const stem=t=>t.length>5&&t.endsWith('ies')?t.slice(0,-3)+'y':t.length>6&&t.endsWith('ing')?t.slice(0,-3):t.length>5&&t.endsWith('ed')?t.slice(0,-2):t.length>4&&t.endsWith('s')&&!t.endsWith('ss')?t.slice(0,-1):t;
 function tokens(s){return [...new Set(norm(s).split(' ').filter(x=>x.length>2&&!STOP.has(x)&&!/^\d{1,2}$/.test(x)).map(stem))]}
 function tokenScore(A,B,weight=()=>1){if(!A.length||!B.length)return 0;let bSet=new Set(B),intersect=A.filter(t=>bSet.has(t));if(intersect.length<2)return 0;let i=intersect.reduce((s,t)=>s+weight(t),0),wa=A.reduce((s,t)=>s+weight(t),0),wb=B.reduce((s,t)=>s+weight(t),0);let score=.6*2*i/(wa+wb)+.4*i/Math.min(wa,wb);return intersect.length===2&&Math.min(A.length,B.length)>5?Math.min(.39,score):score}
 function similarity(a,b,weight=()=>1){return tokenScore(tokens(a),tokens(b),weight)}
 function sourceKey(a){return String(a.domain||a.publisher||'unknown').replace(/^www\./,'').replace(/^bbc\.co\.uk$/,'bbc.com').replace(/^abcnews\.go\.com$/,'abcnews.com').toLowerCase()}
 function directLink(a){try{return !/(^|\.)(news\.google\.com|bing\.com)$/.test(new URL(a.url).hostname)}catch{return false}}
 function quality(a){return (directLink(a)?5:0)+(a.image?3:0)+(a.summary?3:0)+(a.snapshot?0:8)+(a.cached?0:1)}
 function uniqueArticles(articles){const byUrl=new Map(),byKey=new Map(),out=[];for(let a of articles){if(!a.title||!a.url)continue;let k=sourceKey(a)+'|'+norm(a.title),url=a.url.replace(/[#?]utm_[^ ]+$/,'');let i=byUrl.get(url)??byKey.get(k);if(i!==undefined){let old=out[i],best=quality(a)>quality(old)?a:old,other=best===a?old:a;out[i]={...best,image:best.image||other.image||'',summary:best.summary||other.summary||'',origin:best.origin||other.origin||''};byUrl.set(url,i);byKey.set(k,i);continue}byUrl.set(url,out.length);byKey.set(k,out.length);out.push(a)}return out}
 function side(a){return /Left/.test(a.bias)?'Left':/Right/.test(a.bias)?'Right':a.bias==='Center'?'Center':'Unrated'}
 function coverage(articles){let unique=new Map();for(let a of articles){let k=sourceKey(a),prev=unique.get(k);if(!prev||prev.bias==='Unrated'&&a.bias!=='Unrated')unique.set(k,a)}const count={Left:0,Center:0,Right:0,Unrated:0};for(let a of unique.values())count[side(a)]++;return {count,total:unique.size,rated:unique.size-count.Unrated,origins:new Set([...unique.values()].map(a=>a.origin||sourceKey(a))).size}}
 // Extractive brief: no fabricated viewpoint or paraphrase from missing full text.
 function perspective(articles){
  let sides=['Left','Center','Right','Unrated'],rows=Object.fromEntries(sides.map(n=>[n,[]])),all=new Map();
  for(let a of articles){let n=side(a),k=sourceKey(a);let current=rows[n].find(x=>sourceKey(x)===k);if(!current)rows[n].push(a);else if(quality(a)>quality(current))rows[n][rows[n].indexOf(current)]=a;}
  let words=new Map();for(let n of sides){let counts=new Map();for(let a of rows[n]){for(let w of norm(a.title).split(' ')){if(!w||w.length<3||STOP.has(w)||/^\d+$/.test(w))continue;let t=stem(w);if(!words.has(t))words.set(t,w)}for(let t of tokens(a.title))counts.set(t,(counts.get(t)||0)+1)}all.set(n,counts)}
  let shared=[...new Set(sides.flatMap(n=>[...all.get(n).keys()]))].map(t=>({t,n:sides.filter(n=>all.get(n).has(t)).length,total:sides.reduce((x,n)=>x+(all.get(n).get(t)||0),0)})).filter(x=>x.n>=2).sort((a,b)=>b.n-a.n||b.total-a.total).slice(0,5).map(x=>words.get(x.t)||x.t);
  return {shared,lanes:sides.map(n=>{
   let a=rows[n],counts=all.get(n);let terms=[...counts].filter(([t])=>!sides.filter(s=>s!==n).some(s=>all.get(s).has(t))).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([t])=>words.get(t)||t);
   let chosen=[...a].sort((x,y)=>Number(!!y.summary)-Number(!!x.summary)||(y.date||'').localeCompare(x.date||'')).slice(0,2).map(x=>({publisher:x.publisher||x.domain,title:x.title,excerpt:x.summary||'',url:x.url,bias:x.bias||'Unrated'}));
   return {side:n,publishers:a.length,terms,examples:chosen};
  })}
 }
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
 function group(all){
  let articles=uniqueArticles(all).sort((a,b)=>(b.date||'').localeCompare(a.date||'')),df=new Map(),tokenMap=new Map(),clusters=[],manual=new Map(),index=new Map();
  for(let a of articles){let t=tokens(a.title);tokenMap.set(a,t);for(let w of t)df.set(w,(df.get(w)||0)+1)}
  let weight=t=>1+Math.log(1+articles.length/(1+(df.get(t)||0)));
  function add(c,a){c.articles.push(a);if(c.articles.length<=4)for(let t of tokenMap.get(a)||[]){if(!index.has(t))index.set(t,new Set());index.get(t).add(c)}}
  for(let a of articles){if(a.cluster){let c=manual.get(a.cluster);if(!c){c={id:'s-'+a.cluster,title:a.clusterTitle||a.title,articles:[],manual:true};manual.set(a.cluster,c);clusters.push(c)}add(c,a);continue}
   let best=null,max=0,ts=tokenMap.get(a),candidates=new Map();
   for(let t of ts)for(let c of index.get(t)||[])candidates.set(c,(candidates.get(c)||0)+1);
   for(let [c,hits] of candidates){if(hits<2)continue;let sample=c.articles[0],delta=Math.abs(Date.parse(a.date)-Date.parse(sample.date));if(Number.isFinite(delta)&&delta>5*86400000)continue;
    let score=Math.max(...c.articles.slice(0,4).map(x=>tokenScore(ts,tokenMap.get(x),weight)));if(score>max&&score>=.46){max=score;best=c}}
   if(best)add(best,a);else{let c={id:'g-'+hash(norm(a.title)),title:a.title,articles:[]};clusters.push(c);add(c,a)}
  }
  for(let c of clusters){let rated=c.articles.filter(a=>a.bias==='Center'),best=rated[0]||c.articles.find(a=>a.summary)||c.articles[0];if(!c.manual)c.title=best.title;c.coverage=coverage(c.articles);c.date=c.articles.map(a=>a.date||'').sort().reverse()[0];c.category=c.articles[0]?.category||'World';let imageArticle=c.articles.find(a=>a.image&&!a.snapshot)||c.articles.find(a=>a.image);c.image=imageArticle?.image||'';c.imageSource=imageArticle?.publisher||'';c.snapshot=c.articles.every(a=>a.snapshot);c.search=tokens(c.title).slice(0,8).join(' ')}
  return clusters.sort((a,b)=>Number(a.snapshot)-Number(b.snapshot)||b.coverage.total-a.coverage.total||String(b.date).localeCompare(a.date));
 }
 const api={norm,tokens,similarity,coverage,perspective,group,side,sourceKey,uniqueArticles,hash,directLink};if(typeof module==='object'&&module.exports)module.exports=api;else root.CLUSTER=api;
})(typeof globalThis!=='undefined'?globalThis:this);
