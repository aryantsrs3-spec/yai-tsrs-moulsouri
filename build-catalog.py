import json, pathlib
p=pathlib.Path(__file__).parent
rows=[dict(region=r,name=n,domain=d) for r,n,d in (x.strip().split('|') for x in (p/'publishers.txt').read_text().splitlines() if x.strip())]
bias={
'reuters.com':('Center','reuters'),
'apnews.com':('Lean Left','associated-press-media-bias'),
'bbc.com':('Center','bbc-news-media-bias'),'bbc.co.uk':('Center','bbc-news-media-bias'),
'cnn.com':('Lean Left','cnn-media-bias'),'foxnews.com':('Right','fox-news-media-bias'),
'nytimes.com':('Lean Left','new-york-times-news-media-bias'),'washingtonpost.com':('Lean Left','washington-post-media-bias'),
'wsj.com':('Center','wall-street-journal-media-bias'),'usatoday.com':('Lean Left','usa-today-media-bias'),
'theguardian.com':('Left','guardian-media-bias'),'nypost.com':('Right','new-york-post-news-media-bias'),
'dailywire.com':('Right','daily-wire'),'breitbart.com':('Right','breitbart'),
'nationalreview.com':('Lean Right','national-review-news-media-bias'),
'washingtonexaminer.com':('Lean Right','washington-examiner-media-bias'),
'reason.com':('Center','reason-media-bias'),'huffpost.com':('Left','huffpost-media-bias')
}
# Additional written-news ratings checked against the individual source pages.
bias.update({
 'axios.com':('Lean Left','axios-media-bias'), 'politico.com':('Lean Left','politico-media-bias'),
 'newsweek.com':('Center','newsweek-media-bias'), 'thehill.com':('Center','hill-media-bias'),
 'npr.org':('Lean Left','npr-media-bias'), 'nbcnews.com':('Lean Left','nbc-news-media-bias'),
 'thefederalist.com':('Right','federalist'), 'newsmax.com':('Lean Right','newsmax'),
 'bloomberg.com':('Center','bloomberg-media-bias'), 'foxbusiness.com':('Lean Right','fox-business-media-bias'),
 'abcnews.com':('Lean Left','abc-news-media-bias'), 'cbsnews.com':('Lean Left','cbs-news-online-media-bias'),
 'newsnationnow.com':('Center','newsnation-media-bias'), 'dailycaller.com':('Lean Right','daily-caller-media-bias'),
 'thedispatch.com':('Lean Right','dispatch-media-bias'), 'csmonitor.com':('Center','christian-science-monitor'),
 'cnbc.com':('Lean Left','cnbc'), 'forbes.com':('Center','forbes')
})

for row in rows:
 if row['domain'] in bias:
  label,slug=bias[row['domain']];row.update(bias=label,biasUrl='https://www.allsides.com/news-source/'+slug)
 else:row['bias']='Unrated'
feeds=[]
def add(domain,region,group,urls):
 for i,url in enumerate(urls):
  feeds.append(dict(id='rss-'+str(len(feeds)+1),domain=domain,region=region,category=group,url=url))
add('bbc.com','GLOBAL','World',['https://feeds.bbci.co.uk/news/rss.xml','https://feeds.bbci.co.uk/news/world/rss.xml','https://feeds.bbci.co.uk/news/world/europe/rss.xml','https://feeds.bbci.co.uk/news/world/asia/rss.xml','https://feeds.bbci.co.uk/news/world/africa/rss.xml','https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml','https://feeds.bbci.co.uk/news/world/middle_east/rss.xml','https://feeds.bbci.co.uk/news/world/latin_america/rss.xml','https://feeds.bbci.co.uk/news/uk/rss.xml','https://feeds.bbci.co.uk/news/politics/rss.xml'])
add('bbc.com','GLOBAL','Business',['https://feeds.bbci.co.uk/news/business/rss.xml'])
add('bbc.com','TECH','Technology',['https://feeds.bbci.co.uk/news/technology/rss.xml'])
add('bbc.com','SCIENCE','Science',['https://feeds.bbci.co.uk/news/science_and_environment/rss.xml','https://feeds.bbci.co.uk/news/health/rss.xml'])
for topic in ['world','international','uk-news','us-news','politics','australia-news','business','technology','science','environment','sport','culture','education','society','media','travel','money']:
 group={'business':'Business','technology':'Technology','science':'Science','environment':'Climate','sport':'Sports','culture':'Culture'}.get(topic,'World')
 add('theguardian.com','UK',group,['https://www.theguardian.com/'+topic+'/rss'])
for topic in ['HomePage','World','US','Politics','Business','Technology','Science','Climate','Health','Sports','Arts','Travel','Education','RealEstate','FashionandStyle','Books','Well']:
 group={'Business':'Business','Technology':'Technology','Science':'Science','Climate':'Climate','Health':'Science','Sports':'Sports','Arts':'Culture','Books':'Culture'}.get(topic,'World')
 add('nytimes.com','US',group,['https://rss.nytimes.com/services/xml/rss/nyt/'+topic+'.xml'])
for topic,num in [('World',1004),('World',1001),('World',1014),('World',1003),('Business',1006),('Technology',1019),('Science',1007),('Science',1128),('Culture',1008),('Culture',1039),('Sports',1055)]:
 add('npr.org','US',topic,['https://feeds.npr.org/'+str(num)+'/rss.xml'])
for topic in ['latest','world','politics','us','science','tech','health','opinion','sports','entertainment']:
 add('foxnews.com','US',{'tech':'Technology','science':'Science','health':'Science','sports':'Sports','entertainment':'Culture'}.get(topic,'World'),['https://moxie.foxnews.com/google-publisher/'+topic+'.xml'])
for topic in ['world','us','top','politics','business','technology','health','entertainment']:
 add('cnn.com','US',{'business':'Business','technology':'Technology','health':'Science','entertainment':'Culture'}.get(topic,'World'),['https://rss.cnn.com/rss/edition'+('' if topic=='top' else '_'+topic)+'.rss'])
for topic in ['main','world','politics','us','moneywatch','technology','science','health','entertainment']:
 add('cbsnews.com','US',{'moneywatch':'Business','technology':'Technology','science':'Science','health':'Science','entertainment':'Culture'}.get(topic,'World'),['https://www.cbsnews.com/latest/rss/'+topic])
for topic in ['topstories','internationalheadlines','politicsheadlines','moneyheadlines','technologyheadlines','healthheadlines','sportsheadlines']:
 add('abcnews.com','US',{'moneyheadlines':'Business','technologyheadlines':'Technology','healthheadlines':'Science','sportsheadlines':'Sports'}.get(topic,'World'),['https://abcnews.go.com/abcnews/'+topic])
for topic in ['topstories','world','politics','business','tech','health','science','us-news']:
 add('nbcnews.com','US',{'business':'Business','tech':'Technology','health':'Science','science':'Science'}.get(topic,'World'),['https://feeds.nbcnews.com/nbcnews/public/'+topic])
for topic in ['topstories','world','canada','politics','business','technology','health','arts','sports']:
 add('cbc.ca','CA',{'business':'Business','technology':'Technology','health':'Science','sports':'Sports','arts':'Culture'}.get(topic,'World'),['https://www.cbc.ca/webfeed/rss/rss-'+topic])
for topic in ['home','world','uk','politics','business','technology','sport','entertainment']:
 add('news.sky.com','UK',{'business':'Business','technology':'Technology','sport':'Sports','entertainment':'Culture'}.get(topic,'World'),['https://feeds.skynews.com/feeds/rss/'+topic+'.xml'])
for topic in ['news','world','us','politics','business','technology','climate','sport']:
 add('independent.co.uk','UK',{'business':'Business','technology':'Technology','climate':'Climate','sport':'Sports'}.get(topic,'World'),['https://www.independent.co.uk/'+topic+'/rss'])
direct=[
('aljazeera.com','GLOBAL','World','https://www.aljazeera.com/xml/rss/all.xml'),
('dw.com','EU','World','https://rss.dw.com/xml/rss-en-all'),
('france24.com','EU','World','https://www.france24.com/en/rss'),
('euronews.com','EU','World','https://www.euronews.com/rss?level=theme&name=news'),
('cgtn.com','ASIA','World','https://www.cgtn.com/subscribe/rss/section/world.xml'),
('rfi.fr','EU','World','https://www.rfi.fr/en/rss'),
('rte.ie','EU','World','https://www.rte.ie/news/rss/news-headlines.xml'),
('thejournal.ie','EU','World','https://www.thejournal.ie/feed/'),
('thelocal.com','EU','World','https://www.thelocal.com/feed'),
('kyivindependent.com','EU','World','https://kyivindependent.com/feed/'),
('news.un.org','GLOBAL','World','https://news.un.org/feed/subscribe/en/news/all/rss.xml'),
('theconversation.com','GLOBAL','World','https://theconversation.com/global/articles.atom'),
('theconversation.com','GLOBAL','Science','https://theconversation.com/global/environment/articles.atom'),
('thehill.com','US','World','https://thehill.com/feed/'),
('politico.com','US','World','https://www.politico.com/rss/politics08.xml'),
('pbs.org','US','World','https://www.pbs.org/newshour/feeds/rss/headlines'),
('washingtonpost.com','US','World','https://feeds.washingtonpost.com/rss/world'),
('washingtonpost.com','US','World','https://feeds.washingtonpost.com/rss/politics'),
('washingtonpost.com','US','Business','https://feeds.washingtonpost.com/rss/business'),
('wsj.com','US','World','https://feeds.a.dj.com/rss/RSSWorldNews.xml'),
('wsj.com','US','Business','https://feeds.a.dj.com/rss/WSJcomUSBusiness.xml'),
('wsj.com','US','Technology','https://feeds.a.dj.com/rss/RSSWSJD.xml'),
('nypost.com','US','World','https://nypost.com/feed/'),
('washingtonexaminer.com','US','World','https://www.washingtonexaminer.com/feed/'),
('nationalreview.com','US','World','https://www.nationalreview.com/feed/'),
('dailywire.com','US','World','https://www.dailywire.com/feeds/rss.xml'),
('breitbart.com','US','World','https://www.breitbart.com/feed/'),
('reason.com','US','World','https://reason.com/feed/'),
('huffpost.com','US','World','https://www.huffpost.com/section/front-page/feed'),
('vox.com','US','World','https://www.vox.com/rss/index.xml'),
('propublica.org','US','World','https://www.propublica.org/feeds/propublica/main'),
('motherjones.com','US','World','https://www.motherjones.com/feed/'),
('thenation.com','US','World','https://www.thenation.com/feed/'),
('theintercept.com','US','World','https://theintercept.com/feed/?rss'),
('theatlantic.com','US','World','https://www.theatlantic.com/feed/all/'),
('time.com','US','World','https://time.com/feed/'),
('cnbc.com','US','Business','https://www.cnbc.com/id/100003114/device/rss/rss.html'),
('cnbc.com','US','Technology','https://www.cnbc.com/id/19854910/device/rss/rss.html'),
('finance.yahoo.com','US','Business','https://finance.yahoo.com/news/rssindex'),
('marketwatch.com','US','Business','https://feeds.marketwatch.com/marketwatch/topstories/'),
('fortune.com','US','Business','https://fortune.com/feed/'),
('businessinsider.com','US','Business','https://www.businessinsider.com/rss'),
('ndtv.com','IN','World','https://feeds.feedburner.com/ndtvnews-top-stories'),
('ndtv.com','IN','World','https://feeds.feedburner.com/ndtvnews-india-news'),
('ndtv.com','IN','World','https://feeds.feedburner.com/ndtvnews-world-news'),
('timesofindia.indiatimes.com','IN','World','https://timesofindia.indiatimes.com/rssfeedstopstories.cms'),
('timesofindia.indiatimes.com','IN','World','https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms'),
('timesofindia.indiatimes.com','IN','Technology','https://timesofindia.indiatimes.com/rssfeeds/66949542.cms'),
('economictimes.indiatimes.com','IN','Business','https://economictimes.indiatimes.com/rssfeedstopstories.cms'),
('indianexpress.com','IN','World','https://indianexpress.com/feed/'),
('thehindu.com','IN','World','https://www.thehindu.com/news/national/feeder/default.rss'),
('thehindu.com','IN','World','https://www.thehindu.com/news/international/feeder/default.rss'),
('thehindu.com','IN','Business','https://www.thehindu.com/business/feeder/default.rss'),
('hindustantimes.com','IN','World','https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml'),
('hindustantimes.com','IN','World','https://www.hindustantimes.com/feeds/rss/world-news/rssfeed.xml'),
('livemint.com','IN','Business','https://www.livemint.com/rss/news'),
('financialexpress.com','IN','Business','https://www.financialexpress.com/feed/'),
('theprint.in','IN','World','https://theprint.in/feed/'),
('scroll.in','IN','World','https://scroll.in/feed'),
('thewire.in','IN','World','https://thewire.in/rss'),
('firstpost.com','IN','World','https://www.firstpost.com/rss/india.xml'),
('channelnewsasia.com','SG','World','https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml'),
('channelnewsasia.com','SG','World','https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=6511'),
('straitstimes.com','SG','World','https://www.straitstimes.com/news/world/rss.xml'),
('straitstimes.com','SG','World','https://www.straitstimes.com/news/singapore/rss.xml'),
('mothership.sg','SG','World','https://mothership.sg/feed/'),
('scmp.com','ASIA','World','https://www.scmp.com/rss/91/feed'),
('dawn.com','ASIA','World','https://www.dawn.com/feeds/home'),
('dawn.com','ASIA','World','https://www.dawn.com/feeds/world'),
('tribune.com.pk','ASIA','World','https://tribune.com.pk/feed/home'),
('japantimes.co.jp','ASIA','World','https://www.japantimes.co.jp/feed/'),
('koreatimes.co.kr','ASIA','World','https://www.koreatimes.co.kr/www/rss/rss.xml'),
('bangkokpost.com','ASIA','World','https://www.bangkokpost.com/rss/data/topstories.xml'),
('rappler.com','ASIA','World','https://www.rappler.com/feed/'),
('arabnews.com','ME','World','https://www.arabnews.com/rss.xml'),
('middleeasteye.net','ME','World','https://www.middleeasteye.net/rss'),
('timesofisrael.com','ME','World','https://www.timesofisrael.com/feed/'),
('jpost.com','ME','World','https://www.jpost.com/rss/rssfeedsfrontpage.aspx'),
('dailymaverick.co.za','AFRICA','World','https://www.dailymaverick.co.za/feed/'),
('mg.co.za','AFRICA','World','https://mg.co.za/feed/'),
('allafrica.com','AFRICA','World','https://allafrica.com/tools/headlines/rdf/latest/headlines.rdf'),
('punchng.com','AFRICA','World','https://punchng.com/feed/'),
('premiumtimesng.com','AFRICA','World','https://www.premiumtimesng.com/feed'),
('abc.net.au','AU','World','https://www.abc.net.au/news/feed/51120/rss.xml'),
('abc.net.au','AU','World','https://www.abc.net.au/news/feed/52278/rss.xml'),
('rnz.co.nz','AU','World','https://www.rnz.co.nz/rss/national.xml'),
('rnz.co.nz','AU','World','https://www.rnz.co.nz/rss/world.xml'),
('smh.com.au','AU','World','https://www.smh.com.au/rss/feed.xml'),
('stuff.co.nz','AU','World','https://www.stuff.co.nz/rss'),
('tw','TECH','Technology','https://techcrunch.com/feed/'),
('theverge.com','TECH','Technology','https://www.theverge.com/rss/index.xml'),
('wired.com','TECH','Technology','https://www.wired.com/feed/rss'),
('arstechnica.com','TECH','Technology','https://feeds.arstechnica.com/arstechnica/index'),
('engadget.com','TECH','Technology','https://www.engadget.com/rss.xml'),
('theregister.com','TECH','Technology','https://www.theregister.com/headlines.atom'),
('gizmodo.com','TECH','Technology','https://gizmodo.com/rss'),
('androidauthority.com','TECH','Technology','https://www.androidauthority.com/feed/'),
('9to5google.com','TECH','Technology','https://9to5google.com/feed/'),
('9to5mac.com','TECH','Technology','https://9to5mac.com/feed/'),
('macrumors.com','TECH','Technology','https://www.macrumors.com/macrumors.xml'),
('bleepingcomputer.com','TECH','Technology','https://www.bleepingcomputer.com/feed/'),
('krebsonsecurity.com','TECH','Technology','https://krebsonsecurity.com/feed/'),
('technologyreview.com','TECH','Technology','https://www.technologyreview.com/feed/'),
('spectrum.ieee.org','TECH','Technology','https://spectrum.ieee.org/feeds/feed.rss'),
('venturebeat.com','TECH','Technology','https://venturebeat.com/feed/'),
('techmeme.com','TECH','Technology','https://www.techmeme.com/feed.xml'),
('news.ycombinator.com','TECH','Technology','https://news.ycombinator.com/rss'),
('nasa.gov','SCIENCE','Science','https://www.nasa.gov/news-release/feed/'),
('nasa.gov','SCIENCE','Science','https://www.nasa.gov/rss/dyn/breaking_news.rss'),
('space.com','SCIENCE','Science','https://www.space.com/feeds/all'),
('spacenews.com','SCIENCE','Science','https://spacenews.com/feed/'),
('universetoday.com','SCIENCE','Science','https://www.universetoday.com/feed/'),
('phys.org','SCIENCE','Science','https://phys.org/rss-feed/'),
('sciencedaily.com','SCIENCE','Science','https://www.sciencedaily.com/rss/top/science.xml'),
('nature.com','SCIENCE','Science','https://www.nature.com/nature.rss'),
('scientificamerican.com','SCIENCE','Science','https://www.scientificamerican.com/platform/syndication/rss/'),
('quantamagazine.org','SCIENCE','Science','https://www.quantamagazine.org/feed/'),
('livescience.com','SCIENCE','Science','https://www.livescience.com/feeds/all'),
('carbonbrief.org','SCIENCE','Climate','https://www.carbonbrief.org/feed/'),
('insideclimatenews.org','SCIENCE','Climate','https://insideclimatenews.org/feed/'),
('mongabay.com','SCIENCE','Climate','https://news.mongabay.com/feed/'),
('grist.org','SCIENCE','Climate','https://grist.org/feed/'),
('espn.com','SPORT','Sports','https://www.espn.com/espn/rss/news'),
('espn.com','SPORT','Sports','https://www.espn.com/espn/rss/soccer/news'),
('espncricinfo.com','SPORT','Sports','https://www.espncricinfo.com/rss/content/story/feeds/0.xml'),
('sport.bbc.co.uk','SPORT','Sports','https://feeds.bbci.co.uk/sport/rss.xml'),
('skysports.com','SPORT','Sports','https://www.skysports.com/rss/12040'),
('autosport.com','SPORT','Sports','https://www.autosport.com/rss/feed/f1'),
]
for domain,region,group,url in direct:add('techcrunch.com' if domain=='tw' else domain,region,group,[url])
# De-duplicate URL exact; each publisher is a searchable outlet via a Google News site: query.
feeds=list({f['url']:f for f in feeds}.values())
cat=dict(publishers=rows,feeds=feeds,ratingsAsOf='2026-12-31',aggregators=['Google News RSS','Bing News RSS','GDELT DOC','Hacker News Algolia','Spaceflight News API'])
(p/'catalog.js').write_text('(function(root){const C='+json.dumps(cat,separators=(',',':'),ensure_ascii=False)+';if(typeof module==="object"&&module.exports)module.exports=C;else root.CATALOG=C;})(typeof globalThis!=="undefined"?globalThis:this);\n')
print(len(rows),'publishers;',len(feeds),'direct RSS endpoints;',sum('biasUrl' in r for r in rows),'documented labels')
