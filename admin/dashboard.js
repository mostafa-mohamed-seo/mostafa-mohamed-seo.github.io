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
 services:{el:'#dash-services',label:'خدمة',fields:[['title','اسم الخدمة','text'],['body','الوصف','textarea'],['status','الحالة','text']]},
 faqs:{el:'#dash-faqs',label:'سؤال',fields:[['title','السؤال','text'],['body','الإجابة','textarea'],['status','الحالة','text']]},
 testimonials:{el:'#dash-testimonials',label:'رأي عميل',fields:[['title','الاسم أو النشاط','text'],['body','نص الرأي كما وافق عليه العميل','textarea'],['status','الحالة','text']]},
 clients:{el:'#dash-clients',label:'عميل',fields:[['title','الاسم / النشاط','text'],['body','المدينة والخدمة وملاحظات المتابعة','textarea'],['status','الحالة وتاريخ المتابعة','text']]},
 tasks:{el:'#dash-tasks',label:'مهمة',fields:[['title','المهمة','text'],['body','التفاصيل','textarea'],['status','الأولوية / الاستحقاق / الحالة','text']]},
 homepage:{el:'#dash-homepage',label:'عنصر رئيسية',fields:[['title','العنصر','text'],['body','المسودة','textarea'],['status','الحالة','text']]},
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
 if(!title||!desc){toast('العنوان والوصف مطلوبان','err');return}
 if(!confirm('نشر عنوان ووصف '+path+' على الموقع الحي بتوكنك؟'))return;
 getRepoFile(path).then(function(file){
  var oldDesc=(file.content.match(/<meta name="description" content="([^"]*)"/i)||[])[1]||'';
  var html=file.content.replace(/<title>[\s\S]*?<\/title>/i,'<title>'+esc(title)+'</title>');
  html=replaceMeta(html,'name','description',desc);html=replaceMeta(html,'property','og:title',title);html=replaceMeta(html,'property','og:description',desc);html=replaceMeta(html,'name','twitter:title',title);html=replaceMeta(html,'name','twitter:description',desc);html=syncPageSchema(html,title,desc,oldDesc,path);
  return commitOne(path,html,'تحديث SEO صفحة: '+path);
 }).then(function(sha){toast('اتنشر ✓ commit '+sha.slice(0,7),'ok')}).catch(function(e){toast('النشر فشل: '+e.message,'err')});
});

/* ---------- SEO tools ---------- */
$('#dash-tools-load').addEventListener('click',function(){
 Promise.allSettled([fetchText('/robots.txt'),fetchText('/llms.txt'),fetchText('/sitemap.xml'),fetchText('/sitemap/articles.xml'),fetchText('/sitemap/pages.xml')]).then(function(r){
  if(r[0].status==='fulfilled')$('#dash-robots').value=canonicalRobots(r[0].value);
  if(r[1].status==='fulfilled')$('#dash-llms').value=r[1].value;
  var a=r[3].status==='fulfilled'?sitemapUrls(r[3].value).length:'؟',p=r[4].status==='fulfilled'?sitemapUrls(r[4].value).length:'؟';
  $('#dash-sitemap-summary').innerHTML='<div class="dash-list-item">sitemap.xml<small>'+(r[2].status==='fulfilled'?'موجود ويُقرأ':'تعذرت قراءته')+'</small></div><div class="dash-list-item">المقالات: '+a+' · الصفحات: '+p+'<small>/admin/ ليست داخل السايت ماب.</small></div>';
 });
});
document.addEventListener('click',function(e){
 var pub=e.target.closest('[data-publish-tool]'),dl=e.target.closest('[data-download-tool]');
 if(pub){var path=pub.dataset.publishTool,content=path==='robots.txt'?canonicalRobots($('#dash-robots').value):$('#dash-llms').value;if(path==='robots.txt')$('#dash-robots').value=content;
  if(!confirm('نشر '+path+' على الموقع الحي بتوكنك؟'))return;
  commitOne(path,content,'تحديث '+path+' من الداش بورد').then(function(sha){toast('اتنشر ✓ commit '+sha.slice(0,7),'ok')}).catch(function(err){toast('النشر فشل: '+err.message,'err')})}
 if(dl){var p=dl.dataset.downloadTool,c=p==='robots.txt'?canonicalRobots($('#dash-robots').value):$('#dash-llms').value;if(p==='robots.txt')$('#dash-robots').value=c;download(p,c,'text/plain')}
});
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
 var services=(store.services||[]).slice(0,6),faqs=(store.faqs||[]).slice(0,4);
 box.innerHTML='<div class="dash-list-item"><b>الخدمات المحلية</b><small>'+services.map(function(x){return esc(x.title)}).join(' · ')+'</small></div><div class="dash-list-item"><b>الأسئلة المحلية</b><small>'+faqs.map(function(x){return esc(x.title)}).join(' · ')+'</small></div>';
}
renderPreviewLocal();
var pd=$('#dash-prev-desk'),pm=$('#dash-prev-mob');
if(pd)pd.addEventListener('click',function(){$('#dash-preview-frame').classList.remove('mob');pd.setAttribute('aria-pressed','true');pm.setAttribute('aria-pressed','false')});
if(pm)pm.addEventListener('click',function(){$('#dash-preview-frame').classList.add('mob');pm.setAttribute('aria-pressed','true');pd.setAttribute('aria-pressed','false')});
var reviewBtn=$('#dash-publish-review');
if(reviewBtn)reviewBtn.addEventListener('click',function(){
 var drafts={};try{drafts=JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}')}catch(e){}
 var pageDrafts=Object.keys(store.pageSeo||{});
 $('#dash-publish-summary').innerHTML=
 '<div class="dash-list-item"><b>مسودات مقالات محلية: '+Object.keys(drafts).length+'</b><small>'+Object.keys(drafts).map(esc).join(' · ')+'</small></div>'+
 '<div class="dash-list-item"><b>مسودات SEO صفحات: '+pageDrafts.length+'</b><small>'+pageDrafts.map(esc).join(' · ')+'</small></div>'+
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
showSection('overview');
})();
