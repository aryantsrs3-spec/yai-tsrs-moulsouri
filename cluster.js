(function(root){
 const STOP=new Set('a an the to of in on for by from with and or but at is are was were will would could should can has have had be been being new latest news update updates live report reports reportedly says said say amid over after before during as it its how why what who when where this that these those more most less than into about out up down not no all some may might their his her our your they them we you he she us world today yesterday tomorrow year years day days first last one two three people video watch read breaking exclusive analysis opinion explained'.split(' '));
 const norm=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/['’]s\b/g,'').replace(/[^\p{L}\p{N}\s]/gu,' ').trim().replace(/\s+/g,' ');
 function stem(t){if(t.length>5&&t.endsWith('ies'))return t.slice(0,-3)+'y'; if(t.length>6&&t.endsWith('ing'))return t.slice(0,-3);if(t.length>5&&t.endsWith('ed'))return t.slice(0,-2);if(t.length>4&&t.endsWith('s')&&!t.endsWith('ss'))return t.slice(0,-1);return t}
 function tokens(s){return [...new Set(norm(s).split(' ').filter(x=>x.length>2&&!STOP.has(x)&&!/^\d{1,2}$/.test(x)).map(stem))]}
 function idf(articles){let df=new Map();for(let a of articles)for(let t of tokens(a.title))df.set(t,(df.get(t)||0)+1);return t=>1+Math.log(1+articles.length/(1+(df.get(t)||0)))}
 function similarity(a,b,weight=()=>1){
  let A=tokens(a),B=tokens(b);if(!A.length||!B.length)return 0;
  let intersect=A.filter(t=>B.includes(t));if(intersect.length<2)return 0;
  let i=intersect.reduce((s,t)=>s+weight(t),0),wa=A.reduce((s,t)=>s+weight(t),0),wb=B.reduce((s,t)=>s+weight(t),0);
  let containment=i/Math.min(wa,wb),dice=2*i/(wa+wb);
  if(intersect.length===2&&Math.min(A.length,B.length)>5)return Math.min(.39,.6*dice+.4*containment);
  return .6*dice+.4*containment
 }
 function sourceKey(a){return String(a.domain||a.publisher||'unknown').replace(/^www\./,'').replace(/^bbc\.co\.uk$/,'bbc.com').toLowerCase()}
 function uniqueArticles(articles){const byUrl=new Map(),keys=new Set(),out=[];for(let a of articles){if(!a.title||!a.url)continue;let k=sourceKey(a)+'|'+norm(a.title);let url=a.url.replace(/[#?]utm_[^ ]+$/,'');if(byUrl.has(url)||keys.has(k))continue;byUrl.set(url,true);keys.add(k);out.push(a)}return out}
 function side(a){return /Left/.test(a.bias)?'Left':/Right/.test(a.bias)?'Right':a.bias==='Center'?'Center':'Unrated'}
 function coverage(articles){let unique=new Map();for(let a of articles){let k=sourceKey(a),prev=unique.get(k);if(!prev||prev.bias==='Unrated'&&a.bias!=='Unrated')unique.set(k,a)}const count={Left:0,Center:0,Right:0,Unrated:0};for(let a of unique.values())count[side(a)]++;return {count,total:unique.size,rated:unique.size-count.Unrated,origins:new Set([...unique.values()].map(a=>a.origin||sourceKey(a))).size}}
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
 function group(all){
  let articles=uniqueArticles(all).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  let weight=idf(articles),clusters=[],manual=new Map();
  for(let a of articles){if(a.cluster){let c=manual.get(a.cluster);if(!c){c={id:'s-'+a.cluster,title:a.clusterTitle||a.title,articles:[],manual:true};manual.set(a.cluster,c);clusters.push(c)}c.articles.push(a);continue}
    let best=null,max=0;
    for(let c of clusters){let sample=c.articles[0];if(!sample)continue;let delta=Math.abs(Date.parse(a.date)-Date.parse(sample.date));if(Number.isFinite(delta)&&delta>5*86400000)continue;
      let rep=c.articles.slice(0,4);let score=Math.max(...rep.map(x=>similarity(a.title,x.title,weight)));
      if(score>max&&score>=.46){max=score;best=c}}
    if(best)best.articles.push(a);else clusters.push({id:'g-'+hash(norm(a.title)),title:a.title,articles:[a]})
  }
  for(let c of clusters){let rated=c.articles.filter(a=>a.bias==='Center'),best=rated[0]||c.articles.find(a=>a.summary)||c.articles[0];if(!c.manual)c.title=best.title;c.coverage=coverage(c.articles);c.date=c.articles.map(a=>a.date||'').sort().reverse()[0];c.category=c.articles[0]?.category||'World';c.image=c.articles.find(a=>a.image)?.image||'';c.snapshot=c.articles.every(a=>a.snapshot);c.search=tokens(c.title).slice(0,8).join(' ');}
  return clusters.sort((a,b)=>{if(a.snapshot!==b.snapshot)return a.snapshot?1:-1;return b.coverage.total-a.coverage.total||String(b.date).localeCompare(a.date)});
 }
 const api={norm,tokens,similarity,coverage,group,side,sourceKey,uniqueArticles,hash};if(typeof module==='object'&&module.exports)module.exports=api;else root.CLUSTER=api;
})(typeof globalThis!=='undefined'?globalThis:this);
