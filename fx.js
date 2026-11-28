/* ===== LAPISAN ANIMASI TAMBAHAN (fx.js) =====
   Semua gerak memakai transform / opacity / translate (jalur GPU, tidak memicu layout) dan satu loop rAF bersama.
   Otomatis berhenti saat: Animasi dimatikan (.noanim), perangkat lambat (.lite), transisi menu berjalan (.moving),
   tab tersembunyi, atau pengguna memilih "kurangi gerakan". Tidak mengubah logika di script.js / musik.js.
     1. Kursor cincin yang mengikuti dengan halus        (desktop)
     2. Miring 3D + kilau cahaya mengikuti kursor         (kotak, kartu, baris, foto)
     3. Tombol "magnet" yang ditarik mendekati kursor
     4. Riak tinta saat tombol ditekan
     5. Garis kilat diagonal melintas di latar            (#shards)
     6. Bilah kemajuan scroll + paralaks judul besar
     7. Elemen dan paragraf muncul saat di-scroll mendekat */
(function(){
  var root=document.documentElement,body=document.body,
      view=document.getElementById('view'),
      FINE=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches,
      REDUCE=false,   /* tidak lagi mengikuti pengaturan sistem; pakai tombol Animasi */
      $=function(s){return document.querySelector(s)};
  function on(){return !REDUCE&&!document.hidden&&!root.classList.contains('noanim')&&!root.classList.contains('lite')&&!root.classList.contains('moving')}
  function mk(tag,id,cls){var e=document.createElement(tag);if(id)e.id=id;if(cls)e.className=cls;e.setAttribute('aria-hidden','true');return e}

  /* ---------- 5. garis kilat di latar ---------- */
  (function(){
    if(REDUCE)return;
    var box=mk('div','shards'),n=FINE?11:6,i,s,c=['#fff','#fff','#3de0ff','#3de0ff','#e8112d'];
    for(i=0;i<n;i++){
      s=document.createElement('i');
      var w=6+Math.random()*20,h=.9+Math.random()*2.4;
      s.style.cssText='top:'+(Math.random()*96).toFixed(1)+'%;width:'+w.toFixed(1)+'vmax;height:'+h.toFixed(2)+'rem;'+
        'animation-duration:'+(15+Math.random()*22).toFixed(1)+'s;animation-delay:-'+(Math.random()*30).toFixed(1)+'s;'+
        '--o:'+(.06+Math.random()*.14).toFixed(2)+';--c:'+c[i%c.length];
      box.appendChild(s);
    }
    var water=$('.water');water.parentNode.insertBefore(box,water.nextSibling);
  })();

  /* ---------- 6. bilah kemajuan scroll + paralaks judul ---------- */
  var sp=mk('div','sp'),spi=document.createElement('i');sp.appendChild(spi);body.appendChild(sp);
  var gt=$('#gt'),sraf=0;
  function scrollTick(){
    sraf=0;
    var st=view.scrollTop,max=view.scrollHeight-view.clientHeight;
    spi.style.transform='scaleX('+(max>8?Math.min(1,st/max):0).toFixed(4)+')';
    sp.classList.toggle('show',max>8&&!view.hidden);
    if(gt&&on())gt.style.transform='translate3d(0,'+(st*.38).toFixed(1)+'px,0)';
  }
  if(view)view.addEventListener('scroll',function(){if(!sraf)sraf=requestAnimationFrame(scrollTick)},{passive:true});

  /* ---------- 7. muncul saat di-scroll mendekat ---------- */
  var io=null,ioSc=[];
  function reveal(el){
    el.classList.remove('rv');
    if(el.animate&&on())el.animate([{opacity:0,transform:'translate3d(0,34px,0) skewX(-5deg)'},{opacity:1,transform:'none'}],
      {duration:750,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
  }
  if('IntersectionObserver' in window&&!REDUCE){
    io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);reveal(e.target)}});
    },{root:view,rootMargin:'0px 0px -7% 0px',threshold:.06});
    /* paragraf di dalam kotak yang bisa di-scroll: dua paragraf pertama langsung tampak, sisanya muncul saat digulir sampai */
    [].slice.call(document.querySelectorAll('.sc')).forEach(function(sc){
      var o=new IntersectionObserver(function(es){
        es.forEach(function(e){if(e.isIntersecting){o.unobserve(e.target);reveal(e.target)}});
      },{root:sc,rootMargin:'0px 0px -6% 0px',threshold:.05});
      [].slice.call(sc.children).forEach(function(p,k){if(k>=2){p.classList.add('rv');o.observe(p)}});
      ioSc.push(o);
    });
    /* bagian yang berada di bawah layar saat menu dibuka */
    document.addEventListener('panelshown',function(){
      var pn=document.querySelector('#view .pn:not([hidden])');if(!pn)return;
      [].slice.call(pn.querySelectorAll('.st')).forEach(function(el){
        if(el.getAttribute('data-rv'))return;
        if(el.getBoundingClientRect().top>innerHeight*.94){el.setAttribute('data-rv','1');el.classList.add('rv');io.observe(el)}
      });
      requestAnimationFrame(scrollTick);
    });
  }else document.addEventListener('panelshown',function(){requestAnimationFrame(scrollTick)});

  /* ---------- 4. riak tinta ---------- */
  document.addEventListener('pointerdown',function(e){
    if(!on())return;
    var b=e.target.closest&&e.target.closest('.snd,.keys button,.tabs button,.row,.opt,.mail,.gi,.stp');
    if(!b||!b.animate)return;
    var r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2,s=document.createElement('span');
    s.className='rip';s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
    b.appendChild(s);
    s.animate([{transform:'scale(0)',opacity:.55},{transform:'scale(1)',opacity:0}],{duration:620,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=function(){s.remove()};
  },{passive:true});

  /* ---------- 1-3. kursor, miring 3D, magnet: satu loop rAF ---------- */
  if(!FINE||REDUCE)return;
  var TILT='.box,.card,.sk,.detail,.row,.galw .gi,.pic,.opt',
      MAG='.keys button,.tabs button,.snd:not(.vol),.stp',
      ring=mk('div','cur'),dot=mk('div','curd');
  ring.innerHTML='<i></i>';body.appendChild(ring);body.appendChild(dot);
  var px=-200,py=-200,rx=-200,ry=-200,seen=false,raf=0,tg=null,pressed=false,
      act=new Map(),mags=[],magRects=null;

  function maxTilt(el){
    if(el.classList.contains('pic'))return 11;
    if(el.classList.contains('gi'))return 8;
    return 3.2;
  }
  function loop(){
    raf=0;var busy=false,i,m,el,s,r,k;
    if(!on()){reset();ring.classList.remove('v');dot.classList.remove('v');return}

    /* kursor: cincin menyusul dengan lerp, titik mengikuti langsung */
    rx+=(px-rx)*.22;ry+=(py-ry)*.22;
    ring.style.transform='translate3d('+rx.toFixed(1)+'px,'+ry.toFixed(1)+'px,0)';
    dot.style.transform='translate3d('+px.toFixed(1)+'px,'+py.toFixed(1)+'px,0)';
    if(Math.abs(px-rx)+Math.abs(py-ry)>.4)busy=true;

    /* miring 3D */
    act.forEach(function(s,el){
      var ttx=0,tty=0;
      if(s.hover&&s.r){
        var u=(px-s.r.left)/s.r.width,v=(py-s.r.top)/s.r.height;
        u=u<0?0:u>1?1:u;v=v<0?0:v>1?1:v;
        ttx=(v-.5)*-2*s.max;tty=(u-.5)*2*s.max;
        el.style.setProperty('--gx',(u*s.r.width).toFixed(0)+'px');el.style.setProperty('--gy',(v*s.r.height).toFixed(0)+'px');
      }
      var ddx=(ttx-s.cx)*.16,ddy=(tty-s.cy)*.16;s.cx+=ddx;s.cy+=ddy;
      if(!s.hover&&Math.abs(s.cx)+Math.abs(s.cy)<.02){
        el.style.transform='';el.style.willChange='';el.classList.remove('fxt');act.delete(el);
      }else{
        el.style.transform='perspective(850px) rotateX('+s.cx.toFixed(2)+'deg) rotateY('+s.cy.toFixed(2)+'deg)';
        if(Math.abs(ddx)+Math.abs(ddy)>.004)busy=true;
      }
    });

    /* magnet */
    if(!magRects){magRects=mags.map(function(b){var r=b.getBoundingClientRect();
      /* hapus pergeseran sementara supaya pusat tombol tidak ikut bergeser */
      return {b:b,x:r.left+r.width/2-(b._mx||0),y:r.top+r.height/2-(b._my||0),w:r.width,h:r.height}})}
    for(i=0;i<magRects.length;i++){
      m=magRects[i];if(!m.w)continue;var dx=px-m.x,dy=py-m.y,d=Math.sqrt(dx*dx+dy*dy),reach=Math.max(m.w,m.h)*.9+34,tx=0,ty=0;
      if(d<reach&&!m.b.hidden){var f=(1-d/reach);tx=dx*.32*f;ty=dy*.32*f}
      var b=m.b,ex=(tx-(b._mx||0))*.2,ey=(ty-(b._my||0))*.2;b._mx=(b._mx||0)+ex;b._my=(b._my||0)+ey;
      if(Math.abs(b._mx)+Math.abs(b._my)<.03&&!tx&&!ty){if(b._mo){b.style.translate='';b._mo=0}}
      else{b.style.translate=b._mx.toFixed(2)+'px '+b._my.toFixed(2)+'px';b._mo=1;if(Math.abs(ex)+Math.abs(ey)>.004)busy=true}
    }
    if(busy)raf=requestAnimationFrame(loop);
  }
  function kick(){if(!raf)raf=requestAnimationFrame(loop)}
  function reset(){
    act.forEach(function(s,el){el.style.transform='';el.style.willChange='';el.classList.remove('fxt')});act.clear();
    mags.forEach(function(b){b.style.translate='';b._mx=b._my=0;b._mo=0});
  }
  function refreshMags(){mags=[].slice.call(document.querySelectorAll(MAG));magRects=null}
  refreshMags();
  window.addEventListener('resize',function(){magRects=null;act.forEach(function(s){s.r=null})});
  document.addEventListener('panelshown',function(){setTimeout(function(){refreshMags()},120)});
  if(view)view.addEventListener('scroll',function(){act.forEach(function(s,el){if(s.hover)s.r=el.getBoundingClientRect()})},{passive:true});
  /* rect tombol tetap (fixed), tapi tampil / sembunyi tombol (A/B) mengubah posisi */
  new MutationObserver(function(){magRects=null}).observe($('.keys'),{attributes:true,subtree:true,attributeFilter:['hidden']});

  var lastEl=null;
  document.addEventListener('pointermove',function(e){
    if(e.pointerType!=='mouse')return;
    px=e.clientX;py=e.clientY;
    if(!seen){seen=true;rx=px;ry=py}
    ring.classList.add('v');dot.classList.add('v');
    if(on()){
      var t=e.target.closest?e.target.closest(TILT):null;
      if(t!==lastEl){
        if(lastEl){var o=act.get(lastEl);if(o)o.hover=false}
        lastEl=t;
        if(t&&!t.disabled){
          var s=act.get(t);
          if(!s){s={cx:0,cy:0,hover:true,r:null,max:maxTilt(t)};act.set(t,s);t.classList.add('fxt');t.style.willChange='transform'}
          s.hover=true;s.r=t.getBoundingClientRect();
        }
      }
      var hot=e.target.closest&&e.target.closest('a,button,.row,.opt,.it,.gi,.pic,input');
      ring.classList.toggle('hot',!!hot);
    }
    kick();
  },{passive:true});
  document.addEventListener('pointerdown',function(){pressed=true;ring.classList.add('down')},{passive:true});
  document.addEventListener('pointerup',function(){pressed=false;ring.classList.remove('down')},{passive:true});
  document.addEventListener('pointerleave',function(){seen=false;px=py=-200;ring.classList.remove('v');dot.classList.remove('v')});
  document.documentElement.addEventListener('mouseleave',function(){ring.classList.remove('v');dot.classList.remove('v');if(lastEl){var o=act.get(lastEl);if(o)o.hover=false;lastEl=null}kick()});
  document.addEventListener('visibilitychange',function(){if(document.hidden)reset()});
})();
