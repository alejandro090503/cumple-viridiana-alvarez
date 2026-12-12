/* INSERTAR: en index.html, antes de </body>, después de cargar GSAP */
(function(){
  var scene=document.getElementById('cg-scene'),ring=document.getElementById('cg-ring');
  if(!scene||!ring||!window.gsap)return;
  var cards=[].slice.call(ring.querySelectorAll('.cg-card')),n=cards.length;
  if(!n)return;
  var lb=document.getElementById('cg-lb'),lbImg=document.getElementById('cg-lb-img'),lbX=document.getElementById('cg-lb-x');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  var rot=0,vel=0,auto=reduce?0:9,drag=false,moved=false,sx=0,lx=0,lt=0,srot=0,visible=true,openedAt=0;

  function layout(){
    var w=cards[0].offsetWidth||200,r=Math.round((w+22)/2/Math.tan(Math.PI/n));
    cards.forEach(function(c,i){c.style.transform='rotateY('+(360/n*i)+'deg) translateZ('+r+'px)';});
    ring.style.transform='translateZ('+(-r)+'px) rotateY('+rot+'deg)';
    ring._r=r;
  }
  function apply(){ring.style.transform='translateZ('+(-(ring._r||0))+'px) rotateY('+rot+'deg)';}
  layout();addEventListener('resize',layout);

  gsap.ticker.add(function(time,dt){
    if(!visible||drag)return;
    var s=dt/1000;
    rot+=(auto+vel)*s;
    vel*=Math.pow(.04,s); /* inercia: se apaga y retoma el giro automático */
    if(Math.abs(vel)<.05)vel=0;
    apply();
  });
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(e){visible=e[0].isIntersecting;},{rootMargin:'120px'}).observe(scene);
  }

  ring.addEventListener('pointerdown',function(e){
    drag=true;moved=false;sx=lx=e.clientX;lt=performance.now();srot=rot;vel=0;
    ring.classList.add('cg-drag');
  });
  addEventListener('pointermove',function(e){
    if(!drag)return;
    var dx=e.clientX-sx;
    if(Math.abs(dx)>6)moved=true;
    rot=srot+dx*.4;
    var now=performance.now(),dt=Math.max(now-lt,1);
    vel=(e.clientX-lx)*.4/dt*1000;lx=e.clientX;lt=now;
    vel=Math.max(-420,Math.min(420,vel));
    apply();
  });
  function up(){if(!drag)return;drag=false;ring.classList.remove('cg-drag');}
  addEventListener('pointerup',up);addEventListener('pointercancel',up);

  /* Lightbox: abre en click (no en pointerup) */
  ring.addEventListener('click',function(e){
    if(moved){moved=false;return;}
    var c=e.target.closest&&e.target.closest('.cg-card');
    if(!c||!lb)return;
    var img=c.querySelector('img');
    lbImg.src=img.getAttribute('src');lbImg.alt=img.alt;
    lb.classList.add('cg-on');lb.setAttribute('aria-hidden','false');openedAt=Date.now();
  });
  function close(){lb.classList.remove('cg-on');lb.setAttribute('aria-hidden','true');}
  if(lb){
    lb.addEventListener('click',function(){if(Date.now()-openedAt>350)close();});
    lbX.addEventListener('click',function(e){e.stopPropagation();close();});
    addEventListener('keydown',function(e){if(e.key==='Escape')close();});
  }
})();
