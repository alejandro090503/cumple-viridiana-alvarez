/* INSERTAR: en index.html, antes de </body>, después de cargar GSAP */
(function(){
  var sec=document.getElementById('regalos'),rain=document.getElementById('ls-rain'),
      btn=document.getElementById('ls-btn'),body=document.getElementById('ls-body');
  if(!sec||!rain||!btn||!window.gsap)return;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  var MAX=22,alive=0,visible=false,landed=false,spawn=null,drops=[];
  /* 3 profundidades: ancho px, duración s, opacidad */
  var DEPTHS=[{w:14,d:11,o:.38},{w:24,d:8,o:.6},{w:38,d:6,o:.8}];
  var NS='http://www.w3.org/2000/svg';

  function drop(){
    if(!visible||alive>=MAX||reduce)return;
    var dp=DEPTHS[Math.floor(Math.random()*3)],el=document.createElementNS(NS,'svg');
    el.setAttribute('viewBox','0 0 34 24');el.setAttribute('class','ls-drop');
    el.style.width=dp.w+'px';el.style.height=(dp.w*24/34)+'px';
    el.style.left=(Math.random()*100)+'%';
    el.innerHTML='<rect x="1" y="1" width="32" height="22" rx="2.5" fill="#FFF7EC" stroke="#B87333" stroke-width="1.3"/>'+
      '<path d="M1 1 L17 13 L33 1" fill="none" stroke="#B87333" stroke-width="1.3" stroke-linejoin="round"/>'+
      '<circle cx="17" cy="13" r="3.2" fill="#9b4b69"/>';
    rain.appendChild(el);alive++;
    var H=sec.offsetHeight+60,dur=dp.d*(.85+Math.random()*.3);
    var tl=gsap.timeline({onComplete:function(){kill(el,tl);}});
    tl.fromTo(el,{y:-50,x:0,rotation:(Math.random()-.5)*50},{y:H,x:(Math.random()-.5)*80,rotation:(Math.random()-.5)*170,duration:dur,ease:'none'},0)
      .fromTo(el,{opacity:0},{opacity:dp.o,duration:dur*.15,ease:'power1.out'},0)
      .to(el,{opacity:0,duration:dur*.2,ease:'power1.in'},dur*.8);
    drops.push(tl);
    if(!visible)tl.pause();
  }
  function kill(el,tl){
    if(el.parentNode){el.remove();alive--;}
    var i=drops.indexOf(tl);if(i>-1)drops.splice(i,1);
  }
  function loop(){spawn=gsap.delayedCall(.45,function(){drop();loop();});}

  function setVisible(v){
    visible=v;
    drops.forEach(function(t){v?t.resume():t.pause();});
    if(v&&!spawn){for(var i=0;i<6;i++)gsap.delayedCall(i*.22,drop);loop();}
    if(!v&&spawn){spawn.kill();spawn=null;}
  }

  function land(cb){
    if(landed){if(cb)cb();return;}
    landed=true;
    gsap.killTweensOf(btn);
    gsap.fromTo(btn,{opacity:0,y:-150,rotation:-12,scale:.82},
      {opacity:1,y:0,rotation:0,scale:1,duration:reduce?.01:1.1,ease:reduce?'none':'back.out(1.5)',
       onComplete:function(){body.classList.add('ls-landed');btn.classList.add('ls-ready');if(cb)cb();}});
  }

  if('IntersectionObserver' in window){
    new IntersectionObserver(function(e){setVisible(e[0].isIntersecting);},{rootMargin:'60px'}).observe(sec);
    new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();land();}},{threshold:.5}).observe(btn.parentNode);
  }else{setVisible(true);land();}

  /* Toque infalible: si tocan antes de aterrizar, aterriza y abre */
  function toggle(e){
    if(e)e.preventDefault();
    var go=function(){
      var open=btn.classList.toggle('ls-open');
      btn.setAttribute('aria-expanded',open?'true':'false');
      btn.setAttribute('aria-label',open?'Sobre abierto, toca para cerrar':'Sobre, toca para abrir');
      if(open){body.classList.remove('ls-landed');}else if(landed){body.classList.add('ls-landed');}
      var h=btn.querySelector('.ls-hint');if(h)h.textContent=open?'Toca para cerrar':'Toca para abrir';
    };
    if(!landed){land(go);}else go();
  }
  btn.addEventListener('click',toggle);
})();
