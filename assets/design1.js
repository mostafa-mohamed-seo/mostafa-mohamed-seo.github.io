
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
