/* داش بورد موقع مصطفى محمد — طبقة تحكم ثابتة فوق محرك المقالات الحالي */
(function(){
'use strict';
var OWNER='mostafa-mohamed-seo',REPO='mostafa-mohamed-seo.github.io',BRANCH='main';
var TOKEN_KEY='mseo_gh_token',DRAFT_KEY='mseo_local_drafts_v1',STORE_KEY='mseo_dashboard_local_v1';
function $(s,r){return (r||document).querySelector(s)} function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function toast(msg,kind){var t=$('#toast');if(!t)return;t.innerHTML='<div class="'+(kind||'')+'">'+esc(msg)+'</div>';setTimeout(function(){t.innerHTML=''},6000)}
function loadStore(){try{return JSON.parse(localStorage.getItem(STORE_KEY)||'{}')||{}}catch(e){return {}}}
function saveStore(){localStorage.setItem(STORE_KEY,JSON.stringify(store))}
var store=loadStore();
store.services=store.services||[
 {title:'سيو المتاجر الإلكترونية',body:'تحسين ظهور متاجر سلة وزد وشوبيفاي وووكومرس في جوجل وتحويل البحث إلى مبيعات.',status:'مسودة محلية'},
 {title:'إنشاء المتاجر والمواقع',body:'إنشاء متجر أو موقع خدمي بهيكل واضح قابل للظهور في جوجل من البداية.',status:'مسودة محلية'},
 {title:'تصميم وهوية المتاجر والمواقع',body:'تصميم واجهات وهوية بصرية وبانرات تناسب نشاط العميل وسوقه.',status:'مسودة محلية'},
 {title:'AEO وGEO وE-E-A-T',body:'تهيئة المحتوى لمحركات الإجابة والذكاء الاصطناعي مع إشارات خبرة وثقة واضحة.',status:'مسودة محلية'}];
store.faqs=store.faqs||[{title:'كم يستغرق ظهور الموقع في جوجل؟',body:'المدة تختلف بحسب حالة الموقع والمنافسة، وتبدأ الخطة بفحص وقياس لا بوعد بمركز محدد.',status:'مسودة محلية'}];
store.testimonials=store.testimonials||[];
store.clients=store.clients||[];store.tasks=store.tasks||[];store.pageSeo=store.pageSeo||{};store.stats=store.stats||null;store.log=store.log||[];store.homepage=store.homepage||[{title:'واجهة الصفحة الرئيسية',body:'السطر التعريفي والعنوان الرئيسي والنص التعريفي كمسودة محلية.',status:'مسودة محلية'},{title:'أزرار التواصل والروابط',body:'الزر الأساسي والثاني وواتساب ولينكدإن والبريد.',status:'مسودة محلية'},{title:'الصورة الشخصية',body:'النص البديل Alt والتعليق تحت الصورة؛ تغيير الصورة نفسها يتم عند النشر.',status:'مسودة محلية'}];
saveStore();

var current='overview';
function showSection(name){
 current=name;
 $$('#dash-nav button').forEach(function(b){b.classList.toggle('active',b.dataset.section===name)});
 $$('[data-dash-section]').forEach(function(s){s.classList.toggle('hide',s.dataset.dashSection!==name)});
 var article=name==='articles',settings=name==='settings';
 if(!article){$$('.dash-article-view').forEach(function(el){el.classList.add('hide')})}
 if(!settings){var sv=$('#view-settings');if(sv)sv.classList.add('hide')}
 if(article){
   var hasToken=!!localStorage.getItem(TOKEN_KEY);
   var edit=$('#view-edit'),list=$('#view-list'),gate=$('#gate');
   if(edit&&!edit.classList.contains('hide')){/* keep editor */}
   else if(hasToken){gate.classList.add('hide');list.classList.remove('hide');var r=$('#btn-refresh');if(r)r.click()}
   else{list.classList.add('hide');edit.classList.add('hide');gate.classList.remove('hide')}
 }
 if(settings){var s=$('#view-settings');if(s)s.classList.remove('hide');var st=$('#s-token');if(st)st.value=localStorage.getItem(TOKEN_KEY)||''}
 window.scrollTo({top:0,behavior:'smooth'});
}
$('#dash-nav').addEventListener('click',function(e){var b=e.target.closest('[data-section]');if(b)showSection(b.dataset.section)});
document.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(b)showSection(b.dataset.go)});
var settingsBtn=$('#btn-settings');if(settingsBtn)settingsBtn.addEventListener('click',function(){setTimeout(function(){showSection('settings')},0)});
var newBtn=$('#btn-new');if(newBtn)newBtn.addEventListener('click',function(){setTimeout(function(){showSection('articles')},0)});

/* ---------- collections local CRUD ---------- */
var collections={
 clients:{el:'#dash-clients',label:'عميل',fields:[['title','الاسم / النشاط','text'],['body','المدينة والخدمة وملاحظات المتابعة','textarea'],['status','الحالة وتاريخ المتابعة','text']]},
 tasks:{el:'#dash-tasks',label:'مهمة',fields:[['title','المهمة','text'],['body','التفاصيل','textarea'],['status','الأولوية / الاستحقاق / الحالة','text']]},
 log:{el:'#dash-log',label:'سطر سجل',fields:[['title','الإجراء','text'],['body','التفاصيل','textarea'],['status','التاريخ','text']]}
};
function renderCollection(key){
 var cfg=collections[key],box=$(cfg.el);if(!box)return;
 var items=store[key]||[];
 box.innerHTML='<div class="dash-collection">'+items.map(function(item,i){
  return '<div class="dash-item" data-i="'+i+'"><div class="dash-item-head"><strong>'+esc(item.title||cfg.label+' '+(i+1))+'</strong><button type="button" class="btn btn-danger btn-sm" data-del="'+key+'">حذف</button></div>'+
  cfg.fields.map(function(f){return '<div class="field"><label>'+f[1]+'</label>'+(f[2]==='textarea'?'<textarea rows="3" data-field="'+f[0]+'">'+esc(item[f[0]]||'')+'</textarea>':'<input type="text" data-field="'+f[0]+'" value="'+esc(item[f[0]]||'')+'">')+'</div>'}).join('')+'</div>';
 }).join('')+'<div><button type="button" class="btn btn-p" data-add="'+key+'">+ إضافة '+cfg.label+'</button> <span class="hint">تُحفظ تلقائياً في هذا المتصفح.</span></div></div>';
}
Object.keys(collections).forEach(renderCollection);
document.addEventListener('input',function(e){
 var item=e.target.closest('.dash-item');if(!item||!e.target.dataset.field)return;
 var section=e.target.closest('[data-dash-section]');if(!section)return;
 var key=section.dataset.dashSection;if(!collections[key])return;
 var i=+item.dataset.i;store[key][i][e.target.dataset.field]=e.target.value;saveStore();
});
document.addEventListener('click',function(e){
 var add=e.target.closest('[data-add]'),del=e.target.closest('[data-del]');
 if(add){var k=add.dataset.add;store[k].push({title:'',body:'',status:'مسودة محلية'});saveStore();renderCollection(k)}
 if(del){var k2=del.dataset.del,i=+del.closest('.dash-item').dataset.i;if(confirm('حذف هذا العنصر من المتصفح؟')){store[k2].splice(i,1);saveStore();renderCollection(k2)}}
});

/* ---------- live read helpers ---------- */
function fetchText(path){return fetch(path,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(path+' HTTP '+r.status);return r.text()})}
function parseHtml(html){return new DOMParser().parseFromString(html,'text/html')}
function sitemapUrls(xml){var d=new DOMParser().parseFromString(xml,'application/xml');return $$( 'loc',d).map(function(x){return x.textContent.trim()})}
var OFFICIAL_SITEMAP='https://mostafa-mohamed-seo.github.io/sitemap.xml';
function canonicalRobots(text){var lines=String(text||'User-agent: *\nAllow: /\n').split(/\r?\n/).filter(function(line){return !/^\s*Sitemap\s*:/i.test(line)&&!/^\s*https?:\/\/\S*\/sitemap(?:\/index)?\.xml\s*$/i.test(line)});while(lines.length&&!lines[lines.length-1].trim())lines.pop();return lines.join('\n')+'\n\nSitemap: '+OFFICIAL_SITEMAP+'\n'}
function statCard(n,label){return '<div class="dash-stat"><b>'+esc(n)+'</b><span>'+esc(label)+'</span></div>'}
function refreshOverview(){
 var box=$('#dash-overview-stats'),latest=$('#dash-latest-articles');
 box.innerHTML=statCard('…','جارٍ قراءة الموقع');
 Promise.allSettled([fetchText('/sitemap/articles.xml'),fetchText('/sitemap/pages.xml'),fetchText('/robots.txt'),fetchText('/llms.txt')]).then(function(res){
  var articles=res[0].status==='fulfilled'?sitemapUrls(res[0].value):[];
  var pages=res[1].status==='fulfilled'?sitemapUrls(res[1].value):[];
  var drafts=0;try{drafts=Object.keys(JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}')).length}catch(e){}
  box.innerHTML=statCard(articles.length,'مقال في سايت ماب المقالات')+statCard(pages.length,'صفحة في سايت ماب الصفحات')+statCard(drafts,'مسودة مقال في المتصفح')+statCard((store.tasks||[]).length,'مهمة محلية');
  latest.innerHTML=articles.slice(-8).reverse().map(function(u){return '<div class="dash-list-item"><a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(u)+'</a></div>'}).join('')||'تعذرت قراءة سايت ماب المقالات.';
 }).catch(function(e){box.innerHTML=statCard('!','تعذرت القراءة');latest.textContent=e.message});
}
$('#dash-refresh-overview').addEventListener('click',refreshOverview);refreshOverview();

/* ---------- health & media ---------- */
var CORE=['/','/seo-services/','/salla/','/zid/','/blog/','/en/','/robots.txt','/llms.txt','/sitemap.xml'];
function checkPage(path){
 return fetch(path,{cache:'no-store'}).then(function(r){return r.text().then(function(txt){return {path:path,status:r.status,txt:txt}})});
}
$('#dash-health-run').addEventListener('click',function(){
 var box=$('#dash-health-results');box.textContent='جارٍ فحص الصفحات الحية…';
 Promise.all(CORE.map(function(p){return checkPage(p).catch(function(e){return {path:p,status:0,txt:'',err:e.message}})})).then(function(rows){
  box.innerHTML=rows.map(function(r){
   var notes=[];
   if(r.status!==200)notes.push('الحالة '+r.status);
   if(/\.html|\/$/.test(r.path)||r.path==='/'){var d=parseHtml(r.txt);if(!d.title)notes.push('بدون title');if(!d.querySelector('meta[name="description"]'))notes.push('بدون meta description');if(!d.querySelector('link[rel="canonical"]'))notes.push('بدون canonical');if(d.querySelectorAll('h1').length!==1)notes.push('عدد H1 = '+d.querySelectorAll('h1').length);if(!d.querySelector('script[type="application/ld+json"]'))notes.push('بدون Schema ظاهر')}
   return '<div class="dash-list-item"><span class="'+(notes.length?'dash-warn':'dash-ok')+'">'+(notes.length?'!':'✓')+'</span> <a href="'+esc(r.path)+'" target="_blank" rel="noopener">'+esc(r.path)+'</a><small>'+(notes.length?esc(notes.join(' · ')):'الحالة 200 والعناصر الأساسية موجودة')+'</small></div>';
  }).join('');
 });
});
$('#dash-media-run').addEventListener('click',function(){
 var box=$('#dash-media-results');box.textContent='جارٍ مسح الصور…';
 Promise.all(['/','/blog/','/seo-services/'].map(function(p){return fetchText(p).catch(function(){return ''})})).then(function(htmls){
  var seen={},items=[];
  htmls.forEach(function(html){var d=parseHtml(html);$$('img',d).forEach(function(img){var src=img.getAttribute('src')||'';if(!src||seen[src])return;seen[src]=1;items.push({src:src,alt:img.getAttribute('alt')||''})})});
  box.innerHTML=items.map(function(x){return '<div class="dash-media"><img src="'+esc(x.src)+'" alt="'+esc(x.alt)+'" loading="lazy"><div><b>'+esc(x.alt||'بدون alt')+'</b>'+esc(x.src)+'</div></div>'}).join('')||'لم تُوجد صور.';
 });
});

/* ---------- stats ---------- */
function renderStats(){var s=store.stats,box=$('#dash-stat-current');if(!s){box.innerHTML='لا توجد لقطة محفوظة بعد.';return}
 box.innerHTML='<div class="dash-list-item"><b>'+esc(s.period||'لقطة محفوظة')+'</b><small>نقرات '+esc(s.clicks||'—')+' · ظهور '+esc(s.impressions||'—')+' · متوسط مركز '+esc(s.position||'—')+' · مستخدمون '+esc(s.users||'—')+' · جلسات '+esc(s.sessions||'—')+'<br>حُفظت '+esc(s.savedAt||'')+'</small></div>'}
renderStats();
$('#dash-stat-save').addEventListener('click',function(){store.stats={period:$('#stat-period').value,clicks:$('#stat-clicks').value,impressions:$('#stat-impressions').value,position:$('#stat-position').value,users:$('#stat-users').value,sessions:$('#stat-sessions').value,savedAt:new Date().toLocaleString('ar-EG')};saveStore();renderStats();toast('اتحفظت اللقطة في المتصفح ✓','ok')});

/* ---------- GitHub publish helpers (token stays local) ---------- */
function token(){return localStorage.getItem(TOKEN_KEY)||''}
function b64u(str){var bytes=new TextEncoder().encode(str),bin='';for(var i=0;i<bytes.length;i++)bin+=String.fromCharCode(bytes[i]);return btoa(bin)}
function b64d(b64){var bin=atob(String(b64).replace(/\s/g,'')),bytes=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new TextDecoder().decode(bytes)}
function gh(path,opts){opts=opts||{};if(!token())return Promise.reject(new Error('حط توكن GitHub في الإعدادات الأول'));
 return fetch('https://api.github.com'+path,{method:opts.method||'GET',cache:'no-store',headers:{'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Authorization':'Bearer '+token(),'Content-Type':'application/json'},body:opts.body}).then(function(r){if(!r.ok)return r.text().then(function(t){var m='';try{m=JSON.parse(t).message}catch(e){}throw new Error(m||('HTTP '+r.status))});return r.status===204?null:r.json()})}
function getRepoFile(path){return gh('/repos/'+OWNER+'/'+REPO+'/contents/'+path+'?ref='+BRANCH).then(function(j){return {sha:j.sha,content:b64d(j.content||'')}})}
function commitOne(path,content,message){
 var headSha,headTree;
 return gh('/repos/'+OWNER+'/'+REPO+'/git/ref/heads/'+BRANCH).then(function(ref){headSha=ref.object.sha;return gh('/repos/'+OWNER+'/'+REPO+'/git/commits/'+headSha)})
 .then(function(head){headTree=head.tree.sha;return gh('/repos/'+OWNER+'/'+REPO+'/git/blobs',{method:'POST',body:JSON.stringify({content:b64u(content),encoding:'base64'})})})
 .then(function(blob){return gh('/repos/'+OWNER+'/'+REPO+'/git/trees',{method:'POST',body:JSON.stringify({base_tree:headTree,tree:[{path:path,mode:'100644',type:'blob',sha:blob.sha}]})})})
 .then(function(tree){return gh('/repos/'+OWNER+'/'+REPO+'/git/commits',{method:'POST',body:JSON.stringify({message:message,parents:[headSha],tree:tree.sha})})})
 .then(function(c){return gh('/repos/'+OWNER+'/'+REPO+'/git/refs/heads/'+BRANCH,{method:'PATCH',body:JSON.stringify({sha:c.sha,force:false})}).then(function(){return c.sha})});
}

/* ---------- page SEO ---------- */
var pageOriginal='';
function pageUrl(path){return '/'+path.replace(/index\.html$/,'')}
$('#dash-page-load').addEventListener('click',function(){
 var path=$('#dash-page-path').value;
 fetchText(pageUrl(path)).then(function(html){pageOriginal=html;var d=parseHtml(html);
  $('#dash-page-title').value=d.title||'';
  var desc=d.querySelector('meta[name="description"]');$('#dash-page-desc').value=desc?desc.getAttribute('content')||'':'';
  var can=d.querySelector('link[rel="canonical"]'),h1=d.querySelector('h1');
  $('#dash-page-meta').innerHTML='<div class="dash-list-item">Canonical<small>'+esc(can?can.getAttribute('href'):'غير موجود')+'</small></div><div class="dash-list-item">H1<small>'+esc(h1?h1.textContent.trim():'غير موجود')+'</small></div>';
 }).catch(function(e){toast(e.message,'err')});
});
$('#dash-page-save').addEventListener('click',function(){var p=$('#dash-page-path').value;store.pageSeo[p]={title:$('#dash-page-title').value,description:$('#dash-page-desc').value};saveStore();toast('اتحفظت مسودة SEO الصفحة محلياً ✓','ok')});
function replaceMeta(html,attr,name,value){
 var re=new RegExp('(<meta[^>]+'+attr+'=["\']'+name+'["\'][^>]+content=["\'])[^"\']*(["\'])','i');
 if(re.test(html))return html.replace(re,'$1'+esc(value)+'$2');
 re=new RegExp('(<meta[^>]+content=["\'])[^"\']*(["\'][^>]+'+attr+'=["\']'+name+'["\'])','i');
 return re.test(html)?html.replace(re,'$1'+esc(value)+'$2'):html;
}

function syncPageSchema(html,title,desc,oldDesc,path){
 return html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/,function(_,open,text,close){
  var data;try{data=JSON.parse(text)}catch(e){return open+text+close}
  var nodes=data['@graph']||[data],today=new Date().toISOString().slice(0,10);
  nodes.forEach(function(node){
   if(['ProfilePage','WebPage','CollectionPage'].indexOf(node['@type'])>=0){node.name=(path&&path.indexOf('blog/category/')===0)?title.replace(/\s*\|\s*مصطفى محمد$/,''):title;node.description=desc;node.dateModified=today}
   else if(node['@type']==='Article'){node.description=desc;node.dateModified=today}
   else if(node['@type']==='Blog'){node.description=desc}
   else if(node['@type']==='Service'&&node.description===oldDesc){node.description=desc}
  });
  return open+JSON.stringify(data).replace(/</g,'\\u003c')+close;
 });
}
$('#dash-page-publish').addEventListener('click',function(){
 var path=$('#dash-page-path').value,title=$('#dash-page-title').value.trim(),desc=$('#dash-page-desc').value.trim();
 var item=TITLE_META_ITEMS.filter(function(x){return x.path===path})[0];
 if(!item){toast('الصفحة غير موجودة في مدير Title/Meta','err');return}
 if(!title||!desc){toast('العنوان والوصف مطلوبان','err');return}
 store.titleMeta[item.url]={title:title,description:desc};saveStore();renderTitleMeta();
 runTitleMetaPublish([{item:item,title:title,description:desc}],'نشر عنوان ووصف '+item.url);
});
var TITLE_META_ITEMS=[
 {
  "url": "/",
  "path": "index.html",
  "type": "page",
  "slug": "",
  "category": "",
  "h1": "سيو يرفع ظهور متجرك الإلكتروني أو موقع خدماتك في جوجل",
  "beforeTitle": "أخصائي SEO للمتاجر ومواقع الخدمات | مصطفى محمد",
  "beforeMeta": "أخصائي SEO يعمل على متاجر سلة وزد وشوبيفاي وووردبريس ومواقع الخدمات: سيو تقني، بحث كلمات مفتاحية، ومحتوى، وقياس في Search Console.",
  "keyword": "أخصائي SEO للمتاجر الإلكترونية",
  "intent": "شرائية/تعريفية",
  "proposedTitle": "أخصائي SEO للمتاجر الإلكترونية في السعودية والخليج | مصطفى محمد",
  "proposedMeta": "متجرك أو موقع خدماتك لا يظهر لعملاء السعودية والخليج؟ أفحص الفهرسة والكلمات وصفحات الشراء، وأرتب الإصلاحات بالأثر ثم أقيس النقرات والطلبات. اطلب فحص موقعك",
  "reason": "السوق والفايدة أوضح، ويميز الرئيسية كصفحة خبير لا صفحة خدمة عامة",
  "priority": "قصوى"
 },
 {
  "url": "/en/",
  "path": "en/index.html",
  "type": "page",
  "slug": "",
  "category": "",
  "h1": "SEO that helps your store or service website show up on Google",
  "beforeTitle": "SEO Specialist for Stores & Websites | Mostafa Mohamed",
  "beforeMeta": "SEO for Salla, Zid, Shopify and WordPress stores and service sites in the Gulf: technical fixes, keyword research, and results measured in Search Console.",
  "keyword": "SEO specialist for e-commerce stores",
  "intent": "Transactional",
  "proposedTitle": "E-commerce SEO Specialist for Saudi & Gulf Stores | Mostafa Mohamed",
  "proposedMeta": "Is your store missing from Google? I audit indexing, buying keywords and product pages, prioritise fixes, and measure clicks and orders. Request an audit",
  "reason": "Keyword and market first; clearer commercial promise",
  "priority": "متوسطة"
 },
 {
  "url": "/seo-services/",
  "path": "seo-services/index.html",
  "type": "page",
  "slug": "",
  "category": "",
  "h1": "خدمات سيو لمتاجر سلة وزد وشوبيفاي ومواقع الخدمات، من الفحص إلى قياس النتائج",
  "beforeTitle": "خدمات سيو للمتاجر ومواقع الخدمات | مصطفى محمد",
  "beforeMeta": "خدمات سيو لمتجر إلكتروني أو موقع خدمات: فحص، ثم تحديد الصفحات التي تستحق العمل أولًا، ثم تنفيذ، ثم قياس الأثر في Search Console.",
  "keyword": "خدمات سيو للمتاجر الإلكترونية",
  "intent": "شرائية",
  "proposedTitle": "خدمات سيو للمتاجر الإلكترونية ومواقع الخدمات | مصطفى محمد",
  "proposedMeta": "تريد عملاء من جوجل لا زيارات فقط؟ خدمات سيو للمتاجر ومواقع الخدمات في السعودية والخليج: فحص، أولويات، تنفيذ وقياس للنقرات والطلبات. اطلب فحص موقعك",
  "reason": "نية التعاقد والسوق والقياس بدل وصف إجرائي فقط",
  "priority": "قصوى"
 },
 {
  "url": "/salla/",
  "path": "salla/index.html",
  "type": "page",
  "slug": "",
  "category": "",
  "h1": "مشاكل سلة الشائعة وحلولها",
  "beforeTitle": "مشاكل سلة الشائعة وحلولها | مصطفى محمد",
  "beforeMeta": "حل لكل مشكلة توقف متجر سلة: بوليصة لا تُصدر، شركة شحن لا تظهر، طلب يُسند إلى فرع خطأ، أو دفع لا يُفعّل، مع خطوة الإصلاح.",
  "keyword": "مشاكل متجر سلة",
  "intent": "معلوماتية تشغيلية",
  "proposedTitle": "مشاكل متجر سلة الشائعة وحلولها خطوة بخطوة | مصطفى محمد",
  "proposedMeta": "بوليصة لا تُصدر أو شحن لا يظهر أو دفع لا يُفعّل في متجر سلة؟ اعرف سبب كل مشكلة وخطوة إصلاحها، ومتى تحتاج فحصاً أعمق لمتجرك. ابدأ بالمشكلة الأقرب لطلبك",
  "reason": "يبقيها بوابة مشاكل تشغيلية ولا ينافس دليل سيو سلة",
  "priority": "عالية"
 },
 {
  "url": "/zid/",
  "path": "zid/index.html",
  "type": "page",
  "slug": "",
  "category": "",
  "h1": "سيو متجر زد: كيف يجد من يبحث عن منتجك متجرك",
  "beforeTitle": "سيو متجر زد: كيف تظهر منتجاتك في جوجل | مصطفى محمد",
  "beforeMeta": "سيو متجر زد: ما تفعله المنصة عنك وما يبقى عليك من إعدادات، مرتّبًا بحسب أثره في الظهور، ثم مقيسًا في تقرير Search Console.",
  "keyword": "سيو متجر زد",
  "intent": "شرائية خدمة",
  "proposedTitle": "سيو متجر زد في السعودية: ظهور منتجاتك في جوجل | مصطفى محمد",
  "proposedMeta": "منتجات متجر زد موجودة ولا تظهر في جوجل؟ أفحص الفهرسة والتصنيفات وصفحات المنتج، وأرتب الإصلاحات بالأثر ثم أقيس النقرات والطلبات. اطلب فحص متجر زد",
  "reason": "صفحة خدمة تنفيذية، منفصلة عن الدليل التعليمي",
  "priority": "قصوى"
 },
 {
  "url": "/shopify/",
  "path": "shopify/index.html",
  "type": "page",
  "slug": "",
  "category": "",
  "h1": "مشاكل شوبيفاي الشائعة وحلولها",
  "beforeTitle": "مشاكل شوبيفاي الشائعة وحلولها | مصطفى محمد",
  "beforeMeta": "أكثر ما يمنع متجر شوبيفاي من الظهور: حقول سيو فارغة، ومسارات تتغيّر بلا تحويل، وبيانات منظمة تعتمد على الثيم، وخريطة موقع لا تُرسل، مع خطوة الإصلاح لكل واحدة.",
  "keyword": "مشاكل سيو شوبيفاي",
  "intent": "معلوماتية/بوابة",
  "proposedTitle": "مشاكل سيو شوبيفاي الشائعة وحلولها | مصطفى محمد",
  "proposedMeta": "متجر شوبيفاي لا يظهر في جوجل؟ راجع حقول السيو والمسارات والبيانات المنظمة وخريطة الموقع، واعرف خطوة إصلاح كل مشكلة قبل تغيير الثيم. ابدأ بالفحص الأقرب",
  "reason": "كلمة سيو صريحة وتنبيه قبل تغيير مكلف",
  "priority": "عالية"
 },
 {
  "url": "/woocommerce/",
  "path": "woocommerce/index.html",
  "type": "page",
  "slug": "",
  "category": "",
  "h1": "مشاكل الووكومرس الشائعة وحلولها",
  "beforeTitle": "مشاكل الووكومرس الشائعة وحلولها | مصطفى محمد",
  "beforeMeta": "أكثر ما يمنع متجر الووكومرس من الظهور: عناوين وأوصاف لا يكتبها أحد، وخريطتا موقع، وملف robots وهمي، وبيانات منظمة ناقصة، مع خطوة الإصلاح لكل واحدة.",
  "keyword": "مشاكل سيو ووكومرس",
  "intent": "معلوماتية/بوابة",
  "proposedTitle": "مشاكل سيو ووكومرس الشائعة وحلولها | مصطفى محمد",
  "proposedMeta": "متجر ووكومرس لا يظهر في جوجل؟ راجع العناوين والأوصاف وخريطتي الموقع وrobots والبيانات المنظمة، واعرف ما تصلحه أولاً دون كسر المتجر. ابدأ بقائمة الفحص",
  "reason": "نية مشكلة وحل، منفصلة عن دليل السيو",
  "priority": "عالية"
 },
 {
  "url": "/blog/",
  "path": "blog/index.html",
  "type": "page",
  "slug": "",
  "category": "",
  "h1": "كل المقالات",
  "beforeTitle": "مقالات SEO | مصطفى محمد",
  "beforeMeta": "مقالات عن تحسين محركات البحث للمتاجر الإلكترونية ومواقع الخدمات على سلة وزد ووردبريس.",
  "keyword": "مقالات سيو المتاجر",
  "intent": "تصفح/معلوماتية",
  "proposedTitle": "مقالات سيو المتاجر الإلكترونية: سلة وزد وشوبيفاي | مصطفى محمد",
  "proposedMeta": "أدلة عملية لأصحاب المتاجر في السعودية والخليج عن سيو سلة وزد وشوبيفاي وووكومرس، وإنشاء المتجر وتصميمه وتحويل بحث جوجل إلى طلبات. اختر مشكلتك وابدأ",
  "reason": "العنوان الحالي عام وقصير؛ الجديد يصف القيمة والمنصات",
  "priority": "متوسطة"
 },
 {
  "url": "/blog/category/salla/",
  "path": "blog/category/salla/index.html",
  "type": "category",
  "slug": "",
  "category": "salla",
  "h1": "مقالات سلة",
  "beforeTitle": "مقالات سلة: الشحن والدفع والمستودعات | مصطفى محمد",
  "beforeMeta": "مقالات سلة العملية: الدفع عند الاستلام، بوالص وشركات الشحن، الفروع والمستودعات، وتوثيق المتجر، وإنشاء متجر سلة من البداية.",
  "keyword": "مقالات متجر سلة",
  "intent": "تصفح/معلوماتية",
  "proposedTitle": "مقالات متجر سلة: التصميم والسيو والشحن والدفع | مصطفى محمد",
  "proposedMeta": "كل أدلة متجر سلة في مكان واحد: التصميم والسرعة والسيو والإنشاء، ثم الشحن والدفع والمستودعات والتوثيق. اختر المشكلة التي توقف طلباتك وابدأ بخطواتها العملية",
  "reason": "يضم المقالات الجديدة الأقوى تجارياً",
  "priority": "متوسطة"
 },
 {
  "url": "/blog/category/zid/",
  "path": "blog/category/zid/index.html",
  "type": "category",
  "slug": "",
  "category": "zid",
  "h1": "مقالات زد",
  "beforeTitle": "مقالات زد: سيو المتجر والشحن | مصطفى محمد",
  "beforeMeta": "مقالات زد العملية: تحسين الظهور في جوجل، إعدادات السيو في لوحة التحكم، ربط Search Console، وضبط الشحن والتوصيل في المتجر.",
  "keyword": "مقالات متجر زد",
  "intent": "تصفح/معلوماتية",
  "proposedTitle": "مقالات متجر زد: السيو والفهرسة والمنتجات والشحن | مصطفى محمد",
  "proposedMeta": "أدلة عملية لمتجر زد: الفهرسة في جوجل، وصف المنتجات، إعدادات السيو، إخفاء المتجر، والشحن والتوصيل. اختر سبب ضعف الظهور أو الطلبات وابدأ بالإصلاح الصحيح",
  "reason": "موضوعات أدق وفايدة أوضح",
  "priority": "منخفضة"
 },
 {
  "url": "/blog/category/shopify/",
  "path": "blog/category/shopify/index.html",
  "type": "category",
  "slug": "",
  "category": "shopify",
  "h1": "مقالات شوبيفاي",
  "beforeTitle": "مقالات شوبيفاي: سيو المتجر من لوحة التحكم | مصطفى محمد",
  "beforeMeta": "مقالات شوبيفاي: أين تكتب عنوان الصفحة ووصفها، وما تولّده المنصة من خريطة موقع، وأخطاء تمنع المتجر من الظهور في نتائج جوجل.",
  "keyword": "مقالات متجر شوبيفاي",
  "intent": "تصفح/معلوماتية",
  "proposedTitle": "مقالات متجر شوبيفاي: السيو والدفع عند الاستلام | مصطفى محمد",
  "proposedMeta": "أدلة متجر شوبيفاي العملية: حقول السيو والظهور في جوجل، وإعداد الدفع عند الاستلام وتحصيل الطلبات دون أخطاء. اختر الدليل المناسب لمشكلة متجرك وابدأ الآن",
  "reason": "يعكس المحتوى الحالي فعلاً",
  "priority": "منخفضة"
 },
 {
  "url": "/blog/category/woocommerce/",
  "path": "blog/category/woocommerce/index.html",
  "type": "category",
  "slug": "",
  "category": "woocommerce",
  "h1": "مقالات الووكومرس",
  "beforeTitle": "مقالات الووكومرس: سيو متجر ووردبريس | مصطفى محمد",
  "beforeMeta": "مقالات الووكومرس: حقول السيو والإضافة التي تحتاجها، وخريطة الموقع، وما يولّده ووردبريس عنك وما يبقى ناقصًا في البيانات المنظمة.",
  "keyword": "مقالات متجر ووكومرس",
  "intent": "تصفح/معلوماتية",
  "proposedTitle": "مقالات متجر ووكومرس: السيو وبوليصة الشحن | مصطفى محمد",
  "proposedMeta": "أدلة متجر ووكومرس العملية: تحسين الظهور في جوجل، حقول السيو وخريطة الموقع، وإصدار بوليصة الشحن وتتبع الطلبات. اختر مشكلتك وابدأ بخطوات واضحة قابلة للتطبيق",
  "reason": "يعكس المقالين الحاليين",
  "priority": "منخفضة"
 },
 {
  "url": "/blog/category/ecommerce-seo/",
  "path": "blog/category/ecommerce-seo/index.html",
  "type": "category",
  "slug": "",
  "category": "ecommerce-seo",
  "h1": "سيو المتاجر الإلكترونية",
  "beforeTitle": "سيو المتاجر الإلكترونية: مقالات ودلائل | مصطفى محمد",
  "beforeMeta": "أساسيات ظهور المتجر في جوجل: الفهرسة، بنية صفحات المنتج والقسم، والمحتوى الذي يجيب أسئلة المشترين، وكيف تعرف أين المشكلة.",
  "keyword": "سيو المتاجر الإلكترونية",
  "intent": "تصفح/معلوماتية",
  "proposedTitle": "سيو المتاجر الإلكترونية: أدلة الظهور والمبيعات | مصطفى محمد",
  "proposedMeta": "تعلم سيو المتاجر الإلكترونية من الفهرسة وصفحات المنتج والتصنيف إلى AEO وGEO، واعرف لماذا لا يظهر متجرك في جوجل وكيف تصلح السبب. ابدأ بالدليل الأقرب",
  "reason": "يربط الظهور بالمبيعات دون وعد",
  "priority": "متوسطة"
 },
 {
  "url": "/blog/salla-seo-guide/",
  "path": "blog/salla-seo-guide/index.html",
  "type": "article",
  "slug": "salla-seo-guide",
  "category": "",
  "h1": "تحسين متجر سلة لمحركات البحث: دليل عملي خطوة بخطوة",
  "beforeTitle": "تحسين متجر سلة لمحركات البحث: دليل عملي | مصطفى محمد",
  "beforeMeta": "ما تفعله بنفسك داخل لوحة سلة: عنوان ووصف ورابط لكل منتج وتصنيف، ملف robots، خريطة الموقع، وأين تنتهي مساعدة المنصة ويبدأ عملك.",
  "keyword": "تحسين محركات البحث لمتجر سلة",
  "intent": "معلوماتية تجارية",
  "proposedTitle": "تحسين محركات البحث لمتجر سلة: دليل الظهور والمبيعات",
  "proposedMeta": "متجر سلة لا يظهر لعملاء يبحثون عن منتجاتك؟ دليل عملي للعناوين والتصنيفات والمنتجات والفهرسة والروابط الداخلية، بخطوات مرتبة بالأثر. ابدأ بفحص متجرك",
  "reason": "يطابق الاستعلام صاحب أعلى ظهور معروف ويضيف فايدة المبيعات",
  "priority": "قصوى"
 },
 {
  "url": "/blog/ecommerce-seo-expert/",
  "path": "blog/ecommerce-seo-expert/index.html",
  "type": "article",
  "slug": "ecommerce-seo-expert",
  "category": "",
  "h1": "خبير سيو للمتاجر الإلكترونية: كيف أرفع ظهور متجرك في جوجل",
  "beforeTitle": "خبير سيو للمتاجر: ماذا يفعل في متجرك؟ | مصطفى محمد",
  "beforeMeta": "ما يتغيّر في المتجر عندما يعمل عليه خبير سيو: صفحات المنتج والقسم، الفهرسة، والمحتوى، وكيف تُقاس النتيجة على سلة وزد وشوبيفاي.",
  "keyword": "خبير سيو للمتاجر الإلكترونية",
  "intent": "شرائية مقارنة",
  "proposedTitle": "خبير سيو للمتاجر الإلكترونية في السعودية والخليج",
  "proposedMeta": "تبحث عن خبير سيو لمتجرك؟ اعرف ما يفحصه في الفهرسة والتصنيفات والمنتجات، وكيف يرتب العمل ويقيس النقرات والطلبات قبل التعاقد. اطلب تقييم متجرك",
  "reason": "استعلام شرائي ظهر فعلاً؛ سوق وCTA أوضح",
  "priority": "قصوى"
 },
 {
  "url": "/blog/why-my-store-not-showing-in-google/",
  "path": "blog/why-my-store-not-showing-in-google/index.html",
  "type": "article",
  "slug": "why-my-store-not-showing-in-google",
  "category": "",
  "h1": "لماذا لا يظهر متجري في جوجل؟ ٩ أسباب وحل كل واحد",
  "beforeTitle": "لماذا لا يظهر متجري في جوجل؟ ٩ أسباب | مصطفى محمد",
  "beforeMeta": "متجرك يعمل ولا يظهر في جوجل؟ الفرق بين مشكلة الفهرسة ومشكلة الترتيب، وتسعة أسباب للفهرسة، وكيف تفحص كل سبب في Search Console.",
  "keyword": "لماذا لا يظهر متجري في جوجل",
  "intent": "معلوماتية مشكلة",
  "proposedTitle": "لماذا لا يظهر متجري في جوجل؟ 9 أسباب وحل كل سبب",
  "proposedMeta": "متجرك يعمل ولا يظهر في جوجل؟ حدد هل المشكلة فهرسة أم ترتيب، وافحص 9 أسباب في Search Console بالترتيب الصحيح قبل تغيير المحتوى. ابدأ بالتشخيص الآن",
  "reason": "الحالي جيد؛ تحسين بسيط للفايدة وترتيب الفحص",
  "priority": "عالية"
 },
 {
  "url": "/blog/salla-store-design/",
  "path": "blog/salla-store-design/index.html",
  "type": "article",
  "slug": "salla-store-design",
  "category": "",
  "h1": "تصميم متجر سلة يبيع: ما الذي يحتاجه متجرك قبل الانطلاق؟",
  "beforeTitle": "تصميم متجر سلة احترافي يبيع: ما يحتاجه متجرك قبل الانطلاق؟",
  "beforeMeta": "تعرف على عناصر تصميم متجر سلة التي تساعد العميل على الشراء بثقة، من الهوية وصفحات المنتجات إلى الدفع والشحن وسيو المتجر. اطلب فحص متجرك قبل الانطلاق",
  "keyword": "تصميم متجر سلة",
  "intent": "شرائية",
  "proposedTitle": "تصميم متجر سلة احترافي يبيع: ما يحتاجه متجرك قبل الانطلاق؟",
  "proposedMeta": "تعرف على عناصر تصميم متجر سلة التي تساعد العميل على الشراء بثقة، من الهوية وصفحات المنتجات إلى الدفع والشحن وسيو المتجر. اطلب فحص متجرك قبل الانطلاق",
  "reason": "جيد كما هو؛ كلمة شرائية وفايدة وCTA، لا تغيير",
  "priority": "عالية"
 },
 {
  "url": "/blog/salla-store-speed/",
  "path": "blog/salla-store-speed/index.html",
  "type": "article",
  "slug": "salla-store-speed",
  "category": "",
  "h1": "تحسين سرعة متجر سلة: لماذا يبطأ المتجر وكيف ترفع سرعته دون كسر التصميم؟",
  "beforeTitle": "تحسين سرعة متجر سلة دون كسر التصميم | مصطفى محمد",
  "beforeMeta": "متجرك على سلة بطيء على الجوال؟ تعرف على أسباب بطء متجر سلة وخطوات تحسين سرعته حسب الأثر، من الصور والسلايدر إلى التطبيقات، دون كسر التصميم أو إيقاف البيع.",
  "keyword": "تحسين سرعة متجر سلة",
  "intent": "معلوماتية تجارية",
  "proposedTitle": "تحسين سرعة متجر سلة على الجوال دون كسر التصميم",
  "proposedMeta": "متجر سلة بطيء ويخسر زوار الجوال قبل الشراء؟ اعرف أسباب البطء وخطوات تحسين السرعة حسب الأثر، من الصور والسلايدر إلى التطبيقات. اطلب فحص سرعة متجرك",
  "reason": "الجوال والخسارة التجارية أوضح",
  "priority": "عالية"
 },
 {
  "url": "/blog/salla-create-store/",
  "path": "blog/salla-create-store/index.html",
  "type": "article",
  "slug": "salla-create-store",
  "category": "",
  "h1": "إنشاء متجر سلة: الخطوات كاملة من التسجيل إلى أول ظهور في جوجل",
  "beforeTitle": "إنشاء متجر سلة: من التسجيل إلى أول ظهور | مصطفى محمد",
  "beforeMeta": "إنشاء متجر سلة من التسجيل إلى التدشين: الاسم والرابط والنشاط وأول منتج والشحن والدفع، وما يخص السيو في كل خطوة من الخطوات.",
  "keyword": "انشاء متجر سلة",
  "intent": "معلوماتية تجارية",
  "proposedTitle": "انشاء متجر سلة خطوة بخطوة: من التسجيل لأول طلب",
  "proposedMeta": "تريد انشاء متجر سلة دون أخطاء البداية؟ خطوات الاسم والمنتجات والشحن والدفع والسيو من التسجيل حتى تجهيز المتجر لأول طلب وظهور في جوجل. ابدأ الإعداد الصحيح",
  "reason": "صيغة بحث شائعة ونهاية تجارية أوضح",
  "priority": "عالية"
 },
 {
  "url": "/blog/zid-store-seo-guide/",
  "path": "blog/zid-store-seo-guide/index.html",
  "type": "article",
  "slug": "zid-store-seo-guide",
  "category": "",
  "h1": "تحسين متجر زد لمحركات البحث: دليل عملي خطوة بخطوة",
  "beforeTitle": "تحسين متجر زد: دليل السيو في لوحة التحكم | مصطفى محمد",
  "beforeMeta": "أين تجد إعدادات السيو في زد، وما تكتبه في عنوان كل صفحة ووصفها، وكيف تربط Search Console وترسل خريطة الموقع، وما لا تفعله زد عنك.",
  "keyword": "تحسين متجر زد لمحركات البحث",
  "intent": "معلوماتية تجارية",
  "proposedTitle": "تحسين متجر زد لمحركات البحث: دليل عملي خطوة بخطوة",
  "proposedMeta": "منتجات متجر زد لا تظهر في جوجل؟ دليل إعدادات السيو والعناوين والأوصاف وSearch Console وخريطة الموقع، وما تفعله زد عنك وما يبقى عليك. ابدأ بالفحص",
  "reason": "يفصل الدليل التعليمي عن صفحة خدمة زد",
  "priority": "عالية"
 },
 {
  "url": "/blog/shopify-store-seo-guide/",
  "path": "blog/shopify-store-seo-guide/index.html",
  "type": "article",
  "slug": "shopify-store-seo-guide",
  "category": "",
  "h1": "تحسين متجر شوبيفاي لمحركات البحث: دليل عملي خطوة بخطوة",
  "beforeTitle": "متجر شوبيفاي: دليل تحسين الظهور في جوجل | مصطفى محمد",
  "beforeMeta": "متجر شوبيفاي: أين تجد حقول السيو في لوحة التحكم، وما تكتبه في عنوان كل صفحة ووصفها، وما تولّده المنصة، وأخطاء تُبعده عن جوجل.",
  "keyword": "تحسين متجر شوبيفاي لمحركات البحث",
  "intent": "معلوماتية تجارية",
  "proposedTitle": "تحسين متجر شوبيفاي لمحركات البحث: دليل عملي خطوة بخطوة",
  "proposedMeta": "متجر شوبيفاي لا يظهر في جوجل؟ اعرف حقول السيو والعناوين والأوصاف وخريطة الموقع وأخطاء الثيم والمسارات التي تبعد منتجاتك عن العملاء. ابدأ بالدليل",
  "reason": "الكلمة كاملة في البداية بدل اسم المنصة فقط",
  "priority": "عالية"
 },
 {
  "url": "/blog/woocommerce-store-seo-guide/",
  "path": "blog/woocommerce-store-seo-guide/index.html",
  "type": "article",
  "slug": "woocommerce-store-seo-guide",
  "category": "",
  "h1": "تحسين متجر الووكومرس لمحركات البحث: دليل عملي خطوة بخطوة",
  "beforeTitle": "الووكومرس: دليل تحسين متجرك في جوجل | مصطفى محمد",
  "beforeMeta": "الووكومرس: أين تكتب عنوان كل صفحة ووصفها، وأي إضافة تحتاج، وما تولّده ووردبريس من خريطة موقع، وما يبقى ناقصًا في البيانات المنظمة.",
  "keyword": "تحسين متجر ووكومرس لمحركات البحث",
  "intent": "معلوماتية تجارية",
  "proposedTitle": "تحسين متجر ووكومرس لمحركات البحث: دليل عملي خطوة بخطوة",
  "proposedMeta": "منتجات ووكومرس لا تظهر في جوجل؟ دليل العناوين والأوصاف وإضافة السيو وخريطة الموقع والبيانات المنظمة، مرتباً بما تصلحه أولاً. ابدأ بفحص متجرك",
  "reason": "الكلمة الشرائية/التعليمية كاملة في البداية",
  "priority": "عالية"
 },
 {
  "url": "/blog/wordpress-seo-guide/",
  "path": "blog/wordpress-seo-guide/index.html",
  "type": "article",
  "slug": "wordpress-seo-guide",
  "category": "",
  "h1": "سيو ووردبريس: ما يفعله ووردبريس لك وما يبقى عليك",
  "beforeTitle": "سيو ووردبريس: ما يفعله ووردبريس وما يبقى عليك | مصطفى محمد",
  "beforeMeta": "سيو ووردبريس: ما يولّده ووردبريس من روابط وخريطة موقع وملف robots، وما لا يفعله، والصفحات التي تُستثنى من الفهرسة، وترتيب العمل في أول أسبوع.",
  "keyword": "سيو ووردبريس",
  "intent": "معلوماتية تجارية",
  "proposedTitle": "سيو ووردبريس: إعدادات الظهور في جوجل خطوة بخطوة",
  "proposedMeta": "موقع ووردبريس لا يظهر في جوجل؟ اعرف ما يولّده ووردبريس تلقائياً، وما تضبطه في الروابط والخريطة وrobots والفهرسة خلال أول أسبوع. ابدأ بقائمة الفحص",
  "reason": "مشكلة الباحث وفايدة عملية أوضح",
  "priority": "متوسطة"
 },
 {
  "url": "/blog/aeo-geo-search-visibility/",
  "path": "blog/aeo-geo-search-visibility/index.html",
  "type": "article",
  "slug": "aeo-geo-search-visibility",
  "category": "",
  "h1": "AEO وGEO: الظهور في الذكاء الاصطناعي وهل يختلف عن السيو",
  "beforeTitle": "AEO وGEO: الظهور في الذكاء الاصطناعي | مصطفى محمد",
  "beforeMeta": "شرح من دوكيومنتيشن جوجل: معنى AEO وGEO، وكيف تعمل ميزات الذكاء الاصطناعي في البحث، وما يستحق العمل عليه فعلًا، وكيف تقيس الظهور.",
  "keyword": "AEO وGEO",
  "intent": "معلوماتية تجارية",
  "proposedTitle": "AEO وGEO: كيف يظهر متجرك في إجابات الذكاء الاصطناعي؟",
  "proposedMeta": "ما الفرق بين SEO وAEO وGEO؟ اعرف كيف تجهز محتوى متجرك للإجابات المباشرة واقتباسات الذكاء الاصطناعي، وما تقيسه فعلاً دون وعود. اقرأ الدليل العملي",
  "reason": "يخاطب صاحب متجر لا الباحث عن تعريف فقط",
  "priority": "متوسطة"
 },
 {
  "url": "/blog/zid-indexing-search-console/",
  "path": "blog/zid-indexing-search-console/index.html",
  "type": "article",
  "slug": "zid-indexing-search-console",
  "category": "",
  "h1": "فهرسة متجر زد في جوجل: من خريطة الموقع إلى Search Console",
  "beforeTitle": "فهرسة متجر زد في جوجل: خريطة الموقع وSearch Console",
  "beforeMeta": "دليل فهرسة متجر زد: خريطة الموقع، وإثبات الملكية في Search Console، وإرسال الخريطة، وقراءة أسباب عدم الفهرسة، والفرق بين الزحف والفهرسة.",
  "keyword": "فهرسة متجر زد في جوجل",
  "intent": "معلوماتية مشكلة",
  "proposedTitle": "فهرسة متجر زد في جوجل: خريطة الموقع وSearch Console",
  "proposedMeta": "منتجات متجر زد لا تظهر في جوجل؟ أرسل خريطة الموقع، أثبت الملكية في Search Console، واقرأ سبب عدم الفهرسة قبل تعديل المحتوى. اتبع الخطوات بالترتيب الصحيح",
  "reason": "الحالي جيد؛ الميتا تبدأ بالمشكلة",
  "priority": "متوسطة"
 },
 {
  "url": "/blog/zid-hide-store-from-search/",
  "path": "blog/zid-hide-store-from-search/index.html",
  "type": "article",
  "slug": "zid-hide-store-from-search",
  "category": "",
  "h1": "المتجر مخفي عن محركات البحث في زد: كيف تتأكد",
  "beforeTitle": "إخفاء المتجر من محركات البحث في زد: الخطوات والتأكد",
  "beforeMeta": "دليل إعداد إخفاء المتجر من محركات البحث في زد: خطوات التفعيل، وعلامة تعطيل الفهرسة التي تؤكد الإعداد، والفرق بينه وبين robots.txt، وكيف تعيد الظهور.",
  "keyword": "إخفاء المتجر من محركات البحث في زد",
  "intent": "معلوماتية إعداد",
  "proposedTitle": "إخفاء متجر زد من محركات البحث: التفعيل وإعادة الظهور",
  "proposedMeta": "تريد إخفاء متجر زد أثناء التجهيز أو إعادته لجوجل بعد الإطلاق؟ اعرف خطوات الإعداد وعلامة تعطيل الفهرسة والفرق عن robots.txt. راجع الإعداد قبل الإطلاق",
  "reason": "يغطي نيتي الإخفاء والإظهار",
  "priority": "متوسطة"
 },
 {
  "url": "/blog/zid-product-description/",
  "path": "blog/zid-product-description/index.html",
  "type": "article",
  "slug": "zid-product-description",
  "category": "",
  "h1": "وصف المنتج في زد: ما تكتبه في كل حقل",
  "beforeTitle": "وصف المنتج في زد: ما تكتبه في كل حقل",
  "beforeMeta": "دليل حقول صفحة المنتج في زد: الاسم، والوصف المختصر والتفصيلي، وعنوان الصفحة ووصفها والرابط والكلمات المفتاحية، وما يُحفظ تلقائيًا.",
  "keyword": "وصف المنتج في زد",
  "intent": "معلوماتية تجارية",
  "proposedTitle": "وصف المنتج في زد: اكتب صفحة تظهر وتبيع في جوجل",
  "proposedMeta": "منتجك في زد لا يظهر أو لا يقنع العميل؟ اعرف ما تكتبه في الاسم والوصف المختصر والتفصيلي وحقول السيو والرابط والصور، وما يحتاج حفظاً يدوياً. ابدأ بالحقل الأهم",
  "reason": "يربط الحقول بالظهور والبيع",
  "priority": "متوسطة"
 },
 {
  "url": "/blog/zid-shipping-methods/",
  "path": "blog/zid-shipping-methods/index.html",
  "type": "article",
  "slug": "zid-shipping-methods",
  "category": "",
  "h1": "الشحن في زد: كيف تضبط طرق التوصيل قبل أول طلب",
  "beforeTitle": "الشحن في زد: الطرق والمناطق والأسعار | مصطفى محمد",
  "beforeMeta": "الشحن في زد من اللوجستيات إلى صفحة الدفع: الطرق الأربع، والفرق بين لوجستيات زد والشحن المخصص، والمخزن والمناطق والأسعار.",
  "keyword": "الشحن في زد",
  "intent": "معلوماتية تشغيلية",
  "proposedTitle": "الشحن في زد: ضبط طرق التوصيل والمناطق والأسعار",
  "proposedMeta": "قبل أول طلب في متجر زد، اضبط طرق الشحن والمناطق والأسعار والمخزن حتى لا يختفي خيار التوصيل عند الدفع أو تخسر في كل طلب. راجع الإعدادات خطوة بخطوة",
  "reason": "نتيجة تشغيلية وتجارية أوضح",
  "priority": "منخفضة"
 },
 {
  "url": "/blog/salla-multiple-markets/",
  "path": "blog/salla-multiple-markets/index.html",
  "type": "article",
  "slug": "salla-multiple-markets",
  "category": "",
  "h1": "الأسواق المتعددة في سلة: كيف تبيع في أكثر من سوق",
  "beforeTitle": "الأسواق المتعددة في سلة: إعداد الشحن والدفع",
  "beforeMeta": "دليل الأسواق المتعددة في سلة: التفعيل، والأقسام الثمانية لكل سوق، وما تراجعه في الشحن والدفع والفروع قبل إطلاق سوق جديد.",
  "keyword": "الأسواق المتعددة في سلة",
  "intent": "معلوماتية تجارية",
  "proposedTitle": "الأسواق المتعددة في سلة: البيع في أكثر من دولة دون أخطاء",
  "proposedMeta": "تريد البيع من متجر سلة في أكثر من سوق؟ راجع التفعيل والشحن والدفع والفروع والعملات قبل إطلاق كل سوق حتى لا تتوقف الطلبات. اتبع قائمة الإعداد العملية",
  "reason": "فايدة التوسع ومخاطر الإطلاق",
  "priority": "منخفضة"
 },
 {
  "url": "/blog/salla-cash-on-delivery/",
  "path": "blog/salla-cash-on-delivery/index.html",
  "type": "article",
  "slug": "salla-cash-on-delivery",
  "category": "",
  "h1": "الدفع عند الاستلام في سلة: التفعيل والشروط ومتابعة التحصيل",
  "beforeTitle": "الدفع عند الاستلام في سلة: التفعيل والشروط | مصطفى محمد",
  "beforeMeta": "كيف تفعّل الدفع عند الاستلام في سلة: الحد الأدنى والأقصى لقيمة الطلب والوزن، المنتجات المستثناة، وتفعيله لكل شركة شحن.",
  "keyword": "الدفع عند الاستلام في سلة",
  "intent": "معلوماتية تشغيلية",
  "proposedTitle": "الدفع عند الاستلام في سلة: التفعيل والشروط والتحصيل",
  "proposedMeta": "فعّل الدفع عند الاستلام في متجر سلة بالحدود الصحيحة لقيمة الطلب والوزن والمنتجات وشركات الشحن، وتابع التحصيل دون طلبات عالقة. راجع الإعدادات الآن",
  "reason": "يضيف التحصيل وهو قرار صاحب المتجر",
  "priority": "منخفضة"
 },
 {
  "url": "/blog/shopify-cash-on-delivery/",
  "path": "blog/shopify-cash-on-delivery/index.html",
  "type": "article",
  "slug": "shopify-cash-on-delivery",
  "category": "",
  "h1": "الدفع عند الاستلام في شوبيفاي: الإعداد والتحصيل",
  "beforeTitle": "الدفع عند الاستلام في شوبيفاي: الإعداد والتحصيل",
  "beforeMeta": "دليل تفعيل الدفع عند الاستلام في شوبيفاي كطريقة دفع يدوية: الخطوات من الإعدادات، وما يراه العميل، وكيف تُعلّم الطلب مدفوعًا بعد التحصيل، والأخطاء الشائعة.",
  "keyword": "الدفع عند الاستلام في شوبيفاي",
  "intent": "معلوماتية تشغيلية",
  "proposedTitle": "الدفع عند الاستلام في شوبيفاي: التفعيل والتحصيل الصحيح",
  "proposedMeta": "فعّل الدفع عند الاستلام في شوبيفاي كطريقة يدوية، واعرف ما يراه العميل وكيف تعلّم الطلب مدفوعاً بعد التحصيل دون أخطاء محاسبية. اتبع خطوات الإعداد الآن",
  "reason": "الحالي جيد؛ تحسين فايدة بسيط",
  "priority": "منخفضة"
 },
 {
  "url": "/blog/salla-branches-warehouses/",
  "path": "blog/salla-branches-warehouses/index.html",
  "type": "article",
  "slug": "salla-branches-warehouses",
  "category": "",
  "h1": "المستودعات في المتاجر الإلكترونية: دورها وتجهيز الطلبات في سلة",
  "beforeTitle": "المستودعات في سلة: إعداد الفروع وتجهيز الطلبات | مصطفى محمد",
  "beforeMeta": "كيف تضبط فروع ومستودعات متجر سلة: الموقع على الخريطة، المخزون، مدة التجهيز، ولماذا يُسند الطلب إلى فرع غير الذي يجهّزه.",
  "keyword": "فروع ومستودعات سلة",
  "intent": "معلوماتية تشغيلية",
  "proposedTitle": "فروع ومستودعات سلة: إسناد الطلبات وتجهيزها دون تأخير",
  "proposedMeta": "طلبات متجر سلة تُسند لفرع خطأ أو تتأخر في التجهيز؟ اضبط الفروع والمستودعات والمخزون ومدة التجهيز والموقع على الخريطة بالترتيب الصحيح. راجع إعدادات متجرك",
  "reason": "يبدأ بالمشكلة التشغيلية لا التعريف",
  "priority": "منخفضة"
 },
 {
  "url": "/blog/salla-payment-methods-activation/",
  "path": "blog/salla-payment-methods-activation/index.html",
  "type": "article",
  "slug": "salla-payment-methods-activation",
  "category": "",
  "h1": "توثيق متجر سلة: وثيقة العمل الحر أو سجل تجاري لمتجر إلكتروني، وكيف تفعّل طرق الدفع",
  "beforeTitle": "توثيق متجر سلة: الوثيقة المطلوبة وتفعيل الدفع | مصطفى محمد",
  "beforeMeta": "ما الوثيقة التي يحتاجها توثيق متجر سلة، وثيقة عمل حر أو سجل تجاري، وما يلزم بعدها لتفعيل بوابات الدفع، والاسم الذي يراه العميل.",
  "keyword": "توثيق متجر سلة",
  "intent": "معلوماتية تشغيلية",
  "proposedTitle": "توثيق متجر سلة وتفعيل الدفع: الوثيقة المطلوبة خطوة بخطوة",
  "proposedMeta": "وثيقة عمل حر أم سجل تجاري لتوثيق متجر سلة؟ اعرف المطلوب لنشاطك، ثم فعّل بوابات الدفع وراجع الاسم الذي يراه العميل عند الشراء. ابدأ بالوثيقة الصحيحة",
  "reason": "سؤال القرار في بداية الميتا",
  "priority": "متوسطة"
 },
 {
  "url": "/blog/salla-shipping-companies/",
  "path": "blog/salla-shipping-companies/index.html",
  "type": "article",
  "slug": "salla-shipping-companies",
  "category": "",
  "h1": "شركات الشحن للمتاجر: كيف تختار الأنسب وتضبطها في سلة؟",
  "beforeTitle": "شركات الشحن في سلة: كيف تختارها وتضبطها | مصطفى محمد",
  "beforeMeta": "قارن شركات الشحن بتغطية المدن والرسوم والدفع عند الاستلام، ثم اضبط ظهور كل شركة حسب الفرع والمدينة حتى لا تظهر خيارات لا تصل.",
  "keyword": "شركات الشحن في سلة",
  "intent": "مقارنة تشغيلية",
  "proposedTitle": "شركات الشحن في سلة: الاختيار والضبط حسب المدينة والفرع",
  "proposedMeta": "خيار الشحن لا يظهر لعميلك أو يظهر لمدينة لا تصلها الشركة؟ قارن التغطية والرسوم والدفع عند الاستلام، واضبط كل شركة حسب الفرع والمدينة. راجع إعدادات الشحن",
  "reason": "مشكلة ظاهرة عند الدفع",
  "priority": "منخفضة"
 },
 {
  "url": "/blog/salla-shipping-labels/",
  "path": "blog/salla-shipping-labels/index.html",
  "type": "article",
  "slug": "salla-shipping-labels",
  "category": "",
  "h1": "بوليصة الشحن للمتاجر: معناها وتكلفتها وطريقة إصدارها في سلة",
  "beforeTitle": "بوليصة الشحن في سلة: المعنى والتكلفة والإصدار | مصطفى محمد",
  "beforeMeta": "ما بوليصة الشحن، والفرق بينها وبين رسوم التوصيل، وكيف تُحتسب تكلفتها وتُصدر من سلة، وماذا تفعل إذا تأخر تتبع الشحنة عند العميل.",
  "keyword": "بوليصة الشحن في سلة",
  "intent": "معلوماتية تشغيلية",
  "proposedTitle": "بوليصة الشحن في سلة: التكلفة والإصدار وحل مشاكل التتبع",
  "proposedMeta": "بوليصة شحن سلة لا تُصدر أو تتبعها متأخر؟ اعرف معناها والفرق عن رسوم التوصيل وكيف تُحتسب وتُصدر، وما تراجعه عند تعطل الطلب. اتبع خطوات الإصدار الصحيحة",
  "reason": "مشكلة وحل بدل تعريف فقط",
  "priority": "منخفضة"
 },
 {
  "url": "/blog/woocommerce-shipping-label/",
  "path": "blog/woocommerce-shipping-label/index.html",
  "type": "article",
  "slug": "woocommerce-shipping-label",
  "category": "",
  "h1": "بوليصة الشحن في الووكومرس: الإصدار والطباعة والتتبع",
  "beforeTitle": "بوليصة الشحن في الووكومرس: الإصدار والطباعة والتتبع",
  "beforeMeta": "بوليصة الشحن في الووكومرس: من لوحة الطلب إلى الطباعة، وما تحتاجه أداة البوليصات، ونماذج الجمارك، وكيف يصل رقم التتبع إلى العميل.",
  "keyword": "بوليصة الشحن في ووكومرس",
  "intent": "معلوماتية تشغيلية",
  "proposedTitle": "بوليصة الشحن في ووكومرس: الإصدار والطباعة والتتبع",
  "proposedMeta": "أصدر بوليصة الشحن في ووكومرس من صفحة الطلب، واطبعها وأرسل رقم التتبع للعميل، مع ما تحتاجه الأداة ونماذج الجمارك عند الشحن الدولي. راجع خطوات الإعداد",
  "reason": "الحالي جيد؛ ميتا بصيغة فعل وفايدة",
  "priority": "منخفضة"
 }
];
var SITE_CONTENT_DEFAULT={
 "homepage": {
  "eyebrow": "مصطفى محمد · أخصائي SEO",
  "h1": "سيو يرفع ظهور متجرك الإلكتروني أو موقع خدماتك في جوجل",
  "lede": "أخصائي SEO للمتاجر الإلكترونية ومواقع الخدمات. أساعد المتاجر الإلكترونية ومواقع الشركات والخدمات على الظهور في نتائج البحث بسيو تقني وبحث كلمات مفتاحية ومحتوى مبني على نية البحث. خبرة في أسواق السعودية والإمارات والأردن والكويت وقطر، وخلفية برمجية من دراسة نظم المعلومات والعمل على .NET.",
  "primaryCtaUrl": "https://wa.me/201036009578?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85%20%D8%B9%D9%84%D9%8A%D9%83%D9%85%D8%8C%20%D8%B1%D8%A3%D9%8A%D8%AA%20%D9%85%D9%88%D9%82%D8%B9%D9%83%20%D9%88%D8%A3%D8%B1%D9%8A%D8%AF%20%D9%85%D8%B9%D8%B1%D9%81%D8%A9%20%D8%A7%D9%84%D9%85%D8%B2%D9%8A%D8%AF%20%D8%B9%D9%86%20%D8%AE%D8%AF%D9%85%D8%A7%D8%AA%20%D8%A7%D9%84%D8%B3%D9%8A%D9%88",
  "primaryCtaLabel": "تواصل معنا الآن",
  "secondaryCtaUrl": "https://www.linkedin.com/in/mostafamohamed-seo",
  "secondaryCtaLabel": "تابعني على لينكد إن",
  "portraitAlt": "صورة مصطفى محمد، أخصائي SEO، بالبدلة السوداء",
  "portraitName": "مصطفى محمد",
  "portraitRole": "أخصائي SEO · نظم معلومات، جامعة المنصورة",
  "contactHeading": "هل لديك متجر إلكتروني أو موقع خدمات يحتاج إلى تحسين؟",
  "contactBody": "أرسل رابط موقعك وأخبرني بهدفك، وسأراجعه وأوضح لك من أين نبدأ."
 },
 "services": {
  "heading": "ما الذي أقدمه",
  "intro": "خدمات سيو تغطي الجانب التقني والمحتوى والقياس، إضافة إلى إنشاء وتصميم المتاجر والمواقع والهوية البصرية، والظهور في إجابات جوجل وأدوات الذكاء الاصطناعي.",
  "items": [
   {
    "title": "سيو المتاجر الإلكترونية",
    "body": "تحسين متاجر سلة وزد وشوبيفاي ووردبريس: صفحات المنتجات والأقسام وهيكل المتجر.",
    "icon": "store",
    "featured": false
   },
   {
    "title": "سيو مواقع الخدمات",
    "body": "تحسين صفحات الخدمات وهيكل الموقع وصفحات التواصل لمواقع الشركات والأنشطة الخدمية.",
    "icon": "briefcase-business",
    "featured": false
   },
   {
    "title": "بحث الكلمات المفتاحية",
    "body": "تحليل نية البحث، واكتشاف الفرص وفجوات الكلمات مقارنة بالمنافسين.",
    "icon": "key-round",
    "featured": false
   },
   {
    "title": "السيو التقني",
    "body": "فحص الزحف والفهرسة والروابط المكسورة والمحتوى المكرر، وإدارة Sitemap وRobots.txt.",
    "icon": "wrench",
    "featured": false
   },
   {
    "title": "استراتيجية المحتوى",
    "body": "خطط مقالات مبنية على الكلمات المفتاحية وتحليل المنافسين ونية الباحث.",
    "icon": "file-text",
    "featured": false
   },
   {
    "title": "Schema Markup",
    "body": "إضافة البيانات المنظمة وربطها عبر Google Tag Manager.",
    "icon": "braces",
    "featured": false
   },
   {
    "title": "التقارير والقياس",
    "body": "ربط ومتابعة Search Console وGA4 وGTM، وتقارير شهرية مفصلة بـ Excel.",
    "icon": "chart-no-axes-combined",
    "featured": false
   },
   {
    "title": "إنشاء وتصميم متاجر ومواقع",
    "body": "أبني متجرك أو موقعك من البداية ليبيع ويتواصل، لا ليبدو جميلًا فقط: بنية صفحات وتصنيفات واضحة، تجربة شراء سهلة من الجوال، وتهيئة SEO أساسية أثناء البناء حتى لا تحتاج إعادة ترتيب بعد الإطلاق. أعمل على سلة وزد وشوبيفاي وووردبريس.",
    "icon": "layout-template",
    "featured": true
   },
   {
    "title": "لوجو وهوية بصرية وبنرات",
    "body": "أصمم اللوجو والهوية البصرية والبنرات بما يخدم متجرك أو موقعك فعليًا: ألوان وخطوط متناسقة، بنرات أقسام وعروض واضحة الرسالة، وتطبيق الهوية على واجهة المتجر أو الموقع بحيث يتعرف عليك العميل من أول نظرة ويكمل الشراء أو التواصل بسهولة.",
    "icon": "palette",
    "featured": true
   },
   {
    "title": "SEO وAEO وGEO وE-E-A-T",
    "body": "أحسّن ظهورك في جوجل (SEO)، وفي الإجابات المباشرة ومحركات الإجابة (AEO)، وفي نتائج واقتباسات أدوات الذكاء الاصطناعي (GEO)، مع تقوية إشارات الخبرة والتجربة والموثوقية (E-E-A-T): محتوى يجيب عن أسئلة عميلك مباشرة، بيانات منظمة متسقة، ومؤلف وتواريخ ومصادر واضحة.",
    "icon": "sparkles",
    "featured": true
   }
  ]
 },
 "faqs": [
  {
   "q": "من هو مصطفى محمد؟",
   "a": "مصطفى محمد أخصائي SEO للمتاجر الإلكترونية ومواقع الخدمات. خريج كلية الحاسبات والمعلومات، قسم نظم المعلومات، جامعة المنصورة (دفعة 2024). يعمل في السيو على مشاريع متاجر إلكترونية ومواقع خدمات، تشمل عمل فريلانس."
  },
  {
   "q": "ما الأسواق التي عمل عليها؟",
   "a": "عمل على أسواق السعودية والإمارات والأردن والكويت وقطر، في مشاريع متاجر ومواقع خدمات، منها عمل فريلانس."
  },
  {
   "q": "ما المنصات التي يتخصص فيها؟",
   "a": "متاجر إلكترونية ومواقع خدمات على سلة وزد وشوبيفاي ووردبريس (مع Elementor وYoast SEO وRank Math وووكومرس). كما يبني متاجر إلكترونية ومواقع خدمية على هذه المنصات."
  },
  {
   "q": "ما الأدوات التي يستخدمها؟",
   "a": "Semrush وAhrefs وGoogle Keyword Planner وScreaming Frog وGoogle Search Console وGA4 وGoogle Tag Manager."
  },
  {
   "q": "هل لديه خلفية برمجية؟",
   "a": "نعم. درس نظم المعلومات وعمل فترة على .NET، وهذا يساعده في فهم الجانب التقني للمواقع وتنفيذ تحسينات السيو التقني."
  },
  {
   "q": "هل تصمم اللوجو والهوية البصرية والبنرات أيضًا؟",
   "a": "نعم. أصمم اللوجو والهوية البصرية والبنرات، وأطبقها على واجهة المتجر أو الموقع بحيث تكون الرسالة واضحة من أول شاشة وتخدم الشراء أو التواصل، لا مجرد شكل جميل."
  },
  {
   "q": "ما الفرق بين SEO وAEO وGEO؟",
   "a": "SEO يحسّن ظهور صفحاتك في نتائج بحث جوجل. AEO يجهّز محتواك للإجابات المباشرة ومحركات الإجابة. GEO يجهّزه ليُفهم ويُقتبس في إجابات أدوات الذكاء الاصطناعي. الثلاثة يكملون بعضهم، وأبني العمل عليهم معًا مع تقوية إشارات E-E-A-T."
  },
  {
   "q": "هل الأفضل أبني المتجر أولًا ثم أبدأ SEO؟",
   "a": "الأفضل أن تُراعى أساسيات SEO أثناء البناء نفسه — البنية والعناوين والروابط الداخلية والبيانات المنظمة — ثم تستمر خطة التحسين بعد الإطلاق. هكذا تتجنب إعادة ترتيب المتجر بعد أشهر من تشغيله."
  },
  {
   "q": "كيف أتواصل معه؟",
   "a": "عبر زر واتساب في الموقع أو البريد mostafamohamed7512@gmail.com."
  }
 ],
 "testimonials": [
  {
   "quote": "ما تحقق حتى الآن هو بفضل الله ثم بتعاونكم وإخلاصكم، ونسأل الله أن يستمر هذا النجاح ويكبر أكثر وأكثر… فخور بكم وبكل خطوة نحققها معاً، والقادم أجمل بإذن الله.",
   "name": "عميل",
   "role": "صاحب متجر إلكتروني"
  },
  {
   "quote": "بخالص الشكر والتقدير على ما بذلتموه من جهود صادقة، وعمل متقن، ومتابعة مستمرة، كان لها أثر كبير في نجاح أعمالنا… على حسن تعاملهم، وسرعة استجابتهم، وحرصهم الدائم على تقديم الأفضل.",
   "name": "رسالة شكر",
   "role": "من عميل"
  }
 ]
};

/* ---------- unified publish + Title/Meta manager (36 URLs) ---------- */
store.titleMeta=store.titleMeta||{};
var titleMetaCurrent={};
var SITE_ORIGIN='https://mostafa-mohamed-seo.github.io';
var SITEMAP_PAGE_URLS=['/','/en/','/seo-services/','/salla/','/zid/','/shopify/','/woocommerce/','/blog/','/blog/category/salla/','/blog/category/zid/','/blog/category/shopify/','/blog/category/woocommerce/','/blog/category/ecommerce-seo/'];
var PROTECTED_SITEMAP_URLS={'/':1,'/seo-services/':1,'/blog/':1,'/salla/':1,'/zid/':1};
function todayISO(){return new Date().toISOString().slice(0,10)}
function arabicDate(iso){try{return new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(iso+'T00:00:00Z'))}catch(e){return iso}}
function cloneJson(x){return JSON.parse(JSON.stringify(x))}
function repoFiles(paths){
 var uniq=[];paths.forEach(function(p){if(uniq.indexOf(p)<0)uniq.push(p)});
 return Promise.all(uniq.map(function(p){return getRepoFile(p).then(function(f){return [p,f.content]}).catch(function(e){if(/404|Not Found/i.test(e.message))return [p,null];throw e})}))
 .then(function(rows){var map={};rows.forEach(function(r){map[r[0]]=r[1]});return map});
}
function changedOnly(before,updates){
 return updates.filter(function(f){return before[f.path]!==f.content});
}
function commitFiles(files,message){
 if(!token())return Promise.reject(new Error('حط توكن GitHub في الإعدادات الأول'));
 var byPath={};files.forEach(function(f){byPath[f.path]=f});
 var list=Object.keys(byPath).map(function(p){return byPath[p]});
 if(!list.length)return Promise.resolve(null);
 var headSha,headTree;
 return gh('/repos/'+OWNER+'/'+REPO+'/git/ref/heads/'+BRANCH).then(function(ref){headSha=ref.object.sha;return gh('/repos/'+OWNER+'/'+REPO+'/git/commits/'+headSha)})
 .then(function(head){headTree=head.tree.sha;
   var entries=[];
   function chunk(i){
     if(i>=list.length)return Promise.resolve(entries);
     return Promise.all(list.slice(i,i+8).map(function(f){
       if(f.content===null)return Promise.resolve({path:f.path,mode:'100644',type:'blob',sha:null});
       var content=f.encoding==='base64'?f.content:b64u(f.content);
       return gh('/repos/'+OWNER+'/'+REPO+'/git/blobs',{method:'POST',body:JSON.stringify({content:content,encoding:'base64'})})
         .then(function(blob){return {path:f.path,mode:'100644',type:'blob',sha:blob.sha}});
     })).then(function(rows){entries=entries.concat(rows);return chunk(i+8)});
   }
   return chunk(0);
 })
 .then(function(entries){return gh('/repos/'+OWNER+'/'+REPO+'/git/trees',{method:'POST',body:JSON.stringify({base_tree:headTree,tree:entries})})})
 .then(function(tree){return gh('/repos/'+OWNER+'/'+REPO+'/git/commits',{method:'POST',body:JSON.stringify({message:message,parents:[headSha],tree:tree.sha})})})
 .then(function(c){return gh('/repos/'+OWNER+'/'+REPO+'/git/refs/heads/'+BRANCH,{method:'PATCH',body:JSON.stringify({sha:c.sha,force:false})}).then(function(){return c.sha})});
}
function tmDraft(item){return store.titleMeta[item.url]||{title:item.proposedTitle,description:item.proposedMeta}}
function tmItemByUrl(url){return TITLE_META_ITEMS.filter(function(x){return x.url===url})[0]}
function tmTypeLabel(t){return t==='article'?'مقال':(t==='category'?'تصنيف':'صفحة')}
function tmStatus(item){
 var cur=titleMetaCurrent[item.url],d=tmDraft(item);
 if(!cur)return 'لم تُقرأ الحالية بعد';
 return (cur.title===d.title&&cur.description===d.description)?'مطبقة على الموقع':'تحتاج نشر';
}
function renderTitleMeta(){
 var box=$('#dash-title-meta-list');if(!box)return;
 var filter=($('#dash-tm-filter')||{}).value||'all';
 var rows=TITLE_META_ITEMS.filter(function(item){
   if(filter==='all')return true;
   if(filter==='changed')return tmStatus(item)==='تحتاج نشر';
   return item.type===filter;
 });
 var changed=TITLE_META_ITEMS.filter(function(x){return tmStatus(x)==='تحتاج نشر'}).length;
 var summary=$('#dash-tm-summary');
 if(summary)summary.innerHTML='<div class="dash-list-item"><b>'+TITLE_META_ITEMS.length+' رابطاً</b><small>8 صفحات + 5 تصنيفات + 23 مقالاً · تحتاج نشر الآن: '+changed+' · النشر بتوكنك المحلي ويحدّث OG/Twitter وSchema وبيانات المقالات والخرائط وllms.</small></div>';
 box.innerHTML=rows.map(function(item){
  var d=tmDraft(item),cur=titleMetaCurrent[item.url];
  return '<article class="dash-item tm-item" data-tm-url="'+esc(item.url)+'">'+
   '<div class="dash-item-head"><strong><a href="'+esc(item.url)+'" target="_blank" rel="noopener" dir="ltr">'+esc(item.url)+'</a></strong><span class="tm-badge" data-tm-status>'+esc(tmTypeLabel(item.type))+' · أولوية '+esc(item.priority)+' · '+esc(tmStatus(item))+'</span></div>'+
   '<p class="tm-meta"><b>الكلمة:</b> '+esc(item.keyword)+' &nbsp; <b>النية:</b> '+esc(item.intent)+'<br><b>سبب التحسين:</b> '+esc(item.reason)+'</p>'+
   '<div class="tm-current"><b>الحالي على الموقع</b>'+(cur?'<small>Title: '+esc(cur.title)+'<br>Meta: '+esc(cur.description)+'</small>':'<small>اضغط «قراءة الحالي من الموقع».</small>')+'</div>'+
   '<details class="tm-before"><summary>قبل التحسين (من ملف المقترحات)</summary><small>Title: '+esc(item.beforeTitle)+'<br>Meta: '+esc(item.beforeMeta)+'</small></details>'+
   '<div class="field"><label>Title القابل للتعديل <span class="hint" data-tm-title-count>'+d.title.length+' حرف</span></label><input type="text" data-tm-title value="'+esc(d.title)+'"></div>'+
   '<div class="field"><label>Meta Description القابلة للتعديل <span class="hint" data-tm-meta-count>'+d.description.length+' حرف</span></label><textarea rows="3" data-tm-meta>'+esc(d.description)+'</textarea></div>'+
   '<div class="dash-actions"><button type="button" class="btn btn-p btn-sm" data-tm-publish>نشر دي بس بتوكني</button><button type="button" class="btn btn-o btn-sm" data-tm-reset>إعادة للمقترح</button></div>'+
  '</article>';
 }).join('')||'<div class="dash-list-item">لا توجد عناصر في هذا الفلتر.</div>';
}
function loadTitleMetaCurrent(){
 var btn=$('#dash-tm-load');if(btn){btn.disabled=true;btn.textContent='جارٍ قراءة 36 رابطاً…'}
 return Promise.allSettled(TITLE_META_ITEMS.map(function(item){
   return fetchText(item.url).then(function(html){var d=parseHtml(html);var m=d.querySelector('meta[name="description"]');
     titleMetaCurrent[item.url]={title:d.title||'',description:m?m.getAttribute('content')||'':''};});
 })).then(function(){renderTitleMeta();if(btn){btn.disabled=false;btn.textContent='قراءة الحالي من الموقع'}toast('اتقرأ الحالي من الموقع ✓','ok')});
}
function htmlTitleMeta(html){
 var t=(html.match(/<title>([\s\S]*?)<\/title>/i)||[])[1]||'';
 var d=(html.match(/<meta name="description" content="([^"]*)"/i)||[])[1]||'';
 var dec=function(x){var e=document.createElement('textarea');e.innerHTML=x;return e.value};
 return {title:dec(t),description:dec(d)};
}
function applySeoToHtml(html,item,title,desc){
 var old=htmlTitleMeta(html);
 var out=html.replace(/<title>[\s\S]*?<\/title>/i,'<title>'+esc(title)+'</title>');
 out=replaceMeta(out,'name','description',desc);
 out=replaceMeta(out,'property','og:title',title);
 out=replaceMeta(out,'property','og:description',desc);
 out=replaceMeta(out,'name','twitter:title',title);
 out=replaceMeta(out,'name','twitter:description',desc);
 out=syncPageSchema(out,title,desc,old.description,item.path);
 if(item.type==='category'||item.url==='/blog/'){
   var base=title.replace(/\s*\|\s*مصطفى محمد$/,'').replace(/\s*-\s*صفحة\s*[٠-٩0-9]+$/,'');
   out=out.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/,function(_,open,text,close){
     try{var data=JSON.parse(text);(data['@graph']||[data]).forEach(function(n){if(n['@type']==='Blog'){n.name=base;n.description=desc}});return open+JSON.stringify(data).replace(/</g,'\\u003c')+close}catch(e){return open+text+close}
   });
 }
 if(item.type==='article'){
   var now=new Date().toISOString();
   out=replaceMeta(out,'property','article:modified_time',now);
   if(old.description&&out.indexOf('>'+esc(old.description)+'<')>=0)out=out.replace('>'+esc(old.description)+'<','>'+esc(desc)+'<');
   else if(old.description&&out.indexOf('>'+old.description+'<')>=0)out=out.replace('>'+old.description+'<','>'+esc(desc)+'<');
   out=out.replace(/آخر تحديث\s+[^<·]+/,function(m){return 'آخر تحديث '+arabicDate(todayISO())+' '});
 }
 return out;
}
function updateArticleJsonText(text,title,desc){
 var data=JSON.parse(text);
 function setField(src,field,value){
   var re=new RegExp('("'+field+'"\\s*:\\s*)"(?:\\\\.|[^"\\\\])*"');
   if(re.test(src))return src.replace(re,'$1'+JSON.stringify(value));
   return src.replace(/^\{/, '{\n  "'+field+'": '+JSON.stringify(value)+',');
 }
 var out=setField(text,'seoTitle',title);
 out=setField(out,'description',desc);
 out=setField(out,'updated',new Date().toISOString());
 data.seoTitle=title;data.description=desc;data.updated=new Date().toISOString();
 return {text:out,data:data};
}
function parseSitemapEntries(xml){
 var out=[],re=/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g,m;
 while((m=re.exec(xml||'')))out.push({url:m[1],path:m[1].indexOf(SITE_ORIGIN)===0?m[1].slice(SITE_ORIGIN.length):m[1],lastmod:m[2]||''});
 return out;
}
function seoPath(u){var v=String(u||'').trim();if(v.indexOf(SITE_ORIGIN)===0)v=v.slice(SITE_ORIGIN.length);if(v&&v.charAt(0)!=='/')v='/'+v;return v}
function pagesSitemapXml(existing,controls,changedUrls,opts){
 opts=opts||{};
 var cats=opts.categories||window.MSEO.BLOG_CATS;
 var customPages=opts.pages||[];
 var dynamicUrls=['/','/en/','/seo-services/','/salla/','/zid/','/shopify/','/woocommerce/','/blog/']
   .concat(cats.map(function(c){return '/blog/category/'+c.slug+'/'}))
   .concat(customPages.filter(function(x){return x.status==='published'}).map(function(x){return '/'+x.slug+'/'}));
 var old={};parseSitemapEntries(existing).forEach(function(e){old[e.path]=e.lastmod});
 var excluded={};((controls&&controls.excludedUrls)||[]).forEach(function(u){excluded[seoPath(u)]=1});
 var changed={};(changedUrls||[]).forEach(function(u){changed[seoPath(u)]=1});
 var urls=dynamicUrls.filter(function(u,i){return !excluded[u]&&dynamicUrls.indexOf(u)===i});
 var seen={};urls.forEach(function(u){seen[u]=1});
 ((controls&&controls.extraUrls)||[]).forEach(function(x){var p=seoPath(x&&x.url);if(p&&!/^\/blog\/[a-z0-9-]+\/$/.test(p)&&!excluded[p]&&!seen[p]){urls.push(p);seen[p]=1;if(x.lastmod)old[p]=x.lastmod}});
 var lines=urls.map(function(u){return '<url><loc>'+SITE_ORIGIN+u+'</loc><lastmod>'+(changed[u]?todayISO():(old[u]||todayISO()))+'</lastmod></url>'});
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+lines.join('\n')+'\n</urlset>\n';
}
function sitemapIndexFromMaps(pagesXml,articlesXml){
 function maxDate(xml){var ds=parseSitemapEntries(xml).map(function(e){return e.lastmod}).filter(Boolean).sort();return ds[ds.length-1]||todayISO()}
 return '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
 '<sitemap><loc>'+SITE_ORIGIN+'/sitemap/pages.xml</loc><lastmod>'+maxDate(pagesXml)+'</lastmod></sitemap>\n'+
 '<sitemap><loc>'+SITE_ORIGIN+'/sitemap/articles.xml</loc><lastmod>'+maxDate(articlesXml)+'</lastmod></sitemap>\n</sitemapindex>\n';
}
function jsSingleQuoted(s){return String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'")}
function publishTitleMeta(list){
 if(!token())return Promise.reject(new Error('حط توكن GitHub في الإعدادات الأول'));
 var articleItems=TITLE_META_ITEMS.filter(function(x){return x.type==='article'});
 var paths=list.map(function(x){return x.item.path})
  .concat(articleItems.map(function(x){return 'content/articles/'+x.slug+'.json'}))
  .concat(['blog/index.html','blog/page/2/index.html','blog/page/3/index.html','salla/index.html','admin/app.js','llms.txt','robots.txt','sitemap.xml','sitemap/index.xml','sitemap/pages.xml','sitemap/articles.xml','content/seo-controls.json','content/categories.json','content/pages.json'])
  .concat(window.MSEO.BLOG_CATS.map(function(c){return 'blog/category/'+c.slug+'/index.html'}));
 var before,controls={excludedUrls:[],extraUrls:[]};
 return repoFiles(paths).then(function(map){
  before=map;
  try{controls=JSON.parse(before['content/seo-controls.json']||'{"excludedUrls":[],"extraUrls":[]}')}catch(e){}
  return window.MSEO.assets();
 }).then(function(A){
  var updates=[],byPath={};
  function put(path,content){byPath[path]={path:path,content:content}}
  var edited={};list.forEach(function(x){edited[x.item.url]=x});
  var articles=articleItems.map(function(item){
    var text=before['content/articles/'+item.slug+'.json'];
    var data=JSON.parse(text);
    if(edited[item.url]){
      var upd=updateArticleJsonText(text,edited[item.url].title,edited[item.url].description);
      put('content/articles/'+item.slug+'.json',upd.text);data=upd.data;
    }
    return data;
  });
  list.forEach(function(x){
    if(x.item.url==='/blog/')return; // regenerated below, then applied
    put(x.item.path,applySeoToHtml(before[x.item.path],x.item,x.title,x.description));
  });
  var blogEdit=edited['/blog/'];
  var blogHtml=window.MSEO.blogIndexHtml(articles,A,1);
  if(blogEdit)blogHtml=applySeoToHtml(blogHtml,blogEdit.item,blogEdit.title,blogEdit.description);
  put('blog/index.html',blogHtml);
  var pagination=window.MSEO.paginationFiles(articles,A);
  Object.keys(pagination).forEach(function(path){
    var html=pagination[path];
    if(blogEdit&&path.indexOf('blog/page/')===0){
      var page=path.match(/page\/(\d+)\//)[1];
      var digits={'2':'٢','3':'٣','4':'٤','5':'٥'};
      var base=blogEdit.title.replace(/\s*\|\s*مصطفى محمد$/,'');
      html=applySeoToHtml(html,blogEdit.item,base+' - صفحة '+(digits[page]||page)+' | مصطفى محمد',blogEdit.description);
    }
    var catEdit=list.filter(function(x){return x.item.type==='category'&&path.indexOf('blog/category/'+x.item.category+'/page/')===0})[0];
    if(catEdit){
      var cp=path.match(/page\/(\d+)\//)[1];var cd={'2':'٢','3':'٣','4':'٤','5':'٥'};
      var cbase=catEdit.title.replace(/\s*\|\s*مصطفى محمد$/,'');
      html=applySeoToHtml(html,catEdit.item,cbase+' - صفحة '+(cd[cp]||cp)+' | مصطفى محمد',catEdit.description);
    }
    put(path,html);
  });
  window.MSEO.BLOG_CATS.forEach(function(cat0){
    var cat=cloneJson(cat0),path='blog/category/'+cat.slug+'/index.html';
    var edit=list.filter(function(x){return x.item.type==='category'&&x.item.category===cat.slug})[0];
    var existing=before[path];
    if(edit){cat.title=edit.title.replace(/\s*\|\s*مصطفى محمد$/,'');cat.description=edit.description;existing=applySeoToHtml(existing,edit.item,edit.title,edit.description)}
    put(path,window.MSEO.categoryPageHtml(existing,cat,articles,A,1));
  });
  var sallaHtml=byPath['salla/index.html']?byPath['salla/index.html'].content:before['salla/index.html'];
  put('salla/index.html',window.MSEO.sallaHubHtml(sallaHtml,articles));
  var appJs=before['admin/app.js'];
  list.forEach(function(x){
    if(x.item.type!=='category'&&x.item.url!=='/blog/')return;
    var old=htmlTitleMeta(before[x.item.path]);
    var oldBase=old.title.replace(/\s*\|\s*مصطفى محمد$/,'');
    var newBase=x.title.replace(/\s*\|\s*مصطفى محمد$/,'');
    if(oldBase&&oldBase!==newBase)appJs=appJs.split("'"+jsSingleQuoted(oldBase)+"'").join("'"+jsSingleQuoted(newBase)+"'");
    if(old.description&&old.description!==x.description)appJs=appJs.split("'"+jsSingleQuoted(old.description)+"'").join("'"+jsSingleQuoted(x.description)+"'");
  });
  put('admin/app.js',appJs);
  var catsJson=[];try{catsJson=JSON.parse(before['content/categories.json']||'[]')}catch(e){}
  list.forEach(function(x){if(x.item.type==='category'){catsJson.forEach(function(c){if(c.slug===x.item.category){c.title=x.title.replace(/\s*\|\s*مصطفى محمد$/,'');c.description=x.description}})}});
  if(catsJson.length)put('content/categories.json',JSON.stringify(catsJson,null,2)+'\n');
  var customPages=[];try{customPages=JSON.parse(before['content/pages.json']||'[]')}catch(e){}
  var pagesXml=pagesSitemapXml(before['sitemap/pages.xml'],controls,list.filter(function(x){return x.item.type!=='article'}).map(function(x){return x.item.url}),{categories:catsJson.length?catsJson:window.MSEO.BLOG_CATS,pages:customPages});
  var articlesXml=window.MSEO.sitemapXml(before['sitemap/articles.xml'],articles,controls);
  var indexXml=sitemapIndexFromMaps(pagesXml,articlesXml);
  put('sitemap/pages.xml',pagesXml);put('sitemap/articles.xml',articlesXml);
  put('sitemap.xml',indexXml);put('sitemap/index.xml',indexXml);
  put('llms.txt',window.MSEO.llmsTxt(before['llms.txt'],articles));
  put('robots.txt',canonicalRobots(before['robots.txt']));
  updates=changedOnly(before,Object.keys(byPath).map(function(p){return byPath[p]}));
  if(!updates.length)return {sha:null,files:0};
  return commitFiles(updates,'تحديث Title وMeta من الداش بورد ('+list.length+' رابط)').then(function(sha){return {sha:sha,files:updates.length}});
 });
}
function runTitleMetaPublish(list,label){
 if(!token()){toast('حط توكن GitHub في الإعدادات الأول','err');showSection('settings');return}
 if(!confirm(label+'؟ هيتنشر على الموقع بتوكنك المحلي في commit واحد، مع OG/Twitter وSchema وبيانات المقالات والخرائط وllms.'))return;
 toast('جارٍ النشر من الداش بورد…');
 publishTitleMeta(list).then(function(r){
   list.forEach(function(x){titleMetaCurrent[x.item.url]={title:x.title,description:x.description}});
   renderTitleMeta();
   toast(r.sha?('اتنشر ✓ commit '+r.sha.slice(0,7)+' · '+r.files+' ملف · الموقع يحدث خلال دقيقة تقريباً'):'القيم دي مطبقة أصلاً، مفيش تغيير يتنشر','ok');
 }).catch(function(e){toast('النشر فشل: '+e.message,'err')});
}
document.addEventListener('input',function(e){
 var card=e.target.closest&&e.target.closest('[data-tm-url]');if(!card)return;
 var url=card.dataset.tmUrl,item=tmItemByUrl(url);if(!item)return;
 var title=card.querySelector('[data-tm-title]').value,desc=card.querySelector('[data-tm-meta]').value;
 store.titleMeta[url]={title:title,description:desc};saveStore();
 card.querySelector('[data-tm-title-count]').textContent=title.length+' حرف';
 card.querySelector('[data-tm-meta-count]').textContent=desc.length+' حرف';
 card.querySelector('[data-tm-status]').textContent=tmTypeLabel(item.type)+' · أولوية '+item.priority+' · '+tmStatus(item);
});
document.addEventListener('click',function(e){
 var pub=e.target.closest&&e.target.closest('[data-tm-publish]'),reset=e.target.closest&&e.target.closest('[data-tm-reset]');
 if(pub){var card=pub.closest('[data-tm-url]'),item=tmItemByUrl(card.dataset.tmUrl),d=tmDraft(item);
   if(!d.title.trim()||!d.description.trim()){toast('Title وMeta مطلوبان','err');return}
   runTitleMetaPublish([{item:item,title:d.title.trim(),description:d.description.trim()}],'نشر Title وMeta لـ '+item.url);}
 if(reset){var card2=reset.closest('[data-tm-url]'),item2=tmItemByUrl(card2.dataset.tmUrl);
   store.titleMeta[item2.url]={title:item2.proposedTitle,description:item2.proposedMeta};saveStore();renderTitleMeta();}
});

/* ---------- visible site content: homepage / services / FAQs / testimonials ---------- */
store.siteContent=store.siteContent||cloneJson(SITE_CONTENT_DEFAULT);
function scField(label,path,value,area){
 return '<div class="field"><label>'+esc(label)+'</label>'+(area?'<textarea rows="3" data-sc="'+esc(path)+'">'+esc(value||'')+'</textarea>':'<input type="text" data-sc="'+esc(path)+'" value="'+esc(value||'')+'">')+'</div>';
}
function renderSiteContent(){
 var c=store.siteContent,h=c.homepage||{};
 var home=$('#dash-homepage-form');
 if(home)home.innerHTML=
  scField('السطر التعريفي فوق العنوان','homepage.eyebrow',h.eyebrow)+
  scField('العنوان الرئيسي H1','homepage.h1',h.h1,1)+
  scField('النص التعريفي','homepage.lede',h.lede,1)+
  '<div class="two">'+scField('زر التواصل الأساسي','homepage.primaryCtaLabel',h.primaryCtaLabel)+scField('رابط الزر الأساسي','homepage.primaryCtaUrl',h.primaryCtaUrl)+'</div>'+
  '<div class="two">'+scField('الزر الثاني','homepage.secondaryCtaLabel',h.secondaryCtaLabel)+scField('رابط الزر الثاني','homepage.secondaryCtaUrl',h.secondaryCtaUrl)+'</div>'+
  scField('النص البديل للصورة الشخصية','homepage.portraitAlt',h.portraitAlt)+
  '<div class="two">'+scField('الاسم تحت الصورة','homepage.portraitName',h.portraitName)+scField('الوصف تحت الصورة','homepage.portraitRole',h.portraitRole)+'</div>'+
  scField('عنوان قسم التواصل أسفل الرئيسية','homepage.contactHeading',h.contactHeading)+
  scField('نص قسم التواصل','homepage.contactBody',h.contactBody,1);
 var serv=$('#dash-services');
 if(serv)serv.innerHTML='<div class="card">'+scField('عنوان قسم الخدمات في الرئيسية','services.heading',c.services.heading)+scField('مقدمة قسم الخدمات','services.intro',c.services.intro,1)+'</div>'+
  '<div class="dash-collection" style="margin-top:14px">'+c.services.items.map(function(x,i){
   return '<div class="dash-item"><div class="dash-item-head"><strong>'+esc(x.title||'خدمة '+(i+1))+'</strong><span class="dash-actions"><button type="button" class="btn btn-o btn-sm" data-sc-move="services:'+i+':-1">↑</button><button type="button" class="btn btn-o btn-sm" data-sc-move="services:'+i+':1">↓</button><button type="button" class="btn btn-danger btn-sm" data-sc-del="services:'+i+'">حذف</button></span></div>'+
   '<div class="field"><label>اسم الخدمة</label><input type="text" data-sc-item="services:'+i+':title" value="'+esc(x.title||'')+'"></div>'+
   '<div class="field"><label>وصف الخدمة</label><textarea rows="3" data-sc-item="services:'+i+':body">'+esc(x.body||'')+'</textarea></div>'+
   '<div class="two"><div class="field"><label>أيقونة Lucide</label><input type="text" dir="ltr" data-sc-item="services:'+i+':icon" value="'+esc(x.icon||'sparkles')+'"></div>'+
   '<label class="check-chip"><input type="checkbox" data-sc-item="services:'+i+':featured"'+(x.featured?' checked':'')+'> بطاقة مميزة</label></div></div>';
  }).join('')+'<div><button type="button" class="btn btn-p" data-sc-add="services">+ إضافة خدمة</button></div></div>';
 var faqs=$('#dash-faqs');
 if(faqs)faqs.innerHTML='<div class="dash-collection">'+c.faqs.map(function(x,i){
   return '<div class="dash-item"><div class="dash-item-head"><strong>'+esc(x.q||'سؤال '+(i+1))+'</strong><span class="dash-actions"><button type="button" class="btn btn-o btn-sm" data-sc-move="faqs:'+i+':-1">↑</button><button type="button" class="btn btn-o btn-sm" data-sc-move="faqs:'+i+':1">↓</button><button type="button" class="btn btn-danger btn-sm" data-sc-del="faqs:'+i+'">حذف</button></span></div>'+
   '<div class="field"><label>السؤال</label><input type="text" data-sc-item="faqs:'+i+':q" value="'+esc(x.q||'')+'"></div>'+
   '<div class="field"><label>الإجابة</label><textarea rows="3" data-sc-item="faqs:'+i+':a">'+esc(x.a||'')+'</textarea></div></div>';
  }).join('')+'<div><button type="button" class="btn btn-p" data-sc-add="faqs">+ إضافة سؤال</button></div></div>';
 var testi=$('#dash-testimonials');
 if(testi)testi.innerHTML='<div class="dash-collection">'+c.testimonials.map(function(x,i){
   return '<div class="dash-item"><div class="dash-item-head"><strong>'+esc(x.name||'رأي '+(i+1))+'</strong><span class="dash-actions"><button type="button" class="btn btn-o btn-sm" data-sc-move="testimonials:'+i+':-1">↑</button><button type="button" class="btn btn-o btn-sm" data-sc-move="testimonials:'+i+':1">↓</button><button type="button" class="btn btn-danger btn-sm" data-sc-del="testimonials:'+i+'">حذف</button></span></div>'+
   '<div class="field"><label>نص الرأي كما وافق عليه العميل</label><textarea rows="3" data-sc-item="testimonials:'+i+':quote">'+esc(x.quote||'')+'</textarea></div>'+
   '<div class="two"><div class="field"><label>الاسم / العنوان</label><input type="text" data-sc-item="testimonials:'+i+':name" value="'+esc(x.name||'')+'"></div>'+
   '<div class="field"><label>الوصف</label><input type="text" data-sc-item="testimonials:'+i+':role" value="'+esc(x.role||'')+'"></div></div></div>';
  }).join('')+'<div><button type="button" class="btn btn-p" data-sc-add="testimonials">+ إضافة رأي عميل</button></div></div>';
}
function setPath(obj,path,value){var p=path.split('.'),o=obj;for(var i=0;i<p.length-1;i++)o=o[p[i]];o[p[p.length-1]]=value}
document.addEventListener('input',function(e){
 if(e.target.dataset&&e.target.dataset.sc){setPath(store.siteContent,e.target.dataset.sc,e.target.value);store.siteContentDirty=true;saveStore();return}
 if(e.target.dataset&&e.target.dataset.scItem){
   var p=e.target.dataset.scItem.split(':'),arr=p[0]==='services'?store.siteContent.services.items:store.siteContent[p[0]];
   arr[+p[1]][p[2]]=e.target.type==='checkbox'?e.target.checked:e.target.value;
   store.siteContentDirty=true;saveStore();
 }
});
document.addEventListener('click',function(e){
 var add=e.target.closest&&e.target.closest('[data-sc-add]'),del=e.target.closest&&e.target.closest('[data-sc-del]'),move=e.target.closest&&e.target.closest('[data-sc-move]');
 function arrOf(k){return k==='services'?store.siteContent.services.items:store.siteContent[k]}
 if(add){var k=add.dataset.scAdd;
   if(k==='services')arrOf(k).push({title:'خدمة جديدة',body:'وصف الخدمة وفائدتها للعميل.',icon:'sparkles',featured:false});
   if(k==='faqs')arrOf(k).push({q:'سؤال جديد؟',a:'إجابة واضحة ومختصرة.'});
   if(k==='testimonials')arrOf(k).push({quote:'',name:'عميل',role:''});
   store.siteContentDirty=true;saveStore();renderSiteContent();}
 if(del){var p=del.dataset.scDel.split(':');if(confirm('حذف هذا العنصر من المسودة؟ لن يختفي من الموقع إلا بعد النشر.')){arrOf(p[0]).splice(+p[1],1);store.siteContentDirty=true;saveStore();renderSiteContent()}}
 if(move){var q=move.dataset.scMove.split(':'),a=arrOf(q[0]),i=+q[1],j=i+ +q[2];if(j>=0&&j<a.length){var t=a[i];a[i]=a[j];a[j]=t;store.siteContentDirty=true;saveStore();renderSiteContent()}}
});
function replaceBetween(html,start,end,inner){
 var i=html.indexOf(start),j=html.indexOf(end);
 if(i<0||j<=i)throw new Error('علامة قسم غير موجودة في الصفحة الرئيسية: '+start);
 return html.slice(0,i+start.length)+'\n'+inner+'\n'+html.slice(j);
}
function applySiteContentToHtml(html,c){
 var h=c.homepage,out=html;
 out=out.replace(/<span class="eyebrow">[\s\S]*?<\/span>/,'<span class="eyebrow">'+esc(h.eyebrow)+'</span>');
 var h1=esc(h.h1);if(h1.indexOf('جوجل')>=0)h1=h1.replace(/جوجل(?!.*جوجل)/,'<span class="hl">جوجل</span>');
 out=out.replace(/<h1>[\s\S]*?<\/h1>/,'<h1>'+h1+'</h1>');
 out=out.replace(/<p class="lede">[\s\S]*?<\/p>/,'<p class="lede">'+esc(h.lede)+'</p>');
 out=out.replace(/<div class="cta"><a class="btn btn-p" href="[^"]*"[^>]*>[\s\S]*?<\/a><a class="btn btn-o" href="[^"]*"[^>]*>[\s\S]*?<\/a><\/div>/,
  '<div class="cta"><a class="btn btn-p" href="'+esc(h.primaryCtaUrl)+'" target="_blank" rel="noopener" aria-label="تواصل معنا الآن على واتساب">'+esc(h.primaryCtaLabel)+'</a><a class="btn btn-o" href="'+esc(h.secondaryCtaUrl)+'" rel="me noopener">'+esc(h.secondaryCtaLabel)+'</a></div>');
 out=out.replace(/(<div class="portrait">[\s\S]*?<img[^>]+alt=")[^"]*(")/,'$1'+esc(h.portraitAlt)+'$2');
 out=out.replace(/<p class="portrait-cap"><b>[\s\S]*?<\/b><span>[\s\S]*?<\/span><\/p>/,'<p class="portrait-cap"><b>'+esc(h.portraitName)+'</b><span>'+esc(h.portraitRole)+'</span></p>');
 out=out.replace(/(<section id="services">[\s\S]*?<div class="head">[\s\S]*?<h2>)[\s\S]*?(<\/h2><p>)[\s\S]*?(<\/p>)/,'$1'+esc(c.services.heading)+'$2'+esc(c.services.intro)+'$3');
 var grid='<ul class="grid">\n'+c.services.items.map(function(x,i){
   return '<li><article class="card'+(x.featured?' card--featured':'')+'"><div class="ic" data-lucide-icon="'+esc(x.icon||'sparkles')+'">'+(i+1)+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p></article></li>';
 }).join('\n')+'\n</ul>';
 out=replaceBetween(out,'<!-- dashboard:services:start -->','<!-- dashboard:services:end -->',grid);
 var quotes=c.testimonials.map(function(x){
   return '<figure class="quote">\n<span class="qm" aria-hidden="true">”</span>\n<blockquote><p>'+esc(x.quote)+'</p></blockquote>\n<figcaption><cite><b>'+esc(x.name)+'</b>'+esc(x.role)+'</cite></figcaption>\n</figure>';
 }).join('\n');
 out=replaceBetween(out,'<!-- dashboard:testimonials:start -->','<!-- dashboard:testimonials:end -->',quotes);
 var faqHtml=c.faqs.map(function(x){return '<details><summary><h3>'+esc(x.q)+'</h3></summary><p>'+esc(x.a)+'</p></details>'}).join('');
 out=replaceBetween(out,'<!-- dashboard:faqs:start -->','<!-- dashboard:faqs:end -->',faqHtml);
 out=out.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/,function(_,open,text,close){
   try{var data=JSON.parse(text);(data['@graph']||[data]).forEach(function(n){
     if(n['@type']==='FAQPage')n.mainEntity=c.faqs.map(function(x){return {'@type':'Question',name:x.q,acceptedAnswer:{'@type':'Answer',text:x.a}}});
   });return open+JSON.stringify(data).replace(/</g,'\\u003c')+close}catch(e){return open+text+close}
 });
 out=out.replace(/(<section id="contact">[\s\S]*?<h2>)[\s\S]*?(<\/h2>\s*<p>)[\s\S]*?(<\/p>)/,'$1'+esc(h.contactHeading)+'$2'+esc(h.contactBody)+'$3');
 return out;
}
function publishSiteContent(label){
 if(!token())return Promise.reject(new Error('حط توكن GitHub في الإعدادات الأول'));
 return repoFiles(['index.html','content/site-content.json','sitemap/pages.xml','sitemap/articles.xml','sitemap.xml','sitemap/index.xml','content/seo-controls.json','content/pages.json','content/categories.json']).then(function(before){
   var content=cloneJson(store.siteContent);
   var updates=[
     {path:'content/site-content.json',content:JSON.stringify(content,null,2)+'\n'},
     {path:'index.html',content:applySiteContentToHtml(before['index.html'],content)}
   ];
   var controls={excludedUrls:[],extraUrls:[]};try{controls=JSON.parse(before['content/seo-controls.json']||'{}')}catch(e){}
   var scCats=[];try{scCats=JSON.parse(before['content/categories.json']||'[]')}catch(e){} var scPages=[];try{scPages=JSON.parse(before['content/pages.json']||'[]')}catch(e){} var pagesXml=pagesSitemapXml(before['sitemap/pages.xml'],controls,['/'],{categories:scCats.length?scCats:window.MSEO.BLOG_CATS,pages:scPages});
   var indexXml=sitemapIndexFromMaps(pagesXml,before['sitemap/articles.xml']);
   updates.push({path:'sitemap/pages.xml',content:pagesXml},{path:'sitemap.xml',content:indexXml},{path:'sitemap/index.xml',content:indexXml});
   updates=changedOnly(before,updates);
   if(!updates.length)return {sha:null,files:0};
   return commitFiles(updates,'تحديث محتوى الموقع من الداش بورد: '+(label||'الرئيسية والخدمات والأسئلة والآراء')).then(function(sha){return {sha:sha,files:updates.length}});
 });
}
function runSiteContentPublish(label){
 if(!token()){toast('حط توكن GitHub في الإعدادات الأول','err');showSection('settings');return}
 if(!confirm('نشر '+label+' على الموقع بتوكنك المحلي؟'))return;
 toast('جارٍ النشر من الداش بورد…');
 publishSiteContent(label).then(function(r){
   store.siteContentDirty=false;saveStore();
   toast(r.sha?('اتنشر ✓ commit '+r.sha.slice(0,7)+' · الموقع يحدث خلال دقيقة تقريباً'):'لا توجد تغييرات جديدة للنشر','ok');
 }).catch(function(e){toast('النشر فشل: '+e.message,'err')});
}
function loadPublishedSiteContent(force){
 return fetchText('/content/site-content.json').then(function(txt){
   var data=JSON.parse(txt);
   if(force||!store.siteContentDirty){store.siteContent=data;store.siteContentDirty=false;saveStore();renderSiteContent()}
   return data;
 }).catch(function(){renderSiteContent();return store.siteContent});
}

/* ---------- media: alt text + upload/replace ---------- */
var mediaState={page:'index.html',images:[]};
function mediaPageUrl(path){return '/'+path.replace(/index\.html$/,'')}
function loadMedia(){
 var sel=$('#dash-media-page');mediaState.page=sel?sel.value:'index.html';
 var box=$('#dash-media-results');box.textContent='جارٍ مسح الصور…';
 return fetchText(mediaPageUrl(mediaState.page)).then(function(html){
   var d=parseHtml(html),seen={},items=[];
   $$('img',d).forEach(function(img){var src=img.getAttribute('src')||'';if(!src||seen[src])return;seen[src]=1;items.push({src:src,alt:img.getAttribute('alt')||''})});
   mediaState.images=items;
   box.innerHTML=items.map(function(x,i){
     return '<div class="dash-media"><img src="'+esc(x.src)+'" alt="'+esc(x.alt)+'" loading="lazy"><div><b>'+esc(x.src)+'</b>'+
     '<div class="field"><label>النص البديل Alt</label><input type="text" data-media-alt="'+i+'" value="'+esc(x.alt)+'"></div>'+
     '<button type="button" class="btn btn-p btn-sm" data-media-publish-alt="'+i+'">نشر Alt بتوكني</button></div></div>';
   }).join('')||'لم تُوجد صور في هذه الصفحة.';
 }).catch(function(e){box.textContent='تعذر المسح: '+e.message});
}
function publishMediaAlt(page,src,alt){
 return repoFiles([page]).then(function(before){
   var html=before[page],done=false;
   var re=new RegExp('(<img[^>]+src="'+src.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'"[^>]*?)>');
   var out=html.replace(re,function(m,pre){
     done=true;
     if(/\salt="[^"]*"/.test(pre))return pre.replace(/\salt="[^"]*"/,' alt="'+esc(alt)+'"')+'>';
     return pre+' alt="'+esc(alt)+'">';
   });
   if(!done)throw new Error('الصورة غير موجودة في ملف الصفحة');
   var updates=changedOnly(before,[{path:page,content:out}]);
   if(!updates.length)return {sha:null,files:0};
   return commitFiles(updates,'تحديث نص بديل صورة من الداش بورد').then(function(sha){return {sha:sha,files:1}});
 });
}
function fileToBase64(file){
 return file.arrayBuffer().then(function(buf){
   var bytes=new Uint8Array(buf),bin='';
   for(var i=0;i<bytes.length;i+=32768)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+32768));
   return btoa(bin);
 });
}
function publishMediaUpload(file,targetPath,replacePage,oldSrc){
 if(!/^(img|assets)\/[a-z0-9._\/-]+$/i.test(targetPath))return Promise.reject(new Error('مسار الصورة لازم يبدأ بـ img/ أو assets/ وبحروف إنجليزية'));
 return fileToBase64(file).then(function(b64){
   var files=[{path:targetPath,content:b64,encoding:'base64'}];
   if(!replacePage||!oldSrc)return commitFiles(files,'رفع صورة من الداش بورد: '+targetPath);
   return repoFiles([replacePage]).then(function(before){
     var newSrc='/'+targetPath;
     var html=before[replacePage].split('"'+oldSrc+'"').join('"'+newSrc+'"').split("'"+oldSrc+"'").join("'"+newSrc+"'");
     if(html===before[replacePage])throw new Error('رابط الصورة القديمة غير موجود في الصفحة المختارة');
     files.push({path:replacePage,content:html});
     return commitFiles(files,'رفع واستبدال صورة من الداش بورد: '+targetPath);
   });
 }).then(function(sha){return {sha:sha,files:replacePage&&oldSrc?2:1}});
}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-media-publish-alt]');if(!b)return;
 var i=+b.dataset.mediaPublishAlt,x=mediaState.images[i];
 var alt=document.querySelector('[data-media-alt="'+i+'"]').value.trim();
 if(!token()){toast('حط توكن GitHub في الإعدادات الأول','err');showSection('settings');return}
 if(!confirm('نشر النص البديل الجديد لهذه الصورة على الموقع؟'))return;
 publishMediaAlt(mediaState.page,x.src,alt).then(function(r){toast(r.sha?'اتنشر Alt ✓ commit '+r.sha.slice(0,7):'Alt مطابق أصلاً','ok');loadMedia()})
 .catch(function(err){toast('النشر فشل: '+err.message,'err')});
});

/* ---------- CMS: custom pages / categories / navigation ---------- */
store.cmsPages=store.cmsPages||null;
store.cmsCategories=store.cmsCategories||null;
store.cmsNavigation=store.cmsNavigation||null;
var CORE_PAGES=[
 {url:'/',path:'index.html',label:'الرئيسية'},{url:'/en/',path:'en/index.html',label:'English'},
 {url:'/seo-services/',path:'seo-services/index.html',label:'خدمات SEO'},{url:'/salla/',path:'salla/index.html',label:'سلة'},
 {url:'/zid/',path:'zid/index.html',label:'زد'},{url:'/shopify/',path:'shopify/index.html',label:'شوبيفاي'},
 {url:'/woocommerce/',path:'woocommerce/index.html',label:'ووكومرس'},{url:'/blog/',path:'blog/index.html',label:'المقالات'}];
var RESERVED_SLUGS={admin:1,blog:1,en:1,salla:1,zid:1,shopify:1,woocommerce:1,'seo-services':1,content:1,img:1,assets:1,sitemap:1,fonts:1};
function slugOk(s){return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s||'')}
function cmsCategories(){return (store.cmsCategories||window.MSEO.BLOG_CATS).slice().sort(function(a,b){return (a.order||99)-(b.order||99)})}
function loadCmsData(force){
 return Promise.allSettled([fetchText('/content/pages.json'),fetchText('/content/categories.json'),fetchText('/content/navigation.json')]).then(function(r){
   if(force||!store.cmsPages)store.cmsPages=r[0].status==='fulfilled'?JSON.parse(r[0].value):[];
   if(force||!store.cmsCategories)store.cmsCategories=r[1].status==='fulfilled'?JSON.parse(r[1].value):cloneJson(window.MSEO.BLOG_CATS);
   if(force||!store.cmsNavigation)store.cmsNavigation=r[2].status==='fulfilled'?JSON.parse(r[2].value):[];
   saveStore();renderCmsPages();renderCmsCategories();renderCmsNavigation();
   if(window.MSEO.setCategories)window.MSEO.setCategories(cmsCategories());
 });
}
function renderCmsPages(){
 var box=$('#dash-cms-pages');if(!box)return;
 var core='<div class="dash-list">'+CORE_PAGES.map(function(p){
   return '<div class="dash-list-item"><b>'+esc(p.label)+'</b> <a href="'+esc(p.url)+'" target="_blank" rel="noopener" dir="ltr">'+esc(p.url)+'</a><small>صفحة أساسية محمية من الحذف. العنوان والميتا من قسم SEO، ومحتوى الرئيسية والخدمات والأسئلة والآراء من أقسامها. نصوص صفحات المنصات الطويلة ليست مقسمة لحقول بعد.</small></div>';
 }).join('')+'</div>';
 var pages=store.cmsPages||[];
 box.innerHTML=core+'<h2 style="margin:20px 0 10px">صفحات أنشأتها من الداش بورد ('+pages.length+')</h2>'+
 '<div class="dash-collection">'+pages.map(function(p,i){
   return '<div class="dash-item" data-page-i="'+i+'"><div class="dash-item-head"><strong>'+esc(p.h1||p.title||'صفحة جديدة')+'</strong><span class="tm-badge">'+(p.status==='published'?'منشورة':'مسودة / غير منشورة')+' · /'+esc(p.slug)+'/</span></div>'+
   '<div class="two"><div class="field"><label>رابط الصفحة slug</label><input type="text" dir="ltr" data-page-field="slug" value="'+esc(p.slug||'')+'"></div>'+
   '<div class="field"><label>الحالة</label><select data-page-field="status"><option value="published"'+(p.status==='published'?' selected':'')+'>منشورة</option><option value="draft"'+(p.status!=='published'?' selected':'')+'>مسودة / إلغاء نشر</option></select></div></div>'+
   '<div class="field"><label>عنوان H1</label><input type="text" data-page-field="h1" value="'+esc(p.h1||'')+'"></div>'+
   '<div class="field"><label>Title للسيو</label><input type="text" data-page-field="title" value="'+esc(p.title||'')+'"></div>'+
   '<div class="field"><label>Meta Description</label><textarea rows="2" data-page-field="description">'+esc(p.description||'')+'</textarea></div>'+
   '<div class="field"><label>نص الصفحة (Markdown: ## عنوان، - قائمة، [نص](رابط))</label><textarea rows="9" data-page-field="body">'+esc(p.body||'')+'</textarea></div>'+
   '<div class="two"><label class="check-chip"><input type="checkbox" data-page-field="showInNav"'+(p.showInNav?' checked':'')+'> إظهار في القائمة الرئيسية</label>'+
   '<div class="field"><label>اسمها في القائمة</label><input type="text" data-page-field="navLabel" value="'+esc(p.navLabel||p.h1||'')+'"></div></div>'+
   '<div class="dash-actions"><button type="button" class="btn btn-o btn-sm" data-page-preview>معاينة قبل النشر</button><button type="button" class="btn btn-p btn-sm" data-page-publish>حفظ ونشر الصفحة بتوكني</button><button type="button" class="btn btn-danger btn-sm" data-page-delete>حذف نهائي</button></div></div>';
 }).join('')+'<div><button type="button" class="btn btn-p" id="dash-page-add">+ إنشاء صفحة جديدة</button> <button type="button" class="btn btn-o" id="dash-pages-load">قراءة الصفحات المنشورة</button></div></div>';
}
function customPageHtml(page,A){
 var url=SITE_ORIGIN+'/'+page.slug+'/';
 var main='<section class="art"><div class="wrap">\n<nav class="crumbs" aria-label="مسار التنقل"><a href="/">الرئيسية</a><span>/</span><span>'+esc(page.h1)+'</span></nav>\n'+
 '<header class="art-head">\n<h1>'+esc(page.h1)+'</h1>\n<p class="lede">'+esc(page.description)+'</p>\n</header>\n'+
 '<div class="art-body">'+window.MSEO.renderBody(page.body||'')+'</div>\n'+
 '<div class="art-cta"><h2>تحتاج مساعدة في متجرك أو موقعك؟</h2><p>أرسل رابط موقعك وأخبرني بهدفك، وسأوضح لك من أين نبدأ.</p><div class="cta"><a class="btn btn-p" href="https://wa.me/201036009578" target="_blank" rel="noopener">تواصل عبر واتساب</a><a class="btn btn-o" href="/seo-services/">خدمات SEO</a></div></div>\n</div></section>';
 return window.MSEO.pageShell({title:page.title,description:page.description,url:url,
  ld:JSON.stringify({'@context':'https://schema.org','@graph':[
   {'@type':'WebPage','@id':url+'#page',url:url,name:page.title,description:page.description,dateModified:todayISO(),inLanguage:'ar',isPartOf:{'@id':SITE_ORIGIN+'/#website'},author:{'@id':SITE_ORIGIN+'/#person'}},
   {'@type':'BreadcrumbList','@id':url+'#breadcrumbs',itemListElement:[{'@type':'ListItem',position:1,name:'الرئيسية',item:SITE_ORIGIN+'/'},{'@type':'ListItem',position:2,name:page.h1,item:url}]}
  ]}),main:main},A);
}
function applyNavigationToHtml(html,nav,currentPath){
 var items=(nav||[]).filter(function(x){return x.show!==false}).slice().sort(function(a,b){return (a.order||99)-(b.order||99)});
 var lis=items.map(function(x){
   var active=currentPath&&seoPath(x.url)===currentPath;
   var lang=/^\/en\/?$/.test(x.url)?' lang="en"':'';
   return '<li><a'+(active?' class="on" aria-current="page"':'')+' href="'+esc(x.url)+'"'+lang+'>'+esc(x.label)+'</a></li>';
 }).join('');
 return html.replace(/<nav id="site-nav" aria-label="التنقل الرئيسي"><ul>[\s\S]*?<\/ul><\/nav>/,'<nav id="site-nav" aria-label="التنقل الرئيسي"><ul>'+lis+'</ul></nav>');
}
function allRepoHtmlPaths(){
 return gh('/repos/'+OWNER+'/'+REPO+'/git/trees/'+BRANCH+'?recursive=1').then(function(tree){
   return (tree.tree||[]).filter(function(x){return x.type==='blob'&&/\.html$/.test(x.path)&&x.path.indexOf('admin/')!==0}).map(function(x){return x.path});
 });
}
function publishCmsPage(index,deletePage){
 var pages=cloneJson(store.cmsPages||[]),page=pages[index];
 if(!page)return Promise.reject(new Error('الصفحة غير موجودة'));
 if(!slugOk(page.slug)||RESERVED_SLUGS[page.slug])return Promise.reject(new Error('slug غير صالح أو محجوز لصفحة أساسية'));
 if(pages.some(function(p,i){return i!==index&&p.slug===page.slug}))return Promise.reject(new Error('يوجد صفحة بنفس slug'));
 if(!deletePage&&(!page.h1||!page.title||!page.description||!page.body))return Promise.reject(new Error('H1 وTitle وMeta ونص الصفحة مطلوبون'));
 var oldSlug=page._publishedSlug||page.slug;
 if(deletePage)pages.splice(index,1);else{page.updated=todayISO();pages[index]=page}
 var nav=cloneJson(store.cmsNavigation||[]);
 nav=nav.filter(function(x){return seoPath(x.url)!=='/'+oldSlug+'/'&&seoPath(x.url)!=='/'+page.slug+'/'});
 if(!deletePage&&page.status==='published'&&page.showInNav)nav.push({label:page.navLabel||page.h1,url:'/'+page.slug+'/',order:nav.length+1,show:true});
 var paths=['content/pages.json','content/navigation.json','content/categories.json','content/seo-controls.json','sitemap/pages.xml','sitemap/articles.xml','sitemap.xml','sitemap/index.xml','llms.txt','robots.txt',page.slug+'/index.html'];
 if(oldSlug!==page.slug)paths.push(oldSlug+'/index.html');
 return Promise.all([repoFiles(paths),window.MSEO.assets(),allRepoHtmlPaths()]).then(function(all){
   var before=all[0],A=all[1],htmlPaths=all[2];
   return repoFiles(htmlPaths).then(function(htmlBefore){
     Object.keys(htmlBefore).forEach(function(p){before[p]=htmlBefore[p]});
     var updates=[{path:'content/pages.json',content:JSON.stringify(pages.map(function(p){var x=cloneJson(p);delete x._publishedSlug;return x}),null,2)+'\n'},
                  {path:'content/navigation.json',content:JSON.stringify(nav,null,2)+'\n'}];
     if(deletePage||page.status!=='published')updates.push({path:page.slug+'/index.html',content:null});
     else updates.push({path:page.slug+'/index.html',content:applyNavigationToHtml(customPageHtml(page,A),nav,'/'+page.slug+'/')});
     if(oldSlug!==page.slug)updates.push({path:oldSlug+'/index.html',content:null});
     htmlPaths.forEach(function(path){
       if(path===page.slug+'/index.html')return;
       var html=before[path];if(!html)return;
       var current='/'+path.replace(/index\.html$/,'');
       var next=applyNavigationToHtml(html,nav,current);
       if(next!==html)updates.push({path:path,content:next});
     });
     var controls={excludedUrls:[],extraUrls:[]};try{controls=JSON.parse(before['content/seo-controls.json']||'{}')}catch(e){}
     var cats=[];try{cats=JSON.parse(before['content/categories.json']||'[]')}catch(e){}
     var pagesXml=pagesSitemapXml(before['sitemap/pages.xml'],controls,['/'+page.slug+'/'],{categories:cats,pages:pages});
     var indexXml=sitemapIndexFromMaps(pagesXml,before['sitemap/articles.xml']);
     updates.push({path:'sitemap/pages.xml',content:pagesXml},{path:'sitemap.xml',content:indexXml},{path:'sitemap/index.xml',content:indexXml});
     updates.push({path:'robots.txt',content:canonicalRobots(before['robots.txt'])});
     updates=changedOnly(before,updates);
     if(!updates.length)return {sha:null,files:0};
     return commitFiles(updates,(deletePage?'حذف صفحة من الداش بورد: ':'نشر صفحة من الداش بورد: ')+page.slug).then(function(sha){
       store.cmsPages=pages;store.cmsNavigation=nav;saveStore();renderCmsPages();renderCmsNavigation();
       return {sha:sha,files:updates.length};
     });
   });
 });
}
function renderCmsCategories(){
 var box=$('#dash-cms-categories');if(!box)return;
 var cats=cmsCategories();
 box.innerHTML='<div class="dash-collection">'+cats.map(function(c,i){
  return '<div class="dash-item" data-cat-i="'+i+'"><div class="dash-item-head"><strong>'+esc(c.name)+' <span dir="ltr">/blog/category/'+esc(c.slug)+'/</span></strong><span class="dash-actions"><button type="button" class="btn btn-o btn-sm" data-cat-move="-1">↑ ترتيب</button><button type="button" class="btn btn-o btn-sm" data-cat-move="1">↓ ترتيب</button></span></div>'+
  '<div class="two"><div class="field"><label>اسم التصنيف</label><input type="text" data-cat-field="name" value="'+esc(c.name||'')+'"></div>'+
  '<div class="field"><label>slug (لا تغيّره لتصنيف منشور إلا بخطة روابط)</label><input type="text" dir="ltr" data-cat-field="slug" value="'+esc(c.slug||'')+'"></div></div>'+
  '<div class="field"><label>Title للسيو (بدون | مصطفى محمد)</label><input type="text" data-cat-field="title" value="'+esc(c.title||'')+'"></div>'+
  '<div class="field"><label>Meta Description</label><textarea rows="2" data-cat-field="description">'+esc(c.description||'')+'</textarea></div>'+
  '<div class="two"><div class="field"><label>H1</label><input type="text" data-cat-field="h1" value="'+esc(c.h1||'')+'"></div>'+
  '<div class="field"><label>الاسم بالإنجليزية</label><input type="text" dir="ltr" data-cat-field="nameEn" value="'+esc(c.nameEn||'')+'"></div></div>'+
  '<div class="field"><label>المقدمة القصيرة lede</label><textarea rows="2" data-cat-field="lede">'+esc(c.lede||'')+'</textarea></div>'+
  '<div class="field"><label>نص تعريفي إضافي (فقرة في كل سطر)</label><textarea rows="4" data-cat-field="intro">'+esc((c.intro||[]).join('\n'))+'</textarea></div>'+
  '<div class="dash-actions"><button type="button" class="btn btn-o btn-sm" data-cat-preview>معاينة</button><button type="button" class="btn btn-p btn-sm" data-cat-publish>حفظ ونشر التصنيف بتوكني</button><button type="button" class="btn btn-danger btn-sm" data-cat-delete>حذف التصنيف</button></div></div>';
 }).join('')+'<div><button type="button" class="btn btn-p" id="dash-cat-add">+ إنشاء تصنيف جديد</button> <button type="button" class="btn btn-o" id="dash-cats-load">قراءة التصنيفات المنشورة</button></div></div>';
}
function publishCmsCategories(changedSlug,deleteSlug,reassignTo){
 var cats=cmsCategories();
 if(deleteSlug)cats=cats.filter(function(c){return c.slug!==deleteSlug});
 cats.forEach(function(c,i){c.order=i+1;if(typeof c.intro==='string')c.intro=c.intro.split(/\n+/).filter(Boolean)});
 return fetchAllArticles().then(function(allArticles){
 var articleItems=allArticles.map(function(a){return {slug:a.slug,path:'blog/'+a.slug+'/index.html'}});
 var paths=['content/categories.json','content/pages.json','content/seo-controls.json','blog/index.html','blog/page/2/index.html','blog/page/3/index.html','salla/index.html','sitemap/pages.xml','sitemap/articles.xml','sitemap.xml','sitemap/index.xml','llms.txt','robots.txt']
  .concat(cats.map(function(c){return 'blog/category/'+c.slug+'/index.html'}))
  .concat(deleteSlug?['blog/category/'+deleteSlug+'/index.html']:[])
  .concat(articleItems.map(function(x){return 'content/articles/'+x.slug+'.json'}))
  .concat(articleItems.map(function(x){return x.path}));
 return Promise.all([repoFiles(paths),window.MSEO.assets()]).then(function(all){
  var before=all[0],A=all[1],updates=[{path:'content/categories.json',content:JSON.stringify(cats,null,2)+'\n'}];
  if(window.MSEO.setCategories)window.MSEO.setCategories(cats);
  var articles=articleItems.map(function(item){
    var data=JSON.parse(before['content/articles/'+item.slug+'.json']);
    if(deleteSlug){
      var list=(data.categories&&data.categories.length?data.categories:(data.category?[data.category]:[])).filter(function(x){return x!==deleteSlug});
      if(reassignTo&&list.indexOf(reassignTo)<0)list.push(reassignTo);
      if(JSON.stringify(list)!==JSON.stringify(data.categories||[])){
        data.categories=list;data.category=list[0]||'';
        updates.push({path:'content/articles/'+item.slug+'.json',content:JSON.stringify(data,null,2)+'\n'});
        var html=before[item.path];
        html=html.replace(new RegExp('<a href="/blog/category/'+deleteSlug+'/">[\\s\\S]*?</a>\\s*·?\\s*'),'');
        updates.push({path:item.path,content:html});
      }
    }
    return data;
  });
  updates.push({path:'blog/index.html',content:window.MSEO.blogIndexHtml(articles,A,1)});
  var pagination=window.MSEO.paginationFiles(articles,A);
  Object.keys(pagination).forEach(function(p){updates.push({path:p,content:pagination[p]})});
  cats.forEach(function(cat){
    var path='blog/category/'+cat.slug+'/index.html';
    var html=(cat.slug===changedSlug||!before[path])?window.MSEO.categoryHtml(cat,articles,A,1):window.MSEO.categoryPageHtml(before[path],cat,articles,A,1);
    // preserve a custom CTA block from the existing category page when regenerating an edited one
    if(cat.slug===changedSlug&&before[path]){
      var cta=(before[path].match(/<div class="art-cta">[\s\S]*?<\/div>\s*<a class="back"/)||[])[0];
      if(cta&&html.indexOf('art-cta')<0)html=html.replace('<a class="back" href="/blog/">',cta.replace(/<a class="back"$/,'')+'<a class="back" href="/blog/">');
    }
    updates.push({path:path,content:html});
  });
  if(deleteSlug)updates.push({path:'blog/category/'+deleteSlug+'/index.html',content:null});
  updates.push({path:'salla/index.html',content:window.MSEO.sallaHubHtml(before['salla/index.html'],articles)});
  var controls={excludedUrls:[],extraUrls:[]};try{controls=JSON.parse(before['content/seo-controls.json']||'{}')}catch(e){}
  var pages=[];try{pages=JSON.parse(before['content/pages.json']||'[]')}catch(e){}
  var pagesXml=pagesSitemapXml(before['sitemap/pages.xml'],controls,changedSlug?['/blog/category/'+changedSlug+'/']:[],{categories:cats,pages:pages});
  var articlesXml=window.MSEO.sitemapXml(before['sitemap/articles.xml'],articles,controls);
  var indexXml=sitemapIndexFromMaps(pagesXml,articlesXml);
  updates.push({path:'sitemap/pages.xml',content:pagesXml},{path:'sitemap/articles.xml',content:articlesXml},{path:'sitemap.xml',content:indexXml},{path:'sitemap/index.xml',content:indexXml});
  updates.push({path:'llms.txt',content:window.MSEO.llmsTxt(before['llms.txt'],articles)});
  updates.push({path:'robots.txt',content:canonicalRobots(before['robots.txt'])});
  updates=changedOnly(before,updates);
  if(!updates.length)return {sha:null,files:0};
  return commitFiles(updates,(deleteSlug?'حذف تصنيف من الداش بورد: '+deleteSlug:'نشر تصنيفات المقالات من الداش بورد')).then(function(sha){
    store.cmsCategories=cats;saveStore();renderCmsCategories();
    return {sha:sha,files:updates.length};
  });
 });
 });
}
function renderCmsNavigation(){
 var box=$('#dash-cms-navigation');if(!box)return;
 var nav=(store.cmsNavigation||[]).slice().sort(function(a,b){return (a.order||99)-(b.order||99)});
 if(store.cmsNavigation)store.cmsNavigation=nav;
 box.innerHTML='<div class="dash-collection">'+nav.map(function(x,i){
  return '<div class="dash-item" data-nav-i="'+i+'"><div class="two"><div class="field"><label>اسم الرابط</label><input type="text" data-nav-field="label" value="'+esc(x.label||'')+'"></div>'+
  '<div class="field"><label>الرابط</label><input type="text" dir="ltr" data-nav-field="url" value="'+esc(x.url||'')+'"></div></div>'+
  '<div class="dash-actions"><label class="check-chip"><input type="checkbox" data-nav-field="show"'+(x.show!==false?' checked':'')+'> ظاهر</label>'+
  '<button type="button" class="btn btn-o btn-sm" data-nav-move="-1">↑</button><button type="button" class="btn btn-o btn-sm" data-nav-move="1">↓</button>'+
  '<button type="button" class="btn btn-danger btn-sm" data-nav-delete>حذف من القائمة</button></div></div>';
 }).join('')+'<div class="dash-actions"><button type="button" class="btn btn-p" id="dash-nav-add">+ إضافة رابط للقائمة</button><button type="button" class="btn btn-p" id="dash-nav-publish">نشر القائمة على كل الصفحات بتوكني</button><button type="button" class="btn btn-o" id="dash-nav-load">قراءة القائمة المنشورة</button></div></div>';
}
function publishNavigation(){
 var nav=cloneJson(store.cmsNavigation||[]);nav.forEach(function(x,i){x.order=i+1});
 return allRepoHtmlPaths().then(function(htmlPaths){
   return repoFiles(htmlPaths.concat(['content/navigation.json'])).then(function(before){
     var updates=[{path:'content/navigation.json',content:JSON.stringify(nav,null,2)+'\n'}];
     htmlPaths.forEach(function(path){
       var current='/'+path.replace(/index\.html$/,'');
       updates.push({path:path,content:applyNavigationToHtml(before[path],nav,current)});
     });
     updates=changedOnly(before,updates);
     if(!updates.length)return {sha:null,files:0};
     return commitFiles(updates,'تحديث قائمة التنقل من الداش بورد').then(function(sha){store.cmsNavigation=nav;saveStore();renderCmsNavigation();return {sha:sha,files:updates.length}});
   });
 });
}
function showPreview(html,title){
 showSection('preview');
 var frame=$('#dash-preview');if(frame){frame.removeAttribute('src');frame.srcdoc=html.replace('<head>','<head><base href="/">')}
 var note=$('#dash-preview-note');if(note)note.textContent='معاينة قبل النشر: '+title+' — دي مسودة من الداش بورد، مش الموقع الحي.';
}
document.addEventListener('input',function(e){
 var pc=e.target.closest&&e.target.closest('[data-page-i]');
 if(pc&&e.target.dataset.pageField){var p=store.cmsPages[+pc.dataset.pageI];p[e.target.dataset.pageField]=e.target.type==='checkbox'?e.target.checked:e.target.value;saveStore();return}
 var cc=e.target.closest&&e.target.closest('[data-cat-i]');
 if(cc&&e.target.dataset.catField){var cats=cmsCategories();cats[+cc.dataset.catI][e.target.dataset.catField]=e.target.value;store.cmsCategories=cats;saveStore();return}
 var nc=e.target.closest&&e.target.closest('[data-nav-i]');
 if(nc&&e.target.dataset.navField){store.cmsNavigation[+nc.dataset.navI][e.target.dataset.navField]=e.target.type==='checkbox'?e.target.checked:e.target.value;saveStore()}
});
document.addEventListener('change',function(e){
 if(e.target.dataset&&(e.target.dataset.pageField||e.target.dataset.catField||e.target.dataset.navField))e.target.dispatchEvent(new Event('input',{bubbles:true}));
});
document.addEventListener('click',function(e){
 function needToken(){if(token())return true;toast('حط توكن GitHub في الإعدادات الأول','err');showSection('settings');return false}
 if(e.target.id==='dash-page-add'){store.cmsPages=store.cmsPages||[];store.cmsPages.push({slug:'new-page',h1:'صفحة جديدة',title:'صفحة جديدة | مصطفى محمد',description:'وصف الصفحة الجديدة وفائدتها للعميل.',body:'## عنوان فرعي\n\nاكتب محتوى الصفحة هنا.',status:'draft',showInNav:false,navLabel:'صفحة جديدة'});saveStore();renderCmsPages();return}
 if(e.target.id==='dash-pages-load'||e.target.id==='dash-cats-load'||e.target.id==='dash-nav-load'){loadCmsData(true).then(function(){toast('اتقرأت البيانات المنشورة ✓','ok')});return}
 if(e.target.id==='dash-cat-add'){var cats=cmsCategories();cats.push({slug:'new-category',name:'تصنيف جديد',nameEn:'New Category',title:'مقالات تصنيف جديد',description:'أدلة عملية في التصنيف الجديد.',h1:'مقالات تصنيف جديد',lede:'شرح عملي لموضوعات هذا التصنيف.',intro:[],order:cats.length+1});store.cmsCategories=cats;saveStore();renderCmsCategories();return}
 if(e.target.id==='dash-nav-add'){store.cmsNavigation=store.cmsNavigation||[];store.cmsNavigation.push({label:'رابط جديد',url:'/blog/',order:store.cmsNavigation.length+1,show:true});saveStore();renderCmsNavigation();return}
 if(e.target.id==='dash-nav-publish'){if(!needToken())return;if(!confirm('نشر القائمة الجديدة على كل صفحات الموقع بتوكنك؟'))return;toast('جارٍ نشر القائمة…');publishNavigation().then(function(r){toast(r.sha?'اتنشرت القائمة ✓ commit '+r.sha.slice(0,7):'القائمة مطابقة أصلاً','ok')}).catch(function(err){toast('النشر فشل: '+err.message,'err')});return}
 var pc=e.target.closest&&e.target.closest('[data-page-i]');
 if(pc){
   var i=+pc.dataset.pageI,page=store.cmsPages[i];
   if(e.target.closest('[data-page-preview]')){window.MSEO.assets().then(function(A){showPreview(applyNavigationToHtml(customPageHtml(page,A),store.cmsNavigation||[],'/'+page.slug+'/'),page.h1)});return}
   if(e.target.closest('[data-page-publish]')){if(!needToken())return;if(!confirm('حفظ ونشر صفحة /'+page.slug+'/ على الموقع بتوكنك؟'))return;toast('جارٍ نشر الصفحة…');
     publishCmsPage(i,false).then(function(r){toast(r.sha?'اتنشرت الصفحة ✓ commit '+r.sha.slice(0,7)+' · تظهر خلال دقيقة تقريباً':'لا تغييرات جديدة','ok')}).catch(function(err){toast('النشر فشل: '+err.message,'err')});return}
   if(e.target.closest('[data-page-delete]')){
     var typed=prompt('حذف نهائي لصفحة /'+page.slug+'/ من الموقع والقائمة والسايت ماب. الروابط الداخلية اللي بتشاور عليها هتبقى مكسورة. اكتب slug للتأكيد:');
     if(typed!==page.slug){toast('اتلغى الحذف','err');return}
     if(!needToken())return;publishCmsPage(i,true).then(function(r){toast('اتحذفت الصفحة ✓ commit '+(r.sha||'').slice(0,7),'ok')}).catch(function(err){toast('الحذف فشل: '+err.message,'err')});return}
 }
 var cc=e.target.closest&&e.target.closest('[data-cat-i]');
 if(cc){
   var cats2=cmsCategories(),ci=+cc.dataset.catI,cat=cats2[ci];
   var move=e.target.closest('[data-cat-move]');
   if(move){var j=ci+ +move.dataset.catMove;if(j>=0&&j<cats2.length){var t=cats2[ci];cats2[ci]=cats2[j];cats2[j]=t;store.cmsCategories=cats2;saveStore();renderCmsCategories()}return}
   if(e.target.closest('[data-cat-preview]')){
     Promise.all([window.MSEO.assets(),fetchText('/content/articles/salla-seo-guide.json').catch(function(){return '{}'})]).then(function(){showPreview(window.MSEO.categoryHtml(cat,[],arguments[0][0],1),cat.h1)});return}
   if(e.target.closest('[data-cat-publish]')){
     if(!slugOk(cat.slug)){toast('slug التصنيف غير صالح','err');return}
     if(cats2.some(function(c,x){return x!==ci&&c.slug===cat.slug})){toast('يوجد تصنيف بنفس slug','err');return}
     if(!needToken())return;if(!confirm('حفظ ونشر تصنيف '+cat.name+' وتحديث المدونة والتصنيفات والسايت ماب بتوكنك؟'))return;toast('جارٍ نشر التصنيف…');
     store.cmsCategories=cats2;saveStore();
     publishCmsCategories(cat.slug).then(function(r){toast(r.sha?'اتنشر التصنيف ✓ commit '+r.sha.slice(0,7):'لا تغييرات جديدة','ok')}).catch(function(err){toast('النشر فشل: '+err.message,'err')});return}
   if(e.target.closest('[data-cat-delete]')){
     if(cats2.length<=1){toast('لا يمكن حذف آخر تصنيف','err');return}
     var target=prompt('حذف تصنيف '+cat.name+' نهائياً. المقالات المرتبطة بيه هتتنقل لتصنيف تاني أو تبقى بدون تصنيف. اكتب slug التصنيف البديل أو سيبه فاضي لبدون تصنيف:','');
     if(target===null)return;
     if(target&&!cats2.some(function(c){return c.slug===target&&c.slug!==cat.slug})){toast('التصنيف البديل غير موجود','err');return}
     if(!confirm('تأكيد حذف /blog/category/'+cat.slug+'/ من الموقع والسايت ماب؟ الروابط الداخلية للتصنيف هتبقى مكسورة لو موجودة في نصوص المقالات.'))return;
     if(!needToken())return;store.cmsCategories=cats2;saveStore();
     publishCmsCategories(null,cat.slug,target||'').then(function(r){toast('اتحذف التصنيف ✓ commit '+(r.sha||'').slice(0,7),'ok')}).catch(function(err){toast('الحذف فشل: '+err.message,'err')});return}
 }
 var nc=e.target.closest&&e.target.closest('[data-nav-i]');
 if(nc){
   var ni=+nc.dataset.navI,nmove=e.target.closest('[data-nav-move]');
   if(nmove){var nj=ni+ +nmove.dataset.navMove;if(nj>=0&&nj<store.cmsNavigation.length){var nt=store.cmsNavigation[ni];store.cmsNavigation[ni]=store.cmsNavigation[nj];store.cmsNavigation[nj]=nt;saveStore();renderCmsNavigation()}return}
   if(e.target.closest('[data-nav-delete]')){if(confirm('حذف الرابط من القائمة؟ الصفحة نفسها لن تُحذف.')){store.cmsNavigation.splice(ni,1);saveStore();renderCmsNavigation()}return}
 }
});

/* ---------- SEO tools: robots / sitemap / llms full control ---------- */
store.seoControlsDraft=store.seoControlsDraft||null;
var seoState={robots:'',llms:'',pages:[],articles:[],controls:{excludedUrls:[],extraUrls:[]}};
function seoControlsDraft(){return store.seoControlsDraft||seoState.controls}
function renderSeoTools(){
 var r=$('#dash-robots'),l=$('#dash-llms');
 if(r&&document.activeElement!==r)r.value=seoState.robots;
 if(l&&document.activeElement!==l)l.value=seoState.llms;
 var controls=seoControlsDraft(),excluded={};
 (controls.excludedUrls||[]).forEach(function(u){excluded[seoPath(u)]=1});
 function table(title,entries){
   return '<h3>'+esc(title)+' ('+entries.length+')</h3><div class="dash-list">'+entries.map(function(e){
     var p=e.path,isEx=!!excluded[p],prot=!!PROTECTED_SITEMAP_URLS[p];
     return '<div class="dash-list-item"><a href="'+esc(p)+'" target="_blank" rel="noopener" dir="ltr">'+esc(p)+'</a><small>آخر تعديل: '+esc(e.lastmod||'—')+(isEx?' · مستبعد في المسودة':'')+(prot?' · رابط محمي':'')+'</small>'+
     '<span class="dash-actions" style="margin-top:7px">'+(isEx?'<button type="button" class="btn btn-o btn-sm" data-sitemap-restore="'+esc(p)+'">إعادة للسايت ماب</button>':'<button type="button" class="btn btn-danger btn-sm" data-sitemap-exclude="'+esc(p)+'">استبعاد</button>')+'</span></div>';
   }).join('')+'</div>';
 }
 var box=$('#dash-sitemap-tables');
 if(box)box.innerHTML=table('خريطة الصفحات والتصنيفات',seoState.pages)+table('خريطة المقالات',seoState.articles)+
  '<div class="dash-list-item"><b>مستبعد حالياً في المسودة:</b><small>'+esc((controls.excludedUrls||[]).join(' · ')||'لا شيء')+'</small><span class="dash-actions" style="margin-top:7px">'+(controls.excludedUrls||[]).map(function(u){return '<button type="button" class="btn btn-o btn-sm" data-sitemap-restore="'+esc(seoPath(u))+'">إعادة '+esc(seoPath(u))+' للسايت ماب</button>'}).join('')+'</span></div>'+
  '<div class="dash-list-item"><b>روابط إضافية في المسودة:</b><small>'+esc((controls.extraUrls||[]).map(function(x){return seoPath(x.url)}).join(' · ')||'لا شيء')+'</small><span class="dash-actions" style="margin-top:7px">'+(controls.extraUrls||[]).map(function(x){return '<button type="button" class="btn btn-danger btn-sm" data-sitemap-remove-extra="'+esc(seoPath(x.url))+'">حذف '+esc(seoPath(x.url))+'</button>'}).join('')+'</span></div>';
 var sum=$('#dash-sitemap-summary');
 if(sum)sum.innerHTML='<div class="dash-list-item">الرسمي في robots: <b dir="ltr">'+SITE_ORIGIN+'/sitemap.xml</b><small>صفحات/تصنيفات: '+seoState.pages.length+' · مقالات: '+seoState.articles.length+' · إعادة الإرسال داخل Search Console خطوة خارجية منفصلة ولا تتم من الداش بورد.</small></div>';
}
function loadSeoTools(){
 return Promise.allSettled([fetchText('/robots.txt'),fetchText('/llms.txt'),fetchText('/sitemap/pages.xml'),fetchText('/sitemap/articles.xml'),fetchText('/content/seo-controls.json')]).then(function(r){
   if(r[0].status==='fulfilled')seoState.robots=r[0].value;
   if(r[1].status==='fulfilled')seoState.llms=r[1].value;
   seoState.pages=r[2].status==='fulfilled'?parseSitemapEntries(r[2].value):[];
   seoState.articles=r[3].status==='fulfilled'?parseSitemapEntries(r[3].value):[];
   if(r[4].status==='fulfilled'){try{seoState.controls=JSON.parse(r[4].value)}catch(e){}}
   if(!store.seoControlsDraft)store.seoControlsDraft=cloneJson(seoState.controls);
   saveStore();renderSeoTools();
 });
}
function fetchAllArticles(){
 function known(){var items=TITLE_META_ITEMS.filter(function(x){return x.type==='article'});
  return Promise.all(items.map(function(x){return fetchText('/content/articles/'+x.slug+'.json').then(function(t){return JSON.parse(t)})}));}
 if(!token())return known();
 return gh('/repos/'+OWNER+'/'+REPO+'/contents/content/articles?ref='+BRANCH).then(function(files){
   if(!Array.isArray(files))return known();
   var jsons=files.filter(function(f){return /\.json$/.test(f.name)});
   if(!jsons.length)return known();
   return repoFiles(jsons.map(function(f){return f.path})).then(function(map){
     return jsons.map(function(f){try{return JSON.parse(map[f.path])}catch(e){return null}}).filter(Boolean);
   });
 }).catch(function(){return known()});
}
function publishSeoTools(opts){
 opts=opts||{};
 if(!token())return Promise.reject(new Error('حط توكن GitHub في الإعدادات الأول'));
 var controls=cloneJson(seoControlsDraft());
 var paths=['robots.txt','llms.txt','sitemap.xml','sitemap/index.xml','sitemap/pages.xml','sitemap/articles.xml','content/seo-controls.json','content/pages.json','content/categories.json'];
 return Promise.all([repoFiles(paths),fetchAllArticles()]).then(function(all){
   var before=all[0],articles=all[1],updates=[];
   var robots=canonicalRobots(opts.robots!=null?opts.robots:before['robots.txt']);
   updates.push({path:'robots.txt',content:robots});
   updates.push({path:'content/seo-controls.json',content:JSON.stringify(controls,null,2)+'\n'});
   var cats=[];try{cats=JSON.parse(before['content/categories.json']||'[]')}catch(e){}
   var pages=[];try{pages=JSON.parse(before['content/pages.json']||'[]')}catch(e){}
   var pagesXml=pagesSitemapXml(before['sitemap/pages.xml'],controls,[],{categories:cats,pages:pages});
   var articlesXml=window.MSEO.sitemapXml(before['sitemap/articles.xml'],articles,controls);
   var indexXml=sitemapIndexFromMaps(pagesXml,articlesXml);
   updates.push({path:'sitemap/pages.xml',content:pagesXml},{path:'sitemap/articles.xml',content:articlesXml},{path:'sitemap.xml',content:indexXml},{path:'sitemap/index.xml',content:indexXml});
   var llms=opts.llms!=null?opts.llms:(opts.regenerateLlms?window.MSEO.llmsTxt(before['llms.txt'],articles):before['llms.txt']);
   updates.push({path:'llms.txt',content:llms});
   updates=changedOnly(before,updates);
   if(!updates.length)return {sha:null,files:0};
   return commitFiles(updates,'تحديث robots والسايت ماب وllms من الداش بورد').then(function(sha){
     seoState.controls=controls;store.seoControlsDraft=cloneJson(controls);saveStore();
     return loadSeoTools().then(function(){return {sha:sha,files:updates.length}});
   });
 });
}
function checkSitemapHealth(){
 var box=$('#dash-sitemap-health');box.textContent='جارٍ فحص التكرار والروابط…';
 var all=seoState.pages.concat(seoState.articles),seen={},dups=[];
 all.forEach(function(e){if(seen[e.path])dups.push(e.path);seen[e.path]=1});
 return fetchAllArticles().then(function(articles){
   var published={};articles.forEach(function(a){if(a.status==='published')published[a.slug]=1});
   var unpublished=seoState.articles.filter(function(e){var m=e.path.match(/^\/blog\/([a-z0-9-]+)\/$/);return m&&!published[m[1]]}).map(function(e){return e.path});
   return Promise.allSettled(all.map(function(e){
     return fetch(e.path,{method:'HEAD',cache:'no-store'}).then(function(r){return {path:e.path,status:r.status}});
   })).then(function(res){
     var dead=res.filter(function(r){return r.status==='rejected'||r.value.status>=400}).map(function(r){return r.status==='rejected'?'(تعذر الفحص)':r.value.path+' ('+r.value.status+')'});
     box.innerHTML='<div class="dash-list-item"><b>نتيجة الفحص</b><small>تكرار: '+esc(dups.join(' · ')||'لا يوجد')+'<br>مقالات في الخريطة وغير منشورة في البيانات: '+esc(unpublished.join(' · ')||'لا يوجد')+'<br>روابط ميتة/غير متاحة: '+esc(dead.join(' · ')||'لا يوجد')+'</small></div>';
   });
 });
}
document.addEventListener('click',function(e){
 function needToken(){if(token())return true;toast('حط توكن GitHub في الإعدادات الأول','err');showSection('settings');return false}
 var ex=e.target.closest&&e.target.closest('[data-sitemap-exclude]'),re=e.target.closest&&e.target.closest('[data-sitemap-restore]');
 if(ex){var p=ex.dataset.sitemapExclude;
   if(PROTECTED_SITEMAP_URLS[p]){toast('رابط محمي: لا يمكن استبعاد الرئيسية أو الخدمات أو المدونة أو سلة أو زد من السايت ماب','err');return}
   if(!confirm('استبعاد '+p+' من السايت ماب؟ الصفحة نفسها لن تُحذف، لكن جوجل لن يجدها في الخريطة.'))return;
   var c=cloneJson(seoControlsDraft());c.excludedUrls=c.excludedUrls||[];if(c.excludedUrls.indexOf(p)<0)c.excludedUrls.push(p);store.seoControlsDraft=c;saveStore();renderSeoTools();toast('اتسجل الاستبعاد في المسودة، انشر أدوات SEO لتطبيقه','ok');return}
 if(re){var p2=re.dataset.sitemapRestore,c2=cloneJson(seoControlsDraft());c2.excludedUrls=(c2.excludedUrls||[]).filter(function(u){return seoPath(u)!==p2});store.seoControlsDraft=c2;saveStore();renderSeoTools();toast('اتسجلت الإعادة في المسودة، انشر أدوات SEO لتطبيقها','ok');return}
 var rmExtra=e.target.closest&&e.target.closest('[data-sitemap-remove-extra]');
 if(rmExtra){var c4=cloneJson(seoControlsDraft());c4.extraUrls=(c4.extraUrls||[]).filter(function(x){return seoPath(x.url)!==rmExtra.dataset.sitemapRemoveExtra});store.seoControlsDraft=c4;saveStore();renderSeoTools();toast('اتحذف الرابط الإضافي من المسودة، انشر أدوات SEO لتطبيقه','ok');return}
 if(e.target.id==='dash-sitemap-add-extra'){
   var input=$('#dash-sitemap-extra-url'),p3=seoPath(input.value);
   if(!/^\/(?:[a-z0-9-]+\/)+$/.test(p3)||p3.indexOf('/admin/')===0){toast('اكتب رابطاً داخلياً صحيحاً مثل /new-page/','err');return}
   var c3=cloneJson(seoControlsDraft());c3.extraUrls=c3.extraUrls||[];
   if(c3.extraUrls.some(function(x){return seoPath(x.url)===p3})){toast('الرابط مضاف أصلاً','err');return}
   c3.extraUrls.push({url:p3,lastmod:todayISO()});store.seoControlsDraft=c3;saveStore();input.value='';renderSeoTools();toast('اتضافت للمسودة، انشر أدوات SEO لتطبيقها','ok');return}
 if(e.target.id==='dash-sitemap-health-btn'){checkSitemapHealth();return}
 if(e.target.id==='dash-seo-publish-all'||e.target.id==='dash-robots-publish'||e.target.id==='dash-sitemap-regenerate'||e.target.id==='dash-llms-publish'||e.target.id==='dash-llms-regenerate'){
   if(!needToken())return;
   var robotsText=$('#dash-robots').value;
   if(/^\s*Disallow:\s*\/\s*$/mi.test(robotsText)&&!confirm('تحذير: robots فيه Disallow: / وده قد يحجب الموقع كله عن جوجل. متأكد من النشر؟'))return;
   if(!confirm('نشر robots والسايت ماب وllms من الداش بورد بتوكنك؟ سطر Sitemap الرسمي هيتثبت على /sitemap.xml.'))return;
   toast('جارٍ نشر أدوات SEO…');
   publishSeoTools({robots:robotsText,llms:e.target.id==='dash-llms-publish'?$('#dash-llms').value:null,regenerateLlms:e.target.id==='dash-llms-regenerate'||e.target.id==='dash-seo-publish-all'})
   .then(function(r){toast(r.sha?'اتنشرت أدوات SEO ✓ commit '+r.sha.slice(0,7):'لا تغييرات جديدة','ok')})
   .catch(function(err){toast('النشر فشل: '+err.message,'err')});
 }
});

/* ---------- backup/download helpers ---------- */
function download(name,content,type){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:type||'text/plain'}));a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)}

/* ---------- backup ---------- */
$('#dash-backup-export').addEventListener('click',function(){
 var drafts={};try{drafts=JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}')}catch(e){}
 download('mostafa-dashboard-backup.json',JSON.stringify({exportedAt:new Date().toISOString(),dashboard:store,articleDrafts:drafts},null,2),'application/json');
 $('#dash-backup-msg').textContent='اتنزلت النسخة. التوكن غير موجود فيها.';
});
$('#dash-backup-import').addEventListener('change',function(e){
 var f=e.target.files&&e.target.files[0];if(!f)return;
 f.text().then(function(txt){var data=JSON.parse(txt);if(!data.dashboard)throw new Error('ملف غير صالح');
  store=data.dashboard;saveStore();localStorage.setItem(DRAFT_KEY,JSON.stringify(data.articleDrafts||{}));
  Object.keys(collections).forEach(renderCollection);renderStats();refreshOverview();
  $('#dash-backup-msg').textContent='تم الاستيراد في هذا المتصفح. حدّث الصفحة لو أردت إعادة تحميل مسودات المقالات.';
 }).catch(function(err){$('#dash-backup-msg').textContent='فشل الاستيراد: '+err.message});
});

/* ---------- article scores + live import ---------- */
function field(id){var el=$(id);return el?el.value.trim():''}
function countWords(s){return String(s||'').trim().split(/\s+/).filter(Boolean).length}
function scoreBox(label,n){return '<div class="dash-score '+(n>=75?'':n>=50?'mid':'low')+'"><b>'+n+'</b><span>'+label+'</span></div>'}
function updateScores(){
 var box=$('#dash-scores');if(!box)return;
 var title=field('#f-seo-title')||field('#f-title'),desc=field('#f-desc'),kw=field('#f-keyword'),body=field('#f-body'),faq=field('#f-faq'),slug=field('#f-slug');
 var words=countWords(body),heads=(body.match(/^##\s+/gm)||[]).length,links=(body.match(/\[[^\]]+\]\([^)]+\)/g)||[]).length,lists=(body.match(/^[-*]\s+/gm)||[]).length;
 var seo=0,geo=0,aeo=0,notes=[];
 if(title.length>=30&&title.length<=65)seo+=20;else notes.push('اضبط طول عنوان SEO بين 30 و65 حرفاً.');
 if(desc.length>=120&&desc.length<=160)seo+=20;else notes.push('اضبط وصف SEO بين 120 و160 حرفاً.');
 if(kw&&title.indexOf(kw)>=0)seo+=20;else notes.push('ضع الكلمة المفتاحية في عنوان SEO.');
 if(kw&&body.indexOf(kw)>=0)seo+=20;else notes.push('اذكر الكلمة المفتاحية طبيعياً في النص.');
 if(slug&&/^[a-z0-9-]+$/.test(slug))seo+=10;if(heads>=3)seo+=10;else notes.push('أضف عناوين فرعية واضحة.');
 if(words>=700)geo+=30;else if(words>=350)geo+=18;else notes.push('زوّد عمق المقال بأمثلة وخطوات قابلة للاقتباس.');
 if(heads>=4)geo+=25;else if(heads>=2)geo+=14;
 if(links>=2)geo+=20;else notes.push('أضف روابط داخلية أو مصادر موثوقة.');
 if(lists>=3)geo+=15;if(kw&&body.slice(0,600).indexOf(kw)>=0)geo+=10;
 if(faq)aeo+=35;else notes.push('أضف أسئلة شائعة بإجابات مباشرة.');
 if(heads>=3)aeo+=25;if(words>=500)aeo+=20;else if(words>=250)aeo+=10;if(desc.length>=100)aeo+=20;
 var overall=Math.round((seo+geo+aeo)/3);
 box.innerHTML=scoreBox('SEO',seo)+scoreBox('GEO',geo)+scoreBox('AEO',aeo)+scoreBox('الإجمالي',overall);
 $('#dash-score-notes').innerHTML=notes.slice(0,6).map(function(n){return '<li class="no"><span class="ic">!</span><span>'+esc(n)+'</span></li>'}).join('')||'<li class="ok"><span class="ic">✓</span><span>المقال جاهز من ناحية الفحوص الأساسية.</span></li>';
}
['#f-title','#f-seo-title','#f-slug','#f-desc','#f-keyword','#f-keywords','#f-body','#f-faq','#f-cover-alt'].forEach(function(sel){var el=$(sel);if(el)el.addEventListener('input',updateScores)});
updateScores();
document.addEventListener('click',function(e){if(e.target.closest('[data-act="edit"],#btn-new,#dash-import-salla'))setTimeout(updateScores,80)});
var importBtn=$('#dash-import-salla');
if(importBtn)importBtn.addEventListener('click',function(){
 fetchText('/content/articles/salla-seo-guide.json').then(function(txt){
  var a=JSON.parse(txt),drafts={};try{drafts=JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}')}catch(e){}
  drafts[a.slug]=Object.assign({},a,{status:'draft'});localStorage.setItem(DRAFT_KEY,JSON.stringify(drafts));
  toast('استُورد مقال سلة كمسودة محلية ✓ حدّث القائمة وافتح تعديله.','ok');
  var r=$('#btn-refresh');if(r)r.click();
 }).catch(function(e){toast('تعذر الاستيراد: '+e.message,'err')});
});


/* ---------- preview & publish center ---------- */
function renderPreviewLocal(){
 var box=$('#dash-preview-local');if(!box)return;
 var c=store.siteContent||SITE_CONTENT_DEFAULT;
 box.innerHTML='<div class="dash-list-item"><b>مسودة محتوى الرئيسية</b><small>'+esc(c.homepage.h1)+'</small></div><div class="dash-list-item"><b>الخدمات في المسودة</b><small>'+c.services.items.map(function(x){return esc(x.title)}).join(' · ')+'</small></div><div class="dash-list-item"><b>الأسئلة في المسودة</b><small>'+c.faqs.map(function(x){return esc(x.q)}).join(' · ')+'</small></div>';
}
renderPreviewLocal();
var pd=$('#dash-prev-desk'),pm=$('#dash-prev-mob');
if(pd)pd.addEventListener('click',function(){$('#dash-preview-frame').classList.remove('mob');pd.setAttribute('aria-pressed','true');pm.setAttribute('aria-pressed','false')});
if(pm)pm.addEventListener('click',function(){$('#dash-preview-frame').classList.add('mob');pm.setAttribute('aria-pressed','true');pd.setAttribute('aria-pressed','false')});
var reviewBtn=$('#dash-publish-review');
if(reviewBtn)reviewBtn.addEventListener('click',function(){
 var drafts={};try{drafts=JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}')}catch(e){}
 var pageDrafts=TITLE_META_ITEMS.filter(function(x){return tmStatus(x)==='تحتاج نشر'}).map(function(x){return x.url});
 $('#dash-publish-summary').innerHTML=
 '<div class="dash-list-item"><b>مسودات مقالات محلية: '+Object.keys(drafts).length+'</b><small>'+Object.keys(drafts).map(esc).join(' · ')+'</small></div>'+
  '<div class="dash-list-item"><b>Title/Meta تحتاج نشر: '+pageDrafts.length+'</b><small>'+pageDrafts.map(esc).join(' · ')+'</small></div>'+
  '<div class="dash-list-item"><b>نتائج شغلي: '+(store.resultsDirty?'توجد تغييرات غير منشورة':'مطابقة للمنشور')+'</b><small>'+((store.resultsData&&store.resultsData.items.length)||0)+' نتيجة في المسودة.</small></div>'+
 '<div class="dash-list-item"><b>اتصال GitHub</b><small>'+(token()?'يوجد توكن محلي في هذا المتصفح.':'لا يوجد توكن؛ أضفه بنفسك من الإعدادات قبل النشر.')+'</small></div>'+
 '<div class="dash-actions"><button type="button" class="btn btn-p" data-go="articles">مراجعة المقالات</button><button type="button" class="btn btn-o" data-go="page-seo">مراجعة SEO الصفحات</button><button type="button" class="btn btn-o" data-go="seo-tools">مراجعة أدوات SEO</button></div>';
});

/* Keep dashboard section in sync when legacy engine opens editor/settings */
var observer=new MutationObserver(function(){
 var edit=$('#view-edit'),settings=$('#view-settings');
 if(edit&&!edit.classList.contains('hide')&&current!=='articles'){current='articles';$$('#dash-nav button').forEach(function(b){b.classList.toggle('active',b.dataset.section==='articles')});$$('[data-dash-section]').forEach(function(s){s.classList.add('hide')});updateScores()}
 if(settings&&!settings.classList.contains('hide')&&current!=='settings'){current='settings';$$('#dash-nav button').forEach(function(b){b.classList.toggle('active',b.dataset.section==='settings')});$$('[data-dash-section]').forEach(function(s){s.classList.add('hide')})}
});
['#view-edit','#view-settings','#view-list','#gate'].forEach(function(sel){var el=$(sel);if(el)observer.observe(el,{attributes:true,attributeFilter:['class']})});


/* ---------- نتائج شغلي: مصدر بيانات قابل للتحرير والنشر من الداش بورد ---------- */
store.resultsData=store.resultsData||null;
store.resultsDirty=!!store.resultsDirty;
var pendingResultImages={};
var RESULT_PERIODS={
 d28:'آخر 28 يوم',m3:'آخر 3 شهور',m6:'آخر 6 شهور',ga:'تقارير GA4',d7:'آخر 7 أيام',custom:'فترة مخصصة'
};
function resultPeriodLabel(x){
 if(x.periodType==='custom')return x.customPeriod||x.periodLabel||'فترة مخصصة';
 return RESULT_PERIODS[x.periodType]||x.periodLabel||'فترة مخصصة';
}
function parseResultMetric(current,previous){
 current=String(current==null?'':current).trim();previous=String(previous==null?'':previous).trim();
 if(!current&&!previous)return null;
 function parse(v){
  var s=String(v||'').replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/,/g,'').trim();
  var mult=1,suffix='';
  if(/مليون/.test(s)){mult=1000000;suffix=' مليون'}
  else if(/ألف|الف/.test(s)){mult=1000;suffix=' ألف'}
  else if(/%/.test(s)){suffix='%'}
  var m=s.match(/-?\d+(?:\.\d+)?/);
  if(!m)return {number:null,value:null,suffix:suffix,decimals:0};
  var dec=(m[0].split('.')[1]||'').length;
  return {number:parseFloat(m[0])*mult,value:parseFloat(m[0]),suffix:suffix,decimals:dec};
 }
 var c=parse(current),p=parse(previous);
 return {current:current,previous:previous,currentNumber:c.number,previousNumber:p.number,
  displayValue:c.value,suffix:c.suffix,decimals:c.decimals};
}
function normalizeResultItem(x,i){
 x=x||{};x.metrics=x.metrics||{};
 ['clicks','impressions','ctr','position'].forEach(function(k){
  var m=x.metrics[k];
  if(m)x.metrics[k]=parseResultMetric(m.current,m.previous);
  else x.metrics[k]=null;
 });
 x.id=x.id||('result-'+Date.now()+'-'+i);
 x.order=Number(x.order)||i+1;
 x.visible=x.visible!==false;
 x.featured=!!x.featured;
 x.periodType=x.periodType||'d28';
 x.periodLabel=resultPeriodLabel(x);
 x.source=x.source||(x.periodType==='ga'?'Google Analytics 4':'Google Search Console');
 x.ga=x.periodType==='ga'||x.source==='Google Analytics 4';
 x.title=x.title||x.label||x.periodLabel;
 x.label=x.label||x.title;
 x.description=x.description||x.summary||'';
 x.summary=x.summary||x.description;
 x.image=x.image||'';
 x.imageAlt=x.imageAlt||'';
 return x;
}
function normalizeResultsData(data){
 data=data||{};data.section=data.section||{};data.items=(data.items||[]).map(normalizeResultItem);
 data.items.sort(function(a,b){return a.order-b.order});
 data.items.forEach(function(x,i){x.order=i+1});
 var featured=data.items.filter(function(x){return x.featured&&x.visible});
 if(!featured.length){
  var first=data.items.filter(function(x){return x.visible})[0];
  if(first)first.featured=true;
 }else{
  var keep=false;
  data.items.forEach(function(x){if(x.featured&&x.visible){if(keep)x.featured=false;else keep=true}else if(x.featured&&!x.visible)x.featured=false});
 }
 data.version=1;
 return data;
}
function resultMetricSummary(x){
 var m=x.metrics||{},parts=[];
 function add(label,key){
  var v=m[key];if(!v||!v.current)return;
  parts.push(label+(v.previous&&String(v.previous).indexOf('لا توجد')!==0?' من '+v.previous+' إلى ':' ')+v.current+(v.previous&&String(v.previous).indexOf('لا توجد')===0?'، '+v.previous:''));
 }
 add('النقرات','clicks');add('الظهور','impressions');add('نسبة النقر إلى الظهور','ctr');add('متوسط الترتيب','position');
 return parts.join(' · ');
}
function refreshResultDerived(x){
 x.periodLabel=resultPeriodLabel(x);
 x.ga=x.periodType==='ga'||x.source==='Google Analytics 4';
 if(!x.ga){
  var summary=resultMetricSummary(x);
  if(summary){x.summary=summary;if(!x.description||x.description===x._lastSummary)x.description=summary;x._lastSummary=summary}
  x.meta=x.periodLabel+' مقارنة بالفترة السابقة · '+x.source;
  x.caption=(x.label||x.title)+' — '+(x.summary||x.description)+' · '+x.periodLabel+' مقارنة بالفترة السابقة · المصدر: '+x.source;
 }else{
  x.meta=(x.meta&&x.meta.indexOf(x.source)>=0)?x.meta:(x.periodLabel+' · '+x.source);
  x.caption=(x.label||x.title)+' — '+(x.description||x.summary)+' · '+x.periodLabel+' · المصدر: '+x.source;
 }
 if(!x.imageAlt){
  x.imageAlt='لقطة شاشة من '+(x.ga?'Google Analytics 4':'Search Console')+': '+(x.label||x.title)+(x.summary?'، '+x.summary:'');
 }
 return x;
}
function resultDataAttrs(x){
 var m=x.metrics||{};
 function attrs(prefix,key){
  var v=m[key];if(!v)return '';
  return ' data-'+prefix+'-now="'+esc(v.current)+'" data-'+prefix+'-prev="'+esc(v.previous)+
   '" data-'+prefix+'-nown="'+(v.currentNumber==null?'':v.currentNumber)+
   '" data-'+prefix+'-prevn="'+(v.previousNumber==null?'':v.previousNumber)+
   '" data-'+prefix+'-val="'+(v.displayValue==null?'':v.displayValue)+
   '" data-'+prefix+'-suffix="'+esc(v.suffix||'')+'" data-'+prefix+'-dec="'+(v.decimals||0)+'"';
 }
 return ' data-g="'+esc(x.periodType)+'" data-file="'+esc(x.id)+'"'+(x.featured?' data-featured="1"':'')+' data-label="'+esc(x.label||x.title)+
  '" data-title="'+esc(x.title)+'" data-featured-title="'+esc(x.featuredTitle||x.title)+'" data-description="'+esc(x.description||x.summary)+
  '" data-period="'+esc(x.periodLabel)+'" data-source="'+esc(x.source)+'" data-img="'+esc(x.image)+
  '" data-alt="'+esc(x.imageAlt)+'" data-cap="'+esc(x.caption)+'" data-summary="'+esc(x.summary||x.description)+'"'+
  attrs('c','clicks')+attrs('i','impressions')+attrs('ctr','ctr')+attrs('p','position')+(x.ga?' data-ga="1"':'');
}
function resultCardHtml(x){
 refreshResultDerived(x);
 var overlay;
 if(x.ga){
  overlay='<span><small>المصدر</small><b>'+esc(x.overlaySource||'GA4')+'</b><small>'+esc(x.overlayText||'اكتساب الزيارات')+'</small></span>';
 }else{
  var c=x.metrics.clicks||{},im=x.metrics.impressions||{};
  overlay='<span><small>النقرات</small><b>'+esc(c.current||'—')+'</b><small>'+(c.previous?'كانت '+esc(c.previous):'')+'</small></span>'+
          '<span><small>الظهور</small><b>'+esc(im.current||'—')+'</b><small>'+(im.previous?'كان '+esc(im.previous):'')+'</small></span>';
 }
 var img='<img decoding="async" loading="lazy" src="'+esc(x.imageSrc||x.image)+'"'+
  (x.imageSrcset?' srcset="'+esc(x.imageSrcset)+'"':'')+
  (x.imageSizes?' sizes="'+esc(x.imageSizes)+'"':'')+
  (x.imageWidth?' width="'+x.imageWidth+'"':'')+(x.imageHeight?' height="'+x.imageHeight+'"':'')+
  ' alt="'+esc(x.imageAlt)+'">';
 return '<li class="res-card"'+resultDataAttrs(x)+'><a class="res-shot" href="'+esc(x.image)+'" data-lightbox="'+esc(x.image)+
  '" data-cap="'+esc(x.caption)+'" aria-label="تكبير: '+esc(x.imageAlt)+'">'+img+
  '<span class="res-ov">'+overlay+'</span><span class="res-zoom" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg></span></a>'+
  '<div class="res-card-body"><h3>'+esc(x.title)+'</h3><p class="res-summary">'+esc(x.description||x.summary)+'</p><p class="res-meta">'+esc(x.meta)+'</p>'+
  '<button type="button" class="res-feature-btn" data-feature>قدّمها كنتيجة مميزة</button></div></li>';
}
function resultFeaturedHtml(x){
 if(!x)return '<article class="res-featured" id="resFeatured" aria-live="polite"><div class="res-feat-body"><h3>لا توجد نتائج ظاهرة بعد</h3><p class="res-feat-meta">أضف نتيجة من الداش بورد وانشرها لتظهر هنا.</p></div></article>';
 refreshResultDerived(x);
 var m=x.metrics||{},body='';
 if(x.ga){
  body='<p class="res-ga-note">'+esc(x.description||x.summary)+'</p>';
 }else{
  function stat(label,key,suffixKey){
   var v=m[key];if(!v||!v.current)return '';
   return '<div class="res-stat"><small>'+label+'</small><b><span data-count-'+suffixKey+'>'+
    (v.displayValue==null?esc(v.current):v.displayValue.toFixed(v.decimals||0))+'</span>'+
    (v.suffix?'<em>'+esc(v.suffix)+'</em>':'')+'</b><span>'+(v.previous?(String(v.previous).indexOf('لا توجد')===0?esc(v.previous):'كانت '+esc(v.previous)):'')+'</span></div>';
  }
  function bar(label,key){
   var v=m[key];if(!v||v.currentNumber==null||v.previousNumber==null)return '';
   var max=Math.max(v.currentNumber,v.previousNumber,1);
   return '<div class="res-bar-row"><span>'+label+'</span><div class="res-bar-track"><i class="res-bar prev" data-w="'+
    (v.previousNumber/max*100).toFixed(1)+'" style="width:'+(v.previousNumber/max*100).toFixed(1)+'%"></i><i class="res-bar now" data-w="'+
    (v.currentNumber/max*100).toFixed(1)+'" style="width:'+(v.currentNumber/max*100).toFixed(1)+'%"></i></div><div class="res-bar-vals">من '+
    esc(v.previous)+' إلى <b>'+esc(v.current)+'</b></div></div>';
  }
  body='<div class="res-stats">'+stat('النقرات','clicks','c')+stat('الظهور','impressions','i')+
   stat('نسبة النقر إلى الظهور','ctr','ctr')+stat('متوسط الترتيب','position','p')+'</div>'+
   '<div class="res-bars">'+bar('النقرات','clicks')+bar('الظهور','impressions')+
   '<div class="res-legend"><span><i class="lg-now"></i>الفترة الأخيرة</span><span><i class="lg-prev"></i>الفترة السابقة</span></div></div>';
 }
 return '<article class="res-featured" id="resFeatured" aria-live="polite"><a class="res-feat-shot" href="'+esc(x.image)+
  '" data-lightbox="'+esc(x.image)+'" data-cap="'+esc(x.caption)+'" aria-label="تكبير: '+esc(x.imageAlt)+'"><img src="'+esc(x.image)+
  '" width="'+(x.imageWidth||1100)+'" height="'+(x.featuredImageHeight||x.imageHeight||470)+'" alt="'+esc(x.imageAlt)+'">'+
  '<span class="res-feat-tag">النتيجة المميزة · دوس للتكبير</span></a><div class="res-feat-body"><span class="res-feat-label">'+
  esc(x.label||x.title)+'</span><h3>'+esc(x.featuredTitle||x.title)+'</h3><p class="res-feat-meta">'+esc(x.periodLabel)+
  (x.ga?'':' مقارنة بالفترة السابقة')+' · المصدر: '+esc(x.source)+'</p>'+body+'</div></article>';
}
function renderResultsSection(data){
 data=normalizeResultsData(cloneJson(data));
 var s=data.section||{},visible=data.items.filter(function(x){return x.visible});
 var featured=visible.filter(function(x){return x.featured})[0]||visible[0];
 var types=['d28','m3','m6','ga'];
 if(visible.some(function(x){return x.periodType==='custom'}))types.push('custom');
 var filters='<button type="button" class="res-filter" data-g="all" aria-pressed="true">الكل</button>'+types.map(function(t){
  return '<button type="button" class="res-filter" data-g="'+t+'" aria-pressed="false">'+
   (t==='ga'?'GA4':t==='custom'?'فترة مخصصة':RESULT_PERIODS[t])+'</button>';
 }).join('');
 return '<section id="results" class="alt"><div class="wrap">\n'+
  '<div class="head"><span class="eyebrow">'+esc(s.eyebrow||'النتائج')+'</span><h2>'+esc(s.heading||'لقطات حقيقية من أدوات القياس')+'</h2><p>'+esc(s.intro||'')+'</p></div>\n'+
  '<div class="res-panel" data-lb-scope>\n<div class="res-panel-head"><div><h3>'+esc(s.panelHeading||'رحلة النتيجة')+'</h3><p>'+esc(s.panelIntro||'')+'</p></div>\n'+
  '<div class="res-filters" role="group" aria-label="تصفية النتائج حسب الفترة">'+filters+'</div></div>\n'+
  resultFeaturedHtml(featured)+'\n'+
  '<div class="res-slider-head"><h3>باقي النتائج</h3><span class="res-count" id="resSliderCount"></span>\n'+
  '<div class="res-arrows"><button type="button" id="resPrev" aria-label="النتائج السابقة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button><button type="button" id="resNext" aria-label="النتائج التالية"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button></div></div>\n'+
  '<ul class="res-track" id="resTrack" aria-label="باقي لقطات النتائج، اسحب أو استخدم الأسهم">\n'+
  visible.map(resultCardHtml).join('\n')+'\n</ul>\n<div class="res-progress" aria-hidden="true"><i id="resProgress"></i></div>\n</div>\n'+
  '<p class="note">'+esc(s.note||'')+'</p>\n</div></section>';
}
function applyResultsToHtml(html,data){
 return replaceBetween(html,'<!-- dashboard:results:start -->','<!-- dashboard:results:end -->',renderResultsSection(data));
}
function resultField(i,label,field,value,opts){
 opts=opts||{};
 var input=opts.area?'<textarea rows="'+(opts.rows||3)+'" data-result-field="'+field+'" data-result-i="'+i+'">'+esc(value||'')+'</textarea>'
  :'<input type="'+(opts.type||'text')+'" '+(opts.dir?'dir="'+opts.dir+'" ':'')+(opts.placeholder?'placeholder="'+esc(opts.placeholder)+'" ':'')+
   'data-result-field="'+field+'" data-result-i="'+i+'" value="'+esc(value||'')+'">';
 return '<div class="field"><label>'+esc(label)+'</label>'+input+(opts.hint?'<p class="hint">'+esc(opts.hint)+'</p>':'')+'</div>';
}
function resultMetricFields(i,label,key,m){
 m=m||{};
 return '<div class="two">'+resultField(i,label+' — الفترة الحالية','metrics.'+key+'.current',m.current,{placeholder:'مثال: 513 أو 43.8 ألف أو 1.2%'})+
  resultField(i,label+' — الفترة السابقة','metrics.'+key+'.previous',m.previous,{placeholder:'مثال: 338 أو 27.5 ألف أو 1.2%'})+'</div>';
}
function renderResultsEditor(){
 var box=$('#dash-results-editor');if(!box)return;
 if(!store.resultsData){box.innerHTML='<div class="dash-list-item">جارٍ قراءة النتائج المنشورة…</div>';return}
 var data=normalizeResultsData(store.resultsData);store.resultsData=data;
 var s=data.section||{};
 var sectionFields='<div class="card"><h2>نص قسم النتائج على الرئيسية</h2>'+
  '<div class="two">'+resultField(-1,'السطر الصغير فوق العنوان','section.eyebrow',s.eyebrow)+
  resultField(-1,'عنوان القسم','section.heading',s.heading)+'</div>'+
  resultField(-1,'مقدمة القسم','section.intro',s.intro,{area:true,rows:3})+
  '<div class="two">'+resultField(-1,'عنوان لوحة رحلة النتيجة','section.panelHeading',s.panelHeading)+
  resultField(-1,'نص لوحة رحلة النتيجة','section.panelIntro',s.panelIntro)+'</div>'+
  resultField(-1,'ملحوظة أسفل القسم','section.note',s.note,{area:true,rows:2})+'</div>';
 var items=data.items.map(function(x,i){
  var pending=pendingResultImages[x.id];
  var thumb=pending?pending.previewUrl:(x.image?('/'+x.image.replace(/^\//,'')):'');
  var periodOptions=Object.keys(RESULT_PERIODS).map(function(k){
   return '<option value="'+k+'"'+(x.periodType===k?' selected':'')+'>'+RESULT_PERIODS[k]+'</option>';
  }).join('');
  return '<details class="dash-item result-editor-item" data-result-card="'+i+'"'+(x._open?' open':'')+'>'+
   '<summary class="result-editor-summary">'+(thumb?'<img src="'+esc(thumb)+'" alt="">':'<span class="result-editor-noimg">لا صورة</span>')+
   '<span><strong>'+esc(x.title||'نتيجة جديدة')+'</strong><small>'+esc(resultPeriodLabel(x))+' · '+esc(x.source)+' · '+(x.visible?'ظاهرة':'مخفية')+(x.featured?' · مميزة':'')+(pending?' · صورة جديدة جاهزة للنشر':'')+'</small></span></summary>'+
   '<div class="dash-actions" style="margin:12px 0"><button type="button" class="btn btn-o btn-sm" data-result-move="'+i+':-1">↑ تقديم</button>'+
   '<button type="button" class="btn btn-o btn-sm" data-result-move="'+i+':1">↓ تأخير</button>'+
   '<button type="button" class="btn btn-o btn-sm" data-result-duplicate="'+i+'">نسخ النتيجة</button>'+
   '<button type="button" class="btn btn-danger btn-sm" data-result-delete="'+i+'">حذف النتيجة</button></div>'+
   '<div class="two">'+resultField(i,'العنوان الظاهر','title',x.title)+resultField(i,'الوسم القصير فوق النتيجة المميزة','label',x.label)+'</div>'+
   resultField(i,'الوصف الظاهر تحت الصورة','description',x.description,{area:true,rows:3,hint:'لو تركته كما هو، سيُحدّث تلقائياً من الأرقام عند النشر.'})+
   '<div class="dash-form-grid"><div class="field"><label>الفترة</label><select data-result-field="periodType" data-result-i="'+i+'">'+periodOptions+'</select></div>'+
   resultField(i,'الفترة المخصصة','customPeriod',x.customPeriod,{placeholder:'مثال: آخر 90 يوم أو يناير–مارس'})+
   resultField(i,'المصدر','source',x.source,{placeholder:'Google Search Console أو Google Analytics 4'})+'</div>'+
   '<div class="card" style="margin:12px 0"><h2 style="font-size:16px">سكرين شوت النتيجة</h2>'+
   (thumb?'<img class="result-editor-preview" src="'+esc(thumb)+'" alt="'+esc(x.imageAlt)+'">':'')+
   '<div class="two"><div class="field"><label>رفع / استبدال السكرين شوت</label><input type="file" accept="image/*" data-result-image="'+i+'"><p class="hint">الصورة تُرفع مع النشر بتوكنك. لا تغلق الصفحة قبل النشر بعد اختيار صورة جديدة.</p></div>'+
   resultField(i,'مسار الصورة على الموقع','image',x.image,{dir:'ltr',placeholder:'img/results/my-result.webp'})+'</div>'+
   resultField(i,'النص البديل Alt للصورة','imageAlt',x.imageAlt,{hint:'صف الصورة والأرقام المهمة فيها لضعاف البصر ومحركات البحث.'})+'</div>'+
   '<h2 style="font-size:16px;margin:14px 0 8px">الأرقام كما تظهر في السكرين شوت</h2>'+
   resultMetricFields(i,'النقرات','clicks',x.metrics.clicks)+
   resultMetricFields(i,'الظهور','impressions',x.metrics.impressions)+
   resultMetricFields(i,'نسبة النقر إلى الظهور CTR','ctr',x.metrics.ctr)+
   resultMetricFields(i,'متوسط الموضع','position',x.metrics.position)+
   '<div class="dash-form-grid"><div class="field"><label>ترتيب العرض</label><input type="number" min="1" data-result-field="order" data-result-i="'+i+'" value="'+x.order+'"></div>'+
   '<label class="check-chip"><input type="checkbox" data-result-field="visible" data-result-i="'+i+'"'+(x.visible?' checked':'')+'> ظاهرة على الموقع</label>'+
   '<label class="check-chip"><input type="checkbox" data-result-field="featured" data-result-i="'+i+'"'+(x.featured?' checked':'')+'> النتيجة المميزة</label></div>'+
   '</details>';
 }).join('');
 box.innerHTML=sectionFields+
  '<div class="dash-actions" style="margin:16px 0"><button type="button" class="btn btn-p" id="dash-result-add">+ إضافة نتيجة جديدة</button>'+
  '<span class="hint">'+data.items.length+' نتيجة في المسودة · الظاهرة '+data.items.filter(function(x){return x.visible}).length+
  (store.resultsDirty?' · توجد تغييرات غير منشورة':' · مطابقة للمنشور')+'</span></div>'+
  '<div class="dash-collection">'+items+'</div>';
}
function loadPublishedResults(force){
 return fetchText('/content/results.json').then(function(txt){
  var data=normalizeResultsData(JSON.parse(txt));
  if(force||!store.resultsDirty||!store.resultsData){
   store.resultsData=data;store.resultsDirty=false;saveStore();
  }
  renderResultsEditor();return data;
 }).catch(function(e){
  if(!store.resultsData)store.resultsData=normalizeResultsData({section:{},items:[]});
  renderResultsEditor();throw e;
 });
}
function validateResultsData(data){
 var errors=[];
 data.items.forEach(function(x,i){
  if(!x.visible)return;
  var name=x.title||('النتيجة '+(i+1));
  if(!x.title.trim())errors.push(name+': العنوان مطلوب');
  if(!x.image.trim())errors.push(name+': ارفع سكرين شوت أو اكتب مسار صورة');
  if(x.image&&!/^(img|assets)\/[a-z0-9._\/-]+$/i.test(x.image.replace(/^\//,'')))errors.push(name+': مسار الصورة لازم يبدأ بـ img/ أو assets/ وبحروف إنجليزية');
  if(!x.imageAlt.trim())errors.push(name+': النص البديل Alt مطلوب');
  if(x.periodType==='custom'&&!x.customPeriod.trim())errors.push(name+': اكتب الفترة المخصصة');
  if(!x.ga&&!(x.metrics.clicks&&x.metrics.clicks.current)&&!(x.metrics.impressions&&x.metrics.impressions.current))
   errors.push(name+': اكتب النقرات أو الظهور على الأقل، أو اختر GA4');
 });
 if(!data.items.some(function(x){return x.visible}))errors.push('لازم نتيجة ظاهرة واحدة على الأقل');
 return errors;
}
function publishResults(){
 if(!token())return Promise.reject(new Error('حط توكن GitHub في الإعدادات الأول'));
 var data=normalizeResultsData(cloneJson(store.resultsData));
 data.items.forEach(function(x){delete x._open;delete x._lastSummary;refreshResultDerived(x)});
 var errors=validateResultsData(data);
 if(errors.length)return Promise.reject(new Error(errors.join(' · ')));
 return repoFiles(['index.html','content/results.json']).then(function(before){
  var updates=[
   {path:'content/results.json',content:JSON.stringify(data,null,2)+'\n'},
   {path:'index.html',content:applyResultsToHtml(before['index.html'],data)}
  ];
  var imageJobs=Object.keys(pendingResultImages).filter(function(id){
   return data.items.some(function(x){return x.id===id&&x.image===pendingResultImages[id].path});
  }).map(function(id){
   var p=pendingResultImages[id];
   return fileToBase64(p.file).then(function(b64){updates.push({path:p.path,content:b64,encoding:'base64'})});
  });
  return Promise.all(imageJobs).then(function(){
   updates=changedOnly(before,updates);
   if(!updates.length)return {sha:null,files:0};
   return commitFiles(updates,'تحديث نتائج شغلي من الداش بورد').then(function(sha){
    store.resultsData=data;store.resultsDirty=false;pendingResultImages={};saveStore();renderResultsEditor();
    return {sha:sha,files:updates.length};
   });
  });
 });
}
function previewResults(){
 return fetchText('/').then(function(html){
  var out=applyResultsToHtml(html,store.resultsData);
  Object.keys(pendingResultImages).forEach(function(id){
   var p=pendingResultImages[id];
   out=out.split(p.path).join(p.previewUrl);
  });
  showPreview(out,'قسم نتائج شغلي');
  showSection('preview');
 });
}
document.addEventListener('input',function(e){
 var el=e.target;
 if(!el.dataset||!el.dataset.resultField)return;
 var i=+el.dataset.resultI,field=el.dataset.resultField;
 if(!store.resultsData)return;
 var value=el.type==='checkbox'?el.checked:el.value;
 if(i<0){setPath(store.resultsData,field,value)}
 else{
  var item=store.resultsData.items[i];if(!item)return;
  if(field.indexOf('metrics.')===0){
   var parts=field.split('.');
   item.metrics[parts[1]]=item.metrics[parts[1]]||{current:'',previous:''};
   item.metrics[parts[1]][parts[2]]=value;
   item.metrics[parts[1]]=parseResultMetric(item.metrics[parts[1]].current,item.metrics[parts[1]].previous);
  }else{
   item[field]=field==='order'?(Number(value)||i+1):value;
   if(field==='featured'&&value)store.resultsData.items.forEach(function(x,j){if(j!==i)x.featured=false});
   if(field==='visible'&&!value)item.featured=false;
   if(field==='periodType'){
    item.periodLabel=resultPeriodLabel(item);
    if(value==='ga'&&(!item.source||item.source==='Google Search Console'))item.source='Google Analytics 4';
    if(value!=='ga'&&item.source==='Google Analytics 4')item.source='Google Search Console';
   }
  }
 }
 store.resultsDirty=true;saveStore();
 if(field==='featured'||field==='visible'||field==='periodType')renderResultsEditor();
});
document.addEventListener('change',function(e){
 var input=e.target.closest&&e.target.closest('[data-result-image]');
 if(!input||!input.files||!input.files[0])return;
 var i=+input.dataset.resultImage,item=store.resultsData.items[i],file=input.files[0];
 var ext=(file.name.split('.').pop()||'webp').toLowerCase().replace(/[^a-z0-9]/g,'')||'webp';
 if(['png','jpg','jpeg','webp','gif','avif'].indexOf(ext)<0){toast('اختر صورة PNG أو JPG أو WebP','err');return}
 var slug=String(item.title||'result').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'result';
 var path='img/results/'+slug+'-'+Date.now()+'.'+ext;
 var previewUrl=URL.createObjectURL(file);
 pendingResultImages[item.id]={file:file,path:path,previewUrl:previewUrl};
 item.image=path;item.imageSrc='';item.imageSrcset='';item.imageSizes='';item._open=true;
 var img=new Image();
 img.onload=function(){item.imageWidth=img.naturalWidth;item.imageHeight=img.naturalHeight;store.resultsDirty=true;saveStore();renderResultsEditor()};
 img.src=previewUrl;
 store.resultsDirty=true;saveStore();renderResultsEditor();
 toast('الصورة جاهزة في المعاينة. اضغط نشر النتائج بتوكنك لرفعها على الموقع.','ok');
});
document.addEventListener('click',function(e){
 var add=e.target.closest&&e.target.closest('#dash-result-add');
 if(add){
  if(!store.resultsData)store.resultsData=normalizeResultsData({section:{},items:[]});
  store.resultsData.items.push(normalizeResultItem({
   id:'result-'+Date.now(),order:store.resultsData.items.length+1,visible:true,featured:false,
   title:'نتيجة جديدة',label:'آخر 28 يوم',description:'',periodType:'d28',periodLabel:'آخر 28 يوم',
   source:'Google Search Console',image:'',imageAlt:'',metrics:{}
  },store.resultsData.items.length));
  store.resultsData.items[store.resultsData.items.length-1]._open=true;
  store.resultsDirty=true;saveStore();renderResultsEditor();
  var cards=$$('[data-result-card]');if(cards.length)cards[cards.length-1].scrollIntoView({behavior:'smooth',block:'start'});
  return;
 }
 var move=e.target.closest&&e.target.closest('[data-result-move]');
 if(move){
  var p=move.dataset.resultMove.split(':'),i=+p[0],j=i+ +p[1],items=store.resultsData.items;
  if(j>=0&&j<items.length){var t=items[i];items[i]=items[j];items[j]=t;items.forEach(function(x,n){x.order=n+1});store.resultsDirty=true;saveStore();renderResultsEditor()}
  return;
 }
 var dup=e.target.closest&&e.target.closest('[data-result-duplicate]');
 if(dup){
  var di=+dup.dataset.resultDuplicate,copy=cloneJson(store.resultsData.items[di]);
  copy.id='result-'+Date.now();copy.title=copy.title+' (نسخة)';copy.featured=false;copy._open=true;
  store.resultsData.items.splice(di+1,0,copy);
  store.resultsData.items.forEach(function(x,n){x.order=n+1});
  store.resultsDirty=true;saveStore();renderResultsEditor();return;
 }
 var del=e.target.closest&&e.target.closest('[data-result-delete]');
 if(del){
  var xi=+del.dataset.resultDelete,x=store.resultsData.items[xi];
  if(confirm('حذف «'+x.title+'» من مسودة النتائج؟ لن تختفي من الموقع إلا بعد النشر، والصورة نفسها لن تُحذف من الملفات.')){
   delete pendingResultImages[x.id];
   store.resultsData.items.splice(xi,1);
   store.resultsData=normalizeResultsData(store.resultsData);
   store.resultsDirty=true;saveStore();renderResultsEditor();
  }
 }
});

/* ---------- CMS init ---------- */
(function initCms(){
 var sel=$('#dash-page-path');
 if(sel)sel.innerHTML=TITLE_META_ITEMS.map(function(x){return '<option value="'+esc(x.path)+'">'+esc(tmTypeLabel(x.type)+' · '+x.url)+'</option>'}).join('');
 var mediaSel=$('#dash-media-page');
 if(mediaSel)mediaSel.innerHTML=CORE_PAGES.concat(TITLE_META_ITEMS.filter(function(x){return x.type==='article'}).map(function(x){return {path:x.path,label:x.url}})).map(function(x){return '<option value="'+esc(x.path)+'">'+esc(x.label||x.path)+'</option>'}).join('');
 renderTitleMeta();renderSiteContent();renderResultsEditor();renderCmsPages();renderCmsCategories();renderCmsNavigation();renderSeoTools();
 loadPublishedSiteContent(false);loadPublishedResults(false).catch(function(){});loadCmsData(false);loadSeoTools();
 var tmLoad=$('#dash-tm-load');if(tmLoad)tmLoad.addEventListener('click',loadTitleMetaCurrent);
 var tmFilter=$('#dash-tm-filter');if(tmFilter)tmFilter.addEventListener('change',renderTitleMeta);
 var tmApply=$('#dash-tm-apply-all');if(tmApply)tmApply.addEventListener('click',function(){
   TITLE_META_ITEMS.forEach(function(x){store.titleMeta[x.url]={title:x.proposedTitle,description:x.proposedMeta}});saveStore();renderTitleMeta();toast('اتطبقت المقترحات الـ36 في حقول التحرير. راجع ثم انشر الكل.','ok')});
 var tmPub=$('#dash-tm-publish-all');if(tmPub)tmPub.addEventListener('click',function(){
   var list=TITLE_META_ITEMS.map(function(x){var d=tmDraft(x);return {item:x,title:d.title.trim(),description:d.description.trim()}});
   if(list.some(function(x){return !x.title||!x.description})){toast('فيه Title أو Meta فاضي','err');return}
   runTitleMetaPublish(list,'نشر كل تحسينات Title وMeta الـ36');});
 [['#dash-homepage-publish','الصفحة الرئيسية'],['#dash-services-publish','الخدمات'],['#dash-faqs-publish','الأسئلة الشائعة'],['#dash-testimonials-publish','آراء العملاء']].forEach(function(pair){
   var b=$(pair[0]);if(b)b.addEventListener('click',function(){runSiteContentPublish(pair[1])});});
 var scLoad=$('#dash-site-content-load');if(scLoad)scLoad.addEventListener('click',function(){if(confirm('قراءة المحتوى المنشور واستبدال مسودة الرئيسية والخدمات والأسئلة والآراء المحلية؟'))loadPublishedSiteContent(true).then(function(){toast('اتقرأ المحتوى المنشور ✓','ok')})});
 var scPreview=$('#dash-site-content-preview'),hpPreview=$('#dash-homepage-preview');
 if(hpPreview)hpPreview.addEventListener('click',function(){fetchText('/').then(function(html){showPreview(applySiteContentToHtml(html,store.siteContent),'الصفحة الرئيسية')})});if(scPreview)scPreview.addEventListener('click',function(){fetchText('/').then(function(html){showPreview(applySiteContentToHtml(html,store.siteContent),'الصفحة الرئيسية والخدمات والأسئلة والآراء')})});
 var mediaRun=$('#dash-media-run');if(mediaRun)mediaRun.addEventListener('click',loadMedia);
 var mediaUpload=$('#dash-media-upload');if(mediaUpload)mediaUpload.addEventListener('click',function(){
   var f=$('#dash-media-file').files[0],target=$('#dash-media-target').value.trim().replace(/^\//,'');
   var replace=$('#dash-media-replace').checked,oldSrc=$('#dash-media-old-src').value.trim();
   if(!f||!target){toast('اختر صورة واكتب مسارها مثل img/new-cover.webp','err');return}
   if(!token()){toast('حط توكن GitHub في الإعدادات الأول','err');showSection('settings');return}
   if(!confirm('رفع الصورة إلى '+target+(replace?' واستبدالها في الصفحة المختارة':'')+' بتوكنك؟'))return;
   publishMediaUpload(f,target,replace?mediaState.page:null,replace?oldSrc:null).then(function(r){toast('اترفعت الصورة ✓ commit '+r.sha.slice(0,7),'ok');loadMedia()}).catch(function(e){toast('الرفع فشل: '+e.message,'err')});});
 var resultsLoad=$('#dash-results-load');if(resultsLoad)resultsLoad.addEventListener('click',function(){if(confirm('قراءة النتائج المنشورة واستبدال مسودة نتائج شغلي المحلية؟'))loadPublishedResults(true).then(function(){toast('اتقرأت النتائج المنشورة ✓','ok')}).catch(function(e){toast('تعذر القراءة: '+e.message,'err')})});
 var resultsPreview=$('#dash-results-preview');if(resultsPreview)resultsPreview.addEventListener('click',function(){previewResults().catch(function(e){toast('تعذرت المعاينة: '+e.message,'err')})});
 var resultsPublish=$('#dash-results-publish');if(resultsPublish)resultsPublish.addEventListener('click',function(){
   if(!token()){toast('حط توكن GitHub في الإعدادات الأول','err');showSection('settings');return}
   if(!confirm('نشر نتائج شغلي على الصفحة الرئيسية بتوكنك المحلي؟ الصور الجديدة المختارة ستُرفع مع النشر.'))return;
   toast('جارٍ نشر نتائج شغلي…');
   publishResults().then(function(r){toast(r.sha?('اتنشرت النتائج ✓ commit '+r.sha.slice(0,7)+' · الموقع يحدث خلال دقيقة تقريباً'):'لا توجد تغييرات جديدة للنشر','ok')})
   .catch(function(e){toast('النشر فشل: '+e.message,'err')});
 });
 var toolsLoad=$('#dash-tools-load');if(toolsLoad)toolsLoad.addEventListener('click',function(){loadSeoTools().then(function(){toast('اتقرأت ملفات SEO الحية ✓','ok')})});
 window.MSEO_DASH={publishResults:publishResults,loadPublishedResults:loadPublishedResults,renderResultsSection:renderResultsSection,applyResultsToHtml:applyResultsToHtml,normalizeResultsData:normalizeResultsData,publishTitleMeta:publishTitleMeta,publishSiteContent:publishSiteContent,publishCmsPage:publishCmsPage,publishCmsCategories:publishCmsCategories,publishNavigation:publishNavigation,publishSeoTools:publishSeoTools,publishMediaAlt:publishMediaAlt,publishMediaUpload:publishMediaUpload,applySiteContentToHtml:applySiteContentToHtml,customPageHtml:customPageHtml,loadTitleMetaCurrent:loadTitleMetaCurrent,loadSeoTools:loadSeoTools,checkSitemapHealth:checkSitemapHealth,TITLE_META_ITEMS:TITLE_META_ITEMS};
})();
showSection('overview');
})();
