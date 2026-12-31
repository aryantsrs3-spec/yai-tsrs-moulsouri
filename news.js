'use strict';
const C=require('./catalog.js');
const cache=new Map(), inflight=new Map();
const domainMap=new Map(C.publishers.map(p=>[p.domain,p]));
const MAX_CACHE=900;
const urlSafe=v=>{try{const u=new URL(String(v||''));return /^https?:$/.test(u.protocol)?u.href:''}catch{return ''}};
function hostname(v){try{return new URL(v).hostname.replace(/^www\./,'').toLowerCase()}catch{return ''}}
function matchPublisher(domain,name=''){
 domain=String(domain||'').replace(/^www\./,'').toLowerCase();
 if(domain==='abcnews.go.com')domain='abcnews.com';
 let p=domainMap.get(domain);
 if(!p&&domain){let matches=C.publishers.filter(x=>domain.endsWith('.'+x.domain)||x.domain.endsWith('.'+domain)).sort((a,b)=>b.domain.length-a.domain.length);p=matches[0]}
 if(!p&&name){const normalized=name.toLowerCase().replace(/[^a-z0-9]/g,'');p=C.publishers.find(x=>x.name.toLowerCase().replace(/[^a-z0-9]/g,'')===normalized)}
 return p
}
function decode(s){return String(s??'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&(amp|lt|gt|quot|apos|nbsp|#39|#8217|#8216|#8220|#8221);/g,(_,k)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ','#39':"'",'#8217':'’','#8216':'‘','#8220':'“','#8221':'”'})[k]).replace(/&#(\d+);/g,(_,n)=>{let c=+n;return c>0&&c<=0x10ffff?String.fromCodePoint(c):''}).replace(/&#x([\da-f]+);/gi,(_,n)=>{let c=parseInt(n,16);return c>0&&c<=0x10ffff?String.fromCodePoint(c):''})}
function text(s){return decode(decode(s)).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()}
function tag(s,k){return s.match(new RegExp('<'+k+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+k+'>','i'))?.[1]||''}
function attr(s,k){return decode(s.match(new RegExp('(?:^|\\s)'+k+'\\s*=\\s*["\']([^"\']+)["\']','i'))?.[1]||'')}
function time(value){let d=new Date(value);return Number.isNaN(d.getTime())?'':d.toISOString()}
function gdDate(s){const m=String(s).match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z/);return m?m[1]+'-'+m[2]+'-'+m[3]+'T'+m[4]+':'+m[5]+':'+m[6]+'Z':s}
function article(v){
 let domain=String(v.domain||hostname(v.url)).replace(/^www\./,'');
 const p=matchPublisher(domain,v.publisher);
 let title=text(v.title),publisher=p?.name||text(v.publisher)||domain||'Unknown source';
 if(title.endsWith(' - '+publisher))title=title.slice(0,-publisher.length-3);
 const summary=text(v.summary||'').slice(0,420);
 const byline=text(v.byline||'');
 let origin=String(v.origin||'');
 if(!origin&&(/\bReuters\b/i.test(byline)||domain==='reuters.com'))origin='Reuters';
 else if(!origin&&(/Associated Press|\(AP\)/i.test(byline)||domain==='apnews.com'))origin='Associated Press';
 const raw=urlSafe(v.url);let url=raw;
 try{const u=new URL(raw);if(!u.hostname.includes('news.google.com')&&!u.hostname.includes('bing.com')){['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid'].forEach(k=>u.searchParams.delete(k));u.hash='';url=u.href}}catch{}
 // Bias is a publisher-level rating of written news, not of opinion columns or individual articles.
 let opinion=/\/opinion\/|\/editorials?\/|\/commentisfree\/|opinion:|editorial:/i.test(raw+' '+title);
 return {title,url,publisher,domain:p?.domain||domain,origin,category:v.category||'World',region:p?.region||v.region||'GLOBAL',date:time(v.date),summary,image:urlSafe(v.image),connector:v.connector||'RSS',bias:opinion?'Unrated':p?.bias||'Unrated',biasUrl:opinion?'':p?.biasUrl||'',snapshot:false};
}
function parseRSS(xml,desc){
 if(!/<(?:rss|feed|rdf:RDF|channel|item|entry)\b/i.test(xml))throw new Error('Not an RSS/Atom feed');
 const records=[...xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)].slice(0,32);
 return records.map(m=>{
  const s=m[2],sourceTag=s.match(/<source(?:\s[^>]*)?>[\s\S]*?<\/source>/i)?.[0]||'',sourceUrl=attr(sourceTag,'url');
  const links=[...s.matchAll(/<link\b[^>]*\/?\s*>/gi)].map(x=>x[0]);
  const alt=links.find(t=>/rel=["']alternate/i.test(t)&&attr(t,'href'))||links.find(t=>attr(t,'href'));
  let url=text(tag(s,'link'))||attr(alt||'','href')||text(tag(s,'guid'));
  let title=text(tag(s,'title'));
  let publisher=text(tag(s,'source')||tag(s,'news:source'))||desc.publisher||'';
  let domain=hostname(sourceUrl)||desc.domain||hostname(url);
  if(desc.connector==='Google News RSS'||desc.connector==='Bing News RSS'){
   if(desc.connector==='Bing News RSS'){
    try{const given=new URL(url).searchParams.get('url');if(given&&urlSafe(given))url=given}catch{}
    domain=hostname(sourceUrl)||hostname(url);
   }
   if(publisher&&title.toLowerCase().endsWith((' - '+publisher).toLowerCase()))title=title.slice(0,-publisher.length-3)
   if(!publisher){let parts=title.split(' - ');if(parts.length>1&&desc.connector==='Google News RSS'){publisher=parts.pop();title=parts.join(' - ')}}
  }
  // Prefer declared image media, never audio/video enclosures. Use an image in
  // the feed's own excerpt as a fallback; do not scrape arbitrary article URLs.
  const imgTags=[...s.matchAll(/<(?:media:thumbnail|media:content|enclosure|media:image|itunes:image|news:image)\b[^>]*>/gi)].map(x=>x[0]);
  let image='';
  for(const m of imgTags){const u=attr(m,'url')||attr(m,'href');const type=attr(m,'type');const medium=attr(m,'medium');if(!u||/^(audio|video)\//i.test(type)||/^(audio|video)$/i.test(medium)||/\.(?:mp3|mp4|m4a|ogg|webm|wav)(?:[?#]|$)/i.test(u))continue;image=u;break}
  if(!image){const descHTML=decode(tag(s,'description')||tag(s,'summary')||tag(s,'content:encoded'));const img=descHTML.match(/<img\b[^>]*>/i)?.[0]||'';image=attr(img,'data-src')||attr(img,'src')||text(tag(s,'image'))||text(tag(s,'Image'))}
  if(image)try{image=urlSafe(new URL(image,url).href)}catch{image=''}
  const byline=text(tag(s,'dc:creator')||tag(s,'author')||tag(s,'creator'));
  let summary=desc.connector==='Google News RSS'?'':tag(s,'description')||tag(s,'summary');
  return article({title,url,publisher,domain,date:text(tag(s,'pubDate')||tag(s,'published')||tag(s,'updated')||tag(s,'dc:date')),summary,image,byline,category:desc.category,region:desc.region,connector:desc.connector||'Direct RSS'})
 }).filter(a=>a.title&&a.url)
}
const enc=encodeURIComponent;
const locales={GLOBAL:['en-US','US','US:en'],US:['en-US','US','US:en'],UK:['en-GB','GB','GB:en'],IN:['en-IN','IN','IN:en'],SG:['en-SG','SG','SG:en'],EU:['en-GB','GB','GB:en'],CA:['en-CA','CA','CA:en'],AU:['en-AU','AU','AU:en'],ASIA:['en-SG','SG','SG:en'],ME:['en-GB','GB','GB:en'],AFRICA:['en-ZA','ZA','ZA:en'],LATAM:['en-US','US','US:en'],TECH:['en-US','US','US:en'],SCIENCE:['en-US','US','US:en'],SPORT:['en-US','US','US:en']};
const google=(q='',region='GLOBAL')=>{const l=locales[region]||locales.GLOBAL;return 'https://news.google.com/rss'+(q?'/search?q='+enc(q)+'&':'?')+'hl='+l[0]+'&gl='+l[1]+'&ceid='+l[2]};
const G=(id,q,region,category='World')=>({id,name:id,url:google(q,region),type:'rss',connector:'Google News RSS',region,category});
const Bing=(q,region,category)=>({id:'bing',name:'Bing News RSS',url:'https://www.bing.com/news/search?q='+enc(q||'world news')+'&format=rss&setlang=en',type:'rss',connector:'Bing News RSS',region,category});
const gd=(q,region,category)=>({id:'gdelt',name:'GDELT DOC',url:'https://api.gdeltproject.org/api/v2/doc/doc?query='+enc((q?q.replace(/[^\p{L}\p{N}\s-]/gu,' ').trim().split(/\s+/).slice(0,8).join(' '):'(world OR politics OR economy OR science)')+' sourcelang:english')+'&mode=artlist&maxrecords=70&format=json&timespan=7d&sort=datedesc',type:'gdelt',connector:'GDELT DOC',region,category});
let lastGdelt=0;
async function fetchTask(task){
 const existing=cache.get(task.url);if(existing&&existing.until>Date.now())return {...existing.result,state:'cached'};
 if(inflight.has(task.url))return inflight.get(task.url);
 const work=(async()=>{
  if(task.type==='gdelt'&&Date.now()-lastGdelt<5500)return {id:task.id,name:task.name,connector:task.connector,state:'throttled',count:0,articles:[]};
  if(task.type==='gdelt')lastGdelt=Date.now();
  try{
   let res=await fetch(task.url,{headers:{'User-Agent':'ParallaxNewsPrototype/1.0 (RSS reader)','Accept':task.type==='rss'?'application/rss+xml, application/atom+xml, application/xml, text/xml, */*':'application/json'},signal:AbortSignal.timeout(8500),redirect:'follow'});
   if(!res.ok)throw new Error('HTTP '+res.status);
   if(Number(res.headers.get('content-length'))>4_000_000)throw new Error('Feed too large');
   let out=[];
   if(task.type==='rss'){let xml=await res.text();if(xml.length>4_000_000)throw new Error('Feed too large');out=parseRSS(xml,task)}
   else {
    const j=await res.json();
    if(task.type==='gdelt')out=(j.articles||[]).map(a=>article({title:a.title,url:a.url,domain:a.domain,date:gdDate(a.seendate),image:a.socialimage,connector:task.connector,category:task.category}));
    if(task.type==='hn')out=(j.hits||[]).map(a=>article({title:a.title,url:a.url||'https://news.ycombinator.com/item?id='+a.objectID,publisher:hostname(a.url)||'Hacker News',date:a.created_at,connector:'Hacker News Algolia',category:'Technology'}));
    if(task.type==='space')out=(j.results||[]).map(a=>article({title:a.title,url:a.url,publisher:a.news_site,date:a.published_at,summary:a.summary,image:a.image_url,connector:task.connector,category:'Science'}));
   }
   out=out.filter(a=>a.title&&a.url);
   let result={id:task.id,name:task.name,connector:task.connector,state:'live',count:out.length,articles:out};
   if(cache.size>MAX_CACHE){for(let k of cache.keys()){cache.delete(k);if(cache.size<MAX_CACHE-150)break}}
   cache.set(task.url,{until:Date.now()+150000,result});return result
  }catch(e){return {id:task.id,name:task.name,connector:task.connector,state:'error',message:/HTTP \d+/.test(e.message)?e.message:e.name==='TimeoutError'?'Timed out':'Unavailable / invalid response',count:0,articles:[]}}
 })();
 inflight.set(task.url,work);try{return await work}finally{inflight.delete(task.url)}
}
function directTask(f){const p=matchPublisher(f.domain);return {id:f.id,name:(p?.name||f.domain)+' · '+f.category,url:f.url,domain:f.domain,publisher:p?.name,type:'rss',connector:'Direct RSS',region:f.region,category:f.category}}
function buildTasks({q='',region='GLOBAL',category='All',page=0,mode='front',publisher=''}) {
 q=q.trim().slice(0,160);region=locales[region]?region:'GLOBAL';page=Math.max(0,Math.min(60,Number(page)||0));
 let categoryQuery=category==='All'?'':category==='Climate'?'climate change':category.toLowerCase();
 if(publisher){let p=domainMap.get(publisher);if(!p)return [];let t=[G('Publisher search · '+p.name,(q?q+' ':'')+'site:'+p.domain,region,category==='All'?'World':category)];if(!q)t.push(...C.feeds.filter(f=>f.domain===p.domain).slice(0,10).map(directTask));return t}
 let target=q||categoryQuery;
 let available=C.feeds.filter(f=>(category==='All'||f.category===category)&&(region==='GLOBAL'||f.region===region||f.region==='GLOBAL'));
 // Interleave distinct outlets rather than hitting all topics at one publisher.
 const groups=new Map();for(let f of available){if(!groups.has(f.domain))groups.set(f.domain,[]);groups.get(f.domain).push(f)}
 let ordered=[];while([...groups.values()].some(g=>g.length)){for(let g of groups.values())if(g.length)ordered.push(g.shift())}
 if(mode==='search'||q){
  let all=C.publishers.filter(p=>region==='GLOBAL'||p.region===region||p.region==='GLOBAL');
  const left=all.filter(p=>/Left/.test(p.bias)),center=all.filter(p=>p.bias==='Center'),right=all.filter(p=>/Right/.test(p.bias));
  const batch=(a,n)=>a.slice(0,n).map(p=>'site:'+p.domain).join(' OR ');
  if(page===0)return [G('Google News · global',target,region,category==='All'?'World':category),Bing(target,region,category),gd(target,region,category),
  ...[['Left outlets',left],['Center outlets',center],['Right outlets',right]].filter(x=>x[1].length).map(([name,p])=>G(name,target+' ('+batch(p,8)+')',region,category==='All'?'World':category)),
  {id:'hn',name:'Hacker News search',url:'https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=30&query='+enc(target),type:'hn',connector:'Hacker News Algolia'},
  {id:'space',name:'Spaceflight search',url:'https://api.spaceflightnewsapi.net/v4/articles/?limit=20&search='+enc(target),type:'space',connector:'Spaceflight News API'}];
  // Every catalog outlet can be searched in grouped requests, 5 groups per page.
  let slice=all.slice((page-1)*40,page*40),chunks=[];for(let i=0;i<slice.length;i+=8)chunks.push(slice.slice(i,i+8));
  return chunks.map((chunk,i)=>G('Publisher batch '+page+'-'+(i+1),target+' ('+batch(chunk,8)+')',region,category==='All'?'World':category))
 }
 let start=page===0?0:12+(page-1)*18;
 let direct=ordered.slice(start,start+18).map(directTask);
 if(page===0){let initial=[G('Google News · '+region,target,region,category==='All'?'World':category),Bing(target,region,category),gd(target,region,category)];
 if(region==='GLOBAL')initial.push(G('Google News · India',target,'IN',category==='All'?'World':category),G('Google News · UK',target,'UK',category==='All'?'World':category),G('Google News · Singapore',target,'SG',category==='All'?'World':category));
 if(category==='All'||category==='Technology')initial.push({id:'hn',name:'Hacker News front page',url:'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=30',type:'hn',connector:'Hacker News Algolia'});
 if(category==='All'||category==='Science')initial.push({id:'space',name:'Spaceflight News',url:'https://api.spaceflightnewsapi.net/v4/articles/?limit=24',type:'space',connector:'Spaceflight News API'});
 return [...initial,...direct.slice(0,12)]}
 return direct
}
async function runBatch(params){
 let tasks=buildTasks(params), results=[];
 // Bounded concurrency; all requests are settled independently.
 for(let i=0;i<tasks.length;i+=10)results.push(...await Promise.all(tasks.slice(i,i+10).map(fetchTask)));
 let articles=results.flatMap(r=>r.articles);
 return {articles,statuses:results.map(({articles,...rest})=>rest),page:params.page||0,hasMore:tasks.length>0&&!params.publisher,loadedAt:new Date().toISOString(),directoryCount:C.publishers.length,feedCount:C.feeds.length}
}
module.exports={runBatch,buildTasks,parseRSS,article,matchPublisher,decode,text,google};
