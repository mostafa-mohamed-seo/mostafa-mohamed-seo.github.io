
/* Design 1 interactions: typed search, pointer light, mobile nav. */
(function(){"use strict";
 var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.querySelectorAll('.burger').forEach(function(b){b.addEventListener('click',function(){var n=document.getElementById(b.getAttribute('aria-controls')||'site-nav');if(!n)return;var open=n.classList.toggle('open');b.setAttribute('aria-expanded',open?'true':'false');});});
 var q=document.getElementById('typedQ');
 if(q&&!reduce){var phrases=q.getAttribute('data-phrases').split('|'),pi=0,ci=phrases[0].length,del=false;
  setInterval(function(){var p=phrases[pi];if(del){ci--;if(ci===0){del=false;pi=(pi+1)%phrases.length;}}else{ci++;if(ci===p.length+14)del=true;}q.textContent=phrases[pi].slice(0,Math.min(ci,phrases[pi].length));},72);}
 if(reduce||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
 document.querySelectorAll('.hero,.service-lead,.card,.path,.job,.quote,.blog-card,.hub-guide,.steps li').forEach(function(el){
  el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');el.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');el.style.setProperty('--hx',((e.clientX-r.left)/r.width*100)+'%');el.style.setProperty('--hy',((e.clientY-r.top)/r.height*100)+'%');},{passive:true});});
})();

/* قسم النتائج: رحلة النتيجة (النموذج الأول المعتمد) */
(function(){
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sec=document.getElementById('results');
  if(!sec||!sec.querySelector('.res-panel')) return;
  document.documentElement.classList.add('js-res');
  var behavior=reduced?'auto':'smooth';
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

  /* دخول خفيف عند الظهور */
  var io=('IntersectionObserver' in window && !reduced)?new IntersectionObserver(function(es){
    es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
  },{threshold:.12}):null;
  function reveal(scope){
    (scope||sec).querySelectorAll('.res-card:not([hidden]),.res-featured').forEach(function(el){
      if(el.closest('.res-track')){
        var tr=el.closest('.res-track'),r=tr.getBoundingClientRect();
        if(!io||tr.dataset.revealed||(r.top<window.innerHeight&&r.bottom>0)) el.classList.add('in');
        else if(!tr.dataset.observed){
          tr.dataset.observed='1';
          var tio=new IntersectionObserver(function(es){
            es.forEach(function(en){
              if(!en.isIntersecting) return;
              tio.disconnect(); tr.dataset.revealed='1';
              tr.querySelectorAll('.res-card:not([hidden])').forEach(function(c){ c.classList.add('in'); });
            });
          },{threshold:.05});
          tio.observe(tr);
        }
      }
      else if(io) io.observe(el); else el.classList.add('in');
    });
  }

  /* ---------- النموذج 1: رحلة النتيجة ---------- */
  var panel1=sec.querySelector('.res-panel');
  var track=document.getElementById('resTrack');
  var featured=document.getElementById('resFeatured');
  var cards1=[].slice.call(track.querySelectorAll('.res-card'));
  var filter1='all', featuredCard=null;

  function countUp(el,val,dec,suffix){
    if(reduced||!window.requestAnimationFrame){ el.textContent=val.toFixed(dec)+suffix; return; }
    var t0=null,dur=950;
    function step(t){
      if(!t0)t0=t;
      var k=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-k,3);
      el.textContent=(val*e).toFixed(dec)+suffix;
      if(k<1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var ICONS={'mouse-pointer-click': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 9 5 12 1.8-5.2L21 14Z"/><path d="M7.2 2.2 8 5.1"/><path d="M5.1 8 2.2 7.2"/><path d="M14 4.1 12 6"/><path d="m6 12-1.9 2"/></svg>', 'eye': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>', 'target': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>'};
  function statHTML(icon,label,nowDisp,prevDisp,key,suffix){
    var prevTxt=prevDisp.indexOf('لا توجد')===0?prevDisp:'كانت '+prevDisp;
    return '<div class="res-stat"><small>'+ICONS[icon]+esc(label)+'</small>'+
      '<b><span data-count-'+key+'></span>'+(suffix?'<em>'+esc(suffix)+'</em>':'')+'</b><span>'+esc(prevTxt)+'</span></div>';
  }
  function barRow(label,nowDisp,prevDisp,nowN,prevN){
    var max=Math.max(nowN,prevN,1);
    return '<div class="res-bar-row"><span>'+label+'</span>'+
      '<div class="res-bar-track"><i class="res-bar prev" data-w="'+(prevN/max*100).toFixed(1)+'"></i>'+
      '<i class="res-bar now" data-w="'+(nowN/max*100).toFixed(1)+'"></i></div>'+
      '<div class="res-bar-vals">من '+esc(prevDisp)+' إلى <b>'+esc(nowDisp)+'</b></div></div>';
  }
  function setFeatured(card,scroll){
    featuredCard=card;
    var d=card.dataset;
    var body;
    if(d.ga&&!d.cNow&&!d.iNow&&!d.ctrNow&&!d.pNow){
      body='<p class="res-ga-note">'+esc(d.description||'لقطة اكتساب الزيارات من Google Analytics 4 كما هي من حساب القياس.')+'</p>';
    }else{
      body='<div class="res-stats">'+
        (d.cNow?statHTML('mouse-pointer-click','النقرات',d.cNow,d.cPrev,'c',d.cSuffix):'')+
        (d.iNow?statHTML('eye','الظهور',d.iNow,d.iPrev,'i',d.iSuffix):'')+
        (d.ctrNow?statHTML('target','نسبة النقر إلى الظهور',d.ctrNow,d.ctrPrev,'ctr',d.ctrSuffix):'')+
        (d.pNow?statHTML('target','متوسط الترتيب',d.pNow,d.pPrev,'p',''):'')+'</div>'+
        '<div class="res-bars">'+
        (d.cNow&&d.cPrevn?barRow('النقرات',d.cNow,d.cPrev,+d.cNown,+d.cPrevn):'')+
        (d.iNow&&d.iPrevn?barRow('الظهور',d.iNow,d.iPrev,+d.iNown,+d.iPrevn):'')+
        '<div class="res-legend"><span><i class="lg-now"></i>الفترة الأخيرة</span>'+
        '<span><i class="lg-prev"></i>الفترة السابقة</span></div></div>';
    }
    featured.innerHTML=
      '<a class="res-feat-shot" href="#" data-lightbox="'+d.img+'" data-cap="'+d.cap.replace(/"/g,'&quot;')+'" aria-label="تكبير: '+d.alt.replace(/"/g,'&quot;')+'">'+
      '<img src="'+d.img+'" width="1100" height="470" alt="'+d.alt.replace(/"/g,'&quot;')+'">'+
      '<span class="res-feat-tag">النتيجة المميزة · دوس للتكبير</span></a>'+
      '<div class="res-feat-body"><span class="res-feat-label">'+esc(d.label)+'</span>'+
      '<h3>'+esc(d.featuredTitle||d.title||(d.ga?'اكتساب الزيارات في GA4':'نتيجة '+d.period))+'</h3>'+
      '<p class="res-feat-meta">'+esc(d.period)+(d.ga?'':' مقارنة بالفترة السابقة')+' · المصدر: '+esc(d.source)+'</p>'+body+'</div>';
    featured.classList.add('in');
    featured.classList.remove('swap'); void featured.offsetWidth;
    if(!reduced) featured.classList.add('swap');
    if(!d.ga){
      if(d.cNow)countUp(featured.querySelector('[data-count-c]'),+d.cVal,+d.cDec,'');
      if(d.iNow)countUp(featured.querySelector('[data-count-i]'),+d.iVal,+d.iDec,'');
      if(d.ctrNow)countUp(featured.querySelector('[data-count-ctr]'),+d.ctrVal,+d.ctrDec,'');
      if(d.pNow)countUp(featured.querySelector('[data-count-p]'),+d.pVal,+d.pDec,'');
      requestAnimationFrame(function(){
        featured.querySelectorAll('.res-bar').forEach(function(b){ b.style.width=b.getAttribute('data-w')+'%'; });
      });
    }
    refreshSlider();
    if(scroll) featured.scrollIntoView({behavior:behavior,block:'center'});
  }
  function refreshSlider(){
    var shown=0;
    cards1.forEach(function(c){
      var match=(filter1==='all'||c.getAttribute('data-g')===filter1);
      c.hidden=!(match&&c!==featuredCard);
      if(!c.hidden) shown++;
    });
    document.getElementById('resSliderCount').textContent=shown+' لقطة تانية في الفترة دي';
    reveal(panel1);
    updateProgress();
  }
  function applyFilter1(g){
    filter1=g;
    var match=cards1.filter(function(c){ return g==='all'||c.getAttribute('data-g')===g; });
    var pick=(g==='all')?(cards1.filter(function(c){return c.dataset.featured==='1';})[0]||match[0]):(match.filter(function(c){return c.dataset.featured==='1';})[0]||match[0]);
    track.scrollLeft=0;
    setFeatured(pick,false);
  }
  panel1.querySelectorAll('.res-filter').forEach(function(btn){
    btn.addEventListener('click',function(){
      panel1.querySelectorAll('.res-filter').forEach(function(b){
        b.setAttribute('aria-pressed',b===btn?'true':'false');
      });
      applyFilter1(btn.getAttribute('data-g'));
    });
  });
  track.addEventListener('click',function(e){
    var b=e.target.closest('[data-feature]');
    if(b) setFeatured(b.closest('.res-card'),true);
  });
  document.getElementById('resNext').addEventListener('click',function(){
    track.scrollBy({left:-track.clientWidth*.82,behavior:behavior});
  });
  document.getElementById('resPrev').addEventListener('click',function(){
    track.scrollBy({left:track.clientWidth*.82,behavior:behavior});
  });
  function updateProgress(){
    var bar=document.getElementById('resProgress');
    var max=track.scrollWidth-track.clientWidth;
    var k=max>0?Math.abs(track.scrollLeft)/max:0;
    bar.style.width=(8+k*92)+'%';
  }
  track.addEventListener('scroll',updateProgress,{passive:true});
  /* سحب بالماوس */
  var drag=null,suppressClick=false;
  track.addEventListener('pointerdown',function(e){
    if(e.pointerType!=='mouse') return;
    drag={x:e.clientX,sl:track.scrollLeft,moved:false};
  });
  track.addEventListener('pointermove',function(e){
    if(!drag) return;
    var dx=e.clientX-drag.x;
    if(Math.abs(dx)>6){ drag.moved=true; track.classList.add('dragging'); }
    if(drag.moved) track.scrollLeft=drag.sl-dx;
  });
  function endDrag(){
    if(drag&&drag.moved){ suppressClick=true; setTimeout(function(){suppressClick=false;},60); }
    drag=null; track.classList.remove('dragging');
  }
  track.addEventListener('pointerup',endDrag);
  track.addEventListener('pointercancel',endDrag);
  track.addEventListener('click',function(e){
    if(suppressClick){ e.preventDefault(); e.stopPropagation(); }
  },true);
  applyFilter1('all');
  /* ضمان ظهور بطاقات السلايدر حتى لو لم يعمل مراقب الدخول */
  setTimeout(function(){
    track.querySelectorAll('.res-card:not([hidden])').forEach(function(c){ c.classList.add('in'); });
  },1400);

  reveal(panel1);

  /* Lightbox: تكبير اللقطة مع أرقامها وفترتها ومصدرها + تنقل */
  var lb=document.getElementById('lb');
  if(lb){
    var lbImg=lb.querySelector('img'), lbCap=document.getElementById('lbCap'), lbList=[], lbIdx=0;
    function lbShow(n){
      if(!lbList.length) return;
      lbIdx=(n+lbList.length)%lbList.length;
      var a=lbList[lbIdx], im=a.querySelector('img');
      lbImg.src=a.getAttribute('data-lightbox'); lbImg.alt=im?im.alt:'';
      if(lbCap) lbCap.textContent=a.getAttribute('data-cap')||(im?im.alt:'');
    }
    document.addEventListener('click',function(e){
      var a=e.target.closest('[data-lightbox]'); if(!a) return;
      e.preventDefault();
      lbList=[].slice.call(sec.querySelectorAll('[data-lightbox]')).filter(function(x){
        return !x.closest('[hidden]');
      });
      if(!lbList.length) lbList=[a];
      lbShow(lbList.indexOf(a));
      if(lb.showModal){ if(!lb.open) lb.showModal(); } else lb.setAttribute('open','');
    });
    document.getElementById('lbx').addEventListener('click',function(){ lb.close(); });
    document.getElementById('lbPrev').addEventListener('click',function(){ lbShow(lbIdx-1); });
    document.getElementById('lbNext').addEventListener('click',function(){ lbShow(lbIdx+1); });
    lb.addEventListener('click',function(e){ if(e.target===lb) lb.close(); });
    document.addEventListener('keydown',function(e){
      if(!lb.open) return;
      if(e.key==='ArrowLeft') lbShow(lbIdx+1);
      if(e.key==='ArrowRight') lbShow(lbIdx-1);
    });
  }
})();
/* close mobile menu on Escape and on outside click */
(function(){function close(){var n=document.getElementById('site-nav'),b=document.querySelector('.burger');if(!n||!n.classList.contains('open'))return;n.classList.remove('open');if(b){b.setAttribute('aria-expanded','false');}}
document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
document.addEventListener('click',function(e){if(e.target.closest('header.top'))return;close();});})();

/* floating WhatsApp: appear only after the hero scrolls away (desktop hides it in CSS) */
(function(){var f=document.querySelector('.fab');if(!f)return;
function t(){document.documentElement.classList.toggle('fab-on',window.scrollY>240);}
t();window.addEventListener('scroll',t,{passive:true});})();
