(function(){
  var $=function(s){return document.querySelector(s)},
      PAGE=document.body.getAttribute('data-page')||'home',HOME=PAGE==='home',
      its=[].slice.call(document.querySelectorAll('.it')),
      slabs=[].slice.call(document.querySelectorAll('.slab')),
      home=$('#home'),view=$('#view'),iris=$('#iris'),lbl=$('#lbl'),lbl2=$('#lbl2'),desc=$('#desc'),
      names=['profil','proyek','keahlian','partisi','kontak'],
      titles=['Profil','Proyek','Keahlian','Partisi','Kontak'],
      descs=['Lihat profil saya','Lihat tugas dan proyek kuliah','Lihat kemampuan saya','Lihat partisi satu dan partisi dua','Ajak saya bekerja sama'],
      me=names.indexOf(PAGE),calm=false,sel=Math.max(me,0),busy=false,on=true,ctx=null,nz=null,wheelAt=0;

  /* penyimpanan sementara antarhalaman (sessionStorage): menu terpilih + penanda transisi */
  function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){}return null}
  if(HOME){var s0=+ss('sel');if(s0>0&&s0<names.length)sel=s0}

  var anm=$('#anm');
  function SHORT(){return window.matchMedia&&matchMedia('(max-width:480px)').matches}
  function setAnim(){document.documentElement.classList.toggle('noanim',calm);anm.setAttribute('aria-pressed',!calm);anm.textContent=SHORT()?'Animasi':(calm?'Animasi: mati':'Animasi: nyala');if(window.Air)Air.setCalm(calm)}
  try{if(localStorage.getItem('anim')==='off')calm=true}catch(e){}
  setAnim();
  if(calm)document.documentElement.classList.remove('tr');
  anm.addEventListener('click',function(){calm=!calm;setAnim();try{localStorage.setItem('anim',calm?'off':'on')}catch(e){}sfx(calm?'off':'on')||sOk()});

  var d=new Date(),hr=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  $('#tgl').textContent=(d.getMonth()+1)+'/'+d.getDate();$('#hari').textContent=hr[d.getDay()];

  /* ===== EFEK SUARA (Web Audio) ===== */
  function ac(){
    ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
    if(ctx.state==='suspended')ctx.resume();
    return ctx;
  }
  function tone(f1,f2,dur,type,vol,delay){
    if(!on)return;
    try{
      var c=ac(),t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();
      o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);
      g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur);
    }catch(e){}
  }
  function noise(dur,f1,f2,vol,delay,q,type){
    if(!on)return;
    try{
      var c=ac();
      if(!nz){var n=c.sampleRate,bf=c.createBuffer(1,n,c.sampleRate),ch=bf.getChannelData(0);
        for(var i=0;i<n;i++)ch[i]=Math.random()*2-1;nz=bf}
      var t=c.currentTime+(delay||0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
      s.buffer=nz;f.type=type||'bandpass';f.Q.value=q||1;
      f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+dur);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.35);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      s.connect(f);f.connect(g);g.connect(c.destination);s.start(t);s.stop(t+dur+.02);
    }catch(e){}
  }
  function sMoveS(){noise(.03,3500,4800,.05,0,.8,'highpass');tone(320,640,.09,'triangle',.09)}
  function sOkS(){tone(150,90,.16,'sine',.1);tone(525,700,.12,'triangle',.08);tone(700,1050,.18,'triangle',.07,.07)}
  /* klik tajam ala menu Persona 3 Reload: tik logam + denting rendah */
  function sClick(){noise(.03,7000,3500,.2,0,.8,'highpass');tone(1800,900,.04,'square',.03)}
  /* masuk menu: tik -> dua nada naik cerah -> sapuan angin -> dentuman saat layar tertutup */
  function sOpenS(){
    sClick();
    tone(880,1320,.09,'triangle',.1);tone(1320,1760,.12,'triangle',.09,.06);tone(1760,1790,.22,'sine',.04,.06);
    tone(190,60,.2,'sine',.24);
    noise(.5,300,4200,.15,.05,1.1);
    tone(130,45,.3,'sine',.2,.45);noise(.12,2400,600,.12,.45,1,'bandpass');
  }
  /* keluar menu: tik -> dua nada turun -> sapuan balik -> dentuman lembut */
  function sCloseS(){
    sClick();
    tone(1175,784,.09,'triangle',.09);tone(784,523,.12,'triangle',.09,.06);
    tone(150,50,.22,'sine',.2);
    noise(.5,4200,300,.14,.05,1.1);
    tone(110,45,.28,'sine',.18,.42);
  }
  function sSwitchS(up){noise(.36,up?400:2600,up?2600:400,.17,0,1.5);
    tone(up?480:720,up?720:480,.1,'triangle',.08);tone(up?720:480,up?960:360,.1,'triangle',.07,.07);tone(120,60,.2,'sine',.12,.3)}

  /* ===== SUARA DARI PAKET "Persona 3 Reload SFX" (data bawaan di sfx.js) =====
     [volume]; kalau sfx.js tidak ada / gagal dimuat, otomatis memakai suara buatan sebagai cadangan. */
  var SFXV={open:.9,close:.95,tab:.75,nav:.85,vol:1,on:.9,off:.9,modalIn:.9,modalOut:.9,toast:.8,start:.95,act:.85},SFX={},SD=window.SFXDATA||{};
  Object.keys(SFXV).forEach(function(k){
    if(!SD[k]){SFX[k]={bad:true};return}
    var pool=[],i;
    for(i=0;i<2;i++){var a=new Audio(SD[k]);a.preload='auto';a.volume=SFXV[k];
      a.addEventListener('error',function(){SFX[k].bad=true});pool.push(a)}
    SFX[k]={pool:pool,n:0,bad:false};
  });
  function sfx(k,rate){
    if(!on)return true;                      /* suara dimatikan: tidak berbunyi sama sekali */
    var o=SFX[k];if(!o||o.bad)return false;
    try{
      var a=o.pool[o.n++%o.pool.length];
      a.currentTime=0;a.playbackRate=rate||1;if('preservesPitch' in a)a.preservesPitch=false;
      var p=a.play();if(p&&p.catch)p.catch(function(){});
      return true;
    }catch(e){return false}
  }
  window.sfxPlay=function(k){return sfx(k)};   /* dipakai musik.js */
  function sOk(){if(!sfx('act'))sOkS()}
  function sFoto(){if(!sfx('modalIn'))sFotoS()}
  function sFotoTutup(){if(!sfx('modalOut'))sFotoTutupS()}
  function sMove(){if(!sfx('nav'))sMoveS()}
  function sOpen(){if(!sfx('open'))sOpenS()}
  function sClose(){if(!sfx('close'))sCloseS()}
  function sSwitch(up){if(!sfx('tab',up?1:.94))sSwitchS(up)}
  /* geser slider volume: nadanya naik-turun mengikuti besar volume */
  function sVolume(v){if(!sfx('vol',.8+v/100*.55))tone(280+v*5,420+v*5,.08,'triangle',.07)}
  var volEl=$('#vol'),volT=0;
  if(volEl)volEl.addEventListener('input',function(){var n=Date.now();if(n-volT<120)return;volT=n;sVolume(+volEl.value)});
  /* suara rana kamera saat foto dibuka, dan klik halus saat ditutup */
  function sFotoS(){noise(.05,5200,2600,.22,0,.8,'highpass');tone(1900,950,.05,'square',.035);
    noise(.08,3600,1700,.2,.09,.8,'highpass');tone(650,300,.09,'triangle',.08,.09);tone(1200,1800,.12,'sine',.05,.2)}
  function sFotoTutupS(){tone(520,260,.1,'triangle',.07);noise(.08,2600,900,.1,0,1,'bandpass')}
  if(SHORT())$('#snd').textContent='Suara';
  $('#snd').addEventListener('click',function(){if(on)sfx('off');on=!on;this.setAttribute('aria-pressed',on);this.textContent=SHORT()?'Suara':(on?'Suara: nyala':'Suara: mati');if(on)sfx('on')});
  /* "blub" halus saat mengetuk area kosong (bareng riak di air.js) */
  function sBlub(){tone(420,980,.07,'sine',.06);tone(300,700,.05,'sine',.04,.04)}
  document.addEventListener('pointerdown',function(e){if(!e.target.closest('button,a,input,#lb'))sBlub()},{passive:true});

  /* ===== MENU SEPERTI RODA (beranda) ===== */
  var heroImgs=[].slice.call(document.querySelectorAll('.hero img'));
  function layout(){
    if(!HOME)return;
    heroImgs.forEach(function(im,i){im.classList.toggle('on',i===sel%heroImgs.length)});
    its.forEach(function(b,i){var k=i-sel;
      b.style.setProperty('--d',k);b.style.setProperty('--ad',Math.abs(k));
      b.setAttribute('aria-current',i===sel);});
    home.style.setProperty('--sel',sel);
    desc.textContent=descs[sel];ss('sel',sel);
  }
  function itemPos(){var r=its[sel].getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
  function pick(n){
    sel=(n+its.length)%its.length;layout();sMove();
    setTimeout(function(){if(window.Air&&!calm){var p=itemPos();Air.burst(p[0],p[1],10)}},90);
  }

  /* ===== TRANSISI (sama seperti sebelumnya, kini lintas halaman) ===== */
  var OFFL='translate3d(-190vw,0,0) skewX(-16deg)',ON='translate3d(0,0,0) skewX(-16deg)',OFFR='translate3d(190vw,0,0) skewX(-16deg)',
      DUR=580,GAP=70,REVEAL=340,EZO='cubic-bezier(.4,0,.2,1)';
  /* iris = lingkaran navy yang di-scale (jalur GPU, jauh lebih mulus daripada animasi clip-path) */
  var ic=document.createElement('span');ic.id='ic';iris.insertBefore(ic,iris.firstChild);
  function irisGo(grow,x,y){
    var W=innerWidth,H=innerHeight,D=2*Math.hypot(Math.max(x,W-x),Math.max(y,H-y))+8,
        o={duration:600,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'};
    ic.style.width=ic.style.height=D+'px';ic.style.left=(x-D/2)+'px';ic.style.top=(y-D/2)+'px';
    lbl.animate(grow?[{opacity:0},{opacity:0,offset:.45},{opacity:1}]:[{opacity:1},{opacity:1,offset:.5},{opacity:0}],o);
    return ic.animate(grow?[{transform:'scale(0)'},{transform:'scale(1)'}]:[{transform:'scale(1)'},{transform:'scale(0)'}],o);
  }
  /* selama transisi: animasi hiasan dijeda dan partikel dikurangi supaya gerakan utama tetap mulus */
  function moving(on){document.documentElement.classList.toggle('moving',on);if(window.Air&&Air.hold)Air.hold(on)}
  function cancelAll(el){el.getAnimations().forEach(function(a){a.cancel()})}
  function sweepIn(dir){
    if(lbl2.animate){cancelAll(lbl2);lbl2.animate([{opacity:0,transform:'translateX('+(dir>0?-70:70)+'px) scale(.92)'},{opacity:1,transform:'none'}],
      {duration:DUR+160,delay:GAP*2,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'})}
    return Promise.all(slabs.map(function(el,i){
      cancelAll(el);
      return el.animate([{transform:dir>0?OFFL:OFFR},{transform:ON}],
        {duration:DUR,delay:i*GAP,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'}).finished;
    }));
  }
  function sweepOut(dir){
    if(lbl2.animate){cancelAll(lbl2);lbl2.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(dir>0?90:-90)+'px) scale(1.06)'}],
      {duration:DUR*.7,easing:EZO,fill:'both'})}
    return Promise.all(slabs.map(function(el,i){
      cancelAll(el);
      return el.animate([{transform:ON},{transform:dir>0?OFFR:OFFL}],
        {duration:DUR+180,delay:(slabs.length-1-i)*GAP,easing:EZO,fill:'both'}).finished;
    }));
  }
  function holdSlabs(){slabs.forEach(function(el){cancelAll(el);el.style.transform=ON})}
  function clean(){
    cancelAll(iris);cancelAll(ic);cancelAll(lbl);cancelAll(lbl2);
    slabs.forEach(function(el){cancelAll(el);el.style.transform=''});
    moving(false);busy=false;home.classList.remove('hold');
  }
  function circle(r,x,y){return 'circle('+r+' at '+x+'px '+y+'px)'}

  /* ===== PINDAH MENU TANPA MEMUAT HALAMAN BARU (musik tidak terputus) =====
     open = iris membesar | switch/close = slab menyapu; apply() menukar tampilan saat layar tertutup */
  function arrive(){return null}
  function nav(kind,x,y,text,dir,toHome,apply){
    if(calm||!iris.animate){apply();if(!toHome)showPanel();return}
    busy=true;moving(true);lbl.textContent=text;lbl2.textContent=text;
    var cur=kind==='open'?home:view,dip=null;
    if(cur.animate)dip=cur.animate([{opacity:1,transform:'scale(1)'},{opacity:.25,transform:'scale('+(kind==='open'?1.06:.95)+')'}],
      {duration:kind==='open'?620:DUR+GAP*2+60,easing:EZO,fill:'forwards'});
    (kind==='open'?irisGo(true,x,y).finished:sweepIn(dir)).catch(function(){}).then(function(){
      if(dip){dip.cancel();dip=null}
      if(toHome){
        cancelAll(lbl2);
        slabs.forEach(function(el){cancelAll(el);el.style.transform=''});cancelAll(ic);cancelAll(lbl);
        apply();home.classList.remove('enter');home.classList.add('hold');
        setTimeout(function(){home.classList.remove('hold');void home.offsetWidth;home.classList.add('enter')},330);
        var p=itemPos(),ir=irisGo(false,p[0],p[1]);
        if(window.Air)Air.surge(p[0],p[1]);
        ir.finished.catch(function(){}).then(clean);
      }else{
        cancelAll(iris);cancelAll(ic);cancelAll(lbl);holdSlabs();
        apply();
        /* isi menu disembunyikan selama layar masih tertutup; animasi tulisan baru mulai saat slab mulai terbuka */
        view.classList.remove('enter');view.classList.add('hold');view.scrollTop=0;
        requestAnimationFrame(function(){requestAnimationFrame(function(){
          sweepOut(dir||1).catch(function(){}).then(clean);
          setTimeout(showPanel,REVEAL);
        })});
      }
    });
  }
  function showPanel(){
    [].slice.call(document.querySelectorAll('#view .pn:not([hidden]) .st')).forEach(function(e,k){e.style.setProperty('--i',k)});
    view.classList.remove('hold','enter');void view.offsetWidth;view.classList.add('enter');
    view.scrollTop=0;
    [].slice.call(document.querySelectorAll('#view .sc')).forEach(function(e){e.scrollTop=0});
    document.dispatchEvent(new CustomEvent('panelshown'));
  }
  function setUI(){
    var kA=$('#kA'),kB=$('#kB');
    kA.hidden=!(HOME||PAGE==='proyek'||PAGE==='partisi');
    kB.hidden=HOME;
    $('#kAt').textContent=HOME?'Buka':'Pilih';
  }
  function showView(i){
    PAGE=names[i];HOME=false;me=i;sel=i;ss('sel',i);
    document.body.setAttribute('data-page',PAGE);
    [].slice.call(document.querySelectorAll('#view .pn')).forEach(function(p){p.hidden=p.id!=='p-'+PAGE});
    $('#gt').textContent=titles[i].split(' ')[0];$('#tname').textContent=titles[i];
    home.hidden=true;view.hidden=false;setUI();
    var tn=$('#tname');
    if(!calm&&tn&&tn.animate)tn.animate([{opacity:0,transform:'translateY(-14px) scale(.9)'},{opacity:1,transform:'none'}],
      {duration:700,delay:380,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
  }
  function showHome(){
    PAGE='home';HOME=true;me=-1;
    document.body.setAttribute('data-page','home');
    view.hidden=true;home.hidden=false;setUI();layout();
  }
  function openV(i){
    if(busy)return;
    sel=i;layout();sOpen();ss('sel',i);
    var p=itemPos();
    if(window.Air&&!calm)Air.burst(p[0],p[1],14,6);
    nav('open',p[0],p[1],names[i],1,false,function(){showView(i)});
  }
  function go(step){
    if(busy||HOME)return;
    var n=(me+step+names.length)%names.length;
    sSwitch(step>0);
    nav('switch',0,0,names[n],-step,false,function(){showView(n)});
  }
  function back(){
    if(busy||HOME)return;
    sClose();
    nav('close',0,0,'menu',-1,true,showHome);
  }

  its.forEach(function(b,i){b.addEventListener('click',function(e){
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;   /* tab baru tetap normal */
    e.preventDefault();openV(i)})});
  $('#kA').addEventListener('click',function(){if(HOME)openV(sel);else if(PAGE==='proyek')pickRow(curRow()+1);else if(PAGE==='partisi')pickPart(curP+1)});
  $('#kB').addEventListener('click',back);
  if($('#tL')){$('#tL').addEventListener('click',function(){go(-1)});$('#tR').addEventListener('click',function(){go(1)})}

  var rows=[].slice.call(document.querySelectorAll('.row'));
  function curRow(){return rows.findIndex(function(r){return r.classList.contains('on')})}
  function pickRow(n){
    n=(n+rows.length)%rows.length;
    rows.forEach(function(r,k){r.classList.toggle('on',k===n)});
    var pd=$('#pd');pd.textContent=rows[n].dataset.t;sMove();
    if(!calm&&pd.animate)pd.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  rows.forEach(function(r,k){r.addEventListener('click',function(){pickRow(k)})});

  /* ===== PARTISI: dua pilihan; kotak penjelasan berganti dengan animasi keluar-masuk yang halus ===== */
  var pts=[].slice.call(document.querySelectorAll('.opt')),pps=[].slice.call(document.querySelectorAll('.pp')),curP=0,swap=0;
  function enterCards(panel,dir,base){
    if(calm||!panel||!panel.animate)return;
    [].slice.call(panel.children).forEach(function(c,i){
      c.animate([{opacity:0,transform:'translate3d('+(70*dir)+'px,0,0) skewX('+(-8*dir)+'deg)'},{opacity:1,transform:'translate3d(0,0,0) skewX(0deg)'}],
        {duration:620,delay:(base||0),easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
    });
  }
  /* kalau pilihan diganti cepat-cepat, selesaikan dulu animasi yang masih berjalan */
  function settle(){
    pps.forEach(function(p,k){
      if(p.getAnimations)p.getAnimations({subtree:true}).forEach(function(a){a.cancel()});
      p.hidden=k!==curP;
    });
  }
  function pickPart(n){
    if(!pts.length)return;
    n=(n+pts.length)%pts.length;
    if(n===curP)return;
    settle();
    var from=pps[curP],to=pps[n],dir=n>curP?1:-1,id=++swap;
    curP=n;
    pts.forEach(function(b,k){b.classList.toggle('on',k===n);b.setAttribute('aria-selected',k===n);b.tabIndex=k===n?0:-1});
    sMove();
    if(window.Air&&!calm){var r=pts[n].getBoundingClientRect();Air.burst(r.left+r.width/2,r.top+r.height/2,6)}
    function show(){pps.forEach(function(p,k){p.hidden=k!==n});enterCards(to,dir,0)}
    if(calm||!from.animate){show();return}
    var out=from.animate([{opacity:1,transform:'translate3d(0,0,0)'},{opacity:0,transform:'translate3d('+(-50*dir)+'px,0,0)'}],
      {duration:220,easing:'cubic-bezier(.5,0,.75,0)',fill:'forwards'});
    out.onfinish=function(){if(id!==swap)return;out.cancel();show()};
  }
  pts.forEach(function(b,k){b.addEventListener('click',function(){pickPart(k)})});

  var EXT=['jpg','jpeg','png','webp','JPG','JPEG','PNG'];
  /* ===== KARTU ARCANA: foto profil berganti sesuai foto1, foto2, foto3, ... (otomatis, maks 12) =====
     Ketuk / klik = kartu berikutnya, geser kanan = sebelumnya. Kartu terbalik seperti menu Social Link Persona 3 Reload. */
  var pic=$('#pic'),deck=$('#deck');
  if(pic&&deck){
    var ARC=['Fool','Magician','Priestess','Empress','Emperor','Hierophant','Lovers','Chariot','Justice','Hermit','Fortune','Strength'],
        ROM=['0','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'],
        MAXF=12,cards=[],dcur=0,flying=false,nEl=pic.querySelector('.n'),ign=0,P='perspective(900px) ';
    function mkCard(i){
      var c=document.createElement('span');c.className='ac';c.setAttribute('data-p','x');
      c.innerHTML='<span class="ph"></span><span class="rn"></span><span class="ar"></span><span class="sh"><i></i></span>';
      c.querySelector('.rn').textContent=ROM[i%ROM.length];c.querySelector('.ar').textContent=ARC[i%ARC.length];
      c._i=i;deck.appendChild(c);cards.push(c);return c;
    }
    /* gambar dimuat hanya saat kartu hampir tampil (hemat memori di HP) */
    function fill(c){
      if(c._ld)return;c._ld=1;
      var im=new Image(),ph=c.querySelector('.ph'),name='foto'+(c._i+1);
      im.decoding='async';im.alt='Foto profil '+(c._i+1);ph.appendChild(im);
      if(c._src)im.src=c._src;
      else{im.src='foto/'+name+'.jpg';muatGambar(im,'foto/'+name+'.jpg',function(){ph.removeChild(im);ph.setAttribute('data-miss',name+'.jpg')})}
    }
    function dLayout(){
      var N=cards.length;
      cards.forEach(function(c,k){var p=(k-dcur+N)%N;c.setAttribute('data-p',p<3?p:'x');if(p<3)fill(c)});
      if(nEl)nEl.textContent=(dcur+1)+'/'+N;
      pic.setAttribute('aria-label','Foto profil '+(dcur+1)+' dari '+N);
    }
    function glint(c){var sh=c.querySelector('.sh i');if(sh&&sh.animate)sh.animate([{transform:'translateX(-130%)'},{transform:'translateX(130%)'}],{duration:650,easing:'ease-out'})}
    function advance(dir,auto){
      var N=cards.length;if(flying)return;
      if(N<2){if(auto)return;if(!calm&&pic.animate)pic.animate([{translate:'0'},{translate:'-6px'},{translate:'5px'},{translate:'0'}],{duration:240});return}
      if(!auto)sOk();
      var top=cards[dcur],to=(dcur+dir+N)%N;
      if(calm||!top.animate){dcur=to;dLayout();return}
      flying=true;
      var a=top.animate([{transform:P+'rotateY(0) rotate(0)'},{transform:P+'rotateY('+(dir*88)+'deg) translateY(-5%) rotate('+(dir*-3)+'deg)'}],{duration:190,easing:'ease-in',fill:'forwards'});
      a.onfinish=function(){
        a.cancel();dcur=to;dLayout();
        var nc=cards[dcur];
        if(nc.animate)nc.animate([{transform:P+'rotateY('+(dir*-88)+'deg)'},{transform:P+'rotateY('+(dir*6)+'deg)',offset:.7},{transform:P+'rotateY(0)'}],{duration:340,easing:'cubic-bezier(.2,1,.3,1)'}).onfinish=function(){flying=false;glint(nc)};
        else flying=false;
        if(window.Air){var r=pic.getBoundingClientRect();Air.burst(r.left+r.width/2,r.top+r.height/2,2,4)}
      };
      /* pengaman bila event onfinish tidak terkirim */
      setTimeout(function(){flying=false},900);
    }
    /* cari foto2, foto3, ... satu per satu sampai tidak ada (ekstensi bebas) */
    function cari(i){
      if(i>=MAXF)return;
      var im=new Image(),base='foto/foto'+(i+1),exts=['jpg','jpeg','png','webp','JPG','JPEG','PNG'],k=0;
      im.onload=function(){var c=mkCard(i);c._src=im.src;im.onload=im.onerror=null;dLayout();if(PAGE==='profil'&&!HOME)arm();setTimeout(function(){cari(i+1)},60)};
      im.onerror=function(){k++;if(k<exts.length)im.src=base+'.'+exts[k];else im.onerror=null};
      im.src=base+'.'+exts[0];
    }
    mkCard(0);dLayout();
    setTimeout(function(){cari(1)},500);
    /* ganti kartu otomatis tiap 5 detik selama menu Profil terbuka (tanpa tombol / ketukan).
       Pemeriksa berkala tiap 0,5 detik, jadi tidak bergantung pada satu pemicu saja. */
    var AUTO=5000,nextAt=0,bar=pic.querySelector('.bar');
    function arm(){
      nextAt=Date.now()+AUTO;
      if(bar){bar.hidden=cards.length<2;bar.classList.remove('go');void bar.offsetWidth;if(cards.length>1)bar.classList.add('go')}
    }
    setInterval(function(){
      if(cards.length<2||PAGE!=='profil'||HOME||view.hidden||document.hidden||busy)return;
      if(!nextAt){arm();return}
      if(Date.now()>=nextAt&&!flying){advance(1,true);arm()}
    },500);
    document.addEventListener('panelshown',function(){if(PAGE==='profil')arm()});
    document.addEventListener('visibilitychange',function(){if(!document.hidden&&PAGE==='profil'&&!HOME)arm()});
  }

  document.addEventListener('keydown',function(e){
    var k=e.key,ae=document.activeElement;
    if(ae&&ae.type==='range')return;
    if(ae&&ae.closest&&(ae.closest('#np')||ae.id==='npo'))return;   /* kartu lagu dipakai: tombolnya sendiri */
    if(busy){if(k===' '||k==='Enter')e.preventDefault();return}
    if(HOME){
      if(k==='ArrowDown'||k==='ArrowRight'){e.preventDefault();pick(sel+1)}
      else if(k==='ArrowUp'||k==='ArrowLeft'){e.preventDefault();pick(sel-1)}
      else if((k==='Enter'||k===' ')&&!(ae&&(ae.id==='snd'||ae.id==='anm'||ae.id==='mus'||ae.id==='nxt'))){e.preventDefault();openV(sel)}
    }else{
      if(k==='Escape'||k==='Backspace'){e.preventDefault();back()}
      else if(k==='ArrowLeft'||k==='q'||k==='Q'||k==='['){e.preventDefault();go(-1)}
      else if(k==='ArrowRight'||k==='e'||k==='E'||k===']'){e.preventDefault();go(1)}
      else if(PAGE==='proyek'&&k==='ArrowDown'){e.preventDefault();pickRow(curRow()+1)}
      else if(PAGE==='proyek'&&k==='ArrowUp'){e.preventDefault();pickRow(curRow()-1)}
      else if(PAGE==='partisi'&&k==='ArrowDown'){e.preventDefault();pickPart(curP+1)}
      else if(PAGE==='partisi'&&k==='ArrowUp'){e.preventDefault();pickPart(curP-1)}
    }
  });
  document.addEventListener('wheel',function(e){
    if(!HOME||busy||Date.now()-wheelAt<260)return;
    wheelAt=Date.now();pick(sel+(e.deltaY>0?1:-1));
  },{passive:true});
  var sx=0,sy=0;
  document.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  document.addEventListener('touchend',function(e){
    var p=e.changedTouches[0],dx=p.clientX-sx,dy=p.clientY-sy;
    if(busy)return;
    if(HOME&&Math.abs(dy)>50&&Math.abs(dx)<40)pick(sel+(dy<0?1:-1));
    else if(!HOME&&dx>90&&Math.abs(dy)<50)back();
    else if(!HOME&&dx<-90&&Math.abs(dy)<50)go(1);
  },{passive:true});

  /* hero mengikuti kursor; keterangan menu muncul seperti diketik */
  var hero=$('.hero');
  document.addEventListener('pointermove',function(e){
    if(e.pointerType==='touch'||!hero)return;
    hero.style.setProperty('--px',((e.clientX/innerWidth-.5)*-22)+'px');
    hero.style.setProperty('--py',((e.clientY/innerHeight-.5)*-14)+'px');
  },{passive:true});
  if(desc)new MutationObserver(function(){if(!calm&&desc.animate)desc.animate([{opacity:0,transform:'translateX(26px)'},{opacity:1,transform:'none'}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)'})})
    .observe(desc,{childList:true,characterData:true,subtree:true});

  /* ===== PARALAKS: judul besar di latar bergeser halus mengikuti kursor (hanya desktop) ===== */
  var pxr=0;
  document.addEventListener('pointermove',function(e){
    if(HOME||calm||e.pointerType==='touch'||pxr||document.documentElement.classList.contains('lite'))return;
    var cx=e.clientX,cy=e.clientY;
    pxr=requestAnimationFrame(function(){pxr=0;
      view.style.setProperty('--gx',((cx/innerWidth-.5)*-34).toFixed(1));
      view.style.setProperty('--gy',((cy/innerHeight-.5)*-20).toFixed(1));
    });
  },{passive:true});

  /* ===== PEMUAT GAMBAR: ekstensi bebas (.jpg .jpeg .png .webp) ===== */
  function muatGambar(im,src,gagal){
    var m=src.match(/\.([a-z0-9]+)$/i),base=src.replace(/\.[a-z0-9]+$/i,''),pakai=m?m[1]:'',
        daftar=EXT.filter(function(e){return e!==pakai}),i=0;
    function next(){if(i>=daftar.length){im.onerror=null;if(gagal)gagal();return}im.src=base+'.'+daftar[i++]}
    im.onerror=next;
    if(im.complete&&!im.naturalWidth)next();
  }
  /* foto profil & foto menu: kalau .jpg tidak ada, coba ekstensi lain; kalau tetap tidak ada, pakai foto1 */
  [].slice.call(document.querySelectorAll('.hero img')).forEach(function(im){
    im.decoding='async';
    muatGambar(im,im.getAttribute('src'),function(){var p=document.querySelector('.hero img');if(p&&p!==im)im.src=p.src});
  });

  /* ===== GALERI FOTOGRAFI (daftar gambar di galeri.js) ===== */
  if($("#gal")){var gal=$('#gal'),galn=$('#galn'),GL=window.GALERI||[],lb=document.createElement('div'),lbi,lbp,gcur=-1,lastBt=null,tx0=0;
   lb.id='lb';lb.hidden=true;lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Pratinjau foto');
   lb.innerHTML='<div class="lbc"><button type="button" class="lbx" aria-label="Tutup">&times;</button><button type="button" class="lbn p" aria-label="Foto sebelumnya">&#8249;</button><img alt=""><button type="button" class="lbn n" aria-label="Foto berikutnya">&#8250;</button><p></p></div>';
   document.body.appendChild(lb);
   lbi=lb.querySelector('img');lbp=lb.querySelector('p');
   function daftar(){return [].slice.call(gal.querySelectorAll('.gi:not(.kosong)'))}
   function tampil(n){
     var L=daftar();if(!L.length)return;
     gcur=(n+L.length)%L.length;lastBt=L[gcur];
     var im=L[gcur].querySelector('img');lbi.src=im.src;lbi.alt=im.alt;
     lbp.textContent=(gcur+1)+' / '+L.length+(im.alt?'  \u00B7  '+im.alt:'');
     lb.classList.toggle('satu',L.length<2)}
   function lbOpen(bt){sFoto();tampil(daftar().indexOf(bt));lb.hidden=false;lb.querySelector('.lbx').focus()}
   function lbClose(){if(lb.hidden)return;lb.hidden=true;lbi.removeAttribute('src');sFotoTutup();if(lastBt)lastBt.focus()}
   lb.addEventListener('click',function(e){
     if(e.target.closest('.lbx')||e.target===lb)lbClose();
     else if(e.target.closest('.lbn.p')){tampil(gcur-1);sMove()}
     else if(e.target.closest('.lbn.n')){tampil(gcur+1);sMove()}});
   /* geser kiri/kanan di HP untuk ganti foto (tidak ikut keluar dari halaman) */
   lb.addEventListener('touchstart',function(e){e.stopPropagation();tx0=e.touches[0].clientX},{passive:true});
   lb.addEventListener('touchend',function(e){
     e.stopPropagation();var dx=e.changedTouches[0].clientX-tx0;
     if(Math.abs(dx)>60&&!lb.classList.contains('satu')){tampil(gcur+(dx<0?1:-1));sMove()}},{passive:true});
   function galInfo(){
     var ada=gal.querySelectorAll('.gi:not(.kosong)').length,kosong=gal.querySelectorAll('.gi.kosong').length;
     galn.textContent=!GL.length?'Daftar galeri masih kosong. Isi galeri.js dengan nama gambar.'
       :kosong&&!ada?'Gambar belum ditemukan. Taruh gambar di folder "galeri" dengan nama yang tertera (.jpg, .jpeg, atau .png), lalu refresh halaman.'
       :kosong?'Sebagian gambar belum ditemukan di folder "galeri". Klik gambar untuk memperbesar.'
       :'Klik gambar untuk memperbesar.'}
   GL.forEach(function(it){
     var bt=document.createElement('button'),im=new Image();
     bt.type='button';bt.className='gi';im.alt=it.cap||'';
     im.addEventListener('load',galInfo);
     bt.appendChild(im);
     if(it.cap){var sp=document.createElement('span');sp.textContent=it.cap;bt.appendChild(sp)}
     gal.appendChild(bt);
     im.src=it.src;
     muatGambar(im,it.src,function(){
       bt.className='gi kosong';bt.disabled=true;bt.textContent='';
       var s2=document.createElement('span');s2.textContent=it.src.split('/').pop().replace(/\.[a-z0-9]+$/i,'')+'.jpg / .jpeg / .png';bt.appendChild(s2);galInfo()})});
   galInfo();
   gal.addEventListener('click',function(e){
     var bt=e.target.closest('.gi');if(!bt||bt.disabled)return;lbOpen(bt)});
   /* saat pratinjau terbuka, tombol keyboard hanya dipakai pratinjau (musik M tetap jalan) */
   document.addEventListener('keydown',function(e){
     if(lb.hidden)return;var k=e.key;
     if(k==='m'||k==='M')return;
     e.stopImmediatePropagation();
     if(k!=='Enter'&&k!==' '&&k!=='Tab')e.preventDefault();
     if(k==='Escape'||k==='Backspace')lbClose();
     else if(k==='ArrowLeft'){tampil(gcur-1);sMove()}
     else if(k==='ArrowRight'){tampil(gcur+1);sMove()}},true)}

  /* ===== AWAL HALAMAN ===== */
  if(HOME){
    layout();setUI();
    var a=arrive();
    if(a){
      /* kembali dari halaman lain: iris menyusut ke menu yang tadi dipilih, air naik */
      home.classList.remove('enter');void home.offsetWidth;home.classList.add('enter');
      var p=itemPos(),ir=irisGo(false,p[0],p[1]);
      slabs.forEach(function(el){cancelAll(el);el.style.transform=''});
      if(window.Air)Air.surge(p[0],p[1]);
      ir.finished.catch(function(){}).then(clean);
    }else if(document.documentElement.classList.contains('gate')){
      /* layar awal: tunggu klik / tombol apa saja, lalu intro "Biodata" + air naik */
      var root=document.documentElement,st=$('#start'),done=false;
      busy=true;home.classList.remove('enter');
      var enter=function(e){
        if(done)return;
        if(e&&e.type==='keydown'){
          if(e.ctrlKey||e.metaKey||e.altKey||/^(Shift|Control|Alt|Meta|Tab|CapsLock|Escape|F\d+)$/.test(e.key))return;
          e.preventDefault();
        }
        done=true;ss('entered','1');sfx('start')||sOk();
        document.removeEventListener('keydown',enter,true);st.removeEventListener('click',enter);
        if(calm||!iris.animate){root.classList.remove('gate');home.classList.add('enter');busy=false;return}
        moving(true);lbl2.textContent='Biodata';lbl2.style.fontSize='clamp(3rem,14vw,9.5rem)';
        /* pengaman: apa pun yang terjadi, layar dibuka paling lambat 2,6 detik */
        var guard=setTimeout(function(){root.classList.remove('gate');home.classList.add('enter');lbl2.style.fontSize='';clean()},2600);
        sweepIn(1).catch(function(){}).then(function(){
          root.classList.remove('gate');home.classList.remove('enter');home.classList.add('hold');
          var tx=lbl2.animate([{opacity:0,scale:.7},{opacity:1,scale:1}],{duration:380,easing:'cubic-bezier(.2,1,.3,1)',fill:'both'});
          setTimeout(function(){
            setTimeout(function(){home.classList.remove('hold');void home.offsetWidth;home.classList.add('enter')},REVEAL);
            var q=itemPos();if(window.Air)Air.surge(q[0],q[1]);
            sweepOut(1).catch(function(){}).then(function(){clearTimeout(guard);try{tx.cancel()}catch(e){}lbl2.style.fontSize='';clean()});
          },320);
        });
      };
      st.addEventListener('click',enter);document.addEventListener('keydown',enter,true);
    }
  }else{
    sel=me;ss('sel',me);setUI();
    var b2=arrive();
    if(b2){showPanel();sweepOut(b2.d||1).catch(function(){}).then(clean)}
    else showPanel();
  }
  /* tombol Back browser (bfcache): pastikan layar tidak tertinggal tertutup */
  window.addEventListener('pageshow',function(e){if(e.persisted){clean();document.documentElement.classList.remove('tr')}});
})();
