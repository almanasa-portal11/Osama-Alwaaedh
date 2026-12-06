const $=s=>document.querySelector(s),a=$('#a'),full=$('#full'),stage=$('.stage'),B=document.body,dock=matchMedia('(min-width:800px)');
const CATS={quran:'قرآن',poems:'قصائد',anasheed:'أناشيد'},SP=[1,1.25,1.5,.75],VZ=['حلقة','موجة','أعمدة'];
const IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const ls={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let tracks=[],tab='all',q='',queue=[],i=-1,favs=ls.get('fav',[]),shuf=false,rep=0,sp=1,sl=0,vz=0,timer,an,data,ctx,tried=0,rs=0,saved=0,tt,dp,ip;
const cur=()=>queue[i],nm=t=>t.note||CATS[t.cat]||'';
const mk=(tag,txt,fn)=>{const e=document.createElement(tag);e.textContent=txt;e.onclick=fn;return e};
const view=()=>tracks.filter(t=>(tab==='all'||(tab==='fav'?favs.includes(t.src):t.cat===tab))&&(!q||(t.title+' '+(t.note||'')).includes(q)));
const toast=m=>{const e=$('#toast');e.textContent=m;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),2600)};

const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const PAL=[['#7a1f2b','#d4af6a','#f1d9a0','#130d0c'],['#0f5f52','#d4af6a','#8fe3cf','#07151a'],['#1e3a8a','#aab8d6','#e2e8f5','#0a0f1f'],['#6b2150','#e8a0bf','#ffd3e3','#170c14'],['#9a4a12','#e9a35b','#ffd9a8','#170f08'],['#0e6370','#6fd3d9','#c5f4f2','#061519'],['#3b2f8f','#b6a6ff','#e1d9ff','#0e0b22'],['#4b5a1c','#d9cf8f','#f4efc9','#10130a']];
/* لكل قصيدة بصمتها: لوحة ألوان ونجمة بعدد رؤوس خاص بها (أو حدّدها يدوياً في tracks.json بالحقل "pal") */
const pal=t=>t.cat==='quran'?1:t.pal!=null?t.pal:hash(t.src)%8;
const starOf=t=>({n:6+hash(t.title)%7});
const star=n=>{let p='';for(let j=0;j<2*n;j++){const a=j/(2*n)*6.2832-1.5708,r=j%2?.55:1;p+=(24+Math.cos(a)*r*21).toFixed(1)+','+(24+Math.sin(a)*r*21).toFixed(1)+' '}return p};
let sig={n:8};
function theme(i){const p=PAL[i];['--c1','--c2','--c3','--base'].forEach((k,n)=>B.style.setProperty(k,p[n]));const m=$('meta[name=theme-color]');if(m)m.content=p[3]}

/* التحية والمقدمة */
const h=new Date().getHours();$('#hi').textContent=h<5?'ليلة هادئة':h<12?'صباح النور':h<17?'نهارك سعيد':h<21?'مساء الخير':'ليلة هادئة';
let seen=false;try{seen=sessionStorage.getItem('s')}catch(e){}
if(seen||matchMedia('(prefers-reduced-motion:reduce)').matches)$('#intro').classList.add('gone');
else{try{sessionStorage.setItem('s',1)}catch(e){}setTimeout(()=>$('#intro').classList.add('gone'),1900)}

/* تحميل المقاطع: القسم الفارغ لا يظهر أبداً */
fetch('tracks.json').then(r=>r.json()).then(d=>{
  tracks=d.filter(t=>t.src);theme(0);
  if(tracks.length){dp=tracks[Math.floor(Date.now()/864e5)%tracks.length];$('#dt').textContent=dp.title;$('#dn').textContent=nm(dp);
    $('#daily').onclick=()=>{play(dp,tracks);openP(true)}}
  tabsInit();show();restore()
}).catch(()=>{$('#list').innerHTML='<li class="err">تعذّر تحميل المقاطع. تحقق من الاتصال ثم أعد تحميل الصفحة.</li>'});

function tabsInit(){
  if(tab==='fav'&&!favs.length)tab='all';
  const cs=[...new Set(tracks.map(t=>t.cat))].filter(c=>CATS[c]),T=[['all','الكل'],...cs.map(c=>[c,CATS[c]])];
  if(favs.length)T.push(['fav','المفضلة']);
  const n=$('#tabs');n.innerHTML='';
  T.forEach(([k,v])=>{const b=mk('button',v,()=>{tab=k;if(CATS[k])theme(k==='quran'?1:0);tabsInit();show()});b.setAttribute('aria-selected',k===tab);n.append(b)})}
function show(){
  const ul=$('#list');ul.innerHTML='';
  $('#daily').classList.toggle('off',!dp||!!q||tab!=='all');
  view().forEach((t,n)=>{
    const li=document.createElement('li');li.className='in';li.dataset.src=t.src;li.style.setProperty('--d',Math.min(n,12)*45+'ms');const P=PAL[pal(t)];li.style.setProperty('--p',P[1]);
    li.innerHTML='<button class="it"><span class="ic"><svg class="st" viewBox="0 0 48 48"><polygon points="'+star(starOf(t).n)+'"/></svg><svg class="pl" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><span class="eq"><s></s><s></s><s></s></span></span><span class="tx"><b></b><small></small></span></button><button class="hb" aria-label="المفضلة"><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.4-9.3C1.2 8 3 4.8 6.3 4.8c2 0 3.6 1 5.7 3.1 2.1-2.1 3.7-3.1 5.7-3.1 3.3 0 5.1 3.2 3.7 6.4-1.9 4.7-9.4 9.3-9.4 9.3z"/></svg></button>';
    li.querySelector('b').textContent=t.title;li.querySelector('small').textContent=nm(t);
    li.querySelector('.hb').onclick=()=>fav(t);
    li.querySelector('.it').onclick=()=>{play(t,view());openP(true)};
    ul.append(li)});
  mark()}
function mark(){const c=cur();document.querySelectorAll('#list li').forEach(li=>{li.classList.toggle('cur',!!c&&li.dataset.src===c.src);li.classList.toggle('fav',favs.includes(li.dataset.src))})}
$('#q').oninput=e=>{q=e.target.value.trim();show()};

/* التشغيل. على آيباد/آيفون نترك الصوت خارج Web Audio كي يستمر والشاشة مقفلة */
function audio(){if(tried||IOS)return;tried=1;try{ctx=new(window.AudioContext||webkitAudioContext)();const s=ctx.createMediaElementSource(a);an=ctx.createAnalyser();an.fftSize=256;s.connect(an);an.connect(ctx.destination);data=new Uint8Array(an.frequencyBinCount)}catch(e){an=null}}
function ui(){
  const t=cur();if(!t)return;sig=starOf(t);
  $('#title').textContent=t.title;$('#sub').textContent=t.note||'بصوت أسامة الواعظ';$('#cat').textContent=CATS[t.cat]||'';$('#lyric').textContent='';
  $('#mt').textContent=t.title;$('#ms').textContent=nm(t);$('#mini').classList.add('show');
  const fv=favs.includes(t.src);$('#fv span').textContent=fv?'في المفضلة':'أضف للمفضلة';$('#fv').setAttribute('aria-pressed',fv);
  if('mediaSession'in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:'أسامة الواعظ',album:CATS[t.cat]||'الواعظ',artwork:[{src:'icon-512.png',sizes:'512x512',type:'image/png'}]});
  mark()}
function load(t,list,at){if(list)queue=list.slice();i=queue.indexOf(t);theme(pal(t));rs=at||0;a.src=t.src;a.playbackRate=sp;ui()}
function play(t,list){load(t,list);audio();ctx&&ctx.resume();a.play().catch(()=>{})}
function pp(){if(i<0)return;if(a.paused){audio();ctx&&ctx.resume();a.play().catch(()=>{})}else a.pause()}
function next(auto){
  if(!queue.length)return;
  if(auto&&rep===2){a.currentTime=0;a.play();return}
  let n=shuf?Math.floor(Math.random()*queue.length):i+1;
  if(n>=queue.length){if(rep===1||!auto)n=0;else return}
  play(queue[n])}
function prev(){if(!queue.length)return;if(a.currentTime>3){a.currentTime=0;return}play(queue[(i-1+queue.length)%queue.length])}
function restore(){const l=ls.get('last',null),t=l&&tracks.find(x=>x.src===l.src);if(t)load(t,tracks,l.t)}
function fav(t){t=t||cur();if(!t)return;const n=favs.indexOf(t.src);n<0?favs.push(t.src):favs.splice(n,1);ls.set('fav',favs);tabsInit();tab==='fav'?show():mark();ui();if(navigator.vibrate)navigator.vibrate(15)}

$('#pp').onclick=$('#mp').onclick=pp;$('#nx').onclick=()=>next();$('#pv').onclick=prev;$('#fv').onclick=()=>fav();
$('#bk').onclick=()=>{a.currentTime=Math.max(0,a.currentTime-15)};
$('#fw').onclick=()=>{if(a.duration)a.currentTime=Math.min(a.duration,a.currentTime+15)};
$('#sh').onclick=e=>{shuf=!shuf;e.currentTarget.setAttribute('aria-pressed',shuf)};
$('#rp').onclick=e=>{rep=(rep+1)%3;const b=e.currentTarget;b.dataset.m=rep;b.setAttribute('aria-pressed',rep>0);toast(['التكرار متوقف','تكرار الكل','تكرار المقطع'][rep])};
$('#sd').onclick=e=>{sp=SP[(SP.indexOf(sp)+1)%4];a.playbackRate=sp;e.currentTarget.textContent=sp+'×'};
$('#sl').onclick=e=>{sl=(sl+1)%4;clearTimeout(timer);e.currentTarget.textContent=['مؤقت','١٥ د','٣٠ د','٦٠ د'][sl];
  if(sl)timer=setTimeout(()=>{a.pause();sl=0;$('#sl').textContent='مؤقت'},[0,15,30,60][sl]*6e4)};
$('#vz').onclick=()=>{vz=(vz+1)%3;$('#vz').textContent='الشكل: '+VZ[vz];stage.dataset.v=vz};stage.onclick=()=>$('#vz').click();
$('#shr').onclick=()=>{const t=cur();
  if(navigator.share)navigator.share({title:t?t.title:'الواعظ',text:'بصوت أسامة الواعظ',url:location.href}).catch(()=>{});
  else if(navigator.clipboard){navigator.clipboard.writeText(location.href);toast('تم نسخ الرابط')}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;$('#inst').hidden=false});
if(IOS&&!navigator.standalone)$('#inst').hidden=false;
$('#inst').onclick=()=>{if(ip){ip.prompt();ip=null;$('#inst').hidden=true}else toast('اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»')};

const aria=()=>full.setAttribute('aria-hidden',!(dock.matches||full.classList.contains('open')));
const openP=v=>{full.classList.toggle('open',v);B.classList.toggle('lock',v&&!dock.matches);aria()};
aria();dock.onchange=()=>{B.classList.remove('lock');aria()};
$('#open').onclick=()=>openP(true);$('#close').onclick=()=>openP(false);
let ty=0;full.ontouchstart=e=>{ty=e.touches[0].clientY};
full.ontouchend=e=>{if(!dock.matches&&e.changedTouches[0].clientY-ty>110&&full.scrollTop<=0)openP(false)};
addEventListener('keydown',e=>{
  if(e.key==='Escape')openP(false);
  if(e.code==='Space'&&!/INPUT|BUTTON/.test(document.activeElement.tagName)&&i>=0){e.preventDefault();pp()}});

a.onplay=()=>B.classList.add('on');a.onpause=()=>B.classList.remove('on');
a.onended=()=>next(true);a.onerror=()=>{$('#sub').textContent='تعذر تشغيل الملف'};
const fmt=s=>isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
a.onloadedmetadata=()=>{$('#dur').textContent=fmt(a.duration);if(rs){a.currentTime=rs;rs=0}};
a.ontimeupdate=()=>{
  const p=a.duration?a.currentTime/a.duration:0,t=cur();
  $('#cur').textContent=fmt(a.currentTime);$('#seek').value=p*1000;$('#mb').style.width=p*100+'%';
  if(t&&t.lyrics){let l='';for(const x of t.lyrics)if(a.currentTime>=x.t)l=x.l;if($('#lyric').textContent!==l)$('#lyric').textContent=l}
  if(t&&Date.now()-saved>4000){saved=Date.now();ls.set('last',{src:t.src,t:a.currentTime})}
  if('mediaSession'in navigator&&isFinite(a.duration))try{navigator.mediaSession.setPositionState({duration:a.duration,position:Math.min(a.currentTime,a.duration),playbackRate:sp})}catch(e){}};
$('#seek').oninput=e=>{if(a.duration)a.currentTime=e.target.value/1000*a.duration};
if('mediaSession'in navigator){const m=navigator.mediaSession;
  [['play',pp],['pause',pp],['nexttrack',()=>next()],['previoustrack',prev],['seekto',d=>{a.currentTime=d.seekTime}]].forEach(([k,f])=>{try{m.setActionHandler(k,f)}catch(e){}})}

/* الرسم: ثلاثة أشكال، هالة تنبض مع الجهير، وجسيمات تنجرف للخارج */
const cv=$('#ring'),x=cv.getContext('2d'),N=96,W=720,C=W/2,R=W*.27,v=new Float32Array(N),
P=Array.from({length:44},()=>({a:Math.random()*6.283,r:Math.random(),s:.3+Math.random()*.7}));
let lvl=0,bass=0;
function draw(t){
  requestAnimationFrame(draw);
  const on=!a.paused,live=an&&on;if(live)an.getByteFrequencyData(data);
  let s=0,bt=0;
  for(let k=0;k<N;k++){const m=k<N/2?k:N-k;
    v[k]=live?data[Math.floor(m/(N/2)*data.length*.6)]/255:on?.2+.16*Math.sin(t/230+m*.55)*Math.sin(t/820+m*.2):.05+.04*Math.sin(t/900+m*.4);s+=v[k]}
  if(live){for(let k=0;k<6;k++)bt+=data[k];bt/=1530}else if(on)bt=.3+.2*Math.sin(t/340);
  lvl+=(s/N-lvl)*.15;bass+=(bt-bass)*.25;
  B.style.setProperty('--lvl',lvl.toFixed(3));
  if(!(dock.matches||full.classList.contains('open')))return;
  const cs=getComputedStyle(B),c2=cs.getPropertyValue('--c2'),c3=cs.getPropertyValue('--c3');
  x.clearRect(0,0,W,W);
  x.globalAlpha=.16+bass*.3;x.fillStyle=c2;x.beginPath();x.arc(C,C,R*(.93+bass*.14),0,6.283);x.fill();
  x.globalAlpha=.4;x.strokeStyle=c2;x.lineWidth=2;x.setLineDash([2,16]);x.lineDashOffset=-t/50;x.beginPath();x.arc(C,C,R*1.72,0,6.283);x.stroke();x.setLineDash([]);
  x.globalAlpha=.3+bass*.3;x.strokeStyle=c3;x.lineWidth=1.6;x.beginPath();
  for(let q=0;q<=sig.n*2;q++){const aa=q/(sig.n*2)*6.283+t/9000,rr=q%2?R*1.3:R*1.62,px=C+Math.cos(aa)*rr,py=C+Math.sin(aa)*rr;q?x.lineTo(px,py):x.moveTo(px,py)}x.stroke();
  const g=x.createLinearGradient(0,0,W,W);g.addColorStop(0,c2);g.addColorStop(1,c3);
  x.strokeStyle=g;x.lineCap='round';x.shadowColor=c2;x.shadowBlur=18;
  if(vz===0){x.globalAlpha=1;x.lineWidth=7;
    for(let k=0;k<N;k++){const an_=k/N*6.283-1.5708,len=10+v[k]*W*.17,c=Math.cos(an_),sn=Math.sin(an_);
      x.beginPath();x.moveTo(C+c*R,C+sn*R);x.lineTo(C+c*(R+len),C+sn*(R+len));x.stroke()}}
  else if(vz===1){for(let L=0;L<3;L++){x.globalAlpha=1-L*.3;x.lineWidth=6-L*1.5;x.beginPath();
    for(let k=0;k<N;k++){const px=W*.06+k/(N-1)*W*.88,py=C+Math.sin(k*.22+t/500+L*1.3)*(.1+v[k]*.9)*W*.22;k?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}}
  else{x.lineWidth=5;
    for(let k=0;k<N;k++){const px=W*.06+k/(N-1)*W*.88,hh=8+v[k]*W*.3,y0=C+W*.1;
      x.globalAlpha=1;x.beginPath();x.moveTo(px,y0);x.lineTo(px,y0-hh);x.stroke();
      x.globalAlpha=.25;x.beginPath();x.moveTo(px,y0+10);x.lineTo(px,y0+10+hh*.45);x.stroke()}}
  x.shadowBlur=0;x.fillStyle=c3;
  for(const p of P){p.r+=.002+bass*.02*p.s;if(p.r>1)p.r=0;p.a+=.0007*p.s;const d=R*1.12+p.r*W*.17;
    x.globalAlpha=(1-p.r)*.8;x.beginPath();x.arc(C+Math.cos(p.a)*d,C+Math.sin(p.a)*d,1.5+p.s*2.5,0,6.283);x.fill()}
  x.globalAlpha=1}
requestAnimationFrame(draw);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
