/* ===== MUSIK LATAR =====
   Ada file mp3  -> playlist diacak (shuffle), lagu berikutnya otomatis saat satu lagu selesai.
   Tidak ada mp3 -> musik lo-fi dibuat otomatis di browser.
   Setiap lagu mulai diputar, kartu "Sedang diputar" (#np) muncul dari kanan ke kiri: judul, waktu, bilah posisi lagu yang bisa digeser,
   tombol -10 dtk / jeda / +10 dtk / lagu berikutnya. Tombol "Lagu" di pojok atas membuka kartu kapan saja. Gaya di style.css. */
(function(){
  var $=function(s){return document.querySelector(s)},mb=$('#mus'),mt=$('#mt'),vol=$('#vol'),nx=$('#nxt'),toast=$('#toast'),
      want=true,c=null,master=null,nzb=null,timer=null,next=0,step=0,el=null,tt=0,BPM=84,V=60,
      LIST=window.PLAYLIST||[],order=[],pos=-1,last=-1,errs=0,res=null,silent=false,pending=null,npEl=null,npo=$('#npo'),userPaused=false,npHold=0,npTimer=0,npDrag=false,npT=null;
  try{var rs=JSON.parse(sessionStorage.getItem('mus')||'null');if(rs&&LIST[rs.i])res=rs}catch(e){}
  try{if(localStorage.getItem('musik')==='off')want=false;var sv=localStorage.getItem('musikvol');if(sv!==null)V=+sv}catch(e){}
  vol.value=V;
  if(LIST.length){nx.hidden=false;if(npo)npo.hidden=false}
  function say(t){toast.textContent=t;toast.classList.remove('off');clearTimeout(tt);tt=setTimeout(function(){toast.classList.add('off')},2600)}
  function ui(){mb.setAttribute('aria-pressed',want);mt.textContent=(window.matchMedia&&matchMedia('(max-width:480px)').matches)?'Musik':(want?'Musik: nyala':'Musik: mati')}

  /* --- kartu "Sedang diputar": judul, waktu, bilah posisi (bisa digeser), -10 dtk / jeda / +10 dtk / berikutnya --- */
  function fmt(t){t=isFinite(t)&&t>0?Math.floor(t):0;return Math.floor(t/60)+':'+('0'+t%60).slice(-2)}
  function build(){
    if(npEl)return;
    npEl=document.createElement('div');npEl.id='np';npEl.setAttribute('role','region');npEl.setAttribute('aria-label','Pemutar lagu');
    npEl.innerHTML='<small>Sedang diputar</small><b class="npn"></b>'+
      '<div class="npt"><span class="npc">0:00</span><input class="seek" type="range" min="0" max="1000" value="0" step="1" aria-label="Atur posisi lagu"><span class="npd">0:00</span></div>'+
      '<div class="npb"><button type="button" data-a="back" aria-label="Mundur 10 detik">-10</button><button type="button" data-a="play" class="pp" aria-label="Jeda atau putar">&#10074;&#10074;</button><button type="button" data-a="fwd" aria-label="Maju 10 detik">+10</button><button type="button" data-a="next" aria-label="Lagu berikutnya">&#9197;</button></div>';
    document.body.appendChild(npEl);
    npT={n:npEl.querySelector('.npn'),c:npEl.querySelector('.npc'),d:npEl.querySelector('.npd'),s:npEl.querySelector('.seek'),p:npEl.querySelector('.pp')};
    /* jangan ikut menjalankan geser-halaman / tombol keyboard menu saat kartu dipakai */
    ['touchstart','touchend'].forEach(function(n){npEl.addEventListener(n,function(e){e.stopPropagation()},{passive:true})});
    npEl.addEventListener('mouseenter',function(){npHold=1;clearTimeout(npTimer)});
    npEl.addEventListener('mouseleave',function(){npHold=0;npArm()});
    npEl.addEventListener('focusin',function(){npHold=1;clearTimeout(npTimer)});
    npEl.addEventListener('focusout',function(e){if(!npEl.contains(e.relatedTarget)){npHold=0;npArm()}});
    npEl.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();npHide();if(npo)npo.focus()}});
    npT.s.addEventListener('pointerdown',function(){npDrag=true;clearTimeout(npTimer)});
    window.addEventListener('pointerup',function(){if(npDrag){npDrag=false;npArm()}});
    npT.s.addEventListener('input',function(){var d=el&&el.duration;npT.s.style.setProperty('--p',(npT.s.value/10)+'%');if(isFinite(d))npT.c.textContent=fmt(d*npT.s.value/1000)});
    npT.s.addEventListener('change',function(){var d=el&&el.duration;if(isFinite(d)){try{el.currentTime=d*npT.s.value/1000}catch(e){}}});
    npEl.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b||!el)return;var a=b.getAttribute('data-a'),d=el.duration;
      if(window.sfxPlay)sfxPlay('nav');
      if(a==='play'){
        if(el.paused){if(!want){want=true;try{localStorage.setItem('musik','on')}catch(x){}ui()}userPaused=false;start()}
        else{userPaused=true;el.pause()}
      }else if(a==='back'){el.currentTime=Math.max(0,el.currentTime-10)}
      else if(a==='fwd'){if(isFinite(d))el.currentTime=Math.min(d-.2,el.currentTime+10)}
      else if(a==='next'){if(!want){want=true;ui()}nextTrack()}
      npSync();
    });
  }
  function npSync(){
    if(!npT||!el)return;
    var d=el.duration,t=el.currentTime;
    npT.d.textContent=fmt(d);
    if(!npDrag){npT.c.textContent=fmt(t);var v=isFinite(d)&&d>0?t/d*1000:0;npT.s.value=v;npT.s.style.setProperty('--p',(v/10)+'%')}
    var pa=el.paused;npT.p.innerHTML=pa?'&#9654;':'&#10074;&#10074;';
  }
  function npArm(){clearTimeout(npTimer);if(npHold||npDrag)return;npTimer=setTimeout(npHide,7000)}
  function npShow(){build();npEl.classList.remove('pop');void npEl.offsetWidth;npEl.classList.add('pop');npEl.classList.add('show');if(npo)npo.setAttribute('aria-expanded','true');npSync();npArm()}
  function npHide(){clearTimeout(npTimer);if(!npEl)return;npEl.classList.remove('show');if(npo)npo.setAttribute('aria-expanded','false')}
  function np(name){
    if(window.sfxPlay)sfxPlay('toast');
    build();npT.n.textContent=name;npShow();
  }
  if(npo)npo.addEventListener('click',function(e){e.stopPropagation();build();if(npEl.classList.contains('show'))npHide();else{if(last>=0)npT.n.textContent=LIST[last].name;npShow()}});

  /* --- playlist shuffle (Fisher-Yates) --- */
  function shuffle(){
    var i,j,t;order=LIST.map(function(_,n){return n});
    for(i=order.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=order[i];order[i]=order[j];order[j]=t}
    /* jangan ulang lagu yang sama persis di pergantian putaran */
    if(order.length>1&&order[0]===last){t=order[0];order[0]=order[order.length-1];order[order.length-1]=t}
    pos=-1;
  }
  function nextTrack(){
    if(!LIST.length||!el)return;
    userPaused=false;
    pos++;if(pos>=order.length){shuffle();pos=0}
    last=order[pos];
    el.src=LIST[last].src;
    if(res&&res.i===last){var rt=res.t;el.addEventListener('loadedmetadata',function f(){el.removeEventListener('loadedmetadata',f);try{el.currentTime=rt}catch(e){}})}
    res=null;
    el.play().catch(function(){say('Ketuk di mana saja untuk memulai musik')});
    /* judul baru ditampilkan saat lagu benar-benar mulai berbunyi (event 'playing'); lanjut dari halaman lain tidak diumumkan ulang */
    pending=LIST[last].name;
    silent=false;
  }

  function mf(n){return 440*Math.pow(2,(n-69)/12)}
  var CH=[{r:45,n:[57,60,64,67]},{r:41,n:[53,57,60,64]},{r:38,n:[53,57,60,65]},{r:40,n:[56,59,62,64]}],
      ARP=[0,-1,2,-1,3,-1,2,-1,1,-1,3,-1,2,3,-1,-1];
  function voice(type,f,t,dur,vl,lp){
    var o=c.createOscillator(),g=c.createGain(),out=o;
    o.type=type;o.frequency.value=f;
    if(lp){var fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;o.connect(fl);out=fl}
    out.connect(g);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vl,t+.02);
    g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(master);o.start(t);o.stop(t+dur+.05);
  }
  function kick(t){var o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(140,t);
    o.frequency.exponentialRampToValueAtTime(42,t+.16);g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);
    o.connect(g);g.connect(master);o.start(t);o.stop(t+.25)}
  function hiss(t,dur,type,fr,vl){
    var s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
    s.buffer=nzb;f.type=type;f.frequency.value=fr;
    g.gain.setValueAtTime(vl,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur+.02);
  }
  function play(s,t){
    var bar=Math.floor(step/16)%4,ch=CH[bar],sec=60/BPM/4;
    if(s===0||s===7||s===10)kick(t);
    if(s===4||s===12)hiss(t,.14,'bandpass',1800,.22);
    if(s%2===0)hiss(t,.04,'highpass',7500,s%4===0?.1:.06);
    if(s===14)hiss(t,.12,'highpass',6500,.07);
    if(s===0||s===6||s===10||s===14)voice('triangle',mf(ch.r+(s===6?7:0)),t,sec*3.5,.34,600);
    if(s===0)ch.n.forEach(function(n){voice('sawtooth',mf(n),t,sec*15,.028,1100)});
    var a=ARP[s];if(a>=0)voice('sine',mf(ch.n[a]+12),t,sec*2.6,.1);
    if(s===8&&bar%2===1)voice('triangle',mf(ch.n[3]+24),t,sec*5,.06);
  }
  function sched(){
    var sec=60/BPM/4;
    while(next<c.currentTime+.2){play(step%16,next+(step%2?sec*.14:0));next+=sec;step++}
  }
  function level(){var g=V/100*.55;if(master)master.gain.setTargetAtTime(g,c.currentTime,.08);if(el)el.volume=V/100}
  function start(){
    try{
      if(LIST.length){
        if(!el){
          el=new Audio();el.preload='metadata';
          el.addEventListener('ended',nextTrack);
          ['timeupdate','durationchange','play','pause','emptied'].forEach(function(n){el.addEventListener(n,npSync)});
          el.addEventListener('playing',function(){errs=0;if(pending){np(pending);pending=null}});
          el.addEventListener('error',function(){if(++errs<=LIST.length)nextTrack();else say('Lagu tidak bisa diputar')});
          shuffle();if(res){var ix=order.indexOf(res.i);if(ix>0){order.splice(ix,1);order.unshift(res.i)}silent=true}level();nextTrack();return;
        }
        level();el.play().catch(function(){});return;
      }
      if(!c){
        c=new (window.AudioContext||window.webkitAudioContext)();
        var comp=c.createDynamicsCompressor();master=c.createGain();master.gain.value=.0001;
        master.connect(comp);comp.connect(c.destination);
        var n=c.sampleRate;nzb=c.createBuffer(1,n,n);var d=nzb.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
      }
      if(c.state==='suspended')c.resume();
      if(!timer){next=c.currentTime+.08;timer=setInterval(sched,25)}
      level();
    }catch(e){}
  }
  function stop(){
    if(el)el.pause();
    if(timer){clearInterval(timer);timer=null}
    if(master)master.gain.setTargetAtTime(.0001,c.currentTime,.05);
  }
  function toggle(){want=!want;try{localStorage.setItem('musik',want?'on':'off')}catch(e){}
    if(window.sfxPlay)sfxPlay(want?'on':'off');
    userPaused=false;ui();if(want){start();if(!LIST.length)say('Musik nyala');else npShow()}else{stop();say('Musik mati')}}
  mb.addEventListener('click',function(e){e.stopPropagation();toggle()});
  nx.addEventListener('click',function(e){e.stopPropagation();if(window.sfxPlay)sfxPlay('nav');if(!want){want=true;ui()}if(el)nextTrack();else start()});
  vol.addEventListener('input',function(){V=+vol.value;try{localStorage.setItem('musikvol',V)}catch(e){}level()});
  document.addEventListener('keydown',function(e){if(e.key==='m'||e.key==='M')toggle()});
  /* iOS hanya membuka audio pada touchend/click, jadi dicoba pada tiap interaksi sampai berbunyi */
  function running(){return (timer&&c&&c.state==='running')||(el&&!el.paused)}
  function first(){if(!want||userPaused||running())return;start()}
  ['click','touchend','keydown'].forEach(function(n){document.addEventListener(n,first,true)});
  document.addEventListener('visibilitychange',function(){
    if(!want)return;
    if(document.hidden){if(c)c.suspend();if(el)el.pause()}else{if(c)c.resume();if(el&&!userPaused)el.play().catch(function(){})}});
  /* simpan lagu + posisi supaya lanjut mulus saat pindah halaman */
  function save(){if(el&&last>=0)try{sessionStorage.setItem('mus',JSON.stringify({i:last,t:el.currentTime}))}catch(e){}}
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',function(){if(document.hidden)save()});
  ui();
  if(want&&res)start();
  else if(want&&!document.documentElement.classList.contains('gate'))say('Ketuk di mana saja untuk memulai musik  \u00B7  M = nyala/mati');
})();
